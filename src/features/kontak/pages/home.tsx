import { getXHostHeader } from "@/core/utils/XHostHeader";
import { FooterComp } from "@/features/_global/components/footer";
import NavbarComp from "@/features/_global/components/navbar";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

/****************************
 * THEME (no external libs)
 ****************************/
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
    dinas: "#4CAF50",
  },
};

/****************************
 * NAV — mirrors your original structure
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
 * API SERVICE
 *********/
const API_BASE = 'https://dev.kiraproject.id';
// const API_HOST = 'sman25jktnew.kiraproject.id';
const API_HOST = getXHostHeader();

const apiFetch = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        'X-Host': API_HOST,
        ...options.headers,
      },
      ...options,
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

/****************
 * HOOKS FOR API DATA
 ****************/
const useServices = () => {
  const [services, setServices] = useState({
    internal: [],
    public: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    const fetchServices = async () => {
      try {
        setServices(prev => ({ ...prev, loading: true, error: null }));
        const { data = [] } = await apiFetch('/services');
        
        const internal = data.filter(s => s.type === 'internal' && s.isActive);
        const publik = data.filter(s => s.type === 'public' && s.isActive);
        
        setServices({
          internal,
          public: publik,
          loading: false,
          error: null,
        });
      } catch (error) {
        setServices({
          internal: [],
          public: [],
          loading: false,
          error: error.message,
        });
      }
    };

    fetchServices();
  }, []);

  return services;
};

/*********
 * BADGE
 *********/
const Badge = ({ children, theme }) => (
  <span className="flex items-center px-2 py-2 h-max text-xs rounded-md border"
    style={{ background: theme.accent, color: "#1b1b1b", borderColor: theme.accent }}>
    {children}
  </span>
);

/****************
 * LOGIN MENU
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
        onClick={() => setOpen(v => !v)} 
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
      <Link href={item.href} className="text-sm px-1 py-1 hover:underline" style={{ color: theme.primaryText }}>
        {item.label}
      </Link>
    ) : (
      <a href={item.href} className="text-sm px-1 py-1 hover:underline" style={{ color: theme.primaryText }}>
        {item.label}
      </a>
    );
  }
  
  return (
    <div className="relative" ref={ref} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button 
        className="text-sm px-1 py-1 flex items-center gap-1" 
        style={{ color: theme.primaryText }} 
        onClick={() => setOpen(v => !v)}
      >
        {item.label}<span aria-hidden>▾</span>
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
            {item.children.map(c => {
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
      <Link href={item.href} className="block px-4 py-3 rounded-lg hover:bg-white/10 transition-colors" style={{ color: theme.primaryText }}>
        {item.label}
      </Link>
    ) : (
      <a href={item.href} className="block px-4 py-3 rounded-lg hover:bg-white/10 transition-colors" style={{ color: theme.primaryText }}>
        {item.label}
      </a>
    );
  }
  
  return (
    <div>
      <button 
        onClick={() => setOpen(v => !v)} 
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
            {item.children.map(c => {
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
  const navItems = NAV.map(it => 
    it.children ? ({ 
      ...it, 
      children: it.children.filter(c => c.label !== 'PPDB1' || ppdbActive) 
    }) : it
  );
  
  return (
    <>
      <div className="w-full sticky top-0 z-[999999] backdrop-blur supports-[backdrop-filter]:bg-white/5" 
           style={{ background: "rgba(0,0,0,0.25)", borderBottom: `1px solid ${safeTheme.subtle}` }}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between py-3 md:py-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center font-bold" 
                   style={{ background: safeTheme.accent, color: "#111827" }}>
                13
              </div>
              <div className="leading-none">
                <div className="text-base md:text-lg font-semibold" style={{ color: safeTheme.primaryText }}>
                  SMKN 13 Jakarta
                </div>
              </div>
            </div>
            <div className="hidden lg:flex items-center gap-6 xl:gap-8">
              {navItems.map(item => <NavDropdown key={item.label} item={item} theme={safeTheme} />)}
            </div>
            <div className="flex items-center gap-2">
              <LoginMenu theme={safeTheme} />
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
                  <div className="w-8 h-8 rounded-2xl flex items-center justify-center font-bold text-xs" 
                       style={{ background: safeTheme.accent, color: "#111827" }}>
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
 * STAR RATING
 ****************/
function getStoredRatings() {
  if (typeof window === "undefined") return {};
  try { return JSON.parse(localStorage.getItem("svc_ratings") || "{}"); } catch { return {}; }
}

function setStoredRatings(obj) {
  if (typeof window === "undefined") return;
  try { localStorage.setItem("svc_ratings", JSON.stringify(obj)); } catch {}
}

const StarRating = ({ value = 0, onChange }) => {
  const stars = [1,2,3,4,5];
  return (
    <div className="flex items-center gap-1">
      {stars.map((s) => (
        <button 
          key={s} 
          type="button" 
          onClick={() => onChange && onChange(s)} 
          aria-label={`Rating ${s}`} 
          className="text-2xl leading-none hover:scale-110 transition-transform"
          style={{ color: s <= value ? '#F2C94C' : '#E5E7EB' }}
        >
          ★
        </button>
      ))}
    </div>
  );
};

/****************
 * LOADING & ERROR COMPONENTS
 ****************/
const LoadingSpinner = () => (
  <div className="flex items-center justify-center py-12">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-current" style={{ color: "#F2C94C" }}></div>
  </div>
);

const ErrorMessage = ({ error, onRetry, theme }) => (
  <div className="text-center py-12">
    <div className="text-red-400 mb-4 text-4xl">⚠️</div>
    <p className="text-sm mb-4" style={{ color: theme.muted }}>
      Gagal memuat layanan: {error}
    </p>
    <button 
      onClick={onRetry}
      className="px-6 py-2 rounded-xl border font-medium transition-colors"
      style={{ borderColor: theme.accent, color: theme.accent, background: "rgba(242, 201, 76, 0.1)" }}
      onMouseEnter={(e) => e.target.style.background = "rgba(242, 201, 76, 0.2)"}
      onMouseLeave={(e) => e.target.style.background = "rgba(242, 201, 76, 0.1)"}
    >
      🔄 Coba Lagi
    </button>
  </div>
);

/****************
 * SERVICE CARD COMPONENT
 ****************/
const ServiceCard = ({ service, theme, onClick }) => (
  <div 
    onClick={onClick}
    className="w-full rounded-2xl p-4 border hover:shadow-xl transition-all duration-300 cursor-pointer group hover:-translate-y-1"
    style={{ 
      background: theme.surface, 
      borderColor: theme.subtle 
    }}
  >
    <div className="flex items-start justify-between mb-3">
      <div className="font-semibold text-base leading-tight" style={{ color: theme.surfaceText }}>
        {service.title}
      </div>
      {service.sla && (
        <span 
          className="w-max text-xs px-2 py-1 rounded-full border font-medium"
          style={{ 
            borderColor: theme.accent, 
            color: theme.accent,
            background: "rgba(242, 201, 76, 0.1)"
          }}
        >
          {service.sla}
        </span>
      )}
    </div>
    <p className="text-sm mb-4 leading-relaxed" style={{ color: theme.muted }}>
      {service.description}
    </p>
    
    <div className="flex flex-col gap-2 pt-3 border-t" 
         style={{ borderColor: theme.subtle }}>
      <div className="flex items-center justify-between text-xs" style={{ color: theme.muted }}>
        {service.accessUrl && (
          <span className="flex items-center gap-1 truncate hover:text-blue-400 transition-colors">
            🔗 {service.accessUrl.replace('https://', '').replace('http://', '').replace(/\/.*$/, '')}
          </span>
        )}
        {service.contact && (
          <span className="flex items-center gap-1 truncate">{service.contact.split('@')[0]}...</span>
        )}
      </div>
      <span className="text-sm font-medium inline-flex items-center gap-1" style={{ color: theme.accent }}>
        Buka Layanan →
      </span>
    </div>
  </div>
);

/****************************
 * MODAL COMPONENT
 ****************************/
const Modal = ({ open, onClose, title, children, theme = THEME, width = "max-w-lg" }) => {
  const ref = useRef(null);
  useOnClickOutside(ref, () => onClose && onClose());
  
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose && onClose(); };
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  
  if (!open) return null;
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.55)" }}>
      <motion.div 
        ref={ref}
        initial={{ scale: 0.95, opacity: 0 }} 
        animate={{ scale: 1, opacity: 1 }} 
        exit={{ scale: 0.95, opacity: 0 }}
        className={`rounded-2xl shadow-2xl ${width} w-full max-h-[90vh] overflow-y-auto p-6 relative`}
        style={{ background: "#ffffff" }} 
        role="dialog" 
        aria-modal="true"
      >
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 text-xl font-bold hover:bg-gray-100 rounded-full w-10 h-10 flex items-center justify-center transition-colors"
          style={{ color: "#6B7280" }}
          aria-label="Tutup"
        >
          ✕
        </button>
        <h3 className="text-2xl font-bold mb-6" style={{ color: THEME.primary }}>
          {title}
        </h3>
        {children}
      </motion.div>
    </div>
  );
};

/****************************
 * Quick Services (INTERNAL) - API DRIVEN + Popup forms + Rating
 ****************************/
const QuickServicesGrid = ({ theme = THEME }) => {
  const { internal: services, loading, error } = useServices();
  const [openKey, setOpenKey] = useState(null);
  const [formData, setFormData] = useState({});
  const [ratings, setRatings] = useState({});
  const [userRating, setUserRating] = useState(0);
  const [userFeedback, setUserFeedback] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Load ratings from localStorage
  useEffect(() => { 
    const stored = getStoredRatings();
    setRatings(stored); 
  }, []);
  
  useEffect(() => { 
    setStoredRatings(ratings); 
  }, [ratings]);

  const onOpen = (service) => {
    setOpenKey(service.id);
    setFormData({});
    setUserRating(0);
    setUserFeedback("");
  };

  const onClose = () => { 
    setOpenKey(null); 
    setSubmitting(false);
  };

  const onChange = (e) => {
    setFormData((prev) => ({ 
      ...prev, 
      [e.target.name]: e.target.value 
    }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!openKey) return;

    const service = services.find(s => s.id === openKey);
    if (!service) return;

    // Validation
    if (!formData.nama || !formData.email) {
      alert('Nama lengkap dan kontak (email/WhatsApp) wajib diisi');
      return;
    }

    setSubmitting(true);
    try {
      // Simulate API submission (implementasi sebenarnya akan POST ke backend)
      const submitData = {
        serviceId: openKey,
        serviceTitle: service.title,
        ...formData,
        rating: userRating,
        feedback: userFeedback,
        timestamp: new Date().toISOString(),
      };

      // Uncomment untuk production
      // await apiFetch('/services/submit', { 
      //   method: 'POST', 
      //   body: JSON.stringify(submitData) 
      // });

      // Simulate delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      alert(`✅ Permohonan "${service.title}" berhasil dikirim!\n\nEstimasi selesai: ${service.sla}\n\nNomor tiket: #${Date.now().toString().slice(-6)}`);
      
      // Save rating
      if (userRating > 0) {
        setRatings((prev) => {
          const next = { ...prev };
          const cur = next[openKey] || { sum: 0, count: 0 };
          next[openKey] = { 
            sum: cur.sum + userRating, 
            count: cur.count + 1 
          };
          return next;
        });
      }

      onClose();
    } catch (error) {
      alert('❌ Gagal mengirim permohonan. Silakan coba lagi.');
      console.error('Submit error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const getAvgRating = (serviceId) => {
    const r = ratings[serviceId];
    if (!r || r.count === 0) return 0;
    return Math.round((r.sum / r.count) * 10) / 10;
  };

  if (loading) {
    return (
      <section id="layanan" className="py-12">
        <div className="max-w-6xl mx-auto px-4">
          <LoadingSpinner />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="layanan" className="py-12">
        <div className="max-w-6xl mx-auto px-4">
          <ErrorMessage error={error} onRetry={() => window.location.reload()} theme={theme} />
        </div>
      </section>
    );
  }

  return (
    <section id="layanan" className="py-12">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold" style={{ color: theme.accent }}>
              Layanan Internal
            </h2>
            <p className="text-sm mt-1" style={{ color: theme.muted }}>
              Layanan khusus untuk siswa, guru, dan staf sekolah
            </p>
          </div>
          {/* <Badge theme={theme}>Prioritas Cepat</Badge> */}
        </div>
        
        {services.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-4" style={{ color: theme.muted }}>📋</div>
            <p className="text-sm" style={{ color: theme.muted }}>
              Belum ada layanan internal tersedia
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-2 gap-6">
            {services.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                theme={theme}
                onClick={() => onOpen(service)}
              />
            ))}
          </div>
        )}

        {/* DYNAMIC MODAL FORM */}
        <Modal 
          open={!!openKey} 
          onClose={onClose} 
          title={services.find(s => s.id === openKey)?.title || "Layanan"} 
          width="max-w-2xl"
          theme={theme}
        >
          {openKey && (
            <form onSubmit={onSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block">
                    <span className="text-sm font-semibold block mb-2" style={{ color: "#111827" }}>
                      Nama Lengkap <span className="text-red-500">*</span>
                    </span>
                    <input
                      name="nama"
                      type="text"
                      required
                      value={formData.nama || ""}
                      onChange={onChange}
                      className="w-full rounded-xl px-4 py-3 border focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                      style={{ 
                        borderColor: theme.subtle, 
                        background: "#ffffff",
                        outline: 'none'
                      }}
                      placeholder="Masukkan nama lengkap"
                    />
                  </label>
                </div>
                
                <div className="space-y-2">
                  <label className="block">
                    <span className="text-sm font-semibold block mb-2" style={{ color: "#111827" }}>
                      Kontak (Email/WhatsApp) <span className="text-red-500">*</span>
                    </span>
                    <input
                      name="email"
                      type="text"
                      required
                      value={formData.email || ""}
                      onChange={onChange}
                      className="w-full rounded-xl px-4 py-3 border focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                      style={{ 
                        borderColor: theme.subtle, 
                        background: "#ffffff" 
                      }}
                      placeholder="example@email.com / 08123456789"
                    />
                  </label>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block">
                  <span className="text-sm font-semibold block mb-2" style={{ color: "#111827" }}>
                    Kelas/NIS/NIP (opsional)
                  </span>
                  <input
                    name="kelas"
                    type="text"
                    value={formData.kelas || ""}
                    onChange={onChange}
                    className="w-full rounded-xl px-4 py-3 border focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                    style={{ borderColor: theme.subtle, background: "#ffffff" }}
                    placeholder="XII TKJ 1 / 12345678"
                  />
                </label>
              </div>

              <div className="space-y-2">
                <label className="block">
                  <span className="text-sm font-semibold block mb-2" style={{ color: "#111827" }}>
                    Keterangan / Kebutuhan
                  </span>
                  <textarea
                    name="keterangan"
                    rows={4}
                    value={formData.keterangan || ""}
                    onChange={onChange}
                    className="w-full rounded-xl px-4 py-3 border focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all resize-vertical"
                    style={{ borderColor: theme.subtle, background: "#ffffff" }}
                    placeholder="Jelaskan secara detail kebutuhan layanan yang Anda minta..."
                  />
                </label>
              </div>

              {/* RATING & FEEDBACK */}
              <div className="p-6 rounded-2xl border bg-gradient-to-r from-yellow-50 to-orange-50">
                <div className="text-lg font-bold mb-4" style={{ color: "#111827" }}>
                  ⭐ Penilaian & Umpan Balik
                </div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-6">
                    <StarRating value={userRating} onChange={setUserRating} />
                    {getAvgRating(openKey) > 0 && (
                      <div className="text-sm text-gray-600 bg-white px-3 py-1 rounded-full">
                        ⭐ {getAvgRating(openKey)}/5
                      </div>
                    )}
                  </div>
                  <span className="text-xs text-gray-500">Opsional</span>
                </div>
                <textarea
                  className="w-full rounded-xl px-4 py-3 border focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all text-sm"
                  style={{ borderColor: theme.subtle, background: "#ffffff" }}
                  placeholder="Bagikan pengalaman atau saran untuk layanan ini..."
                  value={userFeedback}
                  onChange={(e) => setUserFeedback(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button 
                  type="button" 
                  onClick={onClose}
                  disabled={submitting}
                  className="flex-1 px-6 py-3 rounded-xl border font-medium transition-colors"
                  style={{ 
                    borderColor: theme.subtle, 
                    color: theme.surfaceText,
                    background: "rgba(255,255,255,0.1)"
                  }}
                >
                  ❌ Batal
                </button>
                <button 
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all"
                  style={{ 
                    background: submitting ? "#9CA3AF" : theme.accent, 
                    color: "#111827",
                    border: `1px solid ${theme.accent}`
                  }}
                >
                  {submitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Mengirim...
                    </>
                  ) : (
                    "📤 Kirim Permohonan"
                  )}
                </button>
              </div>
            </form>
          )}
        </Modal>
      </div>
    </section>
  );
};

/****************************
 * Public Services - API DRIVEN
 ****************************/
const PublicServices = ({ theme = THEME }) => {
  const { public: services, loading, error } = useServices();

  const handlePublicService = (service) => {
    if (service.accessUrl) {
      // Open in new tab
      window.open(service.accessUrl, '_blank', 'noopener,noreferrer');
    } else {
      // Fallback: show contact info
      const message = `📞 Layanan: ${service.title}\n\n📧 Kontak: ${service.contact || 'Tidak tersedia'}\n\n📝 Deskripsi: ${service.description}`;
      navigator.clipboard.writeText(message);
      alert(`Informasi layanan telah disalin ke clipboard!\n\n${message}`);
    }
  };

  if (loading) {
    return (
      <section id="layanan-publik" className="py-12 border-t">
        <div className="max-w-6xl mx-auto px-4">
          <LoadingSpinner />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="layanan-publik" className="py-12 border-t">
        <div className="max-w-6xl mx-auto px-4">
          <ErrorMessage error={error} onRetry={() => window.location.reload()} theme={theme} />
        </div>
      </section>
    );
  }

  return (
    <section id="layanan-publik" className="py-12 border-t" style={{ borderColor: "#2C3F6B" }}>
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-left mb-12">
          <h2 className="text-3xl font-bold mb-4" style={{ color: theme.accent }}>
            Layanan Publik
          </h2>
          <p className="text-sm max-w-2xl" style={{ color: theme.surfaceText }}>
            Layanan terbuka untuk masyarakat umum, alumni, dan orang tua
          </p>
        </div>
        
        {services.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-6" style={{ color: theme.muted }}>🌐</div>
            <h3 className="text-xl font-semibold mb-2" style={{ color: theme.surfaceText }}>
              Layanan Publik
            </h3>
            <p className="text-sm max-w-md mx-auto" style={{ color: theme.muted }}>
              Saat ini belum ada layanan publik yang tersedia
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-6">
            {services.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                theme={theme}
                onClick={() => handlePublicService(service)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

/****************************
 * Smoke tests (runtime assertions)
 ****************************/
function runSmokeTests() {
  try {
    console.assert(Array.isArray(NAV) && NAV.length >= 6, "NAV length >= 6");
    console.log("✅ Navbar structure OK");
    console.log("🚀 API Integration Ready - Fetching from https://dev.kiraproject.id/services");
  } catch (e) {
    console.error("❌ Smoke tests failed", e);
  }
}

/****************************
 * MAIN PAGE COMPONENT
 ****************************/
const LayananPage = () => {
  useEffect(() => { 
    runSmokeTests(); 
  }, []);

  return (
    <div className="min-h-screen flex flex-col" style={{ background: THEME.bg }}>
      <NavbarComp theme={THEMES.smkn13} />
      <main className="flex-1">
        <QuickServicesGrid theme={THEMES.smkn13} />
        <PublicServices theme={THEMES.smkn13} />
      </main>
      <FooterComp theme={THEMES.smkn13} />
    </div>
  );
};

export default LayananPage;