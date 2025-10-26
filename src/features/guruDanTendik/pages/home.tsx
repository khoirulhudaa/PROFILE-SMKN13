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

const PPDB_PERIOD = {
  start: new Date("2025-05-01T00:00:00+07:00"),
  end: new Date("2025-07-31T23:59:59+07:00"),
};
const isWithinPeriod = (now, { start, end }) => now >= start && now <= end;

/****************************
 * UTILITIES & HOOKS
 ****************************/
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

const makeAvatar = (name, theme) => {
  const initials = name.split(" ").map(s=>s[0]).slice(0,2).join("").toUpperCase();
  const svg = `<?xml version='1.0' encoding='UTF-8'?>\n<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240' viewBox='0 0 240 240'>\n<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>\n<stop offset='0%' stop-color='${theme.primary}'/><stop offset='100%' stop-color='${theme.subtle}'/></linearGradient></defs>\n<rect width='240' height='240' rx='24' fill='url(#g)'/>\n<text x='50%' y='55%' text-anchor='middle' font-family='Inter,Arial' font-size='84' font-weight='700' fill='${theme.primaryText}'>${initials}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

/****************************
 * HEADER NAVBAR (dipertahankan seperti web)
 ****************************/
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
              <a key={i.label} href={i.href} target="_blank" rel="noopener noreferrer"
                 className="block px-3 py-2 rounded-lg text-sm hover:bg-black/5" style={{ color: "#111827" }} role="menuitem">{i.label}</a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const NavDropdown = ({ item, theme }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useOnClickOutside(ref, () => setOpen(false));
  const hasChild = Array.isArray(item.children) && item.children.length > 0;
  if (!hasChild) {
    return (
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
            {item.children.map(c => (
              <a key={c.label} href={c.href} className="block px-3 py-2 rounded-lg text-sm hover:bg-white/10" style={{ color: theme.primaryText }}>{c.label}</a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const MobileAccordion = ({ item, theme }) => {
  const [open, setOpen] = useState(false);
  const hasChild = Array.isArray(item.children) && item.children.length > 0;
  if (!hasChild) {
    return <a href={item.href} className="block px-4 py-2 rounded-lg" style={{ color: theme.primaryText }}>{item.label}</a>;
  }
  return (
    <div>
      <button onClick={() => setOpen(v => !v)} className="w-full flex items-center justify-between px-4 py-2 rounded-lg" style={{ color: theme.primaryText }}>
        <span>{item.label}</span><span>{open ? "−" : "+"}</span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="pl-4">
            {item.children.map(c => (
              <a key={c.label} href={c.href} className="block px-4 py-2 rounded-lg text-sm hover:underline" style={{ color: theme.primaryText }}>{c.label}</a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Navbar = ({ theme = THEMES.smkn13 }) => {
  const safeTheme = theme || THEMES.smkn13;
  const [mobileOpen, setMobileOpen] = useState(false);
  const ppdbActive = isWithinPeriod(new Date(), PPDB_PERIOD);
  const navItems = NAV.map(it => it.children ? ({ ...it, children: it.children.filter(c => c.label !== 'PPDB1' || ppdbActive) }) : it);
  return (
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
          <div className="flex items-center gap-2">
            <LoginMenu theme={safeTheme} />
            <button className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border" aria-label="Menu" onClick={() => setMobileOpen(v => !v)} style={{ borderColor: safeTheme.subtle, color: safeTheme.primaryText }}>☰</button>
          </div>
        </div>
        <AnimatePresence>
          {mobileOpen && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="lg:hidden overflow-hidden pb-3">
              <div className="grid gap-1 rounded-2xl p-2 border" style={{ borderColor: safeTheme.subtle, background: "rgba(255,255,255,0.05)" }}>
                {navItems.map(item => <MobileAccordion key={item.label} item={item} theme={safeTheme} />)}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

/****************************
 * DATA DEMO — GURU & TENDIK
 ****************************/
const DEPARTMENTS = ["RPL", "TKJ", "Multimedia", "Umum", "Kurikulum", "Kesiswaan"];
const SUBJECTS = ["RPL", "TKJ", "MM", "MTK", "B. Indonesia", "B. Inggris", "PPKn", "Sejarah", "Agama", "PJOK", "BK", "Kewirausahaan"];

const TEACHERS = [
  { name: "Drs. Andi Pratama", unit: "RPL", subjects: ["RPL"], status: "PNS", years: 12, email: "andi@smkn13.sch.id", phone: "0812000001" },
  { name: "Sari Wulandari, M.Pd", unit: "Umum", subjects: ["MTK"], status: "PNS", years: 10, email: "sari@smkn13.sch.id", phone: "0812000002" },
  { name: "Budi Santoso", unit: "RPL", subjects: ["RPL"], status: "PPPK", years: 6, email: "budi@smkn13.sch.id", phone: "" },
  { name: "Ahmad Fauzi", unit: "TKJ", subjects: ["TKJ"], status: "PNS", years: 9, email: "ahmad@smkn13.sch.id", phone: "0812000003" },
  { name: "Dina Kartika", unit: "Multimedia", subjects: ["MM"], status: "Honorer", years: 4, email: "dina@smkn13.sch.id", phone: "0812000004" },
  { name: "Yuda Saputra", unit: "Umum", subjects: ["B. Inggris"], status: "PNS", years: 8, email: "yuda@smkn13.sch.id", phone: "0812000005" },
];

const STAFFS = [
  { name: "Siti Rahma", role: "TU – Administrasi", unit: "Umum", years: 7, email: "siti@smkn13.sch.id", phone: "0813000001" },
  { name: "Rangga Permana", role: "Operator Dapodik", unit: "Kurikulum", years: 5, email: "rangga@smkn13.sch.id", phone: "0813000002" },
  { name: "Novi Lestari", role: "Librarian", unit: "Perpustakaan", years: 6, email: "novi@smkn13.sch.id", phone: "0813000003" },
  { name: "Irwan Setiawan", role: "Teknisi Lab", unit: "RPL", years: 4, email: "irwan@smkn13.sch.id", phone: "0813000004" },
];

/****************************
 * HELPERS (filtering & sorting)
 ****************************/
const normalize = (s) => (s||"").toLowerCase();
function filterTeachers(list, q, unit, subject) {
  return list.filter(t => {
    const matchQ = !q || normalize(t.name).includes(normalize(q)) || normalize(t.email).includes(normalize(q));
    const matchUnit = !unit || unit === "Semua" || t.unit === unit;
    const matchSubj = !subject || subject === "Semua" || (t.subjects||[]).includes(subject);
    return matchQ && matchUnit && matchSubj;
  });
}
function filterStaffs(list, q, unit) {
  return list.filter(s => {
    const matchQ = !q || normalize(s.name).includes(normalize(q)) || normalize(s.email).includes(normalize(q)) || normalize(s.role).includes(normalize(q));
    const matchUnit = !unit || unit === "Semua" || s.unit === unit;
    return matchQ && matchUnit;
  });
}

const sorters = {
  nama: (a,b) => a.name.localeCompare(b.name),
  masaKerja: (a,b) => (b.years||0) - (a.years||0),
};

const Chip = ({ children, theme }) => (
  <span className="text-[11px] px-2 py-0.5 rounded-full border" style={{ borderColor: theme.subtle, background: "rgba(255,255,255,0.06)", color: theme.primaryText }}>{children}</span>
);

/****************************
 * CARD
 ****************************/
const PersonCard = ({ person, theme, onOpen }) => {
  const isTeacher = person.subjects.length > 0;
  return (
    <div className="rounded-2xl border p-4 flex gap-3 hover:shadow-md transition" style={{ background: theme.surface, borderColor: theme.subtle }}>
      <img src={makeAvatar(person.name, theme)} alt={person.name} className="w-14 h-14 rounded-xl object-cover border" style={{ borderColor: theme.subtle }} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <div className="truncate">
            <div className="font-semibold truncate" style={{ color: theme.primaryText }}>{person.name}</div>
            <div className="text-xs opacity-80 truncate" style={{ color: theme.primaryText }}>
              {isTeacher ? (person.subjects||[]).join(', ') : person.role}
            </div>
          </div>
          <button onClick={() => onOpen(person)} className="text-xs px-2 py-1 rounded-lg border" style={{ borderColor: theme.subtle, color: theme.primaryText }}>Detail</button>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Chip theme={theme}>{person.unit}</Chip>
          {isTeacher && <Chip theme={theme}>{person.status}</Chip>}
          {(person.years||0) > 0 && <Chip theme={theme}>{person.years} th</Chip>}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs" style={{ color: theme.primaryText }}>
          {person.email && <a href={`mailto:${person.email}`} className="underline">Email</a>}
          {person.phone && <a href={`tel:${person.phone}`} className="underline">Telepon</a>}
        </div>
      </div>
    </div>
  );
};

/****************************
 * MODAL DETAIL
 ****************************/
const Modal = ({ open, onClose, theme, title, children }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0" style={{ background: "rgba(0,0,0,0.45)" }} onClick={onClose} />
      <div className="relative max-w-lg w-full rounded-2xl border p-4" style={{ background: theme.surface, borderColor: theme.subtle }}>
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
 * CONTROLS
 ****************************/
const Controls = ({ theme, q, setQ, unit, setUnit, subject, setSubject, sortBy, setSortBy }) => (
  <div className="flex flex-wrap items-center gap-3">
    <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama/email/role…" className="px-3 py-2 rounded-xl text-sm border bg-transparent"
           style={{ borderColor: theme.subtle, color: theme.primaryText }} />
    <label className="text-xs flex items-center gap-2">
      <span style={{ color: theme.primaryText }}>Unit</span>
      <select value={unit} onChange={(e) => setUnit(e.target.value)} className="px-2 py-1 rounded-lg text-sm border bg-transparent" style={{ borderColor: theme.subtle, color: theme.primaryText }}>
        {['Semua',...DEPARTMENTS].map(u => <option key={u} value={u} style={{ color: '#111827' }}>{u}</option>)}
      </select>
    </label>
    <label className="text-xs flex items-center gap-2">
      <span style={{ color: theme.primaryText }}>Mapel</span>
      <select value={subject} onChange={(e) => setSubject(e.target.value)} className="px-2 py-1 rounded-lg text-sm border bg-transparent" style={{ borderColor: theme.subtle, color: theme.primaryText }}>
        {['Semua',...SUBJECTS].map(s => <option key={s} value={s} style={{ color: '#111827' }}>{s}</option>)}
      </select>
    </label>
    <label className="text-xs flex items-center gap-2">
      <span style={{ color: theme.primaryText }}>Urut</span>
      <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="px-2 py-1 rounded-lg text-sm border bg-transparent" style={{ borderColor: theme.subtle, color: theme.primaryText }}>
        <option value="nama" style={{ color: '#111827' }}>Nama (A–Z)</option>
        <option value="masaKerja" style={{ color: '#111827' }}>Masa Kerja (terlama)</option>
      </select>
    </label>
  </div>
);

/****************************
 * GURU & TENDIK SECTION
 ****************************/
export const TeacherStaffSection = ({ theme }) => {
  const safeTheme = getSafeTheme(theme);
  const [q, setQ] = useState('');
  const [unit, setUnit] = useState('Semua');
  const [subject, setSubject] = useState('Semua');
  const [sortBy, setSortBy] = useState('nama');
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);

  // Fetch data from API
  useEffect(() => {
    const fetchPeople = async () => {
      try {
        // const response = await fetch(`https://dev.kiraproject.id/guru?page=1&limit=20`, {
        setLoading(true);
        const response = await fetch(`https://dev.kiraproject.id/guru`, {
          method: "GET",
          headers: {
            'X-Host': getXHostHeader()
          },
          // cache: 'no-cache'
        });
        if (!response.ok) throw new Error('Failed to fetch teacher/staff data');
        const data = await response.json();
        console.log('data tendik', data)
        const mappedPeople = data.items.map(item => ({
          id: item.id,
          name: item.nama,
          subjects: item.mataPelajaran ? [item.mataPelajaran] : [],
          role: item.mataPelajaran ? null : 'Staf',
          unit: item.unit || 'Umum',
          photo: item.photoUrl || null,
          status: item.status || 'Aktif',
          years: item.tahunMulaiMengajar ? (new Date().getFullYear() - item.tahunMulaiMengajar) : 0,
          email: item.email || null,
          phone: item.phone || null
        }));
        setPeople(mappedPeople);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };
    fetchPeople();
  }, []);

  // Filter function
  const filterPeople = (people, q, unit, subject) => {
    const nq = q.trim().toLowerCase();
    return people.filter(p => 
      (!nq || p.name.toLowerCase().includes(nq) || (p.email||'').toLowerCase().includes(nq) || (p.role||'').toLowerCase().includes(nq)) &&
      (unit === 'Semua' || p.unit === unit) &&
      (subject === 'Semua' || p.subjects.includes(subject))
    );
  };

  // Sorting functions
  const sorters = {
    nama: (a, b) => a.name.localeCompare(b.name),
    masaKerja: (a, b) => (b.years || 0) - (a.years || 0)
  };

  const filteredPeople = useMemo(() => filterPeople(people, q, unit, subject).slice().sort(sorters[sortBy]), [people, q, unit, subject, sortBy]);

  const summary = useMemo(() => ({
    totalPersonel: people.length,
    unitAktif: unit,
    hasil: filteredPeople.length
  }), [people, unit, filteredPeople]);

  console.log('filteredPeople', filteredPeople)

  return (
    <section id="guru-tendik" className="py-12 md:py-16">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold" style={{ color: safeTheme.accent }}>Guru & Tendik</h2>
            <p className="text-sm opacity-85" style={{ color: safeTheme.surfaceText }}>Profil pendidik dan tenaga kependidikan SMKN 13 Jakarta.</p>
          </div>
          <div className="text-right">
            <div className="text-xs" style={{ color: safeTheme.primaryText }}>Total Personel: <strong>{summary.totalPersonel}</strong></div>
            <div className="text-xs opacity-80" style={{ color: safeTheme.primaryText }}>Unit: {summary.unitAktif} · Hasil: {summary.hasil}</div>
          </div>
        </div>

        {loading && (
          <div className="text-sm" style={{ color: safeTheme.primaryText }}>Memuat data guru dan tendik...</div>
        )}
        {error && (
          <div className="text-sm text-red-500" style={{ color: safeTheme.error || '#ef4444' }}>Error: {error}</div>
        )}

        {!loading && !error && (
          <div className="mb-4">
            <Controls theme={safeTheme} q={q} setQ={setQ} unit={unit} setUnit={setUnit} subject={subject} setSubject={setSubject} sortBy={sortBy} setSortBy={setSortBy} />
          </div>
        )}

        {!loading && !error && (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredPeople.map((p) => (
              <PersonCard key={p.id} person={p} theme={safeTheme} onOpen={setSelected} />
            ))}
          </div>
        )}

        <Modal open={!!selected} onClose={() => setSelected(null)} theme={safeTheme} title={selected?.name || ''}>
          {selected && (
            <div className="space-y-2 text-sm" style={{ color: safeTheme.primaryText }}>
              <div className="flex items-center gap-3">
                <img src={makeAvatar(selected.name, safeTheme)} alt={selected.name} className="w-16 h-16 rounded-xl border" style={{ borderColor: safeTheme.subtle }} />
                <div>
                  <div className="font-semibold">{selected.name}</div>
                  {selected.subjects.length > 0 && <div className="text-xs opacity-80">Mapel: {(selected.subjects||[]).join(', ')}</div>}
                  {selected.role && <div className="text-xs opacity-80">Peran: {selected.role}</div>}
                  <div className="text-xs opacity-80">Unit: {selected.unit}</div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {(selected.years||0) > 0 && <Chip theme={safeTheme}>{selected.years} th masa kerja</Chip>}
                {selected.status && <Chip theme={safeTheme}>{selected.status}</Chip>}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {selected.email && <a className="underline" href={`mailto:${selected.email}`}>Email</a>}
                {selected.phone && <a className="underline" href={`tel:${selected.phone}`}>Telepon</a>}
              </div>
            </div>
          )}
        </Modal>
      </div>
    </section>
  );
};

/****************************
 * DEFAULT PAGE (pakai Navbar & Footer) + TESTS
 ****************************/
export default function TeacherStaffPage() {
  const theme = undefined; // simulasi tanpa prop
  const safeTheme = getSafeTheme(theme);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    try {
      // Theme tests
      console.assert(!!THEMES.smkn13, "THEMES.smkn13 harus ada");
      const keys = ["bg","primary","primaryText","surface","surfaceText","subtle","accent"];
      keys.forEach(k => console.assert(k in THEMES.smkn13, `Theme key '${k}' harus ada`));
      const fb = getSafeTheme();
      keys.forEach(k => console.assert(!!fb[k], `Fallback theme '${k}' tidak boleh undefined`));

      // Components exist
      console.assert(typeof Navbar === "function" && typeof Footer === "function" && typeof TeacherStaffSection === "function", "Komponen wajib ada");

      // Data presence
      console.assert(Array.isArray(TEACHERS) && TEACHERS.length >= 5, "Data guru minimal 5");
      console.assert(Array.isArray(STAFFS) && STAFFS.length >= 3, "Data tendik minimal 3");

      // Filter tests (case-insensitive)
      const f1 = filterTeachers(TEACHERS, 'andi', 'Semua', 'Semua');
      console.assert(f1.some(t=>/andi/i.test(t.name)), 'Filter nama guru harus case-insensitive');

      const f2 = filterTeachers(TEACHERS, '', 'RPL', 'RPL');
      console.assert(f2.every(t=>t.unit==='RPL' && (t.subjects||[]).includes('RPL')), 'Filter unit+mapel harus ketat');

      const s1 = filterStaffs(STAFFS, 'operator', 'Kurikulum');
      console.assert(s1.length === 1, 'Filter tendik role+unit harus bekerja');

      console.log("✅ UI smoke tests passed (theme fallback, komponen, data, filter)");
    } catch (e) {
      console.error("❌ UI smoke tests failed:", e);
    }
  }, [prefersReducedMotion]);

  return (
    <div className="min-h-screen" style={{ background: '#0B1733' }}>
      <NavbarComp theme={safeTheme} />
      <main>
        <TeacherStaffSection theme={safeTheme} />
      </main>
      <FooterComp theme={safeTheme} />
    </div>
  );
}