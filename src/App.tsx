import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard,
  Ticket,
  Clock,
  Trophy,
  Users,
  MapPin,
  FileBarChart2,
  Send,
  RefreshCw,
  Settings,
  Search,
  Bell,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Activity,
  Plus,
  Edit3,
  Eye,
  Download,
  Printer,
  Play,
  Pause,
  RotateCcw,
  FastForward,
  ShieldCheck,
  Radio,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  Filter,
  MessageSquare,
  Calendar,
  Sliders,
  Info,
  Sparkles,
  Award,
  TrendingUp,
  Layers,
  Check
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';

// ============================================================================
// CENTRALIZED SIMULATION DATA & SLA UTILITIES
// ============================================================================

const INITIAL_SLA_CONFIG = {
  VIP: { label: 'VIP Enterprise / Backbone', hours: 2, warningThresholdPercent: 75 },
  K1: { label: 'Prioritas Tinggi (K1)', hours: 4, warningThresholdPercent: 75 },
  K2: { label: 'Prioritas Menengah (K2)', hours: 6, warningThresholdPercent: 75 },
  K3: { label: 'Prioritas Reguler (K3)', hours: 12, warningThresholdPercent: 80 }
};

const INITIAL_REGIONS = [
  { id: 'REG-01', subRegional: 'Sumbagut', wilayah: 'Witel Medan', distrik: 'Distrik Medan Kota', telegramGroup: 'TPS Assurance - Medan Kota' },
  { id: 'REG-02', subRegional: 'Sumbagut', wilayah: 'Witel Medan', distrik: 'Distrik Binjai Deli', telegramGroup: 'TPS Assurance - Binjai Deli' },
  { id: 'REG-03', subRegional: 'Sumbagut', wilayah: 'Witel Sumut', distrik: 'Distrik Pematangsiantar', telegramGroup: 'TPS Assurance - Siantar Hub' },
  { id: 'REG-04', subRegional: 'Sumbagut', wilayah: 'Witel Sumut', distrik: 'Distrik Tanjung Balai Asahan', telegramGroup: 'TPS Assurance - Asahan TJB' },
  { id: 'REG-05', subRegional: 'Sumbagteng', wilayah: 'Witel Riau Daratan', distrik: 'Distrik Pekanbaru', telegramGroup: 'TPS Assurance - Pekanbaru Core' },
  { id: 'REG-06', subRegional: 'Sumbagteng', wilayah: 'Witel Riau Kepulauan', distrik: 'Distrik Batam', telegramGroup: 'TPS Assurance - Batam Ops' },
  { id: 'REG-07', subRegional: 'Sumbagteng', wilayah: 'Witel Sumbar', distrik: 'Distrik Padang', telegramGroup: 'TPS Assurance - Padang Alert' },
  { id: 'REG-08', subRegional: 'Sumbagsel', wilayah: 'Witel Jambi', distrik: 'Distrik Jambi Kota', telegramGroup: 'TPS Assurance - Jambi Ops' },
  { id: 'REG-09', subRegional: 'Sumbagsel', wilayah: 'Witel Sumsel', distrik: 'Distrik Palembang', telegramGroup: 'TPS Assurance - Palembang Hub' },
  { id: 'REG-10', subRegional: 'Sumbagsel', wilayah: 'Witel Lampung', distrik: 'Distrik Bandar Lampung', telegramGroup: 'TPS Assurance - Lampung Ops' }
];

const INITIAL_TECHNICIANS = [
  { id: 'TEK-SUM-001', nama: 'Andi Pratama', wilayah: 'Witel Medan', distrik: 'Distrik Medan Kota', status: 'On Duty', avgMinutes: 118, baseCompleted: 42 },
  { id: 'TEK-SUM-002', nama: 'Rizky Saputra', wilayah: 'Witel Medan', distrik: 'Distrik Binjai Deli', status: 'Aktif', avgMinutes: 132, baseCompleted: 38 },
  { id: 'TEK-SUM-003', nama: 'Dedi Kurniawan', wilayah: 'Witel Sumut', distrik: 'Distrik Tanjung Balai Asahan', status: 'On Duty', avgMinutes: 125, baseCompleted: 35 },
  { id: 'TEK-SUM-004', nama: 'Hendra Wijaya', wilayah: 'Witel Riau Daratan', distrik: 'Distrik Pekanbaru', status: 'Aktif', avgMinutes: 140, baseCompleted: 31 },
  { id: 'TEK-SUM-005', nama: 'Fajar Nugroho', wilayah: 'Witel Riau Kepulauan', distrik: 'Distrik Batam', status: 'On Duty', avgMinutes: 112, baseCompleted: 45 },
  { id: 'TEK-SUM-006', nama: 'Budi Santoso', wilayah: 'Witel Sumbar', distrik: 'Distrik Padang', status: 'Aktif', avgMinutes: 155, baseCompleted: 29 },
  { id: 'TEK-SUM-007', nama: 'Eko Prasetyo', wilayah: 'Witel Sumsel', distrik: 'Distrik Palembang', status: 'On Duty', avgMinutes: 129, baseCompleted: 36 },
  { id: 'TEK-SUM-008', nama: 'Surya Darma', wilayah: 'Witel Lampung', distrik: 'Distrik Bandar Lampung', status: 'Off Duty', avgMinutes: 162, baseCompleted: 27 }
];

const INITIAL_TICKETS = [
  {
    id: 'INC2026001',
    wilayah: 'Witel Medan',
    distrik: 'Distrik Medan Kota',
    kategori: 'VIP',
    teknisiId: 'TEK-SUM-001',
    deskripsi: 'Gangguan Link Metro-E Corporate Node Medan Merdeka (Redaman Tinggi)',
    status: 'On Progress',
    elapsedMinutes: 98,
    waktuMulai: '2026-12-09 08:40:00',
    symptom: 'Port Metro-E Down / Packet Loss > 45%',
    indikasi: 'Bending kabel patchcord & konektor kotor pada OTB STO',
    actualSolution: 'Re-terminasi pigtail & pembersihan konektor optik',
    incidentDomain: 'METRO-CORE',
    datek: 'ME-D2-MDN-01 / GE-0/2/14',
    notes: [{ time: '09:05', author: 'Andi Pratama', text: 'Tim tiba di STO Medan, melakukan pengukuran OTDR.' }],
    history: [
      { time: '08:40', status: 'Open', note: 'Tiket terdeteksi otomatis oleh NMS' },
      { time: '08:52', status: 'On Progress', note: 'Dispatched ke teknisi Andi Pratama' }
    ]
  },
  {
    id: 'INC2026002',
    wilayah: 'Witel Sumut',
    distrik: 'Distrik Tanjung Balai Asahan',
    kategori: 'K1',
    teknisiId: 'TEK-SUM-003',
    deskripsi: 'Kabel Distribusi 48 Core Putus Terkena Alat Berat Proyek Drainase',
    status: 'On Progress',
    elapsedMinutes: 255,
    waktuMulai: '2026-12-09 06:05:00',
    symptom: 'LOS Massal pada 3 ODP Cluster Tanjung Balai',
    indikasi: 'Putus kabel udara span tiang T-14 ke T-15',
    actualSolution: 'Penarikan kabel pengganti 120m & splicing closure',
    incidentDomain: 'ACCESS-FO',
    datek: 'GPON03-D2-TJB-02 / ODP-TJB-A04/01',
    notes: [{ time: '07:15', author: 'Dedi Kurniawan', text: 'Persiapan material closure & kabel figure-8 di lokasi.' }],
    history: [
      { time: '06:05', status: 'Open', note: 'Laporan gangguan massal masuk' },
      { time: '06:20', status: 'On Progress', note: 'Teknisi meluncur ke titik putus' }
    ]
  },
  {
    id: 'INC2026003',
    wilayah: 'Witel Riau Daratan',
    distrik: 'Distrik Pekanbaru',
    kategori: 'K2',
    teknisiId: 'TEK-SUM-004',
    deskripsi: 'Degradasi Optical Power OLT GPON02 Pekanbaru Sudirman',
    status: 'On Progress',
    elapsedMinutes: 140,
    waktuMulai: '2026-12-09 08:00:00',
    symptom: 'Rx Power turun di bawah -26 dBm pada 16 ONT',
    indikasi: 'Splitter 1:8 pada ODC mengalami redaman tinggi',
    actualSolution: 'Penggantian modul splitter pasif di ODC',
    incidentDomain: 'ODC-PASSIVE',
    datek: 'GPON02-D2-PKU-01 / ODC-PKU-FA/08',
    notes: [{ time: '08:30', author: 'Hendra Wijaya', text: 'Pengecekan redaman di ODC Sudirman.' }],
    history: [
      { time: '08:00', status: 'Open', note: 'Tiket dibuat oleh ROC Sumatra' },
      { time: '08:15', status: 'On Progress', note: 'Penanganan lapangan dimulai' }
    ]
  },
  {
    id: 'INC2026004',
    wilayah: 'Witel Riau Kepulauan',
    distrik: 'Distrik Batam',
    kategori: 'VIP',
    teknisiId: 'TEK-SUM-005',
    deskripsi: 'Intermittent Latency Jalur Backhaul Kawasan Industri Batamindo',
    status: 'Closed',
    elapsedMinutes: 85,
    waktuMulai: '2026-12-09 07:00:00',
    symptom: 'CRC Error meningkat pada interface uplink',
    indikasi: 'SFP transceiver mengalami overheat',
    actualSolution: 'Penggantian modul SFP 10G LR & normalisasi suhu rak',
    incidentDomain: 'BACKHAUL-TX',
    datek: 'PE-D2-BTM-02 / XE-0/1/0',
    notes: [{ time: '08:25', author: 'Fajar Nugroho', text: 'Traffic normal kembali, zero packet loss.' }],
    history: [
      { time: '07:00', status: 'Open', note: 'Alert VIP terpicu' },
      { time: '07:10', status: 'On Progress', note: 'Teknisi on-site' },
      { time: '08:25', status: 'Closed', note: 'Tiket ditutup & tervalidasi' }
    ]
  },
  {
    id: 'INC2026005',
    wilayah: 'Witel Sumsel',
    distrik: 'Distrik Palembang',
    kategori: 'K1',
    teknisiId: 'TEK-SUM-007',
    deskripsi: 'Gangguan Dropcore & ODP Terbakar Akibat Korsleting Listrik Tiang',
    status: 'On Progress',
    elapsedMinutes: 192,
    waktuMulai: '2026-12-09 07:10:00',
    symptom: 'Alarm Dying Gasp & LOS pada ODP-PLG-C12',
    indikasi: 'Box ODP meleleh terkena percikan kabel PLN',
    actualSolution: 'Pemasangan box ODP baru & penyambungan ulang 8 core',
    incidentDomain: 'ODP-PASSIVE',
    datek: 'GPON04-D2-PLG-03 / ODP-PLG-C12/04',
    notes: [{ time: '08:10', author: 'Eko Prasetyo', text: 'Menunggu koordinasi aman dari petugas kelistrikan setempat.' }],
    history: [
      { time: '07:10', status: 'Open', note: 'Tiket masuk antrian' },
      { time: '07:35', status: 'On Progress', note: 'Dispatched ke Eko Prasetyo' }
    ]
  },
  {
    id: 'INC2026006',
    wilayah: 'Witel Sumbar',
    distrik: 'Distrik Padang',
    kategori: 'K3',
    teknisiId: 'TEK-SUM-006',
    deskripsi: 'Gangguan Layanan HSI Pelanggan Bisnis Area Khatib Sulaiman',
    status: 'Open',
    elapsedMinutes: 65,
    waktuMulai: '2026-12-09 09:15:00',
    symptom: 'ONT kedip merah (LOS)',
    indikasi: 'Putus dropwire tertimpa dahan pohon',
    actualSolution: 'Penarikan ulang kabel dropcore 80m',
    incidentDomain: 'ACCESS-DROPCORE',
    datek: 'GPON01-D2-PDG-02 / ODP-PDG-B07/02',
    notes: [{ time: '09:20', author: 'ROC Sumatra', text: 'Menunggu konfirmasi dispatch teknisi.' }],
    history: [{ time: '09:15', status: 'Open', note: 'Tiket baru terdaftar' }]
  },
  {
    id: 'INC2026007',
    wilayah: 'Witel Lampung',
    distrik: 'Distrik Bandar Lampung',
    kategori: 'K2',
    teknisiId: 'TEK-SUM-008',
    deskripsi: 'Gangguan Konektivitas Node B Telkomsel Site Tanjung Karang',
    status: 'Closed',
    elapsedMinutes: 175,
    waktuMulai: '2026-12-09 05:30:00',
    symptom: 'Link transport eNodeB down',
    indikasi: 'Konektor patchcord di enclosure BTS kendur',
    actualSolution: 'Pengencangan & pengukuran redaman ulang (-17.4 dBm)',
    incidentDomain: 'MOBILE-BACKHAUL',
    datek: 'ME-D2-BDL-01 / GE-0/3/8',
    notes: [{ time: '08:25', author: 'Surya Darma', text: 'Site on-air normal.' }],
    history: [
      { time: '05:30', status: 'Open', note: 'Tiket masuk' },
      { time: '08:25', status: 'Closed', note: 'Selesai ditangani' }
    ]
  }
];

const WEEKLY_TREND_DATA = [
  { day: 'Sen', masuk: 48, selesai: 45 },
  { day: 'Sel', masuk: 52, selesai: 50 },
  { day: 'Rab', masuk: 44, selesai: 43 },
  { day: 'Kam', masuk: 61, selesai: 57 },
  { day: 'Jum', masuk: 55, selesai: 53 },
  { day: 'Sab', masuk: 39, selesai: 38 },
  { day: 'Min', masuk: 34, selesai: 32 }
];

const SLA_PERFORMANCE_DATA = [
  { bulan: 'Jul', compliance: 92.4, target: 94.0 },
  { bulan: 'Agu', compliance: 93.1, target: 94.0 },
  { bulan: 'Sep', compliance: 94.5, target: 94.0 },
  { bulan: 'Okt', compliance: 93.8, target: 94.0 },
  { bulan: 'Nov', compliance: 95.2, target: 94.0 },
  { bulan: 'Des', compliance: 95.8, target: 94.0 }
];

const INITIAL_SYNC_HISTORY = [
  {
    id: 'SYNC-2026-100',
    timestamp: '2026-12-09 10:00:00',
    source: 'Export_Assurance_Sumatra_Batch_100.xlsx',
    status: 'Berhasil',
    totalRead: 428,
    totalFailed: 0,
    duration: '1.8 dtk'
  },
  {
    id: 'SYNC-2026-099',
    timestamp: '2026-12-09 09:30:00',
    source: 'Export_Assurance_Sumatra_Batch_099.xlsx',
    status: 'Berhasil',
    totalRead: 425,
    totalFailed: 0,
    duration: '1.7 dtk'
  }
];

const INITIAL_TELEGRAM_LOGS = [
  {
    id: 'TG-902',
    time: '09:55:12',
    ticketId: 'INC2026002',
    group: 'TPS Assurance - Asahan TJB',
    condition: 'MERAH',
    status: 'Simulasi Terkirim'
  },
  {
    id: 'TG-901',
    time: '09:42:05',
    ticketId: 'INC2026001',
    group: 'TPS Assurance - Medan Kota',
    condition: 'KUNING',
    status: 'Simulasi Terkirim'
  }
];

function formatMinutesToHHMMSS(totalMinutes) {
  const isNegative = totalMinutes < 0;
  const absMins = Math.abs(Math.round(totalMinutes));
  const hrs = String(Math.floor(absMins / 60)).padStart(2, '0');
  const mins = String(absMins % 60).padStart(2, '0');
  return `${isNegative ? '-' : ''}${hrs}:${mins}:00`;
}

function computeTicketSLA(ticket, simOffsetMinutes, slaConfig) {
  const cfg = slaConfig[ticket.kategori] || { hours: 6, warningThresholdPercent: 75 };
  const slaHours = cfg.hours;
  const totalAllowedMinutes = slaHours * 60;
  const effectiveElapsed =
    ticket.status === 'Closed' ? ticket.elapsedMinutes : ticket.elapsedMinutes + simOffsetMinutes;
  const remainingMinutes = totalAllowedMinutes - effectiveElapsed;
  const percentUsed = Math.min(100, Math.max(0, Math.round((effectiveElapsed / totalAllowedMinutes) * 100)));

  let indicator = 'HIJAU';
  if (ticket.status !== 'Closed') {
    if (remainingMinutes <= 0) {
      indicator = 'MERAH';
    } else if (percentUsed >= cfg.warningThresholdPercent) {
      indicator = 'KUNING';
    }
  }

  // Calculate readable deadline time from waktuMulai
  const startDate = new Date(ticket.waktuMulai.replace(' ', 'T'));
  const deadlineDate = new Date(startDate.getTime() + totalAllowedMinutes * 60000);
  const deadlineStr = isNaN(deadlineDate.getTime())
    ? `+${slaHours}j`
    : deadlineDate.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';

  return {
    slaHours,
    effectiveElapsed,
    remainingMinutes,
    percentUsed,
    indicator,
    deadlineStr
  };
}

// ============================================================================
// CUSTOM BRAND LOGO COMPONENTS (TELKOM INDONESIA & TPS ASSURANCE EMBLEMS)
// ============================================================================

function TelkomIndonesiaLogo({ compact = false }) {
  return (
    <div className="inline-flex items-center gap-2 bg-white px-2.5 py-1.5 rounded-xl border border-slate-200 shadow-2xs select-none">
      {/* Telkom Indonesia Hand & Ring Mark */}
      <svg
        width={compact ? '28' : '34'}
        height={compact ? '24' : '28'}
        viewBox="0 0 110 92"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        {/* Red 5-finger organic hand crest */}
        <path
          d="M36 44C33 32 34 16 40 15C45 14 46 27 47 31C49 23 53 10 59 11C64 12 61 26 59 31C64 23 73 11 78 14C83 17 75 29 70 35C77 28 89 19 94 23C98 27 87 38 79 44C87 40 99 36 101 41C103 46 89 53 77 57C67 60 44 56 36 44Z"
          fill="#E60000"
        />
        {/* Grey lower-left ring arc */}
        <path
          d="M42 40C31 44 26 56 30 67C34 78 46 84 58 80C66 77 72 70 73 62L63 60C62 65 58 69 53 70C46 72 39 68 37 61C35 55 39 48 46 46L42 40Z"
          fill="#6B7280"
        />
        {/* White inner ring cutout overlapping red hand */}
        <path
          d="M46 46C53 44 60 48 62 54C63 56 63 58 63 60L73 62C74 58 73 54 72 50C68 39 55 34 44 38L46 46Z"
          fill="#FFFFFF"
        />
      </svg>

      {!compact && (
        <div className="flex flex-col leading-none pr-0.5">
          <span className="font-extrabold text-slate-900 tracking-tight text-[13px]">
            Telkom
          </span>
          <span className="font-extrabold text-slate-900 tracking-tight text-[13px] mt-0.5">
            Indonesia
          </span>
          <span className="italic text-[8.5px] font-medium text-slate-600 mt-0.5">
            the world in your hand
          </span>
        </div>
      )}
    </div>
  );
}

function TPSAssuranceLogo({ compact = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none min-w-0">
      {/* Custom 3D Red Shield + T Monogram + Check + Orbit + Network Nodes */}
      <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm shrink-0 border border-slate-200 p-1">
        <svg
          viewBox="0 0 120 110"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
        >
          <defs>
            <linearGradient id="tpsShieldGrad" x1="20" y1="10" x2="95" y2="98" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF1A1A" />
              <stop offset="60%" stopColor="#D90000" />
              <stop offset="100%" stopColor="#8F0000" />
            </linearGradient>
            <linearGradient id="tpsOrbitGrad" x1="15" y1="80" x2="105" y2="25" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#B30000" />
              <stop offset="50%" stopColor="#FF1A1A" />
              <stop offset="100%" stopColor="#990000" />
            </linearGradient>
          </defs>

          {/* Left Speed Lines */}
          <rect x="10" y="42" width="16" height="3" rx="1.5" fill="#EF4444" />
          <rect x="6" y="48" width="20" height="3" rx="1.5" fill="#DC2626" />
          <rect x="14" y="54" width="14" height="3" rx="1.5" fill="#B91C1C" />

          {/* Main Shield Body */}
          <path
            d="M60 12L94 26V53C94 74 79 91 60 99C41 91 26 74 26 53V26L60 12Z"
            fill="#FFFFFF"
            stroke="url(#tpsShieldGrad)"
            strokeWidth="7"
            strokeLinejoin="round"
          />

          {/* Bold Red 'T' Monogram inside Shield */}
          <path
            d="M36 32H83L73 44H64V76L53 82V44H36V32Z"
            fill="url(#tpsShieldGrad)"
          />

          {/* White / Silver Checkmark Accent */}
          <path
            d="M55 56L65 66L86 43"
            stroke="#E2E8F0"
            strokeWidth="6.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Dynamic Red Orbital Swoosh */}
          <path
            d="M24 62C14 75 21 88 44 83C69 78 97 58 103 37C106 27 101 21 95 20C102 25 101 35 92 46C79 62 51 77 32 77C22 77 20 70 24 62Z"
            fill="url(#tpsOrbitGrad)"
          />

          {/* Top-Right Network Graph Nodes */}
          <line x1="72" y1="16" x2="88" y2="23" stroke="#DC2626" strokeWidth="3" />
          <line x1="88" y1="23" x2="92" y2="39" stroke="#DC2626" strokeWidth="3" />
          <line x1="74" y1="30" x2="88" y2="23" stroke="#DC2626" strokeWidth="3" />
          <circle cx="71" cy="15" r="5" fill="#FFFFFF" stroke="#DC2626" strokeWidth="3" />
          <circle cx="89" cy="23" r="5.5" fill="#FFFFFF" stroke="#DC2626" strokeWidth="3" />
          <circle cx="92" cy="40" r="4.5" fill="#FFFFFF" stroke="#DC2626" strokeWidth="3" />
        </svg>
      </div>

      {!compact && (
        <div className="min-w-0">
          <div className="flex items-center gap-1">
            <span className="font-black italic text-white tracking-tight text-base leading-none">
              TPS
            </span>
            <span className="px-1.5 py-0.5 rounded bg-white text-[#CC0000] font-black italic text-[10px] tracking-wider leading-none shadow-2xs">
              ASSURANCE
            </span>
          </div>
          <p className="text-[10px] font-semibold text-red-100 tracking-wider uppercase mt-1 truncate">
            Telkom Sumatra
          </p>
        </div>
      )}
    </div>
  );
}

function BrandHeader({ collapsed }) {
  return (
    <div className="flex items-center justify-between gap-2 px-3 py-3 border-b border-red-950/60 bg-[#990000]">
      <TPSAssuranceLogo compact={collapsed} />
    </div>
  );
}

// ============================================================================
// SLA BADGE COMPONENT
// ============================================================================

function SLABadge({ indicator, size = 'sm' }) {
  const styles = {
    HIJAU: {
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      dot: 'bg-emerald-500',
      label: 'HIJAU • AMAN'
    },
    KUNING: {
      bg: 'bg-amber-50 text-amber-800 border-amber-300',
      dot: 'bg-amber-500 animate-pulse',
      label: 'KUNING • MENDEKATI SLA'
    },
    MERAH: {
      bg: 'bg-red-50 text-red-700 border-red-300',
      dot: 'bg-red-600 animate-ping',
      label: 'MERAH • OVERDUE'
    }
  };
  const cfg = styles[indicator] || styles.HIJAU;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap ${
        size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
      } ${cfg.bg}`}
    >
      <span className="relative flex h-2 w-2">
        <span className={`relative inline-flex rounded-full h-2 w-2 ${cfg.dot}`} />
      </span>
      {cfg.label}
    </span>
  );
}

function StatusBadge({ status }) {
  const map = {
    Open: 'bg-slate-100 text-slate-700 border-slate-300',
    'On Progress': 'bg-blue-50 text-blue-700 border-blue-200',
    Closed: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border ${
        map[status] || map.Open
      }`}
    >
      {status}
    </span>
  );
}

// ============================================================================
// MAIN APPLICATION
// ============================================================================

export default function App() {
  // Navigation & Layout State
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Clock State (WIB)
  const [now, setNow] = useState(new Date());

  // Centralized Operational State
  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [technicians, setTechnicians] = useState(INITIAL_TECHNICIANS);
  const [regions, setRegions] = useState(INITIAL_REGIONS);
  const [slaConfig, setSlaConfig] = useState(INITIAL_SLA_CONFIG);
  const [syncHistory, setSyncHistory] = useState(INITIAL_SYNC_HISTORY);
  const [telegramLogs, setTelegramLogs] = useState(INITIAL_TELEGRAM_LOGS);

  // SLA Time Simulator State
  const [simOffsetMinutes, setSimOffsetMinutes] = useState(0);
  const [autoSimRunning, setAutoSimRunning] = useState(false);

  // Global Search & Notifications
  const [globalSearch, setGlobalSearch] = useState('');
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [activeUserRole, setActiveUserRole] = useState('Admin Operasional');

  // Detail Ticket Modal State
  const [selectedTicketId, setSelectedTicketId] = useState(null);

  // Toast Feedback Banner
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (title, desc, type = 'info') => {
    setToastMessage({ title, desc, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 4200);
  };

  // Live Clock Tick
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Auto SLA Simulation Tick (+5 simulated minutes every 2 seconds when active)
  useEffect(() => {
    if (!autoSimRunning) return;
    const simTimer = setInterval(() => {
      setSimOffsetMinutes((prev) => prev + 5);
    }, 2000);
    return () => clearInterval(simTimer);
  }, [autoSimRunning]);

  // Enrich tickets with dynamic SLA & Technician names
  const enrichedTickets = useMemo(() => {
    return tickets.map((t) => {
      const tech = technicians.find((tc) => tc.id === t.teknisiId);
      const reg = regions.find((r) => r.wilayah === t.wilayah);
      const sla = computeTicketSLA(t, simOffsetMinutes, slaConfig);
      return {
        ...t,
        subRegional: reg ? reg.subRegional : 'Sumbagut',
        teknisiNama: tech ? tech.nama : 'Belum Ditugaskan',
        sla
      };
    });
  }, [tickets, technicians, regions, simOffsetMinutes, slaConfig]);

  // Aggregate KPI Metrics
  const kpiStats = useMemo(() => {
    const total = enrichedTickets.length;
    const open = enrichedTickets.filter((t) => t.status === 'Open').length;
    const onProgress = enrichedTickets.filter((t) => t.status === 'On Progress').length;
    const closed = enrichedTickets.filter((t) => t.status === 'Closed').length;
    const overdue = enrichedTickets.filter(
      (t) => t.status !== 'Closed' && t.sla.indicator === 'MERAH'
    ).length;
    const nearSla = enrichedTickets.filter(
      (t) => t.status !== 'Closed' && t.sla.indicator === 'KUNING'
    ).length;
    const safeSla = enrichedTickets.filter(
      (t) => t.status !== 'Closed' && t.sla.indicator === 'HIJAU'
    ).length;

    return { total, open, onProgress, closed, overdue, nearSla, safeSla };
  }, [enrichedTickets]);

  // Update ticket status or add handling note
  const handleUpdateTicketStatus = (ticketId, newStatus) => {
    const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t;
        const updatedElapsed =
          newStatus === 'Closed' ? t.elapsedMinutes + simOffsetMinutes : t.elapsedMinutes;
        return {
          ...t,
          status: newStatus,
          elapsedMinutes: updatedElapsed,
          history: [
            ...t.history,
            { time: timeStr, status: newStatus, note: `Status diubah menjadi ${newStatus} oleh ${activeUserRole}` }
          ]
        };
      })
    );
    showToast('Status Tiket Diperbarui', `Tiket ${ticketId} kini berstatus ${newStatus}.`, 'success');
  };

  const handleAddTicketNote = (ticketId, noteText) => {
    if (!noteText.trim()) return;
    const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              notes: [...t.notes, { time: timeStr, author: activeUserRole, text: noteText.trim() }]
            }
          : t
      )
    );
    showToast('Catatan Ditambahkan', `Catatan baru disimpan pada ${ticketId}.`, 'success');
  };

  const selectedTicket = useMemo(
    () => enrichedTickets.find((t) => t.id === selectedTicketId) || null,
    [enrichedTickets, selectedTicketId]
  );

  // Menu Configuration
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', pageTitle: 'Dashboard Monitoring TPS Assurance', icon: LayoutDashboard },
    { id: 'tickets', label: 'Monitoring Tiket', pageTitle: 'Monitoring Tiket Gangguan Sumatra', icon: Ticket },
    { id: 'sla', label: 'Monitoring SLA', pageTitle: 'SLA Monitoring & Simulasi Waktu', icon: Clock },
    { id: 'ranking', label: 'Ranking Teknisi', pageTitle: 'Ranking Performa Teknisi Sumatra', icon: Trophy },
    { id: 'technicians', label: 'Data Teknisi', pageTitle: 'Manajemen Data Teknisi Lapangan', icon: Users },
    { id: 'regions', label: 'Data Wilayah', pageTitle: 'Data Wilayah & Pemetaan Distrik Sumatra', icon: MapPin },
    { id: 'reports', label: 'Laporan', pageTitle: 'Laporan Operasional & Ekspor Data', icon: FileBarChart2 },
    { id: 'telegram', label: 'Integrasi Telegram', pageTitle: 'Integrasi Bot & Notifikasi Telegram', icon: Send },
    { id: 'sync', label: 'Riwayat Sinkronisasi', pageTitle: 'Riwayat Sinkronisasi Sumber Data', icon: RefreshCw },
    { id: 'settings', label: 'Pengaturan', pageTitle: 'Pengaturan Sistem & Konfigurasi SLA', icon: Settings }
  ];

  const currentPageObj = menuItems.find((m) => m.id === activeMenu) || menuItems[0];

  // Global search quick jump handler
  const handleGlobalSearchSubmit = (e) => {
    e.preventDefault();
    if (!globalSearch.trim()) return;
    const found = enrichedTickets.find(
      (t) =>
        t.id.toLowerCase().includes(globalSearch.toLowerCase()) ||
        t.wilayah.toLowerCase().includes(globalSearch.toLowerCase()) ||
        t.teknisiNama.toLowerCase().includes(globalSearch.toLowerCase())
    );
    if (found) {
      setSelectedTicketId(found.id);
    } else {
      setActiveMenu('tickets');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col lg:flex-row font-sans antialiased">
      {/* TOAST NOTIFICATION BANNER */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm w-full bg-slate-900 text-white rounded-xl shadow-2xl border border-slate-700 p-4 flex items-start gap-3 animate-bounce">
          <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center shrink-0 mt-0.5">
            <Bell className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-white">{toastMessage.title}</p>
            <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{toastMessage.desc}</p>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="text-slate-400 hover:text-white p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* MOBILE BACKDROP */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 z-30 lg:hidden backdrop-blur-xs"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* LEFT SIDEBAR (DEEP TELKOM / TELKOMSEL CRIMSON EMBED THEME) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen bg-gradient-to-b from-[#B30000] via-[#8F0000] to-[#4A0404] text-white flex flex-col transition-all duration-300 shadow-lg shrink-0 ${
          sidebarOpen ? 'w-60' : 'w-20'
        } ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <BrandHeader collapsed={!sidebarOpen} />

        {/* Official Telkom Indonesia Emblem inside Sidebar */}
        <div className="px-3 py-2.5 border-b border-red-950/50 bg-black/15 flex justify-center">
          <TelkomIndonesiaLogo compact={!sidebarOpen} />
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeMenu === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveMenu(item.id);
                  setMobileMenuOpen(false);
                }}
                title={!sidebarOpen ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-white text-[#B30000] shadow-sm font-extrabold'
                    : 'text-red-100 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#E60000]' : 'text-red-200'}`} />
                {sidebarOpen && <span className="truncate">{item.label}</span>}
                {sidebarOpen && item.id === 'sla' && kpiStats.overdue > 0 && (
                  <span
                    className={`ml-auto text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                      isActive ? 'bg-[#E60000] text-white' : 'bg-red-950 text-red-200'
                    }`}
                  >
                    {kpiStats.overdue}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Collapse Button (Desktop) */}
        <div className="p-3 border-t border-red-900/50 hidden lg:flex justify-end">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-red-950/60 hover:bg-red-950 text-red-200 hover:text-white text-xs font-medium transition"
          >
            {sidebarOpen ? (
              <>
                <ChevronLeft className="w-4 h-4" />
                <span>Tutup Sidebar</span>
              </>
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT WRAPPER */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP HEADER (GOOGLE SITES FULL-PAGE EMBED PORTAL BAR) */}
        <header className="sticky top-0 z-20 bg-white border-b-2 border-[#E60000] px-4 lg:px-6 py-2.5 shadow-2xs">
          <div className="flex items-center justify-between gap-4">
            {/* Left: Mobile Trigger + Official Telkom Indonesia Logo + Dynamic Page Title */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
                aria-label="Buka Menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* Telkom Indonesia Logo in Top Header */}
              <div className="hidden sm:flex items-center pr-2.5 border-r border-slate-200 shrink-0">
                <TelkomIndonesiaLogo compact={false} />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
                    {currentPageObj.pageTitle}
                  </h1>
                  <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 text-[#E60000] border border-red-200 text-[10px] font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E60000] animate-pulse" />
                    LIVE EMBED
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 hidden md:block">
                  Dashboard Operasional Assurance Regional Sumatra • Integrated SLA & Field Force Monitor
                </p>
              </div>
            </div>

            {/* Right: Search, Date/Time, Notifications, User Profile */}
            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
              {/* Global Search */}
              <form onSubmit={handleGlobalSearchSubmit} className="hidden md:flex relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="Cari tiket INC / wilayah..."
                  className="pl-9 pr-3 py-1.5 w-52 lg:w-64 text-xs bg-slate-100 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-red-500 transition"
                />
              </form>

              {/* Live Date & Time */}
              <div className="hidden xl:flex flex-col items-end text-right border-r border-slate-200 pr-3">
                <span className="text-xs font-bold text-slate-800 tabular-nums">
                  {now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} WIB
                </span>
                <span className="text-[11px] text-slate-500">
                  {now.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </div>

              {/* Notification Bell */}
              <div className="relative">
                <button
                  onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                  className="relative p-2 rounded-xl bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-600 transition"
                  aria-label="Notifikasi SLA"
                >
                  <Bell className="w-5 h-5" />
                  {(kpiStats.overdue > 0 || kpiStats.nearSla > 0) && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center shadow">
                      {kpiStats.overdue + kpiStats.nearSla}
                    </span>
                  )}
                </button>

                {notifDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 z-50 overflow-hidden">
                    <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">Peringatan SLA Aktif</span>
                      <span className="text-[11px] font-semibold text-red-600">
                        {kpiStats.overdue} Overdue • {kpiStats.nearSla} Warning
                      </span>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                      {enrichedTickets
                        .filter((t) => t.status !== 'Closed' && t.sla.indicator !== 'HIJAU')
                        .map((t) => (
                          <button
                            key={t.id}
                            onClick={() => {
                              setSelectedTicketId(t.id);
                              setNotifDropdownOpen(false);
                            }}
                            className="w-full text-left px-4 py-3 hover:bg-slate-50 transition flex items-start gap-2.5"
                          >
                            <span
                              className={`w-2.5 h-2.5 rounded-full mt-1 shrink-0 ${
                                t.sla.indicator === 'MERAH' ? 'bg-red-600' : 'bg-amber-500'
                              }`}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-slate-900">{t.id}</span>
                                <span className="text-[10px] font-semibold text-slate-500">{t.wilayah}</span>
                              </div>
                              <p className="text-xs text-slate-600 truncate mt-0.5">{t.deskripsi}</p>
                              <p className="text-[11px] font-semibold mt-1 text-red-600">
                                Sisa Waktu: {formatMinutesToHHMMSS(t.sla.remainingMinutes)}
                              </p>
                            </div>
                          </button>
                        ))}
                    </div>
                    <div className="p-2 bg-slate-50 border-t border-slate-200 text-center">
                      <button
                        onClick={() => {
                          setActiveMenu('sla');
                          setNotifDropdownOpen(false);
                        }}
                        className="text-xs font-semibold text-red-600 hover:text-red-700"
                      >
                        Buka SLA Monitoring →
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* User Profile Switcher */}
              <div className="flex items-center gap-2.5 pl-1">
                <div className="w-9 h-9 rounded-xl bg-red-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
                  {activeUserRole === 'Admin Operasional' ? 'AO' : 'PO'}
                </div>
                <div className="hidden sm:block text-left">
                  <select
                    value={activeUserRole}
                    onChange={(e) => {
                      setActiveUserRole(e.target.value);
                      showToast('Mode Akses Diubah', `Anda sekarang masuk sebagai ${e.target.value}.`);
                    }}
                    className="text-xs font-bold text-slate-800 bg-transparent focus:outline-none cursor-pointer"
                  >
                    <option value="Admin Operasional">Admin Operasional</option>
                    <option value="Petugas Monitoring">Petugas Monitoring</option>
                  </select>
                  <p className="text-[10px] text-slate-500">ROC Sumatra • Online</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* ACTIVE SLA SIMULATION BANNER (Shown if offset > 0 or auto-sim running) */}
        {(simOffsetMinutes > 0 || autoSimRunning) && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 lg:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-amber-900 font-medium">
              <Clock className="w-4 h-4 text-amber-600 animate-spin" />
              <span>
                <strong>Mode Simulasi Waktu SLA Aktif:</strong> Waktu dimajukan{' '}
                <span className="font-bold text-red-700">+{simOffsetMinutes} menit</span> dari waktu dasar.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSimOffsetMinutes((p) => p + 30)}
                className="px-2.5 py-1 rounded bg-amber-200/80 hover:bg-amber-300 text-amber-950 font-semibold"
              >
                +30 Menit
              </button>
              <button
                onClick={() => {
                  setSimOffsetMinutes(0);
                  setAutoSimRunning(false);
                }}
                className="px-2.5 py-1 rounded bg-white border border-amber-300 hover:bg-slate-50 text-slate-700 font-semibold"
              >
                Reset Simulasi
              </button>
            </div>
          </div>
        )}

        {/* PAGE CONTENT RENDERER */}
        <main className="flex-1 p-4 lg:p-5 max-w-[1600px] w-full mx-auto space-y-5">
          {activeMenu === 'dashboard' && (
            <DashboardView
              kpiStats={kpiStats}
              enrichedTickets={enrichedTickets}
              simOffsetMinutes={simOffsetMinutes}
              setSimOffsetMinutes={setSimOffsetMinutes}
              onSelectTicket={setSelectedTicketId}
              onNavigate={setActiveMenu}
            />
          )}

          {activeMenu === 'tickets' && (
            <TicketMonitoringView
              enrichedTickets={enrichedTickets}
              technicians={technicians}
              regions={regions}
              setTickets={setTickets}
              showToast={showToast}
              onSelectTicket={setSelectedTicketId}
              initialSearch={globalSearch}
            />
          )}

          {activeMenu === 'sla' && (
            <SLAMonitoringView
              kpiStats={kpiStats}
              enrichedTickets={enrichedTickets}
              simOffsetMinutes={simOffsetMinutes}
              setSimOffsetMinutes={setSimOffsetMinutes}
              autoSimRunning={autoSimRunning}
              setAutoSimRunning={setAutoSimRunning}
              onSelectTicket={setSelectedTicketId}
              onNavigate={setActiveMenu}
            />
          )}

          {activeMenu === 'ranking' && (
            <TechnicianRankingView
              technicians={technicians}
              enrichedTickets={enrichedTickets}
            />
          )}

          {activeMenu === 'technicians' && (
            <TechnicianDataView
              technicians={technicians}
              setTechnicians={setTechnicians}
              enrichedTickets={enrichedTickets}
              regions={regions}
              onSelectTicket={setSelectedTicketId}
              showToast={showToast}
            />
          )}

          {activeMenu === 'regions' && (
            <RegionDataView
              regions={regions}
              setRegions={setRegions}
              enrichedTickets={enrichedTickets}
              technicians={technicians}
              showToast={showToast}
            />
          )}

          {activeMenu === 'reports' && (
            <ReportsView
              enrichedTickets={enrichedTickets}
              technicians={technicians}
              showToast={showToast}
            />
          )}

          {activeMenu === 'telegram' && (
            <TelegramIntegrationView
              enrichedTickets={enrichedTickets}
              regions={regions}
              telegramLogs={telegramLogs}
              setTelegramLogs={setTelegramLogs}
              showToast={showToast}
            />
          )}

          {activeMenu === 'sync' && (
            <SyncHistoryView
              syncHistory={syncHistory}
              setSyncHistory={setSyncHistory}
              setTickets={setTickets}
              showToast={showToast}
            />
          )}

          {activeMenu === 'settings' && (
            <SettingsView
              slaConfig={slaConfig}
              setSlaConfig={setSlaConfig}
              activeUserRole={activeUserRole}
              setActiveUserRole={setActiveUserRole}
              showToast={showToast}
            />
          )}
        </main>

        {/* FOOTER */}
        <footer className="bg-white border-t border-slate-200 px-6 py-3 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            © 2026 <strong>TPS Assurance Telkom Sumatra</strong> — Interactive Operational Prototype
          </span>
          <span className="text-[11px] bg-slate-100 px-2.5 py-0.5 rounded text-slate-600">
            Catatan: Seluruh data tiket, wilayah, dan metrik adalah data simulasi prototype.
          </span>
        </footer>
      </div>

      {/* DETAIL TIKET MODAL */}
      {selectedTicket && (
        <TicketDetailModal
          ticket={selectedTicket}
          onClose={() => setSelectedTicketId(null)}
          onUpdateStatus={handleUpdateTicketStatus}
          onAddNote={handleAddTicketNote}
        />
      )}
    </div>
  );
}

// ============================================================================
// 1. DASHBOARD VIEW
// ============================================================================

function DashboardView({
  kpiStats,
  enrichedTickets,
  simOffsetMinutes,
  setSimOffsetMinutes,
  onSelectTicket,
  onNavigate
}) {
  const [subRegionalFilter, setSubRegionalFilter] = useState('ALL');

  const scopedTickets = useMemo(() => {
    if (subRegionalFilter === 'ALL') return enrichedTickets;
    return enrichedTickets.filter((t) => t.subRegional === subRegionalFilter);
  }, [enrichedTickets, subRegionalFilter]);

  const scopedStats = useMemo(() => {
    if (subRegionalFilter === 'ALL') return kpiStats;
    const total = scopedTickets.length;
    const open = scopedTickets.filter((t) => t.status === 'Open').length;
    const onProgress = scopedTickets.filter((t) => t.status === 'On Progress').length;
    const closed = scopedTickets.filter((t) => t.status === 'Closed').length;
    const overdue = scopedTickets.filter((t) => t.status !== 'Closed' && t.sla.indicator === 'MERAH').length;
    const nearSla = scopedTickets.filter((t) => t.status !== 'Closed' && t.sla.indicator === 'KUNING').length;
    return { total, open, onProgress, closed, overdue, nearSla };
  }, [subRegionalFilter, kpiStats, scopedTickets]);

  // Status distribution for Pie Chart
  const statusChartData = [
    { name: 'Open', value: scopedStats.open, color: '#64748B' },
    { name: 'On Progress', value: scopedStats.onProgress, color: '#2563EB' },
    { name: 'Closed', value: scopedStats.closed, color: '#10B981' }
  ];

  // Region distribution for Bar Chart
  const regionChartData = useMemo(() => {
    const counts = {};
    scopedTickets.forEach((t) => {
      const shortName = t.wilayah.replace('Witel ', '');
      if (!counts[shortName]) counts[shortName] = { wilayah: shortName, total: 0, aktif: 0 };
      counts[shortName].total += 1;
      if (t.status !== 'Closed') counts[shortName].aktif += 1;
    });
    return Object.values(counts);
  }, [scopedTickets]);

  // Attention-needed tickets (Merah & Kuning)
  const attentionTickets = useMemo(
    () =>
      scopedTickets
        .filter((t) => t.status !== 'Closed' && (t.sla.indicator === 'MERAH' || t.sla.indicator === 'KUNING'))
        .sort((a, b) => a.sla.remainingMinutes - b.sla.remainingMinutes),
    [scopedTickets]
  );

  const statCards = [
    {
      label: 'Total Tiket',
      value: scopedStats.total,
      sub: subRegionalFilter === 'ALL' ? 'Seluruh Sumatra' : `Area ${subRegionalFilter}`,
      icon: Layers,
      accent: 'border-t-slate-800',
      iconBg: 'bg-slate-100 text-slate-800'
    },
    {
      label: 'Tiket Open',
      value: scopedStats.open,
      sub: 'Menunggu Dispatch',
      icon: Radio,
      accent: 'border-t-blue-600',
      iconBg: 'bg-blue-50 text-blue-600'
    },
    {
      label: 'Tiket On Progress',
      value: scopedStats.onProgress,
      sub: 'Penanganan Teknisi',
      icon: Activity,
      accent: 'border-t-indigo-600',
      iconBg: 'bg-indigo-50 text-indigo-600'
    },
    {
      label: 'Tiket Closed',
      value: scopedStats.closed,
      sub: 'Selesai & Validasi',
      icon: CheckCircle2,
      accent: 'border-t-emerald-600',
      iconBg: 'bg-emerald-50 text-emerald-600'
    },
    {
      label: 'Tiket Overdue',
      value: scopedStats.overdue,
      sub: 'Melewati Batas SLA',
      icon: XCircle,
      accent: 'border-t-[#E60000]',
      iconBg: 'bg-red-100 text-[#E60000]',
      highlight: scopedStats.overdue > 0
    },
    {
      label: 'Mendekati SLA',
      value: scopedStats.nearSla,
      sub: 'Status Warning (Kuning)',
      icon: AlertTriangle,
      accent: 'border-t-amber-500',
      iconBg: 'bg-amber-100 text-amber-700'
    }
  ];

  return (
    <div className="space-y-5">
      {/* EMBEDDED PORTAL QUICK-CONTROL BAR (REGIONAL PILLS + QUICK SLA CLOCK) */}
      <div className="bg-white rounded-xl border border-slate-200 px-4 py-2.5 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
            Sub-Regional:
          </span>
          {[
            { id: 'ALL', label: 'Semua Sumatra' },
            { id: 'Sumbagut', label: 'Sumbagut' },
            { id: 'Sumbagteng', label: 'Sumbagteng' },
            { id: 'Sumbagsel', label: 'Sumbagsel' }
          ].map((reg) => (
            <button
              key={reg.id}
              onClick={() => setSubRegionalFilter(reg.id)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                subRegionalFilter === reg.id
                  ? 'bg-[#E60000] text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {reg.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[11px] font-semibold text-slate-500">
            Simulasi Waktu: <strong className="text-slate-900">+{simOffsetMinutes}m</strong>
          </span>
          <button
            onClick={() => setSimOffsetMinutes((p) => p + 15)}
            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-amber-100 text-slate-700 hover:text-amber-900 font-bold transition"
          >
            +15m
          </button>
          <button
            onClick={() => setSimOffsetMinutes((p) => p + 60)}
            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-red-100 text-slate-700 hover:text-red-800 font-bold transition"
          >
            +1j
          </button>
          {simOffsetMinutes > 0 && (
            <button
              onClick={() => setSimOffsetMinutes(0)}
              className="px-2.5 py-1 rounded-lg bg-red-600 text-white font-bold"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* 6 COMPACT EXECUTIVE KPI CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              onClick={() =>
                onNavigate(card.label.includes('SLA') || card.label.includes('Overdue') ? 'sla' : 'tickets')
              }
              className={`bg-white rounded-xl p-3.5 border border-slate-200 border-t-4 ${card.accent} shadow-2xs hover:shadow-md transition cursor-pointer ${
                card.highlight ? 'ring-1 ring-red-300 bg-red-50/25' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-tight text-slate-500">
                  {card.label}
                </span>
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${card.iconBg}`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-2xl font-extrabold text-slate-900 tabular-nums">{card.value}</span>
                <span className="text-[10px] text-slate-400 font-semibold">tiket</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1 truncate">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* CHARTS ROW 1: Daily Trend & Status Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Grafik Jumlah Tiket Berdasarkan Hari</h3>
              <p className="text-xs text-slate-500">Perbandingan tiket masuk vs tiket selesai (7 hari terakhir)</p>
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-red-50 text-red-700">
              Sumatra Overview
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={WEEKLY_TREND_DATA} margin={{ top: 10, right: 15, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorMasuk" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#DC2626" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#DC2626" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorSelesai" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', borderColor: '#E2E8F0', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="masuk"
                  name="Tiket Masuk"
                  stroke="#DC2626"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorMasuk)"
                />
                <Area
                  type="monotone"
                  dataKey="selesai"
                  name="Tiket Selesai"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorSelesai)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col">
          <div className="mb-2">
            <h3 className="text-sm font-bold text-slate-900">Tiket Berdasarkan Status</h3>
            <p className="text-xs text-slate-500">Proporsi status tiket saat ini</p>
          </div>
          <div className="h-52 w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {statusChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100">
            {statusChartData.map((item) => (
              <div key={item.name} className="text-center">
                <div className="flex items-center justify-center gap-1.5 text-xs text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span>{item.name}</span>
                </div>
                <p className="text-sm font-extrabold text-slate-900 mt-0.5">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CHARTS ROW 2: Regional Breakdown & SLA Compliance Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900">Grafik Tiket Berdasarkan Wilayah (Witel)</h3>
            <p className="text-xs text-slate-500">Distribusi total tiket dan tiket aktif di Regional Sumatra</p>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regionChartData} margin={{ top: 5, right: 10, left: -15, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="wilayah" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="total" name="Total Tiket" fill="#334155" radius={[6, 6, 0, 0]} />
                <Bar dataKey="aktif" name="Tiket Aktif" fill="#DC2626" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900">Performa Penyelesaian Tiket (SLA Compliance %)</h3>
            <p className="text-xs text-slate-500">Realisasi pencapaian SLA bulanan terhadap target operasional</p>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={SLA_PERFORMANCE_DATA} margin={{ top: 5, right: 15, left: -15, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="bulan" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis domain={[88, 97]} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="compliance"
                  name="Realisasi SLA (%)"
                  stroke="#DC2626"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#DC2626' }}
                />
                <Line
                  type="monotone"
                  dataKey="target"
                  name="Target SLA (%)"
                  stroke="#94A3B8"
                  strokeDasharray="5 5"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* TABLES ROW: Attention Needed & Latest Tickets */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Attention Needed */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-red-50/40">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              <h3 className="text-sm font-bold text-slate-900">Tiket Membutuhkan Perhatian Segera</h3>
            </div>
            <button
              onClick={() => onNavigate('sla')}
              className="text-xs font-semibold text-red-600 hover:underline"
            >
              Lihat SLA →
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {attentionTickets.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                Tidak ada tiket overdue atau mendekati SLA saat ini.
              </div>
            ) : (
              attentionTickets.slice(0, 5).map((t) => (
                <div
                  key={t.id}
                  onClick={() => onSelectTicket(t.id)}
                  className="px-5 py-3.5 hover:bg-slate-50 transition flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">{t.id}</span>
                      <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                        {t.kategori}
                      </span>
                      <span className="text-xs text-slate-500 truncate">{t.wilayah}</span>
                    </div>
                    <p className="text-xs text-slate-600 truncate mt-1">{t.deskripsi}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">PIC: {t.teknisiNama}</p>
                  </div>
                  <div className="text-right shrink-0 flex flex-col items-end gap-1">
                    <SLABadge indicator={t.sla.indicator} />
                    <span className="text-[11px] font-mono font-bold text-slate-700">
                      Sisa: {formatMinutesToHHMMSS(t.sla.remainingMinutes)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Latest Tickets */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Ticket className="w-4 h-4 text-slate-700" />
              <h3 className="text-sm font-bold text-slate-900">Daftar Tiket Terbaru</h3>
            </div>
            <button
              onClick={() => onNavigate('tickets')}
              className="text-xs font-semibold text-red-600 hover:underline"
            >
              Semua Tiket →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[11px] uppercase text-slate-500 border-b border-slate-200">
                  <th className="py-2.5 px-4">No. Tiket</th>
                  <th className="py-2.5 px-4">Wilayah</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4">SLA</th>
                  <th className="py-2.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {scopedTickets.slice(0, 5).map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-4 font-bold text-slate-900">{t.id}</td>
                    <td className="py-3 px-4 text-slate-600">{t.wilayah}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="py-3 px-4">
                      <SLABadge indicator={t.sla.indicator} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => onSelectTicket(t.id)}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-[#E60000] text-slate-700 hover:text-white font-semibold transition"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 2. MONITORING TIKET VIEW
// ============================================================================

function TicketMonitoringView({
  enrichedTickets,
  technicians,
  regions,
  setTickets,
  showToast,
  onSelectTicket,
  initialSearch = ''
}) {
  const [search, setSearch] = useState(initialSearch);
  const [filterWilayah, setFilterWilayah] = useState('ALL');
  const [filterDistrik, setFilterDistrik] = useState('ALL');
  const [filterTeknisi, setFilterTeknisi] = useState('ALL');
  const [filterKategori, setFilterKategori] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterSla, setFilterSla] = useState('ALL');

  const [sortField, setSortField] = useState('id');
  const [sortAsc, setSortAsc] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 7;

  // Create Ticket Modal State
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newTicketForm, setNewTicketForm] = useState({
    wilayah: 'Witel Medan',
    distrik: 'Distrik Medan Kota',
    kategori: 'K1',
    teknisiId: 'TEK-SUM-001',
    deskripsi: '',
    symptom: 'Alarm LOS pada port distribusi ODP',
    indikasi: 'Putus kabel optik segmen akses',
    datek: 'GPON02-D2-MDN-04 / ODP-MDN-A08/03'
  });

  const handleCreateSimulatedTicket = (e) => {
    e.preventDefault();
    if (!newTicketForm.deskripsi.trim()) return;
    const nextNum = String(enrichedTickets.length + 1).padStart(3, '0');
    const newId = `INC2026${nextNum}`;
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);

    const created = {
      id: newId,
      wilayah: newTicketForm.wilayah,
      distrik: newTicketForm.distrik,
      kategori: newTicketForm.kategori,
      teknisiId: newTicketForm.teknisiId,
      deskripsi: newTicketForm.deskripsi.trim(),
      status: 'Open',
      elapsedMinutes: 5,
      waktuMulai: nowStr,
      symptom: newTicketForm.symptom,
      indikasi: newTicketForm.indikasi,
      actualSolution: 'Sedang dilakukan pengecekan & pengukuran OTDR lapangan',
      incidentDomain: 'ACCESS-FO',
      datek: newTicketForm.datek,
      notes: [{ time: nowStr.slice(11, 16), author: 'Admin Portal', text: 'Tiket simulasi baru dibuat.' }],
      history: [{ time: nowStr.slice(11, 16), status: 'Open', note: 'Tiket masuk antrian monitoring' }]
    };

    setTickets((prev) => [created, ...prev]);
    setCreateModalOpen(false);
    setNewTicketForm({ ...newTicketForm, deskripsi: '' });
    showToast('Tiket Simulasi Dibuat', `Tiket ${newId} (${created.wilayah}) berhasil ditambahkan ke sistem.`);
  };

  const uniqueWilayah = useMemo(() => [...new Set(regions.map((r) => r.wilayah))], [regions]);
  const availableDistrik = useMemo(() => {
    if (filterWilayah === 'ALL') return [...new Set(regions.map((r) => r.distrik))];
    return regions.filter((r) => r.wilayah === filterWilayah).map((r) => r.distrik);
  }, [regions, filterWilayah]);

  const filteredTickets = useMemo(() => {
    return enrichedTickets
      .filter((t) => {
        const q = search.toLowerCase();
        const matchSearch =
          !q ||
          t.id.toLowerCase().includes(q) ||
          t.deskripsi.toLowerCase().includes(q) ||
          t.teknisiNama.toLowerCase().includes(q) ||
          t.distrik.toLowerCase().includes(q);
        const matchWilayah = filterWilayah === 'ALL' || t.wilayah === filterWilayah;
        const matchDistrik = filterDistrik === 'ALL' || t.distrik === filterDistrik;
        const matchTeknisi = filterTeknisi === 'ALL' || t.teknisiId === filterTeknisi;
        const matchKategori = filterKategori === 'ALL' || t.kategori === filterKategori;
        const matchStatus = filterStatus === 'ALL' || t.status === filterStatus;
        const matchSla = filterSla === 'ALL' || t.sla.indicator === filterSla;
        return (
          matchSearch &&
          matchWilayah &&
          matchDistrik &&
          matchTeknisi &&
          matchKategori &&
          matchStatus &&
          matchSla
        );
      })
      .sort((a, b) => {
        let valA = a[sortField];
        let valB = b[sortField];
        if (sortField === 'remainingMinutes') {
          valA = a.sla.remainingMinutes;
          valB = b.sla.remainingMinutes;
        } else if (sortField === 'effectiveElapsed') {
          valA = a.sla.effectiveElapsed;
          valB = b.sla.effectiveElapsed;
        }
        if (valA < valB) return sortAsc ? -1 : 1;
        if (valA > valB) return sortAsc ? 1 : -1;
        return 0;
      });
  }, [
    enrichedTickets,
    search,
    filterWilayah,
    filterDistrik,
    filterTeknisi,
    filterKategori,
    filterStatus,
    filterSla,
    sortField,
    sortAsc
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredTickets.length / pageSize));
  const paginatedTickets = filteredTickets.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setFilterWilayah('ALL');
    setFilterDistrik('ALL');
    setFilterTeknisi('ALL');
    setFilterKategori('ALL');
    setFilterStatus('ALL');
    setFilterSla('ALL');
    setCurrentPage(1);
  };

  return (
    <div className="space-y-4">
      {/* FILTER PANEL */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <Filter className="w-4 h-4 text-[#E60000]" />
            <span>Filter & Pencarian Tiket Gangguan Sumatra</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={resetFilters}
              className="text-xs font-semibold text-slate-600 hover:text-red-700 flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Filter
            </button>
            <button
              onClick={() => setCreateModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#E60000] hover:bg-red-700 text-white text-xs font-bold shadow-2xs transition"
            >
              <Plus className="w-3.5 h-3.5" /> Buat Tiket Simulasi
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {/* Search */}
          <div className="relative sm:col-span-2 lg:col-span-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="No. Tiket / Deskripsi..."
              className="w-full pl-8 pr-2.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-red-500"
            />
          </div>

          {/* Wilayah */}
          <select
            value={filterWilayah}
            onChange={(e) => {
              setFilterWilayah(e.target.value);
              setFilterDistrik('ALL');
              setCurrentPage(1);
            }}
            className="px-2.5 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-red-500"
          >
            <option value="ALL">Semua Wilayah</option>
            {uniqueWilayah.map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>

          {/* Distrik */}
          <select
            value={filterDistrik}
            onChange={(e) => {
              setFilterDistrik(e.target.value);
              setCurrentPage(1);
            }}
            className="px-2.5 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-red-500"
          >
            <option value="ALL">Semua Distrik</option>
            {availableDistrik.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          {/* Teknisi */}
          <select
            value={filterTeknisi}
            onChange={(e) => {
              setFilterTeknisi(e.target.value);
              setCurrentPage(1);
            }}
            className="px-2.5 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-red-500"
          >
            <option value="ALL">Semua Teknisi/PIC</option>
            {technicians.map((tc) => (
              <option key={tc.id} value={tc.id}>
                {tc.nama}
              </option>
            ))}
          </select>

          {/* Kategori */}
          <select
            value={filterKategori}
            onChange={(e) => {
              setFilterKategori(e.target.value);
              setCurrentPage(1);
            }}
            className="px-2.5 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-red-500"
          >
            <option value="ALL">Semua Kategori</option>
            <option value="VIP">VIP (2 Jam)</option>
            <option value="K1">K1 (4 Jam)</option>
            <option value="K2">K2 (6 Jam)</option>
            <option value="K3">K3 (12 Jam)</option>
          </select>

          {/* Status */}
          <select
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="px-2.5 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-red-500"
          >
            <option value="ALL">Semua Status</option>
            <option value="Open">Open</option>
            <option value="On Progress">On Progress</option>
            <option value="Closed">Closed</option>
          </select>

          {/* Kondisi SLA */}
          <select
            value={filterSla}
            onChange={(e) => {
              setFilterSla(e.target.value);
              setCurrentPage(1);
            }}
            className="px-2.5 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-red-500"
          >
            <option value="ALL">Semua Kondisi SLA</option>
            <option value="HIJAU">HIJAU (Aman)</option>
            <option value="KUNING">KUNING (Mendekati SLA)</option>
            <option value="MERAH">MERAH (Overdue)</option>
          </select>
        </div>
      </div>

      {/* DATA TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-600">
                <th className="py-3 px-3.5 cursor-pointer" onClick={() => toggleSort('id')}>
                  <div className="flex items-center gap-1">
                    Nomor Tiket <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-3.5 cursor-pointer" onClick={() => toggleSort('wilayah')}>
                  <div className="flex items-center gap-1">
                    Wilayah & Distrik <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-3.5">Kategori</th>
                <th className="py-3 px-3.5">Teknisi/PIC</th>
                <th className="py-3 px-3.5 min-w-[200px]">Deskripsi Gangguan</th>
                <th className="py-3 px-3.5">Status</th>
                <th className="py-3 px-3.5 cursor-pointer" onClick={() => toggleSort('effectiveElapsed')}>
                  <div className="flex items-center gap-1">
                    Waktu Berjalan <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-3.5">Batas SLA</th>
                <th className="py-3 px-3.5 cursor-pointer" onClick={() => toggleSort('remainingMinutes')}>
                  <div className="flex items-center gap-1">
                    Sisa Waktu <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-3.5">Indikator SLA</th>
                <th className="py-3 px-3.5 text-right">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {paginatedTickets.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-10 text-center text-slate-500">
                    Tidak ada tiket yang sesuai dengan filter pencarian.
                  </td>
                </tr>
              ) : (
                paginatedTickets.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/90 transition">
                    <td className="py-3 px-3.5 font-bold text-slate-900 whitespace-nowrap">{t.id}</td>
                    <td className="py-3 px-3.5">
                      <p className="font-semibold text-slate-800 whitespace-nowrap">{t.wilayah}</p>
                      <p className="text-[11px] text-slate-500 whitespace-nowrap">{t.distrik}</p>
                    </td>
                    <td className="py-3 px-3.5">
                      <span
                        className={`px-2 py-0.5 rounded font-bold text-[11px] ${
                          t.kategori === 'VIP'
                            ? 'bg-purple-100 text-purple-800'
                            : t.kategori === 'K1'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {t.kategori}
                      </span>
                    </td>
                    <td className="py-3 px-3.5 font-medium text-slate-800 whitespace-nowrap">{t.teknisiNama}</td>
                    <td className="py-3 px-3.5 text-slate-600 max-w-xs truncate" title={t.deskripsi}>
                      {t.deskripsi}
                    </td>
                    <td className="py-3 px-3.5 whitespace-nowrap">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="py-3 px-3.5 font-mono text-slate-700 whitespace-nowrap">
                      {formatMinutesToHHMMSS(t.sla.effectiveElapsed)}
                    </td>
                    <td className="py-3 px-3.5 text-slate-600 whitespace-nowrap">
                      {t.sla.slaHours} Jam ({t.sla.deadlineStr})
                    </td>
                    <td
                      className={`py-3 px-3.5 font-mono font-bold whitespace-nowrap ${
                        t.sla.remainingMinutes <= 0 ? 'text-red-600' : 'text-slate-800'
                      }`}
                    >
                      {t.status === 'Closed' ? 'Selesai' : formatMinutesToHHMMSS(t.sla.remainingMinutes)}
                    </td>
                    <td className="py-3 px-3.5 whitespace-nowrap">
                      <SLABadge indicator={t.sla.indicator} />
                    </td>
                    <td className="py-3 px-3.5 text-right whitespace-nowrap">
                      <button
                        onClick={() => onSelectTicket(t.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold text-xs shadow-xs transition"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Detail
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600">
          <span>
            Menampilkan <strong>{paginatedTickets.length}</strong> dari <strong>{filteredTickets.length}</strong> tiket
          </span>
          <div className="flex items-center gap-1.5">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white disabled:opacity-40 hover:bg-slate-100 font-medium"
            >
              Sebelumnya
            </button>
            <span className="px-3 py-1.5 font-semibold">
              Hal {currentPage} / {totalPages}
            </span>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white disabled:opacity-40 hover:bg-slate-100 font-medium"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </div>

      {/* CREATE SIMULATED TICKET MODAL */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-[#B30000] text-white flex items-center justify-between">
              <h3 className="text-sm font-bold">Buat Tiket Gangguan Baru (Simulasi)</h3>
              <button onClick={() => setCreateModalOpen(false)} className="text-red-100 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateSimulatedTicket} className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Wilayah (Witel)</label>
                  <select
                    value={newTicketForm.wilayah}
                    onChange={(e) => {
                      const w = e.target.value;
                      const firstDistrik = regions.find((r) => r.wilayah === w)?.distrik || '';
                      setNewTicketForm({ ...newTicketForm, wilayah: w, distrik: firstDistrik });
                    }}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  >
                    {uniqueWilayah.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Distrik</label>
                  <select
                    value={newTicketForm.distrik}
                    onChange={(e) => setNewTicketForm({ ...newTicketForm, distrik: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  >
                    {regions
                      .filter((r) => r.wilayah === newTicketForm.wilayah)
                      .map((r) => (
                        <option key={r.id} value={r.distrik}>
                          {r.distrik}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Kategori SLA</label>
                  <select
                    value={newTicketForm.kategori}
                    onChange={(e) => setNewTicketForm({ ...newTicketForm, kategori: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="VIP">VIP (2 Jam)</option>
                    <option value="K1">K1 (4 Jam)</option>
                    <option value="K2">K2 (6 Jam)</option>
                    <option value="K3">K3 (12 Jam)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Teknisi / PIC</label>
                  <select
                    value={newTicketForm.teknisiId}
                    onChange={(e) => setNewTicketForm({ ...newTicketForm, teknisiId: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  >
                    {technicians.map((tc) => (
                      <option key={tc.id} value={tc.id}>
                        {tc.nama} ({tc.wilayah})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Deskripsi Gangguan</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Kabel distribusi 24C putus di segmen jalan utama..."
                  value={newTicketForm.deskripsi}
                  onChange={(e) => setNewTicketForm({ ...newTicketForm, deskripsi: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Datek (OLT / ODP)</label>
                <input
                  type="text"
                  value={newTicketForm.datek}
                  onChange={(e) => setNewTicketForm({ ...newTicketForm, datek: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-semibold text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#E60000] hover:bg-red-700 text-white font-bold"
                >
                  Simpan Tiket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 3. SLA MONITORING VIEW (CORE FEATURE WITH LIVE TIME SIMULATOR)
// ============================================================================

function SLAMonitoringView({
  kpiStats,
  enrichedTickets,
  simOffsetMinutes,
  setSimOffsetMinutes,
  autoSimRunning,
  setAutoSimRunning,
  onSelectTicket,
  onNavigate
}) {
  const [filterIndicator, setFilterIndicator] = useState('ALL');

  const activeTickets = useMemo(() => {
    return enrichedTickets
      .filter((t) => t.status !== 'Closed')
      .filter((t) => filterIndicator === 'ALL' || t.sla.indicator === filterIndicator)
      .sort((a, b) => a.sla.remainingMinutes - b.sla.remainingMinutes);
  }, [enrichedTickets, filterIndicator]);

  return (
    <div className="space-y-6">
      {/* SIMULATOR CONTROL BAR */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-red-600" />
              <h2 className="text-base font-extrabold text-slate-900">
                Simulasi Waktu Penanganan & Indikator SLA Real-Time
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Simulasikan pergerakan waktu untuk melihat transisi status tiket dari <strong>HIJAU</strong> →{' '}
              <strong>KUNING</strong> → <strong>MERAH</strong> secara otomatis.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setAutoSimRunning(!autoSimRunning)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-xs ${
                autoSimRunning
                  ? 'bg-amber-500 hover:bg-amber-600 text-white'
                  : 'bg-slate-900 hover:bg-slate-800 text-white'
              }`}
            >
              {autoSimRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {autoSimRunning ? 'Jeda Auto-Simulasi' : 'Jalankan Auto-Simulasi'}
            </button>

            <button
              onClick={() => setSimOffsetMinutes((p) => p + 15)}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
            >
              +15 Menit
            </button>
            <button
              onClick={() => setSimOffsetMinutes((p) => p + 60)}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
            >
              +1 Jam
            </button>
            <button
              onClick={() => {
                setSimOffsetMinutes(0);
                setAutoSimRunning(false);
              }}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset ({simOffsetMinutes}m)
            </button>
            <button
              onClick={() => onNavigate('settings')}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold transition"
            >
              <Sliders className="w-3.5 h-3.5" /> Atur Batas SLA
            </button>
          </div>
        </div>

        {/* DISCLAIMER NOTE */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-[11px] text-slate-600 flex items-center gap-2">
          <Info className="w-4 h-4 text-slate-500 shrink-0" />
          <span>
            Catatan: Batas SLA dapat dikonfigurasi oleh admin berdasarkan kategori/prioritas tiket. Nilai TTR E2E
            tidak dianggap sebagai sisa waktu sebelum definisi operasional dikonfirmasi.
          </span>
        </div>
      </div>

      {/* 3 INDICATOR SUMMARY CARDS (HIJAU, KUNING, MERAH) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          onClick={() => setFilterIndicator(filterIndicator === 'HIJAU' ? 'ALL' : 'HIJAU')}
          className={`bg-white rounded-2xl p-5 border-2 cursor-pointer transition shadow-xs ${
            filterIndicator === 'HIJAU' ? 'border-emerald-500 bg-emerald-50/30' : 'border-slate-200 hover:border-emerald-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
              INDIKATOR HIJAU • AMAN
            </span>
            <CheckCircle2 className="w-6 h-6 text-emerald-600" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900 mt-3">{kpiStats.safeSla} Tiket</p>
          <p className="text-xs text-slate-500 mt-1">Tiket masih dalam batas waktu penanganan aman.</p>
        </div>

        <div
          onClick={() => setFilterIndicator(filterIndicator === 'KUNING' ? 'ALL' : 'KUNING')}
          className={`bg-white rounded-2xl p-5 border-2 cursor-pointer transition shadow-xs ${
            filterIndicator === 'KUNING' ? 'border-amber-500 bg-amber-50/30' : 'border-slate-200 hover:border-amber-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold">
              INDIKATOR KUNING • WARNING
            </span>
            <AlertTriangle className="w-6 h-6 text-amber-500" />
          </div>
          <p className="text-3xl font-extrabold text-slate-900 mt-3">{kpiStats.nearSla} Tiket</p>
          <p className="text-xs text-slate-500 mt-1">Mendekati batas waktu SLA dan perlu prioritas penanganan.</p>
        </div>

        <div
          onClick={() => setFilterIndicator(filterIndicator === 'MERAH' ? 'ALL' : 'MERAH')}
          className={`bg-white rounded-2xl p-5 border-2 cursor-pointer transition shadow-xs ${
            filterIndicator === 'MERAH' ? 'border-red-600 bg-red-50/30' : 'border-slate-200 hover:border-red-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-full bg-red-100 text-red-800 text-xs font-extrabold">
              INDIKATOR MERAH • OVERDUE
            </span>
            <XCircle className="w-6 h-6 text-red-600" />
          </div>
          <p className="text-3xl font-extrabold text-red-600 mt-3">{kpiStats.overdue} Tiket</p>
          <p className="text-xs text-slate-500 mt-1">Sudah melewati batas waktu SLA yang ditetapkan.</p>
        </div>
      </div>

      {/* SLA MONITORING PROGRESS TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Daftar Tiket Aktif & Progress Bar SLA</h3>
            <p className="text-xs text-slate-500">Diurutkan berdasarkan sisa waktu SLA paling kritis</p>
          </div>
          {filterIndicator !== 'ALL' && (
            <button
              onClick={() => setFilterIndicator('ALL')}
              className="text-xs font-bold text-red-600 hover:underline"
            >
              Tampilkan Semua Kondisi ({filterIndicator} aktif)
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-600">
                <th className="py-3 px-4">Tiket & Wilayah</th>
                <th className="py-3 px-4">Prioritas</th>
                <th className="py-3 px-4">Teknisi/PIC</th>
                <th className="py-3 px-4">Waktu Berjalan</th>
                <th className="py-3 px-4">Deadline</th>
                <th className="py-3 px-4">Sisa Waktu</th>
                <th className="py-3 px-4 min-w-[180px]">Progress Bar SLA</th>
                <th className="py-3 px-4">Indikator</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {activeTickets.map((t) => {
                const barColor =
                  t.sla.indicator === 'MERAH'
                    ? 'bg-red-600'
                    : t.sla.indicator === 'KUNING'
                    ? 'bg-amber-500'
                    : 'bg-emerald-500';
                return (
                  <tr key={t.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">{t.id}</p>
                      <p className="text-[11px] text-slate-500">
                        {t.wilayah} — {t.distrik}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded bg-slate-100 font-bold text-slate-800">{t.kategori}</span>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-700">{t.teknisiNama}</td>
                    <td className="py-3.5 px-4 font-mono text-slate-700">
                      {formatMinutesToHHMMSS(t.sla.effectiveElapsed)}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">{t.sla.deadlineStr}</td>
                    <td
                      className={`py-3.5 px-4 font-mono font-bold whitespace-nowrap ${
                        t.sla.remainingMinutes <= 0 ? 'text-red-600' : 'text-slate-900'
                      }`}
                    >
                      {formatMinutesToHHMMSS(t.sla.remainingMinutes)}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-500 rounded-full ${barColor}`}
                            style={{ width: `${t.sla.percentUsed}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-bold text-slate-700 w-9 text-right">
                          {t.sla.percentUsed}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <SLABadge indicator={t.sla.indicator} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => onSelectTicket(t.id)}
                        className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-red-600 text-white font-semibold transition"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 4. RANKING TEKNISI VIEW
// ============================================================================

function TechnicianRankingView({ technicians, enrichedTickets }) {
  const [wilayahFilter, setWilayahFilter] = useState('ALL');

  const rankedList = useMemo(() => {
    return technicians
      .filter((tc) => wilayahFilter === 'ALL' || tc.wilayah === wilayahFilter)
      .map((tc) => {
        const assignedTickets = enrichedTickets.filter((t) => t.teknisiId === tc.id);
        const liveClosed = assignedTickets.filter((t) => t.status === 'Closed').length;
        const liveInProgress = assignedTickets.filter((t) => t.status !== 'Closed').length;
        const totalHandled = tc.baseCompleted + assignedTickets.length;
        const totalCompleted = tc.baseCompleted + liveClosed;
        const completionRate = totalHandled > 0 ? Math.round((totalCompleted / totalHandled) * 1000) / 10 : 100;
        const score = Math.round(completionRate * 0.65 + Math.max(0, 100 - tc.avgMinutes / 3) * 0.35);

        return {
          ...tc,
          totalHandled,
          totalCompleted,
          liveInProgress,
          completionRate,
          score
        };
      })
      .sort((a, b) => b.completionRate - a.completionRate || a.avgMinutes - b.avgMinutes);
  }, [technicians, enrichedTickets, wilayahFilter]);

  const top3 = rankedList.slice(0, 3);
  const uniqueWilayah = [...new Set(technicians.map((t) => t.wilayah))];

  return (
    <div className="space-y-6">
      {/* PROTOTYPE SIMULATION NOTICE */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2.5 text-xs text-amber-900">
          <Award className="w-5 h-5 text-amber-600 shrink-0" />
          <span>
            <strong>Catatan Prototype:</strong> Data peringkat dan skor performa teknisi pada halaman ini merupakan{' '}
            <strong>data simulasi</strong> dan belum merupakan penilaian resmi Telkom Indonesia.
          </span>
        </div>
        <select
          value={wilayahFilter}
          onChange={(e) => setWilayahFilter(e.target.value)}
          className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-amber-300 bg-white text-slate-800"
        >
          <option value="ALL">Semua Wilayah Sumatra</option>
          {uniqueWilayah.map((w) => (
            <option key={w} value={w}>
              {w}
            </option>
          ))}
        </select>
      </div>

      {/* TOP 3 PODIUM CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {top3.map((tech, idx) => {
          const rankColors = [
            {
              badge: 'bg-amber-400 text-amber-950',
              border: 'border-amber-400 ring-2 ring-amber-200',
              medal: 'Peringkat #1 • Terbaik Sumatra'
            },
            {
              badge: 'bg-slate-200 text-slate-800',
              border: 'border-slate-300',
              medal: 'Peringkat #2 • Runner Up'
            },
            {
              badge: 'bg-orange-200 text-orange-900',
              border: 'border-orange-300',
              medal: 'Peringkat #3 • Top Performer'
            }
          ][idx];

          return (
            <div
              key={tech.id}
              className={`bg-white rounded-2xl p-5 border ${rankColors.border} shadow-xs flex flex-col justify-between`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${rankColors.badge}`}>
                    {rankColors.medal}
                  </span>
                  <Trophy className={`w-5 h-5 ${idx === 0 ? 'text-amber-500' : 'text-slate-400'}`} />
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-red-600 text-white font-extrabold text-base flex items-center justify-center shadow">
                    {tech.nama
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)}
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">{tech.nama}</h3>
                    <p className="text-xs text-slate-500">
                      {tech.wilayah} • {tech.distrik}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 mt-5 pt-4 border-t border-slate-100 text-center">
                <div>
                  <span className="text-[11px] text-slate-400 block">Selesai</span>
                  <span className="text-sm font-extrabold text-slate-900">{tech.totalCompleted}</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block">Rata-Rata</span>
                  <span className="text-sm font-extrabold text-slate-900">{tech.avgMinutes} mnt</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block">Penyelesaian</span>
                  <span className="text-sm font-extrabold text-emerald-600">{tech.completionRate}%</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* FULL RANKING TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900">Tabel Lengkap Ranking Performa Teknisi</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-600">
                <th className="py-3 px-4">Peringkat</th>
                <th className="py-3 px-4">Nama Teknisi</th>
                <th className="py-3 px-4">Wilayah</th>
                <th className="py-3 px-4 text-center">Total Tiket Ditangani</th>
                <th className="py-3 px-4 text-center">Tiket Selesai</th>
                <th className="py-3 px-4 text-center">Masih Berjalan</th>
                <th className="py-3 px-4">Rata-Rata Penyelesaian</th>
                <th className="py-3 px-4">Persentase Penyelesaian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {rankedList.map((tech, index) => (
                <tr key={tech.id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center justify-center w-7 h-7 rounded-full font-extrabold ${
                        index === 0
                          ? 'bg-amber-400 text-amber-950'
                          : index === 1
                          ? 'bg-slate-200 text-slate-800'
                          : index === 2
                          ? 'bg-orange-200 text-orange-900'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      #{index + 1}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-slate-900">{tech.nama}</p>
                    <p className="text-[11px] text-slate-400">{tech.id}</p>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700">{tech.wilayah}</td>
                  <td className="py-3.5 px-4 text-center font-bold text-slate-800">{tech.totalHandled}</td>
                  <td className="py-3.5 px-4 text-center font-bold text-emerald-700">{tech.totalCompleted}</td>
                  <td className="py-3.5 px-4 text-center font-bold text-blue-600">{tech.liveInProgress}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-700">{tech.avgMinutes} menit</td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2 max-w-[160px]">
                      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-red-600 rounded-full"
                          style={{ width: `${tech.completionRate}%` }}
                        />
                      </div>
                      <span className="font-bold text-slate-900">{tech.completionRate}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 5. DATA TEKNISI VIEW (CRUD + DETAIL)
// ============================================================================

function TechnicianDataView({
  technicians,
  setTechnicians,
  enrichedTickets,
  regions,
  onSelectTicket,
  showToast
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTech, setEditingTech] = useState(null);
  const [detailTech, setDetailTech] = useState(null);

  const [formData, setFormData] = useState({
    nama: '',
    wilayah: 'Witel Medan',
    distrik: 'Distrik Medan Kota',
    status: 'Aktif'
  });

  const openAddModal = () => {
    setEditingTech(null);
    setFormData({
      nama: '',
      wilayah: regions[0]?.wilayah || 'Witel Medan',
      distrik: regions[0]?.distrik || 'Distrik Medan Kota',
      status: 'Aktif'
    });
    setModalOpen(true);
  };

  const openEditModal = (tech) => {
    setEditingTech(tech);
    setFormData({
      nama: tech.nama,
      wilayah: tech.wilayah,
      distrik: tech.distrik,
      status: tech.status
    });
    setModalOpen(true);
  };

  const handleSaveTech = (e) => {
    e.preventDefault();
    if (!formData.nama.trim()) return;

    if (editingTech) {
      setTechnicians((prev) =>
        prev.map((t) => (t.id === editingTech.id ? { ...t, ...formData } : t))
      );
      showToast('Data Teknisi Diperbarui', `Perubahan untuk ${formData.nama} berhasil disimpan.`);
    } else {
      const nextNum = String(technicians.length + 1).padStart(3, '0');
      const newTech = {
        id: `TEK-SUM-${nextNum}`,
        ...formData,
        avgMinutes: 135,
        baseCompleted: 12
      };
      setTechnicians((prev) => [...prev, newTech]);
      showToast('Teknisi Baru Ditambahkan', `${newTech.nama} (${newTech.id}) terdaftar ke sistem.`);
    }
    setModalOpen(false);
  };

  const filteredTechs = technicians.filter((tc) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      tc.nama.toLowerCase().includes(q) ||
      tc.id.toLowerCase().includes(q) ||
      tc.wilayah.toLowerCase().includes(q) ||
      tc.distrik.toLowerCase().includes(q);
    const matchStatus = statusFilter === 'ALL' || tc.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const uniqueWilayah = [...new Set(regions.map((r) => r.wilayah))];

  return (
    <div className="space-y-4">
      {/* ACTION BAR */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, ID teknisi, wilayah..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-red-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
          >
            <option value="ALL">Semua Status Aktivitas</option>
            <option value="Aktif">Aktif</option>
            <option value="On Duty">On Duty</option>
            <option value="Off Duty">Off Duty</option>
          </select>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs transition"
        >
          <Plus className="w-4 h-4" />
          Tambah Teknisi
        </button>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-600">
                <th className="py-3 px-4">ID / Kode Teknisi</th>
                <th className="py-3 px-4">Nama Teknisi</th>
                <th className="py-3 px-4">Wilayah Kerja</th>
                <th className="py-3 px-4">Distrik</th>
                <th className="py-3 px-4 text-center">Jumlah Tiket Aktif</th>
                <th className="py-3 px-4">Status Aktivitas</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredTechs.map((tc) => {
                const activeCount = enrichedTickets.filter(
                  (t) => t.teknisiId === tc.id && t.status !== 'Closed'
                ).length;
                return (
                  <tr key={tc.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-700">{tc.id}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">{tc.nama}</td>
                    <td className="py-3.5 px-4 text-slate-700">{tc.wilayah}</td>
                    <td className="py-3.5 px-4 text-slate-600">{tc.distrik}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 font-bold text-slate-800">
                        {activeCount} Tiket
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          tc.status === 'On Duty'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : tc.status === 'Aktif'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {tc.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        onClick={() => setDetailTech(tc)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold"
                      >
                        Detail
                      </button>
                      <button
                        onClick={() => openEditModal(tc)}
                        className="px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 font-semibold"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD / EDIT TECHNICIAN MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-red-700 text-white flex items-center justify-between">
              <h3 className="text-sm font-bold">
                {editingTech ? 'Edit Data Teknisi' : 'Tambah Teknisi Baru (Simulasi)'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-red-100 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveTech} className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nama Teknisi</label>
                <input
                  type="text"
                  required
                  value={formData.nama}
                  onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                  placeholder="Contoh: Ahmad Fauzi"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-red-500"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Wilayah Kerja</label>
                <select
                  value={formData.wilayah}
                  onChange={(e) => {
                    const w = e.target.value;
                    const firstDistrik = regions.find((r) => r.wilayah === w)?.distrik || '';
                    setFormData({ ...formData, wilayah: w, distrik: firstDistrik });
                  }}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                >
                  {uniqueWilayah.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Distrik</label>
                <select
                  value={formData.distrik}
                  onChange={(e) => setFormData({ ...formData, distrik: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                >
                  {regions
                    .filter((r) => r.wilayah === formData.wilayah)
                    .map((r) => (
                      <option key={r.id} value={r.distrik}>
                        {r.distrik}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Status Aktivitas</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                >
                  <option value="Aktif">Aktif</option>
                  <option value="On Duty">On Duty</option>
                  <option value="Off Duty">Off Duty</option>
                </select>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-semibold text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold"
                >
                  Simpan Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DETAIL TECHNICIAN MODAL */}
      {detailTech && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold">{detailTech.nama}</h3>
                <p className="text-[11px] text-slate-400">
                  {detailTech.id} • {detailTech.wilayah} ({detailTech.distrik})
                </p>
              </div>
              <button onClick={() => setDetailTech(null)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <p className="font-bold text-slate-700">Tiket yang Ditangani Saat Ini:</p>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {enrichedTickets.filter((t) => t.teknisiId === detailTech.id).length === 0 ? (
                  <p className="text-slate-500">Belum ada tiket aktif yang ditugaskan.</p>
                ) : (
                  enrichedTickets
                    .filter((t) => t.teknisiId === detailTech.id)
                    .map((t) => (
                      <div
                        key={t.id}
                        onClick={() => {
                          setDetailTech(null);
                          onSelectTicket(t.id);
                        }}
                        className="p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer flex items-center justify-between"
                      >
                        <div>
                          <span className="font-bold text-slate-900">{t.id}</span>
                          <p className="text-slate-600 truncate max-w-xs">{t.deskripsi}</p>
                        </div>
                        <SLABadge indicator={t.sla.indicator} />
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 6. DATA WILAYAH VIEW (SUMATRA GROUPING & TELEGRAM MAPPING)
// ============================================================================

function RegionDataView({ regions, setRegions, enrichedTickets, technicians, showToast }) {
  const [subFilter, setSubFilter] = useState('ALL');
  const [editingRegionId, setEditingRegionId] = useState(null);
  const [tempGroupInput, setTempGroupInput] = useState('');

  const startEditGroup = (reg) => {
    setEditingRegionId(reg.id);
    setTempGroupInput(reg.telegramGroup);
  };

  const saveEditGroup = (regId) => {
    if (!tempGroupInput.trim()) return;
    setRegions((prev) =>
      prev.map((r) => (r.id === regId ? { ...r, telegramGroup: tempGroupInput.trim() } : r))
    );
    setEditingRegionId(null);
    showToast('Mapping Telegram Diperbarui', 'Pemetaan grup Telegram distrik berhasil disimpan.');
  };

  const filteredRegions = regions.filter(
    (r) => subFilter === 'ALL' || r.subRegional === subFilter
  );

  return (
    <div className="space-y-5">
      {/* DISCLAIMER & SUB-REGIONAL FILTER */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs text-slate-600">
          <Info className="w-4 h-4 text-red-600 shrink-0" />
          <span>
            Pengelompokan wilayah dan distrik Sumatra di bawah ini merupakan <strong>data dummy simulasi</strong> dan
            bukan struktur organisasi resmi Telkom.
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {['ALL', 'Sumbagut', 'Sumbagteng', 'Sumbagsel'].map((sub) => (
            <button
              key={sub}
              onClick={() => setSubFilter(sub)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                subFilter === sub
                  ? 'bg-red-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {sub === 'ALL' ? 'Semua Sumatra' : sub}
            </button>
          ))}
        </div>
      </div>

      {/* REGIONS MAPPING TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-600">
                <th className="py-3 px-4">Sub-Regional</th>
                <th className="py-3 px-4">Wilayah (Witel)</th>
                <th className="py-3 px-4">Distrik</th>
                <th className="py-3 px-4">Grup Telegram Terhubung</th>
                <th className="py-3 px-4 text-center">Teknisi</th>
                <th className="py-3 px-4 text-center">Tiket Aktif</th>
                <th className="py-3 px-4 text-right">Pemetaan Grup</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredRegions.map((reg) => {
                const techCount = technicians.filter((tc) => tc.distrik === reg.distrik).length;
                const ticketCount = enrichedTickets.filter(
                  (t) => t.distrik === reg.distrik && t.status !== 'Closed'
                ).length;

                return (
                  <tr key={reg.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-0.5 rounded-md bg-red-50 text-red-700 font-bold text-[11px]">
                        {reg.subRegional}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">{reg.wilayah}</td>
                    <td className="py-3.5 px-4 text-slate-700">{reg.distrik}</td>
                    <td className="py-3.5 px-4">
                      {editingRegionId === reg.id ? (
                        <input
                          type="text"
                          value={tempGroupInput}
                          onChange={(e) => setTempGroupInput(e.target.value)}
                          className="px-2.5 py-1 border border-red-400 rounded-lg text-xs w-full max-w-xs focus:outline-none"
                        />
                      ) : (
                        <span className="inline-flex items-center gap-1.5 font-medium text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg">
                          <Send className="w-3 h-3" />
                          {reg.telegramGroup}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-center font-semibold text-slate-700">{techCount}</td>
                    <td className="py-3.5 px-4 text-center font-bold text-slate-900">{ticketCount}</td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      {editingRegionId === reg.id ? (
                        <button
                          onClick={() => saveEditGroup(reg.id)}
                          className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold"
                        >
                          Simpan
                        </button>
                      ) : (
                        <button
                          onClick={() => startEditGroup(reg)}
                          className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold"
                        >
                          Atur Grup
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 7. LAPORAN VIEW (TABS + REAL CSV EXPORT & PRINT PDF)
// ============================================================================

function ReportsView({ enrichedTickets, technicians, showToast }) {
  const [periodTab, setPeriodTab] = useState('Harian');
  const [dimension, setDimension] = useState('wilayah');
  const [dateFrom, setDateFrom] = useState('2026-12-01');
  const [dateTo, setDateTo] = useState('2026-12-09');

  const reportRows = useMemo(() => {
    const groups = {};
    enrichedTickets.forEach((t) => {
      let key = t.wilayah;
      if (dimension === 'distrik') key = t.distrik;
      else if (dimension === 'teknisi') key = t.teknisiNama;
      else if (dimension === 'status') key = t.status;
      else if (dimension === 'sla') key = `Indikator ${t.sla.indicator}`;

      if (!groups[key]) {
        groups[key] = { label: key, total: 0, closed: 0, progress: 0, overdue: 0 };
      }
      groups[key].total += 1;
      if (t.status === 'Closed') groups[key].closed += 1;
      else groups[key].progress += 1;
      if (t.status !== 'Closed' && t.sla.indicator === 'MERAH') groups[key].overdue += 1;
    });

    return Object.values(groups).map((g) => ({
      ...g,
      slaCompliance: g.total > 0 ? Math.round(((g.total - g.overdue) / g.total) * 100) : 100
    }));
  }, [enrichedTickets, dimension]);

  const handleExportCSV = () => {
    const headers = ['Kategori/Dimensi', 'Total Tiket', 'Selesai', 'Masih Berjalan', 'Overdue SLA', 'SLA Compliance (%)'];
    const rows = reportRows.map((r) => [
      `"${r.label}"`,
      r.total,
      r.closed,
      r.progress,
      r.overdue,
      `${r.slaCompliance}%`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Laporan_TPS_Assurance_${periodTab}_${dimension}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('Ekspor Excel (.CSV) Berhasil', `File Laporan_TPS_Assurance_${periodTab}_${dimension}.csv telah diunduh.`);
  };

  const handleExportPDF = () => {
    showToast('Menyiapkan Dokumen PDF', 'Membuka dialog cetak / simpan sebagai PDF...');
    setTimeout(() => {
      window.print();
    }, 400);
  };

  return (
    <div className="space-y-6">
      {/* REPORT CONTROLS */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Period Tabs */}
          <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl">
            {['Harian', 'Mingguan', 'Bulanan', 'Tahunan'].map((tab) => (
              <button
                key={tab}
                onClick={() => setPeriodTab(tab)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                  periodTab === tab ? 'bg-white text-red-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Laporan {tab}
              </button>
            ))}
          </div>

          {/* Export Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition"
            >
              <Download className="w-3.5 h-3.5" />
              Export Excel (.CSV)
            </button>
            <button
              onClick={handleExportPDF}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs transition"
            >
              <Printer className="w-3.5 h-3.5" />
              Export / Cetak PDF
            </button>
          </div>
        </div>

        {/* Dimension & Date Filter */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block font-bold text-slate-600 mb-1">Pengelompokan Laporan</label>
            <select
              value={dimension}
              onChange={(e) => setDimension(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white font-semibold"
            >
              <option value="wilayah">Berdasarkan Wilayah (Witel)</option>
              <option value="distrik">Berdasarkan Distrik</option>
              <option value="teknisi">Berdasarkan Teknisi</option>
              <option value="status">Berdasarkan Status Tiket</option>
              <option value="sla">Berdasarkan Kondisi SLA</option>
            </select>
          </div>
          <div>
            <label className="block font-bold text-slate-600 mb-1">Tanggal Mulai</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-600 mb-1">Tanggal Akhir</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl"
            />
          </div>
        </div>
      </div>

      {/* REPORT SUMMARY TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Rekapitulasi Laporan {periodTab} ({dateFrom} s/d {dateTo})
            </h3>
            <p className="text-xs text-slate-500">
              Ringkasan performa operasional dan pencapaian SLA berdasarkan dimensi terpilih
            </p>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
            {reportRows.length} Grup Data
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-600">
                <th className="py-3 px-4">Kategori / Dimensi</th>
                <th className="py-3 px-4 text-center">Total Tiket</th>
                <th className="py-3 px-4 text-center">Selesai (Closed)</th>
                <th className="py-3 px-4 text-center">Masih Berjalan</th>
                <th className="py-3 px-4 text-center">Overdue SLA</th>
                <th className="py-3 px-4">SLA Compliance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {reportRows.map((row) => (
                <tr key={row.label} className="hover:bg-slate-50">
                  <td className="py-3.5 px-4 font-bold text-slate-900">{row.label}</td>
                  <td className="py-3.5 px-4 text-center font-bold text-slate-800">{row.total}</td>
                  <td className="py-3.5 px-4 text-center font-bold text-emerald-700">{row.closed}</td>
                  <td className="py-3.5 px-4 text-center font-bold text-blue-700">{row.progress}</td>
                  <td className="py-3.5 px-4 text-center font-bold text-red-600">{row.overdue}</td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2 max-w-[200px]">
                      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            row.slaCompliance >= 94 ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}
                          style={{ width: `${row.slaCompliance}%` }}
                        />
                      </div>
                      <span className="font-bold text-slate-800 w-12 text-right">{row.slaCompliance}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 8. INTEGRASI TELEGRAM VIEW
// ============================================================================

function TelegramIntegrationView({ enrichedTickets, regions, telegramLogs, setTelegramLogs, showToast }) {
  const [selectedSimTicketId, setSelectedSimTicketId] = useState(enrichedTickets[0]?.id || 'INC2026001');
  const [selectedSimGroup, setSelectedSimGroup] = useState(regions[0]?.telegramGroup || 'TPS Assurance - Medan Kota');
  const [simCondition, setSimCondition] = useState('KUNING');
  const [simulatedBubble, setSimulatedBubble] = useState(null);

  const [templateHeaderWarning, setTemplateHeaderWarning] = useState('🚨 TIKET MENDEKATI BATAS SLA');
  const [templateHeaderOverdue, setTemplateHeaderOverdue] = useState('🔴 ALERT KRITIS: TIKET OVERDUE SLA');

  const simTicket = enrichedTickets.find((t) => t.id === selectedSimTicketId) || enrichedTickets[0];

  const handleSimulateSend = () => {
    const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const header = simCondition === 'MERAH' ? templateHeaderOverdue : templateHeaderWarning;

    const messageText = `${header}

Nomor Tiket: ${simTicket.id}
Wilayah: ${simTicket.wilayah.toUpperCase()}
Distrik: ${simTicket.distrik.toUpperCase()}
Kategori: ${simTicket.kategori}
Teknisi: ${simTicket.teknisiNama.toUpperCase()}
Status: ${simTicket.status.toUpperCase()}
Waktu Berjalan: ${formatMinutesToHHMMSS(simTicket.sla.effectiveElapsed)}
Kondisi SLA: ${simCondition}`;

    setSimulatedBubble({
      group: selectedSimGroup,
      time: timeStr,
      condition: simCondition,
      text: messageText
    });

    setTelegramLogs((prev) => [
      {
        id: `TG-${Math.floor(100 + Math.random() * 900)}`,
        time: timeStr,
        ticketId: simTicket.id,
        group: selectedSimGroup,
        condition: simCondition,
        status: 'Simulasi Terkirim'
      },
      ...prev
    ]);

    showToast(
      'Simulasi Notifikasi Telegram',
      `Pesan simulasi untuk ${simTicket.id} (${simCondition}) ditampilkan pada preview.`
    );
  };

  return (
    <div className="space-y-6">
      {/* BOT CONNECTION STATUS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold">Status Koneksi Bot</span>
          <div className="flex items-center gap-2 mt-2">
            <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-base font-extrabold text-emerald-700">TERHUBUNG (SIMULASI)</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Webhook API Ready • Latency 42ms</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold">Nama Bot Telegram</span>
          <p className="text-base font-extrabold text-slate-900 mt-2 font-mono">@TPS_Assurance_Sumatra_Bot</p>
          <p className="text-[11px] text-slate-400 mt-1">Bot ID: 7829104421 (Prototype)</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold">Grup Terhubung</span>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{regions.length} Grup</p>
          <p className="text-[11px] text-slate-400 mt-1">Tersebar di seluruh distrik Sumatra</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold">Total Notifikasi Terkirim</span>
          <p className="text-2xl font-extrabold text-red-600 mt-1">{1240 + telegramLogs.length}</p>
          <p className="text-[11px] text-slate-400 mt-1">Termasuk simulasi sesi ini</p>
        </div>
      </div>

      {/* MESSAGE PREVIEW EXAMPLES (KUNING & MERAH) + INTERACTIVE SIMULATOR */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Static Examples (Kuning & Merah) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              Format Template Pesan Notifikasi Telegram (Kuning & Merah)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* KUNING EXAMPLE */}
              <div className="rounded-2xl bg-[#E5DDD5] p-3.5 border border-amber-300">
                <div className="text-[10px] font-bold uppercase text-amber-900 mb-2 flex items-center justify-between">
                  <span>Contoh Kondisi KUNING</span>
                  <span className="px-2 py-0.5 rounded bg-amber-400 text-amber-950">WARNING SLA</span>
                </div>
                <div className="bg-white rounded-xl p-3 shadow-xs text-[11px] font-mono text-slate-800 whitespace-pre-line leading-relaxed border-l-4 border-amber-500">
                  {`${templateHeaderWarning}

Nomor Tiket: INC00000001
Wilayah: SUMATRA
Distrik: CONTOH DISTRIK
Kategori: K3
Teknisi: TEKNISI CONTOH
Status: ON PROGRESS
Waktu Berjalan: 03:30:00
Kondisi SLA: KUNING`}
                </div>
              </div>

              {/* MERAH EXAMPLE */}
              <div className="rounded-2xl bg-[#E5DDD5] p-3.5 border border-red-300">
                <div className="text-[10px] font-bold uppercase text-red-900 mb-2 flex items-center justify-between">
                  <span>Contoh Kondisi MERAH</span>
                  <span className="px-2 py-0.5 rounded bg-red-600 text-white">OVERDUE SLA</span>
                </div>
                <div className="bg-white rounded-xl p-3 shadow-xs text-[11px] font-mono text-slate-800 whitespace-pre-line leading-relaxed border-l-4 border-red-600">
                  {`${templateHeaderOverdue}

Nomor Tiket: INC00000003
Wilayah: SUMATRA
Distrik: CONTOH DISTRIK
Kategori: K1
Teknisi: TEKNISI CONTOH
Status: ON PROGRESS
Waktu Berjalan: 04:25:00
Kondisi SLA: MERAH`}
                </div>
              </div>
            </div>

            {/* Editable Template Headers */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Kustomisasi Header Kuning</label>
                <input
                  type="text"
                  value={templateHeaderWarning}
                  onChange={(e) => setTemplateHeaderWarning(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Kustomisasi Header Merah</label>
                <input
                  type="text"
                  value={templateHeaderOverdue}
                  onChange={(e) => setTemplateHeaderOverdue(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Interactive Notification Simulator */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Send className="w-4 h-4 text-red-600" />
              <h3 className="text-sm font-bold text-slate-900">Simulasi Kirim Notifikasi Telegram</h3>
            </div>
            <p className="text-xs text-slate-500">
              Tombol ini hanya menampilkan simulasi pratinjau pesan Telegram di layar (tidak mengirim pesan ke API
              eksternal).
            </p>

            <div className="space-y-2.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Pilih Tiket Gangguan</label>
                <select
                  value={selectedSimTicketId}
                  onChange={(e) => setSelectedSimTicketId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                >
                  {enrichedTickets.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.id} — {t.wilayah} ({t.teknisiNama})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Grup Telegram Tujuan</label>
                <select
                  value={selectedSimGroup}
                  onChange={(e) => setSelectedSimGroup(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                >
                  {regions.map((r) => (
                    <option key={r.id} value={r.telegramGroup}>
                      {r.telegramGroup}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Kondisi SLA Simulasi</label>
                <select
                  value={simCondition}
                  onChange={(e) => setSimCondition(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                >
                  <option value="KUNING">KUNING (Mendekati Batas SLA)</option>
                  <option value="MERAH">MERAH (Overdue SLA)</option>
                </select>
              </div>

              <button
                type="button"
                onClick={handleSimulateSend}
                className="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition"
              >
                <Send className="w-3.5 h-3.5" /> Kirim Simulasi Notifikasi
              </button>
            </div>
          </div>

          {simulatedBubble && (
            <div className="rounded-2xl bg-[#E5DDD5] p-3.5 border border-slate-300 space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-bold text-slate-700">
                <span>Preview ke: {simulatedBubble.group}</span>
                <span>{simulatedBubble.time}</span>
              </div>
              <div
                className={`bg-white rounded-xl p-3 text-[11px] font-mono text-slate-800 whitespace-pre-line border-l-4 ${
                  simulatedBubble.condition === 'MERAH' ? 'border-red-600' : 'border-amber-500'
                }`}
              >
                {simulatedBubble.text}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* TELEGRAM LOGS TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900">Riwayat Notifikasi Telegram</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-600">
                <th className="py-3 px-4">ID Log</th>
                <th className="py-3 px-4">Waktu</th>
                <th className="py-3 px-4">Nomor Tiket</th>
                <th className="py-3 px-4">Grup Tujuan</th>
                <th className="py-3 px-4">Kondisi</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {telegramLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-mono font-bold text-slate-700">{log.id}</td>
                  <td className="py-3 px-4 font-mono text-slate-600">{log.time}</td>
                  <td className="py-3 px-4 font-bold text-slate-900">{log.ticketId}</td>
                  <td className="py-3 px-4 text-slate-700">{log.group}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        log.condition === 'MERAH'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {log.condition}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-emerald-700 font-semibold">{log.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 9. RIWAYAT SINKRONISASI VIEW
// ============================================================================

function SyncHistoryView({ syncHistory, setSyncHistory, setTickets, showToast }) {
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  const [syncStepText, setSyncStepText] = useState('');

  const latestSync = syncHistory[0];

  const handleRunSyncSimulation = () => {
    if (isSyncing) return;
    setIsSyncing(true);
    setSyncProgress(15);
    setSyncStepText('Membaca sumber file Excel Assurance Sumatra...');

    setTimeout(() => {
      setSyncProgress(50);
      setSyncStepText('Memvalidasi kolom tiket, wilayah, dan mapping teknisi...');
    }, 600);

    setTimeout(() => {
      setSyncProgress(85);
      setSyncStepText('Memperbarui kalkulasi waktu berjalan & indikator SLA...');
    }, 1200);

    setTimeout(() => {
      const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 19);
      const batchNum = syncHistory.length + 101;
      const newEntry = {
        id: `SYNC-2026-${batchNum}`,
        timestamp: nowStr,
        source: `Export_Assurance_Sumatra_Sim_${batchNum}.xlsx`,
        status: 'Berhasil',
        totalRead: 432,
        totalFailed: 0,
        duration: '1.9 dtk'
      };
      setSyncHistory((prev) => [newEntry, ...prev]);

      // Inject 1 new simulated ticket so the user sees live impact across the prototype
      const newTicketId = `INC20260${Math.floor(13 + Math.random() * 85)}`;
      setTickets((prev) => [
        {
          id: newTicketId,
          wilayah: 'Witel Medan',
          distrik: 'Distrik Medan Kota',
          kategori: 'K2',
          teknisiId: 'TEK-SUM-001',
          deskripsi: 'Tiket hasil sinkronisasi simulasi: Fluktuasi redaman ODP ring tengah',
          status: 'Open',
          elapsedMinutes: 25,
          waktuMulai: nowStr,
          symptom: 'Alarm minor attenuation pada port GPON',
          indikasi: 'Debu pada konektor adapter ODP',
          actualSolution: 'Inspeksi dan pembersihan konektor optik',
          incidentDomain: 'ODP-PASSIVE',
          datek: 'GPON01-D2-MDN-05 / ODP-MDN-B14/02',
          notes: [{ time: nowStr.slice(11, 16), author: 'Sync Engine', text: 'Tiket baru masuk dari batch sinkronisasi.' }],
          history: [{ time: nowStr.slice(11, 16), status: 'Open', note: 'Sinkronisasi data batch' }]
        },
        ...prev
      ]);

      setSyncProgress(100);
      setSyncStepText('Sinkronisasi selesai!');
      setIsSyncing(false);
      showToast(
        'Simulasi Sinkronisasi Selesai',
        `432 baris dibaca & tiket simulasi baru (${newTicketId}) ditambahkan.`
      );
    }, 1800);
  };

  return (
    <div className="space-y-6">
      {/* DISCLAIMER */}
      <div className="bg-slate-100 border border-slate-300 rounded-2xl p-4 flex items-start gap-3 text-xs text-slate-700">
        <Info className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold text-slate-900">Informasi Sumber Data Prototype:</p>
          <p className="mt-0.5">
            Modul ini mensimulasikan proses pembacaan data dari file Excel / sumber operasional.{' '}
            <strong>Website prototype ini belum terhubung langsung dengan sistem internal Telkom.</strong>
          </p>
        </div>
      </div>

      {/* SUMMARY CARDS + ACTION BUTTON */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold">Status Sinkronisasi Terakhir</span>
          <p className="text-lg font-extrabold text-emerald-600 mt-1.5">{latestSync?.status}</p>
          <p className="text-[11px] text-slate-400 mt-1 truncate">{latestSync?.source}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold">Waktu Sinkronisasi Terakhir</span>
          <p className="text-sm font-extrabold text-slate-900 mt-2 font-mono">{latestSync?.timestamp}</p>
          <p className="text-[11px] text-slate-400 mt-1">Durasi proses: {latestSync?.duration}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold">Data Berhasil Dibaca</span>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{latestSync?.totalRead} Baris</p>
          <p className="text-[11px] text-emerald-600 mt-1">100% tervalidasi format kolom</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-xs text-slate-500 font-semibold">Data Gagal / Invalid</span>
            <p className="text-2xl font-extrabold text-red-600 mt-1">{latestSync?.totalFailed} Baris</p>
          </div>
          <button
            onClick={handleRunSyncSimulation}
            disabled={isSyncing}
            className="mt-2 w-full py-2 px-3 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? 'Memproses...' : 'Simulasi Sinkronisasi'}
          </button>
        </div>
      </div>

      {/* PROGRESS BAR WHEN RUNNING */}
      {isSyncing && (
        <div className="bg-white rounded-2xl border border-red-200 p-4 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-800">
            <span>{syncStepText}</span>
            <span>{syncProgress}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-red-600 transition-all duration-300 rounded-full"
              style={{ width: `${syncProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* SYNC HISTORY TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900">Log Riwayat Sinkronisasi Data</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-600">
                <th className="py-3 px-4">ID Batch</th>
                <th className="py-3 px-4">Waktu Sinkronisasi</th>
                <th className="py-3 px-4">Nama File / Sumber</th>
                <th className="py-3 px-4 text-center">Berhasil Dibaca</th>
                <th className="py-3 px-4 text-center">Gagal</th>
                <th className="py-3 px-4">Durasi</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {syncHistory.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-700">{item.id}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-600">{item.timestamp}</td>
                  <td className="py-3.5 px-4 font-medium text-slate-900">{item.source}</td>
                  <td className="py-3.5 px-4 text-center font-bold text-emerald-700">{item.totalRead}</td>
                  <td className="py-3.5 px-4 text-center font-bold text-red-600">{item.totalFailed}</td>
                  <td className="py-3.5 px-4 text-slate-600">{item.duration}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        item.status === 'Berhasil'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 10. PENGATURAN VIEW
// ============================================================================

function SettingsView({ slaConfig, setSlaConfig, activeUserRole, setActiveUserRole, showToast }) {
  const [activeTab, setActiveTab] = useState('sla');
  const [localSla, setLocalSla] = useState(slaConfig);
  const [autoSyncInterval, setAutoSyncInterval] = useState('15');
  const [notifAlertEnabled, setNotifAlertEnabled] = useState(true);

  const handleSaveSla = (e) => {
    e.preventDefault();
    setSlaConfig(localSla);
    showToast(
      'Konfigurasi SLA Disimpan',
      'Batas waktu SLA baru langsung diterapkan pada seluruh tiket di dashboard.'
    );
  };

  const tabs = [
    { id: 'sla', label: 'Pengaturan SLA' },
    { id: 'profile', label: 'Profil & Hak Akses' },
    { id: 'notif', label: 'Notifikasi & Telegram' },
    { id: 'sync', label: 'Sinkronisasi Data' }
  ];

  return (
    <div className="space-y-6">
      {/* SUB-TABS */}
      <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === tab.id
                ? 'bg-red-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: KONFIGURASI BATAS SLA */}
      {activeTab === 'sla' && (
        <form onSubmit={handleSaveSla} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Konfigurasi Batas Waktu SLA per Kategori Tiket</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Ubah durasi target SLA (jam) dan ambang batas indikator Kuning (%). Perubahan langsung memperbarui
              indikator Hijau/Kuning/Merah di seluruh halaman.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.keys(localSla).map((cat) => (
              <div key={cat} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-sm text-slate-900">{cat}</span>
                  <span className="text-[11px] font-semibold text-slate-500">{localSla[cat].label}</span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Batas SLA (Jam)</label>
                    <input
                      type="number"
                      min="1"
                      max="72"
                      value={localSla[cat].hours}
                      onChange={(e) =>
                        setLocalSla({
                          ...localSla,
                          [cat]: { ...localSla[cat], hours: Number(e.target.value) || 1 }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Ambang Kuning (%)</label>
                    <input
                      type="number"
                      min="50"
                      max="95"
                      value={localSla[cat].warningThresholdPercent}
                      onChange={(e) =>
                        setLocalSla({
                          ...localSla,
                          [cat]: {
                            ...localSla[cat],
                            warningThresholdPercent: Number(e.target.value) || 75
                          }
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white font-bold"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs"
            >
              Simpan Konfigurasi SLA
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: PROFIL & HAK AKSES */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4 text-xs">
            <h3 className="text-sm font-bold text-slate-900">Profil Pengguna Aktif</h3>
            <div className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nama Pengguna</label>
                <input
                  type="text"
                  defaultValue="Koordinator ROC Sumatra"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Unit Operasional</label>
                <input
                  type="text"
                  disabled
                  value="Regional Operational Center (ROC) Sumatra"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-500"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Simulasi Peran / Hak Akses</label>
                <select
                  value={activeUserRole}
                  onChange={(e) => setActiveUserRole(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white font-bold"
                >
                  <option value="Admin Operasional">Admin Operasional (Full Access)</option>
                  <option value="Petugas Monitoring">Petugas Monitoring (View & Update Tiket)</option>
                </select>
              </div>
              <button
                onClick={() => showToast('Profil Disimpan', 'Pengaturan profil pengguna berhasil diperbarui.')}
                className="px-4 py-2 rounded-xl bg-red-600 text-white font-bold"
              >
                Simpan Profil
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3 text-xs">
            <h3 className="text-sm font-bold text-slate-900">Matriks Hak Akses Admin vs Petugas</h3>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2">Modul / Fitur</th>
                  <th className="py-2 text-center">Admin</th>
                  <th className="py-2 text-center">Petugas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-2.5 font-medium">Monitoring Tiket & Detail</td>
                  <td className="py-2.5 text-center text-emerald-600 font-bold">Ya</td>
                  <td className="py-2.5 text-center text-emerald-600 font-bold">Ya</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-medium">Update Status & Catatan Tiket</td>
                  <td className="py-2.5 text-center text-emerald-600 font-bold">Ya</td>
                  <td className="py-2.5 text-center text-emerald-600 font-bold">Ya</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-medium">CRUD Data Teknisi & Mapping Wilayah</td>
                  <td className="py-2.5 text-center text-emerald-600 font-bold">Ya</td>
                  <td className="py-2.5 text-center text-slate-400">Read-Only</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-medium">Konfigurasi Batas SLA & Telegram Bot</td>
                  <td className="py-2.5 text-center text-emerald-600 font-bold">Ya</td>
                  <td className="py-2.5 text-center text-red-500 font-bold">Tidak</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: NOTIFIKASI & TELEGRAM */}
      {activeTab === 'notif' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4 text-xs max-w-2xl">
          <h3 className="text-sm font-bold text-slate-900">Pengaturan Otomatisasi Notifikasi</h3>
          <label className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 cursor-pointer">
            <div>
              <p className="font-bold text-slate-800">Kirim Peringatan Otomatis Saat Indikator KUNING</p>
              <p className="text-slate-500">Notifikasi dikirim ke grup distrik saat sisa waktu mencapai ambang batas.</p>
            </div>
            <input
              type="checkbox"
              checked={notifAlertEnabled}
              onChange={(e) => setNotifAlertEnabled(e.target.checked)}
              className="w-4 h-4 accent-red-600"
            />
          </label>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Token Bot Telegram (Masked Simulation)</label>
            <input
              type="password"
              defaultValue="7829104421:AAH_SIMULATED_TOKEN_SUMATRA"
              className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono"
            />
          </div>
          <button
            onClick={() => showToast('Pengaturan Notifikasi Disimpan', 'Konfigurasi bot Telegram diperbarui.')}
            className="px-4 py-2 rounded-xl bg-red-600 text-white font-bold"
          >
            Simpan Pengaturan
          </button>
        </div>
      )}

      {/* TAB 4: SINKRONISASI DATA */}
      {activeTab === 'sync' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4 text-xs max-w-2xl">
          <h3 className="text-sm font-bold text-slate-900">Jadwal Sinkronisasi Sumber Data (Simulasi)</h3>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Interval Pembacaan Batch Otomatis</label>
            <select
              value={autoSyncInterval}
              onChange={(e) => setAutoSyncInterval(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
            >
              <option value="5">Setiap 5 Menit</option>
              <option value="15">Setiap 15 Menit</option>
              <option value="30">Setiap 30 Menit</option>
              <option value="60">Setiap 1 Jam</option>
            </select>
          </div>
          <button
            onClick={() =>
              showToast('Jadwal Sinkronisasi Disimpan', `Interval diatur setiap ${autoSyncInterval} menit.`)
            }
            className="px-4 py-2 rounded-xl bg-red-600 text-white font-bold"
          >
            Simpan Jadwal
          </button>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 11. DETAIL TIKET MODAL (WITH COLLAPSIBLE TECHNICAL DIAGNOSIS & NOTES)
// ============================================================================

function TicketDetailModal({ ticket, onClose, onUpdateStatus, onAddNote }) {
  const [techAccordionOpen, setTechAccordionOpen] = useState(true);
  const [newNote, setNewNote] = useState('');

  const submitNote = (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    onAddNote(ticket.id, newNote);
    setNewNote('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full border border-slate-200 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* MODAL HEADER */}
        <div className="px-6 py-4 bg-gradient-to-r from-red-800 to-red-700 text-white flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-base sm:text-lg font-extrabold tracking-tight">{ticket.id}</span>
              <span className="px-2 py-0.5 rounded bg-white/20 text-xs font-bold">{ticket.kategori}</span>
            </div>
            <p className="text-xs text-red-100 mt-0.5">
              {ticket.wilayah} • {ticket.distrik}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* MODAL BODY */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs">
          {/* TOP SLA & STATUS BAR */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 block">Indikator Kondisi SLA</span>
              <SLABadge indicator={ticket.sla.indicator} size="md" />
            </div>

            <div className="flex items-center gap-4">
              <div>
                <span className="text-[11px] text-slate-500 block">Waktu Berjalan</span>
                <span className="font-mono font-bold text-sm text-slate-900">
                  {formatMinutesToHHMMSS(ticket.sla.effectiveElapsed)}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 block">Sisa Waktu SLA</span>
                <span
                  className={`font-mono font-bold text-sm ${
                    ticket.sla.remainingMinutes <= 0 ? 'text-red-600' : 'text-emerald-700'
                  }`}
                >
                  {ticket.status === 'Closed' ? 'Selesai' : formatMinutesToHHMMSS(ticket.sla.remainingMinutes)}
                </span>
              </div>
            </div>

            {/* Interactive Status Switcher */}
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">Ubah Status Tiket</label>
              <select
                value={ticket.status}
                onChange={(e) => onUpdateStatus(ticket.id, e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-bold text-slate-800 focus:outline-none focus:border-red-500"
              >
                <option value="Open">Open</option>
                <option value="On Progress">On Progress</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          </div>

          {/* CORE INFORMATION GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            <div className="p-3 rounded-xl border border-slate-100 bg-slate-50/50">
              <span className="text-slate-400 block">Teknisi / PIC</span>
              <span className="font-bold text-slate-900 mt-0.5 block">{ticket.teknisiNama}</span>
            </div>
            <div className="p-3 rounded-xl border border-slate-100 bg-slate-50/50">
              <span className="text-slate-400 block">Waktu Mulai</span>
              <span className="font-mono font-semibold text-slate-800 mt-0.5 block">{ticket.waktuMulai}</span>
            </div>
            <div className="p-3 rounded-xl border border-slate-100 bg-slate-50/50">
              <span className="text-slate-400 block">Target Batas SLA</span>
              <span className="font-semibold text-slate-800 mt-0.5 block">
                {ticket.sla.slaHours} Jam ({ticket.sla.deadlineStr})
              </span>
            </div>
          </div>

          <div>
            <span className="font-bold text-slate-700 block mb-1">Deskripsi Gangguan (Data Simulasi)</span>
            <p className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 leading-relaxed">
              {ticket.deskripsi}
            </p>
          </div>

          {/* COLLAPSIBLE TECHNICAL INFORMATION SECTION */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setTechAccordionOpen(!techAccordionOpen)}
              className="w-full px-4 py-3 bg-slate-100 hover:bg-slate-200/70 flex items-center justify-between font-bold text-slate-800 transition"
            >
              <span>Informasi Teknis & Diagnosis Jaringan</span>
              {techAccordionOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {techAccordionOpen && (
              <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-white">
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase">Symptom</span>
                  <p className="text-slate-800 font-medium mt-0.5">{ticket.symptom}</p>
                </div>
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase">Indikasi</span>
                  <p className="text-slate-800 font-medium mt-0.5">{ticket.indikasi}</p>
                </div>
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase">Actual Solution</span>
                  <p className="text-slate-800 font-medium mt-0.5">{ticket.actualSolution}</p>
                </div>
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase">Incident Domain</span>
                  <p className="font-mono font-bold text-red-700 mt-0.5">{ticket.incidentDomain}</p>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-[11px] font-bold text-slate-400 uppercase">Datek (Perangkat / Port)</span>
                  <p className="font-mono font-semibold text-slate-800 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 mt-1">
                    {ticket.datek}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* HANDLING NOTES & STATUS HISTORY */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Catatan Penanganan */}
            <div className="border border-slate-200 rounded-xl p-4 space-y-3">
              <h4 className="font-bold text-slate-800">Catatan Penanganan</h4>
              <div className="space-y-2 max-h-36 overflow-y-auto">
                {ticket.notes.map((n, i) => (
                  <div key={i} className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span className="font-bold text-slate-700">{n.author}</span>
                      <span>{n.time}</span>
                    </div>
                    <p className="text-slate-700 mt-1">{n.text}</p>
                  </div>
                ))}
              </div>
              <form onSubmit={submitNote} className="flex gap-1.5 pt-1">
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Tulis catatan progres..."
                  className="flex-1 px-2.5 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:border-red-500"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-red-600 text-white font-bold hover:bg-red-700"
                >
                  Kirim
                </button>
              </form>
            </div>

            {/* Riwayat Perubahan Status */}
            <div className="border border-slate-200 rounded-xl p-4 space-y-3">
              <h4 className="font-bold text-slate-800">Riwayat Perubahan Status</h4>
              <div className="space-y-2.5 max-h-44 overflow-y-auto">
                {ticket.history.map((h, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-red-600 mt-1.5 shrink-0" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800">{h.status}</span>
                        <span className="text-[10px] font-mono text-slate-400">{h.time}</span>
                      </div>
                      <p className="text-slate-600">{h.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* MODAL FOOTER */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold"
          >
            Tutup Detail
          </button>
        </div>
      </div>
    </div>
  );
}