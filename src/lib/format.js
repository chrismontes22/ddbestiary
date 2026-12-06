/** "4759" → "4,759"; "12K" and "?" stay as they are. */
export const fmtNum = (s) => (/^\d{4,}$/.test(s || '') ? Number(s).toLocaleString('en-US') : s || '?');

/** [51,52,53,55] → "51–53, 55" */
export function floorRanges(floors) {
  if (!floors.length) return '';
  const parts = [];
  let a = floors[0];
  let b = a;
  for (const f of floors.slice(1)) {
    if (f === b + 1) b = f;
    else { parts.push(a === b ? '' + a : a + '–' + b); a = b = f; }
  }
  parts.push(a === b ? '' + a : a + '–' + b);
  return parts.join(', ');
}

export const diffClass = (d) => (d || '').replace('*', '').toLowerCase();

export const reducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
