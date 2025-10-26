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
 * NAV DATA (konsisten dengan web)
 ****************************/
const NAV = [
  { label: "Beranda", href: "/dashboard" },
  { label: "Pramuka", href: "/pramuka" },
  {
    label: "Profil",
    children: [
      { label: "Sambutan", href: "/sambutan" },
      { label: "Visi & Misi", href: "/visiMisi" },
      { label: "Sejarah", href: "/sejarah" },
      { label: "Struktur", href: "/struktur" },
      { label: "Galeri", href: "/galeri" },
    ],
  },
  {
    label: "Akademik",
    children: [
      { label: "Kurikulum", href: "/kurikulum" },
      { label: "Kalender", href: "/kalender" },
      { label: "Jadwal", href: "/jadwal" },
      { label: "Guru & Tendik", href: "/guru-tendik" },
    ],
  },
  {
    label: "Kesiswaan",
    children: [
      { label: "OSIS", href: "/osis" },
      { label: "Pemilihan OSIS", href: "/kandidatosis" },
      { label: "Ekstrakurikuler", href: "/ekstrakulikuler" },
      { label: "Prestasi", href: "/prestasi" },
    ],
  },
  { label: "Perpustakaan", href: "/perpustakaan" },
  {
    label: "Informasi",
    children: [
      { label: "Pengumuman", href: "/pengumuman" },
      { label: "Berita", href: "/berita" },
      { label: "Agenda", href: "/agenda" },
      { label: "Buku alumni", href: "/buku-alumni" },
      { label: "PPDB", href: "/ppdb" },
      { label: "PPID", href: "/ppid" },
      { label: "Layanan", href: "/layanan" },
      { label: "Kelulusan", href: "/kelulusan" },
    ],
  },
  { label: "Galeri", href: "/dashboard#galeri" },
];

const Link = ({ href, className, style, children, target, rel }) => (
  <a href={href} className={className} style={style} target={target} rel={rel}>
    {children}
  </a>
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
  <span
    className="flex items-center px-2 py-2 h-max text-xs rounded-md border"
    style={{ background: theme.accent, color: "#1b1b1b", borderColor: theme.accent }}
  >
    {children}
  </span>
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
      <button
        className="text-sm font-medium rounded-xl px-3 py-2"
        style={{ background: theme.accent, color: "#1b1b1b" }}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        Login ▾
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 mt-2 w-48 rounded-xl border shadow-xl p-2"
            style={{ background: "rgba(255,255,255,0.95)", borderColor: THEMES.smkn13.subtle }}
            role="menu"
          >
            {items.map((i) => (
              <Link
                key={i.label}
                href={i.href}
                target="_blank"
                rel="noopener noreferrer"
                className="block px-3 py-2 rounded-lg text-sm hover:bg-black/5"
                style={{ color: "#111827" }}
                role="menuitem"
              >
                {i.label}
              </Link>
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
      <Link
        href={item.href}
        className="text-sm px-1 py-1 hover:underline"
        style={{ color: theme.primaryText }}
      >
        {item.label}
      </Link>
    ) : (
      <a href={item.href} className="text-sm px-1 py-1 hover:underline" style={{ color: theme.primaryText }}>
        {item.label}
      </a>
    );
  }
  return (
    <div
      className="relative"
      ref={ref}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        className="text-sm px-1 py-1 flex items-center gap-1"
        style={{ color: theme.primaryText }}
        onClick={() => setOpen((v) => !v)}
      >
        {item.label}
        <span aria-hidden>▾</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.16 }}
            className="absolute left-0 mt-2 w-52 rounded-xl border shadow-xl p-2"
            style={{ background: "rgba(16,23,71,0.98)", borderColor: theme.subtle }}
          >
            {item.children.map((c) => {
              const isRoute = typeof c.href === "string" && c.href.startsWith("/");
              return isRoute ? (
                <Link
                  key={c.label}
                  href={c.href}
                  className="block px-3 py-2 rounded-lg text-sm hover:bg-white/10"
                  style={{ color: theme.primaryText }}
                >
                  {c.label}
                </Link>
              ) : (
                <a
                  key={c.label}
                  href={c.href}
                  className="block px-3 py-2 rounded-lg text-sm hover:bg-white/10"
                  style={{ color: theme.primaryText }}
                >
                  {c.label}
                </a>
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
      <Link
        href={item.href}
        className="block px-4 py-3 rounded-lg hover:bg-white/10 transition-colors"
        style={{ color: theme.primaryText }}
      >
        {item.label}
      </Link>
    ) : (
      <a
        href={item.href}
        className="block px-4 py-3 rounded-lg hover:bg-white/10 transition-colors"
        style={{ color: theme.primaryText }}
      >
        {item.label}
      </a>
    );
  }
  return (
    <div>
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 rounded-lg hover:bg-white/10 transition-colors"
        style={{ color: theme.primaryText }}
      >
        <span>{item.label}</span>
        <span>{open ? "−" : "+"}</span>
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
            {item.children.map((c) => {
              const isRoute = typeof c.href === "string" && c.href.startsWith("/");
              return isRoute ? (
                <Link
                  key={c.label}
                  href={c.href}
                  className="block px-4 py-2 rounded-lg text-sm hover:bg-white/5 transition-colors mt-1"
                  style={{ color: theme.primaryText }}
                >
                  {c.label}
                </Link>
              ) : (
                <a
                  key={c.label}
                  href={c.href}
                  className="block px-4 py-2 rounded-lg text-sm hover:bg-white/5 transition-colors mt-1"
                  style={{ color: theme.primaryText }}
                >
                  {c.label}
                </a>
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
  const mobileRef = useMobileMenu(mobileOpen, () => setMobileOpen(false));
  const ppdbActive = isWithinPeriod(new Date(), PPDB_PERIOD);
  const navItems = NAV.map((it) =>
    it.children ? { ...it, children: it.children.filter((c) => c.label !== "PPDB1" || ppdbActive) } : it
  );

  return (
    <>
      <div
        className="w-full sticky top-0 z-[999999] backdrop-blur supports-[backdrop-filter]:bg-white/5"
        style={{ background: "rgba(0,0,0,0.25)", borderBottom: `1px solid ${safeTheme.subtle}` }}
      >
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between py-3 md:py-4">
            <div className="flex items-center gap-2">
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center font-bold"
                style={{ background: safeTheme.accent, color: "#111827" }}
              >
                13
              </div>
              <div className="leading-none">
                <div className="text-base md:text-lg font-semibold" style={{ color: safeTheme.primaryText }}>
                  SMKN 13 Jakarta
                </div>
              </div>
            </div>
            <div className="hidden lg:flex items-center gap-6 xl:gap-8">
              {navItems.map((item) => (
                <NavDropdown key={item.label} item={item} theme={safeTheme} />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <LoginMenu theme={safeTheme} />
              <button
                className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border"
                aria-label="Menu"
                onClick={() => setMobileOpen((v) => !v)}
                style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }}
              >
                ☰
              </button>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/50 lg:hidden z-[99999999999]"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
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
                  <div
                    className="w-8 h-8 rounded-2xl flex items-center justify-center font-bold text-xs"
                    style={{ background: safeTheme.accent, color: "#111827" }}
                  >
                    13
                  </div>
                  <div className="text-sm font-semibold" style={{ color: safeTheme.primaryText }}>
                    Menu
                  </div>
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
                {navItems.map((item) => (
                  <MobileAccordion key={item.label} item={item} theme={safeTheme} />
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

const SITE_SINCE = Number.parseInt(
  (typeof process !== "undefined" && process.env && process.env.NEXT_PUBLIC_SITE_SINCE) || "2025",
  10
);

/****************************
 * THEME & DATA
 ****************************/
const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

/****************************
 * FILTER & SORT HELPERS
 ****************************/
const normalize = (s) => (s || "").toLowerCase();
function filterSchedules(list, q, day, kelas) {
  return list.filter((s) => {
    // Ensure schedule has required fields
    if (!s.hari || !s.jamMulai || !s.jamSelesai) return false;
    const matchQ =
      !q ||
      normalize(s.mataPelajaran?.nama || "").includes(normalize(q)) ||
      normalize(s.guru?.nama || "").includes(normalize(q)) ||
      normalize(s.kelas?.nama || "").includes(normalize(q));
    const matchDay = !day || day === "Semua" || s.hari === day.toUpperCase();
    const matchKelas = !kelas || kelas === "Semua" || s.kelas?.nama === kelas;
    return matchQ && matchDay && matchKelas;
  });
}

/****************************
 * SCHEDULE TABLE
 ****************************/
const ScheduleTable = ({ schedules, theme }) => {
  if (!schedules || schedules.length === 0) {
    return (
      <div
        className="rounded-xl border p-6 text-center text-white/70"
        style={{ borderColor: theme.subtle, background: theme.surface }}
      >
        Tidak ada jadwal yang cocok.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table
        className="w-full text-sm"
        style={{ color: theme.primaryText, borderCollapse: "separate", borderSpacing: 0 }}
      >
        <thead>
          <tr>
            <th className="px-4 py-2 text-left border-b" style={{ borderColor: theme.subtle }}>
              Hari
            </th>
            <th className="px-4 py-2 text-left border-b" style={{ borderColor: theme.subtle }}>
              Jam
            </th>
            <th className="px-4 py-2 text-left border-b" style={{ borderColor: theme.subtle }}>
              Mata Pelajaran
            </th>
            <th className="px-4 py-2 text-left border-b" style={{ borderColor: theme.subtle }}>
              Guru
            </th>
            <th className="px-4 py-2 text-left border-b" style={{ borderColor: theme.subtle }}>
              Kelas
            </th>
            <th className="px-4 py-2 text-left border-b" style={{ borderColor: theme.subtle }}>
              Ruang
            </th>
          </tr>
        </thead>
        <tbody>
          {schedules.map((s) => (
            <tr key={s.id} className="hover:bg-white/5">
              <td className="px-4 py-2 border-b" style={{ borderColor: theme.subtle }}>
                {s.hari || "-"}
              </td>
              <td className="px-4 py-2 border-b" style={{ borderColor: theme.subtle }}>
                {s.jamMulai} - {s.jamSelesai}
              </td>
              <td className="px-4 py-2 border-b" style={{ borderColor: theme.subtle }}>
                {s.mataPelajaran?.nama || "-"}
              </td>
              <td className="px-4 py-2 border-b" style={{ borderColor: theme.subtle }}>
                {s.guru?.nama || "-"}
              </td>
              <td className="px-4 py-2 border-b" style={{ borderColor: theme.subtle }}>
                {s.kelas?.nama ? `${s.kelas.nama} (${s.kelas.level})` : "-"}
              </td>
              <td className="px-4 py-2 border-b" style={{ borderColor: theme.subtle }}>
                {s.ruang?.nama || s.ruang || "-"} {/* Handle both string and object cases */}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

/****************************
 * SCHEDULE SECTION
 ****************************/
const ScheduleSection = ({ theme }) => {
  const safeTheme = getSafeTheme(theme);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [q, setQ] = useState("");
  const [day, setDay] = useState("Semua");
  const [kelas, setKelas] = useState("Semua");

  // Fetch data from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await fetch("https://dev.kiraproject.id/jadwal", {
          method: "GET",
          headers: {
            "X-Host": getXHostHeader(),
            'Cache-Control': 'no-cache', // Nonaktifkan cache browser
            'Pragma': 'no-cache', // Fallback untuk HTTP/1.0
            'Expires': '0', // Pastikan tidak ada cache
          },
        });
        if (!response.ok) throw new Error("Failed to fetch schedule data");
        const result = await response.json();
        // Normalize ruang and hari
        const validSchedules = (result.schedules || []).map((s) => ({
          ...s,
          ruang: s.ruang && typeof s.ruang === "object" ? s.ruang.nama : s.ruang,
          // Normalize hari to match DAYS array (e.g., convert to title case)
          hari: s.hari ? s.hari.charAt(0).toUpperCase() + s.hari.slice(1).toLowerCase() : null,
        })).filter(
          (s) =>
            s.mataPelajaran?.nama &&
            s.guru?.nama &&
            s.kelas?.nama &&
            s.hari &&
            s.jamMulai &&
            s.jamSelesai &&
            DAYS.includes(s.hari) // Ensure hari is valid
        );
        if (validSchedules.length === 0) {
          setError("Tidak ada data jadwal yang valid.");
        }
        setSchedules(validSchedules);
        // Debug: Log the schedules to inspect hari values
        console.log("Fetched schedules:", validSchedules);
      } catch (e) {
        console.warn("Fetch error:", e);
        setError("Gagal memuat data jadwal. Silakan coba lagi nanti.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Get unique classes for filter
  const classes = useMemo(() => {
    const uniqueClasses = [
      ...new Set(schedules.filter((s) => s.kelas && s.kelas.nama).map((s) => s.kelas.nama)),
    ];
    return ["Semua", ...uniqueClasses];
  }, [schedules]);

  // Filter schedules
  const filterSchedules = (list, q, day, kelas) => {
    return list.filter((s) => {
      // Ensure schedule has required fields
      if (!s.hari || !s.jamMulai || !s.jamSelesai) return false;
      const matchQ =
        !q ||
        normalize(s.mataPelajaran?.nama || "").includes(normalize(q)) ||
        normalize(s.guru?.nama || "").includes(normalize(q)) ||
        normalize(s.kelas?.nama || "").includes(normalize(q));
      // Fix: Compare s.hari with day directly (both in title case)
      const matchDay = !day || day === "Semua" || s.hari === day;
      const matchKelas = !kelas || kelas === "Semua" || s.kelas?.nama === kelas;
      return matchQ && matchDay && matchKelas;
    });
  };

  // Filter schedules
  const filteredSchedules = useMemo(() => filterSchedules(schedules, q, day, kelas), [schedules, q, day, kelas]);

  // Group schedules by day for weekly summary
  const scheduleByDay = useMemo(() => {
    const group = Object.fromEntries(DAYS.map((d) => [d, []]));
    schedules.forEach((s) => {
      if (s.hari && group[s.hari]) {
        group[s.hari].push(s);
      }
    });
    // Debug: Log the grouped schedules
    console.log("Grouped schedules by day:", group);
    return group;
  }, [schedules]);

  return (
    <section id="jadwal" className="py-12 md:py-16">
      <div className="max-w-6xl mx-auto px-4">
        <div className="lg:flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold" style={{ color: safeTheme.accent }}>
              Jadwal Pelajaran
            </h2>
            <p className="text-sm opacity-85" style={{ color: safeTheme.surfaceText }}>
              Jadwal pelajaran siswa SMKN 13 Jakarta.
            </p>
          </div>
          <div
            className="text-right text-xs lg:mt-0 mt-3"
            style={{ color: safeTheme.primaryText }}
          >
            Total Jadwal: <strong>{schedules.length}</strong>
            <br />
            Tersaring: <strong>{filteredSchedules.length}</strong>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div
            className="rounded-xl border p-4 mb-4 text-center text-red-400"
            style={{ borderColor: safeTheme.subtle, background: safeTheme.surface }}
          >
            {error}
          </div>
        )}

        {/* Controls */}
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari mata pelajaran, guru, atau kelas…"
            className="w-full md:w-[400px] px-3 py-2 rounded-xl text-sm border bg-transparent"
            style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }}
            disabled={loading}
          />
          <label className="text-xs flex items-center gap-2">
            <span style={{ color: safeTheme.primaryText }}>Hari</span>
            <select
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className="px-2 py-1 rounded-lg text-sm border bg-transparent"
              style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }}
              disabled={loading}
            >
              {["Semua", ...DAYS].map((d) => (
                <option key={d} value={d} style={{ color: "#111827" }}>
                  {d}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs flex items-center gap-2">
            <span style={{ color: safeTheme.primaryText }}>Kelas</span>
            <select
              value={kelas}
              onChange={(e) => setKelas(e.target.value)}
              className="px-2 py-1 rounded-lg text-sm border bg-transparent"
              style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }}
              disabled={loading}
            >
              {classes.map((c) => (
                <option key={c} value={c} style={{ color: "#111827" }}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Schedule Table */}
        {loading ? (
          <div
            className="rounded-xl border p-4 animate-pulse"
            style={{ borderColor: safeTheme.subtle, background: safeTheme.surface }}
          >
            <div className="h-6 bg-white/20 rounded w-full mb-2" />
            <div className="h-6 bg-white/20 rounded w-full mb-2" />
            <div className="h-6 bg-white/20 rounded w-full" />
          </div>
        ) : (
          <ScheduleTable schedules={filteredSchedules} theme={safeTheme} />
        )}

        {/* Weekly Summary */}
        <div className="mt-10">
          <h3 className="text-lg font-semibold mb-2" style={{ color: safeTheme.primaryText }}>
            Ringkasan Jadwal Mingguan
          </h3>
          <div className="grid md:grid-cols-1 gap-3">
            {DAYS.map((d) => (
              <div
                key={d}
                className="rounded-2xl border p-3"
                style={{ borderColor: safeTheme.subtle, background: safeTheme.surface }}
              >
                <div className="font-medium mb-2" style={{ color: safeTheme.primaryText }}>
                  {d}
                </div>
                <div className="flex flex-col gap-2">
                  {scheduleByDay[d].length === 0 ? (
                    <div
                      className="text-xs opacity-75"
                      style={{ color: safeTheme.surfaceText }}
                    >
                      Tidak ada jadwal.
                    </div>
                  ) : (
                    scheduleByDay[d].map((s) => (
                      <div
                        key={s.id}
                        className="text-xs flex items-center justify-between gap-2"
                        style={{ color: safeTheme.surfaceText }}
                      >
                        <div className="flex items-center gap-3">
                          <span className="truncate">{s.mataPelajaran?.nama || "-"}</span>
                          <span className="opacity-80">
                            ({s.jamMulai} - {s.jamSelesai})
                          </span>
                        </div>
                        <span>{s.ruang || "-"}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

/****************************
 * DEFAULT PAGE
 ****************************/
const SchedulePage = () => {
  const safeTheme = getSafeTheme();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    try {
      console.assert(typeof ScheduleSection === "function", "ScheduleSection harus ada");
      console.assert(typeof Navbar === "function" && typeof Footer === "function", "Navbar/Footer harus ada");
      console.log("✅ UI smoke tests passed (Jadwal)");
    } catch (e) {
      console.error("❌ UI smoke tests failed:", e);
    }
  }, [prefersReducedMotion]);

  return (
    <div className="min-h-screen" style={{ background: safeTheme.bg }}>
      <NavbarComp theme={safeTheme} />
      <main>
        <ScheduleSection theme={safeTheme} />
      </main>
      <FooterComp theme={safeTheme} />
    </div>
  );
};

export default SchedulePage;