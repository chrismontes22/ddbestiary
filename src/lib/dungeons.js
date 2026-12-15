/** Static dungeon list — lets the home page render before any enemy data loads. */
export const DUNGEONS = [
  { key: 'potd', name: 'Palace of the Dead', short: 'PotD', maxFloor: 200, expansion: 'Heavensward' },
  { key: 'hoh', name: 'Heaven-on-High', short: 'HoH', maxFloor: 100, expansion: 'Stormblood' },
  { key: 'eo', name: 'Eureka Orthos', short: 'EO', maxFloor: 100, expansion: 'Endwalker' },
  { key: 'pt', name: "Pilgrim's Traverse", short: 'PT', maxFloor: 100, expansion: 'Dawntrail' },
];

export const dungeonByKey = (key) => DUNGEONS.find((d) => d.key === key);

/** [1, 11, 21, …] */
export const setStarts = (maxFloor) => Array.from({ length: maxFloor / 10 }, (_, i) => i * 10 + 1);

/** 54 → 51 */
export const setStartFor = (floor) => Math.floor((floor - 1) / 10) * 10 + 1;

/** The "all floors" page of a floor set: '/potd/51-60', or '/potd/51-60?f=54' to land on floor 54. */
export function setHref(key, floor) {
  const s = setStartFor(floor);
  return '/' + key + '/' + s + '-' + (s + 9) + (floor !== s ? '?f=' + floor : '');
}
