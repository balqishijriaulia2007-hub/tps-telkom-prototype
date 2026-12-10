import { useEffect, useState } from "react";

const URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

type Baris = { sub_regional: string; distrik: string; jam_0_1: number; jam_1_2: number; jam_2_36: number; jam_36_6: number; jam_lebih_6: number; total: number };
type Tiket = {
  ticket_id: string; sto: string | null; kategori: string; judul: string; status: string;
  pic_telegram: string | null; ditutup_oleh: string | null; waktu_mulai: string; waktu_selesai: string | null;
  districts: { nama: string; sub_regional: string } | null;
  ticket_updates: { keterangan: string; created_at: string }[];
};
type Pic = { username: string; nama: string; inisial: string; sub_regional: string | null; aktif: boolean; status_kerja?: string; cuti_sampai?: string | null };
type Aktivitas = { jenis: string; keterangan: string; oleh: string | null; created_at: string; tickets: { ticket_id: string; districts: { nama: string } | null } | null };

const KOLOM = [["jam_0_1", "0-1 jam"], ["jam_1_2", "1-2 jam"], ["jam_2_36", "2-3,6 jam"], ["jam_36_6", "3,6-6 jam"], ["jam_lebih_6", "> 6 jam"], ["total", "Total"]] as const;
type Kunci = (typeof KOLOM)[number][0];
const SUB = ["Sumbagut", "Sumbagteng", "Sumbagsel"];
const TARGET: Record<string, number> = { K2: 216, K3: 432 };

async function ambil<T>(jalur: string): Promise<T> {
  const res = await fetch(`${URL}/rest/v1/${jalur}`, { headers: { apikey: KEY as string } });
  if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
  return res.json() as Promise<T>;
}
const jumlah = (rows: Baris[], k: Kunci) => rows.reduce((a, r) => a + r[k], 0);
const jam = (m: number) => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(Math.floor(m % 60)).padStart(2, "0");
const menitDari = (iso: string, akhir: number) => (akhir - new Date(iso).getTime()) / 60000;

export default function RekapTTR() {
  const [rekap, setRekap] = useState<Baris[]>([]);
  const [tiket, setTiket] = useState<Tiket[]>([]);
  const [pics, setPics] = useState<Pic[]>([]);
  const [feed, setFeed] = useState<Aktivitas[]>([]);
  const [galat, setGalat] = useState<string | null>(null);
  const [waktu, setWaktu] = useState<Date | null>(null);
  const [tab, setTab] = useState<"aktif" | "petugas" | "selesai">("aktif");

  useEffect(() => {
    if (!URL || !KEY) {
      setGalat("VITE_SUPABASE_URL atau VITE_SUPABASE_PUBLISHABLE_KEY belum diisi.");
      return;
    }
    let aktif = true;
    const muat = async () => {
      try {
        const [r, t, p, f] = await Promise.all([
          ambil<Baris[]>("rekap_ttr?select=*"),
          ambil<Tiket[]>("tickets?select=ticket_id,sto,kategori,judul,status,pic_telegram,ditutup_oleh,waktu_mulai,waktu_selesai,districts(nama,sub_regional),ticket_updates(keterangan,created_at)&order=waktu_mulai.asc"),
          ambil<Pic[]>("pics?select=*&order=nama"),
          ambil<Aktivitas[]>("ticket_updates?select=jenis,keterangan,oleh,created_at,tickets(ticket_id,districts(nama))&order=created_at.desc&limit=8"),
        ]);
        if (!aktif) return;
        setRekap(r); setTiket(t); setPics(p); setFeed(f); setGalat(null); setWaktu(new Date());
      } catch (e) {
        if (aktif) setGalat((e as Error).message);
      }
    };
    muat();
    const id = setInterval(muat, 30000);
    return () => { aktif = false; clearInterval(id); };
  }, []);

  const skrg = Date.now();
  const aktifList = tiket.filter((t) => t.status !== "Closed").sort((a, b) => a.waktu_mulai.localeCompare(b.waktu_mulai));
  const belum = aktifList.filter((t) => !t.pic_telegram);
  const proses = aktifList.filter((t) => t.pic_telegram);
  const selesai = tiket.filter((t) => t.status === "Closed").sort((a, b) => (b.waktu_selesai ?? "").localeCompare(a.waktu_selesai ?? ""));
  const selesai24 = selesai.filter((t) => t.waktu_selesai && skrg - new Date(t.waktu_selesai).getTime() < 86400000);
  const lewatSla = aktifList.filter((t) => menitDari(t.waktu_mulai, skrg) > (TARGET[t.kategori] ?? 0));
  const namaPic = (u: string | null) => pics.find((p) => "@" + p.username === (u ?? "").toLowerCase());
  const cutiAktif = (p: Pic) => p.status_kerja === "cuti" && (!p.cuti_sampai || new Date(p.cuti_sampai).getTime() > skrg);

  const kartu = [
    ["Belum ditangani", belum.length, "text-red-600"],
    ["Sedang ditangani", proses.length, "text-amber-600"],
    ["Selesai 24 jam", selesai24.length, "text-green-600"],
    ["Melewati SLA", lewatSla.length, "text-red-700"],
  ] as const;

  return (
    <div className="min-h-screen bg-slate-50 p-4 text-slate-800 md:p-8">
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold">Tiket Aktif Area 1 (Simulasi, Data Contoh)</h1>
            <p className="text-sm text-slate-500">
              {waktu ? `Terhubung ke Telegram. Diperbarui ${waktu.toLocaleTimeString("id-ID")} WIB (otomatis tiap 30 detik)` : "Memuat..."}
            </p>
          </div>
          <span className="flex items-center gap-2 text-xs text-slate-500">
            <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-green-500" /> LIVE
          </span>
        </div>

        {galat && <div className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">Gagal memuat data: {galat}</div>}

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {kartu.map(([nama, n, warna]) => (
            <div key={nama} className="rounded-xl border bg-white p-4 shadow-sm">
              <div className="text-xs text-slate-500">{nama}</div>
              <div className={`text-3xl font-bold ${warna}`}>{n}</div>
            </div>
          ))}
        </div>

        <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-red-700 text-white">
              <tr>
                <th className="px-3 py-2 text-left">Region / Distrik</th>
                {KOLOM.map(([k, nama]) => <th key={k} className="px-3 py-2 text-center">{nama}</th>)}
              </tr>
            </thead>
            <tbody>
              {SUB.map((s) => <BlokSub key={s} nama={s} rows={rekap.filter((r) => r.sub_regional === s)} />)}
              <tr className="bg-slate-800 font-bold text-white">
                <td className="px-3 py-2">AREA 1</td>
                {KOLOM.map(([k]) => <td key={k} className="px-3 py-2 text-center">{jumlah(rekap, k)}</td>)}
              </tr>
            </tbody>
          </table>
        </div>

        <div className="flex gap-2">
          {([["aktif", "Tiket aktif"], ["petugas", "Petugas (PIC)"], ["selesai", "Tiket selesai"]] as const).map(([k, nama]) => (
            <button key={k} onClick={() => setTab(k)}
              className={`rounded-lg px-4 py-2 text-sm font-medium ${tab === k ? "bg-red-700 text-white" : "bg-white text-slate-600 border"}`}>
              {nama}
            </button>
          ))}
        </div>

        {tab === "aktif" && (
          <Tabel kepala={["Tiket", "Distrik", "STO", "Kat.", "TTR", "Status", "PIC", "Update terakhir"]}>
            {aktifList.map((t) => {
              const m = menitDari(t.waktu_mulai, skrg);
              const tg = TARGET[t.kategori] ?? 0;
              const warna = m > tg ? "text-red-600" : m > tg * 0.8 ? "text-amber-600" : "text-green-600";
              const upd = [...t.ticket_updates].sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
              const p = namaPic(t.pic_telegram);
              return (
                <tr key={t.ticket_id} className="border-t">
                  <td className="px-3 py-2 font-medium">{t.ticket_id}</td>
                  <td className="px-3 py-2">{t.districts?.nama}</td>
                  <td className="px-3 py-2">{t.sto ?? "-"}</td>
                  <td className="px-3 py-2 text-center">{t.kategori}</td>
                  <td className={`px-3 py-2 text-center font-semibold ${warna}`}>{jam(m)}</td>
                  <td className="px-3 py-2">
                    {t.pic_telegram
                      ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700">Ditangani</span>
                      : <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700">Belum ditangani</span>}
                  </td>
                  <td className="px-3 py-2">{p ? `${p.nama} (${p.inisial})` : t.pic_telegram ?? "-"}</td>
                  <td className="px-3 py-2 text-slate-600">{upd ? upd.keterangan : "belum ada update"}</td>
                </tr>
              );
            })}
          </Tabel>
        )}

        {tab === "petugas" && (
          <Tabel kepala={["Nama", "Inisial", "Status", "Username Telegram", "Sedang ditangani", "Selesai", "Rata-rata TTR", "Tiket aktif"]}>
            {pics.map((p) => {
              const u = "@" + p.username;
              const aktifP = aktifList.filter((t) => (t.pic_telegram ?? "").toLowerCase() === u);
              const selP = selesai.filter((t) => (t.ditutup_oleh ?? "").toLowerCase() === u);
              const rata = selP.length ? selP.reduce((a, t) => a + menitDari(t.waktu_mulai, new Date(t.waktu_selesai as string).getTime()), 0) / selP.length : 0;
              return (
                <tr key={p.username} className="border-t">
                  <td className="px-3 py-2 font-medium">{p.nama}</td>
                  <td className="px-3 py-2 text-center">{p.inisial}</td>
                  <td className="px-3 py-2 text-center">
                    {cutiAktif(p)
                      ? <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-700">Cuti{p.cuti_sampai ? ` s/d ${new Date(new Date(p.cuti_sampai).getTime() - 3600000).toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "short" })}` : ""}</span>
                      : p.aktif
                        ? <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700">Masuk</span>
                        : <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs text-slate-600">Pulang</span>}
                  </td>
                  <td className="px-3 py-2">{u}</td>
                  <td className="px-3 py-2 text-center">{aktifP.length}</td>
                  <td className="px-3 py-2 text-center">{selP.length}</td>
                  <td className="px-3 py-2 text-center">{selP.length ? jam(rata) : "-"}</td>
                  <td className="px-3 py-2 text-slate-600">{aktifP.map((t) => t.ticket_id).join(", ") || "-"}</td>
                </tr>
              );
            })}
          </Tabel>
        )}

        {tab === "selesai" && (
          <Tabel kepala={["Tiket", "Distrik", "Kat.", "TTR", "Status SLA", "Ditutup oleh"]}>
            {selesai.map((t) => {
              const m = menitDari(t.waktu_mulai, new Date(t.waktu_selesai as string).getTime());
              const ok = m <= (TARGET[t.kategori] ?? 0);
              const p = namaPic(t.ditutup_oleh);
              return (
                <tr key={t.ticket_id} className="border-t">
                  <td className="px-3 py-2 font-medium">{t.ticket_id}</td>
                  <td className="px-3 py-2">{t.districts?.nama}</td>
                  <td className="px-3 py-2 text-center">{t.kategori}</td>
                  <td className="px-3 py-2 text-center">{jam(m)}</td>
                  <td className={`px-3 py-2 text-center font-semibold ${ok ? "text-green-600" : "text-red-600"}`}>{ok ? "Sesuai" : "Lewat"}</td>
                  <td className="px-3 py-2">{p ? `${p.nama} (${p.inisial})` : t.ditutup_oleh ?? "-"}</td>
                </tr>
              );
            })}
          </Tabel>
        )}

        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <h2 className="mb-2 text-sm font-semibold">Aktivitas terbaru dari Telegram</h2>
          <ul className="space-y-1 text-sm text-slate-600">
            {feed.map((a, i) => {
              const p = namaPic(a.oleh);
              return (
                <li key={i}>
                  <span className="text-slate-400">{new Date(a.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}</span>{" "}
                  <b>{a.tickets?.ticket_id}</b> ({a.tickets?.districts?.nama}) {a.jenis === "penutupan" ? "ditutup" : "update"}
                  {p ? ` oleh ${p.inisial}` : ""}: {a.keterangan}
                </li>
              );
            })}
            {feed.length === 0 && <li className="text-slate-400">Belum ada aktivitas.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}

function Tabel({ kepala, children }: { kepala: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
      <table className="w-full text-sm">
        <thead className="bg-slate-100 text-slate-600">
          <tr>{kepala.map((h) => <th key={h} className="px-3 py-2 text-left">{h}</th>)}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

function BlokSub({ nama, rows }: { nama: string; rows: Baris[] }) {
  return (
    <>
      <tr className="bg-red-50 font-bold">
        <td className="px-3 py-2">{nama.toUpperCase()}</td>
        {KOLOM.map(([k]) => <td key={k} className="px-3 py-2 text-center">{jumlah(rows, k)}</td>)}
      </tr>
      {rows.map((r) => (
        <tr key={r.distrik} className="border-t">
          <td className="px-3 py-1.5 pl-6">{r.distrik}</td>
          {KOLOM.map(([k]) => <td key={k} className="px-3 py-1.5 text-center text-slate-600">{r[k] || ""}</td>)}
        </tr>
      ))}
    </>
  );
}