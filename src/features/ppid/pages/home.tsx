import { getXHostHeader } from "@/core/utils/XHostHeader";
import { FooterComp } from "@/features/_global/components/footer";
import NavbarComp from "@/features/_global/components/navbar";
import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";
import React, { useEffect, useMemo, useRef, useState } from "react";

/************ MINI ICONS (emoji stubs) ************/
const Icon = ({ label, title }: { label: string; title?: string }) => (
  <span aria-hidden title={title || ""} className="inline-block select-none align-middle" style={{ width: 18, textAlign: "center" }}>{label}</span>
);
const IInfo = () => <Icon label="ℹ️"/>;
const IBook = () => <Icon label="📚"/>;
const IShield = () => <Icon label="🛡️"/>;
const IFile = () => <Icon label="📄"/>;
const IChart = () => <Icon label="📊"/>;
const IInbox = () => <Icon label="📥"/>;
const IPhone = () => <Icon label="📞"/>;
const IFilter = () => <Icon label="🔎"/>;
const IArrowDown = () => <Icon label="▾"/>;
const IArrowRight = () => <Icon label="▸"/>;
const ICheck = () => <Icon label="✅"/>;
const IClock = () => <Icon label="⏱️"/>;
const IAlert = () => <Icon label="⚠️"/>;
const ILink = () => <Icon label="🔗"/>;
const IUpload = () => <Icon label="🗂️"/>;
const IPrint = () => <Icon label="🖨️"/>;

/************ THEME ************/
const THEME = {
  brand: {
    primary: "#1F3B76",
    onPrimary: "#ffffff",
    accent: "#F2C94C",
    bg: "#0B1733",
    surface: "#102347",
    onSurface: "#ffffff",
    subtle: "#2C3F6B",
  },
};

/************ SAMPLE DATA ************/
const SAMPLE_DOKUMEN = [
  { id: "d1", kategori: "Informasi Berkala", judul: "RAPBS & Realisasi 2025 Semester 1", tahun: 2025, tipe: "PDF", url: "#", size: "1.2 MB" },
  { id: "d2", kategori: "Regulasi & SOP", judul: "SOP Layanan Permohonan Informasi", tahun: 2025, tipe: "PDF", url: "#", size: "380 KB" },
  { id: "d3", kategori: "Informasi Setiap Saat", judul: "Daftar Tenaga Pendidik & Kualifikasi", tahun: 2025, tipe: "XLSX", url: "#", size: "240 KB" },
  { id: "d4", kategori: "Informasi Serta-merta", judul: "Prosedur Tanggap Darurat Bencana", tahun: 2025, tipe: "PDF", url: "#", size: "520 KB" },
  { id: "d5", kategori: "Laporan Keuangan", judul: "Laporan Dana BOS Triwulan II 2025", tahun: 2025, tipe: "PDF", url: "#", size: "890 KB" },
  { id: "d6", kategori: "Laporan Kinerja", judul: "IKU & Capaian Kinerja 2024", tahun: 2024, tipe: "PDF", url: "#", size: "1.1 MB" },
  { id: "d7", kategori: "Regulasi & SOP", judul: "SK Penunjukan PPID Sekolah", tahun: 2024, tipe: "PDF", url: "#", size: "210 KB" },
];

const KATEGORI_OPTIONS = [
  "Semua",
  "Profil PPID",
  "Regulasi & SOP",
  "Informasi Berkala",
  "Informasi Setiap Saat",
  "Informasi Serta-merta",
  "Laporan Keuangan",
  "Laporan Kinerja",
];

/************ UTIL ************/
const cls = (...arr: (string | false | undefined)[]) => arr.filter(Boolean).join(" ");
const Section = ({ id, title, icon, children }:{ id: string; title: string; icon?: React.ReactNode; children: React.ReactNode }) => (
  <section id={id} className="scroll-mt-32 py-10">
    <div className="max-w-6xl mx-auto px-4">
      <h2 className="text-xl sm:text-2xl font-bold mb-4 flex items-center gap-2">
        {icon} <span>{title}</span>
      </h2>
      <div className="bg-white/5 border border-white/10 rounded-2xl p-4 sm:p-6 text-white">
        {children}
      </div>
    </div>
  </section>
);

/************ SUBNAV (sticky) ************/
const SubNav = ({ items }: { items: { href: string; label: string }[] }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="sticky top-16 z-30 w-full backdrop-blur border-b border-white/10 bg-[rgba(16,35,71,0.65)]">
      <div className="max-w-6xl mx-auto px-4 py-2 flex items-center gap-3">
        <button onClick={() => setOpen(!open)} className="sm:hidden inline-flex items-center gap-1 text-white/90 text-sm">
          <IFilter/> Menu <IArrowDown/>
        </button>
        <nav className={cls("flex-1", open ? "block" : "hidden sm:block")}> 
          <ul className="flex flex-wrap items-center gap-2 py-1">
            {items.map((it) => (
              <li key={it.href}>
                <a href={it.href} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm bg-white/5 hover:bg-white/10 border border-white/10 text-white">
                  <ILink/> {it.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button onClick={() => window.print()} className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm bg-white/10 hover:bg-white/20 border border-white/10 text-white">
          <IPrint/> Cetak Halaman
        </button>
      </div>
    </div>
  );
};

/************ API HOOKS ************/
const API_BASE = "https://dev.kiraproject.id";
const API_HEADERS = {
  "X-Host": getXHostHeader(),
  "Content-Type": "application/json",
};

interface ProfileData {
  title: string;
  description: string;
  details: string[];
}

interface Document {
  id: string;
  judul: string;
  tahun: number;
  tipe: string;
  url: string;
  size: string;
  categoryName: string;
}

/************ DOKUMEN LIST (WITH API) ************/
function DokumenList({ kategoriFilter }: { kategoriFilter?: string }) {
  const [q, setQ] = useState("");
  const [kategori, setKategori] = useState(kategoriFilter || "Semua");
  const [tahun, setTahun] = useState("Semua");
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch documents
  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/documents`, { headers: API_HEADERS });
        const json = await res.json();
        if (json.success) {
          setDocuments(json.data);
        } else {
          setError("Gagal memuat dokumen");
        }
      } catch (err) {
        setError("Terjadi kesalahan jaringan");
      } finally {
        setLoading(false);
      }
    };
    fetchDocuments();
  }, []);

  const tahunOpts = useMemo(() => {
    const years = Array.from(new Set(documents.map((d) => d.tahun))).sort((a, b) => b - a);
    return ["Semua", ...years.map(String)];
  }, [documents]);

  const kategoriOpts = useMemo(() => {
    const cats = Array.from(new Set(documents.map((d) => d.categoryName)));
    return ["Semua", ...cats.sort()];
  }, [documents]);

  const filtered = useMemo(() => {
    return documents.filter((d) =>
      (kategori === "Semua" || d.categoryName === kategori) &&
      (tahun === "Semua" || String(d.tahun) === tahun) &&
      (q.trim() === "" || d.judul.toLowerCase().includes(q.toLowerCase()))
    );
  }, [documents, q, kategori, tahun]);

  if (loading) {
    return <div className="text-center py-8 text-white/70">Memuat dokumen...</div>;
  }

  if (error) {
    return <div className="text-center py-8 text-red-300">{error}</div>;
  }

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-3 gap-3">
        <div>
          <label className="text-xs text-white/70">Pencarian</label>
          <div className="mt-1 flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-2 py-2">
            <IFilter/>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari judul…" className="bg-transparent outline-none text-white text-sm flex-1"/>
          </div>
        </div>
        <div>
          <label className="text-xs text-white/70">Kategori</label>
          <select value={kategori} onChange={(e) => setKategori(e.target.value)} className="mt-1 w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white">
            {kategoriOpts.map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs text-white/70">Tahun</label>
          <select value={tahun} onChange={(e) => setTahun(e.target.value)} className="mt-1 w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white">
            {tahunOpts.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      <div className="border border-white/10 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm overflow-x-auto">
            <thead className="bg-white/10 text-white">
              <tr>
                <th className="text-left px-4 py-2">Kategori</th>
                <th className="text-left px-4 py-2">Judul</th>
                <th className="text-left px-4 py-2">Tahun</th>
                <th className="text-left px-4 py-2">Tipe</th>
                <th className="text-left px-4 py-2">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((d, idx) => {
                const fullUrl = `${API_BASE}${d.url}`;
                return (
                  <tr key={d.id} className={cls(idx % 2 ? "bg-white/0" : "bg-white/[0.03]")}>
                    <td className="px-4 py-2 text-white/90">{d.categoryName}</td>
                    <td className="px-4 py-2 text-white">{d.judul}</td>
                    <td className="px-4 py-2 text-white/90">{d.tahun}</td>
                    <td className="px-4 py-2">
                      <span className="inline-flex items-center gap-2 px-2 py-0.5 rounded-full bg-white/10 border border-white/10 text-white/90">
                        {d.tipe}
                      </span>
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-2">
                        <a
                          href={fullUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-white text-xs"
                        >
                          <ILink /> Lihat
                        </a>
                        <a
                          href={fullUrl}
                          download
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-white text-xs"
                        >
                          <IUpload /> Unduh
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-white/70">
                    Tidak ada dokumen yang cocok.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

/************ PROFILE SECTION WITH API ************/
function ProfilPPID() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Function to determine the profile endpoint based on domain
  const getProfileEndpoint = () => {
    const hostname = typeof window !== "undefined" ? window.location.hostname : "";
    if (hostname.includes("smkn13jkt.kiraproject.id")) {
      return "/content/profile";
    } else if (hostname.includes("new.sman25-jkt.sch.id")) {
      return "/content/profile25";
    } else if (hostname.includes("new.sman65-jkt.sch.id")) {
      return "/content/profile65";
    } else if (hostname.includes("new.sman68-jkt.sch.id")) {
      return "/content/profile68";
    } else if (hostname.includes("new.sman78-jkt.sch.id")) {
      return "/content/profile78";
    }
    return "/content/profile"; // Default endpoint
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const profileEndpoint = getProfileEndpoint();
        const res = await fetch(`${API_BASE}${profileEndpoint}`, {
          headers: API_HEADERS,
        });
        const json = await res.json();
        if (json.success && json.data) {
          setProfile(json.data);
        } else {
          setProfile(null); // Set profile to null if no data is returned
        }
      } catch (err) {
        setError("Terjadi kesalahan jaringan");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (loading) return <div className="text-center py-8 text-white/70">Memuat profil...</div>;
  if (error) return <div className="text-center py-8 text-red-300">{error}</div>;
  if (!profile) return <div className="text-center py-8 text-white/70">Profile PPID belum dibuat</div>;

  return (
    <div className="prose prose-invert max-w-none">
      <h3 className="text-xl font-bold text-white">{profile.title}</h3>
      <p className="text-white/90">{profile.description}</p>
      <div className="border-t border-white/20 mt-4">
        <ul className="mt-3 space-y-1 ml-5">
          {profile.details.map((detail, i) => (
            <li key={i} className="list-disc text-white/90">{detail}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/************ FORMS ************/
function FormPermohonan() {
  const [data, setData] = useState({ nama:"", nik:"", email:"", telepon:"", alamat:"", rincian:"", cara:"Salinan Digital" });
  const [sent, setSent] = useState(false);
  const onChange = (k: string, v: string) => setData((s:any)=>({ ...s, [k]: v }));
  const onSubmit = (e: any) => { e.preventDefault(); setSent(true); };
  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="grid sm:grid-cols-2 gap-3">
        <Field label="Nama" required><input value={data.nama} onChange={(e)=>onChange("nama", e.target.value)} className="input rounded-md p-1 w-full"/></Field>
        <Field label="NIK" required><input value={data.nik} onChange={(e)=>onChange("nik", e.target.value)} className="input rounded-md p-1 w-full"/></Field>
        <Field label="Email" required><input type="email" value={data.email} onChange={(e)=>onChange("email", e.target.value)} className="input rounded-md p-1 w-full"/></Field>
        <Field label="Telepon"><input value={data.telepon} onChange={(e)=>onChange("telepon", e.target.value)} className="input rounded-md p-1 w-full"/></Field>
        <Field label="Alamat"><input value={data.alamat} onChange={(e)=>onChange("alamat", e.target.value)} className="input rounded-md p-1 w-full"/></Field>
        <Field label="Cara Memperoleh Informasi">
          <select value={data.cara} onChange={(e)=>onChange("cara", e.target.value)} className="input rounded-md p-1 w-full">
            <option>Salinan Digital</option>
            <option>Salinan Fisik</option>
            <option>Melihat/Membaca</option>
          </select>
        </Field>
        <Field label="Rincian Informasi Diminta" required full>
          <textarea rows={4} value={data.rincian} onChange={(e)=>onChange("rincian", e.target.value)} className="w-full rounded-md input"/>
        </Field>
      </div>
      <div className="flex items-center gap-2">
        <button type="submit" className="btn">Kirim Permohonan</button>
        {sent && <span className="text-green-300 text-sm inline-flex items-center gap-2"><ICheck/> Terkirim (simulasi)</span>}
      </div>
      <p className="text-xs text-white/60">Catatan: ini simulasi front-end. Integrasi ke email/helpdesk bisa ditambahkan.</p>
    </form>
  );
}

/** STAR COMPONENT */
const Star: React.FC<any> = ({ filled, onClick, aria }) => (
  <button
    type="button"
    onClick={onClick}
    className={`w-5 h-5 focus:outline-none focus:ring-2 focus:ring-brand-accent ${filled ? "text-brand-accent" : "text-brand-subtle"}`}
    aria-label={aria}
  >
    <svg viewBox="0 0 24 24" className="w-full h-full">
      <path
        d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.62L12 2 9.19 8.62 2 9.24l5.46 4.73L5.82 21z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  </button>
);

const Modal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  isSuccess: boolean;
}> = ({ isOpen, onClose, title, message, isSuccess }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
      <div
        className="rounded-2xl border border-white/10 p-6 max-w-md w-full"
        style={{ background: THEME.surface, color: THEME.surfaceText }}
      >
        <h3 className="text-lg font-semibold mb-2">{title}</h3>
        <p className="text-sm mb-4">{message}</p>
        <button
          onClick={onClose}
          className="px-4 py-2 rounded-xl border border-white/15 bg-white/10 hover:bg-white/15 font-medium w-full"
        >
          Tutup
        </button>
      </div>
    </div>
  );
};

/****************
 * PELAYANAN MASYARAKAT & RATING
 ****************/
const PublicService = ({ theme }) => {
  const [tab, setTab] = useState('permohonan'); // permohonan | saran
  const [jenis, setJenis] = useState('Informasi');
  const [nama, setNama] = useState('');
  const [kontak, setKontak] = useState('');
  const [pesan, setPesan] = useState('');
  const [kode, setKode] = useState(generateTicketCode());
  const [rating, setRating] = useState(0);
  const [email, setEmail] = useState('');
  // Ganti ratings statis dengan state untuk data dari API
  const [ratingSummary, setRatingSummary] = useState({
    average_rating: 0,
    total_ratings: 0,
    stats: { rating_1: 0, rating_2: 0, rating_3: 0, rating_4: 0, rating_5: 0 },
  });
  const [isHuman, setIsHuman] = useState(false);
  const [errors, setErrors] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalMessage, setModalMessage] = useState('');
  const [modalIsSuccess, setModalIsSuccess] = useState(true);
  const [submitsInWindow, setSubmitsInWindow] = useState(0);
  const RATE_WINDOW_MS = 5 * 60 * 1000;
  const RATE_MAX = 3;

  // Fungsi untuk mengambil data rata-rata kepuasan dari API
  const fetchRatingSummary = async () => {
    try {
      const response = await axios.get('https://dev.kiraproject.id/ratings/summary', {
        headers: {
          'X-Host': getXHostHeader(),
          // 'Content-Type': 'application/json',
          'Cache-Control': 'no-cache', 
        },
      });
      setRatingSummary(response.data);
    } catch (err) {
      console.error('Error fetching rating summary:', err);
      setErrors({
        api: err.response?.data?.message || 'Gagal memuat data rating. Menggunakan data default.',
      });
      // Gunakan data default jika API gagal
      setRatingSummary({
        average_rating: 4.2,
        total_ratings: 11,
        stats: { rating_1: 0, rating_2: 0, rating_3: 2, rating_4: 5, rating_5: 4 },
      });
    }
  };

  useEffect(() => {
    fetchRatingSummary();
  }, []);

  // Hitung avg dan counts dari ratingSummary
  const avg = Math.round(ratingSummary.average_rating * 10) / 10;
  const counts = [
    ratingSummary.stats.rating_1,
    ratingSummary.stats.rating_2,
    ratingSummary.stats.rating_3,
    ratingSummary.stats.rating_4,
    ratingSummary.stats.rating_5,
  ];

  // Fungsi generateTicketCode tetap sama
  function generateTicketCode() {
    const now = new Date();
    const hour = now.getHours().toString().padStart(2, '0');
    const minute = now.getMinutes().toString().padStart(2, '0');
    const second = now.getSeconds().toString().padStart(2, '0');
    const randomNum = Math.floor(100000 + Math.random() * 900000);
    return `SMK13-${hour}-${minute}-${second}-${randomNum}`;
  }

  // useEffect untuk rate limiting tetap sama
  useEffect(() => {
    try {
      const now = Date.now();
      const slot = Number(localStorage.getItem('svc_rate_slot') || '0');
      const count = Number(localStorage.getItem('svc_rate_count') || '0');
      if (now - slot > RATE_WINDOW_MS) {
        localStorage.setItem('svc_rate_slot', String(now));
        localStorage.setItem('svc_rate_count', '0');
        setSubmitsInWindow(0);
      } else {
        setSubmitsInWindow(count);
      }
    } catch { /* noop on SSR */ }
  }, []);

  const incRate = () => {
    try {
      const now = Date.now();
      let slot = Number(localStorage.getItem('svc_rate_slot') || '0');
      let count = Number(localStorage.getItem('svc_rate_count') || '0');
      if (now - slot > RATE_WINDOW_MS) {
        slot = now;
        count = 0;
      }
      count += 1;
      localStorage.setItem('svc_rate_slot', String(slot));
      localStorage.setItem('svc_rate_count', String(count));
      setSubmitsInWindow(count);
    } catch { /* noop */ }
  };

  const validateAll = () => {
    const e = {};
    if (tab === 'permohonan') {
      if (nama.trim().length < 3) e.nama = 'Nama minimal 3 karakter';
      if (!/^(.+@.+\..+|\+?\d{9,15})$/.test(kontak)) e.kontak = 'Kontak harus email atau no.hp valid';
      if (pesan.trim().length < 10) e.pesan = 'Uraian minimal 10 karakter';
      if (!isHuman) e.isHuman = 'Centang verifikasi manusia';
    }
    if (tab === 'saran') {
      if (rating < 1) e.rating = 'Pilih rating 1–5';
      if (!/^.+@.+\..+$/.test(email)) e.email = 'Email harus valid';
      if (pesan.trim().length < 3) e.pesan = 'Saran minimal 3 karakter';
      if (!isHuman) e.isHuman = 'Centang verifikasi manusia';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submitForm = async (e) => {
    e.preventDefault();
    setErrors({});
    setModalOpen(false);

    if (submitsInWindow >= RATE_MAX) {
      setErrors({ rate: 'Terlalu sering. Coba beberapa menit lagi.' });
      setModalTitle('Gagal Mengirim');
      setModalMessage('Terlalu sering mengirim. Silakan coba lagi beberapa menit kemudian.');
      setModalIsSuccess(false);
      setModalOpen(true);
      return;
    }

    if (!validateAll()) return;

    try {
      const response = await axios.post(
        'https://dev.kiraproject.id/permohonan',
        {
          jenis,
          nama: nama || 'Anonym',
          kontak: kontak || '-',
          kodeTiket: kode,
          pesan,
          isHuman,
        },
        {
          headers: {
            'X-Host': getXHostHeader(),
            'Content-Type': 'application/json',
          },
        }
      );

      incRate();
      setModalTitle('Permohonan Terkirim');
      setModalMessage(
        `Terima kasih! ${jenis} oleh ${nama || 'Anonym'} sudah kami terima.\nKontak: ${kontak || '-'}\nKode tiket: ${kode}`
      );
      setModalIsSuccess(true);
      setModalOpen(true);
      setNama('');
      setKontak('');
      setPesan('');
      setKode(generateTicketCode());
      setIsHuman(false);
      setTimeout(() => {
        setModalOpen(false);
      }, 5000);
    } catch (err) {
      incRate();
      console.log('error', err);
      setErrors({ api: err.response?.data?.message || 'Gagal mengirim permohonan. Silakan coba lagi.' });
      setModalTitle('Gagal Mengirim');
      setModalMessage(err.response?.data?.message || 'Gagal mengirim permohonan. Silakan coba lagi.');
      setModalIsSuccess(false);
      setModalOpen(true);
    }
  };

  const submitFeedback = async () => {
    setErrors({});
    setModalOpen(false);

    if (submitsInWindow >= RATE_MAX) {
      setErrors({ rate: 'Terlalu sering. Coba beberapa menit lagi.' });
      setModalTitle('Gagal Mengirim');
      setModalMessage('Terlalu sering mengirim. Silakan coba lagi beberapa menit kemudian.');
      setModalIsSuccess(false);
      setModalOpen(true);
      return;
    }

    if (!validateAll()) return;

    try {
      const response = await axios.post(
        'https://dev.kiraproject.id/ratings',
        {
          email: email || 'anonymous@example.com',
          rating,
          saran: pesan || 'Tidak ada saran',
        },
        {
          headers: {
            'X-Host': getXHostHeader(),
            'Content-Type': 'application/json',
          },
        }
      );

      incRate();
      // Perbarui ratingSummary setelah feedback dikirim
      setRatingSummary((prev) => {
        const newStats = { ...prev.stats, [`rating_${rating}`]: prev.stats[`rating_${rating}`] + 1 };
        const newTotal = prev.total_ratings + 1;
        const newAvg =
          (prev.average_rating * prev.total_ratings + rating) / newTotal;
        return {
          average_rating: Math.round(newAvg * 10) / 10,
          total_ratings: newTotal,
          stats: newStats,
        };
      });
      setModalTitle('Feedback Terkirim');
      setModalMessage('Terima kasih atas rating dan saran Anda!');
      setModalIsSuccess(true);
      setModalOpen(true);
      setEmail('');
      setRating(0);
      setPesan('');
      setIsHuman(false);
      setTimeout(() => {
        setModalOpen(false);
      }, 5000);
    } catch (err) {
      incRate();
      console.log('error', err);
      setErrors({ api: err.response?.data?.message || 'Gagal mengirim feedback. Silakan coba lagi.' });
      setModalTitle('Gagal Mengirim');
      setModalMessage(err.response?.data?.message || 'Gagal mengirim feedback. Silakan coba lagi.');
      setModalIsSuccess(false);
      setModalOpen(true);
    }
  };

  return (
    <Section
      id="pelayanan"
      title="Pelayanan Masyarakat & Rating"
      icon={<IInbox />}
      theme={theme}
    >
      <div
        className="mb-4 rounded-xl border p-3 flex items-center justify-between"
        style={{ borderColor: theme.subtle, background: theme.surface, color: theme.surfaceText }}
      >
        <div className="flex items-center gap-3">
          <div className="text-sm opacity-80">Rata-rata</div>
          <div className="text-2xl font-semibold">
            {avg}
            <span className="text-base opacity-70">/5</span>
          </div>
          <div className="flex items-center" style={{ color: theme.accent }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <svg key={i} viewBox="0 0 24 24" className="w-5 h-5">
                <path
                  d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.62L12 2 9.19 8.62 2 9.24l5.46 4.73L5.82 21z"
                  fill={i < Math.round(avg) ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
            ))}
          </div>
        </div>
        {/* <div className="text-sm opacity-80">Total responden: {ratingSummary.total_ratings}</div> */}
      </div>

      <div className={`grid ${tab !== 'permohonan' ? "lg:grid-cols-3" : "lg:grid-cols-1"} gap-4`}>
        <div
          className="lg:col-span-2 rounded-2xl border p-4 md:p-5"
          style={{ background: theme.surface, borderColor: theme.subtle, color: theme.surfaceText }}
        >
          <div className="flex items-center gap-2 mb-4">
            {['permohonan', 'saran'].map((key) => (
              <button
                key={key}
                onClick={() => {
                  setTab(key);
                  setErrors({});
                  setModalOpen(false);
                }}
                className="px-3 py-2 text-sm rounded-xl border"
                style={{
                  background: tab === key ? theme.accent : 'transparent',
                  color: tab === key ? '#1b1b1b' : theme.surfaceText,
                  borderColor: theme.subtle,
                }}
              >
                {key === 'permohonan' && 'Permohonan / Pengaduan'}
                {key === 'saran' && 'Kotak Saran & Rating'}
              </button>
            ))}
          </div>

          {errors.rate && (
            <div className="mb-3 text-xs" style={{ color: '#ffd700' }}>
              {errors.rate}
            </div>
          )}
          {errors.api && (
            <div className="mb-3 text-xs" style={{ color: '#ffd700' }}>
              {errors.api}
            </div>
          )}

          {tab === 'permohonan' && (
            <form onSubmit={submitForm} className="w-full grid gap-3">
              {/* Form permohonan tetap sama */}
              <div className="grid md:grid-cols-2 gap-3">
                <label className="grid gap-1 text-sm">
                  <span>Jenis</span>
                  <select
                    value={jenis}
                    onChange={(e) => setJenis(e.target.value)}
                    className="rounded-xl px-3 py-2 border bg-transparent"
                    style={{ borderColor: theme.subtle, color: theme.surfaceText }}
                  >
                    <option value="Informasi">Permohonan Informasi</option>
                    <option value="Pengaduan">Pengaduan</option>
                  </select>
                </label>
                <label className="grid gap-1 text-sm">
                  <span>Nama</span>
                  <input
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Nama lengkap"
                    className="rounded-xl px-3 py-2 border bg-transparent"
                    style={{ borderColor: theme.subtle, color: theme.surfaceText }}
                  />
                  {errors.nama && (
                    <span className="text-xs" style={{ color: '#ffd700' }}>
                      {errors.nama}
                    </span>
                  )}
                </label>
              </div>
              <div className="grid md:grid-cols-2 gap-3">
                <label className="grid gap-1 text-sm">
                  <span>Kontak</span>
                  <input
                    value={kontak}
                    onChange={(e) => setKontak(e.target.value)}
                    placeholder="Email / No. HP"
                    className="rounded-xl px-3 py-2 border bg-transparent"
                    style={{ borderColor: theme.subtle, color: theme.surfaceText }}
                  />
                  {errors.kontak && (
                    <span className="text-xs" style={{ color: '#ffd700' }}>
                      {errors.kontak}
                    </span>
                  )}
                </label>
                <label className="grid gap-1 text-sm">
                  <span>Kode Tiket (otomatis)</span>
                  <input
                    value={kode}
                    readOnly
                    className="rounded-xl px-3 py-2 border bg-transparent opacity-70"
                    style={{ borderColor: theme.subtle, color: theme.surfaceText }}
                  />
                </label>
              </div>
              <label className="grid gap-1 text-sm">
                <span>Uraian</span>
                <textarea
                  value={pesan}
                  onChange={(e) => setPesan(e.target.value)}
                  rows={4}
                  placeholder="Tuliskan detail kebutuhan Anda"
                  className="rounded-xl px-3 py-2 border bg-transparent"
                  style={{ borderColor: theme.subtle, color: theme.surfaceText }}
                />
                {errors.pesan && (
                  <span className="text-xs" style={{ color: '#ffd700' }}>
                    {errors.pesan}
                  </span>
                )}
              </label>

              <label className="flex items-center gap-2 text-xs mt-1">
                <input
                  type="checkbox"
                  checked={isHuman}
                  onChange={(e) => setIsHuman(e.target.checked)}
                />
                <span>Saya bukan robot</span>
                {errors.isHuman && (
                  <span className="ml-2" style={{ color: '#ffd700' }}>
                    {errors.isHuman}
                  </span>
                )}
              </label>

              <div className="flex items-center justify-between pt-2">
                <div className="text-xs opacity-75">Data Anda terenkripsi untuk keperluan tindak lanjut layanan.</div>
                <button
                  className="rounded-xl px-4 py-2 text-sm font-medium"
                  style={{ background: theme.accent, color: '#1b1b1b' }}
                >
                  Kirim
                </button>
              </div>
            </form>
          )}

          {tab === 'saran' && (
            <div className="grid gap-4">
              <label className="grid gap-1 text-sm">
                <span>Email</span>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Masukkan email Anda"
                  className="rounded-xl px-3 py-2 border bg-transparent"
                  style={{ borderColor: theme.subtle, color: theme.surfaceText }}
                />
                {errors.email && (
                  <span className="text-xs" style={{ color: '#ffd700' }}>
                    {errors.email}
                  </span>
                )}
              </label>
              <div>
                <div className="text-sm mb-1">Rating Layanan</div>
                <div className="flex items-center gap-1" style={{ color: theme.accent }}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} filled={i < rating} onClick={() => setRating(i + 1)} aria={`Beri rating ${i + 1} bintang`} />
                  ))}
                  {errors.rating && (
                    <span className="ml-2 text-xs" style={{ color: '#ffd700' }}>
                      {errors.rating}
                    </span>
                  )}
                </div>
              </div>
              <label className="grid gap-1 text-sm">
                <span>Saran / Masukan</span>
                <textarea
                  rows={3}
                  value={pesan}
                  onChange={(e) => setPesan(e.target.value)}
                  placeholder="Ceritakan pengalaman layanan Anda"
                  className="rounded-xl px-3 py-2 border bg-transparent"
                  style={{ borderColor: theme.subtle, color: theme.surfaceText }}
                />
                {errors.pesan && (
                  <span className="text-xs" style={{ color: '#ffd700' }}>
                    {errors.pesan}
                  </span>
                )}
              </label>

              <label className="flex items-center gap-2 text-xs mt-1">
                <input
                  type="checkbox"
                  checked={isHuman}
                  onChange={(e) => setIsHuman(e.target.checked)}
                />
                <span>Saya bukan robot</span>
                {errors.isHuman && (
                  <span className="ml-2" style={{ color: '#ffd700' }}>
                    {errors.isHuman}
                  </span>
                )}
              </label>

              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={submitFeedback}
                  className="rounded-xl px-4 py-2 text-sm font-medium"
                  style={{ background: theme.accent, color: '#1b1b1b' }}
                >
                  Kirim Feedback
                </button>
              </div>
            </div>
          )}
        </div>

        {tab !== 'permohonan' && (
          <div
            className="rounded-2xl border p-4 md:p-5 flex flex-col gap-4"
            style={{ background: theme.surface, borderColor: theme.subtle, color: theme.surfaceText }}
          >
            <div className="flex items-end justify-between">
              <div>
                <div className="text-sm opacity-75">Rata-rata Kepuasan</div>
                <div className="text-3xl font-bold">
                  {avg}
                  <span className="text-base opacity-70">/5</span>
                </div>
              </div>
              <div className="flex items-center" style={{ color: theme.accent }}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <svg key={i} viewBox="0 0 24 24" className="w-5 h-5">
                    <path
                      d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.62L12 2 9.19 8.62 2 9.24l5.46 4.73L5.82 21z"
                      fill={i < Math.floor(avg) ? 'currentColor' : 'none'}
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                  </svg>
                ))}
              </div>
            </div>
            <div className="grid gap-2">
              {[5, 4, 3, 2, 1].map((n) => (
                <div key={n} className="flex items-center gap-2 text-sm">
                  <span className="w-8">{n}★</span>
                  <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: theme.subtle }}>
                    <div
                      className="h-full"
                      style={{
                        width: `${
                          ratingSummary.total_ratings
                            ? (ratingSummary.stats[`rating_${n}`] / ratingSummary.total_ratings) * 100
                            : 0
                        }%`,
                        background: theme.accent,
                      }}
                    />
                  </div>
                  <span className="w-6 text-right">{ratingSummary.stats[`rating_${n}`]}</span>
                </div>
              ))}
            </div>
            <div className="text-xs opacity-75">
              Total responden: {ratingSummary.total_ratings}.
            </div>
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalTitle}
        message={modalMessage}
        isSuccess={modalIsSuccess}
      />
    </Section>
  );
};

/************ FIELD & STYLES ************/
const Field = ({ label, required, children, full }:{ label: string; required?: boolean; children: React.ReactNode; full?: boolean }) => (
  <div className={cls(full ? "sm:col-span-2" : "") }>
    <label className="text-xs text-white/70">{label} {required && <span className="text-red-300">*</span>}</label>
    <div className="mt-1">{children}</div>
  </div>
);

const THEMES = {
  smkn13: {
    name: "SMKN 13 Jakarta",
    primary: "#1F3B76",
    primaryText: "#ffffff",
    accent: "#F2C94C",
    bg: "#0B1733",
    surface: "#102347",
    surfaceText: "#ffffff",
    subtle: "#2C3F6B",
    pop: "#E63946",
  },
};
const getSafeTheme = (t) => ({ ...THEMES.smkn13, ...(t || {}) });

const NAV = [
  { label: "Beranda", href: "/dashboard" },
  { label: "Pramuka", href: "/pramuka" },
  { label: "Profil", children: [
    { label: "Sambutan", href: "/sambutan" },
    { label: "Visi & Misi", href: "/visiMisi" },
    { label: "Sejarah", href: "/sejarah" },
    { label: "Struktur", href: "/struktur" },
    { label: "Galeri", href: "/galeri" },
  ]},
  { label: "Akademik", children: [
    { label: "Kurikulum", href: "/kurikulum" },
    { label: "Kalender", href: "/kalender" },
    { label: "Jadwal", href: "/jadwal" },
    { label: "Guru & Tendik", href: "/guru-tendik" },
  ]},
  { label: "Kesiswaan", children: [
    { label: "OSIS", href: "/osis" },
    { label: "Pemilihan OSIS", href: "/kandidatosis" },
    { label: "Ekstrakurikuler", href: "/ekstrakulikuler" },
    { label: "Prestasi", href: "/prestasi" },
  ]},
  { label: "Perpustakaan", href: "/perpustakaan" },
    { label: "Informasi", children: [
    { label: "Pengumuman", href: "/pengumuman" },
    { label: "Berita", href: "/berita" },
    { label: "Agenda", href: "/agenda" },
    { label: "Buku alumni", href: "/buku-alumni" },
    { label: "PPDB", href: "/ppdb" },
    { label: "PPID", href: "/ppid" },
    { label: "Layanan", href: "/layanan" },
    { label: "Kelulusan", href: "/kelulusan" },
  ]},
  { label: "Galeri", href: "/dashboard#galeri" },
];

const Link = ({ href, className, style, children, target, rel }) => (
  <a href={href} className={className} style={style} target={target} rel={rel}>{children}</a>
);
/****************
 * UTILITIES
 ****************/
const PPDB_PERIOD = {
  start: new Date("2025-05-01T00:00:00+07:00"),
  end: new Date("2025-07-31T23:59:59+07:00"),
};
const isWithinPeriod = (now, { start, end }) => now >= start && now <= end;
const useOnClickOutside = (ref, handler) => {
  useEffect(() => {
    const listener = (e) => {
      if (!ref.current || (e.target instanceof Node && ref.current.contains(e.target))) return;
      handler(e);
    };
    document.addEventListener("mousedown", listener);
    document.addEventListener("touchstart", listener);
    return () => {
      document.removeEventListener("mousedown", listener);
      document.removeEventListener("touchstart", listener);
    };
  }, [ref, handler]);
};


/*********
 * BADGE
 *********/
const Badge = ({ children, theme }) => (
  <span className="flex items-center px-2 py-2 h-max text-xs rounded-md border"
    style={{ background: theme.accent, color: "#1b1b1b", borderColor: theme.accent }}>{children}</span>
);

/****************
 * LOGIN MENU (header yellow button with submenu)
 ****************/
const LoginMenu = ({ theme }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useOnClickOutside(ref, () => setOpen(false));
  const items = [
    { label: "Guru", href: "https://teacher.xpresensi.com" },
    { label: "Orang Tua", href: "https://parent.xpresensi.com" },
    { label: "Siswa", href: "https://student.xpresensi.com" },
    { label: "Admin", href: "https://admin.xpresensi.com" },
  ];
  return (
    <div className="relative" ref={ref}>
      <button className="text-sm font-medium rounded-xl px-3 py-2"
              style={{ background: theme.accent, color: "#1b1b1b" }}
              onClick={() => setOpen(v => !v)} aria-haspopup="menu" aria-expanded={open}>Login ▾</button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.16 }}
            className="absolute right-0 mt-2 w-48 rounded-xl border shadow-xl p-2"
            style={{ background: "rgba(255,255,255,0.95)", borderColor: THEMES.smkn13.subtle }} role="menu">
            {items.map((i) => (
              <Link key={i.label} href={i.href} target="_blank" rel="noopener noreferrer"
                className="block px-3 py-2 rounded-lg text-sm hover:bg-black/5" style={{ color: "#111827" }} role="menuitem">{i.label}</Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/****************
 * NAV COMPONENTS
 ****************/
const NavDropdown = ({ item, theme }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useOnClickOutside(ref, () => setOpen(false));
  const hasChild = Array.isArray(item.children) && item.children.length > 0;
  if (!hasChild) {
    const isRoute = typeof item.href === "string" && item.href.startsWith("/");
    return isRoute ? (
      <Link href={item.href} className="text-sm px-1 py-1 hover:underline" style={{ color: theme.primaryText }}>{item.label}</Link>
    ) : (
      <a href={item.href} className="text-sm px-1 py-1 hover:underline" style={{ color: theme.primaryText }}>{item.label}</a>
    );
  }
  return (
    <div className="relative" ref={ref} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button className="text-sm px-1 py-1 flex items-center gap-1" style={{ color: theme.primaryText }} onClick={() => setOpen(v => !v)}>
        {item.label}<span aria-hidden>▾</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.16 }}
            className="absolute left-0 mt-2 w-52 rounded-xl border shadow-xl p-2" style={{ background: "rgba(16,23,71,0.98)", borderColor: theme.subtle }}>
            {item.children.map(c => {
              const isRoute = typeof c.href === "string" && c.href.startsWith("/");
              return isRoute ? (
                <Link key={c.label} href={c.href} className="block px-3 py-2 rounded-lg text-sm hover:bg-white/10" style={{ color: theme.primaryText }}>{c.label}</Link>
              ) : (
                <a key={c.label} href={c.href} className="block px-3 py-2 rounded-lg text-sm hover:bg-white/10" style={{ color: theme.primaryText }}>{c.label}</a>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const useMobileMenu = (isOpen, onClose) => {
  const ref = useRef(null);
  useOnClickOutside(ref, onClose);
  return ref;
};

const MobileAccordion = ({ item, theme }) => {
  const [open, setOpen] = useState(false);
  const hasChild = Array.isArray(item.children) && item.children.length > 0;
  if (!hasChild) {
    const isRoute = typeof item.href === "string" && item.href.startsWith("/");
    return isRoute ? (
      <Link href={item.href} className="block px-4 py-3 rounded-lg hover:bg-white/10 transition-colors" style={{ color: theme.primaryText }}>{item.label}</Link>
    ) : (
      <a href={item.href} className="block px-4 py-3 rounded-lg hover:bg-white/10 transition-colors" style={{ color: theme.primaryText }}>{item.label}</a>
    );
  }
  return (
    <div>
      <button onClick={() => setOpen(v => !v)} className="w-full flex items-center justify-between px-4 py-3 rounded-lg hover:bg-white/10 transition-colors" style={{ color: theme.primaryText }}>
        <span>{item.label}</span><span>{open ? "−" : "+"}</span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }} 
            animate={{ height: "auto", opacity: 1 }} 
            exit={{ height: 0, opacity: 0 }} 
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden pl-4"
          >
            {item.children.map(c => {
              const isRoute = typeof c.href === "string" && c.href.startsWith("/");
              return isRoute ? (
                <Link key={c.label} href={c.href} className="block px-4 py-2 rounded-lg text-sm hover:bg-white/5 transition-colors mt-1" style={{ color: theme.primaryText }}>{c.label}</Link>
              ) : (
                <a key={c.label} href={c.href} className="block px-4 py-2 rounded-lg text-sm hover:bg-white/5 transition-colors mt-1" style={{ color: theme.primaryText }}>{c.label}</a>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/***********
 * NAVBAR
 ***********/
const Navbar = ({ theme = THEMES.smkn13, onTenantChange = () => {}, currentKey = "smkn13" }) => {
  const safeTheme = theme || THEMES.smkn13;
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileRef = useMobileMenu(mobileOpen, () => setMobileOpen(false)); // Baru: Hook untuk tutup saat click outside
  const ppdbActive = isWithinPeriod(new Date(), PPDB_PERIOD);
  const navItems = NAV.map(it => it.children ? ({ ...it, children: it.children.filter(c => c.label !== 'PPDB1' || ppdbActive) }) : it);
  
  return (
    <>
      {/* Navbar Desktop + Mobile Header */}
      <div className="w-full sticky top-0 z-[999999] backdrop-blur supports-[backdrop-filter]:bg-white/5" style={{ background: "rgba(0,0,0,0.25)", borderBottom: `1px solid ${safeTheme.subtle}` }}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between py-3 md:py-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center font-bold" style={{ background: safeTheme.accent, color: "#111827" }}>13</div>
              <div className="leading-none"><div className="text-base md:text-lg font-semibold" style={{ color: safeTheme.primaryText }}>SMKN 13 Jakarta</div></div>
            </div>
            <div className="hidden lg:flex items-center gap-6 xl:gap-8">
              {navItems.map(item => <NavDropdown key={item.label} item={item} theme={safeTheme} />)}
            </div>
            {/* Perubahan: Uncomment dan sesuaikan untuk mobile + desktop */}
            <div className="flex items-center gap-2">
              <LoginMenu theme={safeTheme} /> {/* Tampil di desktop */}
              <button 
                className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border" 
                aria-label="Menu" 
                onClick={() => setMobileOpen(v => !v)} 
                style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }}
              >
                ☰
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Perubahan: Menu Mobile sebagai Sidebar Overlay dari Kiri */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop Overlay (opsional, untuk tutup saat tap background) */}
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              transition={{ duration: 0.2 }} 
              className="fixed inset-0 bg-black/50 lg:hidden z-[99999999999]" 
              onClick={() => setMobileOpen(false)} 
              aria-hidden="true"
            />
            {/* Sidebar Menu */}
            <motion.div 
              ref={mobileRef}
              initial={{ x: "-100%" }}  // Mulai dari kiri luar layar
              animate={{ x: 0 }}        // Slide ke posisi normal
              exit={{ x: "-100%" }}     // Slide keluar ke kiri
              transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }} // Smooth ease
              className="fixed left-0 top-0 h-full w-4/5 max-w-sm bg-[rgba(16,23,71,0.98)] border-r shadow-2xl p-4 z-[9999999999999] lg:hidden overflow-y-auto"
              style={{ borderColor: safeTheme.subtle }}
            >
              <div className="flex items-center justify-between mb-6 pt-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-2xl flex items-center justify-center font-bold text-xs" style={{ background: safeTheme.accent, color: "#111827" }}>13</div>
                  <div className="text-sm font-semibold" style={{ color: safeTheme.primaryText }}>Menu</div>
                </div>
                <button 
                  onClick={() => setMobileOpen(false)} 
                  className="text-2xl" 
                  style={{ color: safeTheme.primaryText }}
                  aria-label="Tutup Menu"
                >
                  ×
                </button>
              </div>
              <div className="space-y-2">
                {navItems.map(item => <MobileAccordion key={item.label} item={item} theme={safeTheme} />)}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

/************ MAIN COMPONENT ************/
export function PPIDMain() {
  useEffect(() => {
    document.documentElement.style.setProperty("--brand-primary", THEME.brand.primary);
    document.documentElement.style.setProperty("--brand-onPrimary", THEME.brand.onPrimary);
    document.documentElement.style.setProperty("--brand-accent", THEME.brand.accent);
    document.documentElement.style.setProperty("--brand-bg", THEME.brand.bg);
    document.documentElement.style.setProperty("--brand-surface", THEME.brand.surface);
    document.documentElement.style.setProperty("--brand-onSurface", THEME.brand.onSurface);
  }, []);

  const subItems = [
    { href: "#profil", label: "Profil PPID" },
    { href: "#berkala", label: "Informasi Berkala" },
    { href: "#setiap-saat", label: "Informasi Setiap Saat" },
    { href: "#serta-merta", label: "Informasi Serta-merta" },
    { href: "#laporan-keuangan", label: "Laporan Keuangan" },
    { href: "#laporan-kinerja", label: "Laporan Kinerja" },
    { href: "#layanan", label: "Layanan Permohonan" },
  ];

  return (
    <div className="min-h-screen" style={{ background: THEME.brand.bg }}>
      <NavbarComp />
      <div className="relative overflow-hidden border-b border-white/10" style={{ background: THEME.brand.surface }}>
        <div className="max-w-6xl mx-auto px-4 py-10 sm:py-14 grid sm:grid-cols-2 gap-6 items-center text-white">
          <div>
            <div className="inline-flex items-center gap-2 text-xs text-black bg-[var(--brand-accent)] px-3 py-1 rounded-full mb-3 font-semibold">
              <IShield/> Transparansi Informasi Publik
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight">PPID Sekolah — Keterbukaan Informasi untuk Orang Tua & Masyarakat</h1>
            <p className="mt-3 text-white/80">Halaman ini memuat informasi berkala, setiap saat, serta-merta; regulasi & SOP; laporan; dan layanan permohonan informasi.</p>
            <div className="mt-4 flex items-center gap-2">
              <a href="#layanan" className="btn"><IInbox/> Ajukan Permohonan</a>
              <a href="#berkala" className="btn ghost"><IBook/> Lihat Dokumen</a>
            </div>
          </div>
          <div className="sm:justify-self-end">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <ul className="space-y-2 text-sm">
                <li className="text-white/90"><IInfo/> <b>Identitas:</b> NPSN 12345678 · Akreditasi A</li>
                <li className="text-white/90"><IClock/> <b>Jam Layanan PPID:</b> Senin–Jumat 08.00–15.00 WIB</li>
                <li className="text-white/90"><IPhone/> <b>Kontak:</b> ppid@smkn13.sch.id</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <SubNav items={subItems} />

      {/* PROFIL PPID FROM API */}
      <Section id="profil" title="Profil PPID" icon={<IInfo/>}>
        <ProfilPPID />
      </Section>

      {/* DOKUMEN SECTIONS WITH API */}
      <Section id="berkala" title="Informasi Berkala" icon={<IBook/>}>
        <p className="text-white/80 mb-4">Dokumen yang wajib diumumkan secara berkala.</p>
        <DokumenList kategoriFilter="Informasi Berkala" />
      </Section>

      <Section id="setiap-saat" title="Informasi Setiap Saat" icon={<IFile/>}>
        <p className="text-white/80 mb-4">Dokumen yang dapat diakses kapan saja.</p>
        <DokumenList kategoriFilter="Informasi Setiap Saat" />
      </Section>

      <Section id="serta-merta" title="Informasi Serta-merta" icon={<IAlert/>}>
        <p className="text-white/80 mb-4">Informasi yang harus segera diumumkan.</p>
        <DokumenList kategoriFilter="Informasi Serta-merta" />
      </Section>

      <Section id="laporan-keuangan" title="Laporan Keuangan" icon={<IChart/>}>
        <p className="text-white/80 mb-4">Laporan realisasi anggaran dan keuangan.</p>
        <DokumenList kategoriFilter="Laporan Keuangan" />
      </Section>

      <Section id="laporan-kinerja" title="Laporan Kinerja" icon={<IChart/>}>
        <p className="text-white/80 mb-4">Capaian kinerja dan evaluasi sekolah.</p>
        <DokumenList kategoriFilter="Laporan Kinerja" />
      </Section>

      {/* Layanan Permohonan */}
      {/* <Section id="layanan" title="Layanan Permohonan Informasi" icon={<IInbox/>}>
        <ol className="list-decimal pl-5 text-white/90 space-y-1 mb-4">
          <li>Pemohon mengisi formulir permohonan.</li>
          <li>PPID memverifikasi dan menindaklanjuti (maks. 10 hari kerja + perpanjangan 7 hari bila perlu).</li>
          <li>Pemohon menerima jawaban/keberatan sesuai ketentuan.</li>
        </ol>
        <FormPermohonan />
      </Section> */}

      <PublicService theme={THEMES.smkn13} />
      <FooterComp theme={THEMES} />

      <style jsx global>{`
        .navitem{ @apply text-white/90 text-sm px-3 py-1.5 rounded-full hover:bg-white/10 border border-white/10; }
        .btn{ @apply inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-black; background: var(--brand-accent); }
        .btn.ghost{ @apply text-white; background: transparent; border: 1px solid rgba(255,255,255,0.15); }
        .input{ @apply w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white outline-none; }
        .prose :where(a){ color: #F2C94C; }
      `}</style>
    </div>
  );
}