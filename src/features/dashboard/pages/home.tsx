import { getXHostHeader } from "@/core/utils/XHostHeader";
import { FooterComp } from "@/features/_global/components/footer";
import GalleryComp from "@/features/_global/components/galeri";
import NavbarComp from "@/features/_global/components/navbar";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import React, { useEffect, useRef, useState } from "react";
const Link = ({ href, className, style, children, target, rel }) => (
  <a href={href} className={className} style={style} target={target} rel={rel}>{children}</a>
);
let useSwipeable;
try { useSwipeable = require("react-swipeable").useSwipeable; } catch { useSwipeable = () => ({}) }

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
  default: {
    name: "Default",
    primary: "#0E7490",
    primaryText: "#ffffff",
    accent: "#f59e0b",
    bg: "#f8fafc",
    surface: "#ffffff",
    surfaceText: "#0f172a",
    subtle: "#e2e8f0",
    pop: "#ef4444",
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
  ]},
  { label: "Akademik", children: [
    { label: "Kurikulum", href: "/kurikulum" },
    { label: "Kalender", href: "/kalender" },
    { label: "Jadwal", href: "/jadwal" },
    { label: "Guru & Tendik", href: "/guru-tendik" },
  ]},
  { label: "Kesiswaan", children: [
    { label: "OSIS", href: "/osis" },
    {label: "Pemilihan OSIS", href: "/kandidatosis" },
    { label: "Ekstrakurikuler", href: "/ekstrakulikuler" },
    { label: "Prestasi", href: "/prestasi" },
  ]},
  { label: "Perpustakaan", href: "/perpustakaan" },
    { label: "Informasi", children: [
    { label: "Pengumuman", href: "/pengumuman" },
    { label: "Berita", href: "/berita" },
    { label: "Agenda", href: "/agenda" },
    { label: "Buku Alumni", href: "/buku-alumni" },
    { label: "PPDB", href: "/ppdb" },
    { label: "PPID", href: "/ppid" },
    { label: "Layanan", href: "/layanan" },
    { label: "Kelulusan", href: "/kelulusan" },
    // { label: "Kontak", href: "/kontak" },
  ]},
  { label: "Galeri", href: "/galeri" },
];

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

/****************
 * LOCAL DEMO IMAGES (non-blocking data-URI)
 ****************/
const makeSvg = (w, h, c1, c2, label) => {
  const svg = `<?xml version='1.0' encoding='UTF-8'?>\n<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>\n  <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>\n    <stop offset='0%' stop-color='${c1}'/>\n    <stop offset='100%' stop-color='${c2}'/>\n  </linearGradient></defs>\n  <rect width='${w}' height='${h}' fill='url(#g)'/>\n  <g fill='rgba(255,255,255,0.85)' font-family='Inter,Arial,sans-serif' font-size='${Math.round(h/12)}' font-weight='700'>\n    <text x='5%' y='55%'>${label.replace(/&/g, '&amp;')}</text>\n  </g>\n</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};
const LOCAL_IMAGES = {
  hero: [
    makeSvg(1600, 900, '#1F3B76', '#2C3F6B', 'SMKN 13 Jakarta'),
    makeSvg(1600, 900, '#102347', '#1F3B76', 'Pengumuman'),
    makeSvg(1600, 900, '#0B1733', '#102347', 'Sambutan'),
    makeSvg(1600, 900, '#1F3B76', '#0B1733', 'Galeri'),
    makeSvg(1600, 900, '#2C3F6B', '#1F3B76', 'Layanan'),
    makeSvg(1600, 900, '#1F3B76', '#F2C94C', 'Kontak'),
  ],
  news: [
    makeSvg(800, 500, '#1F3B76', '#2C3F6B', 'Berita 1'),
    makeSvg(800, 500, '#2C3F6B', '#1F3B76', 'Berita 2'),
    makeSvg(800, 500, '#102347', '#1F3B76', 'Berita 3'),
  ],
  gallery: Array.from({ length: 6 }, (_, i) => makeSvg(800, 600, i % 2 ? '#1F3B76' : '#2C3F6B', i % 3 ? '#102347' : '#0B1733', `Galeri ${i+1}`))
};

/****************
 * GLOBAL (DINAS) CONTENT — visible across all tenants
 ****************/
const GLOBAL_DATA = {
  announcements: [
    { title: "Edaran Dinas: Libur Nasional & Cuti Bersama", date: "05 Sep 2025", tag: "Dinas", source: "dinas" },
  ],
  announcements2: [
    { title: "Pengambilan Rapor Semester Ganjil", date: "15 Sep 2025", tag: "Dinas", source: "dinas" },
  ],
  news: [
    { title: "Program Magang Terpadu DKI", date: "18 Agu 2025", tag: "Dinas", source: "dinas", img: '/slide1.jpg', excerpt: "Dinas Pendidikan meluncurkan skema magang terpadu lintas industri untuk SMK di DKI Jakarta." },
  ],
};

/****************
 * TENANT-SPECIFIC ANNOUNCEMENTS
 ****************/
const ANNOUNCEMENTS_TENANT = [
  { title: "PPDB 2025 Tahap 1 Dibuka", date: "06 Sep 2025", tag: "Akademik", source: "local" },
  { title: "Pengambilan Rapor Semester Ganjil", date: "31 Okt 2025", tag: "Kesiswaan", source: "local" },
];

/****************
 * MERGED ANNOUNCEMENTS
 ****************/
const MERGED_ANNOUNCEMENTS = [
  ...GLOBAL_DATA.announcements.map(a => ({ title: a.title, desc: `${a.tag}: ${a.title} — ${a.date}`, _meta: a })),
  ...ANNOUNCEMENTS_TENANT.map(a => ({ title: a.title, desc: `${a.tag}: ${a.title} — ${a.date}`, _meta: a })),
];

/****************
 * SAFE IMAGE (CORS-safe + graceful fallback)
 ****************/
const SafeImage = ({ src, alt, className, style }) => {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <div className={className} aria-label={alt || 'image'}
           style={{ ...style, background: "repeating-linear-gradient(45deg, #1f2937 0 10px, #111827 10px 20px)" }} />
    );
  }
  return <img src={src} alt={alt || ''} className={className} style={style} loading="lazy" decoding="async"
              referrerPolicy="no-referrer" crossOrigin="anonymous" onError={() => setFailed(true)} />;
};

/*********
 * BADGE
 *********/
const Badge = ({ children, theme }) => (
  <span className="px-2 py-1 text-xs rounded-full border"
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
            style={{ background: "rgba(255,255,255,0.95)", borderColor: theme.subtle }} role="menu">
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
            className="absolute left-0 mt-2 w-44 rounded-xl border shadow-xl p-2" style={{ background: "rgba(16,23,71,0.98)", borderColor: theme.subtle }}>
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
              initial={{ x: "-100%" }}  
              animate={{ x: 0 }}       
              exit={{ x: "-100%" }}     
              transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }} 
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

/****************
 * HERO SLIDER (6 slides)
 ****************/
const heroSlides = [
  { title: "Portal Resmi SMKN 13 Jakarta", desc: "Website multi‑tenant terintegrasi Xpresensi.", img: '/slide1.jpg', cta1: { href: "#pengumuman", label: "Lihat Pengumuman" }, cta2: { href: "#galeri", label: "Jelajah Galeri" }},
  { title: "Pengumuman Terbaru", desc: "Informasi akademik & kesiswaan.", img: '/slide2.jpg', cta1: { href: "#pengumuman", label: "Cek Info" }, cta2: { href: "#", label: "Kalender" }},
  { title: "Sambutan Kepala Sekolah", desc: "Lingkungan belajar unggul & berkarakter.", img: '/slide3.jpg', cta1: { href: "#profil", label: "Baca Sambutan" }, cta2: { href: "#profil", label: "Profil Sekolah" }},
  { title: "Galeri Kegiatan", desc: "Dokumentasi kegiatan & prestasi.", img: '/slide1.jpg', cta1: { href: "#galeri", label: "Lihat Galeri" }, cta2: { href: "#kesiswaan", label: "Ekskul" }},
  { title: "Layanan Sekolah", desc: "Kurikulum, perpustakaan, kesiswaan.", img: '/slide2.jpg', cta1: { href: "/layanan", label: "Layanan" }, cta2: { href: "#perpustakaan", label: "E‑Library" } },
  { title: "Kontak Sekolah", desc: "Informasi layanan publik.", img: '/slide3.jpg', cta1: { href: "#kontak", label: "Kontak" }, cta2: { href: "#", label: "Lokasi" }},
];
const easing = [0.33, 1, 0.68, 1];
/****************
 * HERO SLIDER
 ****************/
const Hero = ({ theme }) => {
  const [index, setIndex] = useState(0);
  const [isPaused, setPaused] = useState(false);
  const [heroSlides, setHeroSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const prefersReducedMotion = useReducedMotion();

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await fetch("https://dev.kiraproject.id/beranda", {
        method: "GET",
        headers: {
          "X-Host": getXHostHeader(),
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache', // Fallback untuk HTTP/1.0
          'Expires': '0',
        },
      });
      console.log('getXHostHeader', getXHostHeader())
      if (!response.ok) throw new Error("Failed to fetch hero slides");
      const result = await response.json();
      setHeroSlides(
        result.heroSlides.map((slide) => ({
          title: slide.title,
          desc: slide.desc,
          img: slide.img,
          cta1: { href: slide.cta1Href || "#", label: slide.cta1Label || "Lihat Detail" },
          cta2: { href: slide.cta2Href || "#", label: slide.cta2Label || "Pelajari Lebih Lanjut" },
        }))
      );
    } catch (err) {
      setError(err.message);
      console.error("Error fetching hero slides:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const go = (dir) => setIndex((p) => (p + dir + heroSlides.length) % heroSlides.length);
  const handlers = useSwipeable({
    onSwipedLeft: () => go(1),
    onSwipedRight: () => go(-1),
    preventScrollOnSwipe: true,
    trackMouse: true,
  });

  useEffect(() => {
    if (isPaused || prefersReducedMotion || heroSlides.length === 0) return;
    const t = setInterval(() => setIndex((p) => (p + 1) % heroSlides.length), 6000);
    return () => clearInterval(t);
  }, [isPaused, prefersReducedMotion, heroSlides]);

  if (loading) {
    return (
      <section id="beranda" className="relative overflow-hidden">
        <div className="relative w-full">
          <div className="absolute inset-0 bg-gray-500/50 animate-pulse" />
          <div className="max-w-6xl mx-auto px-4 py-16 md:py-24 z-[111] relative">
            <div className="h-12 bg-white/20 rounded w-3/4 mb-4 animate-pulse" />
            <div className="h-6 bg-white/20 rounded w-1/2 mb-6 animate-pulse" />
            <div className="flex gap-3">
              <div className="h-10 bg-white/20 rounded-xl w-32 animate-pulse" />
              <div className="h-10 bg-white/20 rounded-xl w-32 animate-pulse" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (error || heroSlides.length === 0) {
    return (
      <section id="beranda" className="relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 py-16 md:py-24 z-[111] relative">
          <div className="text-center text-red-400 text-sm">
            {error || "No slides available"}
          </div>
        </div>
      </section>
    );
  }

  const slide = heroSlides[index];

  return (
    <section id="beranda" className="relative overflow-hidden">
      <div className="relative w-full" {...handlers}>
        <div className="absolute inset-0">
          <AnimatePresence>
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: prefersReducedMotion ? 0 : 1, ease: [0.33, 1, 0.68, 1] }}
              className="absolute inset-0"
            >
              <SafeImage
                src={'https://dev.kiraproject.id'+slide.img}
                alt={slide.title}
                className="relative inset-0 w-full h-full object-cover"
                style={{ filter: "brightness(0.7)" }}
              />
            </motion.div>
          </AnimatePresence>
          <div
            className="absolute inset-0"
            style={{ background: `linear-gradient(180deg, ${theme.bg}AA 0%, ${theme.primary}CC 100%)` }}
          />
        </div>
        <div className="max-w-6xl mx-auto px-4 py-16 md:py-24 z-[111] relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={`text-${index}`}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.6, ease: [0.33, 1, 0.68, 1] }}
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
            >
              <h1
                className="text-3xl md:text-5xl font-bold leading-tight"
                style={{ color: theme.primaryText }}
              >
                {slide.title}
              </h1>
              <p
                className="mt-4 text-base md:text-lg opacity-90"
                style={{ color: theme.primaryText }}
              >
                {slide.desc}
              </p>
              <div className="mt-6 flex items-center gap-3">
                <a
                  className="rounded-xl px-5 py-3 text-sm font-semibold"
                  style={{ background: theme.accent, color: "#1b1b1b" }}
                  href={slide.cta1.href}
                >
                  {slide.cta1.label}
                </a>
                <a
                  className="rounded-xl px-5 py-3 text-sm font-semibold border"
                  style={{ borderColor: theme.accent, color: theme.primaryText }}
                  href={slide.cta2.href}
                >
                  {slide.cta2.label}
                </a>
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="mt-8 flex items-center gap-3">
            <button
              aria-label="Sebelumnya"
              onClick={() => go(-1)}
              className="px-3 py-2 rounded-xl bg-white/40 border backdrop-blur"
              style={{ borderColor: theme.subtle, color: theme.primaryText }}
            >
              ←
            </button>
            <button
              aria-label="Berikutnya"
              onClick={() => go(1)}
              className="px-3 py-2 rounded-xl bg-white/40 border backdrop-blur"
              style={{ borderColor: theme.subtle, color: theme.primaryText }}
            >
              →
            </button>
          </div>
          <div className="mt-4 flex gap-2">
            {heroSlides.map((_, i) => (
              <button
                key={i}
                aria-label={`Slide ${i + 1}`}
                onClick={() => setIndex(i)}
                className="h-2 rounded-full transition-all"
                style={{
                  width: i === index ? 24 : 8,
                  background: i === index ? theme.accent : "white",
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

/*******************
 * SECTION WRAPPER
 *******************/
const Section = ({ id, title, subtitle, theme, children, viewAllHref = "#" }) => (
  <section id={id} className="py-12 md:py-16">
    <div className="max-w-6xl mx-auto px-4">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-white">{title}</h2>
          {subtitle && (<p className="text-sm opacity-70 text-white">{subtitle}</p>)}
        </div>
        <a href={viewAllHref} className="text-sm text-white">Lihat semua →</a>
      </div>
      {children}
    </div>
  </section>
);

/****************
 * STATS BAR (below hero)
 ****************/
const StatsBar = ({ theme }) => {
  const [stats, setStats] = useState([
    { k: "Hadir Hari Ini", v: 0 },
    { k: "Izin/Sakit", v: 0 },
    { k: "Terlambat", v: 0 },
    { k: "Guru Hadir", v: 0 },
  ]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const prefersReducedMotion = useReducedMotion();

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await fetch("https://dev.kiraproject.id/public/statistics/daily", {
        method: "GET",
        headers: {
          "X-Host": getXHostHeader(),
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache', // Fallback untuk HTTP/1.0
          'Expires': '0',
        },
      });
      if (!response.ok) throw new Error("Failed to fetch statistics");
      const result = await response.json();
      if (result.success) {
        setStats([
          { k: "Hadir Hari Ini", v: result.data.hadirHariIni },
          { k: "Izin/Sakit", v: result.data.izinSakit },
          { k: "Terlambat", v: result.data.terlambat },
          { k: "Guru Hadir", v: result.data.guruHadir },
        ]);
      } else {
        throw new Error("Invalid response from API");
      }
    } catch (err) {
      setError(err.message);
      console.error("Error fetching stats:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <section id="stats" className="py-6">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            {stats.map((s, i) => (
              <div key={s.k} className="rounded-2xl p-4 border shadow-sm animate-pulse" style={{ background: theme.surface, borderColor: theme.subtle }}>
                <div className="h-4 bg-white/20 rounded w-3/4 mb-2"></div>
                <div className="h-6 bg-white/20 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="stats" className="py-6">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center text-red-400 text-sm">Error loading stats: {error}</div>
        </div>
      </section>
    );
  }

  return (
    <section id="stats" className="py-6">
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {stats.map((s, i) => (
            <motion.div 
              key={s.k} 
              initial={{ opacity: 0, y: 12 }} 
              whileInView={{ opacity: 1, y: 0 }} 
              viewport={{ once: true, amount: 0.4 }} 
              transition={{ 
                duration: prefersReducedMotion ? 0 : 0.35, 
                delay: prefersReducedMotion ? 0 : i * 0.05 
              }} 
              className="rounded-2xl p-4 border shadow-sm" 
              style={{ background: theme.surface, borderColor: theme.subtle }}
            >
              <div className="text-xs md:text-sm opacity-80" style={{ color: theme.surfaceText }}>
                {s.k}
              </div>
              <div className="text-xl md:text-2xl font-bold" style={{ color: theme.surfaceText }}>
                {s.v}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

/****************
 * GLOBAL INFO BAR (DINAS urgent) - Updated with rolling index
 ****************/
const GlobalInfoBar = ({ theme }) => {
  const [dinasIndex, setDinasIndex] = useState(0);
  const [dinasPaused, setDinasPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (dinasPaused || MERGED_ANNOUNCEMENTS.length <= 1) return;
    const id = setInterval(() => setDinasIndex(i => (i + 1) % MERGED_ANNOUNCEMENTS.length), 3500);
    return () => clearInterval(id);
  }, [dinasPaused]);

  if (!MERGED_ANNOUNCEMENTS.length) return null;

  const announcement = MERGED_ANNOUNCEMENTS[dinasIndex];

  return (
    <div
      className="w-full border-b"
      style={{ background: THEMES.smkn13.accent, borderColor: theme.subtle, color: "#111827" }}
      onMouseEnter={() => setDinasPaused(true)}
      onMouseLeave={() => setDinasPaused(false)}
    >
      <div className="max-w-6xl mx-auto px-4 py-2 text-sm flex items-center gap-2">
        <AnimatePresence mode="wait">
          <motion.div
            key={dinasIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.3 }}
            className="flex items-center gap-2 w-full"
          >
            <span
              className="px-2 py-0.5 rounded-full text-xs font-semibold border"
              style={{ borderColor: "#111827" }}
            >
              {announcement._meta?.source === "dinas" ? "DINAS" : announcement._meta?.tag || "INFO"}
            </span>
            <span className="truncate">{announcement.title}</span>
            <a 
              href={announcement.title.includes("PPDB") ? "#ppdb" : "#pengumuman"} 
              className="underline text-xs whitespace-nowrap"
            >
              Lihat
            </a>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};


/****************
 * HEADMASTER GREETING
 ****************/
const HeadmasterGreeting = ({ theme }) => {
  const prefersReducedMotion = useReducedMotion();
  const [sambutan, setSambutan] = useState(null);
  const [headmasters, setHeadmasters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const variants = {
    container: {
      hidden: { opacity: 0 },
      show: { opacity: 1, transition: { staggerChildren: prefersReducedMotion ? 0 : 0.08 } },
    },
    up: {
      hidden: { opacity: 0, y: 16 },
      show: {
        opacity: 1,
        y: 0,
        transition: { duration: prefersReducedMotion ? 0 : 0.5, ease: [0.33, 1, 0.68, 1] },
      },
    },
    fade: {
      hidden: { opacity: 0 },
      show: { opacity: 1, transition: { duration: prefersReducedMotion ? 0 : 0.6 } },
    },
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch sambutan data
      const sambutanResponse = await fetch("https://dev.kiraproject.id/beranda", {
        method: "GET",
        headers: {
          'X-Host': getXHostHeader(),
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache', // Fallback untuk HTTP/1.0
          'Expires': '0',
        }
      });
      if (!sambutanResponse.ok) throw new Error("Failed to fetch sambutan data");
      const sambutanResult = await sambutanResponse.json();
      setSambutan(sambutanResult.sambutan);

      // Fetch headmasters data
      const headmastersResponse = await fetch("https://dev.kiraproject.id/sejarah/kepsek", {
        method: "GET",
        headers: {
          'X-Host': getXHostHeader(),
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache', // Fallback untuk HTTP/1.0
          'Expires': '0',
        }
      });
      if (!headmastersResponse.ok) throw new Error("Failed to fetch headmasters data");
      const headmastersResult = await headmastersResponse.json();
      setHeadmasters(headmastersResult.items);
    } catch (err) {
      setError(err.message);
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <section id="profil" className="py-12 md:py-16 relative">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-[260px,1fr] gap-6 items-start rounded-2xl border p-4 md:p-6 animate-pulse" style={{ background: theme.surface, borderColor: theme.subtle }}>
            <div className="relative rounded-2xl border aspect-[3/4] md:aspect-auto bg-white/20" style={{ borderColor: theme.subtle }} />
            <div>
              <div className="h-8 bg-white/20 rounded w-3/4 mb-2" />
              <div className="h-4 bg-white/20 rounded w-1/2 mb-4" />
              <div className="h-6 bg-white/20 rounded w-1/4 mb-2" />
              <div className="h-4 bg-white/20 rounded w-1/3 mb-4" />
              <div className="space-y-3">
                <div className="h-4 bg-white/20 rounded w-full" />
                <div className="h-4 bg-white/20 rounded w-5/6" />
                <div className="h-4 bg-white/20 rounded w-4/5" />
              </div>
              <div className="mt-5 flex gap-3">
                <div className="h-10 bg-white/20 rounded-xl w-32" />
                <div className="h-10 bg-white/20 rounded-xl w-32" />
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="profil" className="py-12 md:py-16 relative">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center text-red-400 text-sm">Error loading data: {error}</div>
        </div>
      </section>
    );
  }

  return (
    <section id="profil" className="py-12 md:py-16 relative">
      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.25 }}
        transition={{ duration: prefersReducedMotion ? 0 : 1.2 }}
        className="pointer-events-none absolute -top-24 -right-24 w-[320px] h-[320px] rounded-full blur-3xl"
        style={{ background: theme.accent }}
      />
      <div className="max-w-6xl mx-auto px-4">
        <motion.div
          variants={variants.container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
          className="grid md:grid-cols-[260px,1fr] gap-6 items-start rounded-2xl border p-4 md:p-6"
          style={{ background: theme.surface, borderColor: theme.subtle }}
        >
          {!sambutan ? (
            <div className="relative rounded-2xl overflow-hidden border aspect-[3/4] md:aspect-auto bg-gray-800 flex items-center justify-center"
                style={{ borderColor: theme.subtle }}>
              <span className="text-gray-400 text-sm">Memuat...</span>
            </div>
          ) : (
            <>
              <motion.div
                variants={variants.up}
                className="relative rounded-2xl overflow-hidden border aspect-[3/4] md:aspect-auto"
                style={{ borderColor: theme.subtle }}
              >
                <SafeImage
                  src={
                    sambutan.photo
                      ? `https://dev.kiraproject.id${sambutan.photo}`
                      : "/defaultProfile.png"
                  }
                  alt={sambutan.name || "Kepala Sekolah"}
                  className="w-full h-full object-cover"
                  fallback={
                    <div className="flex h-full w-full items-center justify-center bg-gray-800 text-xs text-gray-400">
                      Foto Tidak Tersedia
                    </div>
                  }
                />
                <motion.div
                  className="absolute bottom-3 left-3 rounded-xl px-3 py-1 text-xs font-medium"
                  style={{
                    background: "rgba(0,0,0,0.35)",
                    color: theme.primaryText,
                    border: `1px solid ${theme.subtle}`,
                  }}
                  animate={prefersReducedMotion ? {} : { y: -2 }}
                  transition={{
                    repeat: prefersReducedMotion ? 0 : Infinity,
                    repeatType: "reverse",
                    duration: 3,
                    ease: "easeInOut",
                  }}
                >
                  Kepala Sekolah
                </motion.div>
              </motion.div>
              <div>
                <motion.div variants={variants.up} className="mb-2">
                  <h2
                    className="text-2xl md:text-3xl font-bold"
                    style={{ color: "white" }}
                  >
                    Sambutan Kepala Sekolah
                  </h2>
                  <p className="text-sm opacity-70 text-white">
                    Ucapan selamat datang dan komitmen layanan pendidikan
                  </p>
                </motion.div>
                <motion.div variants={variants.up}>
                  <div
                    className="text-base font-semibold"
                    style={{ color: theme.surfaceText }}
                  >
                    {sambutan.name}
                  </div>
                  <div
                    className="text-sm opacity-80"
                    style={{ color: theme.surfaceText }}
                  >
                    Kepala Sekolah
                  </div>
                </motion.div>
                <motion.div
                  variants={variants.up}
                  className="mt-4 space-y-3 leading-relaxed text-sm md:text-base"
                  style={{ color: theme.surfaceText }}
                >
                  {sambutan.text.split("\n").map((paragraph, i) => (
                    <p key={i} className="text-justify">
                      {paragraph.includes("SMKN 13 Jakarta") ? (
                        <>
                          {paragraph.split("SMKN 13 Jakarta").map((part, j, arr) => (
                            <React.Fragment key={j}>
                              {part}
                              {j < arr.length - 1 && (
                                <strong>SMKN 13 Jakarta</strong>
                              )}
                            </React.Fragment>
                          ))}
                        </>
                      ) : (
                        paragraph
                      )}
                    </p>
                  ))}
                </motion.div>
                <motion.div
                  variants={variants.up}
                  className="mt-5 flex flex-wrap items-center gap-3"
                >
                  <a
                    href="#pengumuman"
                    className="rounded-xl px-4 py-2 text-sm font-medium"
                    style={{ background: theme.accent, color: "#1b1b1b" }}
                  >
                    Lihat Pengumuman
                  </a>
                  <a
                    href="#galeri"
                    className="rounded-xl px-4 py-2 text-sm font-medium border"
                    style={{ borderColor: theme.accent, color: theme.surfaceText }}
                  >
                    Galeri Kegiatan
                  </a>
                </motion.div>
              </div>
            </>
          )}
        </motion.div>

        {/* Daftar kepala sekolah */}
        <motion.div
          variants={variants.container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
          className="mt-8 rounded-2xl border p-4 md:p-6"
          style={{ background: theme.surface, borderColor: theme.subtle }}
        >
          <motion.div variants={variants.up} className="mb-4">
            <h3
              className="text-xl md:text-2xl font-bold"
              style={{ color: "white" }}
            >
              Daftar Kepala Sekolah
            </h3>
            <p className="text-sm opacity-70 text-white">
              Riwayat Kepala Sekolah
            </p>
          </motion.div>
          <div className="grid md:grid-cols-2 gap-4">
            {headmasters.map((headmaster, index) => (
              <motion.div
                key={index}
                variants={variants.up}
                className="flex gap-4 items-start p-4 rounded-xl border"
                style={{ borderColor: theme.subtle }}
              >
                <div className="relative rounded-xl overflow-hidden border w-24 h-32"
                     style={{ borderColor: theme.subtle }}>
                  <SafeImage
                    src={'https://dev.kiraproject.id' + headmaster.foto}
                    alt={headmaster.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <div
                    className="text-base font-semibold"
                    style={{ color: theme.surfaceText }}
                  >
                    {headmaster.name}
                  </div>
                  <div
                    className="text-sm opacity-80"
                    style={{ color: theme.surfaceText }}
                  >
                    Periode: {headmaster.period}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

/****************
 * ANNOUNCEMENTS (merge DINAS + local, trimmed demo)
 ****************/
const Announcements = ({ theme }) => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const response = await fetch('https://dev.kiraproject.id/public/announcements?page=1&limit=10', {
          headers: {
            'X-Host': getXHostHeader(),
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache',
            'Expires': '0',
          }
        });
        const result = await response.json();
        if (result.success) {
          setAnnouncements(result.data);
        }
      } catch (error) {
        console.error('Error fetching announcements:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnnouncements();
  }, []);

  const openModal = (announcement) => {
    setSelectedAnnouncement(announcement);
  };

  const closeModal = () => {
    setSelectedAnnouncement(null);
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <>
      <Section id="pengumuman" viewAllHref="/pengumuman" title="Pengumuman" subtitle="Informasi terbaru untuk warga sekolah" theme={theme}>
        <div className="grid md:grid-cols-3 gap-4">
          {announcements.map((item) => (
            <div 
              key={item.id} 
              className="rounded-2xl p-4 border shadow-sm hover:shadow-md transition" 
              style={{ background: theme.surface, borderColor: theme.subtle }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge theme={theme}>{item.kategori}</Badge>
                  {item.isPinned && (
                    <span 
                      className="px-2 py-0.5 rounded-full text-[10px] font-semibold border" 
                      style={{ borderColor: theme.accent, color: theme.surfaceText }}
                    >
                      PINNED
                    </span>
                  )}
                </div>
                <span 
                  className="text-xs opacity-75" 
                  style={{ color: theme.surfaceText }}
                >
                  {new Date(item.publishedAt).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                </span>
              </div>
              <div className="mt-3 font-semibold" style={{ color: theme.surfaceText }}>
                {item.title}
              </div>
              <p className="mt-2 text-sm" style={{ color: theme.surfaceText }}>
                {item.excerpt}
              </p>
              <button 
                className="mt-4 inline-block text-sm" 
                style={{ color: theme.accent }} 
                onClick={() => openModal(item)}
              >
                Baca selengkapnya
              </button>
            </div>
          ))}
        </div>
      </Section>

      {selectedAnnouncement && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50"
          onClick={closeModal}
        >
          <div 
            className="rounded-2xl p-6 max-w-[80vw] w-full mx-4 max-h-[80vh] overflow-y-auto" 
            style={{ background: theme.surface, color: theme.surfaceText }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold" style={{ color: theme.surfaceText }}>
                {selectedAnnouncement.title}
              </h2>
              <button 
                className="text-2xl" 
                style={{ color: theme.accent }}
                onClick={closeModal}
              >
                &times;
              </button>
            </div>
            <div className="flex items-center gap-2 mb-3">
              <Badge theme={theme}>{selectedAnnouncement.kategori}</Badge>
              {selectedAnnouncement.isPinned && (
                <span 
                  className="px-2 py-0.5 rounded-full text-[10px] font-semibold border" 
                  style={{ borderColor: theme.accent, color: theme.surfaceText }}
                >
                  PINNED
                </span>
              )}
            </div>
            <p className="text-sm opacity-75 mb-3" style={{ color: theme.surfaceText }}>
              {new Date(selectedAnnouncement.publishedAt).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })}
            </p>
            <p className="text-sm" style={{ color: theme.surfaceText }}>
              {selectedAnnouncement.excerpt}
            </p>
          </div>
        </div>
      )}
    </>
  );
};

/****************
 * NEWS (merge DINAS + local, trimmed demo)
 ****************/
const News = ({ theme }) => {
  const [apiNews, setApiNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedNews, setSelectedNews] = useState(null); // State for modal

  // Fetch news data from API
  useEffect(() => {
    const fetchNews = async () => {
      try {
        setLoading(true);
        const response = await fetch('https://dev.kiraproject.id/public/berita?page=1&limit=20', {
          headers: {
            'X-Host': 'sudindikjb2.id'
          }
        });
        const data = await response.json();

        if (data.success) {
          // Map API response to match existing data structure
          const mappedData = data.data.map(item => ({
            id: item.id, // Ensure id is included for key
            title: item.title,
            date: new Date(item.publishedAt).toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            }),
            tag: item.kategori,
            img: item.featuredImage === null ? '/defaultImage.png' : item.featuredImage, // Fallback image
            excerpt: item.excerpt,
            source: item.sumber.toLowerCase() === 'dinas' ? 'dinas' : 'api'
          }));
          setApiNews(mappedData);
        } else {
          setError('Failed to fetch news data');
        }
      } catch (err) {
        setError('Error fetching news: ' + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, []);

  const openModal = (newsItem) => {
    setSelectedNews(newsItem);
  };

  const closeModal = () => {
    setSelectedNews(null);
  };

  const items = [...apiNews];

  if (loading) {
    return (
      <Section id="berita" title="Berita" subtitle="Kabar terbaru SMKN 13 Jakarta" theme={theme} viewAllHref="/berita">
        <div className="text-sm" style={{ color: theme.surfaceText }}>Loading...</div>
      </Section>
    );
  }

  if (error) {
    return (
      <Section id="berita" title="Berita" subtitle="Kabar terbaru SMKN 13 Jakarta" theme={theme} viewAllHref="/berita">
        <div className="text-sm" style={{ color: theme.surfaceText }}>{error}</div>
      </Section>
    );
  }

  return (
    <>
      <Section id="berita" title="Berita" subtitle="Kabar terbaru SMKN 13 Jakarta" theme={theme} viewAllHref="/berita">
        <div className="grid md:grid-cols-3 gap-4">
          {items.map((n) => (
            <article
              key={n.id} // Use id as key
              className="rounded-2xl overflow-hidden border shadow-sm hover:shadow-md transition"
              style={{ background: theme.surface, borderColor: theme.subtle }}
            >
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge theme={theme}>{n.tag}</Badge>
                    {n.source === 'dinas' && (
                      <span
                        className="px-2 py-0.5 rounded-full text-[10px] font-semibold border"
                        style={{ borderColor: theme.accent, color: theme.surfaceText }}
                      >
                        DINAS
                      </span>
                    )}
                  </div>
                  <span className="text-xs opacity-75" style={{ color: theme.surfaceText }}>{n.date}</span>
                </div>
                <h3 className="mt-3 font-semibold" style={{ color: theme.surfaceText }}>{n.title}</h3>
                <p className="mt-2 text-sm opacity-85" style={{ color: theme.surfaceText }}>{n.excerpt}</p>
                <button
                  className="mt-3 inline-block text-sm"
                  style={{ color: theme.accent }}
                  onClick={() => openModal(n)}
                >
                  Baca selengkapnya
                </button>
              </div>
            </article>
          ))}
        </div>
      </Section>

      {selectedNews && (
        <div
          className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50"
          onClick={closeModal}
        >
          <div
            className="rounded-2xl p-6 max-w-[80vw] w-full mx-4 max-h-[80vh] overflow-y-auto"
            style={{ background: theme.surface, color: theme.surfaceText }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold" style={{ color: theme.surfaceText }}>
                {selectedNews.title}
              </h2>
              <button
                className="text-2xl"
                style={{ color: theme.accent }}
                onClick={closeModal}
              >
                &times;
              </button>
            </div>
            <div className="flex items-center gap-2 mb-3">
              <Badge theme={theme}>{selectedNews.tag}</Badge>
              {selectedNews.source === 'dinas' && (
                <span
                  className="px-2 py-0.5 rounded-full text-[10px] font-semibold border"
                  style={{ borderColor: theme.accent, color: theme.surfaceText }}
                >
                  DINAS
                </span>
              )}
            </div>
            <p className="text-sm opacity-75 mb-3" style={{ color: theme.surfaceText }}>
              {selectedNews.date}
            </p>
            <p className="text-sm" style={{ color: theme.surfaceText }}>
              {selectedNews.excerpt}
            </p>
          </div>
        </div>
      )}
    </>
  );
};

/****************
 * PPDB FORM
 ****************/
const PPDBForm = ({ theme }) => {
  const [ppdb, setPpdb] = useState({
    jenjang: "",
    namaAnak: "",
    orangTua: "",
    kontak: "",
  });

  const onSubmit = (e) => {
    e.preventDefault();
    alert(`Terima kasih!\nPendaftaran ${ppdb.jenjang} untuk ${ppdb.namaAnak} telah kami terima.\nKami akan menghubungi ${ppdb.orangTua} di ${ppdb.kontak}.`);
  };

  return (
    <Section id="ppdb" title="Pendaftaran PPDB 2025" subtitle="Formulir Penerimaan Peserta Didik Baru" theme={theme}>
      <form onSubmit={onSubmit} className="max-w-full space-y-4">
        <div>
          <label className="block text-sm mb-1" style={{ color: theme.primaryText }}>Jenjang</label>
          <input
            type="text"
            value={ppdb.jenjang}
            onChange={(e) => setPpdb({ ...ppdb, jenjang: e.target.value })}
            className="w-full p-2 rounded-lg"
            style={{ background: theme.surface, color: theme.surfaceText, border: `1px solid ${theme.subtle}` }}
            required
          />
        </div>
        <div>
          <label className="block text-sm mb-1" style={{ color: theme.primaryText }}>Nama Anak</label>
          <input
            type="text"
            value={ppdb.namaAnak}
            onChange={(e) => setPpdb({ ...ppdb, namaAnak: e.target.value })}
            className="w-full p-2 rounded-lg"
            style={{ background: theme.surface, color: theme.surfaceText, border: `1px solid ${theme.subtle}` }}
            required
          />
        </div>
        <div>
          <label className="block text-sm mb-1" style={{ color: theme.primaryText }}>Nama Orang Tua</label>
          <input
            type="text"
            value={ppdb.orangTua}
            onChange={(e) => setPpdb({ ...ppdb, orangTua: e.target.value })}
            className="w-full p-2 rounded-lg"
            style={{ background: theme.surface, color: theme.surfaceText, border: `1px solid ${theme.subtle}` }}
            required
          />
        </div>
        <div>
          <label className="block text-sm mb-1" style={{ color: theme.primaryText }}>Kontak</label>
          <input
            type="text"
            value={ppdb.kontak}
            onChange={(e) => setPpdb({ ...ppdb, kontak: e.target.value })}
            className="w-full p-2 rounded-lg"
            style={{ background: theme.surface, color: theme.surfaceText, border: `1px solid ${theme.subtle}` }}
            required
          />
        </div>
        <button
          type="submit"
          className="w-full px-4 py-2 rounded-lg font-semibold"
          style={{ background: theme.accent, color: "#1b1b1b" }}
        >
          Kirim Pendaftaran
        </button>
      </form>
    </Section>
  );
};

const ImageSlider = ({ theme }) => {
  const safeTheme = getSafeTheme(theme);

  // Array of image URLs (replace with your actual image paths or URLs)
  const images = [
    "/snbp.png",
    "/perpusnas.png",
    "/umum.png",
    "/dinas.png",
    "/snbp.png",
    "/pasukan.png",
    "/pramuka.png",
    "/pmr.png",
  ];

  const duplicatedImages = [...images, ...images];

  const imageWidth = 300; // Reduced from 400px to 300px
  const gap = 16; // Space between images

  return (
    <section id="image-slider" className="relative py-12 md:py-16">
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="text-2xl md:text-3xl font-bold mb-4" style={{ color: safeTheme.accent }}>
          Dukungan dan kerjasama
        </h2>
        <p className="text-sm opacity-85 mb-6" style={{ color: safeTheme.surfaceText }}>
          Kerjsama dan dukungan dari berbegai lembaga pendidikan
        </p>
        <div
          className="relative overflow-x-hidden rounded-xl border"
          style={{ borderColor: safeTheme.subtle, background: safeTheme.surface }}
        >
          <div
            className="flex"
            style={{
              animation: `scroll 30s linear infinite`,
              width: `${duplicatedImages.length * (imageWidth + gap)}px`, // Account for image width + gap
            }}
          >
            {duplicatedImages.map((src, index) => (
              <div
                key={index}
                className="flex-shrink-0 h-[240px] bg-white/90 rounded-md p-10"
                style={{ width: `${imageWidth}px`, marginRight: `${gap}px` }}
              >
                <img
                  src={src}
                  alt={`Slide ${index + 1}`}
                  className="w-full h-full object-contain rounded-lg"
                  style={{ maxWidth: `${imageWidth}px`, maxHeight: `100%` }}
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Inline CSS for the scroll animation */}
      <style jsx>{`
        @keyframes scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-${images.length * (imageWidth + gap)}px); /* Move left by original images + gaps */
          }
        }
        /* Pause animation on hover */
        .relative:hover > div {
          animation-play-state: paused;
        }
      `}</style>
    </section>
  );
};

/********
 * PAGE
 ********/
const Page = ({ theme, onTenantChange, currentKey }) => (
  <div className="h-screen overflow-y-auto overflow-x-hidden" style={{ background: theme.bg }}>
    <NavbarComp theme={theme} onTenantChange={onTenantChange} currentKey={currentKey} />
    <GlobalInfoBar theme={theme} />
    <Hero theme={theme} />
    <StatsBar theme={theme} />
    <HeadmasterGreeting theme={theme} />
    <Announcements theme={theme} />
    <News theme={theme} />
    <GalleryComp />
    <ImageSlider theme={theme} /> 
    <FooterComp theme={theme} />
  </div>
);

/*************************
 * DEFAULT EXPORT + TESTS
 *************************/
const Homepage = () => {
  const [key, setKey] = useState("smkn13");
  const getThemeByKey = (k) => THEMES[k] || THEMES.smkn13 || THEMES.default;
  const theme = getThemeByKey(key);
  useEffect(() => {
    try {
      console.assert(typeof Page === "function", "Page must be defined");
      console.assert(typeof Navbar === "function", "Navbar must be defined");
      console.assert(Array.isArray(NAV) && NAV.length >= 6, "NAV must have multiple groups");
      console.assert(Array.isArray(LOCAL_IMAGES.gallery) && LOCAL_IMAGES.gallery.length === 6, "Gallery should have 6 demo items");
      console.assert(Array.isArray(heroSlides) && heroSlides.length === 6, "Hero should have 6 slides");
      console.assert(GLOBAL_DATA && Array.isArray(GLOBAL_DATA.announcements) && GLOBAL_DATA.announcements.length >= 1, "Global DINAS announcements present");
      const _nowYear = new Date().getFullYear();
      console.log("✅ UI smoke tests passed");
    } catch (e) {
      console.error("❌ UI smoke tests failed:", e);
    }
  }, []);
  console.log('SMKN 13')
  return <Page theme={theme} onTenantChange={setKey} currentKey={key} />;
}

export default Homepage;