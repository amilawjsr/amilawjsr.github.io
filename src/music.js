/* Background music. It tries to start with the page. Browsers usually hold sound back
   until the first touch or key, so in that case the first one starts it.
   A visitor who turns it off stays in silence for that visit. The next visit begins with music again. */
const recall = (store, key) => { try { return store.getItem(key); } catch { return null; } };
const keep = (store, key, value) => { try { store.setItem(key, value); } catch { /* private mode */ } };


/* The piece has no end. Its last chord rings for some seconds, and `again` is the moment inside that echo when the beginning rises under it.
   Two players take turns. The fade is in the recording itself, because iPhones do not let a page change the volume. */
export function startMusic(button) {
  const again = Number(button.dataset.again) || Infinity, players = [new Audio(), new Audio()];
  let track = players[0], wanted = recall(sessionStorage, 'music') !== 'off', begun = false, primed = false, watch = 0;
  for (const p of players) { p.volume = 0.6; p.preload = 'none'; p.src = button.dataset.src; } if (wanted) track.preload = 'auto';
  const rest = () => players.find((p) => p !== track);
  const show = () => {
    const on = !track.paused;
    button.setAttribute('aria-pressed', on);
    button.setAttribute('aria-label', `Background music: ${button.dataset.title}`);
    button.title = `${on ? 'Pause' : 'Play'} music: ${button.dataset.title}`;
  };
  // the second player needs the same permission as the first, so it says one silent word while the visitor is touching the page
  function prime() { const p = rest(); if (primed || !p.paused) return; primed = true; p.muted = true; p.play().then(() => { if (p !== track) { p.pause(); p.currentTime = 0; } p.muted = false; }, () => { p.muted = false; primed = false; }); }
  function round() { // once more from the beginning, while the last chord is still in the air
    if (track.paused || track.currentTime < again) return;
    const last = track, next = rest(); if (!next.paused && !next.muted) return; next.muted = false; next.currentTime = 0; track = next;
    next.play().catch(() => { track = last; }); show();
  }
  function play() {
    if (!begun) { // carry on from where the previous page stopped
      begun = true;
      const at = Number(recall(sessionStorage, 'music-at')) || 0, first = track;
      if (at && at < again) first.addEventListener('loadedmetadata', () => { first.currentTime = at; }, { once: true });
    }
    clearInterval(watch); watch = setInterval(round, 60);
    return track.play();
  }
  const stop = () => { clearInterval(watch); for (const p of players) p.pause(); };
  const GESTURES = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'];
  const wake = (e) => { if (button.contains(e.target)) return; if (wanted) { play().then(disarm, () => {}); prime(); } };
  const arm = () => GESTURES.forEach((g) => addEventListener(g, wake, true));
  const disarm = () => GESTURES.forEach((g) => removeEventListener(g, wake, true));
  button.addEventListener('click', () => {
    disarm();
    wanted = track.paused;
    keep(sessionStorage, 'music', wanted ? 'on' : 'off');
    if (wanted) { play().catch(show); prime(); } else stop();
  });
  for (const p of players) {
    ['play', 'pause', 'error'].forEach((n) => p.addEventListener(n, show));
    p.addEventListener('ended', () => { if (p === track && wanted) { p.currentTime = 0; p.play().catch(show); } }); // if the other one could not begin
  }
  addEventListener('pagehide', () => { if (begun) keep(sessionStorage, 'music-at', track.currentTime); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else if (wanted) play().catch(arm); });
  show(); button.hidden = false;
  // `held` tells whether the browser is waiting for a touch before it allows sound
  let held = Promise.resolve(false);
  if (wanted) { arm(); held = play().then(() => { disarm(); addEventListener('pointerdown', prime, { once: true, capture: true }); return false; }, (e) => e.name === 'NotAllowedError'); }
  return { held, get paused() { return track.paused; }, get currentTime() { return track.currentTime; } };
}
