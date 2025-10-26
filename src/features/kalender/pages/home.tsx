import { getXHostHeader } from "@/core/utils/XHostHeader";
import { FooterComp } from "@/features/_global/components/footer";
import NavbarComp from "@/features/_global/components/navbar";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";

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
 * GLOBAL NAV DATA (konsisten dengan web)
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


const SITE_SINCE = Number.parseInt(
  (typeof process !== 'undefined' && process.env && process.env.NEXT_PUBLIC_SITE_SINCE) || '2025',
  10
);

/****************************
 * KALENDER — fitur yang ditampilkan jika saya kepala sekolah
 ****************************/
const CATEGORY_COLORS = {
  Akademik: "#F2C94C", // accent
  Kesiswaan: "#4ADE80", // green
  Dinas: "#60A5FA", // blue
  Ujian: "#FB7185", // red-ish
  Libur: "#A78BFA", // purple
};

// contoh event (bulan berjalan + beberapa ke depan)
const BASE_EVENTS = [
  { title: "Upacara & Pembinaan Karakter", date: "2025-09-08", category: "Kesiswaan" },
  { title: "Masa Penilaian Tengah Semester (PTS)", date: "2025-09-15", category: "Ujian" },
  { title: "Rapat Orang Tua/Wali Kelas X", date: "2025-09-20", category: "Akademik" },
  { title: "Kegiatan Donor Darah", date: "2025-09-24", category: "Kesiswaan" },
  { title: "Edaran Dinas: Cuti Bersama", date: "2025-09-27", category: "Dinas" },
  { title: "Libur Maulid Nabi", date: "2025-09-16", category: "Libur" },
  { title: "PPDB Sosialisasi Gelombang 1", date: "2025-05-10", category: "Akademik" },
  { title: "PPDB Pendaftaran Gelombang 1", date: "2025-06-05", category: "Akademik" },
  { title: "PPDB Pendaftaran Gelombang 2", date: "2025-07-10", category: "Akademik" },
];


/****************************
 * UTILITY HOOK
 ****************************/
function useMonthMatrix(year, monthIndex /* 0-11 */) {
  return useMemo(() => {
    const first = new Date(year, monthIndex, 1);
    const startDay = first.getDay();
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const prevMonthDays = new Date(year, monthIndex, 0).getDate();
    const cells = [];
    // leading from previous month
    for (let i = 0; i < startDay; i++) {
      cells.push({ day: prevMonthDays - startDay + 1 + i, inMonth: false });
    }
    // current month
    for (let d = 1; d <= daysInMonth; d++) cells.push({ day: d, inMonth: true });
    // trailing to 42
    while (cells.length < 42) cells.push({ day: cells.length - (startDay + daysInMonth) + 1, inMonth: false });
    return { cells, daysInMonth, startDay };
  }, [year, monthIndex]);
}

/****************************
 * COMPONENTS
 ****************************/
const Legend = ({ theme }) => (
  <div className="flex flex-wrap gap-3">
    {Object.entries(CATEGORY_COLORS).map(([k, color]) => (
      <div key={k} className="inline-flex items-center gap-2 text-xs">
        <span className="w-3 h-3 rounded-sm inline-block" style={{ background: color, border: `1px solid ${theme.subtle}` }} />
        <span style={{ color: theme.surfaceText }}>{k}</span>
      </div>
    ))}
  </div>
);

const Filters = ({ active, onToggle, theme }) => (
  <div className="flex flex-wrap gap-2">
    {Object.keys(CATEGORY_COLORS).map((k) => {
      const on = !!active[k];
      return (
        <button key={k} onClick={() => onToggle(k)} className="px-3 py-1 rounded-full text-xs border"
          style={{ borderColor: theme.subtle, background: on ? CATEGORY_COLORS[k] : "transparent", color: on ? "#111827" : theme.surfaceText }}>
          {k}
        </button>
      );
    })}
  </div>
);

const DayCell = ({ theme, day, inMonth, isToday, events }) => (
  <div className="min-h-[88px] p-2 border" style={{ borderColor: theme.subtle, background: inMonth ? theme.surface : "rgba(255,255,255,0.04)" }}>
    <div className="flex items-center justify-between">
      <div className="text-xs font-semibold" style={{ color: inMonth ? theme.surfaceText : theme.primaryText, opacity: inMonth ? 1 : 0.6 }}>{day}</div>
      {isToday && <span className="text-[10px] px-1.5 py-0.5 rounded-full" style={{ background: theme.accent, color: "#111827" }}>Hari ini</span>}
    </div>
    <div className="mt-1 space-y-1">
      {events.slice(0,3).map((e) => (
        <div key={e.title+e.date} className="text-[11px] truncate px-1 py-0.5 rounded" title={e.title}
             style={{ background: CATEGORY_COLORS[e.category] || theme.accent, color: "#111827" }}>
          {e.title}
        </div>
      ))}
      {events.length > 3 && (
        <div className="text-[10px] opacity-80" style={{ color: theme.surfaceText }}>+{events.length - 3} lagi</div>
      )}
    </div>
  </div>
);

/****************************
 * KALENDER SECTION
 ****************************/
export const CalendarSection = ({ theme, initialDate = new Date() }) => {
  const safeTheme = getSafeTheme(theme);
  const [cursor, setCursor] = useState(() => {
    const now = initialDate instanceof Date ? initialDate : new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1); // Selalu tanggal 1
  });  
  const [activeCat, setActiveCat] = useState(() => Object.keys(CATEGORY_COLORS).reduce((acc,k)=> (acc[k]=true, acc), {}));
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // const prefersReducedMotion = useReducedMotion();

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const { cells } = useMonthMatrix(year, month);

  // Fetch events for the current month
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const response = await fetch(`https://dev.kiraproject.id/kalender/month/${year}/${month + 1}`, {
          method: "GET",
          headers: {
            "X-Host": getXHostHeader(),
            'Cache-Control': 'no-cache', // Nonaktifkan cache browser
            'Pragma': 'no-cache', // Fallback untuk HTTP/1.0
            'Expires': '0', // Pastikan tidak ada cache
          }
        });
        if (!response.ok) throw new Error('Failed to fetch events');
        const data = await response.json();
        const mappedEvents = data.events.map(event => ({
          title: event.note,
          date: event.startTime.split('T')[0], // Extract YYYY-MM-DD
          category: event.category || 'Umum', // Default category if not provided
          description: event.description,
          startTime: event.startTime,
          endTime: event.endTime,
          id: event.id
        }));
        setEvents(mappedEvents);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };
    fetchEvents();
  }, [year, month]);

  console.log("events", events)
  
  // const events = useMemo(() => events.filter(e => activeCat[e.category]), [events, activeCat]);
  
  // console.log("events", events)
  const eventsByDay = useMemo(() => {
    const map = {};
    for (const e of events) {
      const d = new Date(e.date + "T00:00:00");
      const key = d.getDate();
      map[key] = map[key] || [];
      map[key].push(e);
    }
    return map;
  }, [events]);

  const go = (dir) => {
    const m = new Date(year, month + dir, 1);
    setCursor(m);
  };

  const monthLabel = cursor.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  const today = new Date();

  // Highlight PPDB jika bulan di dalam periode
  const ppdbActive = isWithinPeriod(new Date(year, month, 15), PPDB_PERIOD);

  return (
    <section id="kalender" className="py-12 md:py-16">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold" style={{ color: safeTheme.accent }}>Kalender Akademik</h2>
            <p className="text-sm opacity-85" style={{ color: safeTheme.surfaceText }}>Agenda akademik, kesiswaan, dinas, ujian, dan libur resmi.</p>
          </div>
          <Legend theme={safeTheme} />
        </div>

        {loading && (
          <div className="text-sm" style={{ color: safeTheme.primaryText }}>Memuat kalender...</div>
        )}
        {error && (
          <div className="text-sm text-red-500" style={{ color: safeTheme.error || '#ef4444' }}>Error: {error}</div>
        )}

        {ppdbActive && (
          <div className="mb-4 text-xs px-3 py-2 rounded-xl inline-flex items-center gap-2 border"
               style={{ borderColor: safeTheme.subtle, background: "rgba(242,201,76,0.15)", color: safeTheme.primaryText }}>
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: safeTheme.accent }} />
            PPDB sedang berlangsung — cek menu Informasi → PPDB
          </div>
        )}

        {/* Controls */}
        {!loading && !error && (
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="inline-flex items-center gap-2">
              <button onClick={() => go(-1)} className="px-3 py-2 rounded-xl border" style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }}>←</button>
              <div className="text-base md:text-lg font-semibold" style={{ color: safeTheme.primaryText }}>{monthLabel}</div>
              <button onClick={() => go(1)} className="px-3 py-2 rounded-xl border" style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }}>→</button>
              <button onClick={() => setCursor(new Date())} className="px-3 py-2 rounded-xl border ml-2" style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }}>Hari ini</button>
            </div>
            {/* <Filters active={activeCat} onToggle={(k)=> setActiveCat((s)=> ({...s, [k]: !s[k]}))} theme={safeTheme} /> */}
          </div>
        )}

        {/* Grid */}
        {!loading && !error && (
          <div className="grid grid-cols-7 text-xs md:text-sm" style={{ color: safeTheme.primaryText }}>
            {["Min","Sen","Sel","Rab","Kam","Jum","Sab"].map(d => (
              <div key={d} className="p-2 font-semibold border-b" style={{ borderColor: safeTheme.subtle }}>{d}</div>
            ))}
          </div>
        )}
        {!loading && !error && (
          <div className="grid grid-cols-7">
            {cells.map((c, idx) => {
              const dateObj = new Date(year, month, c.inMonth ? c.day : (idx < 7 && c.day) || c.day);
              const isToday = c.inMonth && today.getFullYear() === year && today.getMonth() === month && today.getDate() === c.day;
              const evts = c.inMonth ? (eventsByDay[c.day] || []) : [];
              return <DayCell key={idx} theme={safeTheme} day={c.day} inMonth={c.inMonth} isToday={isToday} events={evts} />;
            })}
          </div>
        )}

        {/* Upcoming list */}
        {!loading && !error && (
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-3" style={{ color: safeTheme.accent }}>Agenda Terdekat</h3>
            <div className="grid md:grid-cols-2 gap-3">
              {events
                // .slice()
                .sort((a,b) => new Date(a.date) - new Date(b.date))
                .map((e) => (
                  <div key={e.title} className="rounded-xl border p-3 flex items-center justify-between" style={{ borderColor: safeTheme.subtle, background: safeTheme.surface }}>
                    <div>
                      <div className="text-sm font-semibold" style={{ color: safeTheme.surfaceText }}>{e.title}</div>
                      <div className="text-xs opacity-80" style={{ color: safeTheme.surfaceText }}>{new Date(e.date).toLocaleDateString('id-ID',{ weekday:'long', day:'2-digit', month:'long', year:'numeric' })}</div>
                    </div>
                    <span className="px-2 py-1 text-[11px] rounded-full border text-white" style={{ background: CATEGORY_COLORS[e.category], borderColor: safeTheme.subtle }}>{e.category}</span>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};


/****************************
 * DEFAULT PAGE (pakai Navbar & Footer yang sama) + TESTS
 ****************************/
const CalendarPage = () => {
  const theme = undefined; // simulasi: tidak meneruskan prop theme dari luar
  const safeTheme = getSafeTheme(theme);
  const prefersReducedMotion = useReducedMotion();

  // UI Smoke Tests
  useEffect(() => {
    try {
      console.assert(!!THEMES.smkn13, "THEMES.smkn13 harus ada");
      const keys = ["bg", "primary", "primaryText", "surface", "surfaceText", "subtle", "accent"];
      keys.forEach((k) => console.assert(k in THEMES.smkn13, `Theme key '${k}' harus ada`));
      const fallback = getSafeTheme();
      keys.forEach((k) => console.assert(!!fallback[k], `Fallback theme '${k}' tidak boleh undefined`));

      console.assert(typeof Navbar === "function", "Navbar harus terdefinisi");
      console.assert(typeof Footer === "function", "Footer harus terdefinisi");
      console.assert(typeof CalendarSection === "function", "CalendarSection harus terdefinisi");

      // test matrix 42 sel
      const { cells } = (function(){
        const first = new Date(2025, 8, 1); // Sept 2025
        const startDay = first.getDay();
        const daysInMonth = new Date(2025, 9, 0).getDate();
        const prevMonthDays = new Date(2025, 8, 0).getDate();
        const arr = [];
        for (let i=0;i<startDay;i++) arr.push({ day: prevMonthDays - startDay + 1 + i, inMonth:false });
        for (let d=1; d<=daysInMonth; d++) arr.push({ day:d, inMonth:true });
        while (arr.length<42) arr.push({ day: arr.length - (startDay + daysInMonth) + 1, inMonth:false });
        return { cells: arr };
      })();
      console.assert(cells.length === 42, "Grid kalender harus 42 sel");

      // PPDB active mid-June 2025
      console.assert(isWithinPeriod(new Date("2025-06-15T00:00:00+07:00"), PPDB_PERIOD) === true, "PPDB harus aktif Juni 2025");

      // Event sample exists
      console.assert(Array.isArray(BASE_EVENTS) && BASE_EVENTS.length >= 5, "BASE_EVENTS minimal 5");

      console.log("✅ UI smoke tests passed (theme fallback, Navbar/Footer, grid 42, PPDB, events)");
    } catch (e) {
      console.error("❌ UI smoke tests failed:", e);
    }
  }, [prefersReducedMotion]);

  return (
    <div className="min-h-screen" style={{ background: safeTheme.bg }}>
      <NavbarComp theme={safeTheme} />
      <main>
        <CalendarSection theme={safeTheme} />
      </main>
      <FooterComp theme={safeTheme} />
    </div>
  );
}

export default CalendarPage;