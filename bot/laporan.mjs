// Laporan berkala tiket belum selesai per distrik (data contoh dari Supabase).
// Tanpa opsi: hanya MENAMPILKAN di terminal (aman untuk uji coba).
//   --kirim  : kirim ke Telegram, dengan pencegah pesan ganda per 2 jam
//   --paksa  : kirim tanpa cek pesan ganda (untuk tes berulang)

const TG = (process.env.TELEGRAM_BOT_TOKEN ?? "").trim();
const URL = (process.env.SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
const KEY = (process.env.SUPABASE_SECRET_KEY ?? "").trim();
const KIRIM = process.argv.includes("--kirim") || process.argv.includes("--paksa");
const PAKSA = process.argv.includes("--paksa");

// PIC yang di-tag per sub-regional. Isi username Sumbagsel nanti.
const PIC = {
  Sumbagut: "@liiaabal @sissyanza",
  Sumbagteng: "@anggina_pertiwi @liiaabal",
  Sumbagsel: "@sissyanza @anggina_pertiwi",
};

if (!TG || !URL || !KEY) {
  console.log("Periksa bot/.env: token, SUPABASE_URL, dan SUPABASE_SECRET_KEY harus terisi.");
  process.exit(1);
}

const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));

async function ambilUlang(alamat, opsi = {}, maks = 6) {
  for (let i = 1; i <= maks; i++) {
    try {
      return await fetch(alamat, { ...opsi, signal: AbortSignal.timeout(15000) });
    } catch (err) {
      console.log(`  Sambungan gagal (${err.cause?.code ?? err.name}), percobaan ${i} dari ${maks}...`);
      if (i === maks) throw err;
      await tunggu(1500 * i);
    }
  }
}

const sbHeader = { apikey: KEY, "Content-Type": "application/json" };

async function sbGet(jalur) {
  const res = await ambilUlang(`${URL}/rest/v1/${jalur}`, { headers: sbHeader });
  if (!res.ok) {
    console.log("Database menolak:", res.status, await res.text());
    process.exit(1);
  }
  return res.json();
}

const sla = Object.fromEntries(
  (await sbGet("sla_policies?select=*")).map((s) => [s.kategori, s])
);

const tiket = await sbGet(
  "tickets?select=ticket_id,sto,kategori,judul,status,waktu_mulai," +
    "districts(id,nama,sub_regional,telegram_chat_id,telegram_topic_id)," +
    "technicians(nama),ticket_updates(keterangan,created_at)" +
    "&status=neq.Closed&order=waktu_mulai.asc"
);

const jam = (menit) => String(Math.floor(menit / 60)).padStart(2, "0") + ":" + String(Math.floor(menit % 60)).padStart(2, "0");
const sekarang = Date.now();
const waktuWib = new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "medium", timeStyle: "short" });

// kelompokkan per distrik
const perDistrik = new Map();
for (const t of tiket) {
  const d = t.districts;
  if (!perDistrik.has(d.id)) perDistrik.set(d.id, { d, daftar: [] });
  perDistrik.get(d.id).daftar.push(t);
}

function susunPesan({ d, daftar }) {
  const baris = [`📋 LAPORAN KENDALI TIKET (CONTOH)`, `${d.nama.toUpperCase()} | ${waktuWib} WIB`];
  for (const kat of ["K2", "K3"]) {
    const list = daftar.filter((t) => t.kategori === kat);
    if (!list.length) continue;
    const target = sla[kat].target_menit;
    baris.push("", `${kat} (TGT ${(target / 60).toLocaleString("id-ID")} jam) | OPEN: ${list.length} tiket`);
    list.forEach((t, i) => {
      const menit = (sekarang - new Date(t.waktu_mulai).getTime()) / 60000;
      const lampu = menit > target ? "🔴" : menit > target - sla[kat].peringatan_menit ? "🟡" : "🟢";
      const update = [...(t.ticket_updates ?? [])].sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
      baris.push(`${i + 1}. ${lampu} ${t.ticket_id} | ${d.nama} | ${t.sto ?? "-"} | TTR ${jam(menit)}`);
      baris.push(`   ${t.judul}`);
      baris.push(`   Update: ${update ? update.keterangan : "belum ada update"}`);
      baris.push(t.technicians ? `   Teknisi: ${t.technicians.nama}` : "   ⚠️ BELUM DITANGANI (belum ada teknisi)");
    });
  }
  const pic = PIC[d.sub_regional];
  baris.push("", pic ? `cc: ${pic}, mohon tindak lanjut 🙏` : `cc: (PIC ${d.sub_regional} belum diisi)`);
  return baris.join("\n").slice(0, 4000);
}

const slot = Math.floor(sekarang / (2 * 3600 * 1000)); // jendela 2 jam

for (const grup of perDistrik.values()) {
  const { d } = grup;
  const pesan = susunPesan(grup);
  console.log("\n" + "─".repeat(50) + `\n[${d.nama}] → topik ${d.telegram_topic_id ?? "General"}\n` + pesan);
  if (!KIRIM) continue;

  const kunci = `${d.id}-${slot}`;
  if (!PAKSA) {
    const ada = await sbGet(`notification_logs?select=id&jenis=eq.rekap_berkala&kunci=eq.${kunci}`);
    if (ada.length) { console.log("  (sudah terkirim di jendela 2 jam ini, dilewati)"); continue; }
  }

  const badan = { chat_id: d.telegram_chat_id, text: pesan };
  if (d.telegram_topic_id) badan.message_thread_id = d.telegram_topic_id;
  const res = await ambilUlang(`https://api.telegram.org/bot${TG}/sendMessage`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(badan),
  });
  const hasil = await res.json();
  if (!hasil.ok) { console.log("  Telegram menolak:", hasil.description); continue; }
  console.log("  ✔ terkirim");
  if (!PAKSA) {
    await ambilUlang(`${URL}/rest/v1/notification_logs`, {
      method: "POST", headers: { ...sbHeader, Prefer: "return=minimal" },
      body: JSON.stringify({ district_id: d.id, jenis: "rekap_berkala", kunci, status: "sent", sent_at: new Date().toISOString() }),
    });
  }
  await tunggu(1100); // jeda supaya tidak kena batas kirim Telegram
}
console.log("\nSelesai.");