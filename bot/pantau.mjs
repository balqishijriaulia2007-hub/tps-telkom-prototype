// Bot pemantau: /ambil, /update, /selesai, dan status kerja (/BH_open, /BH_close, /BH_cuti [hari]).
// Di grup hanya inisial yang tampil; nama lengkap dipakai di Excel dan web.
import { buatExcel } from "./ekspor-excel.mjs";
import { PIC, inisialPic } from "./daftar-pic.mjs";
import { pulihkanCuti } from "./tag-pic.mjs";

const TG = (process.env.TELEGRAM_BOT_TOKEN ?? "").trim();
const URL = (process.env.SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
const KEY = (process.env.SUPABASE_SECRET_KEY ?? "").trim();

const BOLEH = Object.keys(PIC);
const HANYA_DIRI_SENDIRI = false;    // true = hanya orangnya sendiri yang boleh ubah statusnya
const LEPAS_TIKET_SAAT_PULANG = true; // true = tiket yang dipegang dikembalikan saat pulang/cuti
const PETA_INISIAL = Object.fromEntries(
  Object.entries(PIC).map(([u, p]) => [p.inisial.toLowerCase(), u])
);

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
const tanggal = (iso) =>
  new Date(iso).toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "long" });

// 00.00 WIB, n hari setelah hari ini
function akhirCuti(n) {
  const w = new Date(Date.now() + 7 * 3600 * 1000);
  return new Date(Date.UTC(w.getUTCFullYear(), w.getUTCMonth(), w.getUTCDate() + n) - 7 * 3600 * 1000).toISOString();
}

const BANTUAN = [
  "Perintah bot (contoh):",
  "/ambil INC90000003",
  "/update INC90000003 tim sudah di lokasi",
  "/selesai INC90000003 kabel sudah disambung",
  "",
  "Status kerja (pakai inisial):",
  "/BH_open     = masuk, bisa di-tag",
  "/BH_close    = pulang, tidak di-tag",
  "/BH_cuti 3   = cuti 3 hari, kembali otomatis",
  "/BH_cuti     = cuti sampai /BH_open",
].join("\n");

async function ubahStatus(balas, user, inisialTarget, jenis, argumen) {
  const target = PETA_INISIAL[inisialTarget];
  if (!target)
    return balas(
      `Inisial "${inisialTarget.toUpperCase()}" tidak dikenal. Yang terdaftar: ${Object.values(PIC)
        .map((p) => p.inisial)
        .join(", ")}`
    );
  if (HANYA_DIRI_SENDIRI && target !== user)
    return balas("Kamu hanya bisa mengubah status dirimu sendiri.");

  const ins = PIC[target].inisial;
  let patch;
  let sampai = null;

  if (jenis === "open") {
    patch = { aktif: true, status_kerja: "masuk", cuti_sampai: null };
  } else if (jenis === "close") {
    patch = { aktif: false, status_kerja: "pulang", cuti_sampai: null };
  } else {
    if (argumen) {
      const n = Number(argumen);
      if (!Number.isInteger(n) || n < 1 || n > 60)
        return balas(`Jumlah hari cuti harus angka 1 sampai 60.\nContoh: /${ins}_cuti 3`);
      sampai = akhirCuti(n);
    }
    patch = { aktif: false, status_kerja: "cuti", cuti_sampai: sampai };
  }
  await sb(`pics?username=eq.${target}`, {
    method: "PATCH",
    body: JSON.stringify({ ...patch, status_diubah: new Date().toISOString() }),
  });

  if (jenis === "open") return balas(`🟢 ${ins} masuk (OPEN). Mulai sekarang bisa di-tag dan mengambil tiket.`);

  // pulang/cuti: kembalikan tiket yang masih dipegang
  const oleh = "@" + target;
  const pegang =
    (await sb(`tickets?select=id,ticket_id&pic_telegram=eq.${encodeURIComponent(oleh)}&status=neq.Closed`)) ?? [];
  let info = "";
  if (pegang.length) {
    const daftar = pegang.map((t) => t.ticket_id).join(", ");
    if (LEPAS_TIKET_SAAT_PULANG) {
      await sb(`tickets?id=in.(${pegang.map((t) => t.id).join(",")})`, {
        method: "PATCH",
        body: JSON.stringify({ status: "Open", pic_telegram: null }),
      });
      await sb("ticket_updates", {
        method: "POST",
        body: JSON.stringify(
          pegang.map((t) => ({
            ticket_id: t.id,
            jenis: "progress",
            keterangan: `Dikembalikan ke daftar belum ditangani karena ${ins} ${jenis === "cuti" ? "cuti" : "pulang"}`,
            oleh,
          }))
        ),
      });
      info = `\n↩️ ${pegang.length} tiket dikembalikan ke daftar belum ditangani: ${daftar}`;
    } else {
      info = `\n⚠️ Masih memegang ${pegang.length} tiket: ${daftar}`;
    }
  }

  if (jenis === "close")
    return balas(`🔴 ${ins} pulang (CLOSE). Tidak akan di-tag sampai /${ins}_open.${info}`);
  return balas(
    sampai
      ? `🏖 ${ins} cuti sampai ${tanggal(new Date(new Date(sampai).getTime() - 3600 * 1000).toISOString())}. Kembali otomatis ${tanggal(sampai)}, atau lebih awal dengan /${ins}_open.${info}`
      : `🏖 ${ins} cuti tanpa batas waktu. Kembali dengan /${ins}_open.${info}`
  );
}

async function tangani(m) {
  const teks = (m.text ?? "").trim();
  if (!teks.startsWith("/")) return;
  const [mentah, tiketMentah, ...sisa] = teks.split(/\s+/);
  const perintah = mentah.split("@")[0].toLowerCase();
  const status = perintah.match(/^\/([a-z]+)_(open|close|cuti)$/);
  const biasa = ["/ambil", "/update", "/selesai", "/bantuan"];
  if (!status && !biasa.includes(perintah)) return;

  const balas = (t) => kirim(m.chat.id, m.message_thread_id, t);
  const user = (m.from?.username ?? "").toLowerCase();
  if (!BOLEH.includes(user))
    return balas(
      `Maaf, kamu belum terdaftar sebagai PIC bot ini. Username terbaca: ${
        user ? "@" + user : "(tidak punya username)"
      }`
    );

  await pulihkanCuti(); // cuti yang sudah lewat tanggalnya otomatis kembali masuk

  if (status) return ubahStatus(balas, user, status[1], status[2], tiketMentah);
  if (perintah === "/bantuan") return balas(BANTUAN);

  // Tolak kalau PIC sedang pulang atau cuti
  const [saya] = (await sb(`pics?select=aktif,status_kerja,cuti_sampai&username=eq.${user}`)) ?? [];
  if (saya && !saya.aktif) {
    const ins = inisialPic(user);
    if (saya.status_kerja === "cuti")
      return balas(
        `⛔ Status kamu sedang CUTI${saya.cuti_sampai ? " sampai " + tanggal(saya.cuti_sampai) : ""}. Ketik /${ins}_open untuk kembali lebih awal.`
      );
    return balas(`⛔ Status kamu sedang OFF (pulang). Ketik /${ins}_open dulu.`);
  }

  const tiketId = (tiketMentah ?? "").toUpperCase();
  if (!/^INC\d+$/.test(tiketId)) return balas("Tulis nomor tiketnya.\n\n" + BANTUAN);
  const keterangan = sisa.join(" ").trim();
  const oleh = "@" + user;
  const inisial = inisialPic(user);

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