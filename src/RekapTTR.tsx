import { useEffect, useState } from "react";

const URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

type Baris = {
  sub_regional: string;
  distrik: string;
  jam_0_1: number;
  jam_1_2: number;
  jam_2_36: number;
  jam_36_6: number;
  jam_lebih_6: number;
  total: number;
};

type Tiket = {
  ticket_id: string;
  sto: string | null;
  kategori: string;
  judul: string;
  status: string;
  pic_telegram: string | null;
  waktu_mulai: string;
  districts: { nama: string; sub_regional: string } | null;
  ticket_updates: { keterangan: string; created_at: string }[];
};

const KOLOM = [
  ["jam_0_1", "0-1 jam"],
  ["jam_1_2", "1-2 jam"],
  ["jam_2_36", "2-3,6 jam"],
  ["jam_36_6", "3,6-6 jam"],
  ["jam_lebih_6", "> 6 jam"],
  ["total", "Total"],
] as const;

type Kunci = (typeof KOLOM)[number][0];

const SUB = ["Sumbagut", "Sumbagteng", "Sumbagsel"];

async function ambil<T>(jalur: string): Promise<T> {
  const res = await fetch(`${URL}/rest/v1/${jalur}`, { headers: { apikey: KEY as string } });
  if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
  return res.json() as Promise<T>;
}

const jumlah = (rows: Baris[], k: Kunci) => rows.reduce((a, r) => a + r[k], 0);

const jam = (menit: number) =>
  String(Math.floor(menit / 60)).padStart(2, "0") + ":" + String(Math.floor(menit % 60)).padStart(2, "0");

export default function RekapTTR() {
  const [rekap, setRekap] = useState<Baris[]>([]);
  const [tiket, setTiket] = useState<Tiket[]>([]);
  const [galat, setGalat] = useState<string | null>(null);
  const [waktu, setWaktu] = useState<Date | null>(null);

  useEffect(() => {
    if (!URL || !KEY) {
      setGalat("VITE_SUPABASE_URL atau VITE_SUPABASE_PUBLISHABLE_KEY belum diisi di .env.local (lalu jalankan ulang npm run dev).");
      return;
    }
    let aktif = true;
    const muat = async () => {
      try {
        const [r, t] = await Promise.all([
          ambil<Baris[]>("rekap_ttr?select=*"),
          ambil<Tiket[]>(
            "tickets?select=ticket_id,sto,kategori,judul,status,pic_telegram,waktu_mulai," +
              "districts(nama,sub_regional),ticket_updates(keterangan,created_at)" +
              "&status=neq.Closed&order=waktu_mulai.asc"
          ),
        ]);
        if (!aktif) return;
        setRekap(r);
        setTiket(t);
        setGalat(null);
        setWaktu(new Date());
      } catch (e) {
        if (aktif) setGalat((e as Error).message);
      }
    };
    muat();
    const id = setInterval(muat, 30000);
    return () => {
      aktif = false;
      clearInterval(id);
    };
  }, []);

  const sekarang = Date.now();
  const urut = [...tiket].sort(
    (a, b) => new Date(a.waktu_mulai).getTime() - new Date(b.waktu_mulai).getTime()
  );

  return (
    <div className="min-h-screen bg-slate-50 p-4 text-slate-800 md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="text-xl font-bold">Tiket Aktif Area 1 (Data Contoh)</h1>
          <p className="text-sm text-slate-500">
            {waktu ? `Diperbarui ${waktu.toLocaleTimeString("id-ID")} WIB, otomatis tiap 30 detik` : "Memuat..."}
          </p>
        </div>

        {galat && (
          <div className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
            Gagal memuat data: {galat}
          </div>
        )}

        <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-red-700 text-white">
              <tr>
                <th className="px-3 py-2 text-left">Region / Distrik</th>
                {KOLOM.map(([k, nama]) => (
                  <th key={k} className="px-3 py-2 text-center">{nama}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SUB.map((s) => {
                const rows = rekap.filter((r) => r.sub_regional === s);
                return (
                  <FragmenSub key={s} nama={s} rows={rows} />
                );
              })}
              <tr className="bg-slate-800 font-bold text-white">
                <td className="px-3 py-2">AREA 1</td>
                {KOLOM.map(([k]) => (
                  <td key={k} className="px-3 py-2 text-center">{jumlah(rekap, k)}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="px-3 py-2 text-left">Tiket</th>
                <th className="px-3 py-2 text-left">Distrik</th>
                <th className="px-3 py-2 text-left">STO</th>
                <th className="px-3 py-2 text-center">Kat.</th>
                <th className="px-3 py-2 text-center">TTR</th>
                <th className="px-3 py-2 text-left">PIC</th>
                <th className="px-3 py-2 text-left">Update terakhir</th>
              </tr>
            </thead>
            <tbody>
              {urut.map((t) => {
                const menit = (sekarang - new Date(t.waktu_mulai).getTime()) / 60000;
                const target = t.kategori === "K2" ? 216 : 432;
                const warna = menit > target ? "text-red-600" : menit > target * 0.8 ? "text-amber-600" : "text-green-600";
                const upd = [...t.ticket_updates].sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
                return (
                  <tr key={t.ticket_id} className="border-t">
                    <td className="px-3 py-2 font-medium">{t.ticket_id}</td>
                    <td className="px-3 py-2">{t.districts?.nama}</td>
                    <td className="px-3 py-2">{t.sto ?? "-"}</td>
                    <td className="px-3 py-2 text-center">{t.kategori}</td>
                    <td className={`px-3 py-2 text-center font-semibold ${warna}`}>{jam(menit)}</td>
                    <td className="px-3 py-2">
                      {t.pic_telegram ?? <span className="text-amber-600">belum ditangani</span>}
                    </td>
                    <td className="px-3 py-2 text-slate-600">{upd ? upd.keterangan : "belum ada update"}</td>
                  </tr>
                );
              })}
              {urut.length === 0 && !galat && (
                <tr><td colSpan={7} className="px-3 py-6 text-center text-slate-400">Tidak ada tiket aktif.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function FragmenSub({ nama, rows }: { nama: string; rows: Baris[] }) {
  return (
    <>
      <tr className="bg-red-50 font-bold">
        <td className="px-3 py-2">{nama.toUpperCase()}</td>
        {KOLOM.map(([k]) => (
          <td key={k} className="px-3 py-2 text-center">{jumlah(rows, k)}</td>
        ))}
      </tr>
      {rows.map((r) => (
        <tr key={r.distrik} className="border-t">
          <td className="px-3 py-1.5 pl-6">{r.distrik}</td>
          {KOLOM.map(([k]) => (
            <td key={k} className="px-3 py-1.5 text-center text-slate-600">{r[k] || ""}</td>
          ))}
        </tr>
      ))}
    </>
  );
}