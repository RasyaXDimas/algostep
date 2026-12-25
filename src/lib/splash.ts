/** Lifts the opening screen (index.html, splash.css) once it has played and the app is behind it. A tap or a key does it sooner. */
export function endSplash(): void {
  const splash = document.getElementById('splash');
  if (!splash) return;
  const played = () => Promise.allSettled(splash.getAnimations({ subtree: true }).map((animation) => animation.finished));
  const leave = () => {
    removeEventListener('keydown', leave);
    splash.classList.add('leave');
    void played().then(() => splash.remove());
  };
  splash.addEventListener('click', leave);
  addEventListener('keydown', leave);
  void played().then(leave);
}
