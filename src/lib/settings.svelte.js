import { navigate, parseRoute, route } from './router.svelte.js';

const SETTINGS_KEY = 'ddguide.settings.v1';
const PROGRESS_KEY = 'ddguide.progress.v1';

export const DEFAULTS = {
  view: 'floor', //       'floor' = one floor per page · 'all' = every floor on one page
  density: 'compact', //  'compact' = tap a card for abilities · 'detailed' = everything open
  images: true,
  summary: true, //       "At a glance" list on floor pages
  job: '',
  textSize: 'm',
  keepAwake: false,
  swipe: true,
};

const CHOICES = {
  view: ['floor', 'all'],
  density: ['compact', 'detailed'],
  textSize: ['s', 'm', 'l', 'xl'],
};

function read(key) {
  try {
    const v = JSON.parse(localStorage.getItem(key) || '{}');
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
}

function loadSettings() {
  const saved = read(SETTINGS_KEY);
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

const savedProgress = read(PROGRESS_KEY);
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
  return settings.view === 'all' ? '/' + key + '/all?f=' + floor : '/' + key + '/' + floor;
}

/** Switch layout; if we're looking at a floor right now, jump to the same floor in the other layout. */
export function setView(view) {
  settings.view = view;
  const r = parseRoute(route.path);
  if (r.name !== 'floor' && r.name !== 'all') return;
  const key = r.dungeon.key;
  const floor = r.name === 'floor' ? r.floor : progress.floors[key] || 1;
  if (view === 'all' && r.name === 'floor') navigate('/' + key + '/all?f=' + floor, { replace: true });
  if (view === 'floor' && r.name === 'all') navigate('/' + key + '/' + floor, { replace: true });
}
