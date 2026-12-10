// Simulasi alur kerja agar terlihat programnya hidup (data contoh).
//   node ... bot/simulasi.mjs reset        : semua tiket contoh kembali "belum ditangani"
//   node ... bot/simulasi.mjs tangani [n]  : n tiket tertua diambil PIC acak
//   node ... bot/simulasi.mjs tutup [n]    : n tiket yang sedang ditangani ditutup
//   node ... bot/simulasi.mjs auto         : otomatis tangani/tutup tiap 40 detik
import { buatExcel } from "./ekspor-excel.mjs";
import { PIC, inisialPic } from "./daftar-pic.mjs";

const TG = (process.env.TELEGRAM_BOT_TOKEN ?? "").trim();
const URL = (process.env.SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
const KEY = (process.env.SUPABASE_SECRET_KEY ?? "").trim();
if (!TG || !URL || !KEY) {
  console.log("Periksa bot/.env: token, SUPABASE_URL, dan SUPABASE_SECRET_KEY harus terisi.");
  process.exit(1);
}
const perintah = process.argv[2] ?? "";
const n = Number(process.argv[3] ?? 1);
const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));
const jam = (m) =>
  String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(Math.floor(m % 60)).padStart(2, "0");

async function ambilUlang(alamat, opsi = {}, maks = 5) {
  for (let i = 1; i <= maks; i++) {
    try {
      return await fetch(alamat, { ...opsi, signal: AbortSignal.timeout(15000) });
    } catch (err) {
      if (i === maks) throw err;
      await tunggu(1500 * i);
    }
  }
}
const H = { apikey: KEY, "Content-Type": "application/json", Prefer: "return=minimal" };
async function sbGet(jalur) {
  const res = await ambilUlang(`${URL}/rest/v1/${jalur}`, { headers: H });
  if (!res.ok) throw new Error(`Database ${res.status}: ${await res.text()}`);
  return res.json();
}
async function sbKirim(metode, jalur, badan) {
  const res = await ambilUlang(`${URL}/rest/v1/${jalur}`, {
    method: metode,
    headers: H,
    body: badan ? JSON.stringify(badan) : undefined,
  });
  if (!res.ok) throw new Error(`Database ${res.status}: ${await res.text()}`);
}
async function kirimTg(d, teks) {
  const badan = { chat_id: d.telegram_chat_id, text: teks };
  if (d.telegram_topic_id) badan.message_thread_id = d.telegram_topic_id;
  await ambilUlang(`https://api.telegram.org/bot${TG}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(badan),
  });
  await tunggu(1100);
}
async function segarkanExcel() {
  try { await buatExcel(); console.log("  Excel diperbarui."); }
  catch (e) { console.log("  Excel belum diperbarui:", e.message); }
}
const acak = (daftar) => daftar[Math.floor(Math.random() * daftar.length)];
const SEL = "id,ticket_id,waktu_mulai,pic_telegram,districts(nama,telegram_chat_id,telegram_topic_id)";

async function reset() {
  const umur = [410, 300, 260, 200, 170, 140, 110, 90, 70, 55, 40, 25, 15, 8]; // menit
  for (let i = 0; i < umur.length; i++) {
    const id = "INC9000" + String(i + 1).padStart(4, "0");
    await sbKirim("PATCH", `tickets?ticket_id=eq.${id}`, {
      status: "Open", pic_telegram: null, ditutup_oleh: null, technician_id: null,
      waktu_selesai: null, waktu_mulai: new Date(Date.now() - umur[i] * 60000).toISOString(),
    });
  }
  await sbKirim("DELETE", "ticket_updates?id=gt.0");
  await sbKirim("DELETE", "notification_logs?id=gt.0");
  console.log("Reset selesai: tiket contoh kembali belum ditangani.");
  await segarkanExcel();
}

async function tangani(jumlah) {
  const daftar = await sbGet(`tickets?select=${SEL}&status=eq.Open&pic_telegram=is.null&order=waktu_mulai.asc&limit=${jumlah}`);
  if (!daftar.length) { console.log("Tidak ada tiket yang belum ditangani."); return false; }
  for (const t of daftar) {
    const username = acak(Object.keys(PIC));
    const oleh = "@" + username;
    await sbKirim("PATCH", `tickets?id=eq.${t.id}`, { status: "On Progress", pic_telegram: oleh });
    await sbKirim("POST", "ticket_updates", { ticket_id: t.id, jenis: "progress", keterangan: `Ditangani oleh ${inisialPic(username)} (simulasi)`, oleh });
    await kirimTg(t.districts, `🛠 ${t.ticket_id} (${t.districts.nama}) ditangani oleh ${inisialPic(username)}. (SIMULASI)`);
    console.log(`  ${t.ticket_id} diambil ${inisialPic(username)}`);
  }
  await segarkanExcel();
  return true;
}

async function tutup(jumlah) {
  const daftar = await sbGet(`tickets?select=${SEL}&status=eq.On Progress&order=waktu_mulai.asc&limit=${jumlah}`);
  if (!daftar.length) { console.log("Tidak ada tiket yang sedang ditangani."); return false; }
  for (const t of daftar) {
    const oleh = t.pic_telegram ?? "@" + Object.keys(PIC)[0];
    const sekarang = new Date();
    await sbKirim("PATCH", `tickets?id=eq.${t.id}`, { status: "Closed", waktu_selesai: sekarang.toISOString(), ditutup_oleh: oleh });
    await sbKirim("POST", "ticket_updates", { ticket_id: t.id, jenis: "penutupan", keterangan: "Layanan normal kembali (simulasi)", oleh });
    const menit = (sekarang - new Date(t.waktu_mulai)) / 60000;
    await kirimTg(t.districts, `✅ TIKET DITUTUP (SIMULASI)\n${t.districts.nama.toUpperCase()} | ${t.ticket_id} | TTR ${jam(menit)}\nClose by: ${inisialPic(oleh)}`);
    console.log(`  ${t.ticket_id} ditutup ${inisialPic(oleh)}`);
  }
  await segarkanExcel();
  return true;
}

if (perintah === "reset") await reset();
else if (perintah === "tangani") await tangani(n);
else if (perintah === "tutup") await tutup(n);
else if (perintah === "auto") {
  console.log("Simulasi otomatis berjalan (tiap 40 detik). Ctrl + C untuk berhenti.");
  while (true) {
    const adaProses = (await sbGet("tickets?select=id&status=eq.On Progress&limit=1")).length > 0;
    const adaBelum = (await sbGet("tickets?select=id&status=eq.Open&pic_telegram=is.null&limit=1")).length > 0;
    if (!adaProses && !adaBelum) { console.log("Semua tiket sudah selesai. Jalankan 'reset' untuk mengulang."); break; }
    if (adaBelum && (!adaProses || Math.random() < 0.6)) await tangani(1);
    else await tutup(1);
    await tunggu(40000);
  }
} else {
  console.log("Pakai: reset | tangani [n] | tutup [n] | auto");
}