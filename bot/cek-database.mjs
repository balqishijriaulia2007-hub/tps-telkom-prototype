// Tes: bot membaca tiket dari Supabase. Kunci dibaca dari bot/.env.

const url = (process.env.SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
const key = (process.env.SUPABASE_SECRET_KEY ?? "").trim();

if (!url || !key) {
  console.log("SUPABASE_URL atau SUPABASE_SECRET_KEY belum terisi di bot/.env.");
  process.exit(1);
}
if (!key.startsWith("sb_secret_")) {
  console.log("Kunci di .env bukan secret key (harus diawali sb_secret_).");
  process.exit(1);
}

const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));

async function ambil(jalur, percobaanMaks = 6) {
  for (let i = 1; i <= percobaanMaks; i++) {
    try {
      const res = await fetch(`${url}/rest/v1/${jalur}`, {
        headers: { apikey: key, Accept: "application/json" },
        signal: AbortSignal.timeout(15000),
      });
      return { status: res.status, data: await res.json() };
    } catch (err) {
      const sebab = err.cause?.code ?? err.name;
      console.log(`  Sambungan gagal (${sebab}), percobaan ${i} dari ${percobaanMaks}...`);
      if (i === percobaanMaks) throw err;
      await tunggu(1500 * i);
    }
  }
}

const hasil = await ambil(
  "tickets?select=ticket_id,kategori,status,districts(nama)&order=ticket_id"
);

if (hasil.status !== 200) {
  console.log("Database menolak. Kode:", hasil.status);
  console.log("Pesan:", hasil.data?.message ?? hasil.data);
  if (hasil.status === 401 || hasil.status === 403) {
    console.log("Kemungkinan secret key salah salin atau sudah dihapus.");
  }
  process.exit(1);
}

console.log(`Berhasil terhubung. Jumlah tiket contoh: ${hasil.data.length}`);
console.table(
  hasil.data.map((t) => ({
    tiket: t.ticket_id,
    distrik: t.districts?.nama,
    kategori: t.kategori,
    status: t.status,
  }))
);