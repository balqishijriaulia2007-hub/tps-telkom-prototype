// Kirim satu pesan percobaan ke topik "Medan Kota" di grup contoh.
// Isi pesan memakai data karangan, bukan data tiket asli.

const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) {
  console.log("Token tidak ditemukan. Periksa file bot/.env.");
  process.exit(1);
}

const CHAT_ID = -1006095678637; // grup contoh
const TOPIK_MEDAN_KOTA = 2;

const teks = [
  "🔔 NOTIFIKASI TIKET BARU (CONTOH)",
  "",
  "Ticket ID: INC0000001",
  "Regional: Witel Medan",
  "Distrik: Medan Kota",
  "Kategori: K1",
  "PIC: Teknisi Contoh",
  "Status: Open",
  "Waktu Masuk: 09 Des 2026 14.30 WIB",
  "",
  "SLA: 🟢 Aman",
].join("\n");

const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));

for (let i = 1; i <= 6; i++) {
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        message_thread_id: TOPIK_MEDAN_KOTA,
        text: teks,
      }),
      signal: AbortSignal.timeout(15000),
    });
    const data = await res.json();
    if (data.ok) {
      console.log("Pesan terkirim ke topik Medan Kota. Cek Telegram kamu.");
    } else {
      console.log("Telegram menolak:", data.description);
    }
    break;
  } catch (err) {
    const sebab = err.cause?.code ?? err.name;
    console.log(`  Sambungan gagal (${sebab}), percobaan ${i} dari 6...`);
    if (i === 6) throw err;
    await tunggu(1500 * i);
  }
}