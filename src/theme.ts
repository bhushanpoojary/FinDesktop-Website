export function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  root.dataset.theme = next;
  try {
    localStorage.setItem('fd-theme', next);
  } catch {
    // Storage can be blocked; the theme still applies for this visit.
  }
}
