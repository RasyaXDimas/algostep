/** 'light' or 'dark'; anything else = follow the device. public/theme.js applies the same rule before the first paint. */
export const THEME_KEY = 'algostep_theme';

// jsdom has no matchMedia.
const deviceIsDark = () => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;

function wantsDark(): boolean {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(THEME_KEY);
  } catch {
    // Blocked storage: follow the device.
  }
  return saved === 'dark' || (saved !== 'light' && deviceIsDark());
}

export function applyTheme(dark = wantsDark()): void {
  document.documentElement.classList.toggle('dark', dark);
  // One meta per device setting; both get the colour in use, so the browser bar matches a chosen theme too.
  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
    meta.content = dark ? '#0a0a0a' : '#ffffff';
  }
}

export function toggleTheme(): void {
  const dark = !document.documentElement.classList.contains('dark');
  try {
    // The same as the device means: follow the device again.
    if (dark === deviceIsDark()) localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
  } catch {
    // Blocked storage: the choice lasts until the page closes.
  }
  applyTheme(dark);
}
