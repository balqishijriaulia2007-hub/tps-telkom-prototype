// Menjalankan laporan berkala otomatis, 24 jam (pencegah pesan ganda ada di laporan.mjs).
import { spawnSync } from "node:child_process";

const CEK_MENIT = 10; // seberapa sering mengecek; laporan tetap hanya 1x per 2 jam per distrik

const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));

console.log("Jadwal laporan 24 jam berjalan. Ctrl + C untuk berhenti.");

while (true) {
  console.log(`\n[${new Date().toLocaleTimeString("id-ID")}] Menjalankan laporan...`);
  const hasil = spawnSync(
    process.execPath,
    ["--dns-result-order=ipv4first", "bot/laporan.mjs", "--kirim"],
    { stdio: "inherit", env: process.env }
  );
  if (hasil.status !== 0) console.log("Laporan gagal dengan kode", hasil.status);
  await tunggu(CEK_MENIT * 60000);
}