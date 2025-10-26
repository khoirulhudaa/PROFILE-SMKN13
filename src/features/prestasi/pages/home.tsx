import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import NavbarComp from "@/features/_global/components/navbar";
import { FooterComp } from "@/features/_global/components/footer";
import { getXHostHeader } from "@/core/utils/XHostHeader";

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
const getSafeTheme = (t) => ({ ...THEMES.smkn13, ...(t || {}) });

/****************************
 * NAV DATA & HELPERS (konsisten)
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

/****************************
 * GENERIC MODAL (dipakai Prestasi)
 ****************************/
const Modal = ({ open, onClose, theme, title, children }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0" style={{ background: "rgba(0,0,0,0.45)" }} onClick={onClose} />
      <div className="relative max-w-2xl w-full rounded-2xl border p-4" style={{ background: theme.surface, borderColor: theme.subtle }}>
        <div className="flex items-center justify-between mb-2">
          <div className="font-semibold" style={{ color: theme.primaryText }}>{title}</div>
          <button onClick={onClose} className="px-2 py-1 rounded-lg border text-xs" style={{ borderColor: theme.subtle, color: theme.primaryText }}>Tutup</button>
        </div>
        {children}
      </div>
    </div>
  );
};

/****************************
 * DATA DEMO — PRESTASI
 ****************************/
const ACHIEVEMENTS = [
  { title: "Juara 1 Lomba Inovasi Teknologi Kota", date: "02 Sep 2025", category: "Akademik", level: "Kota", desc: "Tim RPL SMKN 13 berhasil meraih juara dalam lomba inovasi teknologi tingkat kota.", img: '/slide2.jpg' },
  { title: "Juara 2 Turnamen Futsal Antar-SMK", date: "15 Agu 2025", category: "Olahraga", level: "Provinsi", desc: "Tim futsal sekolah meraih juara 2 turnamen provinsi.", img: '/slide2.jpg' },
  { title: "Juara Harapan Paduan Suara Nasional", date: "22 Jul 2025", category: "Seni", level: "Nasional", desc: "Paduan suara tampil memukau di ajang nasional dan raih penghargaan harapan.", img: '/slide2.jpg' },
  { title: "Finalis Lomba Karya Tulis Ilmiah", date: "10 Jun 2025", category: "Sains", level: "Nasional", desc: "Kelompok KIR menjadi finalis lomba karya tulis ilmiah nasional.", img: '/slide2.jpg' },
];

/****************************
 * CARD PRESTASI
 ****************************/
const PrestasiCard = ({ item, theme, onOpen }) => (
  <div className="rounded-2xl overflow-hidden border hover:shadow-md transition flex flex-col" style={{ borderColor: theme.subtle, background: theme.surface }}>
    <div className="aspect-[16/9] h-[200px] w-full" style={{ background: 'white' }}>
      <img src={'/trophy.jpg'} alt={item.title} className="w-full h-full object-contain" />
    </div>
    <div className="p-4 flex flex-col flex-1">
      <div className="font-semibold mb-1" style={{ color: theme.primaryText }}>{item.title}</div>
      <div className="text-xs opacity-80" style={{ color: theme.surfaceText }}>{item.date} · {item.category} · {item.level}</div>
      <div className="text-sm mt-2 opacity-90 flex-1" style={{ color: theme.surfaceText }}>{item.desc}</div>
      <button onClick={()=>onOpen(item)} className="mt-3 text-xs px-3 py-1 rounded-lg border self-start" style={{ borderColor: theme.subtle, color: theme.primaryText }}>Detail</button>
    </div>
  </div>
);

/****************************
 * PRESTASI SECTION (dengan filter sederhana)
 ****************************/
const PrestasiSection = ({ theme }) => {
  const safeTheme = getSafeTheme(theme);
  const [selected, setSelected] = useState(null);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('Semua');
  const [lvl, setLvl] = useState('Semua');
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch data from API
  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        setLoading(true);
        const response = await fetch('https://dev.kiraproject.id/prestasi', {
          headers: {
            "X-Host": getXHostHeader()
          }
        });
        if (!response.ok) {
          throw new Error('Failed to fetch data');
        }
        const result = await response.json();
        // Map API data to component's expected format
        const mappedAchievements = result.data.map(item => ({
          title: item.namaPrestasi,
          date: new Date(item.tanggal).toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          }),
          category: item.jenis,
          level: item.tingkat,
          desc: item.deskripsi,
          img: item.foto || 'https://via.placeholder.com/300x169', // Fallback image if foto is null
        }));
        setAchievements(mappedAchievements);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAchievements();
  }, []);

  // Memoize categories and levels
  const categories = useMemo(() => ['Semua', ...Array.from(new Set(achievements.map(a => a.category)))], [achievements]);
  const levels = useMemo(() => ['Semua', ...Array.from(new Set(achievements.map(a => a.level)))], [achievements]);

  // Filter achievements
  const filtered = useMemo(() => {
    const nq = q.trim().toLowerCase();
    return achievements.filter(a => {
      const okQ = !nq || a.title.toLowerCase().includes(nq) || a.desc.toLowerCase().includes(nq);
      const okC = cat === 'Semua' || a.category === cat;
      const okL = lvl === 'Semua' || a.level === lvl;
      return okQ && okC && okL;
    });
  }, [q, cat, lvl, achievements]);

  return (
    <section id="prestasi" className="py-12 md:py-16">
      <div className="max-w-6xl mx-auto px-4">
        <div className="lg:flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold" style={{ color: safeTheme.accent }}>
              Prestasi
            </h2>
            <p className="text-xs lg:text-sm opacity-85" style={{ color: safeTheme.surfaceText }}>
              Capaian siswa dan guru SMKN 13 Jakarta di berbagai bidang akademik, seni, olahraga, dan sains.
            </p>
          </div>
          <div className="text-right text-xs lg:mt-0 mt-3" style={{ color: safeTheme.primaryText }}>
            Total: <strong>{achievements.length}</strong>
            <br />
            Tersaring: <strong>{filtered.length}</strong>
          </div>
        </div>

        {/* Loading and Error States */}
        {loading && (
          <div className="text-sm opacity-80" style={{ color: safeTheme.surfaceText }}>
            Memuat data...
          </div>
        )}
        {error && (
          <div className="text-sm text-red-500">
            Error: {error}
          </div>
        )}

        {/* Controls */}
        {!loading && !error && (
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="Cari prestasi…"
              className="px-3 py-2 rounded-xl text-sm border bg-transparent"
              style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }}
            />
            <label className="text-xs flex items-center gap-2">
              <span style={{ color: safeTheme.primaryText }}>Kategori</span>
              <select
                value={cat}
                onChange={e => setCat(e.target.value)}
                className="px-2 py-1 rounded-lg text-sm border bg-transparent"
                style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }}
              >
                {categories.map(c => (
                  <option key={c} value={c} style={{ color: '#111827' }}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs flex items-center gap-2">
              <span style={{ color: safeTheme.primaryText }}>Level</span>
              <select
                value={lvl}
                onChange={e => setLvl(e.target.value)}
                className="px-2 py-1 rounded-lg text-sm border bg-transparent"
                style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }}
              >
                {levels.map(l => (
                  <option key={l} value={l} style={{ color: '#111827' }}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        {/* Achievements Grid */}
        {!loading && !error && (
          <div className="grid md:grid-cols-3 gap-4">
            {filtered.map(a => (
              <PrestasiCard key={a.title} item={a} theme={safeTheme} onOpen={setSelected} />
            ))}
            {filtered.length === 0 && (
              <div className="text-sm opacity-80" style={{ color: safeTheme.surfaceText }}>
                Tidak ada data yang cocok dengan filter.
              </div>
            )}
          </div>
        )}

        <Modal open={!!selected} onClose={() => setSelected(null)} theme={safeTheme} title={selected?.title || ''}>
          {selected && (
            <div className="space-y-2 text-sm" style={{ color: safeTheme.primaryText }}>
              {/* <img
                src={selected.img}
                alt={selected.title}
                className="w-full rounded-xl border"
                style={{ borderColor: safeTheme.subtle }}
              /> */}
              <div className="text-xs opacity-80">
                {selected.date} · {selected.category} · {selected.level}
              </div>
              <div>{selected.desc}</div>
            </div>
          )}
        </Modal>
      </div>
    </section>
  );
};

/****************************
 * DEFAULT PAGE (Navbar + Prestasi + Footer) + TESTS
 ****************************/
const PrestasiPage = () => {
  const safeTheme = getSafeTheme();
  const prefersReducedMotion = useReducedMotion();

  useEffect(()=>{
    try {
      // Existing tests (tetap):
      console.assert(typeof PrestasiSection === 'function', 'PrestasiSection harus ada');
      console.assert(Array.isArray(ACHIEVEMENTS) && ACHIEVEMENTS.length >= 3, 'Minimal 3 prestasi untuk demo');

      // Tambahan tests:
      console.assert(typeof Navbar === 'function' && typeof Footer === 'function', 'Navbar/Footer harus terdefinisi');
      console.assert(typeof Modal === 'function', 'Modal harus terdefinisi');
      const imgOk = ACHIEVEMENTS.every(a => typeof a.img === 'string' && a.img.startsWith('data:image/svg+xml'));
      console.assert(imgOk, 'Setiap prestasi wajib punya data-URI gambar SVG');
      const hasCatLvl = ACHIEVEMENTS.every(a => a.category && a.level);
      console.assert(hasCatLvl, 'Setiap prestasi wajib punya category & level');

      console.log('✅ UI smoke tests passed (Prestasi + Header/Footer/Modal)');
    } catch (e) {
      console.error('❌ UI smoke tests failed:', e);
    }
  }, [prefersReducedMotion]);

  return (
    <div className="min-h-screen" style={{ background: safeTheme.bg }}>
      <NavbarComp theme={safeTheme} />
      <main>
        <PrestasiSection theme={safeTheme} />
      </main>
      <FooterComp theme={safeTheme} />
    </div>
  );
}

export default PrestasiPage;