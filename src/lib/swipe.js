/**
 * Svelte action: horizontal swipe → onprev / onnext.
 * Ignores swipes that start on scrollable/interactive elements or at the very
 * screen edges (where iOS/Android use edge-swipe for "back").
 */
export function swipe(node, options) {
  let opts = options;
  let x0 = 0;
  let y0 = 0;
  let t0 = 0;
  let tracking = false;

  function start(e) {
    tracking = false;
    if (!opts?.enabled || e.touches.length !== 1) return;
    const t = e.touches[0];
    if (t.clientX < 24 || t.clientX > innerWidth - 24) return;
    if (e.target.closest('input, select, textarea, dialog, .no-swipe')) return;
    x0 = t.clientX;
    y0 = t.clientY;
    t0 = Date.now();
    tracking = true;
  }

  function end(e) {
    if (!tracking) return;
    tracking = false;
    const t = e.changedTouches[0];
    const dx = t.clientX - x0;
    const dy = t.clientY - y0;
    if (Date.now() - t0 > 700) return;
    if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 2) return;
    if (window.getSelection?.().toString()) return;
    if (dx < 0) opts.onnext?.();
    else opts.onprev?.();
  }

  node.addEventListener('touchstart', start, { passive: true });
  node.addEventListener('touchend', end, { passive: true });
  return {
    update(o) { opts = o; },
    destroy() {
      node.removeEventListener('touchstart', start);
      node.removeEventListener('touchend', end);
    },
  };
}
