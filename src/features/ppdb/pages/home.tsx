import { getXHostHeader } from "@/core/utils/XHostHeader";
import { FooterComp } from "@/features/_global/components/footer";
import NavbarComp from "@/features/_global/components/navbar";
import axios from "axios";
import React, { useEffect, useMemo, useState } from "react";

// === THEME ===
const THEME = {
  primary: "#1F3B76",
  primaryText: "#ffffff",
  accent: "#F2C94C",
  bg: "#0B1733",
  surface: "#102347",
  surfaceText: "#ffffff",
  subtle: "#2C3F6B",
  muted: "#7B8AB3",
};

const cx = (...cls: (string | false | null | undefined)[]) => cls.filter(Boolean).join(" ");

// === SHARED UI ===
const Chip: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs border border-white/15 bg-white/10 backdrop-blur">
    {children}
  </span>
);

const Badge: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium border border-white/15 bg-white/5">
    {children}
  </span>
);

const Card: React.FC<{ className?: string; children: React.ReactNode }> = ({ className = "", children }) => (
  <div className={cx("rounded-2xl border border-white/10 bg-white/5 p-5", className)}>
    {children}
  </div>
);

const Section: React.FC<{ id?: string; title: string; subtitle?: string; children: React.ReactNode }> = ({ id, title, subtitle, children }) => (
  <section id={id} className="relative py-10 md:py-14">
    <div className="max-w-6xl mx-auto px-4">
      <div className="mb-6 md:mb-8">
        <h2 className="text-2xl md:text-3xl font-semibold text-white">{title}</h2>
        {subtitle && <p className="text-sm md:text-base text-white/70 mt-1">{subtitle}</p>}
      </div>
      {children}
    </div>
  </section>
);

// === CONTENT WIDGETS ===
const Timeline: React.FC<{ items: { title: string; desc: string; date: string }[] }> = ({ items = [] }) => (
  <ol className="relative border-s border-white/15 pl-4 space-y-6">
    {items.map((it, i) => (
      <li key={i} className="ms-4">
        <div className="absolute w-2 h-2 rounded-full border-2 border-white/70 bg-[#0B1733] -left-[5px] mt-2" />
        <Card className="bg-white/5">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-white font-medium">{it.title}</h4>
              <p className="text-white/70 text-sm">{it.desc}</p>
            </div>
            <Badge>{it.date}</Badge>
          </div>
        </Card>
      </li>
    ))}
  </ol>
);

const Step: React.FC<{ idx: number; title: string; desc: string }> = ({ idx, title, desc }) => (
  <div className="relative bg-white/10 border border-white/10 rounded-lg p-4">
    <div className="flex items-start gap-3">
      <div className="h-7 w-7 rounded-full grid place-items-center border border-white/20 bg-white/10 text-sm font-semibold">{idx}</div>
      <div>
        <div className="text-white font-medium">{title}</div>
        <div className="text-white/70 text-sm">{desc}</div>
      </div>
    </div>
  </div>
);

const KuotaTable: React.FC<{ data: { nama: string; kuota: number; peminat: number }[] }> = ({ data }) => (
  <div className="overflow-x-auto">
    <table className="min-w-full text-sm">
      <thead>
        <tr className="text-left text-white/80 border-b border-white/10">
          <th className="py-2">Jalur pendaftaran</th>
          <th className="py-2">Kuota</th>
          <th className="py-2">Peminat</th>
          <th className="py-2">Sisa</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-white/5">
        {data.map((r, i) => (
          <tr key={i} className="hover:bg-white/5">
            <td className="py-2 text-white">{r.nama}</td>
            <td className="py-2">{r.kuota}</td>
            <td className="py-2">{r.peminat}</td>
            <td className="py-2">{Math.max(0, r.kuota - r.peminat)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const StatPanel: React.FC<{ title: string; total: number; items?: { label: string; value: number }[]; tone?: "blue" | "green" }> = ({ title, total, items = [], tone = "blue" }) => (
  <div className="rounded-2xl border border-white/10 bg-white/5 overflow-hidden">
    <div
      className={cx("px-4 py-2 text-white font-semibold text-center", tone === "green" ? "bg-emerald-600" : "bg-blue-600")}
      style={{ borderBottomLeftRadius: "18px", borderBottomRightRadius: "18px" }}
    >
      {title}
    </div>
    <div className="p-5 text-center">
      <div className="text-3xl font-semibold">{total.toLocaleString()}</div>
      <ul className="mt-2 space-y-1 text-sm text-white/80">
        {items.map((it, i) => (
          <li key={i} className="leading-relaxed">
            {it.label} : <span className="text-white font-medium">{it.value.toLocaleString()}</span>
          </li>
        ))}
      </ul>
    </div>
  </div>
);

// === API CONFIG ===
const API_BASE = "https://dev.kiraproject.id/ppdb";
const API_HEADERS = { "Host": getXHostHeader() };

// === MAIN COMPONENT ===
export default function PPDBPage() {
  // === API States ===
  const [config, setConfig] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [isRegActive, setIsRegActive] = useState(false);
  const [regMode, setRegMode] = useState<"PPDB" | "SPMB" | "OFF">("OFF");
  const [regStart, setRegStart] = useState<string | null>(null);
  const [jenjang, setJenjang] = useState("SMP");
  const [hasil, setHasil] = useState<any>(null);
  const [noPendaftaran, setNoPendaftaran] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  // Add modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalMessage, setModalMessage] = useState("");
  const [modalIsSuccess, setModalIsSuccess] = useState(true);

  // === Fetch Config ===
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/config`, { headers: API_HEADERS, cache: "no-store" });
        if (!res.ok) throw new Error("Failed to fetch config");
        const data = await res.json();
        if (!mounted) return;
        const cfg = data.data[0];
        console.log('config kuota', cfg)
        setConfig(cfg);
        setIsRegActive(cfg.isRegistrationOpen);
        setRegMode("PPDB"); // Assuming PPDB mode
        setRegStart(new Date(cfg.timeline.open).toLocaleDateString("id-ID"));
        setJenjang(cfg.jenjang);
      } catch (err) {
        if (!mounted) return;
        setError("Gagal memuat konfigurasi PPDB");
        setIsRegActive(false);
        setRegMode("OFF");
        setRegStart(null);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // === Fetch Stats ===
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/pendaftar/stats`, { headers: API_HEADERS });
        if (!res.ok) throw new Error("Failed to fetch stats");
        const data = await res.json();
        if (!mounted) return;
        console.log('stats', data)
        setStats(data);
      } catch (err) {
        if (!mounted) return;
        setError("Gagal memuat statistik pendaftar");
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // === Demo Data for Data Pendaftar ===
  const makeRows = (jenjangLabel: string) => {
    const N = 125;
    const schools: Record<string, string[]> = {
      SD: ["SDN 01", "SDN 02", "SD Islam Al-Azhar", "SD Tarakanita"],
      SMP: ["SMPN 3", "SMP GPI Solokanjeruk", "SMP Al-Hidayah"],
      SMA: ["SMAN 5", "SMA Pribadi", "SMA Muhammadiyah"],
      SMK: ["SMKN 13 Jakarta", "SMK Al-Mufassir", "SMK Telkom"],
      MTs: ["MTS Al-Ihsan", "MTs Al-Mufassir"],
      MTsN: ["MTsN 1 Jakarta", "MTsN 2 Bandung"],
      MA: ["MAN 2 Bandung", "MA Persis"],
      MI: ["MIN 1 Jakarta", "MI Al-Hidayah"],
      PKBM: ["PKBM Cerdas Bangsa"],
      Lainnya: ["Sekolah Nusantara"],
    };
    const jalurList = ["Afirmasi", "Prestasi", "Reguler"];
    const result = Array.from({ length: N }, (_, i) => {
      const nama = `Peserta ${i + 1} ${jenjangLabel}`;
      const bucket = schools[jenjangLabel] || schools.Lainnya;
      const sekolah = bucket[i % bucket.length];
      const jalur = jalurList[i % 3];
      const npsn = String(20000000 + ((i * 13) % 999999)).padStart(8, "0");
      return {
        noUrut: i + 1,
        noPendaftaran: `PPDB${String(new Date().getFullYear()).slice(2)}${(10000 + i).toString()}`,
        nama,
        asalSekolah: sekolah,
        npsn,
        jalur,
      };
    });
    return result;
  };

  const DEMO = useMemo(() => {
    const jenjangList = ["SD", "SMP", "SMA", "SMK", "MTs", "MTsN", "MA", "MI", "PKBM", "Lainnya"];
    const map: Record<string, any[]> = {};
    jenjangList.forEach((j) => {
      map[j] = makeRows(j);
    });
    return map;
  }, []);

  const demoByJenjang = (j: string) => {
    const rows = DEMO[j] || [];
    const count = rows.length;
    const byJalur = {
      Afirmasi: rows.filter((r: any) => r.jalur === "Afirmasi").length,
      Prestasi: rows.filter((r: any) => r.jalur === "Prestasi").length,
      Reguler: rows.filter((r: any) => r.jalur === "Reguler").length,
    };
    return { rows, totalPendaftar: count, byJalur, kuotaTotal: 360 };
  };

  // === Demo Form States (unchanged) ===
  // === Form States ===
  const [pendaftar, setPendaftar] = useState(237);
  const [jalur, setJalur] = useState("Zonasi");
  const [berkas, setBerkas] = useState<File | null>(null);
  const [nisn, setNisn] = useState("");
  const [namaLengkap, setNamaLengkap] = useState("");
  const [email, setEmail] = useState("");
  const [noHp, setNoHp] = useState("");
  const [jenisKelamin, setJenisKelamin] = useState("Laki-laki");
  const [tempatLahir, setTempatLahir] = useState("");
  const [tanggalLahir, setTanggalLahir] = useState("");
  const [alamat, setAlamat] = useState("");
  const [namaSekolahAsal, setNamaSekolahAsal] = useState("");
  const [namaOrangTua, setNamaOrangTua] = useState("");
  const [nohpOrtu, setNohpOrtu] = useState("");
  const [jurusan, setJurusan] = useState("");
  const [password, setPassword] = useState("");

  const onlyDigits = (s: string) => s.replace(/\D+/g, "");

  const PROVINSI = [
    "DKI Jakarta", "Jawa Barat", "Banten", "Jawa Tengah", "DI Yogyakarta", "Jawa Timur", "Aceh", "Sumatera Utara", "Sumatera Barat", "Riau", "Kep. Riau", "Jambi", "Sumatera Selatan", "Bangka Belitung", "Bengkulu", "Lampung", "Bali", "Nusa Tenggara Barat", "Nusa Tenggara Timur", "Kalimantan Barat", "Kalimantan Tengah", "Kalimantan Selatan", "Kalimantan Timur", "Kalimantan Utara", "Sulawesi Utara", "Gorontalo", "Sulawesi Tengah", "Sulawesi Barat", "Sulawesi Selatan", "Sulawesi Tenggara", "Maluku", "Maluku Utara", "Papua", "Papua Barat", "Papua Tengah", "Papua Pegunungan", "Papua Selatan", "Papua Barat Daya",
  ];

  // === Available Jurusan (from KuotaTable or config) ===
  const jurusanList = useMemo(() => {
    if (config?.kuota) {
      return Object.keys(config.kuota);
    }
    return ["RPL", "TKJ", "DKV", "Akuntansi"];
  }, [config]);

  // === Timeline from API ===
  const jadwal = useMemo(() => {
    if (!config?.timeline) {
      return [
        { title: "Pendaftaran Dibuka", desc: "Form online aktif 24 jam", date: "10 Sep 2025" },
        { title: "Verifikasi Berkas", desc: "Oleh panitia sekolah", date: "11–15 Sep 2025" },
        { title: "Tes/Seleksi (jika ada)", desc: "Jadwal per program keahlian", date: "17 Sep 2025" },
        { title: "Pengumuman Hasil", desc: "Cek di menu Cek Hasil", date: "20 Sep 2025" },
        { title: "Daftar Ulang", desc: "Konfirmasi dan unggah berkas ulang", date: "22–24 Sep 2025" },
      ];
    }
    const { timeline } = config;
    return [
      { title: "Pendaftaran Dibuka", desc: "Form online aktif 24 jam", date: new Date(timeline.open).toLocaleDateString("id-ID") },
      { title: "Verifikasi Berkas", desc: "Oleh panitia sekolah", date: new Date(timeline.verify).toLocaleDateString("id-ID") },
      { title: "Pengumuman Hasil", desc: "Cek di menu Cek Hasil", date: new Date(timeline.announce).toLocaleDateString("id-ID") },
      { title: "Daftar Ulang", desc: "Konfirmasi dan unggah berkas ulang", date: new Date(timeline.daftar_ulang).toLocaleDateString("id-ID") },
    ];
  }, [config]);

  // === Kuota from API ===
  const kuotaData = useMemo(() => {
  if (!config?.kuota || !stats?.byJurusan) {
    return [
      { nama: "zonasi", kuota: 0, peminat: 0 },
      { nama: "afirmasi", kuota: 0, peminat: 0 },
      { nama: "prestasi", kuota: 0, peminat: 0 },
    ];
  }

  const { kuota } = config;
  const { byJurusan } = stats;

  // Define valid jurusan based on config.kuota keys
  const validJurusan = ["zonasi", "afirmasi", "prestasi"];

  return validJurusan.map((jurusan) => ({
    nama: jurusan,
    kuota: kuota[jurusan] || 0, // Get kuota directly from config.kuota
    peminat: byJurusan[jurusan] || 0, // Get peminat from byJurusan, default to 0
  }));
}, [config, stats]);

// console.log('kuotaData', kuotaData);

  console.log('kuota', kuotaData)

  // === Form Enabled Logic ===
  const demoForceOpen = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("open") === "1";
  const [localForceOpen, setLocalForceOpen] = useState(false);
  const formEnabled = demoForceOpen || localForceOpen || isRegActive;

  const Modal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    title: string;
    message: string;
    isSuccess: boolean;
  }> = ({ isOpen, onClose, title, message, isSuccess }) => {
    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div
          className="rounded-2xl border border-white/10 p-6 max-w-md w-full"
          style={{ background: THEME.surface, color: THEME.surfaceText }}
        >
          <h3 className="text-lg font-semibold mb-2">
            {title}
          </h3>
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

  // Update handleKirim to show modal
  const handleKirim = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    // Validate inputs (unchanged)
    if (nisn.length !== 10) {
      setFormError("NISN harus 10 digit angka.");
      setModalTitle("Gagal Mendaftar");
      setModalMessage("NISN harus 10 digit angka.");
      setModalIsSuccess(false);
      setModalOpen(true);
      return;
    }
    if (!email.includes("@") || !email.includes(".")) {
      setFormError("Email tidak valid.");
      setModalTitle("Gagal Mendaftar");
      setModalMessage("Email tidak valid.");
      setModalIsSuccess(false);
      setModalOpen(true);
      return;
    }
    if (!noHp || onlyDigits(noHp).length < 10) {
      setFormError("Nomor HP tidak valid (minimal 10 digit).");
      setModalTitle("Gagal Mendaftar");
      setModalMessage("Nomor HP tidak valid (minimal 10 digit).");
      setModalIsSuccess(false);
      setModalOpen(true);
      return;
    }
    if (
      !namaLengkap ||
      !tempatLahir ||
      !tanggalLahir ||
      !alamat ||
      !namaSekolahAsal ||
      !namaOrangTua ||
      !nohpOrtu ||
      !jenjang ||
      !jurusan ||
      !password
    ) {
      setFormError("Semua kolom wajib diisi.");
      setModalTitle("Gagal Mendaftar");
      setModalMessage("Semua kolom wajib diisi.");
      setModalIsSuccess(false);
      setModalOpen(true);
      return;
    }
    if (password.length < 6) {
      setFormError("Password minimal 6 karakter.");
      setModalTitle("Gagal Mendaftar");
      setModalMessage("Password minimal 6 karakter.");
      setModalIsSuccess(false);
      setModalOpen(true);
      return;
    }
    if (berkas && !berkas.type.includes("pdf")) {
      setFormError("Berkas harus dalam format PDF.");
      setModalTitle("Gagal Mendaftar");
      setModalMessage("Berkas harus dalam format PDF.");
      setModalIsSuccess(false);
      setModalOpen(true);
      return;
    }
    if (berkas && berkas.size > 10 * 1024 * 1024) {
      setFormError("Ukuran berkas maksimal 10MB.");
      return;
    }

    // Format tanggalLahir to ISO string
    let formattedTanggalLahir = "";
    try {
      const date = new Date(tanggalLahir);
      if (isNaN(date.getTime())) throw new Error("Invalid date");
      formattedTanggalLahir = date.toISOString();
    } catch {
      setFormError("Tanggal lahir tidak valid.");
      return;
    }

    // Construct FormData
    const formData = new FormData();
    formData.append("sekolahId", "55");
    formData.append("nama", namaLengkap);
    formData.append("nisn", nisn);
    formData.append("email", email);
    formData.append("noHp", onlyDigits(noHp));
    formData.append("jenisKelamin", jenisKelamin === "Laki-laki" ? "L" : "P");
    formData.append("tempatLahir", tempatLahir);
    formData.append("tanggalLahir", formattedTanggalLahir);
    formData.append("alamat", alamat);
    formData.append("asalSekolah", namaSekolahAsal);
    formData.append("namaOrangTua", namaOrangTua);
    formData.append("nohpOrtu", onlyDigits(nohpOrtu));
    formData.append("jenjang", jenjang);
    formData.append("jurusan", jurusan);
    formData.append("password", password);
    if (berkas) {
      formData.append("berkas", berkas);
    }

    try {
      const response = await axios.post(`https://dev.kiraproject.id/v2/ppdb/pendaftar`, formData, {
        headers: {
          ...API_HEADERS,
          "Content-Type": "multipart/form-data",
        },
      });
      setFormSuccess("Pendaftaran berhasil! Nomor pendaftaran telah dikirim ke email/No HP Anda.");
      setPendaftar((n) => n + 1);
      // Reset form
      setNisn("");
      setNamaLengkap("");
      setEmail("");
      setNoHp("");
      setJenisKelamin("Laki-laki");
      setTempatLahir("");
      setTanggalLahir("");
      setAlamat("");
      setNamaSekolahAsal("");
      setNamaOrangTua("");
      setNohpOrtu("");
      setJurusan("");
      setPassword("");
      setBerkas(null);
      // Auto-clear success message after 5 seconds
      setTimeout(() => setFormSuccess(null), 5000);
    } catch (err: any) {
      setFormError(err.response?.data?.message || "Gagal mengirim pendaftaran. Silakan coba lagi.");
    }
  };

  // === Check Result ===
  const handleCek = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noPendaftaran.trim()) {
      setHasil(null);
      return;
    }
    try {
      const url = new URL(`${API_BASE}/pendaftar/check`);
      url.searchParams.set("noPendaftaran", noPendaftaran);
      const res = await fetch(url, { headers: API_HEADERS, cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch result");
      const { data } = await res.json();
      setHasil({
        nama: data.nama,
        nisn: data.nisn,
        status: data.status.toUpperCase(),
        jurusan: data.jurusan,
        keterangan: data.status === "diterima" ? `Silakan daftar ulang pada ${new Date(config?.timeline.daftar_ulang).toLocaleDateString("id-ID")}.` : "Verifikasi berkas sedang diproses.",
      });
    } catch (err) {
      setHasil({ status: "TIDAK DITEMUKAN", jurusan: "-", keterangan: "Nomor pendaftaran tidak valid." });
    }
  };

  // === Render ===
  return (
    <div style={{ background: THEME.bg, color: THEME.primaryText }} className="min-h-screen">
      {error && <div className="text-red-400 text-center py-4">{error}</div>}

      <NavbarComp />

      {/* HERO */}
      <section id="ppdb" className="relative overflow-hidden">
        <div className="absolute inset-0 opacity-30" style={{ background: `radial-gradient(600px 300px at 20% 0%, ${THEME.accent}, transparent 60%)` }} />
        <div className="max-w-6xl mx-auto px-4 py-12 md:py-16">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h1 className="text-3xl md:text-5xl font-bold leading-tight">PPDB {stats?.tahun || new Date().getFullYear()}<br /> SMKN 13 Jakarta</h1>
              <p className="text-white/80 mt-3 md:text-lg">Terbuka dan transparan. Akses pendaftaran 24/7, pemantauan status real‑time, dan bantuan langsung dari panitia.</p>
              <div className="flex items-center gap-2 mt-4">
                <Chip>Counter pendaftar: <b className="ml-1">{(stats?.total || pendaftar).toLocaleString()}</b></Chip>
                <Chip>Kuota total: {(config?.kuota ? Object.values(config.kuota as Record<string, number>).reduce((a, b) => a + b, 0) : 360).toLocaleString()}</Chip>
                <Chip>Jalur aktif: {jalur}</Chip>
                {demoForceOpen || localForceOpen ? <Chip>Mode demo: pendaftaran terbuka</Chip> : null}
              </div>
              <div className="flex gap-3 mt-6">
                {formEnabled ? (
                  <a href="#pendaftaran" className="px-4 py-2 rounded-xl border border-white/15 bg-white/10 hover:bg-white/15 font-medium">Daftar Sekarang</a>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="px-4 py-2 rounded-xl border border-white/15 bg-white/5 text-white/60" title="Pendaftaran belum dibuka">Daftar belum dibuka</span>
                    <button type="button" onClick={() => setLocalForceOpen(true)} className="px-3 py-2 rounded-xl border border-white/15 bg-white/10 hover:bg-white/15 text-sm">Buka Form (Demo)</button>
                  </div>
                )}
                <a href="#alur" className="px-4 py-2 rounded-xl border border-white/15 hover:bg-white/10 font-medium">Lihat Alur</a>
              </div>
              {!formEnabled && (
                <div className="mt-3 text-xs text-amber-200/90">Portal pendaftaran akan aktif ketika jadwal dimulai ({regMode}).{regStart ? ` Mulai ${regStart}.` : ""}</div>
              )}
            </div>
            <Card className="md:ml-auto">
              <div className="text-white font-medium">Jadwal Utama PPDB</div>
              <div className="mt-3"><Timeline items={jadwal} /></div>
              <div className="mt-4 text-xs text-white/70">Catatan: Jadwal dapat berubah sesuai kebijakan Dinas Pendidikan.</div>
            </Card>
          </div>
        </div>
      </section>

      {/* ALUR */}
      <Section id="alur" title="Alur Pendaftaran" subtitle="Ikuti langkah-langkah berikut agar proses berjalan lancar.">
        <div className="grid md:grid-cols-2 gap-4">
          <Step idx={1} title="Registrasi Akun" desc="Masukkan email/WhatsApp yang aktif." />
          <Step idx={2} title="Lengkapi Form" desc="Isi biodata & pilih program keahlian." />
          <Step idx={3} title="Unggah Berkas" desc="KK, Akta, Rapor, SKL/Surat Lulus, dsb." />
          <Step idx={4} title="Kirim & Pantau" desc="Cek status verifikasi dan pengumuman." />
        </div>
      </Section>

      {/* PERSYARATAN */}
      <Section id="persyaratan" title="Persyaratan" subtitle="Rangkum syarat umum dan khusus per jalur.">
        <div className="grid md:grid-cols-2 gap-4">
          <Card>
            <div className="text-white font-medium mb-2">Syarat Umum</div>
            <ul className="list-disc list-inside text-white/80 text-sm space-y-1">
              {config?.requirements ? (
                Object.values(config.requirements as Record<string, string[]>)
                  .flat()
                  .filter((v, i, a) => a.indexOf(v) === i)
                  .map((req, i) => <li key={i}>{req}</li>)
              ) : (
                <>
                  <li>Usia maksimal sesuai ketentuan PPDB Dinas Pendidikan.</li>
                  <li>Memiliki NIK/KK DKI Jakarta (untuk jalur zonasi).</li>
                  <li>Mengisi formulir pendaftaran online dan unggah berkas.</li>
                </>
              )}
            </ul>
          </Card>
          <Card>
            <div className="text-white font-medium mb-2">Jalur Pendaftaran</div>
            <div className="flex flex-wrap gap-2">
              {(config?.jalur || ["Zonasi", "Afirmasi", "Perpindahan Orang Tua", "Prestasi"]).map((j: string) => (
                <Badge key={j}>{j}</Badge>
              ))}
            </div>
            <p className="text-sm text-white/70 mt-2">Detail nilai minimal/ketentuan tiap jalur mengikuti juknis resmi.</p>
          </Card>
        </div>
      </Section>

      {/* KUOTA */}
      <Section id="kuota" title="Kuota & Peminat" subtitle="Pantau ketersediaan kursi di setiap program keahlian.">
        <Card>
          <KuotaTable data={kuotaData} />
          <div className="text-xs text-white/60 mt-2">Terakhir diperbarui: {new Date().toLocaleDateString()}</div>
        </Card>
      </Section>

      {/* REKAP */}
      <Section id="rekap" title="Rekap Pendaftar & Kuota" subtitle="Angka otomatis mengikuti filter jenjang.">
        <Card>
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="text-white/80 text-sm">Jenjang:</span>
            <select value={jenjang} onChange={(e) => setJenjang(e.target.value)} className="rounded-md bg-white/10 border border-white/15 px-2 py-1 text-sm">
              {(config?.jenjang ? [config.jenjang] : ["SD", "SMP", "SMA", "SMK", "MTs", "MTsN", "MA", "MI", "PKBM", "Lainnya"]).map((j) => (
                <option key={j} value={j} className="text-black">{j}</option>
              ))}
            </select>
            <span className="text-white/60 text-xs">(Data menyesuaikan jenjang)</span>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <StatPanel
              title="Data Pendaftar"
              total={stats?.total || demoByJenjang(jenjang).totalPendaftar}
              items={[
                { label: "Pendaftar Diterima", value: stats?.byStatus?.diterima || demoByJenjang(jenjang).byJalur.Afirmasi },
                { label: "Pendaftar Menunggu", value: stats?.byStatus?.pending || demoByJenjang(jenjang).byJalur.Prestasi },
              ]}
              tone="blue"
            />
            <StatPanel
              title="Kuota Peserta Didik Baru"
              total={config?.kuota ? Object.values(config.kuota as Record<string, number>).reduce((a, b) => a + b, 0) : demoByJenjang(jenjang).kuotaTotal}
              items={config?.kuota
                ? Object.entries(config.kuota as Record<string, number>).map(([jalur, value]) => ({
                    label: `Kuota Jalur ${jalur.charAt(0).toUpperCase() + jalur.slice(1)}`,
                    value,
                  }))
                : [
                    { label: "Kuota Jalur Afirmasi 15%", value: Math.round(demoByJenjang(jenjang).kuotaTotal * 0.15) },
                    { label: "Kuota Jalur Prestasi 15%", value: Math.round(demoByJenjang(jenjang).kuotaTotal * 0.15) },
                    { label: "Kuota Jalur Reguler 70%", value: Math.round(demoByJenjang(jenjang).kuotaTotal * 0.7) },
                  ]
              }
              tone="green"
            />
          </div>
        </Card>
      </Section>

      {/* DATA PENDAFTAR */}
      <Section id="data-pendaftar" title="Data Pendaftar" subtitle="Tabel daftar pendaftar – bisa di-sort, cari, dan atur jumlah baris.">
        <Card>
          <DataTable rows={demoByJenjang(jenjang).rows} />
        </Card>
      </Section>

      {/* FORM PENDAFTARAN (DEMO, UNCHANGED) */}
      {formEnabled ? (
        <Section id="pendaftaran" title="Formulir Pendaftaran Online" subtitle="Isi data calon peserta didik dengan benar.">
          <Card>
            <form onSubmit={handleKirim} className="grid md:grid-cols-2 gap-4">
              {/* Baris: Jalur, Jenjang, Jurusan */}
              <div>
                <label className="text-sm text-white/80">Jalur Pendaftaran</label>
                <select
                  value={jalur}
                  onChange={(e) => setJalur(e.target.value)}
                  className="mt-1 w-full rounded-lg bg-white/10 border border-white/15 px-3 py-2 outline-none"
                  required
                >
                  <option value="" disabled>Pilih Jalur</option>
                  {(config?.jalur || ["Reguler", "Zonasi", "Afirmasi", "Perpindahan Orang Tua", "Prestasi"]).map((j: string) => (
                    <option key={j} value={j} className="text-black">{j}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm text-white/80">Jenjang</label>
                  <select
                    value={jenjang}
                    onChange={(e) => setJenjang(e.target.value)}
                    className="mt-1 w-full rounded-lg bg-white/10 border border-white/15 px-3 py-2 outline-none"
                    required
                  >
                    <option value="" disabled>Pilih Jenjang</option>
                    <option className="text-black" value="SMP">SMP</option>
                    <option className="text-black" value="MTs">MTs</option>
                    <option className="text-black" value="MTsN">MTsN</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm text-white/80">Program Keahlian</label>
                  <select
                    value={jurusan}
                    onChange={(e) => setJurusan(e.target.value)}
                    className="mt-1 w-full rounded-lg bg-white/10 border border-white/15 px-3 py-2 outline-none"
                    required
                  >
                    <option value="" disabled>Pilih Jurusan</option>
                    {["IPA", "IPS", "Bahasa"].map((j) => (
                      <option key={j} value={j} className="text-black">{j}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* NISN, Nama Lengkap */}
              <div>
                <label className="text-sm text-white/80">NISN (10 angka) — dipakai sebagai Username</label>
                <input
                  inputMode="numeric"
                  pattern="\d{10}"
                  maxLength={10}
                  value={nisn}
                  onChange={(e) => setNisn(onlyDigits(e.target.value).slice(0, 10))}
                  required
                  className="mt-1 w-full rounded-lg bg-white/10 border border-white/15 px-3 py-2 outline-none"
                  placeholder="Masukkan 10 digit angka"
                />
              </div>
              <div>
                <label className="text-sm text-white/80">Nama Lengkap</label>
                <input
                  value={namaLengkap}
                  onChange={(e) => setNamaLengkap(e.target.value)}
                  required
                  className="mt-1 w-full rounded-lg bg-white/10 border border-white/15 px-3 py-2 outline-none"
                  placeholder="Nama sesuai ijazah"
                />
              </div>

              {/* Email, No HP */}
              <div>
                <label className="text-sm text-white/80">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="mt-1 w-full rounded-lg bg-white/10 border border-white/15 px-3 py-2 outline-none"
                  placeholder="contoh: nama@domain.com"
                />
              </div>
              <div>
                <label className="text-sm text-white/80">No Handphone</label>
                <input
                  inputMode="numeric"
                  value={noHp}
                  onChange={(e) => setNoHp(onlyDigits(e.target.value).slice(0, 14))}
                  required
                  className="mt-1 w-full rounded-lg bg-white/10 border border-white/15 px-3 py-2 outline-none"
                  placeholder="Masukkan No HP (08...)"
                />
              </div>

              {/* Jenis Kelamin, Nama Sekolah Asal */}
              <div>
                <label className="text-sm text-white/80">Jenis Kelamin</label>
                <div className="mt-2 flex items-center gap-4 text-sm">
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="radio"
                      name="jk"
                      className="accent-blue-400"
                      checked={jenisKelamin === "Laki-laki"}
                      onChange={() => setJenisKelamin("Laki-laki")}
                    />
                    Laki-laki
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="radio"
                      name="jk"
                      className="accent-blue-400"
                      checked={jenisKelamin === "Perempuan"}
                      onChange={() => setJenisKelamin("Perempuan")}
                    />
                    Perempuan
                  </label>
                </div>
              </div>
              <div>
                <label className="text-sm text-white/80">Nama MTs/SMP Asal</label>
                <input
                  value={namaSekolahAsal}
                  onChange={(e) => setNamaSekolahAsal(e.target.value)}
                  required
                  className="mt-1 w-full rounded-lg bg-white/10 border border-white/15 px-3 py-2 outline-none"
                  placeholder="contoh: MTsN 1 Jakarta"
                />
              </div>

              {/* Tempat/Tanggal Lahir */}
              <div>
                <label className="text-sm text-white/80">Tempat Lahir</label>
                <input
                  value={tempatLahir}
                  onChange={(e) => setTempatLahir(e.target.value)}
                  required
                  className="mt-1 w-full rounded-lg bg-white/10 border border-white/15 px-3 py-2 outline-none"
                  placeholder="Kota/Kabupaten"
                />
              </div>
              <div>
                <label className="text-sm text-white/80">Tanggal Lahir</label>
                <input
                  type="date"
                  value={tanggalLahir}
                  onChange={(e) => setTanggalLahir(e.target.value)}
                  required
                  className="mt-1 w-full rounded-lg bg-white/10 border border-white/15 px-3 py-2 outline-none"
                />
              </div>

              {/* Alamat */}
              <div className="md:col-span-2">
                <label className="text-sm text-white/80">Alamat Lengkap</label>
                <textarea
                  value={alamat}
                  onChange={(e) => setAlamat(e.target.value)}
                  required
                  className="mt-1 w-full rounded-lg bg-white/10 border border-white/15 px-3 py-2 outline-none"
                  placeholder="Masukkan alamat lengkap (Jalan, RT/RW, Desa/Kelurahan, Kecamatan, Kab/Kota, Provinsi, Kode Pos)"
                  rows={4}
                />
              </div>

              {/* Nama Orang Tua, No HP Orang Tua */}
              <div>
                <label className="text-sm text-white/80">Nama Orang Tua/Wali</label>
                <input
                  value={namaOrangTua}
                  onChange={(e) => setNamaOrangTua(e.target.value)}
                  required
                  className="mt-1 w-full rounded-lg bg-white/10 border border-white/15 px-3 py-2 outline-none"
                  placeholder="Nama lengkap orang tua/wali"
                />
              </div>
              <div>
                <label className="text-sm text-white/80">No Handphone Orang Tua/Wali</label>
                <input
                  inputMode="numeric"
                  value={nohpOrtu}
                  onChange={(e) => setNohpOrtu(onlyDigits(e.target.value).slice(0, 14))}
                  required
                  className="mt-1 w-full rounded-lg bg-white/10 border border-white/15 px-3 py-2 outline-none"
                  placeholder="Masukkan No HP (08...)"
                />
              </div>

              {/* Password */}
              <div>
                <label className="text-sm text-white/80">Password (Mohon Diingat)</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="mt-1 w-full rounded-lg bg-white/10 border border-white/15 px-3 py-2 outline-none"
                  placeholder="Minimal 6 karakter"
                />
              </div>

              {/* Unggah Berkas */}
              <div className="md:col-span-2">
                <label className="text-sm text-white/80">Unggah Berkas (PDF, maks 10MB)</label>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => setBerkas((e.target as HTMLInputElement).files?.[0] ?? null)}
                  className="mt-1 block w-full text-sm"
                />
                <p className="text-xs text-white/60 mt-1">Maks 10MB. Format: KK, Akta, Rapor, SKL/Surat Lulus, dll (gabungkan dalam satu PDF).</p>
              </div>

              {/* Form Feedback */}
              {formError && <div className="md:col-span-2 bg-red-300/90 text-sm text-red-900 p-3 border border-red-600 rounded-md">{formError}</div>}
              {formSuccess && <div className="md:col-span-2 bg-emerald-300/90 text-sm text-emerald-900 p-3 border border-emerald-600 rounded-md">{formSuccess}</div>}

              {/* Tombol Kirim */}
              <div className="md:col-span-2 flex items-center gap-3">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl border border-white/15 bg-white/10 hover:bg-white/15 font-medium"
                >
                  SIMPAN
                </button>
              </div>
            </form>
          </Card>
          <div className="text-xs text-white/60 mt-3">Dengan mengirim, Anda menyetujui kebijakan privasi & penggunaan data sekolah.</div>
        </Section>
      ) : (
        <Section id="pendaftaran" title="Pendaftaran Belum Dibuka" subtitle={`Portal ${regMode || "PPDB"} akan dibuka sesuai jadwal yang ditetapkan.`}>
          <Card>
            <div className="text-white/80 text-sm">
              {regStart ? (
                <>Jadwal pendaftaran: <b className="text-white">{regStart}</b> (silakan kembali pada tanggal tersebut).</>
              ) : (
                <>Jadwal pendaftaran akan diinformasikan segera.</>
              )}
            </div>
            <div className="mt-3">
              <button
                type="button"
                onClick={() => setLocalForceOpen(true)}
                className="px-3 py-2 rounded-xl border border-white/15 bg-white/10 hover:bg-white/15 text-sm"
              >
                Buka Form (Demo)
              </button>
            </div>
          </Card>
        </Section>
      )}

      {/* CEK HASIL */}
      <Section id="hasil" title="Cek Hasil PPDB" subtitle="Masukkan nomor pendaftaran untuk melihat status.">
        <Card>
          <form onSubmit={handleCek} className="flex flex-col md:flex-row gap-3 items-start md:items-end">
            <div className="flex-1 w-full">
              <label className="text-sm text-white/80">Nomor Pendaftaran</label>
              <input value={noPendaftaran} onChange={(e) => setNoPendaftaran(e.target.value)} className="mt-1 w-full rounded-lg bg-white/10 border border-white/15 px-3 py-2 outline-none" placeholder="mis. PPDB25-001234" />
            </div>
            <button type="submit" className="px-4 py-2 rounded-xl border border-white/15 bg-white/10 hover:bg-white/15 font-medium">Cek</button>
          </form>
          {hasil && (
            <Card className="mt-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className={cx("text-sm px-2.5 py-1 bg-white/10 p-1 rounded-md font-semibold")}>{hasil.nama}</div>
                <div className={cx("text-sm px-2.5 py-1 bg-white/10 p-1 rounded-md font-semibold")}>{hasil.nisn}</div>
                <div className={cx("text-sm px-2.5 py-1 rounded-md font-semibold", hasil.status === "DITERIMA" ? "bg-emerald-500/20 text-emerald-200" : "bg-yellow-500/20 text-yellow-200")}>{hasil.status}</div>
                <div className="text-white/80 text-sm">Program Keahlian: <b className="text-white">{hasil.jurusan}</b></div>
              </div>
              <div className="text-white mt-2 text-sm">{hasil.keterangan}</div>
            </Card>
          )}
        </Card>
      </Section>

      {/* BG Decoration */}
      <div className="pointer-events-none fixed inset-0 -z-10" aria-hidden={true}>
        <div className="absolute -top-24 -right-24 w-[520px] h-[520px] rounded-full blur-3xl opacity-20" style={{ background: THEME.primary }} />
        <div className="absolute -bottom-24 -left-24 w-[420px] h-[420px] rounded-full blur-3xl opacity-10" style={{ background: THEME.accent }} />
      </div>

      <FooterComp theme={{ smkn13: THEME }} />
    </div>
  );
}
const DataTable: React.FC = () => {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(20);
  const [sortKey, setSortKey] = useState<keyof any>('noUrut');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch data from API
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const response = await axios.get('https://dev.kiraproject.id/v2/ppdb/pendaftar', {
          headers: {
            'Host': getXHostHeader(),
          },
        });
        setData(response.data.data); // Set the data from the API response
        setError(null);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to fetch data');
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    const list = s
      ? data.filter((r) =>
          `${r.noPendaftaran} ${r.nama} ${r.asalSekolah}`.toLowerCase().includes(s)
        )
      : data;
    const sorted = [...list].sort((a, b) => {
      const va = a[sortKey];
      const vb = b[sortKey];
      if (va < vb) return sortDir === 'asc' ? -1 : 1;
      if (va > vb) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [data, q, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const start = (page - 1) * perPage;
  const paged = filtered.slice(start, start + perPage);

  const changeSort = (key: keyof any) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3 text-sm">
        <div className="flex items-center gap-2">
          <span>Show</span>
          <select
            value={perPage}
            onChange={(e) => {
              setPerPage(Number(e.target.value));
              setPage(1);
            }}
            className="rounded-md bg-white/10 border border-white/15 px-2 py-1"
          >
            {[10, 20, 30, 50, 100].map((n) => (
              <option key={n} value={n} className="text-black">
                {n}
              </option>
            ))}
          </select>
          <span>entries</span>
        </div>
        <div className="flex items-center gap-2">
          <span>Search:</span>
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            className="rounded-md bg-white/10 border border-white/15 px-2 py-1"
            placeholder="ketik nama / sekolah / NPSN"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-white/80 border-b border-white/10">
              {[
                { key: 'noUrut', label: 'NO' },
                { key: 'noPendaftaran', label: 'NO PENDAFTARAN' },
                { key: 'nama', label: 'NAMA' },
                { key: 'asalSekolah', label: 'ASAL SEKOLAH' },
                { key: 'status', label: 'STATUS' },
                // Removed NPSN column since it's not in the API response
              ].map((c) => (
                <th
                  key={c.key}
                  className="py-2 cursor-pointer select-none"
                  onClick={() => changeSort(c.key as keyof any)}
                >
                  <div className="inline-flex items-center gap-1">
                    {c.label}
                    {sortKey === c.key && (
                      <span className="text-xs">{sortDir === 'asc' ? '▲' : '▼'}</span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {paged.map((r: any, i: number) => (
              <tr key={r.noPendaftaran} className="hover:bg-white/5">
                <td className="py-2">{start + i + 1}</td>
                <td className="py-2">{r.noPendaftaran}</td>
                <td className="py-2 text-white">{r.nama}</td>
                <td className="py-2">{r.asalSekolah}</td>
                <td className="py-2">{r.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-sm text-white/80">
        <div>
          Showing <span className="text-white">{paged.length}</span> of
          <span className="text-white"> {filtered.length}</span> entries
        </div>
        <div className="flex items-center gap-2">
          <button
            disabled={page === 1}
            onClick={() => setPage(1)}
            className="px-2 py-1 rounded border border-white/15 disabled:opacity-40"
          >
            «
          </button>
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-2 py-1 rounded border border-white/15 disabled:opacity-40"
          >
            Prev
          </button>
          <span>Page {page} / {totalPages}</span>
          <button
            disabled={page === totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-2 py-1 rounded border border-white/15 disabled:opacity-40"
          >
            Next
          </button>
          <button
            disabled={page === totalPages}
            onClick={() => setPage(totalPages)}
            className="px-2 py-1 rounded border border-white/15 disabled:opacity-40"
          >
            »
          </button>
        </div>
      </div>
    </div>
  );
};