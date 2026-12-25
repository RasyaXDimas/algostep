// Same rule as src/lib/theme.ts, loaded first so that the first paint already has the right colours.
// A file of its own because the server allows no scripts inside the page.
(function () {
  var theme = null;
  try {
    theme = localStorage.getItem('algostep_theme');
  } catch (blocked) {}
  var dark = theme === 'dark' || (theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
  document.querySelectorAll('meta[name="theme-color"]').forEach(function (meta) {
    meta.content = dark ? '#0a0a0a' : '#ffffff';
  });
  // The opening screen plays once per visit, and never for someone who asked for less motion.
  try {
    if (!sessionStorage.getItem('algostep_splash') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      sessionStorage.setItem('algostep_splash', '1');
      document.documentElement.classList.add('splash');
    }
  } catch (blocked) {}
})();
