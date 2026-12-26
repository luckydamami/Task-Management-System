export const THEME = Object.freeze({
  LIGHT: "light",
  DARK: "dark",
  SYSTEM: "system",
});

export const VALID_THEMES = Object.freeze(Object.values(THEME));
export const THEME_STORAGE_KEY = "flowpilot-theme";
export const DARK_MODE_QUERY = "(prefers-color-scheme: dark)";
