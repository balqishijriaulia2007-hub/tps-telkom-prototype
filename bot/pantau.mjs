// Bot pemantau: menerima /ambil, /update, /selesai dari PIC di grup.
// Di grup hanya inisial yang tampil; nama lengkap dipakai di Excel.
import { buatExcel } from "./ekspor-excel.mjs";
import { PIC, inisialPic } from "./daftar-pic.mjs";

const TG = (process.env.TELEGRAM_BOT_TOKEN ?? "").trim();
const URL = (process.env.SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
const KEY = (process.env.SUPABASE_SECRET_KEY ?? "").trim();

// Yang boleh memakai perintah = semua username di bot/daftar-pic.mjs
const BOLEH = Object.keys(PIC);

if (!TG || !URL || !KEY) {
  console.log("Periksa bot/.env: token, SUPABASE_URL, dan SUPABASE_SECRET_KEY harus terisi.");
  process.exit(1);
}

const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));

async function ambilUlang(alamat, opsi = {}, maks = 4, batas = 15000) {
  for (let i = 1; i <= maks; i++) {
    try {
      return await fetch(alamat, { ...opsi, signal: AbortSignal.timeout(batas) });
    } catch (err) {
      if (i === maks) throw err;
      await tunggu(1500 * i);
    }
  }
}

const sbHeader = { apikey: KEY, "Content-Type": "application/json", Prefer: "return=minimal" };
async function sb(jalur, opsi = {}) {
  const res = await ambilUlang(`${URL}/rest/v1/${jalur}`, { headers: sbHeader, ...opsi });
  if (!res.ok) throw new Error(`Database ${res.status}: ${await res.text()}`);
  const t = await res.text();
  return t ? JSON.parse(t) : null;
}

async function kirim(chatId, thread, teks) {
  const badan = { chat_id: chatId, text: teks };
  if (thread) badan.message_thread_id = thread;
  await ambilUlang(`https://api.telegram.org/bot${TG}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(badan),
  });
}

const jam = (menit) =>
  String(Math.floor(menit / 60)).padStart(2, "0") + ":" + String(Math.floor(menit % 60)).padStart(2, "0");

const BANTUAN = [
  "Perintah bot (contoh):",
  "/ambil INC90000003",
  "/update INC90000003 tim sudah di lokasi",
  "/selesai INC90000003 kabel sudah disambung",
].join("\n");

async function tangani(m) {
  const teks = (m.text ?? "").trim();
  if (!teks.startsWith("/")) return;
  const [mentah, tiketMentah, ...sisa] = teks.split(/\s+/);
  const perintah = mentah.split("@")[0].toLowerCase();
  if (!["/ambil", "/update", "/selesai", "/bantuan"].includes(perintah)) return;

  const balas = (t) => kirim(m.chat.id, m.message_thread_id, t);
  const user = (m.from?.username ?? "").toLowerCase();
  if (!BOLEH.includes(user))
    return balas(
      `Maaf, kamu belum terdaftar sebagai PIC bot ini. Username terbaca: ${
        user ? "@" + user : "(tidak punya username)"
      }`
    );
  if (perintah === "/bantuan") return balas(BANTUAN);

  const tiketId = (tiketMentah ?? "").toUpperCase();
  if (!/^INC\d+$/.test(tiketId)) return balas("Tulis nomor tiketnya.\n\n" + BANTUAN);
  const keterangan = sisa.join(" ").trim();
  const oleh = "@" + user; // disimpan di database (dipetakan ke nama lengkap di Excel)
  const inisial = inisialPic(user); // ditampilkan di grup

  const [t] = await sb(
    `tickets?select=id,ticket_id,status,waktu_mulai,districts(nama),sla_policies(target_menit)&ticket_id=eq.${tiketId}`
  );
  if (!t) return balas(`Tiket ${tiketId} tidak ditemukan.`);
  if (t.status === "Closed") return balas(`Tiket ${tiketId} sudah ditutup.`);

  const catat = (jenis, isi) =>
    sb("ticket_updates", {
      method: "POST",
      body: JSON.stringify({ ticket_id: t.id, jenis, keterangan: isi, oleh }),
    });

  if (perintah === "/ambil") {
    await sb(`tickets?id=eq.${t.id}`, {
      method: "PATCH",
      body: JSON.stringify({ status: "On Progress", pic_telegram: oleh }),
    });
    await catat("progress", `Ditangani oleh ${inisial}`);
    return balas(`🛠 ${tiketId} (${t.districts.nama}) ditangani oleh ${inisial}.`);
  }

  if (!keterangan) return balas(`Tambahkan keterangan.\nContoh: ${perintah} ${tiketId} tim sudah di lokasi`);

  if (perintah === "/update") {
    await sb(`tickets?id=eq.${t.id}`, {
      method: "PATCH",
      body: JSON.stringify({ status: "On Progress", pic_telegram: oleh }),
    });
    await catat("progress", keterangan);
    return balas(`📝 Update ${tiketId} (${t.districts.nama}) oleh ${inisial}:\n${keterangan}`);
  }

  // /selesai
  const sekarang = new Date();
  await sb(`tickets?id=eq.${t.id}`, {
    method: "PATCH",
    body: JSON.stringify({ status: "Closed", waktu_selesai: sekarang.toISOString(), ditutup_oleh: oleh }),
  });
  await catat("penutupan", keterangan);
  const menit = (sekarang - new Date(t.waktu_mulai)) / 60000;
  const target = t.sla_policies?.target_menit;
  const sla = target ? (menit <= target ? "🟢 sesuai SLA" : "🔴 melewati SLA") : "";
  let info = "";
  try {
    await buatExcel();
    info = "\nTercatat di Excel.";
  } catch (e) {
    console.log("Excel gagal dibuat:", e.message);
    info = "\n(Excel belum diperbarui, kemungkinan file sedang terbuka.)";
  }
  return balas(
    `✅ TIKET DITUTUP (CONTOH)\n${t.districts.nama.toUpperCase()} | ${tiketId} | TTR ${jam(menit)} ${sla}\n` +
      `Penutupan: ${keterangan}\nClose by: ${inisial}${info}`
  );
}

let offset = 0;
console.log("Bot pemantau berjalan. Tekan Ctrl + C untuk berhenti.");
while (true) {
  try {
    const res = await ambilUlang(
      `https://api.telegram.org/bot${TG}/getUpdates?timeout=25&offset=${offset}&allowed_updates=${encodeURIComponent('["message"]')}`,
      {}, 3, 40000
    );
    const data = await res.json();
    if (!data.ok) {
      console.log("Telegram menolak:", data.description);
      await tunggu(5000);
      continue;
    }
    for (const u of data.result) {
      offset = u.update_id + 1;
      if (!u.message) continue;
      try {
        await tangani(u.message);
      } catch (e) {
        console.log("Gagal memproses perintah:", e.message);
      }
    }
  } catch (err) {
    console.log("Sambungan bermasalah, mencoba lagi...", err.cause?.code ?? err.name);
    await tunggu(3000);
  }
}