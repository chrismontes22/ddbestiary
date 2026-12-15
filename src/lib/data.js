// Each dungeon's data is its own chunk, so opening PotD never downloads EO.
const loaders = import.meta.glob(['../data/*.json', '!../data/icons.json']);
const cache = new Map();

export function loadDungeon(key) {
  if (!cache.has(key)) {
    const loader = loaders['../data/' + key + '.json'];
    if (!loader) return Promise.reject(new Error('Unknown dungeon: ' + key));
    const p = loader()
      .then((m) => prepare(m.default))
      .catch((err) => {
        cache.delete(key); // allow a retry (e.g. flaky mobile connection)
        throw err;
      });
    cache.set(key, p);
  }
  return cache.get(key);
}

function prepare(d) {
  for (const s of d.sets) {
    // HP / AA bars are relative to the toughest *regular* enemy of the set,
    // so they stay comparable while you move between floors.
    const regular = s.enemies.filter((e) => !e.special);
    s.maxHp = Math.max(1, ...regular.map((e) => e.hpValue || 0));
    s.maxAa = Math.max(1, ...regular.map((e) => e.aaValue || 0));
  }
  return d;
}

export const setIndexFor = (floor) => Math.floor((floor - 1) / 10);
export const setFor = (data, floor) => data.sets[setIndexFor(floor)];
export const isBossFloor = (floor) => floor % 10 === 0;
export const enemiesOn = (set, floor) => set.enemies.filter((e) => e.floors.includes(floor));
export const floorsOf = (set) => Array.from({ length: set.end - set.start + 1 }, (_, i) => set.start + i);

export const statValue = (set, label) => set.stats.find((s) => s.label === label)?.value || '';

/** "11 enemies · gold mimics · 1m respawn" */
export function setSummary(set) {
  const mimics = statValue(set, 'Mimics');
  const respawn = statValue(set, 'Respawns');
  return [
    set.enemies.filter((e) => !e.special).length + ' enemies',
    mimics && mimics + ' mimics',
    respawn && respawn + ' respawn',
  ].filter(Boolean).join(' · ');
}

// "45", "f45", "fl 45", "floor 45"
const FLOOR_Q = /^(?:fl(?:oors?)?|f)?\.?\s*(\d{1,3})$/;
// "41-50", "41 to 50", "floors 41–50"
const RANGE_Q = /^(?:fl(?:oors?)?|f)?\.?\s*(\d{1,3})\s*(?:-|–|—|to)\s*(\d{1,3})$/;
// "f", "fl", "flo", "floo", "floor", "floors": someone on their way to typing "floor 85"
const FLOOR_WORD_Q = /^f(?:l(?:o(?:o(?:rs?)?)?)?)?$/;

/** Lower-case, single spaces. */
export const normalizeQuery = (query) => query.trim().toLowerCase().replace(/\s+/g, ' ');

/** True while the query is only the start of the word "floor" (no number yet). */
export const isFloorWord = (q) => FLOOR_WORD_Q.test(q);

/**
 * "potd 85", "hoh floor 85", "eo: mimic": a dungeon's short name in front limits the search to it.
 * Returns the rest of the query and the dungeon key (or null).
 */
export function splitDungeonPrefix(q, sources) {
  const m = /^([a-z]+)[\s:]+(.+)$/.exec(q);
  if (m) {
    const d = sources.find((s) => s.key === m[1] || s.short.toLowerCase() === m[1]);
    if (d) return { q: m[2], only: d.key };
  }
  return { q, only: null };
}

/** 0 = name starts with it, 1 = a word in the name starts with it, 2 = somewhere inside (3+ letters), -1 = no match */
function nameScore(name, q) {
  const n = name.toLowerCase();
  if (n.startsWith(q)) return 0;
  if (n.split(/[\s()\-–,/]+/).some((w) => w.startsWith(q))) return 1;
  return q.length >= 3 && n.includes(q) ? 2 : -1;
}

/**
 * Search a dungeon by floor ("45"), floor set ("41-50"), enemy name or boss name.
 * q should already be normalized. Floor/set results come first, then names (best matches first).
 */
export function searchDungeon(data, q) {
  const out = [];
  if (!q) return out;

  const f = FLOOR_Q.exec(q);
  if (f) {
    const n = +f[1];
    if (n >= 1 && n <= data.maxFloor) out.push({ kind: 'floor', set: setFor(data, n), floor: n, score: -1 });
  }
  const r = RANGE_Q.exec(q);
  if (r) {
    const n = +r[1];
    if (n >= 1 && n <= data.maxFloor) {
      const set = setFor(data, n);
      out.push({ kind: 'set', set, floor: set.start, score: -1 });
    }
  }

  if (q.length >= 2) {
    const named = [];
    for (const set of data.sets) {
      for (const e of set.enemies) {
        const score = nameScore(e.name, q);
        if (score >= 0) named.push({ kind: 'enemy', set, enemy: e, floor: e.floors[0] ?? set.start, score });
      }
      if (set.boss?.name) {
        const score = nameScore(set.boss.name, q);
        if (score >= 0) named.push({ kind: 'boss', set, floor: set.end, score });
      }
    }
    named.sort((a, b) => a.score - b.score); // stable: same score keeps floor order
    out.push(...named);
  }
  return out.slice(0, 40);
}

