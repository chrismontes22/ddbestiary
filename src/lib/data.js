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
const FLOOR_Q = /^(?:fl(?:oor)?|f)?\.?\s*(\d{1,3})$/;
// "41-50", "41 to 50", "floors 41–50"
const RANGE_Q = /^(?:fl(?:oors?)?|f)?\.?\s*(\d{1,3})\s*(?:-|–|—|to)\s*(\d{1,3})$/;

/** Search a dungeon by floor ("45"), floor set ("41-50"), enemy name or boss name. */
export function searchDungeon(data, query) {
  const q = query.trim().toLowerCase().replace(/\s+/g, ' ');
  const out = [];
  if (!q) return out;

  const f = FLOOR_Q.exec(q);
  if (f) {
    const n = +f[1];
    if (n >= 1 && n <= data.maxFloor) out.push({ kind: 'floor', set: setFor(data, n), floor: n });
  }
  const r = RANGE_Q.exec(q);
  if (r) {
    const n = +r[1];
    if (n >= 1 && n <= data.maxFloor) {
      const set = setFor(data, n);
      out.push({ kind: 'set', set, floor: set.start });
    }
  }

  if (q.length >= 2) {
    for (const set of data.sets) {
      for (const e of set.enemies) {
        if (e.name.toLowerCase().includes(q)) out.push({ kind: 'enemy', set, enemy: e, floor: e.floors[0] ?? set.start });
      }
      if (set.boss?.name && set.boss.name.toLowerCase().includes(q)) out.push({ kind: 'boss', set, floor: set.end });
    }
  }
  return out.slice(0, 40);
}
