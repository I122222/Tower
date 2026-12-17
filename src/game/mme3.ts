export type ElementName = 'fire' | 'water' | 'earth' | 'wind' | 'lightning' | 'void';
export type PetElementName = 'fire' | 'water' | 'earth' | 'wind' | 'lightning';
export type EnemyRole = 'brute' | 'tank' | 'caster' | 'support' | 'healer';
export type PetRole = 'tank' | 'damage' | 'support';

export interface LevelDef {
  k: number;
  name: string;
  boss: string;
  el: ElementName;
  sub: number;
}

export interface EncounterDef {
  id: string;
  k: number;
  j: number;
  w?: number;
  kind: 'normal' | 'boss' | 'wave';
  n: number;
  boss: boolean;
  elite?: boolean;
  void: boolean;
  lv: number;
}

export interface EnemyPreviewEntry {
  name: string;
  family: string;
  role?: EnemyRole;
  k: number;
  boss: boolean;
  el: ElementName;
  lv: number;
  tier: number;
  void: boolean;
  lvShown: string | number;
  tierLabel: string;
}

export interface LootPreviewEntry {
  key: string;
  label: string;
}

export interface SubPreview {
  id: string;
  k: number;
  j: number;
  title: string;
  boss: boolean;
  intro: string;
  stars: number;
  enemies: EnemyPreviewEntry[];
  hiddenWaves: number;
  loot: LootPreviewEntry[];
  unlocked: boolean;
  reason: string;
}

export interface MME3State {
  v: number;
  prog: number[];
  v31: number[];
  pets: unknown[];
  eggs: unknown[];
  masters: unknown[];
  inv: Record<string, number>;
  equip: unknown[];
  gold: number;
  quests: Record<string, unknown>;
  claimed: Record<string, number>;
  flags: {
    voidKey: boolean;
    level31: boolean;
    voidWon?: boolean;
    rs?: number;
    uq?: number;
    uqp?: number;
  };
  stats: { battles: number; waves: number; kills: number; bosses: number; time: number };
  settings: { music: number; sfx: number; mute: boolean; speed: number };
  legacy?: unknown;
  where?: number;
  floor?: number;
  stars?: Record<string, number>;
  tut?: number;
  qs?: Record<string, number>;
  qc?: Record<string, number>;
  met?: Record<string, number>;
  seen?: Record<string, number>;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const CFG = {
  SAVE: 'mme3',
  CAP: 60,
  FORMS: ['Base', 'Awakened', 'Ascended', 'Transcendent'] as const,
  STAGE_CAP: [15, 30, 45, 60] as const,
  STAGE_MUL: [1, 1.2, 1.4, 1.6] as const,
  SKL_MUL: [1, 1.07, 1.13, 1.2] as const,
  PTS_LV: 3,
  PTS_EVO: 10,
  PT: { hp: 5, atk: 0.8, def: 0.6, skl: 0.3 },
  MAX_SHARE: 1,
  TOUGH: 1.1,
  VOID: { hp: 1.2, atk: 1.15, def: 1.1, res: 0.5, hidden: '???' },
  HEAL_AFTER_SUB: 0.3,
};

export const ELS: PetElementName[] = ['fire', 'water', 'earth', 'wind', 'lightning'];
export const BEATS: Record<PetElementName, PetElementName> = {
  water: 'fire',
  fire: 'earth',
  earth: 'lightning',
  lightning: 'wind',
  wind: 'water',
};

export const SUBS = (k: number): number => (k <= 7 ? k + 2 : 10);
export const elementOf = (k: number): ElementName => (k === 31 ? 'void' : ELS[(k - 1) % 5]);

const SCN = (
  'Warm sunlight spills over Cinderbrook, where flowers glow like banked coals.|Chimney smoke drifts across the meadow and the grass crackles underfoot.;' +
  'Salt wind and gull cries greet you along Tidemark Shore.|Tide pools shimmer between the rocks, hiding more than shells.;' +
  'Giant roots arch overhead in Rootstone Hollow, lit by mushroom lamps.|The soil here is damp and old and remembers every footstep.;' +
  'Rope bridges sway above the clouds on Skyreach.|The wind pulls at your cloak as the ground drops away.;' +
  'Static prickles your fur across the Crackling Moors.|Ball lightning drifts lazily over the heather.;' +
  'Autumn leaves glow with sap-fire in Emberwood Grove.|Embers drift down like slow orange snow.;' +
  'Glass bubbles drift over the stalls of the Coral Bazaar.|Sunken lanterns paint the water-streets in teal and gold.;' +
  'Mine carts rust in the crystal tunnels of the Quarry of Echoes.|Every footstep returns a second later from somewhere deeper.;' +
  'Petals swirl between the floating trees of Cloud Orchard.|The orchard drifts gently, and the fruit hums in the breeze.;' +
  'Lantern-hung lightning rods crackle over Rodsmith Market.|Merchants shout over the buzz of captured sparks.;' +
  'Lava wheels turn slowly along the Magma Mill Road.|The obsidian bridges ring with heat as you cross.;' +
  'Frozen waterfalls hang like glass curtains at Frostmere Falls.|Cold mist beads on your whiskers as the ice creaks.;' +
  'Terracotta terraces climb the hills of the Highlands.|Clay houses stand empty, their doors still warm from the sun.;' +
  'Windmills turn in a long, restless line across the steppe.|Kites strain at their strings and the grass bends flat.;' +
  'Brass telescopes tilt toward a sky that hums with power.|The observatory floor glows where lightning once struck.;' +
  'Scorched banners flap on the Ashen Ramparts.|Cinders crunch on the old castle stairs.;' +
  'Books float past the flooded shelves of the Drowned Library.|Ink clouds bloom in the water as pages turn on their own.;' +
  'Burial mounds bulge from the earth at the Sunken Barrow.|Mist pools among the ancient ruins and the stones lean closer.;' +
  'Flag towers crowd the sky fortress of Stormwatch.|Thunder rolls below the battlements and the stairs shake.;' +
  'Arcing wires crawl across the walls of the Tempest Catacombs.|Every coffin lid buzzes with a faint blue light.;' +
  'Conveyor belts clatter through the heat of Copperwire Foundry.|Molten copper glows in every trough and gear.;' +
  'A storm-lit ocean heaves beneath the platforms of the Neon Storm Sea.|Neon spray flashes with every roll of thunder.;' +
  'Lightning geysers burst between the stone arches of Thunderclap Canyon.|The canyon walls shudder and sing.;' +
  'Aurora light ripples across the frozen ridges of Aurora Peaks.|Snow squeaks underfoot and the sky glows green.;' +
  'Charged banners crackle on the walls of the Citadel of Sparks.|Every doorknob stings and every hall hums.;' +
  'Embers rise in a spiral around the Phoenix Spire.|The temple stones glow like the inside of a hearth.;' +
  'Kelp lights sway in the deep halls of the Abyssal Cathedral.|The pews are coral and the choir is the sea itself.;' +
  'Veins of molten gold run through the Heart of the Mountain.|The cavern glitters with gems, and the dark between them watches.;' +
  'The sky holds its breath at the Eye of the Cyclone.|Spiral ruins turn slowly around a perfect, silent centre.;' +
  'A storm-wrapped throne towers over the final hall.|Lightning crawls across the floor to meet you.;' +
  'Colours drift apart in the Void, and nothing here has a name.|Floating islands hang upside down over an endless hum.'
).split(';');

export const LV: LevelDef[] = (
  'Cinderbrook Meadow|Emberpuff, the Overgrown Salamander;Tidemark Shore|Tidecrab Matriarch;Rootstone Hollow|Mossback Tortoise King;Skyreach Bridges|Gale Harpy Queen Ilyra;Crackling Moors|Stormhorn Ram;' +
  'Emberwood Grove|Kindleback Boar King;Coral Bazaar|Pearl Siren Maera;Quarry of Echoes|Geode Colossus;Cloud Orchard|Zephyr Stag Aelor;Rodsmith Market|Brigand Chief Zapp;' +
  'Magma Mill Road|Forgeclaw Golem;Frostmere Falls|Glacier Wyrm Skarn;Terracotta Highlands|Mesa Titan Orrun;Windmill Steppe|Tempest Roc;Skyforge Observatory|Astral Arcanist Voltessa;' +
  'Ashen Ramparts|Captain Brandar, the Cinder Knight;Drowned Library|Inkwell Leviathan;Sunken Barrow|Barrow Lord Gravik;Stormwatch Citadel|Admiral Vael Skystrider;Tempest Catacombs|Wraith Duke Volthar;' +
  'Copperwire Foundry|Furnace Golem Tessar;Neon Storm Sea|Maelstrom Kraken;Thunderclap Canyon|Canyon Drake Rovvar;Aurora Peaks|Aurora Elk Spirit Lumen;Citadel of Sparks|Archon Voltaire;' +
  'Phoenix Spire|Solaris, the Cinder Phoenix;Abyssal Cathedral|Archbishop Nythra, the Kraken Priestess;Heart of the Mountain|Diamondscale Terrath;Eye of the Cyclone|Aeolus, the Cyclone Wyrm;The Thunder Throne|Thunder Sovereign Zerath;' +
  'The Void Dimension|The Hollow Sovereign'
)
  .split(';')
  .map((s, i) => {
    const [name, boss] = s.split('|');
    return { k: i + 1, name, boss, el: elementOf(i + 1), sub: SUBS(i + 1) };
  });

export const enemyCount = (k: number, j: number): number =>
  k === 31 ? (j === 10 ? 1 : 5) : j === SUBS(k) ? 1 : Math.min(k, 5);

const lerp = (T: readonly [number, number][], x: number): number => {
  for (let i = 1; i < T.length; i++) {
    if (x <= T[i][0]) {
      const a = T[i - 1],
        b = T[i];
      return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
    }
  }
  return T[T.length - 1][1];
};

const ENEMY_CURVE: readonly [number, number][] = [
  [0, 1],
  [1, 2],
  [5, 11],
  [10, 24],
  [15, 36],
  [20, 46],
  [25, 53],
  [30, 58],
];
const PET_CURVE: readonly [number, number][] = [
  [0, 1],
  [1, 1],
  [5, 8],
  [10, 18],
  [15, 28],
  [20, 38],
  [25, 49],
  [30, 60],
];

export const enemyCurve = (k: number): number => Math.round(lerp(ENEMY_CURVE, k));
export const petCurve = (k: number): number => Math.round(lerp(PET_CURVE, k));

export const encLevel = (k: number, j: number, boss: boolean): number => {
  if (k === 31) {
    if (j === 10) return 76;
    const b = 62 + (j - 1);
    return boss ? b + 4 : b;
  }
  const lv = Math.round(lerp(ENEMY_CURVE, k - 1 + j / SUBS(k)));
  return boss ? lv + (k < 4 ? 2 : 3) : lv;
};

let _encCache: EncounterDef[] | null = null;
export function encounters(): EncounterDef[] {
  if (_encCache) return _encCache;
  const out: EncounterDef[] = [];
  for (const L of LV) {
    for (let j = 1; j <= L.sub; j++) {
      if (L.k === 31 && j < 10) {
        for (let w = 1; w <= 3; w++) {
          const b = w === 3 && j % 3 === 0;
          out.push({
            id: `L31-${j}-w${w}`,
            k: 31,
            j,
            w,
            kind: 'wave',
            n: 5,
            boss: b,
            elite: w === 3,
            void: true,
            lv: encLevel(31, j, b),
          });
        }
      } else {
        const b = j === L.sub;
        out.push({
          id: `L${L.k}-${j}`,
          k: L.k,
          j,
          kind: b ? 'boss' : 'normal',
          n: enemyCount(L.k, j),
          boss: b,
          void: L.k === 31,
          lv: encLevel(L.k, j, b),
        });
      }
    }
  }
  return (_encCache = out);
}

export function check() {
  const e: string[] = [];
  const E = encounters();
  const want = [3, 4, 5, 6, 7, 8, 9];
  let sub = 0;
  if (LV.length !== 31) e.push('levels!=31');
  LV.forEach((L) => {
    sub += L.sub;
    if (L.sub !== (L.k <= 7 ? want[L.k - 1] : 10)) e.push('sublevel count L' + L.k);
  });
  if (sub !== 282) e.push('sublevels ' + sub);
  if (E.length !== 300) e.push('encounters ' + E.length);
  if (new Set(E.map((x) => x.id)).size !== E.length) e.push('duplicate encounter ids');
  const early: Record<string, number> = {
    'L1-1': 1,
    'L1-2': 1,
    'L1-3': 1,
    'L2-1': 2,
    'L2-2': 2,
    'L2-3': 2,
    'L2-4': 1,
    'L3-1': 3,
    'L4-1': 4,
    'L5-1': 5,
  };
  for (const id in early) {
    const x = E.find((y) => y.id === id);
    if (!x || x.n !== early[id]) e.push('enemy count ' + id);
  }
  E.filter((x) => x.k >= 5 && x.k <= 30 && x.kind === 'normal' && x.n !== 5).forEach((x) =>
    e.push('not 5 enemies ' + x.id)
  );
  LV.filter((L) => L.k <= 30).forEach((L) => {
    if (E.find((x) => x.k === L.k && x.j === L.sub)?.kind !== 'boss') e.push('boss missing L' + L.k);
  });
  return { ok: !e.length, errors: e, levels: LV.length, sublevels: sub, encounters: E.length };
}

export const enemyTier = (k: number): number => (k === 31 ? 3 : Math.min(3, Math.floor((k - 1) / 8)));
export const tierLabel = (t: number): string => (t >= 3 ? 'Transcendent' : '\u2605'.repeat(t));

const VFAM: Record<string, EnemyRole> = {
  hollow_knight: 'brute',
  rift_wisp: 'support',
  null_slug: 'tank',
  echo_mimic: 'caster',
  gloom_moth: 'caster',
  shard_wraith: 'brute',
};

const hash = (a: number, b: number): number => {
  let h = Math.imul(a, 374761393) + Math.imul(b, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
};

const nice = (s: string): string => s.replace(/(^|_)(\w)/g, (_m, a, c) => (a ? ' ' : '') + c.toUpperCase());

export const ROSTER: Record<PetElementName, [string, string, EnemyRole][]> = {
  fire: [
    ['e1', 'Cinder Imp', 'healer'],
    ['e2', 'Magma Golem', 'tank'],
    ['e3', 'Ash Wraith', 'caster'],
    ['e4', 'Lava Salamander', 'brute'],
    ['e5', 'Furnace Sentinel', 'support'],
  ],
  water: [
    ['e6', 'Bubble Jelly', 'support'],
    ['e7', 'Tide Crab', 'tank'],
    ['e8', 'Brine Serpent', 'brute'],
    ['e9', 'Kelp Lurker', 'caster'],
    ['e10', 'Abyss Angler', 'caster'],
  ],
  earth: [
    ['e11', 'Boulder Beetle', 'tank'],
    ['e12', 'Thorn Stump', 'brute'],
    ['e13', 'Crystal Scorpion', 'caster'],
    ['e14', 'Clay Sentry', 'tank'],
    ['e15', 'Gravel Wyrm', 'brute'],
  ],
  wind: [
    ['e16', 'Gale Hawk', 'brute'],
    ['e17', 'Cloud Puff', 'support'],
    ['e18', 'Zephyr Sprite', 'caster'],
    ['e19', 'Sky Ray', 'brute'],
    ['e20', 'Feather Knight', 'tank'],
  ],
  lightning: [
    ['e21', 'Spark Wisp', 'caster'],
    ['e22', 'Volt Ram', 'brute'],
    ['e23', 'Tesla Totem', 'tank'],
    ['e24', 'Arc Eel', 'caster'],
    ['e25', 'Dynamo Drone', 'healer'],
  ],
};

const SUPR = (r?: EnemyRole) => r === 'support' || r === 'healer';
const okRole = (k: number, r: EnemyRole) => k >= 16 || !SUPR(r);

export interface LineupUnit {
  name: string;
  family: string;
  role?: EnemyRole;
  k: number;
  boss: boolean;
  el: ElementName;
  lv: number;
  tier: number;
  void: boolean;
}

export function lineup(enc: EncounterDef): LineupUnit[] {
  const L = LV[enc.k - 1];
  const T = enemyTier(enc.k);
  const bs: LineupUnit = {
    name: L.boss,
    family: 'boss',
    k: enc.k,
    boss: true,
    el: L.el,
    lv: enc.lv,
    tier: T,
    void: enc.void,
  };
  if (enc.boss && enc.n === 1) return [bs];
  let a: LineupUnit[];
  if (enc.k === 31) {
    const pool = Object.keys(VFAM);
    const pn = pool.filter((x) => !SUPR(VFAM[x]));
    let vs = 0;
    a = Array.from({ length: enc.n }, (_, i) => {
      let f = pool[hash(enc.k * 100 + enc.j + (enc.w || 0) * 7, i) % pool.length];
      if (SUPR(VFAM[f])) {
        if (vs >= 2) f = pn[hash(enc.j, i) % pn.length];
        else vs++;
      }
      return {
        name: nice(f),
        k: enc.k,
        family: f,
        role: VFAM[f],
        el: L.el,
        lv: enc.lv,
        tier: T,
        void: enc.void,
        boss: false,
      };
    });
  } else {
    const elKey = L.el as PetElementName;
    const all = ROSTER[elKey].filter((e) => okRole(enc.k, e[2]));
    const non = all.filter((e) => !SUPR(e[2]));
    let sup = 0;
    a = Array.from({ length: enc.n }, (_, i) => {
      let e = all[hash(enc.k * 100 + enc.j, i) % all.length];
      if (SUPR(e[2])) {
        if (sup >= 2) e = non[hash(enc.k * 31 + enc.j, i) % non.length];
        else sup++;
      }
      return {
        name: e[1],
        k: enc.k,
        family: e[0],
        role: e[2],
        el: L.el,
        lv: enc.lv,
        tier: T,
        void: enc.void,
        boss: false,
      };
    });
  }
  if (enc.boss) a[0] = bs;
  return a;
}

const BEAT = [
  '{f} scurry out of the undergrowth as you step closer.',
  'The path narrows, and {f} wait for the next traveller.',
  'Something stirs ahead; it is {f}, and they are not friendly.',
  'You hear {f} long before you see them.',
  '{f} guard the way forward and refuse to let you pass.',
  'The air hums as {f} circle into view.',
  'A hush falls, then {f} burst from cover.',
  'Footprints lead straight to {f}.',
  'You spot {f} blocking the only door.',
  '{f} have claimed this room as their own.',
];

export function intro(enc: EncounterDef): string {
  const L = LV[enc.k - 1];
  const p = SCN[enc.k - 1].split('|');
  if (enc.boss && enc.n === 1) return `${p[1]} ${L.boss} waits at the end of the road.`;
  const e = lineup(enc);
  const f = [...new Set(e.map((x) => x.name))].slice(0, 2).join(' and ');
  if (enc.n === 1) return `${p[enc.j % 2]} A lone ${e[0].name} stands in your way.`;
  return `${p[enc.j % 2]} ${BEAT[hash(enc.k, enc.j) % 10].replace('{f}', f)}`;
}

export const eggFor = (k: number): string | null => (k <= 30 ? `egg:${LV[k - 1].el}` : null);

export const ROLES: Record<PetRole, Record<'hp' | 'atk' | 'def' | 'skl', [number, number]>> = {
  tank: { hp: [60, 9], atk: [6, 1], def: [8, 1.4], skl: [5, 0.35] },
  damage: { hp: [38, 5.5], atk: [11, 1.9], def: [3, 0.6], skl: [8, 0.6] },
  support: { hp: [44, 6.5], atk: [7, 1.1], def: [4, 0.8], skl: [9, 0.7] },
};

export const petStats = (
  role: PetRole,
  lv: number,
  stage = 1,
  pts: Partial<Record<'hp' | 'atk' | 'def' | 'skl', number>> = {}
) => {
  const r = ROLES[role];
  const o: Record<'hp' | 'atk' | 'def' | 'skl', number> = { hp: 0, atk: 0, def: 0, skl: 0 };
  for (const s of ['hp', 'atk', 'def', 'skl'] as const) {
    const base = r[s][0] + r[s][1] * (lv - 1);
    const m = s === 'skl' ? CFG.SKL_MUL[stage - 1] : CFG.STAGE_MUL[stage - 1];
    o[s] = Math.round(base * m + (pts[s] || 0) * CFG.PT[s]);
  }
  return o;
};

export const earnedPts = (lv: number, stage: number): number => CFG.PTS_LV * (lv - 1) + CFG.PTS_EVO * (stage - 1);

export const allocOk = (lv: number, stage: number, pts: Record<string, number>): boolean => {
  const e = earnedPts(lv, stage);
  const v = Object.values(pts);
  return v.every((x) => x >= 0) && v.reduce((a, b) => a + b, 0) <= e && v.every((x) => x <= Math.floor(e * CFG.MAX_SHARE));
};

export const expTotal = (L: number): number => Math.round(12 * Math.pow(L, 2.1));
export const expEnemy = (L: number): number => Math.round(0.35 * Math.pow(L, 1.4) + 2);
export const goldBattle = (k: number, boss: boolean): number => Math.round(12 + 7.5 * Math.pow(k, 1.25)) * (boss ? 5 : 1);

const EROLE: Record<'brute' | 'tank' | 'caster' | 'support', [number, number, number]> = {
  brute: [1.2, 1.2, 0.9],
  tank: [1.4, 0.8, 1.5],
  caster: [0.8, 1.3, 0.6],
  support: [0.9, 0.7, 0.8],
};

export const bossMul = (k: number): number => (k <= 10 ? 8 : k <= 20 ? 10 : k <= 30 ? 12 : 16);

export const enemyStats = (
  L: number,
  role: 'brute' | 'tank' | 'caster' | 'support' = 'brute',
  o: { elite?: boolean; boss?: boolean; k?: number; void?: boolean } = {}
) => {
  const r = EROLE[role];
  let hp = (45 + 8 * L) * r[0] * CFG.TOUGH;
  let atk = (6 + 1.55 * L) * r[1] * CFG.TOUGH;
  let def = (4 + 1.2 * L) * r[2] * CFG.TOUGH;
  if (o.elite) {
    hp *= 1.8;
    atk *= 1.25;
  }
  if (o.boss) {
    hp *= bossMul(o.k || 1);
    atk *= 1.25;
  }
  if (o.void) {
    hp *= CFG.VOID.hp;
    atk *= CFG.VOID.atk;
    def *= CFG.VOID.def;
  }
  return { hp: Math.round(hp), atk: Math.round(atk), def: Math.round(def) };
};

export const shownLevel = (e: { void?: boolean; lv: number }): string | number =>
  e.void ? CFG.VOID.hidden : e.lv;

export const elemMul = (a: ElementName, d: ElementName, bane?: boolean): number =>
  a === 'void'
    ? ELS.includes(d as PetElementName)
      ? 1.25
      : 1
    : d === 'void'
      ? 0.9 * (bane ? 1.2 : 1)
      : BEATS[a as PetElementName] === d
        ? 1.5
        : BEATS[d as PetElementName] === a
          ? 0.7
          : 1;

export function makePet(line: string, role: PetRole, el: PetElementName) {
  if (!ELS.includes(el)) throw new Error('Pets must use one of the five elements (never Void)');
  return {
    id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    line,
    role,
    el,
    stage: 1,
    lv: 1,
    exp: 0,
    pts: { hp: 0, atk: 0, def: 0, skl: 0 },
    equip: [null, null, null],
    master: null,
    slot: null,
  };
}

export const newState = (): MME3State => ({
  v: 3,
  prog: Array(31).fill(0),
  v31: Array(10).fill(0),
  pets: [],
  eggs: [],
  masters: [],
  inv: {},
  equip: [],
  gold: 0,
  quests: {},
  claimed: {},
  flags: { voidKey: false, level31: false },
  stats: { battles: 0, waves: 0, kills: 0, bosses: 0, time: 0 },
  settings: { music: 0.35, sfx: 0.6, mute: false, speed: 1 },
});

export const isDone = (s: MME3State, k: number, j: number): boolean =>
  k === 31 ? s.v31[j - 1] === 3 : ((s.prog[k - 1] >> (j - 1)) & 1) === 1;

export const unlocked = (s: MME3State, k: number, j: number): boolean =>
  k === 31 && !s.flags.voidKey
    ? false
    : j === 1
      ? k === 1 || isDone(s, k - 1, SUBS(k - 1))
      : isDone(s, k, j - 1);

export const claim = (s: MME3State, id: string, fn?: (s: MME3State) => void): boolean => {
  if (s.claimed[id]) return false;
  s.claimed[id] = 1;
  if (fn) fn(s);
  return true;
};

export function winWave(s: MME3State, enc: EncounterDef, rewards?: (s: MME3State) => void) {
  const cur = s.v31[enc.j - 1];
  s.stats.waves++;
  if (enc.w !== cur + 1) return { first: false, note: 'wave out of order or already cleared' };
  s.v31[enc.j - 1] = enc.w!;
  if (claim(s, 'enc:' + enc.id, rewards) && enc.boss) s.stats.bosses++;
  if (enc.w === 3) s.prog[30] |= 1 << (enc.j - 1);
  return { first: true };
}

export function win(s: MME3State, enc: EncounterDef, rewards?: (s: MME3State) => void) {
  const first = !s.claimed['enc:' + enc.id];
  s.stats.battles++;
  if (enc.kind === 'wave') return winWave(s, enc, rewards);
  if (first) {
    claim(s, 'enc:' + enc.id, rewards);
    if (enc.k <= 31) s.prog[enc.k - 1] |= 1 << (enc.j - 1);
    if (enc.boss) s.stats.bosses++;
  }
  return { first };
}

export function afterSub(party: { hp: number; mhp: number }[]) {
  party.forEach((p) => {
    p.hp = Math.min(p.mhp, (p.hp > 0 ? p.hp : 0) + Math.ceil(p.mhp * CFG.HEAL_AFTER_SUB));
  });
}

export const grantVoidKey = (s: MME3State) => {
  s.flags.voidKey = true;
  s.flags.level31 = true;
};

export function previewSub(k: number, j: number, s: MME3State | null): SubPreview {
  const L = LV[k - 1];
  const encs = encounters().filter((x) => x.k === k && x.j === j);
  const e1 = encs[0];
  const boss = encs.some((x) => x.boss && x.n === 1);
  const loot: LootPreviewEntry[] = [
    { key: 'gold', label: Math.round(goldBattle(k, boss) * (k === 31 ? 2.5 : 1)) + ' gold' },
    { key: 'exp', label: expEnemy(e1.lv) * e1.n + ' EXP' },
    { key: 'shard:' + L.el, label: '12% drop' },
    { key: 'stone:1', label: '5% drop' },
  ];
  if (boss) {
    loot.push({ key: 'essence:' + L.el, label: 'first clear' });
    const g = eggFor(k);
    if (g) loot.push({ key: g, label: 'egg chance 40%' });
  }
  const un = s ? unlocked(s, k, j) : k === 1 && j === 1;
  return {
    id: e1.id,
    k,
    j,
    title: k + '-' + j + '  ' + L.name,
    boss,
    intro: intro(e1),
    stars: (s && s.stars && s.stars[e1.id]) || 0,
    enemies: lineup(e1).map((e) => ({
      ...e,
      lvShown: shownLevel(e),
      tierLabel: tierLabel(e.tier),
    })),
    hiddenWaves: encs.length > 1 ? encs.length - 1 : 0,
    loot,
    unlocked: un,
    reason: un ? '' : k === 31 && s && !s.flags.voidKey ? 'Obtain the Void Key' : 'Clear the previous door first',
  };
}

export function Store(st: StorageLike) {
  const A = CFG.SAVE + '_a';
  const B = CFG.SAVE + '_b';
  const P = CFG.SAVE + '_perm';
  const sum = (t: string) => {
    let h = 2166136261;
    for (let i = 0; i < t.length; i++) {
      h ^= t.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  };
  const sane = (s: unknown): s is MME3State => {
    const x = s as MME3State;
    return Boolean(
      x &&
        x.v === 3 &&
        Array.isArray(x.prog) &&
        x.prog.length === 31 &&
        Array.isArray(x.v31) &&
        x.v31.length === 10 &&
        x.v31.every((v) => v >= 0 && v <= 3) &&
        x.flags &&
        typeof x.gold === 'number' &&
        x.gold >= 0 &&
        Array.isArray(x.pets)
    );
  };
  const pack = (s: MME3State, n: number) => {
    const d = JSON.stringify(s);
    return JSON.stringify({ v: 3, n, t: Date.now(), sum: sum(d), d });
  };
  const unpack = (raw: string | null) => {
    if (!raw) return null;
    try {
      const o = JSON.parse(raw);
      if (!o || o.v !== 3 || sum(o.d) !== o.sum) return null;
      const s = JSON.parse(o.d);
      if (!sane(s)) return null;
      s.pets = (s.pets as { el: PetElementName }[]).filter((p) => ELS.includes(p.el));
      return { n: o.n as number, s };
    } catch {
      return null;
    }
  };
  const perm = () => {
    try {
      return JSON.parse(st.getItem(P) || 'null') || {};
    } catch {
      return {};
    }
  };
  const best = () => {
    const a = unpack(st.getItem(A));
    const b = unpack(st.getItem(B));
    const c = [a && { ...a, slot: A }, b && { ...b, slot: B }]
      .filter((x): x is { n: number; s: MME3State; slot: string } => Boolean(x))
      .sort((x, y) => y.n - x.n);
    return c[0] || null;
  };
  return {
    read(): { ok: true; state: MME3State; n: number } | { ok: false; reason: 'corrupt' | 'none' } {
      const b = best();
      if (!b) return { ok: false, reason: st.getItem(A) || st.getItem(B) ? 'corrupt' : 'none' };
      const p = perm();
      const s = b.s;
      if (p.voidKey) {
        s.flags.voidKey = true;
        s.flags.level31 = true;
      }
      return { ok: true, state: s, n: b.n };
    },
    write(s: MME3State) {
      const b = best();
      const n = b ? b.n + 1 : 1;
      const slot = b && b.slot === A ? B : A;
      const raw = pack(s, n);
      try {
        st.setItem(slot, raw);
        if (st.getItem(slot) !== raw) throw new Error('verify failed');
      } catch (e) {
        return { ok: false as const, error: String(e) };
      }
      try {
        const p = perm();
        st.setItem(
          P,
          JSON.stringify({
            voidKey: Boolean(p.voidKey || s.flags.voidKey),
            level31: Boolean(p.level31 || s.flags.level31),
            maxLevel: Math.max(p.maxLevel || 0, ...s.prog.map((m, i) => (m ? i + 1 : 0))),
          })
        );
      } catch (e) {
        return { ok: false as const, error: String(e) };
      }
      return { ok: true as const, n };
    },
    exportText(s: MME3State) {
      return pack(s, (best()?.n || 0) + 1);
    },
    importText(t: string) {
      const u = unpack(t);
      return u ? { ok: true as const, state: u.s } : { ok: false as const, reason: 'invalid or damaged save text' };
    },
    perm,
  };
}

export const MME3 = {
  CFG,
  ELS,
  BEATS,
  LV,
  SUBS,
  elementOf,
  encounters,
  check,
  ROLES,
  petStats,
  earnedPts,
  allocOk,
  expTotal,
  expEnemy,
  goldBattle,
  enemyStats,
  shownLevel,
  elemMul,
  makePet,
  ROSTER,
  enemyCurve,
  petCurve,
  enemyTier,
  tierLabel,
  lineup,
  intro,
  eggFor,
  previewSub,
  newState,
  isDone,
  unlocked,
  claim,
  win,
  afterSub,
  grantVoidKey,
  Store,
};
