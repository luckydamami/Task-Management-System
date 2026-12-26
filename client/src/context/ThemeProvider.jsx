import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { THEME, VALID_THEMES } from "../constants/themeConstants.js";
import {
  createSystemThemeStore,
  readTheme,
  saveTheme,
  subscribeToThemeStorage,
} from "../utils/themeUtils.js";
import ThemeContext from "./ThemeContext.js";

const skipSubscription = () => () => {};

function ThemeProvider({ children }) {
  const [theme, setPreference] = useState(readTheme);
  const [systemTheme] = useState(createSystemThemeStore);
  const currentTheme = useRef(theme);
  const followSystem = theme === THEME.SYSTEM;
  const resolvedTheme = useSyncExternalStore(
    followSystem ? systemTheme.subscribe : skipSubscription,
    followSystem ? systemTheme.getSnapshot : () => theme,
  );

  const applyTheme = useCallback((preference) => {
    // Keep consecutive toggles in sync before React commits a batch.
    currentTheme.current = preference;
    setPreference(preference);
  }, []);

  const setTheme = useCallback(
    (preference) => {
      if (!VALID_THEMES.includes(preference)) return;

      applyTheme(preference);
      saveTheme(preference);
    },
    [applyTheme],
  );

  const toggleTheme = useCallback(() => {
    const current = currentTheme.current;
    const active = current === THEME.SYSTEM ? systemTheme.getSnapshot() : current;
    setTheme(active === THEME.DARK ? THEME.LIGHT : THEME.DARK);
  }, [setTheme, systemTheme]);

  useEffect(() => subscribeToThemeStorage(applyTheme), [applyTheme]);

  useLayoutEffect(() => {
    const root = document.documentElement;
    if (root.dataset.theme !== resolvedTheme) {
      root.dataset.theme = resolvedTheme;
    }

    // Let the loaded stylesheet control subsequent theme changes.
    root.style.removeProperty("color-scheme");
    root.style.removeProperty("background-color");
  }, [resolvedTheme]);

  const value = useMemo(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
      toggleTheme,
      isDark: resolvedTheme === THEME.DARK,
    }),
    [theme, resolvedTheme, setTheme, toggleTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export default ThemeProvider;
