// Membuat file Excel baru dari tiket yang sudah Closed (data contoh dari Supabase).
import ExcelJS from "exceljs";
import { mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { PIC, namaPic } from "./daftar-pic.mjs";

const wib = (iso) => new Date(new Date(iso).getTime() + 7 * 3600 * 1000);

export async function buatExcel() {
  const URL = (process.env.SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
  const KEY = (process.env.SUPABASE_SECRET_KEY ?? "").trim();
  const ambil = async (jalur) => {
    const res = await fetch(`${URL}/rest/v1/${jalur}`, {
      headers: { apikey: KEY },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error(`Database ${res.status}: ${await res.text()}`);
    return res.json();
  };

  const tiket = await ambil(
    "tickets?select=ticket_id,sto,kategori,judul,pic_telegram,ditutup_oleh,waktu_mulai,waktu_selesai," +
      "districts(nama,sub_regional),sla_policies(target_menit)&status=eq.Closed&order=waktu_selesai.asc"
  );
  const distrik = await ambil("districts?select=nama,sub_regional&order=sub_regional,nama");

  const wb = new ExcelJS.Workbook();

  // ---------- Sheet 1: Tiket Close ----------
  const s1 = wb.addWorksheet("Tiket Close");
  s1.columns = [
    { header: "Ticket ID", width: 16 },          // A
    { header: "Distrik", width: 20 },            // B
    { header: "Sub-regional", width: 14 },       // C
    { header: "STO", width: 8 },                 // D
    { header: "Kategori", width: 10 },           // E
    { header: "Judul", width: 44 },              // F
    { header: "PIC Penangan", width: 24 },       // G
    { header: "Ditutup Oleh", width: 24 },       // H
    { header: "Waktu Mulai (WIB)", width: 20 },  // I
    { header: "Waktu Selesai (WIB)", width: 20 },// J
    { header: "TTR (jam)", width: 11 },          // K
    { header: "Target (jam)", width: 12 },       // L
    { header: "Status SLA", width: 12 },         // M
  ];
  s1.getRow(1).font = { bold: true };
  s1.views = [{ state: "frozen", ySplit: 1 }];

  const hitung = [];
  tiket.forEach((t, i) => {
    const r = i + 2;
    const ttr = (new Date(t.waktu_selesai) - new Date(t.waktu_mulai)) / 3600000;
    const target = (t.sla_policies?.target_menit ?? 0) / 60;
    const status = ttr <= target ? "Sesuai" : "Lewat";
    const penutup = namaPic(t.ditutup_oleh);
    hitung.push({ distrik: t.districts?.nama, penutup, ttr, status });

    const row = s1.getRow(r);
    row.getCell(1).value = t.ticket_id;
    row.getCell(2).value = t.districts?.nama;
    row.getCell(3).value = t.districts?.sub_regional;
    row.getCell(4).value = t.sto;
    row.getCell(5).value = t.kategori;
    row.getCell(6).value = t.judul;
    row.getCell(7).value = namaPic(t.pic_telegram ?? t.ditutup_oleh);
    row.getCell(8).value = penutup;
    row.getCell(9).value = wib(t.waktu_mulai);
    row.getCell(10).value = wib(t.waktu_selesai);
    row.getCell(11).value = { formula: `(J${r}-I${r})*24`, result: ttr };
    row.getCell(12).value = target;
    row.getCell(13).value = { formula: `IF(K${r}<=L${r},"Sesuai","Lewat")`, result: status };
    row.getCell(9).numFmt = "dd/mm/yyyy hh:mm";
    row.getCell(10).numFmt = "dd/mm/yyyy hh:mm";
    row.getCell(11).numFmt = "0.00";
    row.getCell(12).numFmt = "0.0";
  });

  // ---------- Sheet 2: Rekap Distrik ----------
  const s2 = wb.addWorksheet("Rekap Distrik");
  s2.columns = [
    { header: "Sub-regional", width: 14 },
    { header: "Distrik", width: 20 },
    { header: "Jumlah Close", width: 14 },
    { header: "Rata-rata TTR (jam)", width: 20 },
    { header: "Tiket Lewat SLA", width: 16 },
    { header: "% Sesuai SLA", width: 14 },
  ];
  s2.getRow(1).font = { bold: true };

  distrik.forEach((d, i) => {
    const r = i + 2;
    const milik = hitung.filter((h) => h.distrik === d.nama);
    const jumlah = milik.length;
    const lewat = milik.filter((h) => h.status === "Lewat").length;
    const rata = jumlah ? milik.reduce((a, h) => a + h.ttr, 0) / jumlah : 0;
    s2.getRow(r).values = [
      d.sub_regional,
      d.nama,
      { formula: `COUNTIF('Tiket Close'!B:B,B${r})`, result: jumlah },
      { formula: `IFERROR(AVERAGEIF('Tiket Close'!B:B,B${r},'Tiket Close'!K:K),0)`, result: rata },
      { formula: `COUNTIFS('Tiket Close'!B:B,B${r},'Tiket Close'!M:M,"Lewat")`, result: lewat },
      { formula: `IF(C${r}=0,0,(C${r}-E${r})/C${r})`, result: jumlah ? (jumlah - lewat) / jumlah : 0 },
    ];
    s2.getRow(r).getCell(4).numFmt = "0.00";
    s2.getRow(r).getCell(6).numFmt = "0%";
  });
  const akhir = distrik.length + 2;
  s2.getRow(akhir).values = [
    "AREA 1",
    "",
    { formula: `SUM(C2:C${akhir - 1})`, result: hitung.length },
    "",
    { formula: `SUM(E2:E${akhir - 1})`, result: hitung.filter((h) => h.status === "Lewat").length },
  ];
  s2.getRow(akhir).font = { bold: true };

  // ---------- Sheet 3: Rekap PIC ----------
  const s3 = wb.addWorksheet("Rekap PIC");
  s3.columns = [
    { header: "Nama PIC", width: 26 },
    { header: "Inisial", width: 9 },
    { header: "Tiket Ditutup", width: 14 },
    { header: "Rata-rata TTR (jam)", width: 20 },
    { header: "Tiket Lewat SLA", width: 16 },
    { header: "% Sesuai SLA", width: 14 },
  ];
  s3.getRow(1).font = { bold: true };
  Object.values(PIC).forEach((p, i) => {
    const r = i + 2;
    const milik = hitung.filter((h) => h.penutup === p.nama);
    const jumlah = milik.length;
    const lewat = milik.filter((h) => h.status === "Lewat").length;
    const rata = jumlah ? milik.reduce((a, h) => a + h.ttr, 0) / jumlah : 0;
    s3.getRow(r).values = [
      p.nama,
      p.inisial,
      { formula: `COUNTIF('Tiket Close'!H:H,A${r})`, result: jumlah },
      { formula: `IFERROR(AVERAGEIF('Tiket Close'!H:H,A${r},'Tiket Close'!K:K),0)`, result: rata },
      { formula: `COUNTIFS('Tiket Close'!H:H,A${r},'Tiket Close'!M:M,"Lewat")`, result: lewat },
      { formula: `IF(C${r}=0,0,(C${r}-E${r})/C${r})`, result: jumlah ? (jumlah - lewat) / jumlah : 0 },
    ];
    s3.getRow(r).getCell(4).numFmt = "0.00";
    s3.getRow(r).getCell(6).numFmt = "0%";
  });

  mkdirSync("ekspor", { recursive: true });
  const jalur = "ekspor/rekap-tiket-close.xlsx";
  await wb.xlsx.writeFile(jalur);
  return jalur;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log("Excel dibuat:", await buatExcel());
}