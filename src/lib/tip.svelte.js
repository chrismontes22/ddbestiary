/** The "what does this warning mean?" bubble. One at a time, shown next to the tapped icon. */
export const tip = $state({ open: false, warning: '', enemy: '', abilities: [], anchor: null, n: 0 });

export function showTip(anchor, warning, enemy) {
  if (tip.open && tip.anchor === anchor) {
    hideTip();
    return;
  }
  tip.anchor = anchor;
  tip.warning = warning;
  tip.enemy = enemy?.name ?? '';
  tip.abilities = enemy ? enemy.abilities.filter((a) => a.warnings.includes(warning)).map((a) => a.name) : [];
  tip.open = true;
  tip.n++;
}

export function hideTip() {
  if (!tip.open) return;
  tip.open = false;
  tip.anchor = null;
}
