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

/**
 * Svelte action for phone bottom sheets: pull the sheet down to close it.
 * Works from the grabber and header at any time, and from the content once it's
 * scrolled all the way to the top (so scrolling a long sheet still works).
 * Does nothing on wider screens, where the sheet is a centred dialog.
 */
export function dragToClose(node, options) {
  let opts = options;
  let state = 'idle'; // 'idle' → 'maybe' (finger down) → 'drag'
  let x0 = 0;
  let y0 = 0;
  let lastY = 0;
  let lastT = 0;
  let speed = 0; // px per ms, smoothed
  let scroller = null;
  let timer = 0;
  const dialog = node.closest('dialog');
  const phone = window.matchMedia('(max-width: 719px)');

  function setOffset(px) {
    node.style.transform = px ? 'translateY(' + px + 'px)' : '';
    dialog?.style.setProperty('--sheet-pull', String(Math.min(1, px / (node.offsetHeight || 1))));
  }

  function start(e) {
    state = 'idle';
    if (!opts?.enabled || !phone.matches || e.touches.length !== 1) return;
    // Dropdowns and text boxes keep their own touch behaviour
    if (e.target.closest('select, textarea, input:not([type=checkbox]):not([type=radio])')) return;
    const t = e.touches[0];
    scroller = e.target.closest('.sheet-body');
    x0 = t.clientX;
    y0 = lastY = t.clientY;
    lastT = e.timeStamp;
    speed = 0;
    state = 'maybe';
  }

  function move(e) {
    if (state === 'idle') return;
    const t = e.touches[0];
    if (state === 'maybe') {
      const dy = t.clientY - y0;
      const dx = t.clientX - x0;
      // Decide on the first movement (a scroll can't be cancelled once it has started).
      // Only a downward pull counts, and inside the content only when it's already at the top.
      if (dy <= 0 || Math.abs(dx) > dy || (scroller && scroller.scrollTop > 0)) {
        state = 'idle';
        return;
      }
      state = 'drag';
      y0 = lastY = t.clientY;
      lastT = e.timeStamp;
      node.style.transition = 'none';
    }
    if (e.cancelable) e.preventDefault();
    setOffset(Math.max(0, t.clientY - y0));
    const dt = e.timeStamp - lastT;
    if (dt > 0) speed = 0.7 * ((t.clientY - lastY) / dt) + 0.3 * speed;
    lastY = t.clientY;
    lastT = e.timeStamp;
  }

  function end(e) {
    if (state !== 'drag') {
      state = 'idle';
      return;
    }
    state = 'idle';
    const pulled = lastY - y0;
    const h = node.offsetHeight;
    // Pulled far enough, or a quick flick downwards (still moving when the finger lifted)
    const flick = speed > 0.5 && pulled > 30 && e.timeStamp - lastT < 120;
    const close = pulled > Math.min(130, h * 0.3) || flick;
    node.style.transition = 'transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1)';
    if (close) {
      setOffset(h + 24);
      timer = setTimeout(() => opts?.onclose?.(), 200);
    } else {
      setOffset(0);
    }
  }

  node.addEventListener('touchstart', start, { passive: true });
  node.addEventListener('touchmove', move, { passive: false });
  node.addEventListener('touchend', end, { passive: true });
  node.addEventListener('touchcancel', end, { passive: true });
  return {
    update(o) { opts = o; },
    destroy() {
      clearTimeout(timer);
      dialog?.style.removeProperty('--sheet-pull');
      node.removeEventListener('touchstart', start);
      node.removeEventListener('touchmove', move);
      node.removeEventListener('touchend', end);
      node.removeEventListener('touchcancel', end);
    },
  };
}
