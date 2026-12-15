import { navigate, parseRoute, route } from './router.svelte.js';
import { setHref } from './dungeons.js';

const SETTINGS_KEY = 'ddguide.settings.v2';
const OLD_SETTINGS_KEY = 'ddguide.settings.v1';
const PROGRESS_KEY = 'ddguide.progress.v1';

export const DEFAULTS = {
  view: 'floor', //        'floor' = one floor per page · 'all' = all 10 floors of a set on one page
  density: 'detailed', //  'compact' = tap a card for abilities · 'detailed' = everything open
  pictures: 'none', //     'none' · 'small' (thumbnail next to the name) · 'large' (full-width picture)
  summary: true, //        "At a glance" list at the top of each floor
  job: '',
  textSize: 'm',
  theme: 'dark', //        'dark' · 'light'
  keepAwake: false,
  swipe: true,
};

const CHOICES = {
  view: ['floor', 'all'],
  density: ['compact', 'detailed'],
  pictures: ['none', 'small', 'large'],
  textSize: ['s', 'm', 'l', 'xl'],
  theme: ['dark', 'light'],
};

// Settings saved by the previous version. Card style and pictures have new defaults,
// so only these carry over.
const CARRY_OVER = ['view', 'summary', 'job', 'textSize', 'keepAwake', 'swipe'];

function read(key) {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? 'null');
    return v && typeof v === 'object' ? v : null;
  } catch {
    return null;
  }
}

function loadSettings() {
  let saved = read(SETTINGS_KEY);
  if (!saved) {
    const old = read(OLD_SETTINGS_KEY) || {};
    saved = Object.fromEntries(CARRY_OVER.filter((k) => k in old).map((k) => [k, old[k]]));
  }
  const out = { ...DEFAULTS };
  for (const k of Object.keys(DEFAULTS)) {
    if (!(k in saved)) continue;
    if (CHOICES[k] && !CHOICES[k].includes(saved[k])) continue;
    if (typeof saved[k] !== typeof DEFAULTS[k]) continue;
    out[k] = saved[k];
  }
  return out;
}

export const settings = $state(loadSettings());

const savedProgress = read(PROGRESS_KEY) || {};
export const progress = $state({
  last: savedProgress.last && typeof savedProgress.last.floor === 'number' ? savedProgress.last : null,
  floors: savedProgress.floors && typeof savedProgress.floors === 'object' ? savedProgress.floors : {},
});

$effect.root(() => {
  $effect(() => {
    const json = JSON.stringify(settings);
    try { localStorage.setItem(SETTINGS_KEY, json); } catch { /* private mode */ }
  });
  $effect(() => {
    const json = JSON.stringify(progress);
    try { localStorage.setItem(PROGRESS_KEY, json); } catch { /* private mode */ }
  });
  $effect(() => {
    document.documentElement.dataset.text = settings.textSize;
  });
  $effect(() => {
    document.documentElement.dataset.theme = settings.theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', settings.theme === 'light' ? '#f4f3ef' : '#0a0b0f');
  });
});

export function rememberFloor(key, floor) {
  if (progress.floors[key] !== floor) progress.floors[key] = floor;
  if (progress.last?.dungeon !== key || progress.last?.floor !== floor) progress.last = { dungeon: key, floor };
}

export function resetSettings() {
  Object.assign(settings, DEFAULTS);
}

/** Link to a floor in whichever layout the player prefers. */
export function floorHref(key, floor) {
  return settings.view === 'all' ? setHref(key, floor) : '/' + key + '/' + floor;
}

/** Switch layout; if we're looking at floors right now, stay on the same floor in the other layout. */
export function setView(view) {
  settings.view = view;
  const r = parseRoute(route.path);
  if (view === 'all' && r.name === 'floor') {
    navigate(setHref(r.dungeon.key, r.floor), { replace: true });
  } else if (view === 'floor' && r.name === 'set') {
    const seen = progress.floors[r.dungeon.key];
    const floor = seen >= r.start && seen <= r.end ? seen : r.start;
    navigate('/' + r.dungeon.key + '/' + floor, { replace: true });
  }
}
