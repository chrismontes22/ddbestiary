import { DUNGEONS } from './dungeons.js';

/** Tiny history-API router. Cloudflare Pages serves index.html for unknown paths (SPA mode). */
export const route = $state({ path: location.pathname, search: location.search, key: 0 });

function sync() {
  route.path = location.pathname;
  route.search = location.search;
  route.key++;
}

export function navigate(to, { replace = false, scroll = true } = {}) {
  const url = new URL(to, location.href);
  history[replace ? 'replaceState' : 'pushState'](null, '', url.pathname + url.search + url.hash);
  sync();
  if (scroll) window.scrollTo(0, 0);
}

addEventListener('popstate', sync);

// Intercept clicks on internal links so the page never fully reloads.
document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest?.('a[href]');
  if (!a || a.target || a.hasAttribute('download')) return;
  const href = a.getAttribute('href');
  if (!href.startsWith('/') || href.startsWith('//') || /\.[a-z0-9]{2,5}$/i.test(href.split('?')[0])) return;
  e.preventDefault();
  navigate(href);
});

/**
 * '/potd'       → { name: 'dungeon', dungeon }
 * '/potd/54'    → { name: 'floor', dungeon, floor: 54 }
 * '/potd/51-60' → { name: 'set', dungeon, start: 51, end: 60 }   ("All floors" of one floor set)
 * '/potd/all'   → { name: 'legacy-all', dungeon }                 (old link; redirected to a set)
 */
export function parseRoute(path) {
  const parts = path.replace(/\/+$/, '').split('/').filter(Boolean);
  if (!parts.length) return { name: 'home' };
  const dungeon = DUNGEONS.find((d) => d.key === parts[0].toLowerCase());
  if (!dungeon) return { name: 'notfound' };
  if (parts.length === 1) return { name: 'dungeon', dungeon };
  if (parts.length !== 2) return { name: 'notfound' };
  const seg = parts[1];
  if (seg === 'all') return { name: 'legacy-all', dungeon };
  if (/^\d+$/.test(seg)) {
    const floor = +seg;
    if (floor >= 1 && floor <= dungeon.maxFloor) return { name: 'floor', dungeon, floor };
  }
  const m = /^(\d+)-(\d+)$/.exec(seg);
  if (m) {
    const start = +m[1];
    const end = +m[2];
    if (start % 10 === 1 && end === start + 9 && end <= dungeon.maxFloor) return { name: 'set', dungeon, start, end };
  }
  return { name: 'notfound' };
}

export const queryFloor = () => {
  const f = parseInt(new URLSearchParams(route.search).get('f') || '', 10);
  return Number.isFinite(f) ? f : 0;
};
