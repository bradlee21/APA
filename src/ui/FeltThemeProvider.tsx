import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { FELT_THEMES, getDefaultFeltTheme, type FeltTheme } from "./feltThemes";
import { createTheme, type AppTheme } from "./theme";

type FeltThemeContextValue = {
  feltTheme: FeltTheme;
  appTheme: AppTheme;
  setFeltTheme: (theme: FeltTheme) => void;
};

const FeltThemeContext = createContext<FeltThemeContextValue | undefined>(undefined);

export const FELT_THEME_STORAGE_KEY = "feltThemeId";

export function FeltThemeProvider({ children }: { children: ReactNode }) {
  const [feltTheme, setFeltThemeState] = useState<FeltTheme>(getDefaultFeltTheme());

  useEffect(() => {
    let mounted = true;
    const loadTheme = async () => {
      try {
        const storedId = await AsyncStorage.getItem(FELT_THEME_STORAGE_KEY);
        if (!mounted) return;
        const found = FELT_THEMES.find((theme) => theme.id === storedId);
        if (found) setFeltThemeState(found);
      } catch {
        // Ignore storage errors and fall back to default.
      }
    };
    loadTheme();
    return () => {
      mounted = false;
    };
  }, []);

  const setFeltTheme = (theme: FeltTheme) => {
    setFeltThemeState(theme);
    AsyncStorage.setItem(FELT_THEME_STORAGE_KEY, theme.id).catch(() => undefined);
  };

  const appTheme = useMemo(() => createTheme(feltTheme), [feltTheme]);

  return (
    <FeltThemeContext.Provider value={{ feltTheme, appTheme, setFeltTheme }}>
      {children}
    </FeltThemeContext.Provider>
  );
}

export function useFeltTheme() {
  const context = useContext(FeltThemeContext);
  if (!context) {
    throw new Error("useFeltTheme must be used within FeltThemeProvider.");
  }
  return context;
}
