import { getXHostHeader } from "@/core/utils/XHostHeader";
import { FooterComp } from "@/features/_global/components/footer";
import NavbarComp from "@/features/_global/components/navbar";
import clsx from "clsx";
import { animate, AnimatePresence, motion, useMotionValue, useScroll, useSpring } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
/****************************
 * THEME PRESETS (per-tenant)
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
  }
};

const Link = ({ href, className, style, children, target, rel }) => (
  <a href={href} className={className} style={style} target={target} rel={rel}>{children}</a>
);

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

// Dynamic site since-year (fall back to 2025). In production, set NEXT_PUBLIC_SITE_SINCE.
const SITE_SINCE = Number.parseInt(
  (typeof process !== 'undefined' && process.env && process.env.NEXT_PUBLIC_SITE_SINCE) || '2025',
  10
);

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

const Section = ({ children }) => (
  <section className="py-12 md:py-16">
    <div className="max-w-6xl mx-auto px-4">{children}</div>
  </section>
);

/****************
 * SCROLL PROGRESS (halaman Sejarah)
 ****************/
const ScrollProgress = ({ theme }) => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });
  return (
    <motion.div style={{ scaleX, transformOrigin: "0% 50%", background: theme.accent }} className="fixed left-0 right-0 top-0 h-1 z-[60]" aria-hidden />
  );
};

// Counter Component (Placeholder, assuming it exists or implementing a simple version)
const Counter: React.FC<{ to: number }> = ({ to }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const duration = 2000; // 2 seconds
    const steps = 60; // 60 frames
    const stepValue = to / steps;
    let current = 0;

    const interval = setInterval(() => {
      current += stepValue;
      if (current >= to) {
        setCount(to);
        clearInterval(interval);
      } else {
        setCount(Math.round(current));
      }
    }, duration / steps);

    return () => clearInterval(interval);
  }, [to]);

  return <span>{count}</span>;
};

const useAlert = () => {
  const [alert, setAlert] = useState<any>({ message: "", isVisible: false });

  const showAlert = useCallback((message: string) => {
    setAlert({ message, isVisible: true });
  }, []);

  const hideAlert = useCallback(() => {
    setAlert({ message: "", isVisible: false });
  }, []);

  return { alert, showAlert, hideAlert };
};

// Alert Component
const Alert: React.FC<{ message: string; onClose: () => void }> = ({ message, onClose }) => {
  const isSuccess = message.includes("successfully");

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={clsx(
        "mb-4 rounded-xl border p-4 text-sm",
        isSuccess
          ? "border-green-500/30 bg-green-500/10 text-green-300"
          : "border-red-500/30 bg-red-500/10 text-red-300"
      )}
    >
      <div className="flex items-start justify-between">
        <div className="whitespace-pre-line">{message}</div>
        <button
          type="button"
          onClick={onClose}
          className={clsx(
            "ml-4",
            isSuccess ? "text-green-300 hover:text-green-400" : "text-red-300 hover:text-red-400"
          )}
        >
          ✕
        </button>
      </div>
    </motion.div>
  );
};

// HeroSejarah Component
const HeroSejarah: React.FC<{ theme: typeof THEMES.smkn13; data: any["stats"] }> = ({
  theme,
  data,
}) => {
  const prefersReducedMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const letters = Array.from("Sejarah SMKN 13 Jakarta");
  const easing = [0.33, 1, 0.68, 1];

  return (
    <section className="relative overflow-hidden">
      <div
        className="absolute inset-0 -z-10"
        style={{
          background: `radial-gradient(1200px 600px at 10% -20%, ${theme.accent}33 0%, transparent 60%), linear-gradient(180deg, ${theme.bg} 0%, ${theme.primary} 100%)`,
        }}
      />
      {!prefersReducedMotion && (
        <>
          <motion.div
            className="absolute -top-20 -left-20 w-64 h-64 rounded-full blur-3xl"
            style={{ background: theme.accent }}
            initial={{ opacity: 0.2, y: -20 }}
            animate={{ y: 10 }}
            transition={{ repeat: Infinity, repeatType: "reverse", duration: 6 }}
          />
          <motion.div
            className="absolute -bottom-24 right-10 w-72 h-72 rounded-full blur-3xl"
            style={{ background: theme.subtle }}
            initial={{ opacity: 0.25, y: 20 }}
            animate={{ y: -10 }}
            transition={{ repeat: Infinity, repeatType: "reverse", duration: 7.5 }}
          />
        </>
      )}
      <div className="max-w-6xl mx-auto px-4 py-12 md:py-16">
        <motion.h1
          className="text-3xl md:text-5xl font-bold leading-tight flex flex-wrap gap-1"
          aria-label="Sejarah SMKN 13 Jakarta"
          style={{ color: theme.primaryText }}
        >
          {letters.map((ch, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: prefersReducedMotion ? 0 : i * 0.03, duration: prefersReducedMotion ? 0 : 0.4, ease: easing }}
            >
              {ch === " " ? "\u00A0" : ch}
            </motion.span>
          ))}
        </motion.h1>
        <motion.p
          className="mt-3 text-base md:text-lg opacity-90 max-w-3xl"
          style={{ color: theme.primaryText }}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.6, ease: easing }}
        >
          Jejak perjalanan, tonggak penting, dan warisan budaya kerja yang membentuk karakter sekolah hingga hari ini.
        </motion.p>
        <div className="mt-6 grid grid-cols-3 gap-3 md:gap-4">
          <div className="rounded-2xl p-4 border" style={{ background: theme.surface, borderColor: theme.subtle }}>
            <div className="text-xs opacity-80" style={{ color: theme.surfaceText }}>
              Tahun Berdiri
            </div>
            <div className="text-2xl md:text-3xl font-bold" style={{ color: theme.surfaceText }}>
              <Counter to={data.tahunBerdiri} />
            </div>
          </div>
          <div className="rounded-2xl p-4 border" style={{ background: theme.surface, borderColor: theme.subtle }}>
            <div className="text-xs opacity-80" style={{ color: theme.surfaceText }}>
              Jumlah Kepala Sekolah
            </div>
            <div className="text-2xl md:text-3xl font-bold" style={{ color: theme.surfaceText }}>
              <Counter to={data.jumlahKepsek} />
            </div>
          </div>
          <div className="rounded-2xl p-4 border" style={{ background: theme.surface, borderColor: theme.subtle }}>
            <div className="text-xs opacity-80" style={{ color: theme.surfaceText }}>
              Kompetensi Keahlian
            </div>
            <div className="text-2xl md:text-3xl font-bold" style={{ color: theme.surfaceText }}>
              <Counter to={data.kompetensiKeahlian} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// Timeline Component
const Timeline: React.FC<{ theme: typeof THEMES.smkn13; data: any["timeline"] }> = ({
  theme,
  data,
}) => {
  const prefersReducedMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lineRef = useRef<HTMLDivElement>(null);
  const [lineHeight, setLineHeight] = useState(0);

  console.log('data timline', data)

  useEffect(() => {
    const el = lineRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setLineHeight(el.clientHeight));
    ro.observe(el);
    setLineHeight(el.clientHeight);
    return () => ro.disconnect();
  }, []);

  const pathLength = useMotionValue(0);
  useEffect(() => {
    if (prefersReducedMotion) {
      pathLength.set(1);
      return;
    }
    const controls = animate(pathLength, 1, { duration: 1.2, ease: [0.33, 1, 0.68, 1] });
    return () => controls.stop();
  }, [prefersReducedMotion]);

  return (
    <Section>
      <div className="grid md:grid-cols-[240px,1fr] gap-6 items-start">
        <div>
          <div className="text-2xl md:text-3xl font-bold text-white">Timeline</div>
          <p className="text-sm opacity-80 mt-1 text-white">
            Tonggak sejarah yang menandai perkembangan sekolah.
          </p>
        </div>
        <div className="relative" ref={lineRef}>
          <svg className="absolute left-4 top-0 h-full" width="12" height={lineHeight} aria-hidden>
            <motion.line
              x1="6"
              x2="6"
              y1="0"
              y2={lineHeight}
              stroke={theme.accent}
              strokeWidth="4"
              strokeLinecap="round"
              style={{ pathLength }}
            />
          </svg>
          <ul className="space-y-5">
            {data.map((it, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.45, delay: prefersReducedMotion ? 0 : i * 0.05 }}
                className="relative pl-12 rounded-2xl p-4 border group hover:shadow-md"
                style={{ background: theme.surface, borderColor: theme.subtle }}
              >
                <motion.div
                  className="absolute left-1.5 top-5 w-6 h-6 rounded-full grid place-items-center border"
                  style={{ background: theme.surface, borderColor: theme.accent }}
                  whileHover={{ scale: prefersReducedMotion ? 1 : 1.06 }}
                >
                  <span
                    className="text-[10px] font-bold"
                    style={{ color: "#1b1b1b", background: theme.accent, borderRadius: 9999, padding: "2px 6px" }}
                  >
                    {it.year}
                  </span>
                </motion.div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-base font-semibold" style={{ color: theme.surfaceText }}>
                      {it.title}
                    </div>
                    <p className="text-sm mt-1 opacity-90" style={{ color: theme.surfaceText }}>
                      {it.text}
                    </p>
                  </div>
                  {/* <motion.a
                    href={it.detailUrl}
                    className="text-xs self-start px-2 py-1 rounded-lg border"
                    style={{ color: theme.surfaceText, borderColor: theme.subtle }}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Detail
                  </motion.a> */}
                </div>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
};

// KepalaSekolahGrid Component
const KepalaSekolahGrid: React.FC<{ theme: typeof THEMES.smkn13; data: any["kepsek"] }> = ({
  theme,
  data,
}) => {
  const prefersReducedMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <Section>
      <div className="flex items-end justify-between mb-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-white">Daftar Kepala Sekolah</h2>
          <p className="text-sm opacity-70 text-white">Estafet kepemimpinan dari masa ke masa.</p>
        </div>
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {data.map((p, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 16, rotateX: 10 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.5, delay: prefersReducedMotion ? 0 : i * 0.05, ease: [0.33, 1, 0.68, 1] }}
            className="rounded-2xl p-4 border shadow-sm hover:shadow-md"
            style={{ background: theme.surface, borderColor: theme.subtle }}
          >
            <img
              src={'https://dev.kiraproject.id'+p.foto}
              alt={p.name}
              className="w-24 h-24 object-cover rounded-full mb-2"
              onError={(e) => (e.currentTarget.src = "/placeholder-image.jpg")} // Fallback image
            />
            <div className="text-sm font-semibold" style={{ color: theme.surfaceText }}>
              {p.name}
            </div>
            <div className="text-xs opacity-80" style={{ color: theme.surfaceText }}>
              {p.period}
            </div>
          </motion.div>
        ))}
      </div>
    </Section>
  );
};

// CatatanKS Component
const CatatanKS: React.FC<{ theme: typeof THEMES.smkn13; data: any["catatanKS"] }> = ({
  theme,
  data,
}) => {
  const prefersReducedMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!data) return null;

  return (
    <Section>
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.6 }}
        className="rounded-2xl p-5 border"
        style={{ background: theme.surface, borderColor: theme.subtle }}
      >
        <div className="text-base font-semibold" style={{ color: theme.surfaceText }}>
          {data.title}
        </div>
        <p className="text-sm md:text-base mt-2 opacity-90" style={{ color: theme.surfaceText }}>
          {data.text}
        </p>
        <div className="mt-3 text-xs opacity-75" style={{ color: theme.surfaceText }}>
          Diperbarui: {new Date(data.updated).toLocaleDateString("id-ID")}
        </div>
      </motion.div>
    </Section>
  );
};

/****************
 * TO TOP button
 ****************/
const ToTop = ({ theme }) => {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <motion.button aria-label="Kembali ke atas" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      initial={false} animate={{ opacity: show ? 1 : 0, y: show ? 0 : 12, pointerEvents: show ? 'auto' : 'none' }} transition={{ duration: 0.2 }}
      className="fixed right-4 bottom-4 rounded-xl px-3 py-2 border shadow-md z-50" style={{ background: THEMES.smkn13.accent, color: "#111827", borderColor: theme.subtle }}>
      ↑ Ke atas
    </motion.button>
  );
};


const DEFAULT_SEJARAH: any = {
  stats: {
    tahunBerdiri: 1970,
    jumlahKepsek: 2,
    kompetensiKeahlian: 10,
  },
  timeline: [],
  kepsek: [],
  catatanKS: null,
  meta: {
    sekolahId: 55,
    timestamp: new Date().toISOString(),
  },
};

/********
 * PAGE — Sejarah (Full Animations)
 ********/
const Page = ({ theme }) => {
  const [stats, setStats] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [kepsek, setKepsek] = useState([]);
  const [catatanKS, setCatatanKS] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const BASE_URL = 'https://dev.kiraproject.id/sejarah';

  const fetchData = async (endpoint, setData) => {
    try {
      const response = await fetch(`${BASE_URL}/${endpoint}`, {
        headers: {
          "X-Host": getXHostHeader(),
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache',
          'Expires': '0',
        },
      });
      if (!response.ok) throw new Error(`Gagal memuat ${endpoint}`);
      const data = await response.json();
      setData(endpoint === 'timeline' || endpoint === 'kepsek' ? data.items || [] : data);
    } catch (err) {
      console.error(`Error ${endpoint}:`, err);
      throw err; // Biarkan error ditangkap di luar
    }
  };

  useEffect(() => {
    const fetchAllData = async () => {
      setLoading(true);
      setError(null);
      try {
        await Promise.all([
          fetchData('stats', setStats),
          fetchData('timeline', setTimeline),
          fetchData('kepsek', setKepsek),
          fetchData('catatanKS', setCatatanKS),
        ]);
      } catch (err) {
        setError("Data belum tersedia");
      } finally {
        setLoading(false);
      }
    };
    fetchAllData();
  }, []);

  // Fallback Component
  const Fallback = ({ message }) => (
    <div className="py-12 text-center" style={{ color: theme.text }}>
      <p className="text-sm opacity-70">{message}</p>
    </div>
  );

  // Jika masih loading
  if (loading) {
    return (
      <div className="min-h-screen" style={{ background: theme.bg }}>
        <ScrollProgress theme={theme} />
        <NavbarComp theme={theme} />
        <div className="py-20 text-center" style={{ color: theme.text }}>
          <p className="text-lg">Memuat data sejarah...</p>
        </div>
        <FooterComp theme={theme} />
        <ToTop theme={theme} />
      </div>
    );
  }

  // Jika ada error
  if (error) {
    return (
      <div className="min-h-screen" style={{ background: theme.bg }}>
        <ScrollProgress theme={theme} />
        <NavbarComp theme={theme} />
        <Fallback message={error} />
        <FooterComp theme={theme} />
        <ToTop theme={theme} />
      </div>
    );
  }

  // Render utama
  return (
    <div className="min-h-screen" style={{ background: theme.bg }}>
      <ScrollProgress theme={theme} />
      <NavbarComp theme={theme} />

      {/* Stats */}
      {stats ? (
        <HeroSejarah theme={THEMES.smkn13} data={stats} />
      ) : (
        <Fallback message="Data statistik belum tersedia." />
      )}

      {/* Timeline */}
      {timeline.length > 0 ? (
        <Timeline theme={THEMES.smkn13} data={timeline} />
      ) : (
        <Fallback message="Data timeline belum tersedia." />
      )}

      {/* Kepala Sekolah */}
      {kepsek.length > 0 ? (
        <KepalaSekolahGrid theme={THEMES.smkn13} data={kepsek} />
      ) : (
        <Fallback message="Data riwayat kepala sekolah belum tersedia." />
      )}

      {/* Catatan KS */}
      {catatanKS ? (
        <CatatanKS theme={THEMES.smkn13} data={catatanKS} />
      ) : (
        <Fallback message="Catatan kepala sekolah belum tersedia." />
      )}

      <FooterComp theme={theme} />
      <ToTop theme={theme} />
    </div>
  );
};

/*************************
 * DEFAULT EXPORT
 *************************/
const SejarahPage = () => {
  const theme = THEMES.smkn13;
  return <Page theme={theme} />;
}

export default SejarahPage;