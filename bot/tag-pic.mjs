// Menentukan siapa yang di-tag per sub-regional, hanya PIC yang sedang masuk.
// Cuti yang sudah lewat tanggalnya otomatis dikembalikan ke status masuk.
const RANTAI = {
  Sumbagut: ["liiaabal", "sissyanza"],
  Sumbagteng: ["anggina_pertiwi", "liiaabal"],
  Sumbagsel: ["sissyanza", "anggina_pertiwi"],
};

const env = () => ({
  URL: (process.env.SUPABASE_URL ?? "").trim().replace(/\/+$/, ""),
  KEY: (process.env.SUPABASE_SECRET_KEY ?? "").trim(),
});

export async function pulihkanCuti() {
  const { URL, KEY } = env();
  try {
    await fetch(
      `${URL}/rest/v1/pics?status_kerja=eq.cuti&cuti_sampai=lt.${encodeURIComponent(new Date().toISOString())}`,
      {
        method: "PATCH",
        headers: { apikey: KEY, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({
          aktif: true,
          status_kerja: "masuk",
          cuti_sampai: null,
          status_diubah: new Date().toISOString(),
        }),
        signal: AbortSignal.timeout(15000),
      }
    );
  } catch {
    /* dicoba lagi di putaran berikutnya */
  }
}

export async function daftarTag(sub) {
  const { URL, KEY } = env();
  await pulihkanCuti();
  for (let i = 1; i <= 3; i++) {
    try {
      const res = await fetch(`${URL}/rest/v1/pics?select=username,aktif`, {
        headers: { apikey: KEY },
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) throw new Error(String(res.status));
      const baris = await res.json();
      const aktif = new Set(baris.filter((p) => p.aktif).map((p) => p.username));
      let pilih = (RANTAI[sub] ?? []).filter((u) => aktif.has(u));
      if (!pilih.length) pilih = [...aktif];
      return pilih.length ? pilih.map((u) => "@" + u).join(" ") : "(tidak ada PIC yang sedang masuk)";
    } catch {
      await new Promise((r) => setTimeout(r, 1500 * i));
    }
  }
  return "(daftar PIC tidak terbaca)";
}