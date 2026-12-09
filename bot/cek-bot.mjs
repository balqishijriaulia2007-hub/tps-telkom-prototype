// Cek token bot dan catat ID grup + ID topik distrik.
// Token dibaca dari bot/.env, tidak pernah ditulis di kode.
// Versi ini otomatis mencoba ulang kalau sambungan ke Telegram putus.

const token = process.env.TELEGRAM_BOT_TOKEN;

if (!token) {
  console.log("Token tidak ditemukan. Periksa file bot/.env (baris TELEGRAM_BOT_TOKEN=...).");
  process.exit(1);
}

const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(metode, percobaanMaks = 6) {
  for (let i = 1; i <= percobaanMaks; i++) {
    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/${metode}`, {
        signal: AbortSignal.timeout(15000),
      });
      return await res.json();
    } catch (err) {
      const sebab = err.cause?.code ?? err.name;
      console.log(`  Sambungan gagal (${sebab}), percobaan ${i} dari ${percobaanMaks}...`);
      if (i === percobaanMaks) throw err;
      await tunggu(1500 * i);
    }
  }
}

const me = await api("getMe");
if (!me.ok) {
  console.log("Token ditolak Telegram:", me.description);
  console.log("Kemungkinan token salah ketik atau sudah di-revoke.");
  process.exit(1);
}
console.log("Token valid. Bot terhubung: @" + me.result.username);

const updates = await api("getUpdates");
const catatan = new Map();

for (const u of updates.result ?? []) {
  const m = u.message;
  if (!m || !m.chat || m.chat.type === "private") continue;
  const topikId = m.message_thread_id ?? 1; // 1 = topik General
  const kunci = `${m.chat.id}|${topikId}`;
  const namaTopik =
    m.reply_to_message?.forum_topic_created?.name ?? m.forum_topic_created?.name ?? null;
  if (!catatan.has(kunci) || namaTopik) {
    catatan.set(kunci, {
      grup: m.chat.title,
      chatId: m.chat.id,
      topikId,
      namaTopik: namaTopik ?? "(nama belum terbaca)",
      contohPesan: (m.text ?? "").slice(0, 30),
    });
  }
}

if (catatan.size === 0) {
  console.log("");
  console.log("Belum ada pesan dari grup yang terbaca.");
  console.log("Kirim satu pesan (misalnya: tes) di tiap topik distrik, lalu jalankan perintah ini lagi.");
} else {
  console.log("");
  console.table([...catatan.values()]);
}