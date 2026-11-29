export type ThemeMode = "dark" | "light";

export const THEME_STORAGE_KEY = "hm-portfolio-theme";
export const DEFAULT_THEME: ThemeMode = "dark";
export const THEME_COLORS: Record<ThemeMode, string> = {
  dark: "#180E1A",
  light: "#EEF4E6",
};

export function parseThemeMode(value: unknown): ThemeMode | null {
  if (value === "dark" || value === "light") {
    return value;
  }
  return null;
}

export function resolveInitialTheme(options: {
  storedTheme?: unknown;
  systemPrefersLight?: boolean;
}): ThemeMode {
  const parsed = parseThemeMode(options.storedTheme);
  if (parsed) return parsed;
  if (options.systemPrefersLight) return "light";
  return DEFAULT_THEME;
}

export function getNextTheme(current: ThemeMode): ThemeMode {
  return current === "dark" ? "light" : "dark";
}

export function getContrastBandTheme(rootTheme: ThemeMode): ThemeMode {
  return rootTheme === "dark" ? "light" : "dark";
}

export function applyThemeToDocument(theme: ThemeMode, root?: HTMLElement | null): void {
  const target = root ?? (typeof document !== "undefined" ? document.documentElement : null);
  if (!target) return;
  target.setAttribute("data-theme", theme);
  target.classList.toggle("dark", theme === "dark");
  target.style.colorScheme = theme;

  if (typeof document !== "undefined") {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", THEME_COLORS[theme]);
    }
  }
}

export function getThemeInitScript(): string {
  return `(function(){try{var k=${JSON.stringify(
    THEME_STORAGE_KEY
  )};var s=window.localStorage.getItem(k);var sys=window.matchMedia&&window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";var t=(s==="dark"||s==="light")?s:sys;var r=document.documentElement;r.setAttribute("data-theme",t);r.classList.toggle("dark",t==="dark");r.style.colorScheme=t;var m=document.querySelector('meta[name="theme-color"]');if(m){m.setAttribute("content",t==="light"?"${THEME_COLORS.light}":"${THEME_COLORS.dark}");}}catch(e){}})();`;
}
