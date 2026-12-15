import { reducedMotion } from './format.js';

/**
 * Scroll so el sits right under the sticky header(s); its CSS scroll-margin-top says how far down.
 * Near the end of a page there isn't enough content below to scroll that far (cards used to end
 * up mid-screen), so #jump-space, an empty block after the app, grows just enough to allow it.
 */
export function bringToTop(el, smooth = true) {
  if (!el) return;
  const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  const top = Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY - margin));
  const space = document.getElementById('jump-space');
  if (space) {
    const root = document.documentElement;
    // Extra slack: phone browser toolbars collapse mid-scroll, which makes the viewport taller.
    const view = Math.max(window.innerHeight, root.clientHeight) + 120;
    const maxWithout = root.scrollHeight - space.offsetHeight - view;
    space.style.height = Math.max(0, top - maxWithout) + 'px';
  }
  // Long trips (detailed cards make a floor several screens tall) are instant rather than a slow glide.
  const far = Math.abs(top - window.scrollY) > window.innerHeight * 3;
  window.scrollTo({ top, behavior: smooth && !far && !reducedMotion() ? 'smooth' : 'instant' });
}

export function resetJumpSpace() {
  const space = document.getElementById('jump-space');
  if (space) space.style.height = '0px';
}

/** Brief highlight ring, so the eye finds the card we just scrolled to. */
export function flash(el) {
  if (!el) return;
  el.classList.remove('flash');
  void el.offsetWidth;
  el.classList.add('flash');
}
