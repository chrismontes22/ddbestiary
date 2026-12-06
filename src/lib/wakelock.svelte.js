import { settings } from './settings.svelte.js';

/** "Keep screen on" — Screen Wake Lock API (Chrome/Edge/Safari 16.4+/Firefox 126+). */
export const wake = $state({
  supported: typeof navigator !== 'undefined' && 'wakeLock' in navigator,
  active: false,
});

let sentinel = null;
let pending = false;

async function acquire() {
  if (!wake.supported || sentinel || pending || document.visibilityState !== 'visible') return;
  pending = true;
  try {
    const s = await navigator.wakeLock.request('screen');
    if (!settings.keepAwake) {
      await s.release();
      return;
    }
    sentinel = s;
    wake.active = true;
    s.addEventListener('release', () => {
      if (sentinel === s) sentinel = null;
      wake.active = false;
    });
  } catch {
    wake.active = false; // e.g. battery saver, or the browser wants a tap first
  } finally {
    pending = false;
  }
}

async function release() {
  const s = sentinel;
  sentinel = null;
  wake.active = false;
  if (s) await s.release().catch(() => {});
}

if (wake.supported) {
  $effect.root(() => {
    $effect(() => {
      if (settings.keepAwake) acquire();
      else release();
    });
  });
  // The lock is dropped whenever the tab is hidden; take it back on return.
  document.addEventListener('visibilitychange', () => {
    if (settings.keepAwake && document.visibilityState === 'visible') acquire();
  });
  // Some browsers only grant it after a tap — retry on interaction.
  document.addEventListener('pointerdown', () => {
    if (settings.keepAwake && !wake.active) acquire();
  }, { passive: true });
}
