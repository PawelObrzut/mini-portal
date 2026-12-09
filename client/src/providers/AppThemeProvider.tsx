import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import type { PaletteMode } from "@mui/material";

import { createAppTheme } from "../theme";

const THEME_STORAGE_KEY = "mini-portal-theme";

type AppThemeContextValue = {
  mode: PaletteMode;
  toggleTheme: () => void;
};

const AppThemeContext = createContext<AppThemeContextValue | undefined>(
  undefined
);

export const useAppTheme = () => {
  const context = useContext(AppThemeContext);

  if (!context) {
    throw new Error("useAppTheme must be used within AppThemeProvider");
  }

  return context;
};

type AppThemeProviderProps = {
  children: ReactNode;
};

const getInitialThemeMode = (): PaletteMode =>
  localStorage.getItem(THEME_STORAGE_KEY) === "dark" ? "dark" : "light";

const AppThemeProvider = ({ children }: AppThemeProviderProps) => {
  const [mode, setMode] = useState<PaletteMode>(getInitialThemeMode);

  const theme = useMemo(() => createAppTheme(mode), [mode]);

  const toggleTheme = () => {
    setMode((current) => (current === "light" ? "dark" : "light"));
  };

  useEffect(() => {
    localStorage.setItem(THEME_STORAGE_KEY, mode);
  }, [mode]);

  const contextValue = useMemo(
    () => ({ mode, toggleTheme }),
    [mode]
  );

  return (
    <AppThemeContext.Provider value={contextValue}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </AppThemeContext.Provider>
  );
};

export default AppThemeProvider;
