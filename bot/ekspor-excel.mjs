// Excel baru dari database (data contoh), susunan mengikuti laporan kendali tiket.
import ExcelJS from "exceljs";
import { mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { PIC, namaPic } from "./daftar-pic.mjs";

const wib = (iso) => new Date(new Date(iso).getTime() + 7 * 3600 * 1000);
const MERAH = "FFB91C1C", MERAH_MUDA = "FFFDE2E2", GELAP = "FF1F2937", ABU = "FFF3F4F6";
const GARIS = { style: "thin", color: { argb: "FFBFBFBF" } };
const KOTAK = { top: GARIS, left: GARIS, bottom: GARIS, right: GARIS };

const BUCKET = [
  { judul: "0 - 1 jam", uji: (j) => j >= 0 && j < 1, k: [">=0", "<1"] },
  { judul: "1 - 2 jam", uji: (j) => j >= 1 && j < 2, k: [">=1", "<2"] },
  { judul: "2 - 3,6 jam", uji: (j) => j >= 2 && j <= 3.6, k: [">=2", "<=3.6"] },
  { judul: "3,6 - 6 jam", uji: (j) => j > 3.6 && j <= 6, k: [">3.6", "<=6"] },
  { judul: "> 6 jam", uji: (j) => j > 6, k: [">6"] },
];
const KOL = ["B", "C", "D", "E", "F"];
const SUB = ["Sumbagut", "Sumbagteng", "Sumbagsel"];

function pewarnaan(sel, { isi, tebal, warna, rata } = {}) {
  if (isi) sel.fill = { type: "pattern", pattern: "solid", fgColor: { argb: isi } };
  sel.font = { bold: !!tebal, color: { argb: warna ?? "FF000000" } };
  sel.border = KOTAK;
  if (rata) sel.alignment = { horizontal: rata, vertical: "middle", wrapText: true };
}

export async function buatExcel() {
  const URL = (process.env.SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
  const KEY = (process.env.SUPABASE_SECRET_KEY ?? "").trim();
  const ambil = async (jalur) => {
    const res = await fetch(`${URL}/rest/v1/${jalur}`, { headers: { apikey: KEY }, signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(`Database ${res.status}: ${await res.text()}`);
    return res.json();
  };

  const aktifMentah = await ambil(
    "tickets?select=ticket_id,sto,kategori,judul,status,pic_telegram,waktu_mulai," +
      "districts(nama,sub_regional),sla_policies(target_menit),ticket_updates(keterangan,created_at)&status=neq.Closed"
  );
  const tutup = await ambil(
    "tickets?select=ticket_id,sto,kategori,judul,pic_telegram,ditutup_oleh,waktu_mulai,waktu_selesai," +
      "districts(nama,sub_regional),sla_policies(target_menit)&status=eq.Closed&order=waktu_selesai.asc"
  );
  const distrik = await ambil("districts?select=nama,sub_regional&order=nama");

  const sekarang = Date.now();
  const tglTeks = new Date().toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta", day: "2-digit", month: "long", year: "numeric" });
  const jamTeks = new Date().toLocaleTimeString("id-ID", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit", hour12: false });

  const data = aktifMentah
    .map((t) => {
      const ttr = Number((((sekarang - new Date(t.waktu_mulai).getTime()) / 3600000)).toFixed(2));
      const upd = [...(t.ticket_updates ?? [])].sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
      return { t, ttr, target: (t.sla_policies?.target_menit ?? 0) / 60, upd };
    })
    .sort((a, b) => b.ttr - a.ttr); // TTR tertinggi di atas

  const wb = new ExcelJS.Workbook();

  // ================= Sheet 1: Tiket Aktif =================
  const ws = wb.addWorksheet("Tiket Aktif", { views: [{ showGridLines: false }] });
  [24, 12, 12, 13, 13, 12, 9, 3, 14, 22, 8, 11, 10, 17, 24, 62].forEach((w, i) => (ws.getColumn(i + 1).width = w));

  ws.getCell("A1").value = "Tiket Aktif Datin EBIS Area 1 (Data Contoh)";
  ws.getCell("A1").font = { bold: true, size: 14 };
  ws.getCell("A2").value = `${tglTeks} JAM ${jamTeks} WIB`;
  ws.getCell("A2").font = { bold: true, color: { argb: MERAH } };

  // tabel ringkasan
  ws.getCell("A4").value = "REGION";
  BUCKET.forEach((b, i) => (ws.getCell(`${KOL[i]}4`).value = b.judul));
  ws.getCell("G4").value = "TOTAL";
  "ABCDEFG".split("").forEach((c) => pewarnaan(ws.getCell(`${c}4`), { isi: MERAH, tebal: true, warna: "FFFFFFFF", rata: "center" }));

  let r = 5;
  const barisSub = [];
  const totalSub = [];
  for (const sub of SUB) {
    const ds = distrik.filter((d) => d.sub_regional === sub);
    const barisSubIni = r++;
    barisSub.push(barisSubIni);
    const awal = r;
    const jumlahSub = [0, 0, 0, 0, 0];
    ds.forEach((d) => {
      const milik = data.filter((x) => x.t.districts?.nama === d.nama);
      ws.getCell(`A${r}`).value = d.nama;
      pewarnaan(ws.getCell(`A${r}`), {});
      ws.getCell(`A${r}`).alignment = { indent: 1 };
      let tot = 0;
      BUCKET.forEach((b, i) => {
        const n = milik.filter((x) => b.uji(x.ttr)).length;
        jumlahSub[i] += n;
        tot += n;
        const krit = b.k.map((c) => `,$L$5:$L$300,"${c}"`).join("");
        ws.getCell(`${KOL[i]}${r}`).value = { formula: `COUNTIFS($J$5:$J$300,$A${r}${krit})`, result: n };
        pewarnaan(ws.getCell(`${KOL[i]}${r}`), { rata: "center" });
      });
      ws.getCell(`G${r}`).value = { formula: `SUM(B${r}:F${r})`, result: tot };
      pewarnaan(ws.getCell(`G${r}`), { tebal: true, rata: "center" });
      r++;
    });
    const akhir = r - 1;
    ws.getCell(`A${barisSubIni}`).value = sub.toUpperCase();
    pewarnaan(ws.getCell(`A${barisSubIni}`), { isi: MERAH_MUDA, tebal: true });
    KOL.forEach((c, i) => {
      ws.getCell(`${c}${barisSubIni}`).value = { formula: `SUM(${c}${awal}:${c}${akhir})`, result: jumlahSub[i] };
      pewarnaan(ws.getCell(`${c}${barisSubIni}`), { isi: MERAH_MUDA, tebal: true, rata: "center" });
    });
    const totSub = jumlahSub.reduce((a, b) => a + b, 0);
    totalSub.push({ baris: barisSubIni, nilai: jumlahSub });
    ws.getCell(`G${barisSubIni}`).value = { formula: `SUM(B${barisSubIni}:F${barisSubIni})`, result: totSub };
    pewarnaan(ws.getCell(`G${barisSubIni}`), { isi: MERAH_MUDA, tebal: true, rata: "center" });
  }
  // total Area 1
  ws.getCell(`A${r}`).value = "AREA 1";
  pewarnaan(ws.getCell(`A${r}`), { isi: GELAP, tebal: true, warna: "FFFFFFFF" });
  KOL.forEach((c, i) => {
    const nilai = totalSub.reduce((a, s) => a + s.nilai[i], 0);
    ws.getCell(`${c}${r}`).value = { formula: barisSub.map((b) => `${c}${b}`).join("+"), result: nilai };
    pewarnaan(ws.getCell(`${c}${r}`), { isi: GELAP, tebal: true, warna: "FFFFFFFF", rata: "center" });
  });
  ws.getCell(`G${r}`).value = { formula: barisSub.map((b) => `G${b}`).join("+"), result: data.length };
  pewarnaan(ws.getCell(`G${r}`), { isi: GELAP, tebal: true, warna: "FFFFFFFF", rata: "center" });
  ws.getCell(`A${r + 1}`).value = "Sumber: database prototype (data contoh)";
  ws.getCell(`A${r + 1}`).font = { italic: true, color: { argb: "FF6B7280" }, size: 9 };

  // tabel tiket (kanan), urut TTR tertinggi
  ["Tiket", "District", "STO", "TTR (jam)", "Kategori", "Status", "PIC", "Keterangan"].forEach((h, i) => {
    const sel = ws.getCell(4, 9 + i);
    sel.value = h;
    pewarnaan(sel, { isi: MERAH, tebal: true, warna: "FFFFFFFF", rata: "center" });
  });
  data.forEach((x, i) => {
    const baris = 5 + i;
    const lewat = x.ttr > x.target;
    const diproses = !!x.t.pic_telegram;
    const nilai = [
      x.t.ticket_id,
      x.t.districts?.nama,
      x.t.sto ?? "-",
      x.ttr,
      x.t.kategori,
      diproses ? "Ditangani" : "Belum ditangani",
      diproses ? namaPic(x.t.pic_telegram) : "-",
      x.upd ? x.upd.keterangan : "belum ada update",
    ];
    nilai.forEach((v, k) => {
      const sel = ws.getCell(baris, 9 + k);
      sel.value = v;
      pewarnaan(sel, {
        rata: k === 7 || k === 6 || k === 1 ? "left" : "center",
        warna: k === 3 ? (lewat ? "FFB91C1C" : "FF15803D") : k === 5 ? (diproses ? "FFB45309" : "FFB91C1C") : undefined,
        tebal: k === 3 || k === 5,
      });
      if (i % 2 === 1) sel.fill = { type: "pattern", pattern: "solid", fgColor: { argb: ABU } };
    });
    ws.getCell(baris, 12).numFmt = "0.00";
  });

  // ================= Sheet 2: Teks Laporan =================
  const st = wb.addWorksheet("Teks Laporan", { views: [{ showGridLines: false }] });
  st.getColumn(1).width = 130;
  const belum = data.filter((x) => !x.t.pic_telegram);
  const baris = [`*REPORTING TIKET BELUM DITANGANI AREA 1 ${tglTeks} JAM ${jamTeks} WIB*`, "*Mohon bantuannya untuk dapat FU tiket-tiket berikut 🙏*"];
  for (const kat of ["K2", "K3"]) {
    const list = belum.filter((x) => x.t.kategori === kat);
    baris.push(`*${kat} | TGT: ${kat === "K2" ? "3,6" : "7,2"} JAM*`, `*OPEN : ${list.length} TIKET*`);
    list.forEach((x, i) => {
      baris.push(`${i + 1}. ${x.t.ticket_id} | ${(x.t.districts?.nama ?? "").toUpperCase()} | ${x.t.sto ?? "-"} | ${x.ttr.toFixed(2)}`);
      baris.push(`${x.t.judul}`);
    });
  }
  baris.push("Terima kasih");
  baris.forEach((b, i) => (st.getCell(`A${i + 1}`).value = b));

  // ================= Sheet 3: Tiket Close =================
  const s1 = wb.addWorksheet("Tiket Close");
  s1.columns = [
    { header: "Ticket ID", width: 16 }, { header: "Distrik", width: 20 }, { header: "Sub-regional", width: 14 },
    { header: "STO", width: 8 }, { header: "Kategori", width: 10 }, { header: "Judul", width: 44 },
    { header: "PIC Penangan", width: 24 }, { header: "Ditutup Oleh", width: 24 },
    { header: "Waktu Mulai (WIB)", width: 20 }, { header: "Waktu Selesai (WIB)", width: 20 },
    { header: "TTR (jam)", width: 11 }, { header: "Target (jam)", width: 12 }, { header: "Status SLA", width: 12 },
  ];
  s1.getRow(1).font = { bold: true };
  s1.views = [{ state: "frozen", ySplit: 1 }];
  const hitung = [];
  tutup.forEach((t, i) => {
    const rr = i + 2;
    const ttr = (new Date(t.waktu_selesai) - new Date(t.waktu_mulai)) / 3600000;
    const target = (t.sla_policies?.target_menit ?? 0) / 60;
    const status = ttr <= target ? "Sesuai" : "Lewat";
    const penutup = namaPic(t.ditutup_oleh);
    hitung.push({ distrik: t.districts?.nama, penutup, ttr, status });
    const row = s1.getRow(rr);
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
    row.getCell(11).value = { formula: `(J${rr}-I${rr})*24`, result: ttr };
    row.getCell(12).value = target;
    row.getCell(13).value = { formula: `IF(K${rr}<=L${rr},"Sesuai","Lewat")`, result: status };
    row.getCell(9).numFmt = "dd/mm/yyyy hh:mm";
    row.getCell(10).numFmt = "dd/mm/yyyy hh:mm";
    row.getCell(11).numFmt = "0.00";
    row.getCell(12).numFmt = "0.0";
  });

  // ================= Sheet 4: Rekap Distrik =================
  const s2 = wb.addWorksheet("Rekap Distrik");
  s2.columns = [
    { header: "Sub-regional", width: 14 }, { header: "Distrik", width: 20 }, { header: "Jumlah Close", width: 14 },
    { header: "Rata-rata TTR (jam)", width: 20 }, { header: "Tiket Lewat SLA", width: 16 }, { header: "% Sesuai SLA", width: 14 },
  ];
  s2.getRow(1).font = { bold: true };
  const dUrut = [...distrik].sort((a, b) => a.sub_regional.localeCompare(b.sub_regional) || a.nama.localeCompare(b.nama));
  dUrut.forEach((d, i) => {
    const rr = i + 2;
    const milik = hitung.filter((h) => h.distrik === d.nama);
    const jml = milik.length;
    const lewat = milik.filter((h) => h.status === "Lewat").length;
    const rata = jml ? milik.reduce((a, h) => a + h.ttr, 0) / jml : 0;
    s2.getRow(rr).values = [
      d.sub_regional, d.nama,
      { formula: `COUNTIF('Tiket Close'!B:B,B${rr})`, result: jml },
      { formula: `IFERROR(AVERAGEIF('Tiket Close'!B:B,B${rr},'Tiket Close'!K:K),0)`, result: rata },
      { formula: `COUNTIFS('Tiket Close'!B:B,B${rr},'Tiket Close'!M:M,"Lewat")`, result: lewat },
      { formula: `IF(C${rr}=0,0,(C${rr}-E${rr})/C${rr})`, result: jml ? (jml - lewat) / jml : 0 },
    ];
    s2.getRow(rr).getCell(4).numFmt = "0.00";
    s2.getRow(rr).getCell(6).numFmt = "0%";
  });
  const akh = dUrut.length + 2;
  s2.getRow(akh).values = [
    "AREA 1", "", { formula: `SUM(C2:C${akh - 1})`, result: hitung.length }, "",
    { formula: `SUM(E2:E${akh - 1})`, result: hitung.filter((h) => h.status === "Lewat").length },
  ];
  s2.getRow(akh).font = { bold: true };

  // ================= Sheet 5: Rekap PIC =================
  const s3 = wb.addWorksheet("Rekap PIC");
  s3.columns = [
    { header: "Nama PIC", width: 26 }, { header: "Inisial", width: 9 }, { header: "Tiket Ditutup", width: 14 },
    { header: "Rata-rata TTR (jam)", width: 20 }, { header: "Tiket Lewat SLA", width: 16 }, { header: "% Sesuai SLA", width: 14 },
  ];
  s3.getRow(1).font = { bold: true };
  Object.values(PIC).forEach((p, i) => {
    const rr = i + 2;
    const milik = hitung.filter((h) => h.penutup === p.nama);
    const jml = milik.length;
    const lewat = milik.filter((h) => h.status === "Lewat").length;
    const rata = jml ? milik.reduce((a, h) => a + h.ttr, 0) / jml : 0;
    s3.getRow(rr).values = [
      p.nama, p.inisial,
      { formula: `COUNTIF('Tiket Close'!H:H,A${rr})`, result: jml },
      { formula: `IFERROR(AVERAGEIF('Tiket Close'!H:H,A${rr},'Tiket Close'!K:K),0)`, result: rata },
      { formula: `COUNTIFS('Tiket Close'!H:H,A${rr},'Tiket Close'!M:M,"Lewat")`, result: lewat },
      { formula: `IF(C${rr}=0,0,(C${rr}-E${rr})/C${rr})`, result: jml ? (jml - lewat) / jml : 0 },
    ];
    s3.getRow(rr).getCell(4).numFmt = "0.00";
    s3.getRow(rr).getCell(6).numFmt = "0%";
  });

  mkdirSync("ekspor", { recursive: true });
  const jalur = "ekspor/rekap-tiket-close.xlsx";
  await wb.xlsx.writeFile(jalur);
  return jalur;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log("Excel dibuat:", await buatExcel());
}