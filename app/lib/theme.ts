// which theme the site is wearing. "98" is the default and has no attribute;
// "ds" sets data-theme="ds" on <html>, which app/ds.css keys off. the choice
// is remembered in localStorage and applied before first paint by the inline
// script in app/layout.tsx (THEME_BOOT below), so there is no flash.

export type Theme = "98" | "ds";

export const THEME_KEY = "rj:theme";
export const SOUND_KEY = "rj:sound";
/** fired on window whenever the theme or the sound switch changes */
export const THEME_EVENT = "rj:theme";

export const THEME_BOOT = `try{if(localStorage.getItem("${THEME_KEY}")==="ds")document.documentElement.dataset.theme="ds"}catch(e){}`;

export function getTheme(): Theme {
  return document.documentElement.dataset.theme === "ds" ? "ds" : "98";
}

export function setTheme(theme: Theme) {
  if (theme === "ds") document.documentElement.dataset.theme = "ds";
  else delete document.documentElement.dataset.theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // private mode: the theme still holds for this page
  }
  window.dispatchEvent(new Event(THEME_EVENT));
}

export function soundOn(): boolean {
  try {
    return localStorage.getItem(SOUND_KEY) === "on";
  } catch {
    return false;
  }
}

export function setSound(on: boolean) {
  try {
    localStorage.setItem(SOUND_KEY, on ? "on" : "off");
  } catch {
    // nothing to remember it in
  }
  window.dispatchEvent(new Event(THEME_EVENT));
}
