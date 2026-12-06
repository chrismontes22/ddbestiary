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

/** Enemy + boss name search across a dungeon. */
export function searchDungeon(data, query) {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const out = [];
  for (const set of data.sets) {
    for (const e of set.enemies) {
      if (e.name.toLowerCase().includes(q)) out.push({ kind: 'enemy', set, enemy: e, floor: e.floors[0] ?? set.start });
    }
    if (set.boss?.name && set.boss.name.toLowerCase().includes(q)) out.push({ kind: 'boss', set, floor: set.end });
  }
  return out.slice(0, 40);
}
