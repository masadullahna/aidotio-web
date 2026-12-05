import { useState, useEffect, useCallback, type FC, type ReactNode } from "react";
import { ThemeContext, type Theme } from "./ThemeContext";

const THEME_KEY = "aidotio_theme";

interface ThemeProviderProps {
  children: ReactNode;
}

/** Applies the theme to the document and persists the choice in localStorage. */
const ThemeProvider: FC<ThemeProviderProps> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>("system");
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("light");

  const applyResolvedTheme = useCallback((targetTheme: Theme) => {
    const isSystemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const effective: "light" | "dark" =
      targetTheme === "system" ? (isSystemDark ? "dark" : "light") : targetTheme;

    setResolvedTheme(effective);
    const root = document.documentElement;
    if (effective === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem(THEME_KEY) as Theme | null;
    const initial: Theme =
      saved === "light" || saved === "dark" || saved === "system" ? saved : "system";

    setThemeState(initial);
    applyResolvedTheme(initial);

    // Only follow OS changes while in 'system' mode; an explicit choice must not flip.
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => {
      const current = (localStorage.getItem(THEME_KEY) as Theme | null) || "system";
      if (current === "system") {
        applyResolvedTheme("system");
      }
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [applyResolvedTheme]);

  /** Updates, saves and applies the chosen theme. */
  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem(THEME_KEY, newTheme);
    applyResolvedTheme(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeProvider;
