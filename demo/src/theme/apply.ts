import type { ThemeState } from "../host/theme";
import { resolveTheme } from "./solve";

/**
 * Writes the theme's variables with transitions held off, so elements with a
 * `transition` class switch at once instead of fading from the previous theme.
 */
export function applyTheme(theme: ThemeState): void {
  const root = document.documentElement;
  root.classList.add("theme-switching");
  for (const [name, value] of Object.entries(resolveTheme(theme))) root.style.setProperty(name, value);
  root.setAttribute("data-theme", theme.mode);
  root.style.colorScheme = theme.mode;
  void root.offsetHeight;
  root.classList.remove("theme-switching");
}
