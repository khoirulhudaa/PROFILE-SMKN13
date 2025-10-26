// components/FooterComp.jsx
import { getXHostHeader } from "@/core/utils/XHostHeader"; // Import X-Host utility

const SITE_SINCE = Number.parseInt(
  (typeof process !== "undefined" && process.env && process.env.NEXT_PUBLIC_SITE_SINCE) || "2025",
  10
);

// Extended THEMES object with all schools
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
  sman25: {
    name: "SMAN 25 Jakarta",
    primary: "#457B9D",
    primaryText: "#ffffff",
    accent: "#F4A261",
    bg: "#E5E7EB",
    surface: "#ffffff",
    surfaceText: "#1F2937",
    subtle: "#9CA3AF",
    pop: "#DC2626",
  },
  sman65: {
    name: "SMAN 65 Jakarta",
    primary: "#2A9D8F",
    primaryText: "#ffffff",
    accent: "#E9C46A",
    bg: "#F4F4F4",
    surface: "#ffffff",
    surfaceText: "#264653",
    subtle: "#A3BFFA",
    pop: "#EF4444",
  },
  sman68: {
    name: "SMAN 68 Jakarta",
    primary: "#1F3B76",
    primaryText: "#ffffff",
    accent: "#F2C94C",
    bg: "#0B1733",
    surface: "#102347",
    surfaceText: "#ffffff",
    subtle: "#2C3F6B",
    pop: "#E63946",
  },
  sman78: {
    name: "SMAN 78 Jakarta",
    primary: "#6B7280",
    primaryText: "#ffffff",
    accent: "#FBBF24",
    bg: "#111827",
    surface: "#1F2937",
    surfaceText: "#F3F4F6",
    subtle: "#374151",
    pop: "#EF4444",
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

// Get theme key based on domain
const getThemeKey = () => {
  const hostname = typeof window !== "undefined" ? window.location.hostname : "";
  if (hostname.includes("smkn13jkt.kiraproject.id")) return "smkn13";
  if (hostname.includes("new.sman25-jkt.sch.id")) return "sman25";
  if (hostname.includes("new.sman65-jkt.sch.id")) return "sman65";
  if (hostname.includes("new.sman68-jkt.sch.id")) return "sman68";
  if (hostname.includes("new.sman78-jkt.sch.id")) return "sman78";
  return "smkn13"; // Fallback to default theme
};

// Apply theme globally (optional, if not already applied elsewhere)
if (typeof document !== "undefined") {
  const theme = THEMES[getThemeKey()];
  document.documentElement.style.cssText = Object.entries(theme)
    .map(([k, v]) => `--${k}: ${v};`)
    .join("");
}

export const FooterComp = ({ theme }) => {
  const themeKey = getThemeKey();
  const safeTheme = THEMES[themeKey] || THEMES.default;
  const now = new Date().getFullYear();
  const from = Number.isFinite(SITE_SINCE) ? SITE_SINCE : now;
  const yearLabel = from < now ? `${from} — ${now}` : `${now}`;

  // Determine logo number
  const logoNumber = themeKey === "smkn13" ? "13" : themeKey.replace("sman", "");

  // Determine school type for subtitle
  const schoolType = themeKey === "smkn13" ? "Sekolah Menengah Kejuruan Negeri" : "Sekolah Menengah Atas Negeri";

  return (
    <footer className="mt-8">
      <div
        className="max-w-7xl mx-auto px-4 py-10 border-t"
        style={{ borderColor: safeTheme.subtle }}
      >
        <div className="grid md:grid-cols-4 gap-6">
          <div className="md:col-span-2 w-full">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center font-bold"
                style={{ background: safeTheme.accent, color: "#111827" }}
              >
                {logoNumber}
              </div>
              <div>
                <div
                  className="text-base font-semibold"
                  style={{ color: safeTheme.primaryText }}
                >
                  {safeTheme.name}
                </div>
                <div
                  className="text-xs opacity-80"
                  style={{ color: safeTheme.primaryText }}
                >
                  {schoolType}
                </div>
              </div>
            </div>
            <p
              className="mt-3 text-sm opacity-85 w-[70%]"
              style={{ color: safeTheme.primaryText }}
            >
              Mewujudkan lulusan berkarakter, kompeten, dan siap kerja melalui lingkungan belajar yang modern dan inklusif.
            </p>
          </div>
          <div>
            <div
              className="text-sm font-semibold mb-2"
              style={{ color: safeTheme.primaryText }}
            >
              Tautan
            </div>
            <ul className="text-sm space-y-1" style={{ color: safeTheme.primaryText }}>
              <li>
                <a href="/sambutan" target="_blank">
                  Profil
                </a>
              </li>
              <li>
                <a href="/pengumuman" target="_blank">
                  Pengumuman
                </a>
              </li>
              <li>
                <a href="/galeri" target="_blank">
                  Galeri
                </a>
              </li>
              <li>
                <a href="/layanan" target="_blank">
                  Layanan
                </a>
              </li>
            </ul>
          </div>
          <div>
            <div
              className="text-sm font-semibold mb-2"
              style={{ color: safeTheme.primaryText }}
            >
              Alamat
            </div>
            <div
              className="text-sm opacity-85"
              style={{ color: safeTheme.primaryText }}
            >
              {themeKey === "smkn13"
                ? "Rawa Belong 2e, RT.7/RW.10, Palmerah, Kec. Palmerah, Kota Jakarta Barat, Daerah Khusus Ibukota Jakarta 11480"
                : "Jl. Example No. 1, Jakarta, Daerah Khusus Ibukota Jakarta"}
            </div>
          </div>
        </div>
        <div className="mt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div
            className="text-sm opacity-80"
            style={{ color: safeTheme.primaryText }}
          >
            © {yearLabel} — {safeTheme.name}. All rights reserved.
          </div>
          <div
            className="text-xs"
            style={{ color: safeTheme.primaryText }}
          >
            Powered by <span className="font-semibold">Xpresensi</span>
          </div>
        </div>
      </div>
    </footer>
  );
};