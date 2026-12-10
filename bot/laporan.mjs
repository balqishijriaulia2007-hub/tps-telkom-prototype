// Laporan berkala: HANYA tiket belum ditangani (status Open, belum ada PIC).
// Tiket yang sudah di-/ambil otomatis tidak masuk lagi. PIC yang pulang/cuti tidak di-tag.
//   (tanpa opsi) : tampilkan di terminal saja
//   --kirim      : kirim ke Telegram (maks 1x per distrik per 2 jam)
//   --paksa      : kirim tanpa cek pesan ganda (untuk demo)
import { daftarTag } from "./tag-pic.mjs";

const TG = (process.env.TELEGRAM_BOT_TOKEN ?? "").trim();
const URL = (process.env.SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
const KEY = (process.env.SUPABASE_SECRET_KEY ?? "").trim();
const KIRIM = process.argv.includes("--kirim") || process.argv.includes("--paksa");
const PAKSA = process.argv.includes("--paksa");

if (!TG || !URL || !KEY) {
  console.log("Periksa bot/.env: token, SUPABASE_URL, dan SUPABASE_SECRET_KEY harus terisi.");
  process.exit(1);
}

const TAG = {};
for (const s of ["Sumbagut", "Sumbagteng", "Sumbagsel"]) TAG[s] = await daftarTag(s);

const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));
const jam = (m) =>
  String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(Math.floor(m % 60)).padStart(2, "0");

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

async function kirimTg(chatId, thread, teks) {
  const badan = { chat_id: chatId, text: teks.slice(0, 4000) };
  if (thread) badan.message_thread_id = thread;
  const res = await ambilUlang(`https://api.telegram.org/bot${TG}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(badan),
  });
  const data = await res.json();
  return data.ok ? null : data.description;
}

const slot = Math.floor(Date.now() / (2 * 3600 * 1000)); // jendela 2 jam
async function sudahTerkirim(kunci) {
  if (PAKSA) return false;
  const ada = await sbGet(`notification_logs?select=id&jenis=eq.rekap_berkala&kunci=eq.${kunci}`);
  return ada.length > 0;
}
async function catat(kunci, districtId) {
  if (PAKSA) return;
  await ambilUlang(`${URL}/rest/v1/notification_logs`, {
    method: "POST",
    headers: { ...sbHeader, Prefer: "return=minimal" },
    body: JSON.stringify({
      district_id: districtId,
      jenis: "rekap_berkala",
      kunci,
      status: "sent",
      sent_at: new Date().toISOString(),
    }),
  });
}

const sla = Object.fromEntries((await sbGet("sla_policies?select=*")).map((s) => [s.kategori, s]));
const semua = await sbGet("tickets?select=status,kategori,pic_telegram,waktu_selesai");
const belum = await sbGet(
  "tickets?select=id,ticket_id,sto,kategori,judul,waktu_mulai," +
    "districts(id,nama,sub_regional,telegram_chat_id,telegram_topic_id)" +
    "&status=eq.Open&pic_telegram=is.null&order=waktu_mulai.asc"
);
const satuDistrik = await sbGet("districts?select=telegram_chat_id&limit=1");
const chatUtama = satuDistrik[0]?.telegram_chat_id;

const sekarang = Date.now();
const waktuWib = new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "medium", timeStyle: "short" });

// ---- Ringkasan Area 1 (ke topik General) ----
const nonClosed = semua.filter((t) => t.status !== "Closed");
const nBelum = belum.length;
const nProses = nonClosed.length - nBelum;
const nSelesai = semua.filter(
  (t) => t.status === "Closed" && t.waktu_selesai && sekarang - new Date(t.waktu_selesai).getTime() < 24 * 3600 * 1000
).length;
const nK2 = belum.filter((t) => t.kategori === "K2").length;
const nK3 = belum.filter((t) => t.kategori === "K3").length;
const ringkasan = [
  `📊 RINGKASAN TIKET AREA 1 (CONTOH) | ${waktuWib} WIB`,
  "",
  `🔴 Belum ditangani: ${nBelum} (K2: ${nK2}, K3: ${nK3})`,
  `🛠 Sedang ditangani: ${nProses}`,
  `✅ Selesai 24 jam terakhir: ${nSelesai}`,
  "",
  nBelum === 0 ? "Semua tiket sudah ditangani 👏" : "Detail tiap distrik ada di topik masing-masing.",
].join("\n");

console.log("\n" + "═".repeat(50) + "\n[General]\n" + ringkasan);
if (KIRIM && chatUtama && !(await sudahTerkirim(`area1-${slot}`))) {
  const galat = await kirimTg(chatUtama, null, ringkasan);
  console.log(galat ? "  Telegram menolak: " + galat : "  ✔ ringkasan terkirim");
  if (!galat) await catat(`area1-${slot}`, null);
  await tunggu(1100);
}

// ---- Per distrik: hanya tiket belum ditangani ----
const perDistrik = new Map();
for (const t of belum) {
  const d = t.districts;
  if (!perDistrik.has(d.id)) perDistrik.set(d.id, { d, daftar: [] });
  perDistrik.get(d.id).daftar.push(t);
}

function susunPesan({ d, daftar }) {
  const baris = ["📋 TIKET BELUM DITANGANI (CONTOH)", `${d.nama.toUpperCase()} | ${waktuWib} WIB`];
  for (const kat of ["K2", "K3"]) {
    const list = daftar.filter((t) => t.kategori === kat);
    if (!list.length) continue;
    const target = sla[kat].target_menit;
    baris.push("", `${kat} (TGT ${(target / 60).toLocaleString("id-ID")} jam) | OPEN: ${list.length} tiket`);
    list.forEach((t, i) => {
      const menit = (sekarang - new Date(t.waktu_mulai).getTime()) / 60000;
      const lampu = menit > target ? "🔴" : menit >= target - sla[kat].peringatan_menit ? "🟡" : "🟢";
      baris.push(`${i + 1}. ${lampu} ${t.ticket_id} | ${d.nama} | ${t.sto ?? "-"} | TTR ${jam(menit)}`);
      baris.push(`   ${t.judul}`);
    });
  }
  baris.push("", `cc: ${TAG[d.sub_regional]}`, "Ambil dengan: /ambil NOMOR_TIKET 🙏");
  return baris.join("\n");
}

for (const grup of perDistrik.values()) {
  const { d } = grup;
  const pesan = susunPesan(grup);
  console.log("\n" + "─".repeat(50) + `\n[${d.nama}] → topik ${d.telegram_topic_id ?? "General"}\n` + pesan);
  if (!KIRIM) continue;
  const kunci = `${d.id}-${slot}`;
  if (await sudahTerkirim(kunci)) {
    console.log("  (sudah terkirim di jendela 2 jam ini, dilewati)");
    continue;
  }
  const galat = await kirimTg(d.telegram_chat_id, d.telegram_topic_id, pesan);
  if (galat) { console.log("  Telegram menolak:", galat); continue; }
  console.log("  ✔ terkirim");
  await catat(kunci, d.id);
  await tunggu(1100);
}
if (perDistrik.size === 0) console.log("\nTidak ada tiket yang belum ditangani.");
console.log("\nSelesai.");