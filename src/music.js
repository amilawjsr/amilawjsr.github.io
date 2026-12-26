/* Background music. It tries to start with the page. Browsers usually hold sound back
   until the first touch or key, so in that case the first one starts it.
   A visitor who turns it off stays in silence for that visit. The next visit begins with music again. */
const recall = (store, key) => { try { return store.getItem(key); } catch { return null; } };
const keep = (store, key, value) => { try { store.setItem(key, value); } catch { /* private mode */ } };

export function startMusic(button) {
  const track = new Audio();
  let wanted = recall(sessionStorage, 'music') !== 'off', begun = false;
  track.preload = wanted ? 'auto' : 'none'; track.loop = true; track.volume = 0.6; track.src = button.dataset.src;
  const show = () => {
    const on = !track.paused;
    button.setAttribute('aria-pressed', on);
    button.setAttribute('aria-label', `Background music: ${button.dataset.title}`);
    button.title = `${on ? 'Pause' : 'Play'} music: ${button.dataset.title}`;
  };
  function play() {
    if (!begun) { // carry on from where the previous page stopped
      begun = true;
      const at = Number(recall(sessionStorage, 'music-at')) || 0;
      if (at) track.addEventListener('loadedmetadata', () => { track.currentTime = at; }, { once: true });
    }
    return track.play();
  }
  const GESTURES = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'];
  const wake = (e) => { if (button.contains(e.target)) return; if (wanted) play().then(disarm, () => {}); };
  const arm = () => GESTURES.forEach((g) => addEventListener(g, wake, true));
  const disarm = () => GESTURES.forEach((g) => removeEventListener(g, wake, true));
  button.addEventListener('click', () => {
    disarm();
    wanted = track.paused;
    keep(sessionStorage, 'music', wanted ? 'on' : 'off');
    if (wanted) play().catch(show); else track.pause();
  });
  ['play', 'pause', 'error'].forEach((n) => track.addEventListener(n, show));
  addEventListener('pagehide', () => { if (begun) keep(sessionStorage, 'music-at', track.currentTime); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) track.pause(); else if (wanted) play().catch(arm); });
  show(); button.hidden = false;
  // `held` tells whether the browser is waiting for a touch before it allows sound
  track.held = Promise.resolve(false);
  if (wanted) { arm(); track.held = play().then(() => { disarm(); return false; }, (e) => e.name === 'NotAllowedError'); }
  return track;
}
