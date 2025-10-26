import { getXHostHeader } from "@/core/utils/XHostHeader";
import { FooterComp } from "@/features/_global/components/footer";
import NavbarComp from "@/features/_global/components/navbar";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

/****************************
 * THEME & SAFETY GUARDS
 ****************************/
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
const getSafeTheme = (t?: Partial<typeof THEMES.smkn13>) => ({ ...THEMES.smkn13, ...(t || {}) });

/****************************
 * NAV DATA (konsisten dengan web)
 ****************************/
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

/****************************
 * HELPERS (validation so we can test)
 ****************************/
function validateForm(f: { nama: string; kelas: string; kontak: string; alasan: string }) {
  if (!f.nama.trim()) return "Nama wajib diisi";
  if (!f.kelas.trim()) return "Kelas wajib diisi";
  if (!f.kontak.trim()) return "Kontak wajib diisi";
  return null;
}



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
              style={{ background: theme.smkn13.accent, color: "#1b1b1b" }}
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
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center font-bold" style={{ background: '#F2C94C', color: "#111827" }}>13</div>
              {/* <div className="leading-none"><div className="text-base md:text-lg font-semibold" style={{ color: safeTheme.primaryText }}>SMKN 13 Jakarta</div></div> */}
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

export default function OsisPage() {
  const safeTheme = getSafeTheme();

  // Focus refs for accessibility
  const closeBtnRef = useRef(null);

  // === FORM MINAT (state & handlers) ===
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState({ nama: "", kelas: "", kontak: "", alasan: "" });
  const [formMsg, setFormMsg] = useState("");
  const formCloseBtnRef = useRef(null);
  const openForm = () => {
    setFormOpen(true);
    setTimeout(() => formCloseBtnRef.current && formCloseBtnRef.current.focus(), 0);
  };
  const closeForm = () => {
    setFormOpen(false);
    setFormMsg("");
  };
  const onChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });
  const onSubmit = (e) => {
    e.preventDefault();
    const err = validateForm(form);
    if (err) {
      setFormMsg(err);
      return;
    }
    try {
      const existing = JSON.parse(localStorage.getItem("osis_minat") || "[]");
      existing.push({ ...form, ts: new Date().toISOString() });
      localStorage.setItem("osis_minat", JSON.stringify(existing));
      setFormMsg("Terima kasih! Form terkirim. Kami akan menghubungi kamu.");
      setForm({ nama: "", kelas: "", kontak: "", alasan: "" });
    } catch (_err) {
      setFormMsg("Maaf, terjadi masalah saat menyimpan. Coba lagi.");
    }
  };

  // === API Integration ===
  const [apiData, setApiData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      const response = await fetch('https://dev.kiraproject.id/osis/organization/current', {
        headers: {
          'X-Host': getXHostHeader(),
          'Cache-Control': 'no-cache',
        }
      });
      const result = await response.json();
      if (result.success) {
        setApiData(result.data);
      } else {
        throw new Error('API request failed');
      }
    } catch (err) {
      setError('Gagal memuat data OSIS. Silakan coba lagi nanti.');
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    fetchData();
  }, []);

  // Transform API data for struktur
  const struktur = apiData?.members?.map(member => ({
    jabatan: member.position.replace('_', ' '),
    nama: member.name,
    kelas: member.kelasText,
    motto: member.quote || 'Belum ada motto',
    foto: member.photoUrl || 'https://randomuser.me/api/portraits/lego/1.jpg' // Fallback image
  })) || [];

  const galeri = [
    { src: "/defaultProfile.png", thumb: "/example.jpg", alt: "Kegiatan LDKS" },
    { src: "/defaultProfile.png", thumb: "/example.jpg", alt: "Pentas Seni" },
    { src: "/defaultProfile.png", thumb: "/example.jpg", alt: "Lomba Olahraga" },
  ];

  // Lightbox state
  const [lbOpen, setLbOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const startX = useRef(0);
  const onOpen = (i) => {
    setIdx(i);
    setLbOpen(true);
  };
  const onClose = () => setLbOpen(false);
  const prev = () => setIdx((i) => (i - 1 + galeri.length) % galeri.length);
  const next = () => setIdx((i) => (i + 1) % galeri.length);

  // API state for tenures and members
  const [tenures, setTenures] = useState([]);
  const [membersByTenure, setMembersByTenure] = useState({});

  // Fetch tenures and members
  useEffect(() => {
    const fetchTenuresAndMembers = async () => {
      try {
        // Fetch tenures
        const tenureResponse = await fetch('https://dev.kiraproject.id/osis/tenures', {
          headers: {
            'X-Host': getXHostHeader(),
            'Cache-Control': 'no-cache',
          }
        });
        const tenureResult = await tenureResponse.json();
        if (!tenureResult.success) {
          throw new Error('Failed to fetch tenures');
        }

        const fetchedTenures = tenureResult.data;
        setTenures(fetchedTenures);

        // Fetch members for each tenure
        const membersData = {};
        for (const tenure of fetchedTenures) {
          const membersResponse = await fetch(`https://dev.kiraproject.id/osis/tenures/${tenure.id}/members`, {
            headers: {
              'X-Host': getXHostHeader(),
              'Cache-Control': 'no-cache',
            }
          });
          const membersResult = await membersResponse.json();
          if (membersResult.success) {
            membersData[tenure.id] = membersResult.data.map(member => ({
              jabatan: member.position.replace('_', ' '),
              nama: member.name,
              kelas: member.kelasText,
              motto: member.quote || 'Belum ada motto',
              foto: member.photoUrl || 'https://randomuser.me/api/portraits/lego/1.jpg'
            }));
          } else {
            membersData[tenure.id] = [];
          }
        }
        setMembersByTenure(membersData);
      } catch (err) {
        setError('Gagal memuat data kepengurusan OSIS. Silakan coba lagi nanti.');
      } finally {
        setLoading(false);
      }
    };
    fetchTenuresAndMembers();
  }, []);

 // Transform tenures into HISTORY format
  const HISTORY = tenures.map(tenure => ({
    tahun: new Date(tenure.startDate).getFullYear(),
    status: tenure.isActive ? 'Berjalan' : 'Selesai',
    periode: tenure.periodLabel,
    pengurus: membersByTenure[tenure.id] || []
  }));

  // Riwayat state
  const [selectedYear, setSelectedYear] = useState(HISTORY[0]?.tahun || new Date().getFullYear());
  const years = HISTORY.map(h => h.tahun);
  const current = HISTORY.find(h => h.tahun === selectedYear) || HISTORY[0];

  // Global key handlers + move focus to close button when lightbox opens
  useEffect(() => {
    const onKey = (e) => {
      if (lbOpen) {
        if (e.key === "Escape") onClose();
        if (e.key === "ArrowLeft") prev();
        if (e.key === "ArrowRight") next();
      }
    };
    window.addEventListener("keydown", onKey);
    if (lbOpen && closeBtnRef.current) {
      closeBtnRef.current.focus();
    }
    return () => window.removeEventListener("keydown", onKey);
  }, [lbOpen]);

  /****************************
   * SMOKE TESTS (non-blocking)
   ****************************/
  useEffect(() => {
    try {
      const keys = ["bg", "primary", "primaryText", "surface", "surfaceText", "subtle", "accent"];
      keys.forEach((k) => console.assert((THEMES.smkn13)[k], `Theme key '${k}' missing`));
      console.assert(Array.isArray(NAV) && NAV.length >= 3, "NAV minimal 3 item");
      console.assert(Array.isArray(HISTORY) && HISTORY.length >= 1, "HISTORY minimal 1 tenure");
      console.assert(HISTORY.some(h => h.status === "Berjalan"), "Harus ada periode 'Berjalan'");
      console.assert(validateForm({ nama: "A", kelas: "XI RPL", kontak: "0812", alasan: "" }) === null, "Form valid seharusnya lolos");
      console.assert(validateForm({ nama: "", kelas: "XI", kontak: "0812", alasan: "" }) !== null, "Form tanpa nama harus gagal");
      console.info("✅ UI smoke tests passed");
    } catch (e) {
      console.error("❌ UI smoke tests failed:", e);
    }
  }, [HISTORY]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: safeTheme.bg }}>
        <p style={{ color: safeTheme.primaryText }}>Memuat data OSIS...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: safeTheme.bg }}>
        <p style={{ color: safeTheme.primaryText }}>{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: safeTheme.bg }}>
      <NavbarComp theme={THEMES} />
      <a
        href="#osis"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:bg-white focus:text-black focus:px-3 focus:py-1 focus:rounded"
      >
        Lompat ke konten OSIS
      </a>

      <section id="osis" className="py-16 text-[15px] md:text-[17px] leading-relaxed">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4" style={{ color: safeTheme.accent }}>
            OSIS Sekolah
          </h2>
          <p className="text-sm md:text-base mb-10 opacity-90" style={{ color: safeTheme.surfaceText }}>
            Organisasi Siswa Intra Sekolah (OSIS) sebagai wadah pengembangan diri, kepemimpinan, dan kreativitas siswa.
          </p>

          {/* Struktur Organisasi (Tahun berjalan) */}
          <h3 className="text-2xl md:text-[26px] font-bold mb-2" style={{ color: safeTheme.primaryText }}>
            Struktur Organisasi — {HISTORY.find(h => h.status === 'Berjalan')?.periode || "Tahun Berjalan"}
          </h3>
          <p className="text-xs md:text-[13px] mb-6 opacity-85" style={{ color: safeTheme.surfaceText }}>
            Periode aktif saat ini.
          </p>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 mb-12">
            {HISTORY.find(h => h.status === 'Berjalan')?.pengurus.map((s) => (
              <motion.div
                key={s.jabatan}
                whileHover={{ scale: 1.03 }}
                className="relative rounded-2xl border p-5 shadow-md flex flex-col items-center group focus-within:ring-2 focus-within:ring-yellow-300"
                style={{ background: safeTheme.surface, borderColor: safeTheme.subtle }}
                tabIndex={0}
                aria-label={`${s.jabatan} ${s.nama}`}
              >
                <img
                  src={'/defaultProfile.png'}
                  alt={`Foto ${s.nama}`}
                  className="w-20 h-20 rounded-full object-cover border mb-3"
                  style={{ borderColor: safeTheme.subtle }}
                />
                <h4 className="text-sm font-semibold" style={{ color: safeTheme.accent }}>
                  {s.jabatan}
                </h4>
                <p className="text-base" style={{ color: safeTheme.primaryText }}>
                  {s.nama}
                </p>
                <div className="text-xs opacity-85 mt-1" style={{ color: safeTheme.surfaceText }}>
                  Kelas: {s.kelas}
                </div>
                <div className="text-xs italic opacity-75" style={{ color: safeTheme.surfaceText }}>
                  "{s.motto}"
                </div>
                <div className="absolute bottom-full mb-2 hidden group-hover:block group-focus:block bg-black/90 text-white text-xs rounded-lg px-2 py-1 whitespace-nowrap">
                  {s.kelas} · "{s.motto}"
                </div>
              </motion.div>
            ))}
          </div>

          {/* Riwayat Kepengurusan */}
          <h3 className="text-2xl md:text-[26px] font-bold mb-3" style={{ color: safeTheme.primaryText }}>
            Riwayat Kepengurusan OSIS
          </h3>
          <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
            {years.map((y) => (
              <button
                key={y}
                onClick={() => setSelectedYear(y)}
                className="px-3 py-1.5 rounded-full border text-sm focus:ring-2 focus:ring-yellow-300"
                aria-pressed={selectedYear === y}
                aria-label={`Tampilkan kepengurusan tahun ${y}`}
                style={{
                  borderColor: safeTheme.subtle,
                  background: selectedYear === y ? safeTheme.accent : "transparent",
                  color: selectedYear === y ? "#111827" : safeTheme.primaryText,
                }}
              >
                {y}
              </button>
            ))}
          </div>
          <div className="mb-10">
            <div className="text-sm mb-4 opacity-85" style={{ color: safeTheme.surfaceText }}>
              Periode {current?.periode} — <span className="italic">{current?.status}</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
              {current?.pengurus.map((p) => (
                <div
                  key={`${current.tahun}-${p.jabatan}`}
                  className="relative rounded-2xl border p-5 flex flex-col items-center group focus-within:ring-2 focus-within:ring-yellow-300"
                  role="group"
                  aria-label={`${p.jabatan} ${p.nama}`}
                  style={{ background: safeTheme.surface, borderColor: safeTheme.subtle }}
                  tabIndex={0}
                >
                  {p.foto && (
                    <img
                      src={'/defaultProfile.png'}
                      alt={`Foto ${p.nama}`}
                      className="w-16 h-16 rounded-full object-cover border mb-2"
                      style={{ borderColor: safeTheme.subtle }}
                    />
                  )}
                  <div className="text-xs font-semibold" style={{ color: safeTheme.accent }}>
                    {p.jabatan}
                  </div>
                  <div className="text-sm" style={{ color: safeTheme.primaryText }}>
                    {p.nama}
                  </div>
                  {p.kelas && (
                    <div className="text-[11px] opacity-85" style={{ color: safeTheme.surfaceText }}>
                      Kelas: {p.kelas}
                    </div>
                  )}
                  {p.motto && (
                    <div className="text-[11px] italic opacity-75" style={{ color: safeTheme.surfaceText }}>
                      "{p.motto}"
                    </div>
                  )}
                  {p.kelas && (
                    <div className="absolute bottom-full mb-2 hidden group-hover:block group-focus:block bg-black/90 text-white text-xs rounded-lg px-2 py-1 whitespace-nowrap">
                      {p.kelas} · "{p.motto}"
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Visi & Misi OSIS */}
          <h3 className="text-2xl md:text-[26px] font-bold mb-3" style={{ color: safeTheme.primaryText }}>
            Visi & Misi OSIS
          </h3>
          <div className="grid gap-4 md:grid-cols-2 text-left mb-12">
            <div className="rounded-2xl border p-5" style={{ background: safeTheme.surface, borderColor: safeTheme.subtle }}>
              <h4 className="font-semibold mb-2" style={{ color: safeTheme.accent }}>
                Visi
              </h4>
              <p className="opacity-90" style={{ color: safeTheme.primaryText }}>
                {apiData?.visionMissions[0]?.visi || '-'}
              </p>
            </div>
            <div className="rounded-2xl border p-5" style={{ background: safeTheme.surface, borderColor: safeTheme.subtle }}>
              <h4 className="font-semibold mb-2" style={{ color: safeTheme.accent }}>
                Misi
              </h4>
              <ul className="list-disc list-inside space-y-1" style={{ color: safeTheme.primaryText }}>
                {apiData?.visionMissions[0]?.misi.map((m, i) => (
                  <li key={i}>{m}</li>
                )) || (
                  <>
                    -
                  </>
                )}
              </ul>
            </div>
          </div>

          {/* Prestasi OSIS */}
          <h3 className="text-2xl md:text-[26px] font-bold mb-4" style={{ color: safeTheme.primaryText }}>
            Prestasi
          </h3>
          <div className={`w-full grid ${apiData?.achievements ? 'md:grid-cols-2' : 'md:grid-cols-1'} gap-4 mb-12 text-left`}>
            {apiData?.achievements.map((p) => (
              <motion.div
                key={p.id}
                whileHover={{ scale: 1.02 }}
                className="rounded-2xl border p-5"
                style={{ background: safeTheme.surface, borderColor: safeTheme.subtle }}
              >
                <p className="text-sm md:text-[15px] font-semibold" style={{ color: safeTheme.primaryText }}>
                  {p.judulPrestasi}
                </p>
                <p className="text-xs opacity-85" style={{ color: safeTheme.surfaceText }}>
                  {p.tahun} - {p.deskripsi}
                </p>
              </motion.div>
            )) || (
              <p className="text-sm opacity-90 mt-4 text-center w-full flex items-center justify-center" style={{ color: safeTheme.surfaceText }}>
                Belum ada prestasi yang tercatat.
              </p>
            )}
          </div>

          {/* Galeri OSIS */}
          {/* <h3 className="text-2xl md:text-[26px] font-bold mb-4" style={{ color: safeTheme.primaryText }}>
            Galeri Kegiatan
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 mb-12">
            {galeri.map((g, i) => (
              <motion.button
                key={g.alt}
                whileHover={{ scale: 1.02 }}
                onClick={() => onOpen(i)}
                className="rounded-2xl overflow-hidden border shadow-md text-left focus:ring-2 focus:ring-yellow-300"
                aria-label={`Buka foto: ${g.alt}`}
                style={{ borderColor: safeTheme.subtle }}
              >
                <img src={g.thumb} alt={g.alt} className="w-full h-48 object-cover" />
                <p className="text-xs p-2" style={{ color: safeTheme.primaryText }}>
                  {g.alt}
                </p>
              </motion.button>
            ))}
          </div> */}

          {/* CTA Partisipasi */}
          {/* <div
            className="rounded-2xl border p-6 text-left flex flex-col md:flex-row md:items-center md:justify-between gap-3"
            style={{ background: safeTheme.surface, borderColor: safeTheme.subtle }}
          >
            <div>
              <h3 className="text-lg font-semibold" style={{ color: safeTheme.primaryText }}>
                Ingin berkontribusi di OSIS?
              </h3>
              <p className="text-sm opacity-85" style={{ color: safeTheme.primaryText }}>
                Isi formulir minat bergabung. Kami akan menghubungi kamu saat rekrutmen dibuka.
              </p>
            </div>
            <button
              onClick={openForm}
              className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-sm font-medium focus:ring-2 focus:ring-yellow-300"
              aria-haspopup="dialog"
              aria-controls="form-minat"
              aria-label="Buka popup formulir minat bergabung OSIS"
              style={{ background: safeTheme.accent, color: "#111827" }}
            >
              Form Minat Bergabung
            </button>
          </div> */}

          {/* Kontak */}
          {/* <h3 className="text-2xl md:text-[26px] font-bold mt-12 mb-4" style={{ color: safeTheme.primaryText }}>
            Kontak OSIS
          </h3>
          <p className="text-sm opacity-90" style={{ color: safeTheme.surfaceText }}>
            IG: <a href="https://instagram.com/osis.smkn13" className="underline">@osis.smkn13</a> · Email: osis@smkn13.sch.id
          </p> */}
        </div>
      </section>

      {/* POPUP FORM MINAT */}
      {formOpen && (
        <div
          id="form-minat"
          className="fixed inset-0 z-[70]"
          role="dialog"
          aria-modal="true"
          aria-label="Form Minat Bergabung OSIS"
          style={{ background: "rgba(0,0,0,0.65)" }}
        >
          <div className="absolute inset-0" onClick={closeForm} aria-hidden="true" />
          <div className="relative max-w-lg mx-auto mt-20 bg-white text-black rounded-2xl shadow-2xl border p-5">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-lg font-semibold">Form Minat Bergabung OSIS</h4>
              <button
                ref={formCloseBtnRef}
                onClick={closeForm}
                aria-label="Tutup formulir"
                className="px-2 py-1 rounded-lg border text-xs"
              >
                Tutup ✕
              </button>
            </div>
            <p className="text-xs text-gray-600 mb-3">
              Data ini hanya untuk keperluan rekrutmen OSIS. Wajib isi kolom bertanda *.
            </p>
            <form onSubmit={onSubmit} className="space-y-3">
              <label className="block">
                <span className="text-sm font-medium">Nama Lengkap *</span>
                <input
                  name="nama"
                  value={form.nama}
                  onChange={onChange}
                  required
                  className="mt-1 w-full border rounded-lg px-3 py-2"
                  placeholder="Nama kamu"
                />
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-sm font-medium">Kelas *</span>
                  <input
                    name="kelas"
                    value={form.kelas}
                    onChange={onChange}
                    required
                    className="mt-1 w-full border rounded-lg px-3 py-2"
                    placeholder="Contoh: XI RPL"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-medium">Kontak (WA/Email) *</span>
                  <input
                    name="kontak"
                    value={form.kontak}
                    onChange={onChange}
                    required
                    className="mt-1 w-full border rounded-lg px-3 py-2"
                    placeholder="08xxx atau email"
                  />
                </label>
              </div>
              <label className="block">
                <span className="text-sm font-medium">Alasan Bergabung</span>
                <textarea
                  name="alasan"
                  value={form.alasan}
                  onChange={onChange}
                  rows={3}
                  className="mt-1 w-full border rounded-lg px-3 py-2"
                  placeholder="Ceritakan singkat motivasimu"
                />
              </label>
              {formMsg && (
                <div className="text-sm p-2 rounded bg-green-50 border border-green-200 text-green-700">{formMsg}</div>
              )}
              <div className="flex items-center justify-end gap-2 pt-1">
                <button type="button" onClick={closeForm} className="px-4 py-2 rounded-xl border text-sm">
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-sm font-medium"
                  style={{ background: THEMES.smkn13.accent, color: "#111827" }}
                >
                  Kirim
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* LIGHTBOX */}
      {lbOpen && (
        <div
          className="fixed inset-0 z-[60]"
          role="dialog"
          aria-modal="true"
          aria-label="Galeri OSIS"
          style={{ background: "rgba(0,0,0,0.85)" }}
        >
          <button
            ref={closeBtnRef}
            aria-label="Tutup galeri"
            onClick={onClose}
            className="absolute top-4 right-4 px-3 py-2 rounded-lg border text-sm focus:ring-2 focus:ring-yellow-300"
            style={{ borderColor: safeTheme.subtle, color: "#fff", background: "rgba(0,0,0,0.2)" }}
          >
            Tutup ✕
          </button>

          <div
            className="h-full flex items-center justify-center select-none"
            onTouchStart={(e) => {
              startX.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              const dx = e.changedTouches[0].clientX - startX.current;
              if (dx > 40) prev();
              if (dx < -40) next();
            }}
          >
            <button
              onClick={prev}
              aria-label="Foto sebelumnya"
              className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 px-3 py-2 rounded-lg border text-sm focus:ring-2 focus:ring-yellow-300"
              style={{ borderColor: safeTheme.subtle, color: "#fff" }}
            >
              ‹
            </button>
            <img
              src={galeri[idx].src}
              alt={galeri[idx].alt}
              className="max-h-[80vh] max-w-[92vw] object-contain rounded-xl border"
              style={{ borderColor: safeTheme.subtle }}
            />
            <button
              onClick={next}
              aria-label="Foto berikutnya"
              className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 px-3 py-2 rounded-lg border text-sm focus:ring-2 focus:ring-yellow-300"
              style={{ borderColor: safeTheme.subtle, color: "#fff" }}
            >
              ›
            </button>
            <div className="absolute bottom-6 left-0 right-0 text-center text-xs" aria-live="polite">
              <span style={{ color: "#fff" }}>
                {idx + 1} / {galeri.length} — {galeri[idx].alt}
              </span>
            </div>
          </div>
        </div>
      )}

      <FooterComp theme={THEMES} />
    </div>
  );
}
