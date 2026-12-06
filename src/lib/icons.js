import icons from '../data/icons.json';

export default icons;

export const AGGRO_LABEL = { sight: 'Sight', sound: 'Sound', proximity: 'Proximity' };
export const AGGRO_DESC = {
  sight: 'Notices you in a cone in front of it. Sneak past behind it.',
  sound: 'Notices you within a radius, whichever way it faces. Give it a wide berth.',
  proximity: 'Only notices you when you get close, from any direction.',
};

export const STATUSES = ['bind', 'heavy', 'sleep', 'slow', 'stun', 'resolution'];
export const VULN_LABEL = { bind: 'Bind', heavy: 'Heavy', sleep: 'Sleep', slow: 'Slow', stun: 'Stun', resolution: 'Resolution' };
export const VULN_SHORT = { bind: 'Bind', heavy: 'Heavy', sleep: 'Sleep', slow: 'Slow', stun: 'Stun', resolution: 'Resol.' };

export function vulnText(status, state) {
  if (status === 'resolution') {
    return state === 'vulnerable' ? 'Weak to Pomander of Resolution' : state === 'immune' ? 'Not weak to Resolution' : 'Resolution: unknown';
  }
  const l = VULN_LABEL[status];
  return state === 'vulnerable' ? l + ' works' : state === 'immune' ? 'Immune to ' + l.toLowerCase() : l + ': unknown';
}

export const JOB_GROUPS = [
  ['Tanks', ['PLD', 'WAR', 'DRK', 'GNB']],
  ['Healers', ['WHM', 'SCH', 'AST', 'SGE']],
  ['Melee', ['MNK', 'DRG', 'NIN', 'SAM', 'RPR', 'VPR']],
  ['Ranged', ['BRD', 'MCH', 'DNC']],
  ['Casters', ['BLM', 'SMN', 'RDM', 'PCT']],
];
export const JOB_NAMES = {
  PLD: 'Paladin', WAR: 'Warrior', DRK: 'Dark Knight', GNB: 'Gunbreaker',
  WHM: 'White Mage', SCH: 'Scholar', AST: 'Astrologian', SGE: 'Sage',
  MNK: 'Monk', DRG: 'Dragoon', NIN: 'Ninja', SAM: 'Samurai', RPR: 'Reaper', VPR: 'Viper',
  BRD: 'Bard', MCH: 'Machinist', DNC: 'Dancer',
  BLM: 'Black Mage', SMN: 'Summoner', RDM: 'Red Mage', PCT: 'Pictomancer',
};
