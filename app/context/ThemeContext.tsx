import { createContext, useContext } from "react";

/** User theme choice; 'system' follows the OS setting. */
export type Theme = "system" | "light" | "dark";

/** Theme state: the choice, the effective light/dark result, and a setter. */
export interface ThemeContextType {
  theme: Theme;
  resolvedTheme: "light" | "dark";
  setTheme: (theme: Theme) => void;
}

/** Holds the current theme state. */
export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

/** Returns the theme context; throws when used outside ThemeProvider. */
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
