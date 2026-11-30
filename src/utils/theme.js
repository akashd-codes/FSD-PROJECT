export const THEME_STORAGE_KEY = "codepilot_theme";

export const getStoredTheme = () => {
  const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
  return storedTheme === "Dark" ? "Dark" : "Light";
};

export const applyTheme = (theme) => {
  const normalizedTheme = theme === "Dark" ? "Dark" : "Light";
  document.documentElement.dataset.theme =
    normalizedTheme.toLowerCase();
};

export const saveTheme = (theme) => {
  const normalizedTheme = theme === "Dark" ? "Dark" : "Light";
  window.localStorage.setItem(THEME_STORAGE_KEY, normalizedTheme);
  applyTheme(normalizedTheme);
};
