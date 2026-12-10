  // Daftar PIC: username Telegram (huruf kecil, tanpa @) -> nama lengkap dan inisial.
export const PIC = {
  liiaabal: { nama: "Balqis Hijriaulia", inisial: "BH" },
  sissyanza: { nama: "Siska Anzani", inisial: "SA" },
  anggina_pertiwi: { nama: "Anggi Pertiwi Nasution", inisial: "APN" },
};

const bersih = (u) => (u ?? "").replace(/^@/, "").toLowerCase();
export const cariPic = (u) => PIC[bersih(u)] ?? null;
export const namaPic = (u) => cariPic(u)?.nama ?? (u ?? "");
export const inisialPic = (u) => cariPic(u)?.inisial ?? (u ?? "");