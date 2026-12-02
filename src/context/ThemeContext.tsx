import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export interface Theme {
  background: string;
  white: string;
  ink: string;
  text: string;
  muted: string;
  light: string;

  primary: string;
  primaryDark: string;
  primarySoft: string;
  softPrimary: string;
  accent: string;

  blue: string;
  blueSoft: string;

  coral: string;
  coralSoft: string;

  orange: string;
  orangeSoft: string;

  green: string;
  greenSoft: string;

  success: string;
  successSoft: string;

  danger: string;
  dangerSoft: string;

  warning: string;
  warningSoft: string;

  input: string;

  border: string;
  divider: string;
  dark: string;
  everWhite: string;
}

interface ThemeContextType {
  isDarkMode: boolean;
  theme: Theme;
  toggleTheme: () => void;
  setDarkMode: (value: boolean) => void;
}

// ==========================================
// LIGHT THEME - SAME AS MOBILE
// ==========================================

const lightTheme: Theme = {
  background: "#F4F7FC",

  white: "#FFFFFF",
  everWhite: "#FFFFFF",

  ink: "#14213D",
  text: "#14213D",
  muted: "#5B6B85",
  light: "#8593A8",

  primary: "#0B3B8C",
  primaryDark: "#072A66",
  primarySoft: "#E6EEFA",
  softPrimary: "#E6EEFA",

  accent: "#F7931E",

  blue: "#1B65C7",
  blueSoft: "#E7F0FC",

  coral: "#C0392B",
  coralSoft: "#FCEAE8",

  orange: "#B45309",
  orangeSoft: "#FEF1E2",

  green: "#1E7B4C",
  greenSoft: "#E5F4EC",

  success: "#1E7B4C",
  successSoft: "#E5F4EC",

  danger: "#C0392B",
  dangerSoft: "#FCEAE8",

  warning: "#8A5A00",
  warningSoft: "#FFF6D6",

  input: "#FFFFFF",

  border: "#DCE3EE",
  divider: "#E9EEF5",

  dark: "#0A1630",
};

// ==========================================
// DARK THEME - SAME AS MOBILE
// ==========================================

const darkTheme: Theme = {
  background: "#0A1220",

  white: "#131D30",
  everWhite: "#FFFFFF",

  ink: "#EEF2F8",
  text: "#EEF2F8",
  muted: "#9AA8BF",
  light: "#7A8AA3",

  primary: "#3B7BE8",
  primaryDark: "#9CC3FF",
  primarySoft: "#18305A",
  softPrimary: "#18305A",

  accent: "#F7931E",

  blue: "#5BB4F0",
  blueSoft: "#102E44",

  coral: "#FF7A6E",
  coralSoft: "#3A1F24",

  orange: "#FFA94D",
  orangeSoft: "#3A2A17",

  green: "#5CC98F",
  greenSoft: "#143326",

  success: "#5CC98F",
  successSoft: "#143326",

  danger: "#FF7A6E",
  dangerSoft: "#3A1F24",

  warning: "#F5C451",
  warningSoft: "#3A3016",

  input: "#0F1A2B",

  border: "#26344D",
  divider: "#1C283D",

  dark: "#050A14",
};

// ==========================================
// STORAGE
// ==========================================

const STORAGE_KEY = "sp-support-theme";

// ==========================================
// THEME CONTEXT
// ==========================================

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// ==========================================
// APPLY THEME TO DOCUMENT
// ==========================================

const applyThemeToDocument = (theme: Theme, isDarkMode: boolean) => {
  if (typeof document === "undefined") return;

  const root = document.documentElement;

  root.classList.toggle("dark", isDarkMode);

  root.dataset.theme = isDarkMode ? "dark" : "light";

  root.style.colorScheme = isDarkMode ? "dark" : "light";

  Object.entries(theme).forEach(([key, value]) => {
    const cssVariable = `--theme-${key.replace(
      /[A-Z]/g,
      (letter) => `-${letter.toLowerCase()}`,
    )}`;

    root.style.setProperty(cssVariable, value);
  });
};

// ==========================================
// THEME PROVIDER
// ==========================================

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;

    try {
      return localStorage.getItem(STORAGE_KEY) === "dark";
    } catch {
      return false;
    }
  });

  const theme = isDarkMode ? darkTheme : lightTheme;

  useEffect(() => {
    applyThemeToDocument(theme, isDarkMode);

    try {
      localStorage.setItem(STORAGE_KEY, isDarkMode ? "dark" : "light");
    } catch {
      // Theme continues working if storage is unavailable.
    }
  }, [theme, isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  const setDarkMode = (value: boolean) => {
    setIsDarkMode(value);
  };

  const contextValue = useMemo(
    () => ({
      isDarkMode,
      theme,
      toggleTheme,
      setDarkMode,
    }),
    [isDarkMode, theme],
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};

// ==========================================
// CUSTOM THEME HOOK
// ==========================================

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }

  return context;
};
