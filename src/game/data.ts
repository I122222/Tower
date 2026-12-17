import { MME3, type ElementName, type PetElementName } from './mme3';

export type ElCode = 'f' | 'w' | 'n' | 'i' | 'z';
export type SkillKind = 'a' | 'A' | 'h' | 'b' | 'g' | 'G' | 'd' | 'p' | 'W' | 'S';
export type SkillRange = 'm' | 'r' | 'z' | 's';
export type SkillFlag = 'cleave' | 'snipe' | 'multi' | 'drain' | 'exec';

export type SkillTuple = [
  name: string,
  kind: SkillKind,
  mult: number,
  cd: number,
  range: SkillRange,
  flag?: SkillFlag
];

export interface MonsterDef {
  n: string;
  e: ElCode;
  F: number;
  hp: number;
  a: number;
  d: number;
  s: number;
  r: string;
  sk: SkillTuple[];
  bk?: SkillTuple;
  ps?: string;
}

export interface PetSave {
  k: string;
  xp: number;
  u: number[];
  eq: number;
  hp: number | null;
  bk: number | string;
  ev: number;
  eg?: number;
  vg?: number;
  p?: { hp?: number; atk?: number; def?: number; skl?: number };
}

export interface EggSave {
  el: ElCode;
  g: number;
  k: number;
}

export interface LegacySave {
  a: number;
  x: number;
  mons: PetSave[];
  team: number[];
  eggs: (EggSave | string)[];
  inv: Record<number, number>;
  g: number;
  dead: number[][];
  ch: Record<string, number>;
  brk: Record<string, number>;
  bs: number[];
  t: number;
  w: number;
}

export interface AreaDef {
  n: string;
  pf: [number, number, number][];
  wl: [number, number, number][];
  o: (string | number)[][];
  dc: string[];
}

export const EL: Record<ElCode, [string, string]> = {
  f: ['Fire', '#ff6a3a'],
  w: ['Water', '#4ab0ff'],
  n: ['Nature', '#6cd04a'],
  i: ['Wind', '#5ee0d0'],
  z: ['Thunder', '#ffd83a'],
};

export const BEAT: Record<ElCode, ElCode> = {
  w: 'f',
  f: 'n',
  n: 'z',
  z: 'i',
  i: 'w',
};

export const EI: Record<ElCode, string> = {
  f: '🔥',
  w: '💧',
  i: '🌀',
  n: '🍃',
  z: '⚡',
};

export const PETS = ['e', 'l', 'q', 't', 'z'] as const;

export const FC: Record<ElCode, [string, string, string, string]> = {
  f: ['#ffec9a', '#ffb030', '#ff6a1a', '#c0280a'],
  w: ['#e8fbff', '#7fd8ff', '#2f9be6', '#1b5fb0'],
  n: ['#e9ffb0', '#8fe05a', '#3fa83a', '#1f6a2a'],
  i: ['#f0ffff', '#a8f0e8', '#4ac8c0', '#1f7f88'],
  z: ['#fffbd0', '#ffe84a', '#ffc01a', '#b07a00'],
};

export const ECOL: Record<ElementName, string> = {
  fire: '#ff7a3a',
  water: '#4ab0ff',
  earth: '#b8864a',
  wind: '#5ee0d0',
  lightning: '#ffd83a',
  void: '#b070ff',
};

export const ECODE: Record<ElementName, ElCode> = {
  fire: 'f',
  water: 'w',
  earth: 'n',
  wind: 'i',
  lightning: 'z',
  void: 'z',
};

export const ELN: Record<PetElementName, ElCode> = {
  fire: 'f',
  water: 'w',
  earth: 'n',
  wind: 'i',
  lightning: 'z',
};

export const GRADE = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'] as const;
export const FORMS = ['Base', 'Awakened', 'Ascended', 'Transcendent'] as const;
export const EVL = [15, 30, 45] as const;
export const MAXL = 60;
export const UPC = 10;
export const EVG = 150;

export const MD: Record<string, MonsterDef> = {
  e: {
    n: 'Ember Cub',
    e: 'f',
    F: 40,
    hp: 36,
    a: 11,
    d: 2,
    s: 7,
    r: 'Burst damage',
    sk: [
      ['Flame Bite', 'a', 1, 0, 'm'],
      ['Fireball', 'a', 1.7, 2, 'r', 'snipe'],
      ['Inferno', 'A', 0.8, 3, 'z'],
    ],
    bk: ['Meteor', 'a', 2.4, 4, 'r'],
    ps: 'ROCK BREAK (E on cracked rocks)',
  },
  l: {
    n: 'Thornling',
    e: 'n',
    F: 40,
    hp: 40,
    a: 9,
    d: 3,
    s: 6,
    r: 'Controller',
    sk: [
      ['Thorn Lash', 'a', 1, 0, 'm'],
      ['Spore Cloud', 'd', 0, 2, 'r'],
      ['Vine Snare', 'W', 0, 3, 'r'],
    ],
    bk: ['Overgrowth', 'A', 1, 4, 'z'],
    ps: 'Spores make foes weak to Nature (combo)',
  },
  q: {
    n: 'Aqua Spirit',
    e: 'w',
    F: 40,
    hp: 38,
    a: 8,
    d: 3,
    s: 8,
    r: 'Healer',
    sk: [
      ['Splash', 'a', 1, 0, 'r'],
      ['Mend', 'h', 1, 1, 's'],
      ['Tide Pulse', 'a', 1.5, 2, 'r', 'snipe'],
    ],
    bk: ['Aqua Jet', 'a', 2.2, 3, 'r'],
    ps: 'Healing waters',
  },
  t: {
    n: 'Gale Bat',
    e: 'i',
    F: 40,
    hp: 32,
    a: 10,
    d: 2,
    s: 10,
    r: 'Fast debuffer',
    sk: [
      ['Wing Cut', 'a', 1, 0, 'm'],
      ['Screech', 'W', 0, 2, 'r'],
      ['Cyclone', 'A', 0.8, 3, 'z'],
    ],
    bk: ['Tempest', 'A', 1.1, 4, 'z'],
    ps: 'DOUBLE JUMP',
  },
  z: {
    n: 'Volt Fox',
    e: 'z',
    F: 40,
    hp: 34,
    a: 12,
    d: 2,
    s: 9,
    r: 'Striker',
    sk: [
      ['Spark', 'a', 1, 0, 'r'],
      ['Thunderbolt', 'a', 2, 3, 'r', 'exec'],
      ['Overcharge', 'b', 0, 3, 's'],
    ],
    bk: ['Storm Call', 'A', 1.2, 4, 'z'],
    ps: 'Overcharge powers up the whole team',
  },
  m: {
    n: 'Jelly Slime',
    e: 'w',
    F: 40,
    hp: 44,
    a: 7,
    d: 4,
    s: 3,
    r: 'tank',
    sk: [
      ['Slime Slap', 'a', 1, 0, 'm'],
      ['Regenerate', 'h', 1, 2, 's'],
      ['Split', 'S', 0, 3, 's'],
    ],
  },
  o: {
    n: 'Sneaky Goblin',
    e: 'n',
    F: 40,
    hp: 34,
    a: 9,
    d: 3,
    s: 9,
    r: 'brute',
    sk: [
      ['Club Whack', 'a', 1, 0, 'm'],
      ['Dirty Trick', 'W', 0, 2, 'r'],
      ['Sneak Stab', 'a', 1.4, 2, 'm'],
    ],
  },
  v: {
    n: 'Imp Devil',
    e: 'f',
    F: 40,
    hp: 46,
    a: 13,
    d: 4,
    s: 6,
    r: 'caster',
    sk: [
      ['Hell Claw', 'a', 1, 0, 'm'],
      ['Hellfire', 'A', 0.8, 3, 'z'],
      ['Infernal Blast', 'a', 2, 3, 'r'],
    ],
  },
  k: {
    n: 'Venom Spider',
    e: 'z',
    F: 40,
    hp: 36,
    a: 8,
    d: 3,
    s: 8,
    r: 'caster',
    sk: [
      ['Fang Bite', 'a', 1, 0, 'm'],
      ['Venom Spit', 'p', 0.8, 1, 'r'],
      ['Web Trap', 'W', 0, 2, 'r'],
    ],
  },
  g: {
    n: 'Crystal Guardian',
    e: 'n',
    F: 64,
    hp: 110,
    a: 11,
    d: 6,
    s: 5,
    r: 'Boss',
    sk: [
      ['Crystal Slam', 'a', 1.2, 0, 'm'],
      ['Prism Guard', 'g', 0, 3, 's'],
      ['Shard Storm', 'A', 0.8, 2, 'z'],
    ],
  },
  x: {
    n: 'Ancient Guardian',
    e: 'z',
    F: 64,
    hp: 170,
    a: 12,
    d: 7,
    s: 6,
    r: 'Boss',
    sk: [
      ['Ruin Strike', 'a', 1.2, 0, 'm'],
      ['Hex', 'd', 0, 3, 'r'],
      ['Eclipse', 'A', 0.9, 3, 'z'],
      ['Ancient Wrath', 'a', 2, 3, 'r'],
    ],
  },
  b1: {
    n: 'Emberpuff',
    e: 'f',
    F: 64,
    hp: 118,
    a: 13,
    d: 5,
    s: 5,
    r: 'Boss',
    ps: 'Overgrown salamander guardian',
    sk: [
      ['Magma Slam', 'a', 1.2, 0, 'm'],
      ['Molten Shell', 'g', 0, 4, 's'],
      ['Eruption', 'A', 0.8, 3, 'z'],
    ],
  },
};

const ROLE25 = [
  'healer', 'tank', 'caster', 'brute', 'support',
  'support', 'tank', 'brute', 'caster', 'caster',
  'tank', 'brute', 'caster', 'tank', 'brute',
  'brute', 'support', 'caster', 'brute', 'tank',
  'caster', 'brute', 'tank', 'caster', 'healer',
] as const;

const ROLEST: Record<string, [number, number, number, number]> = {
  brute: [44, 11, 3, 8],
  tank: [62, 8, 6, 4],
  caster: [34, 12, 2, 7],
  support: [38, 6, 3, 6],
  healer: [38, 8, 3, 6],
};

const ENEMY25_META: [ElCode, string][] = [
  ['f', 'Cinder Imp'],
  ['f', 'Magma Golem'],
  ['f', 'Ash Wraith'],
  ['f', 'Lava Salamander'],
  ['f', 'Furnace Sentinel'],
  ['w', 'Bubble Jelly'],
  ['w', 'Tide Crab'],
  ['w', 'Brine Serpent'],
  ['w', 'Kelp Lurker'],
  ['w', 'Abyss Angler'],
  ['n', 'Boulder Beetle'],
  ['n', 'Thorn Stump'],
  ['n', 'Crystal Scorpion'],
  ['n', 'Clay Sentry'],
  ['n', 'Gravel Wyrm'],
  ['i', 'Gale Hawk'],
  ['i', 'Cloud Puff'],
  ['i', 'Zephyr Sprite'],
  ['i', 'Sky Ray'],
  ['i', 'Feather Knight'],
  ['z', 'Spark Wisp'],
  ['z', 'Volt Ram'],
  ['z', 'Tesla Totem'],
  ['z', 'Arc Eel'],
  ['z', 'Dynamo Drone'],
];

const SK25: [SkillTuple[], SkillTuple?][] = [
  [[['Scratch', 'a', 1, 0, 'm'], ['Ignite', 'p', 0.8, 1, 'r'], ['Hearth Cheer', 'b', 0, 3, 's']], ['Warm Embers', 'h', 1, 1, 's']],
  [[['Slam', 'a', 1, 0, 'm'], ['Molten Shell', 'g', 0, 3, 's'], ['Magma Fist', 'a', 1.5, 2, 'm']]],
  [[['Ash Claw', 'a', 1, 0, 'm'], ['Smolder', 'p', 1, 1, 'r'], ['Cinder Burst', 'A', 0.8, 3, 'z']]],
  [[['Bite', 'a', 1, 0, 'm'], ['Flame Breath', 'A', 0.8, 2, 'z'], ['Tail Lash', 'a', 1.4, 2, 'm']]],
  [[['Hammer', 'a', 1, 0, 'm'], ['Stoke', 'b', 0, 3, 's'], ['Furnace Blast', 'a', 1.3, 2, 'r']], ['Forge Mend', 'h', 1, 1, 's']],
  [[['Sting', 'a', 1, 0, 'r'], ['Bubble Shield', 'g', 0, 3, 's'], ['Splash', 'a', 1.2, 2, 'r']], ['Mending Bubbles', 'h', 1, 1, 's']],
  [[['Pinch', 'a', 1, 0, 'm'], ['Shell Guard', 'g', 0, 3, 's'], ['Claw Crush', 'a', 1.5, 2, 'm']]],
  [[['Bite', 'a', 1, 0, 'm'], ['Constrict', 'W', 0, 2, 'r'], ['Tidal Lash', 'a', 1.5, 3, 'm']]],
  [[['Lash', 'a', 1, 0, 'm'], ['Entangle', 'W', 0, 2, 'r'], ['Rot Spore', 'p', 0.8, 2, 'r']]],
  [[['Chomp', 'a', 1, 0, 'm'], ['Lure', 'd', 0, 2, 'r'], ['Deep Glow', 'a', 1.6, 3, 'r']]],
  [[['Ram', 'a', 1, 0, 'm'], ['Rolling Crush', 'a', 1.4, 2, 'm'], ['Hard Shell', 'g', 0, 3, 's']]],
  [[['Whip', 'a', 1, 0, 'm'], ['Root Snare', 'W', 0, 2, 'r'], ['Thorn Burst', 'A', 0.8, 3, 'z']]],
  [[['Sting', 'a', 1, 0, 'm'], ['Shard Sting', 'a', 1.6, 2, 'r'], ['Venom', 'p', 0.8, 2, 'r']]],
  [[['Punch', 'a', 1, 0, 'm'], ['Harden', 'g', 0, 3, 's'], ['Clay Slam', 'a', 1.4, 2, 'm']]],
  [[['Bite', 'a', 1, 0, 'm'], ['Burrow', 'g', 0, 3, 's'], ['Eruption', 'A', 0.9, 3, 'z']]],
  [[['Talon', 'a', 1, 0, 'm'], ['Dive', 'a', 1.5, 2, 'm'], ['Wing Gust', 'A', 0.7, 3, 'z']]],
  [[['Bump', 'a', 1, 0, 'm'], ['Mist', 'b', 0, 3, 's'], ['Gust', 'a', 1.2, 2, 'r']], ['Soft Rain', 'h', 1, 1, 's']],
  [[['Gust', 'a', 1, 0, 'r'], ['Cyclone', 'A', 0.8, 2, 'z'], ['Dizzy', 'W', 0, 3, 'r']]],
  [[['Slash', 'a', 1, 0, 'm'], ['Swoop', 'a', 1.4, 2, 'm'], ['Sonic Wave', 'A', 0.7, 3, 'z']]],
  [[['Lance', 'a', 1, 0, 'm'], ['Gust Guard', 'g', 0, 3, 's'], ['Wind Cleave', 'a', 1.4, 2, 'm']]],
  [[['Zap', 'a', 1, 0, 'r'], ['Static', 'W', 0, 2, 'r'], ['Lightning Bolt', 'a', 1.6, 3, 'r']]],
  [[['Headbutt', 'a', 1, 0, 'm'], ['Charge', 'a', 1.8, 3, 'm'], ['Spark Shake', 'A', 0.7, 3, 'z']]],
  [[['Coil Hit', 'a', 1, 0, 'm'], ['Overcharge', 'g', 0, 3, 's'], ['Arc Pulse', 'A', 0.7, 3, 'z']]],
  [[['Shock', 'a', 1, 0, 'r'], ['Chain Lightning', 'A', 0.9, 2, 'z'], ['Eel Wrap', 'W', 0, 3, 'm']]],
  [[['Zap', 'a', 1, 0, 'r'], ['Recharge', 'b', 0, 3, 's'], ['Rotor Blast', 'a', 1.3, 2, 'r']], ['Repair Beam', 'h', 1, 1, 's']],
];

ENEMY25_META.forEach(([el, name], i) => {
  const key = 'e' + (i + 1);
  const role = ROLE25[i];
  const st = ROLEST[role];
  const k = SK25[i];
  const sk = k[1] && role === 'healer' ? [k[0][0], k[1], k[0][1]] : k[0];
  MD[key] = { n: name, e: el, F: 48, hp: st[0], a: st[1], d: st[2], s: st[3], r: role, sk };
});

const PROLE: Record<'brute' | 'tank' | 'caster' | 'support', [number, number, number, number]> = {
  brute: [46, 13, 4, 6],
  tank: [64, 9, 7, 4],
  caster: [34, 12, 2, 8],
  support: [40, 7, 3, 9],
};
const PRD = { brute: 'Brute', tank: 'Tank', caster: 'Caster', support: 'Support' } as const;
const PPS = {
  brute: 'Born brawler: a tough front-liner',
  tank: 'Living wall: soaks hits for the team',
  caster: 'Glass cannon: strong skills, low defence',
  support: 'Team helper: heals, buffs or weakens foes',
} as const;

const PKIT = {
  brute: (n: string[]): SkillTuple[] => [
    [n[0], 'a', 1, 0, 'm'],
    [n[1], 'a', 1.4, 2, 'm', 'cleave'],
    [n[2], 'A', 0.8, 3, 'z'],
  ],
  tank: (n: string[]): SkillTuple[] => [
    [n[0], 'a', 1, 0, 'm'],
    [n[1], 'g', 0, 3, 's'],
    [n[2], 'a', 1.3, 2, 'm', 'drain'],
  ],
  caster: (n: string[]): SkillTuple[] => [
    [n[0], 'a', 1, 0, 'r'],
    [n[1], 'a', 1.6, 2, 'r', 'snipe'],
    [n[2], 'A', 0.8, 3, 'z'],
  ],
};

export const NEWP: [ElCode, string, string, 'brute' | 'tank' | 'caster' | 'support', string[] | SkillTuple[]][] = [
  ['f', 'fb', 'Cinderhorn', 'brute', ['Horn Ram', 'Magma Charge', 'Ember Quake']],
  ['f', 'ft', 'Forge Tortoise', 'tank', ['Shell Bash', 'Heat Plating', 'Scorch Slam']],
  ['f', 'fs', 'Candle Sprite', 'support', [['Wick Flick', 'a', 1, 0, 'r'], ['Warm Glow', 'h', 1, 1, 's'], ['Hearth Cheer', 'b', 0, 3, 's']]],
  ['w', 'wb', 'Surfhorn', 'brute', ['Tusk Jab', 'Tidal Charge', 'Riptide']],
  ['w', 'wt', 'Reefback', 'tank', ['Shell Bump', 'Coral Guard', 'Crashing Wave']],
  ['w', 'wc', 'Inkling', 'caster', ['Ink Spit', 'Whirlpool', 'Tsunami Burst']],
  ['n', 'nb', 'Mossmaul', 'brute', ['Claw Swipe', 'Rock Slam', 'Quake']],
  ['n', 'nt', 'Stonehide', 'tank', ['Rock Bump', 'Stone Skin', 'Landslide']],
  ['n', 'nc', 'Gemling', 'caster', ['Pebble Shot', 'Crystal Lance', 'Prism Burst']],
  ['i', 'ib', 'Talonwind', 'brute', ['Talon Rake', 'Dive Bomb', 'Squall']],
  ['i', 'it', 'Gustwall', 'tank', ['Wing Bash', 'Wind Barrier', 'Pressure Slam']],
  ['i', 'ic', 'Zephyrwisp', 'caster', ['Breeze', 'Razor Wind', 'Cyclone Burst']],
  ['z', 'zb', 'Thunderhoof', 'brute', ['Hoof Strike', 'Bolt Charge', 'Stampede Shock']],
  ['z', 'zt', 'Coilback', 'tank', ['Coil Bump', 'Static Armor', 'Arc Slam']],
  ['z', 'zs', 'Spark Sprite', 'support', [['Zap', 'a', 1, 0, 'r'], ['Recharge', 'b', 0, 3, 's'], ['Static Veil', 'W', 0, 3, 'r']]],
];

NEWP.forEach(([el, key, name, role, sk]) => {
  const b = PROLE[role];
  MD[key] = {
    n: name,
    e: el,
    F: 48,
    hp: b[0],
    a: b[1],
    d: b[2],
    s: b[3],
    r: PRD[role],
    sk: role === 'support' ? (sk as SkillTuple[]) : PKIT[role](sk as string[]),
    ps: PPS[role],
  };
});

export const PETOBT: Record<ElCode, string[]> = {
  f: ['e', 'fb', 'ft', 'fs'],
  w: ['wb', 'wt', 'q', 'wc'],
  n: ['nb', 'nt', 'l', 'nc'],
  i: ['ib', 'it', 't', 'ic'],
  z: ['z', 'zb', 'zt', 'zs'],
};

export const BOSSD: Record<number, [string, ElCode, Record<string, boolean>, string, string, string, string]> = {
  2: ['crab', 'w', { crown: true }, 'Brine Crush', 'Carapace Wall', 'Tidal Clap', 'Pincer Storm'],
  3: ['tortoise', 'n', { crown: true }, 'Shell Slam', 'Mossy Bulwark', 'Quake Stomp', 'Ancient Crush'],
  4: ['harpy', 'i', { crown: true }, 'Talon Dive', 'Feather Ward', 'Gale Screech', 'Queen\u2019s Tempest'],
  5: ['ram', 'z', {}, 'Horn Charge', 'Wool Static', 'Thunder Stampede', 'Stormbreaker'],
  6: ['boar', 'f', { crown: true }, 'Tusk Rush', 'Cinder Hide', 'Magma Trample', 'King\u2019s Rampage'],
  7: ['siren', 'w', {}, 'Trident Jab', 'Pearl Shield', 'Siren Song', 'Tidal Aria'],
  8: ['colossus', 'n', {}, 'Geode Fist', 'Crystal Skin', 'Shard Quake', 'Prism Rampage'],
  9: ['stag', 'i', {}, 'Antler Gore', 'Wind Veil', 'Zephyr Charge', 'Cloudburst'],
  10: ['brigand', 'z', {}, 'Pistol Whip', 'Static Cloak', 'Chain Lightning', 'Heist Overload'],
  11: ['golem', 'f', {}, 'Forgeclaw Rip', 'Slag Armor', 'Molten Stomp', 'Furnace Wrath'],
  12: ['wyrm', 'w', { ice: true }, 'Glacier Bite', 'Ice Scale', 'Blizzard Breath', 'Absolute Zero'],
  13: ['colossus', 'n', { strata: true }, 'Mesa Smash', 'Stone Strata', 'Landslide', 'Titan Fall'],
  14: ['roc', 'i', {}, 'Rending Talons', 'Storm Feathers', 'Tempest Wing', 'Eye of the Storm'],
  15: ['arcanist', 'z', {}, 'Astral Bolt', 'Star Barrier', 'Meteor Rain', 'Arc Nova'],
  16: ['knight', 'f', {}, 'Cinder Slash', 'Hex Ember', 'Ashen Wave', 'Brandar\u2019s Oath'],
  17: ['leviathan', 'w', {}, 'Inkwell Crush', 'Black Tide', 'Ink Storm', 'Abyss Maw'],
  18: ['knight', 'n', { undead: true }, 'Grave Cleave', 'Tomb Hex', 'Barrow Quake', 'Lord\u2019s Dirge'],
  19: ['knight', 'i', { admiral: true }, 'Skystrider Slash', 'Squall Hex', 'Broadside Gale', 'Admiral\u2019s Fury'],
  20: ['wraith', 'z', { crown: true }, 'Spectral Scythe', 'Duke\u2019s Hex', 'Eclipse Pulse', 'Volthar\u2019s Wrath'],
  21: ['golem', 'f', {}, 'Furnace Crush', 'Smelt Hex', 'Meltdown', 'Tessar Overdrive'],
  22: ['leviathan', 'w', { kraken: true }, 'Tentacle Lash', 'Whirl Hex', 'Maelstrom', 'Kraken\u2019s Wrath'],
  23: ['drake', 'n', {}, 'Canyon Bite', 'Dust Hex', 'Rockfall', 'Drake Cataclysm'],
  24: ['stag', 'i', { aurora: true }, 'Aurora Gore', 'Spirit Hex', 'Aurora Veil Burst', 'Northern Wrath'],
  25: ['arcanist', 'z', { archon: true }, 'Archon Smite', 'Divine Hex', 'Judgement Bolts', 'Voltaire\u2019s Decree'],
  26: ['phoenix', 'f', {}, 'Solar Talon', 'Ash Hex', 'Cinder Nova', 'Rebirth Flame'],
  27: ['arcanist', 'w', { priest: true }, 'Priestess Lash', 'Deep Hex', 'Kraken Rite', 'Nythra\u2019s Sermon'],
  28: ['drake', 'n', { diamond: true }, 'Diamond Bite', 'Facet Hex', 'Crystal Barrage', 'Terrath\u2019s Glare'],
  29: ['wyrm', 'i', { cyclone: true }, 'Cyclone Fang', 'Gale Hex', 'Storm Coil', 'Aeolus\u2019 Wrath'],
  30: ['sovereign', 'z', {}, 'Sovereign Strike', 'Throne Hex', 'Thunder Judgement', 'Zerath\u2019s Reign'],
  31: ['hollow', 'z', {}, 'Hollow Strike', 'Void Hex', 'Empty Eclipse', 'Sovereign\u2019s End'],
};

Object.entries(BOSSD).forEach(([kStr, [arch, el, _o, n1, n2, n3, n4]]) => {
  const k = +kStr;
  const key = 'bs' + k;
  const hi = k >= 15;
  const L = MME3.LV[k - 1];
  MD[key] = {
    n: L.boss,
    e: el,
    F: 64,
    hp: hi ? 170 : 110,
    a: hi ? 12 : 11,
    d: hi ? 7 : 6,
    s: hi ? 6 : 5,
    r: 'Boss',
    ps: 'Level ' + k + ' guardian (' + arch + ')',
    sk: hi
      ? [
          [n1, 'a', 1.2, 0, 'm'],
          [n2, 'd', 0, 3, 'r'],
          [n3, 'A', 0.9, 3, 'z'],
          [n4, 'a', 2, 3, 'r'],
        ]
      : [
          [n1, 'a', 1.2, 0, 'm'],
          [n2, 'g', 0, 3, 's'],
          [n3, 'A', 0.8, 2, 'z'],
        ],
  };
});

export const ITN = ['Health Potion', 'Attack Charm', 'Defense Ring', 'Health Pendant', 'Evolution Stone', 'Gold pouch (+40g)'] as const;
export const EQN = ['None', 'Attack Charm', 'Defense Ring', 'Health Pendant'] as const;

export const SHOP: [string, string, number, number, string, string][] = [
  ['Attack Charm', 'Equip: ATK +3', 35, 1, 'Equipment', 'charm:1'],
  ['Defense Ring', 'Equip: DEF +2', 35, 2, 'Equipment', 'ring:1'],
  ['Health Pendant', 'Equip: HP +10', 35, 3, 'Equipment', 'pendant:1'],
  ['Evolution Stone', 'Needed to evolve a pet', 60, 4, 'Evolution', 'stone:1'],
];

export const BOOKS: Record<string, { r: 'Tank' | 'Brute'; n: string; sk: SkillTuple; d: string }> = {
  tb1: { r: 'Tank', n: 'Bulwark Tome', sk: ['Bulwark', 'G', 0, 4, 's'], d: 'guards the whole team' },
  tb2: { r: 'Tank', n: 'Siphon Tome', sk: ['Siphon Slam', 'a', 1.5, 3, 'm', 'drain'], d: 'a slam that heals you' },
  bb1: { r: 'Brute', n: 'Executioner Manual', sk: ['Execute', 'a', 2, 3, 'm', 'exec'], d: 'finishes weak foes' },
  bb2: { r: 'Brute', n: 'Frenzy Manual', sk: ['Frenzy', 'a', 0.7, 3, 'm', 'multi'], d: 'three rapid strikes' },
};

export const VG: [string, string, number, number, string][] = [
  ['Void Fang', 'All damage dealt +25%', 2500, 5, '🗡'],
  ['Rift Plate', 'Max HP +30%', 2500, 6, '🧱'],
  ['Null Ward', 'Damage taken -20%', 2500, 7, '🔰'],
  ['Abyss Lens', 'Skill power +25%', 2800, 8, '🔮'],
  ['Eclipse Core', 'ATK, DEF and HP +12%', 3500, 9, '🌑'],
];
export const VGN: Record<number, string> = {
  5: 'Void Fang',
  6: 'Rift Plate',
  7: 'Null Ward',
  8: 'Abyss Lens',
  9: 'Eclipse Core',
};

export const SKD: Record<SkillKind, string> = {
  a: 'Damage',
  A: 'Hits ALL foes',
  h: 'Heals an ally',
  b: 'Team ATK +30% (3 turns)',
  g: 'DEF x2 (3 turns)',
  G: 'Team DEF x2 (3 turns)',
  d: 'Foe takes combo damage',
  p: 'Damage + poison (3 turns)',
  W: 'Foe ATK -30% (3 turns)',
  S: 'Splits into two',
};

export const SIC: Record<SkillKind, string> = {
  a: '⚔',
  A: '✦',
  h: '✚',
  b: '▲',
  g: '◈',
  G: '⛨',
  d: '◎',
  p: '☠',
  W: '▼',
  S: '❖',
};

export const FLAGN: Record<SkillFlag, string> = {
  cleave: 'Cleave',
  snipe: 'Snipe',
  multi: 'Multi-hit',
  drain: 'Lifesteal',
  exec: 'Execute',
};

export const FLAGD: Record<SkillFlag, string> = {
  cleave: 'Also hits the next enemy in line for 60% damage.',
  snipe: 'Ignores the front line: strikes the enemy with the lowest health.',
  multi: 'Strikes 3 times (100%, 50%, 50%).',
  drain: 'Heals the attacker for 40% of the damage dealt.',
  exec: 'Deals +60% damage to enemies below 40% health.',
};

export const SKRNG: Record<SkillRange, string> = {
  m: 'Melee: the pet steps up to the target',
  r: 'Ranged: hits from where it stands',
  z: 'Area: strikes the whole enemy line',
  s: 'Support: aimed at your own team',
};

export const SKLONG: Record<SkillKind, (x: number, dm: number) => string> = {
  a: (x, dm) => `Hits the front enemy for ${x}\u00d7 your ATK, reduced by the foe's DEF.${dm ? ' At your current stats that is about ' + dm + ' damage before DEF.' : ''}`,
  A: (x, dm) => `Hits EVERY foe at ${x}\u00d7 your ATK each.${dm ? ' About ' + dm + ' per foe before DEF.' : ''} Best against full teams of five.`,
  h: (x) => `Heals the ally with the lowest health (strength ${x}\u00d7 your skill power).`,
  b: () => 'Raises your whole team\u2019s ATK by 30% for 3 turns. Cast it before your big hits.',
  G: () => 'Guards the whole team: everyone\u2019s DEF doubles for 3 turns.',
  g: () => 'Guards the caster itself: doubles its own DEF for 3 turns. Great for tanks guarding the front line.',
  d: () => 'Marks the front enemy: it takes +30% damage from every attack for 3 turns.',
  p: (x, dm) => `Damages the front enemy and poisons it for 3 turns, so it keeps losing HP.${dm ? ' Initial hit about ' + dm + '.' : ''}`,
  W: () => 'Weakens the enemy damage dealer with the strongest attack: its ATK drops by 30% for 3 turns.',
  S: () => 'Splits the caster into two bodies that share the fight.',
};

export const AD: AreaDef[] = [
  {
    n: 'Emerald Forest',
    pf: [[7, 10, 13], [6, 15, 18], [5, 20, 23], [7, 30, 34], [6, 36, 40], [7, 48, 52], [5, 54, 58], [6, 68, 72], [7, 76, 80]],
    wl: [],
    o: [['c', 6, 8, 0], ['m', 14, 8], ['c', 21, 4, 5], ['o', 27, 8], ['S', 38, 8], ['m', 44, 8], ['o', 50, 8], ['c', 56, 4, 1], ['R', 62, 6], ['R', 62, 7], ['R', 62, 8], ['c', 66, 8, 5], ['m', 72, 8], ['o', 80, 8], ['c', 84, 8, 0], ['m', 88, 8]],
    dc: ['tree', 'tree', 'lamp', 'tree', 'banner'],
  },
  {
    n: 'Crystal Cavern',
    pf: [[7, 8, 11], [5, 13, 16], [7, 20, 24], [6, 28, 31], [4, 33, 36], [6, 40, 44], [7, 50, 54], [5, 56, 59], [6, 66, 70], [7, 76, 80]],
    wl: [],
    o: [['o', 12, 8], ['c', 14, 4, 4], ['k', 18, 8], ['m', 26, 8], ['S', 34, 8], ['c', 34, 3, 5], ['k', 38, 8], ['o', 46, 8], ['R', 60, 6], ['R', 60, 7], ['R', 60, 8], ['c', 64, 8, 3], ['k', 72, 8], ['o', 80, 8], ['c', 84, 8, 2], ['g', 90, 8]],
    dc: ['crys', 'crys', 'brazier', 'crys'],
  },
  {
    n: 'Ancient Sanctuary',
    pf: [[7, 10, 13], [5, 16, 19], [7, 24, 28], [6, 32, 36], [4, 40, 44], [6, 50, 54], [7, 60, 64], [5, 66, 69], [6, 74, 78]],
    wl: [],
    o: [['v', 14, 8], ['c', 17, 4, 1], ['k', 22, 8], ['v', 30, 8], ['S', 38, 8], ['c', 42, 3, 5], ['o', 46, 8], ['R', 56, 6], ['R', 56, 7], ['R', 56, 8], ['c', 58, 8, 5], ['v', 64, 8], ['k', 70, 8], ['S', 76, 8], ['v', 82, 8], ['c', 86, 8, 0], ['x', 92, 8]],
    dc: ['pillar', 'brazier', 'banner', 'pillar'],
  },
];

const DCK = [
  ['brazier', 'banner', 'pillar', 'brazier'],
  ['crys', 'pillar', 'crys', 'crys'],
  ['pillar', 'crys', 'pillar', 'tree'],
  ['pillar', 'banner', 'lamp', 'pillar'],
  ['crys', 'pillar', 'crys', 'lamp'],
];

AD[3] = {
  n: 'Hearthmoor Town',
  pf: [],
  wl: [],
  dc: ['tree', 'lamp', 'banner', 'tree'],
  o: [
    ['N', 9, 8, 'rook'],
    ['N', 13, 8, 'fountain'],
    ['S', 17, 8],
    ['N', 21, 8, 'board'],
    ['N', 25, 8, 'warden'],
    ['X', 29, 8, 'tower'],
    ['N', 33, 8, 'nia'],
    ['N', 36, 8, 'lyra'],
    ['N', 39, 8, 'mabel'],
    ['N', 42, 8, 'bramble'],
    ['N', 45, 8, 'elspeth'],
    ['N', 48, 8, 'lumen'],
    ['N', 51, 8, 'tobias'],
    ['N', 54, 8, 'garrick'],
    ['N', 57, 8, 'jinx'],
    ['N', 31, 8, 'wick'],
    ['X', 60, 8, 'forest'],
  ],
};
AD[4] = {
  n: 'Spire Lobby',
  pf: [],
  wl: [],
  dc: ['pillar', 'brazier', 'banner'],
  o: [['X', 14, 8, 'home'], ['X', 44, 8, 'lift'], ['X', 74, 8, 'up1']],
};
for (let k = 1; k <= 30; k++) {
  const L = MME3.LV[k - 1];
  const n = L.sub;
  const o: (string | number)[][] = [['X', 3, 8, 'tower'], ['N', 7, 8, 'r' + k]];
  for (let j = 1; j <= n; j++) o.push(['D', Math.round(10 + ((j - 1) * 78) / (n - 1)), 8, k, j]);
  AD[4 + k] = { n: 'Level ' + k + ' \u00b7 ' + L.name, pf: [], wl: [], dc: DCK[(k - 1) % 5], o };
}
AD[35] = { n: 'Spire Roof', pf: [], wl: [], dc: ['pillar', 'brazier'], o: [['X', 6, 8, 'down'], ['X', 50, 8, 'void']] };
AD[36] = { n: 'Dense Forest', pf: [[7, 20, 23], [7, 40, 43]], wl: [], dc: ['tree', 'tree', 'lamp', 'tree'], o: [['X', 3, 8, 'town'], ['N', 9, 8, 'unknown']] };
{
  const L = MME3.LV[30];
  const o: (string | number)[][] = [['X', 3, 8, 'roof']];
  for (let j = 1; j <= 10; j++) o.push(['D', Math.round(10 + ((j - 1) * 78) / 9), 8, 31, j]);
  AD[37] = { n: 'Level 31 \u00b7 ' + L.name, pf: [], wl: [], dc: ['pillar', 'crys', 'pillar', 'crys'], o };
}

export const NPC_UNLOCK: Record<string, number> = {
  rook: 0,
  nia: 1,
  lumen: 2,
  bramble: 3,
  mabel: 5,
  tobias: 7,
  elspeth: 10,
  garrick: 13,
  lyra: 17,
  jinx: 20,
};

export const NP: Record<string, [string, number, number, string, string, string, string, string]> = {
  r1: ['Pip Emberwick', 16, 4, 'L', 'c', 'l', 'fe9,f93,322', 'Ooh! The doors light up when you are strong enough! Press E on one to peek inside!'],
  r6: ['Madame Ashleaf', 30, 5, 'L', 'b', 'j', 'b42,ea3,532', 'In my day, a Cleanse Tonic cured burn and poison alike... now, where was I?'],
  r11: ['Brakka Stonegear', 20, 9, 'L', 'n', 'g', '555,f61,c84', 'Hmph. Tempering Crystals make a charm hit harder. That will hold. (Travelling merchant: his stall will open in Hearthmoor.)'],
  r16: ['Sir Corvin Ashguard', 32, 7, 'L', 'h', 'x', '334,c22,ccd', 'Hail, traveller. By my oath, the guardian of these ramparts strikes hard. Bring shields.'],
  r21: ['Vessa Copperhand', 24, 5, 'L', 'g', 'i', 'b73,f83,223', 'Forge science! Evolution stones are... wait, no, hold on. Did you eat today?'],
  r26: ['Ignatia, Keeper of the Flame', 30, 6, 'F', 'd', 'w', 'fe9,fb3,c22', 'Even ashes remember warmth. Three flames await each companion: Awakened, Ascended, Transcendent.'],
  r2: ['Old Marrow', 22, 5, 'L', 'b', 's', '389,ed9,642', 'Arr, lad! Water douses Fire, Fire scorches Earth. The wheel keeps turning.'],
  r7: ['Nerissa Pearlpurse', 26, 6, 'T', 'n', 'o', 'f8a,5ee,fd9', 'Darling, pearls for pennies! (Travelling merchant: her stall will open in Hearthmoor.)'],
  r12: ['Hesper Rimewick', 26, 8, 'L', 'd', 's', 'eff,36a,124', 'Eleven below. Fascinating. Old maps speak of a door that eats colour.'],
  r17: ['Quillby the Living Tome', 18, 5, 'F', 'g', 'b', '853,fed,248', 'Ahem. Water beats Fire [see page 40]... Fire beats Earth, I mean.'],
  r22: ['Captain Jolt Marlow', 28, 9, 'L', 'h', 'l', '0ed,e4a,112', 'Hold fast! Storms are free fuel! Stock up before you climb higher!'],
  r27: ['Brother Selk', 34, 6, 'R', 'd', 'u', '124,4ef,acf', '...the deep... remembers... every... victory...'],
  r3: ['Mossy Tuck', 14, 6, 'L', 'e', 'o', '5a3,864,fed', 'Hm hm. Tanks in front, plants with tough roots. Support in the back, delicate flowers.'],
  r8: ['Gruntwald', 34, 10, 'W', 'h', 'x', '778,95e,ec4', 'Careful... careful. Gems sing... sing... when tempered... tempered.'],
  r13: ['Auntie Clayra', 22, 8, 'L', 'o', 'o', 'c63,2aa,fb3', 'Dear, eat something! (Travelling merchant: her stall will open in Hearthmoor.)'],
  r18: ['Thessaly Dusk', 32, 4, 'L', 'b', 'l', '111,ede,563', "Cheerful place, isn't it. The barrow keeps its dead very politely."],
  r23: ['Zahir the Cliffcrier', 26, 5, 'L', 'd', 'v', 'da6,a32,23a', 'Hear me! Hear me! The canyon shouts back, so tell a tall tale!'],
  r28: ['Gemma Lodestar', 16, 5, 'L', 'g', 'g', 'd28,2c7,fd6', 'Not "blue". Sapphire. Three crystals fuse into one of the next tier.'],
  r4: ['Wren Quickfeather', 20, 4, 'L', 'o', 'w', '7cf,fff,fd7', 'Tweet-I mean hello! Deliveries are my life! Mind the wind!'],
  r9: ['Mr. Pomello', 24, 8, 'B', 'o', 'a', 'fb8,9ec,ffe', 'Ripe and light, take a bite! (Travelling merchant: his stall will float to Hearthmoor.)'],
  r14: ['Dame Aurelia Sailcloth', 32, 6, 'R', 'n', 'k', 'fed,47c,c94', 'Wind is turning. Best hurry. Speed decides who acts first.'],
  r19: ['Signalman Odo', 28, 4, 'L', 'o', 'f', '124,fff,c33', 'Aye. Confirmed. Over. The boss strikes hard; shield up.'],
  r24: ['Naali Skyweaver', 30, 4, 'F', 'a', 'i', '4e9,a7f,eff', 'The sky has a door... that is not there? Do you see it too?'],
  r29: ['Hush, the Stillkeeper', 30, 6, 'F', 'd', 'n', 'cde,fff,78a', '...Stillness. Breathe.'],
  r5: ['Grizzle Sparkwick', 24, 5, 'L', 'f', 'i', 'fd3,863,fed', 'Bzzt! Do not touch me! Lightning stuns, so keep your distance!'],
  r10: ['Fenwick Rodd', 34, 4, 'L', 'b', 'r', 'b73,fe4,35a', 'Guaranteed shocking! (Travelling merchant: his stall will open in Hearthmoor.)'],
  r15: ['Professor Ottilie Brass', 24, 6, 'L', 'g', 'p', '115,da3,eef', 'Fascinating! SKL decides initiative and critical hits! I counted the stars twice!'],
  r20: ['Mortimer Voltgrave', 32, 4, 'L', 'b', 'l', '101,fd3,84e', 'Dead on time. Shocking, I know. The catacombs hum with the departed.'],
  r25: ['Quartermaster Dyna', 22, 8, 'W', 'n', 'c', '89a,fe4,223', 'Query: upgrade? Answer: yes. Tier 6 equipment needs rare materials.'],
  r30: ['Herald Tempestra', 32, 6, 'R', 'k', 't', '62b,fd4,eef', 'HEAR YE! The Thunder Sovereign awaits beyond these doors!'],
  nia: ['Nia Quickstep', 18, 4, 'L', 'g', 'w', '3ca,fc4,738', 'Late, late, late! Delivery quests are coming soon!'],
  lyra: ['Bard Lyra Dawnstring', 24, 4, 'L', 'o', 'm', 'a4e,fd6,236', 'Hidden things sing if you listen. Hunt quests are coming soon!'],
  mabel: ['Mabel Thimble', 18, 8, 'L', 'c', 'i', 'e7a,fed,536', 'Thread and feathers, dearie! Gathering quests are coming soon!'],
  bramble: ['Professor Bramble', 22, 5, 'L', 'b', 'b', '654,fed,365', 'Hoo, fascinating. Pet lore quests are coming soon!'],
  elspeth: ['Dr. Elspeth Vial', 24, 5, 'L', 'c', 'j', 'fff,4c8,825', 'Stand still. Herb-gathering quests are coming soon!'],
  tobias: ['Tobias Wicker', 34, 3, 'L', 'b', 's', 'ca4,48a,753', 'Pests in the field, I reckon. Pest quests are coming soon!'],
  garrick: ['Garrick Stonepath', 34, 3, 'L', 'b', 'p', '876,357,db6', 'Coordinates matter. Exploration quests are coming soon!'],
  lumen: ['Sister Lumen', 28, 6, 'R', 'n', 'h', 'ffb,fc6,acf', 'Blessings upon you. Escort quests are coming soon!'],
  jinx: ['Jinx, the Masked Collector', 24, 5, 'L', 'm', 'g', 'e36,225,fe6', 'Double or nothing? Special fights are coming soon!'],
  rook: ['Captain Rook Brannigan', 26, 8, 'L', 'h', 'v', '722,ca6,112', 'Listen up, recruit. Battle quests are coming soon!'],
  unknown: ['Unknown', 32, 6, 'R', 'd', 'u', '1a1028,8a4aff,3a2468', '...'],
  wick: ['Wick, the Rift Peddler', 26, 6, 'R', 'd', 'u', '2a1048,c070ff,e8d0ff', 'Psst. Gear from the other side. Only the finest.'],
};

export const CHAP: [number, string, string][] = [
  [0, 'The Spire Wakes', 'Once a century the Spire of Trials lights its windows. This year the five rune-lanterns on its roof are guttering, and cold air leaks from a sealed gate on the top floor. Warden Brannoc asks you to climb and see why.'],
  [1, 'Embers in the Meadow', 'Emberpuff is beaten and Cinderbrook breathes again. The guardian\u2019s fur carried grey ash that was not fire: something cold has touched the Spire.'],
  [3, 'The Lantern Dims', 'Three floors cleared. Professor Bramble finds that each guardian guards a shard of the Rune Ring. The ring is what keeps the roof gate shut.'],
  [5, 'Fire Rune Restored', 'The first element is cleared. The Fire lantern burns bright again, but the other four still flicker.'],
  [10, 'Tides Turn', 'Water\u2019s floors fall quiet. Sister Lumen says the guardians were not evil, only afraid: something whispers to them at night.'],
  [15, 'Roots Remember', 'Earth steadies. Garrick\u2019s survey maps show the whisper comes from the roof, not from below.'],
  [20, 'Storm on the Horizon', 'Wind answers. Jinx hints that a cloaked stranger in a dense forest far to the east is gathering old runestones.'],
  [25, 'The Last Lantern', 'Only Lightning remains. Every rune you restore makes the sealed gate on the roof shudder.'],
  [30, 'The Sealed Gate', 'All thirty guardians are calmed. The sealed gate hums on the Spire roof. Somewhere east of town, a stranger may know how to open it.'],
];

export const NPCL: Record<string, [number, string][]> = {
  warden: [
    [0, 'The Spire lights once a century, traveller. The lanterns are failing. Climb, and bring me word.'],
    [10, 'You have climbed far. Whatever is whispering to the guardians, you are closing in on it.'],
    [30, 'The gate on the roof is stirring. You will need a key. Seek it before you go.'],
  ],
  rook: [
    [0, 'Captain Rook Brannigan, Hearthmoor Guard. The Spire used to be a school for trainers; now it is a crack in our wall. Win a few fights, recruit, then we talk.'],
    [5, 'Good form. My scouts say the lower floors are calmer since you passed through. Keep going.'],
    [20, 'My guard holds the town. You hold the Spire. That is the deal.'],
  ],
  nia: [
    [1, 'Late, late, late! Oh, you beat Emberpuff? The ash it left on my parcels was cold. Cold ash, who ever heard of such a thing?'],
    [10, 'Every delivery route now goes around the Spire. Odd things happen near the roof gate.'],
  ],
  lumen: [
    [2, 'Blessings upon you. The tortoise king slept for a hundred years and woke afraid. Something frightened him.'],
    [15, 'I sat with the guardians you spared. They all describe the same dream: a door, and a voice behind it.'],
  ],
  bramble: [
    [3, 'Hoo, fascinating. Three guardians, three rune shards, set in their chests like seeds. The Spire was built to hold them.'],
    [15, 'The Rune Ring, once whole, keeps the roof gate shut. Each element is one of its five links.'],
  ],
  mabel: [
    [5, 'Thread and feathers, dearie! The fire-lantern glow is back in my window. I stitched your team a banner to match.'],
    [20, 'The old wives sing of a key stitched from five threads. Five, always five.'],
  ],
  tobias: [
    [7, 'Pests in the field have gone strangely calm. Even the crows. Something big is holding its breath.'],
    [25, 'Quiet field, quiet barn. I do not like it. Hold the roof, friend.'],
  ],
  elspeth: [
    [10, 'Stand still. The herbs near the tower bloom grey now. Your fights are curing the soil, I think.'],
    [25, 'Grey herbs are green again on the lower floors. Keep climbing.'],
  ],
  garrick: [
    [13, 'Coordinates matter. I mapped the whisper: it comes from the roof, not below. Strange for a sound.'],
    [30, 'The roof gate sits exactly above the town fountain. The Spire was built to stand on it.'],
  ],
  lyra: [
    [17, 'Hidden things sing if you listen. The Spire hums in five notes. Four now, soon five again.'],
    [30, 'When the five notes join, the gate sings its own note. I will not play it. You should not hear it.'],
  ],
  jinx: [
    [20, 'Double or nothing? Heh, no: I owe you a tip. A cloaked stranger in the dense forest east of town collects old runestones. Odd fellow.'],
    [30, 'The stranger in the east forest only speaks to those who finished every request and conquered the whole Spire. That means you.'],
  ],
};

export interface QuestDef {
  id: string;
  npc: string;
  t: string;
  x: string;
  type: 'win' | 'kill' | 'hatch' | 'boss' | 'gold' | 'level' | 'evolve';
  el: ElCode | 0;
  need: number;
  rw: { g?: number; i?: Record<number, number> };
}

export const QD: QuestDef[] = (
  [
    ['rook', 'Recruit\u2019s Drill', 'Win 3 fights in the Spire.', 'win', 0, 3, { g: 40 }],
    ['rook', 'Veteran\u2019s Drill', 'Win 20 fights. The Guard pays well.', 'win', 0, 20, { g: 120, i: { 4: 1 } }],
    ['nia', 'Cold Ash Parcels', 'Defeat 12 Fire enemies so my routes are safe.', 'kill', 'f', 12, { g: 60 }],
    ['nia', 'Express Run', 'Win 10 more fights for my deliveries.', 'win', 0, 10, { i: { 1: 1 }, g: 30 }],
    ['lumen', 'A Gentle Nursery', 'Hatch 1 egg. New life soothes the guardians.', 'hatch', 0, 1, { g: 70 }],
    ['lumen', 'Cradle of Five', 'Hatch 3 eggs in total.', 'hatch', 0, 3, { i: { 3: 1 }, g: 50 }],
    ['bramble', 'Field Study', 'Defeat 25 enemies so I can study the rune shards.', 'kill', 0, 25, { g: 90 }],
    ['bramble', 'Shard Hunter', 'Defeat 3 floor bosses.', 'boss', 0, 3, { i: { 2: 1 }, g: 60 }],
    ['mabel', 'Banner Thread', 'Earn 300 gold; I will stitch you a banner.', 'gold', 0, 300, { g: 100 }],
    ['mabel', 'Embers and Thread', 'Defeat 30 Fire enemies.', 'kill', 'f', 30, { i: { 4: 1 } }],
    ['tobias', 'Quiet Fields', 'Defeat 15 Earth enemies troubling my crops.', 'kill', 'n', 15, { g: 120 }],
    ['tobias', 'Harvest Trials', 'Win 25 fights.', 'win', 0, 25, { i: { 1: 1, 2: 1 } }],
    ['elspeth', 'Grey Herbs', 'Raise any pet to Lv 25.', 'level', 0, 25, { i: { 3: 1 }, g: 80 }],
    ['elspeth', 'Tidal Remedy', 'Defeat 20 Water enemies.', 'kill', 'w', 20, { g: 150 }],
    ['garrick', 'Survey Escort', 'Defeat 5 floor bosses.', 'boss', 0, 5, { g: 180 }],
    ['garrick', 'Long Survey', 'Win 40 fights.', 'win', 0, 40, { i: { 4: 1 }, g: 60 }],
    ['lyra', 'Awakening Song', 'Evolve a pet once.', 'evolve', 0, 1, { g: 200 }],
    ['lyra', 'Wind Chorus', 'Defeat 30 Wind enemies.', 'kill', 'i', 30, { i: { 4: 1 } }],
    ['jinx', 'Double or Nothing', 'Earn 1000 gold in total.', 'gold', 0, 1000, { g: 250 }],
    ['jinx', 'Final Wager', 'Defeat 8 floor bosses.', 'boss', 0, 8, { i: { 4: 1, 3: 1 }, g: 100 }],
  ] as const
).map((q, i) => ({
  id: 'q' + i,
  npc: q[0],
  t: q[1],
  x: q[2],
  type: q[3],
  el: q[4],
  need: q[5],
  rw: q[6] as { g?: number; i?: Record<number, number> },
}));

export interface TutorialStep {
  ev: string;
  tgt?: string;
  gl?: string;
  ob: string;
  say?: string;
  tip?: string;
}

export function buildTutorial(isPhone: boolean): TutorialStep[] {
  const IE = isPhone ? 'tap it' : 'press E';
  const TAPC = isPhone ? 'tap your character or the object' : 'press E';
  return [
    {
      ev: 'move',
      tgt: 'rook',
      ob: isPhone ? 'Touch and hold in front of your character to walk right' : 'Hold D (or \u2192) to walk right',
      say:
        'Welcome, recruit! I am Captain Rook, your guide. First, learn to move. ' +
        (isPhone
          ? 'Touch and hold the screen in front of your character to walk forward, or behind it to walk back.'
          : 'Hold D or the right arrow to walk right, and A or the left arrow to walk left.') +
        ' Follow the golden arrow and line!',
    },
    {
      ev: 'jump',
      tgt: 'rook',
      ob: isPhone ? 'Tap above your character to jump' : 'Press W or Space to jump',
      say: 'Good! Now jump: ' + (isPhone ? 'tap the screen above your character.' : 'press W or Space.'),
    },
    {
      ev: 'rook',
      tgt: 'rook',
      ob: 'Walk east to Captain Rook and talk to him (' + IE + ')',
      say: 'Nice! To interact with people, doors and signs, stand next to them and ' + TAPC + '. Come and find me to the east.',
    },
    {
      ev: 'pets',
      gl: 'hud-pets',
      ob: isPhone ? 'Tap the glowing Pets button' : 'Press I (or the glowing Pets button)',
      say: 'Welcome to Hearthmoor. You have one partner: Ember Cub, a Fire caster. Pets are everything here. Open your Pets page.',
    },
    {
      ev: 'skills',
      gl: 'pets-skills-tab',
      ob: 'Tap the glowing Skills tab',
      tip: 'STATS tab: every level gives 3 points, and any number can go into one stat (ATK, DEF, HP or SKILL). Points cost gold. SKILLS tab: read what each skill does.',
    },
    {
      ev: 'fountain',
      tgt: 'fountain',
      ob: 'Close the page, then use the fountain (' + IE + ')',
      say: 'Good. Pets grow stronger by levelling up and spending points. Now explore town: the fountain heals your whole team for free. Fights only heal 30%, so remember it!',
    },
    {
      ev: 'shop',
      tgt: 'S',
      ob: 'Open the shop, the red-striped stall (' + IE + ')',
      say: 'That is the shop, the only one you will find in the Spire\u2019s towns. Gold is used for everything: items, upgrades and evolving.',
    },
    {
      ev: 'buy',
      gl: 'shop-first',
      ob: 'Buy the Attack Charm (35g)',
      tip: 'Equip it from a pet\u2019s page (Item button). Gold comes from fights.',
    },
    {
      ev: 'board',
      tgt: 'board',
      ob: 'Read the notice board (' + IE + ')',
      say: 'Nice. Now read the notice board.',
    },
    {
      ev: 'journal',
      gl: 'hud-journal',
      ob: isPhone ? 'Tap the glowing Journal button' : 'Open the Journal (press J, or the glowing button)',
      tip: 'The Journal records the story. New townsfolk arrive as you beat bosses.',
    },
    {
      ev: 'warden',
      tgt: 'warden',
      ob: 'Talk to Warden Brannoc at the tower gate (' + IE + ')',
      say: 'The Journal tracks the story as you climb. Now meet the Warden at the tower gate, far to the east.',
    },
    {
      ev: 'tower',
      tgt: 'tower',
      ob: 'Enter the Tower (' + IE + ' at the gate)',
      say: 'The Spire has thirty floors, one themed room per level. Go through the gate when you are ready.',
    },
    {
      ev: 'room1',
      tgt: 'tw1',
      ob: 'Take the stairs on the right up to floor 1, then step into the Level 1 portal (' + IE + ')',
      tip: 'The lift on the far left rides to any floor you have cleared. Each floor has a portal to that level\u2019s room.',
    },
    {
      ev: 'door',
      tgt: 'door:1',
      ob: 'Walk to the first door and enter it (' + IE + ')',
      say: 'This is the level room. Each door is one fight and they open in order. The last door is the boss. Try the first door.',
    },
    {
      ev: 'fight',
      gl: 'door-start',
      ob: 'Read the glowing enemy name, then press Start',
      tip: 'Every creature is named for where it lives, so names tell you about the region and what to expect. Stars: 1 for a win, 2 if no pet falls, 3 if all stay above half HP.',
    },
    {
      ev: 'win',
      gl: 'battle-skill',
      ob: 'Win the fight! Tap a glowing skill, it hits the front enemy',
      tip: 'Tap Details for what each skill does.',
    },
    {
      ev: 'win2',
      tgt: 'door:2',
      ob: 'Enter the second door and win again',
      say: 'Well done! Doors open in order. Head to door 2. Read the new enemy name when you arrive: every region has its own creatures, and the names show how the world fits together.',
    },
    {
      ev: 'petsLv',
      gl: 'hud-pets',
      ob: isPhone ? 'Tap the glowing Pets button' : 'Press I (or the glowing Pets button)',
    },
    {
      ev: 'atk',
      gl: 'stat-skl',
      ob: 'Put all your points into SKILL (use +1 or MAX on the glowing box)',
      tip: 'Ember Cub is a caster, so Skill is its main stat: it raises skill power and speed.',
    },
    {
      ev: 'boss',
      tgt: 'door:99',
      ob: 'Close the page and beat the boss behind the last door',
      tip: 'Pets recover 30% HP after each fight. Bosses drop Eggs of their own element, and the higher the floor, the stronger the egg.',
    },
    {
      ev: 'hatch',
      gl: 'egg-hatch',
      ob: 'Open your Pets page and hatch the Egg',
      say: 'You beat the boss! It dropped an Egg. Open your Pets page, find the Egg in the list and press Hatch, then add your new pet to the team. Each element has four pets: brute, tank, caster and support.',
      tip: 'Eggs drop only from bosses (40%, and your first bosses always give one).',
    },
    {
      ev: 'team',
      gl: 'pet-add-team',
      ob: 'Press Add to team so your new pet joins the fight',
      tip: 'Your team holds up to 5 pets. Tanks stand in front, casters in the middle and support at the back.',
    },
    {
      ev: 'back',
      tgt: 'portal',
      ob: 'Walk to the glowing portal at the end of the map and use it (' + IE + ')',
      say: 'A new partner! Beating a boss opens a portal at the end of the map. Walk to it to return to the tower.',
    },
    {
      ev: 'home',
      tgt: 'twhome',
      ob: 'Take the lift down to the ground floor and leave through the tower gate',
      say: 'Back in the tower. A side quest is waiting for you in town. Use the lift on the far left to reach the ground floor, then leave through the gate.',
    },
    {
      ev: 'rook2',
      tgt: 'rook',
      ob: 'Talk to Captain Rook' + (isPhone ? ' (tap him)' : ' (press E)'),
      tip: 'Townsfolk give side quests. Rook has your first one ready.',
    },
    {
      ev: 'claim',
      gl: 'quest-claim',
      ob: 'Press the glowing Claim reward button',
      tip: 'Every helper has TWO requests. Finishing the first unlocks the second. New helpers arrive as you beat bosses.',
    },
  ];
}
