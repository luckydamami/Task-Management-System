import {
  DARK_MODE_QUERY,
  THEME,
  THEME_STORAGE_KEY,
  VALID_THEMES,
} from "../constants/themeConstants.js";

export function readTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return VALID_THEMES.includes(saved) ? saved : THEME.SYSTEM;
  } catch {
    return THEME.SYSTEM;
  }
}

export function saveTheme(theme) {
  if (!VALID_THEMES.includes(theme)) return;

  try {
    const storage = window.localStorage;
    if (storage.getItem(THEME_STORAGE_KEY) !== theme) {
      storage.setItem(THEME_STORAGE_KEY, theme);
    }
  } catch {
    // The in-memory preference still works when storage is blocked or full.
  }
}

export function subscribeToThemeStorage(onChange) {
  function handleStorage(event) {
    if (event.key !== THEME_STORAGE_KEY && event.key !== null) return;

    try {
      if (event.storageArea !== window.localStorage) return;
    } catch {
      return;
    }

    // Read the latest value in case multiple tabs changed it in quick succession.
    onChange(readTheme());
  }

  window.addEventListener("storage", handleStorage);
  return () => window.removeEventListener("storage", handleStorage);
}

export function createSystemThemeStore() {
  const query = window.matchMedia?.(DARK_MODE_QUERY);

  return {
    getSnapshot: () => (query?.matches ? THEME.DARK : THEME.LIGHT),
    subscribe(onChange) {
      query?.addEventListener("change", onChange);
      return () => query?.removeEventListener("change", onChange);
    },
  };
}
