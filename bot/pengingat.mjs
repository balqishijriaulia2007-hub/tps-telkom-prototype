// Pengingat otomatis: belum ditangani, mendekati SLA, melewati SLA (data contoh).
//   --lihat : hanya menampilkan di terminal, tidak mengirim, tidak mencatat
//   --sekali: satu putaran lalu berhenti
//   tanpa opsi: berjalan terus, cek tiap 5 menit

const TG = (process.env.TELEGRAM_BOT_TOKEN ?? "").trim();
const URL = (process.env.SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
const KEY = (process.env.SUPABASE_SECRET_KEY ?? "").trim();
const LIHAT = process.argv.includes("--lihat");
const SEKALI = LIHAT || process.argv.includes("--sekali");

const BELUM_MENIT = 30; // tiket Open tanpa PIC lebih dari ini = belum ditangani
const JEDA_MENIT = 5;   // jarak antar pengecekan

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
const jam = (m) =>
  String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(Math.floor(m % 60)).padStart(2, "0");

async function ambilUlang(alamat, opsi = {}, maks = 4) {
  for (let i = 1; i <= maks; i++) {
    try {
      return await fetch(alamat, { ...opsi, signal: AbortSignal.timeout(15000) });
    } catch (err) {
      if (i === maks) throw err;
      await tunggu(1500 * i);
    }
  }
}

const sbHeader = { apikey: KEY, "Content-Type": "application/json" };

async function sbGet(jalur) {
  const res = await ambilUlang(`${URL}/rest/v1/${jalur}`, { headers: sbHeader });
  if (!res.ok) throw new Error(`Database ${res.status}: ${await res.text()}`);
  return res.json();
}

// Klaim dulu sebelum kirim: kalau sudah pernah dicatat, kembalikan false.
async function klaim(t, jenis) {
  const res = await ambilUlang(`${URL}/rest/v1/notification_logs`, {
    method: "POST",
    headers: { ...sbHeader, Prefer: "return=minimal" },
    body: JSON.stringify({
      ticket_id: t.id,
      district_id: t.districts.id,
      jenis,
      kunci: String(t.id),
      status: "pending",
    }),
  });
  if (res.status === 409) return false;
  if (!res.ok) throw new Error(`Database ${res.status}: ${await res.text()}`);
  return true;
}

async function selesaiKlaim(t, jenis, berhasil, galat) {
  const filter = `notification_logs?jenis=eq.${jenis}&kunci=eq.${t.id}`;
  if (berhasil) {
    await ambilUlang(`${URL}/rest/v1/${filter}`, {
      method: "PATCH",
      headers: { ...sbHeader, Prefer: "return=minimal" },
      body: JSON.stringify({ status: "sent", sent_at: new Date().toISOString() }),
    });
  } else {
    // hapus catatan supaya dicoba lagi di putaran berikutnya
    await ambilUlang(`${URL}/rest/v1/${filter}`, {
      method: "DELETE",
      headers: { ...sbHeader, Prefer: "return=minimal" },
    });
    console.log("  gagal kirim:", galat);
  }
}

function susunPesan(t, jenis, menit) {
  const d = t.districts;
  const judul = {
    belum_ditangani: "⚠️ BELUM DITANGANI",
    sla_mendekati: "🟡 MENDEKATI BATAS SLA",
    sla_lewat: "🔴 MELEWATI SLA",
  }[jenis];
  const target = t.sla_policies.target_menit;
  return [
    `${judul} (CONTOH) | ${t.kategori} | ${t.ticket_id}`,
    `${d.nama.toUpperCase()} | ${t.sto ?? "-"} | TTR ${jam(menit)} dari target ${jam(target)}`,
    "",
    t.judul,
    "",
    `PIC: ${PIC[d.sub_regional] ?? ""}, mohon segera ditindaklanjuti 🙏`,
  ].join("\n");
}

async function kirim(d, teks) {
  const badan = { chat_id: d.telegram_chat_id, text: teks };
  if (d.telegram_topic_id) badan.message_thread_id = d.telegram_topic_id;
  const res = await ambilUlang(`https://api.telegram.org/bot${TG}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(badan),
  });
  const data = await res.json();
  return data.ok ? null : data.description;
}

async function siklus() {
  const tiket = await sbGet(
    "tickets?select=id,ticket_id,sto,kategori,judul,status,waktu_mulai,pic_telegram,technician_id," +
      "districts(id,nama,sub_regional,telegram_chat_id,telegram_topic_id)," +
      "sla_policies(target_menit,peringatan_menit)&status=neq.Closed&order=waktu_mulai.asc"
  );
  let terkirim = 0;
  for (const t of tiket) {
    const menit = (Date.now() - new Date(t.waktu_mulai).getTime()) / 60000;
    const { target_menit: target, peringatan_menit: peringatan } = t.sla_policies;
    const kejadian = [];
    if (t.status === "Open" && !t.pic_telegram && !t.technician_id && menit >= BELUM_MENIT)
      kejadian.push("belum_ditangani");
    if (menit > target) kejadian.push("sla_lewat");
    else if (menit >= target - peringatan) kejadian.push("sla_mendekati");

    for (const jenis of kejadian) {
      const teks = susunPesan(t, jenis, menit);
      if (LIHAT) {
        console.log("\n" + "─".repeat(40) + `\n[${t.districts.nama}] ${jenis}\n` + teks);
        continue;
      }
      if (!(await klaim(t, jenis))) continue; // sudah pernah dikirim
      const galat = await kirim(t.districts, teks);
      await selesaiKlaim(t, jenis, !galat, galat);
      if (!galat) {
        terkirim++;
        console.log(`  terkirim: ${t.ticket_id} (${jenis})`);
      }
      await tunggu(1100);
    }
  }
  console.log(`[${new Date().toLocaleTimeString("id-ID")}] Selesai. Pengingat baru terkirim: ${terkirim}`);
}

console.log(LIHAT ? "Mode lihat: tidak ada pesan dikirim." : "Pengingat berjalan. Ctrl + C untuk berhenti.");
do {
  try {
    await siklus();
  } catch (e) {
    console.log("Putaran gagal:", e.message);
  }
  if (!SEKALI) await tunggu(JEDA_MENIT * 60000);
} while (!SEKALI);