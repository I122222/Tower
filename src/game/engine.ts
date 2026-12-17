import { audio } from './audio';
import {
  CH,
  CW,
  DS,
  FH,
  TS,
  T,
  drawAmb,
  drawBG,
  drawDoor,
  drawExitObject,
  drawFountain,
  drawNoticeBoard,
  drawPromptBadge,
  drawRunestone,
  drawShop,
  drawTowerInterior,
  drawWarden,
  fy,
  getVignette,
  initTilesAndDeco,
  stampGlow,
  whiteBanner,
} from './backgrounds';
import {
  AD,
  BOOKS,
  BOSSD,
  CHAP,
  ECODE,
  ECOL,
  EI,
  EL,
  ELN,
  EVG,
  EVL,
  FC,
  FLAGD,
  FLAGN,
  FORMS,
  GRADE,
  ITN,
  MAXL,
  MD,
  NP,
  NPCL,
  NPC_UNLOCK,
  PETOBT,
  PETS,
  QD,
  SHOP,
  SIC,
  SKD,
  SKLONG,
  SKRNG,
  UPC,
  VG,
  VGN,
  buildTutorial,
  type ElCode,
  type EggSave,
  type LegacySave,
  type PetSave,
  type SkillFlag,
  type SkillKind,
  type SkillRange,
  type SkillTuple,
  type TutorialStep,
} from './data';
import { MME3, type EncounterDef, type MME3State, type SubPreview } from './mme3';
import { Fl, PS, PXR, SH, cv, drawPerson, Fe, getIconUrl, getNpcPortraitUrl, getSpriteUrl, initSprites } from './sprites';

export const XPT = (L: number) => (L <= 1 ? 0 : Math.round(2 * Math.pow(L - 1, 1.62)));
export const lvOf = (m: { xp: number }) => {
  let l = 1;
  while (l < MAXL && m.xp >= XPT(l + 1)) l++;
  return l;
};
export const roleOfK = (k: string): 'tank' | 'brute' | 'support' | 'caster' => {
  const r = (MD[k] && MD[k].r) || '';
  return /Tank/i.test(r)
    ? 'tank'
    : /Brute|Striker|Boss/i.test(r)
      ? 'brute'
      : /Support|Healer|Controller|debuff|Buff/i.test(r)
        ? 'support'
        : 'caster';
};

const ROLEG = {
  tank: { hp: 3, a: 0.15, d: 0.2, s: 0.1 },
  brute: { hp: 0.2, a: 2.8, d: 0.15, s: 0.1 },
  caster: { hp: 0.2, a: 0.2, d: 0.15, s: 3.2 },
  support: { hp: 0.2, a: 0.15, d: 3, s: 0.1 },
};

export function calcPetStats(m: { k: string; xp?: number; l?: number; ev?: number; eg?: number; eq?: number; vg?: number; p?: Record<string, number> }, isEnemy = false) {
  const d = MD[m.k];
  const l = isEnemy ? m.l || 1 : lvOf({ xp: m.xp || 0 });
  const gl = isEnemy ? 0.18 : 0.02;
  const r = isEnemy ? { hp: 1, a: 1, d: 1, s: 1 } : ROLEG[roleOfK(m.k)];
  const mul = (1 + 0.15 * (m.ev || 0)) * (1 + 0.04 * ((m.eg || 1) - 1));
  const fh = (1 + gl * r.hp * (l - 1)) * mul;
  const fa = (1 + gl * r.a * (l - 1)) * mul;
  const fd = (1 + gl * r.d * (l - 1)) * mul;
  const p = m.p || {};
  const q = m.eq || 0;
  const v = isEnemy ? 0 : m.vg || 0;
  const vm = v === 9 ? 1.12 : 1;
  return {
    hp: Math.round((Math.round(d.hp * fh) + Math.round((p.hp || 0) * 1.8) + (q === 3 ? 10 : 0)) * (v === 6 ? 1.3 : 1) * vm),
    a: Math.round((Math.round(d.a * fa) + Math.round((p.atk || 0) * 0.27) + (q === 1 ? 3 : 0)) * vm),
    d: Math.round((Math.round(d.d * fd) + Math.round((p.def || 0) * 0.22) + (q === 2 ? 2 : 0)) * vm),
    s: d.s + Math.round((p.skl || 0) * 0.1) + (isEnemy ? 0 : Math.floor((l - 1) * 0.1 * r.s)),
    l,
    pw: 1 + (p.skl || 0) * 0.003 + (isEnemy ? 0 : 0.005 * r.s * (l - 1)) + (v === 8 ? 0.25 : 0),
  };
}

export const hpOf = (m: PetSave, s: { hp: number }) => (m.hp == null ? s.hp : Math.min(m.hp, s.hp));
export const earnedP = (m: PetSave) => 3 * (lvOf(m) - 1) + 10 * (m.ev || 0);
export const spentP = (m: PetSave) => {
  const p = m.p || {};
  return (p.hp || 0) + (p.atk || 0) + (p.def || 0) + (p.skl || 0);
};
export const freeP = (m: PetSave) => earnedP(m) - spentP(m);
export const SKS = (m: { k: string; bk?: number | string }): SkillTuple[] =>
  MD[m.k].sk.concat(m.bk ? [BOOKS[String(m.bk)] ? BOOKS[String(m.bk)].sk : MD[m.k].bk!].filter(Boolean) : []);

const nm = (k: string, xp = 0): PetSave => ({ k, xp, u: [0, 0, 0, 0], eq: 0, hp: null, bk: 0, ev: 0 });
const newS = (): LegacySave => ({
  a: 0,
  x: 40,
  mons: [nm('e')],
  team: [0],
  eggs: [],
  inv: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 },
  g: 40,
  dead: [[], [], []],
  ch: {},
  brk: {},
  bs: [0, 0],
  t: 0,
  w: 0,
});

// Pre-computed progression curve helpers (same exact balance math as original)
const DFK = 1.05,
  BH = 1.7,
  BA = 1.35,
  ENK = 0.62,
  ENR = 0,
  BKH = 0.96,
  BKA = 1.35;
const GR = (() => {
  const a = [0, 1];
  const calc = (d: number) => {
    let p = 1;
    for (let k = 2; k <= 15; k++) p *= 1 + Math.max(0, 0.22 - d * (k - 2));
    return p;
  };
  let lo = 0,
    hi = 0.1;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    if (calc(m) > 5.2) lo = m;
    else hi = m;
  }
  const d = (lo + hi) / 2;
  for (let k = 2; k <= 15; k++) a[k] = a[k - 1] * (1 + Math.max(0, 0.22 - d * (k - 2)));
  return a;
})();

const ENF = (k: number, j: number, boss: boolean, n: number, lv: number): [number, number, number] => {
  if (k === 1) return [j === 1 ? 0.38 : boss ? 0.405 : 0.42, j === 1 ? 0.4 : boss ? 0.42 : 0.45, boss ? 0.55 : 0.8];
  const raw = 1 + 0.18 * ((lv || 1) - 1);
  const ti = Math.min(2, Math.max(0, n - 1));
  const th = [0.85, 0.92, 1][ti];
  const ta = [0.42, 0.7, 1][ti];
  let h = (0.42 * GR[k]) / raw * th;
  let a = (0.45 * GR[k]) / raw * ta;
  if (boss) {
    h *= BH;
    a *= BA;
  }
  return [h, a, Math.max(0.5, Math.min(0.95, (0.55 * GR[k]) / raw * 1.1))];
};

const MKF = (k: number) => (1.2 + 0.0086 * (k - 16)) * (1 + 0.12 * Math.max(0, 1 - (k - 16) / 3));

function applyEnemyFix(c: BattleUnit, k: number, j: number, boss: boolean, n: number, lv: number) {
  const f = ENF(k, j, boss, n, lv);
  if (k === 1) {
    c.mhp = c.hp = Math.max(1, Math.round(c.mhp * f[0]));
    c.atk = Math.max(1, Math.round(c.atk * f[1]));
    c.def = Math.max(1, Math.round(c.def * f[2]));
    return;
  }
  const ti = Math.min(4, Math.max(0, n - 1));
  const th = [0.85, 0.92, 1, 1.06, 1.12][ti];
  const ta = [0.42, 0.7, 1, 1.08, 1.16][ti];
  const d = MD[c.k] || { hp: 44, a: 11 };
  let H: number, A: number;
  if (boss) {
    const u = (GR[k] - GR[2]) / (GR[15] - GR[2]);
    H = (95 + 225 * u) * th;
    A = (10 + 16 * u) * ta;
  } else {
    H = (20 + (7 * (15 - k)) / 13) * GR[k] * (1 + (d.hp / 44 - 1) * 0.25) * th;
    A = 5.6 * Math.pow(GR[k], 0.8) * (1 + (d.a / 11 - 1) * 0.25) * ta;
  }
  const pg = 1 + 0.15 * Math.pow((k - 2) / 13, 1.4);
  H *= pg;
  A *= pg;
  if (boss) {
    H *= BKH;
    A *= BKA;
  } else {
    const e = ENK * (1 + ENR * Math.max(0, k - 9));
    H *= e;
    A *= e;
  }
  c.mhp = c.hp = Math.max(1, Math.round(H));
  c.atk = Math.max(1, Math.round(A));
  c.def = Math.max(1, Math.round(c.def * f[2] * (boss ? 1 : DFK)));
}

let _cxCache: number[] | null = null;
function CUMX(k: number) {
  if (!_cxCache) {
    _cxCache = [0, 0];
    let c = 0;
    const en = MME3.encounters();
    for (let q = 1; q <= 31; q++) {
      _cxCache[q] = c;
      en.filter((x) => x.k === q).forEach((E) => {
        c += MME3.lineup(E).length;
      });
    }
  }
  return _cxCache[Math.min(31, k)] || 0;
}

export const eggK = (e: EggSave | string) => (typeof e === 'string' ? 1 : e.k || ((e.g || 1) - 1) * 6 + 1);
export const eggLv = (e: EggSave | string) => Math.max(1, Math.round(lvOf({ xp: CUMX(eggK(e)) }) * 0.8));
export const eggLbl = (e: EggSave | string) => {
  if (typeof e === 'string') return (MD[e]?.n || 'Mystery') + ' Egg';
  const elName = { f: 'Fire', w: 'Water', n: 'Earth', i: 'Wind', z: 'Lightning' }[e.el] || '';
  return `${GRADE[(e.g || 1) - 1]} ${elName} Egg (hatches Lv ${eggLv(e)})`;
};

const PK = 'mme_profiles';
interface ProfileStoreData {
  list: string[];
  cur: string;
}
function loadProfiles(): ProfileStoreData {
  try {
    const o = JSON.parse(localStorage.getItem(PK) || 'null');
    if (o && Array.isArray(o.list) && o.list.length) return o;
  } catch {
    /* ignore */
  }
  return { list: ['Player 1'], cur: 'Player 1' };
}

function makeProfileStorage(name: string, first: string) {
  const P = name === first ? '' : 'mmeP:' + name + ':';
  return {
    getItem: (k: string) => localStorage.getItem(P + k),
    setItem: (k: string, v: string) => localStorage.setItem(P + k, v),
    removeItem: (k: string) => localStorage.removeItem(P + k),
  };
}

export interface WorldObj {
  t: 'c' | 's' | 'n' | 'x' | 't' | 'd' | 'e';
  x: number;
  y: number;
  it?: number;
  i?: number;
  w?: string;
  id?: number;
  k?: number;
  j?: number;
  end?: boolean;
  ch?: string;
  ex?: number;
  ey?: number;
}

export interface BattleUnit {
  k: string;
  nm: string;
  e: ElCode;
  mhp: number;
  hp: number;
  lag: number;
  atk: number;
  def: number;
  spd: number;
  pw: number;
  sk: SkillTuple[];
  cd: number[];
  vul: ElCode | 0;
  vt: number;
  bf: number;
  gd: number;
  ps: number;
  wk: number;
  src: any;
  en: 0 | 1;
  vg: number;
  boss: boolean;
  x: number;
  y: number;
  ox: number;
  oy: number;
  dir: number;
  pose: 'i' | 'a' | 'h';
  pt: number;
  fl: number;
  dis: number;
  dx?: number;
  dt?: number;
  tint?: string | null;
  ph?: number;
  rl?: string;
  F: number;
  lg?: { t: number; d: number; dx: number; dy: number; r: () => void } | null;
}

export interface BattleState {
  o: any;
  boss: boolean;
  sp: boolean;
  k?: number;
  bg: HTMLCanvasElement;
  pl: BattleUnit[];
  en: BattleUnit[];
  i: number;
  acts: { s: BattleUnit; j: number; t: BattleUnit | null }[];
  sel: number | null;
  targ: 'e' | 'p' | null;
  pk: BattleUnit | null;
  log: string;
  log2?: string;
  busy: number;
  rnd?: number;
  shake: number;
  fl: number;
  fc: string;
}

export interface BattleUIView {
  log: string;
  busy: boolean;
  activeUnit: {
    name: string;
    el: ElCode;
    elName: string;
    atk: number;
    pw: number;
    bf: number;
    wk: number;
    skills: {
      index: number;
      name: string;
      kind: SkillKind;
      icon: string;
      el: ElCode;
      elName: string;
      dmgEst: number;
      tag: string;
      cd: number;
      baseCd: number;
      disabled: boolean;
    }[];
  } | null;
  pickingSkill: {
    name: string;
    dmgEst: number;
    cd: number;
    targetSide: 'e' | 'p';
    pickedIdx: number | null;
    pickedName: string | null;
    candidates: { index: number; name: string; el: ElCode; hp: number; mhp: number }[];
  } | null;
}

export type ModalState =
  | null
  | { type: 'confirmNew'; isSpire: boolean }
  | { type: 'players'; list: string[]; cur: string; error?: string }
  | { type: 'pause' }
  | { type: 'pets'; selectedIdx: number; tab: 'stats' | 'skills' }
  | { type: 'shop'; cat: 'Equipment' | 'Evolution' | 'Skill Books' }
  | { type: 'bookPick'; bookId: string }
  | { type: 'voidShop' }
  | { type: 'npc'; id: string; text: string; quest: any | null; isWick: boolean }
  | { type: 'warden'; line: string }
  | { type: 'board' }
  | { type: 'unknown'; text: string; action: 'accept' | 'shard' | 'forge' | null; btnLabel?: string }
  | { type: 'journal'; cleared: number; metCount: number; chapters: [number, string, string][]; quests: any[]; unknownReq: string | null }
  | { type: 'lift'; isInterior: boolean; floors: number[] }
  | { type: 'sealedGate'; hasKey: boolean }
  | { type: 'doorPreview'; info: SubPreview }
  | { type: 'slides'; list: [string, string, string?][]; index: number; isIntro?: boolean }
  | { type: 'tutSay'; text: string }
  | { type: 'tutFinish' }
  | { type: 'battleResult'; title: string; stars?: number; lines: string[]; isSpire: boolean; isBoss?: boolean; level?: number; isDefeat?: boolean }
  | { type: 'ending'; playtimeSec: number; petCount: number; wins: number; team: { k: string; name: string; lv: number; hp: number; atk: number; def: number }[] }
  | {
      type: 'skillDetails';
      unitName: string;
      el: ElCode;
      skills: {
        name: string;
        icon: string;
        elName: string;
        tag: string;
        cdText: string;
        cdCur: number;
        dmgEst: number;
        longDesc: string;
        flagDesc: string;
        rangeDesc: string;
      }[];
    };

export interface GameSnapshot {
  mode: 'title' | 'play' | 'battle' | 'ui' | 'dead';
  isPhone: boolean;
  mute: boolean;
  playerProfile: string;
  hasSpireSave: boolean;
  locationName: string;
  gold: number;
  isSpire: boolean;
  isTowerInterior: boolean;
  teamSummary: { name: string; lv: number; el: ElCode; hp: number; mhp: number }[];
  toast: string | null;
  modal: ModalState;
  battle: BattleUIView | null;
  tutorial: {
    active: boolean;
    text: string;
    tip?: string;
    arrow: string;
    highlight?: string;
  } | null;
  legacy: LegacySave | null;
  sp: MME3State | null;
  area: number;
  version: number;
}

const sl = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const waitFrames = (n: number) => sl(n * 16.7);
const rng = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const rnd = (a = 1) => Math.random() * a;
const rr = (a: number) => (Math.random() * 2 - 1) * a;
const UQ: [string, ElCode][] = [
  ['Fire', 'f'],
  ['Water', 'w'],
  ['Earth', 'n'],
  ['Wind', 'i'],
  ['Lightning', 'z'],
];
const UQN = 15;
const QI = ['', 'Attack Charm', 'Defense Ring', 'Health Pendant', 'Evolution Stone'];

export class GameEngine {
  canvas: HTMLCanvasElement | null = null;
  ctx: CanvasRenderingContext2D | null = null;
  tmpCanvas = cv(128, 128);

  W = 96;
  A = 0;
  G: string[][] = [];
  OBJ: WorldObj[] = [];
  DEC: { t: string; x: number }[] = [];
  pl = { x: 40, y: 7 * T, vx: 0, vy: 0, on: 0, j: 0, f: 1, coyote: 0, jumpBuf: 0 };
  cam = 0;
  PT: { x: number; y: number; vx: number; vy: number; l: number; c: string }[] = [];

  TW = { on: false, f: 0, x: 60, cy: 0, d: 1, mv: 0, msg: '', mt: 0 };
  S: LegacySave = newS();
  SP: MME3State | null = null;
  B: BattleState | null = null;
  PRF: ProfileStoreData = loadProfiles();
  ST = MME3.Store(makeProfileStorage(this.PRF.cur, this.PRF.list[0]));

  mode: 'title' | 'play' | 'battle' | 'ui' | 'dead' = 'title';
  modal: ModalState = null;
  isPhone = false;
  mute = false;
  tick = 0;
  tm = 0;
  tx = '';
  cs = 0;
  ptab: 'stats' | 'skills' = 'stats';
  shopCat: 'Equipment' | 'Evolution' | 'Skill Books' = 'Equipment';
  K: Record<string, boolean> = {};

  TUT: TutorialStep[] = [];
  tutPend: number | null = null;
  tutX0: number | null = null;
  hitstop = 0;

  // Battle FX pools
  PR: any[] = [];
  RG: any[] = [];
  PJ: any[] = [];
  DN: any[] = [];
  SLS: any[] = [];

  private rafId = 0;
  private lastT = 0;
  private acc = 0;
  private ver = 0;
  private listeners = new Set<(snap: GameSnapshot) => void>();
  private pointerSteerId: number | null = null;

  constructor() {
    this.isPhone =
      /[?&]phone/.test(window.location.search) ||
      (!/[?&]desktop/.test(window.location.search) && window.matchMedia('(pointer:coarse)').matches);
    this.TUT = buildTutorial(this.isPhone);
    if (!this.PRF.list.includes(this.PRF.cur)) this.PRF.cur = this.PRF.list[0];
    this.ST = MME3.Store(makeProfileStorage(this.PRF.cur, this.PRF.list[0]));
  }

  subscribe(fn: (snap: GameSnapshot) => void) {
    this.listeners.add(fn);
    fn(this.snapshot());
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit() {
    this.ver++;
    const bodyState =
      this.mode === 'title'
        ? 'title'
        : this.mode === 'dead'
          ? 'gameover'
          : this.modal?.type === 'pause'
            ? 'paused'
            : 'playing';
    document.body.dataset.state = bodyState;
    const snap = this.snapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  snapshot(): GameSnapshot {
    const tCur = this.tutCur();
    let tutArrow = '';
    if (tCur && tCur.tgt && this.mode === 'play') {
      const o = this.tutTarget(tCur);
      if (o) {
        const d = (this.TW.on ? o.x : o.x - this.cam) - (this.TW.on ? this.TW.x : this.pl.x - this.cam + 4);
        tutArrow = Math.abs(d) < 24 ? ' ● here' : d > 0 ? ' →' : ' ←';
      }
    }

    let battleView: BattleUIView | null = null;
    if (this.B) {
      const cur = this.B.pl[this.B.i];
      const ph = !this.B.busy && cur;
      const sk = ph && this.B.sel != null ? cur.sk[this.B.sel] : null;
      const sE = sk && 'adpW'.includes(sk[1]);
      battleView = {
        log: this.B.log,
        busy: Boolean(this.B.busy),
        activeUnit: ph
          ? {
              name: cur.nm,
              el: cur.e,
              elName: EL[cur.e][0],
              atk: cur.atk,
              pw: cur.pw,
              bf: cur.bf,
              wk: cur.wk,
              skills: cur.sk.map((s, idx) => ({
                index: idx,
                name: s[0],
                kind: s[1],
                icon: SIC[s[1]],
                el: cur.e,
                elName: EL[cur.e][0],
                dmgEst: 'aAp'.includes(s[1])
                  ? Math.round(cur.atk * s[2] * cur.pw * (cur.bf > 0 ? 1.3 : 1) * (cur.wk > 0 ? 0.7 : 1))
                  : 0,
                tag: (s[5] && FLAGN[s[5]]) || SKD[s[1]],
                cd: cur.cd[idx] || 0,
                baseCd: s[3],
                disabled: Boolean(cur.cd[idx]),
              })),
            }
          : null,
        pickingSkill:
          ph && sk
            ? {
                name: sk[0],
                dmgEst: 'aAp'.includes(sk[1]) ? Math.round(cur.atk * sk[2] * cur.pw) : 0,
                cd: sk[3],
                targetSide: sE ? 'e' : 'p',
                pickedIdx: this.B.pk
                  ? (sE ? this.B.en : this.B.pl).indexOf(this.B.pk)
                  : null,
                pickedName: this.B.pk ? this.B.pk.nm : null,
                candidates: (sE ? this.B.en : this.B.pl)
                  .map((c, idx) => ({ index: idx, name: c.nm, el: c.e, hp: c.hp, mhp: c.mhp }))
                  .filter((c) => c.hp > 0),
              }
            : null,
      };
    }

    return {
      mode: this.mode,
      isPhone: this.isPhone,
      mute: this.mute,
      playerProfile: this.PRF.cur,
      hasSpireSave: this.ST.read().ok,
      locationName: this.TW.on ? 'Hearthmoor Tower' : AD[this.A]?.n || 'Hearthmoor Town',
      gold: this.S.g,
      isSpire: Boolean(this.SP),
      isTowerInterior: this.TW.on,
      teamSummary: this.S.team
        .map((idx) => this.S.mons[idx])
        .filter(Boolean)
        .map((m) => {
          const st = calcPetStats(m);
          return {
            name: MD[m.k].n,
            lv: st.l,
            el: MD[m.k].e,
            hp: hpOf(m, st),
            mhp: st.hp,
          };
        }),
      toast: this.tm > 0 ? this.tx : null,
      modal: this.modal,
      battle: battleView,
      tutorial:
        this.SP && tCur
          ? {
              active: true,
              text: tCur.ob,
              tip: tCur.tip,
              arrow: tutArrow,
              highlight: tCur.gl,
            }
          : null,
      legacy: this.S,
      sp: this.SP,
      area: this.A,
      version: this.ver,
    };
  }

  mount(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    initSprites();
    initTilesAndDeco();
    if (/[?&]autostart=1/.test(window.location.search)) {
      this.spNewYes(true);
    } else {
      this.showTitle();
    }
    this.lastT = performance.now();
    const step = (t: number) => {
      const dt = Math.min(50, Math.max(0, t - this.lastT));
      this.lastT = t;
      this.acc += dt;
      let ticked = false;
      while (this.acc >= 16.67) {
        this.acc -= 16.67;
        ticked = true;
        if (this.hitstop > 0) {
          this.hitstop--;
        } else {
          if (this.B) this.bupd();
          else if (this.TW.on) {
            if (this.mode === 'play') this.twUpd();
          } else if (this.mode === 'play') this.upd();
        }
        this.tick++;
        if (this.tick % 20 === 0) this.musCheck();
        if (this.tick % 18 === 0) this.tutPoll();
      }
      if (ticked && (this.mode !== 'ui' || this.tick % 4 === 0)) {
        this.render();
      }
      this.rafId = requestAnimationFrame(step);
    };
    this.rafId = requestAnimationFrame(step);
  }

  unmount() {
    cancelAnimationFrame(this.rafId);
  }

  private render() {
    const X = this.ctx;
    if (!X) return;
    X.setTransform(3, 0, 0, 3, 0, 0);
    X.imageSmoothingEnabled = false;
    if (this.B) {
      this.bdraw(X);
    } else if (this.S && this.TW.on && this.mode !== 'title') {
      drawTowerInterior(X, this.TW, (k) => this.accF(k), PS, this.tick);
    } else if (this.S && this.mode !== 'title') {
      this.drawWorld(X);
    } else {
      drawBG(X, (this.tick * 0.18) % (96 * T - CW), 0, 96, this.tick);
      drawAmb(X, 0, this.tick);
      X.drawImage(getVignette(), 0, 0, CW, CH);
    }
    if (!this.B && this.S && this.mode !== 'title') {
      this.tutWorld(X);
    }
  }

  private musCheck() {
    const w =
      this.mode === 'title'
        ? 'h'
        : this.B
          ? this.B.sp
            ? 'd' + (this.B.boss ? 'b' : '') + this.B.o.spk[0]
            : 'h'
          : this.TW.on
            ? 'h'
            : this.A >= 5 && this.A <= 34
              ? 'r' + (this.A - 4)
              : 'h';
    audio.setTrack(w);
  }

  toast(t: string) {
    this.tx = t;
    this.tm = 170;
    this.emit();
  }

  toggleMute() {
    this.mute = !this.mute;
    audio.mute = this.mute;
    this.emit();
  }

  save() {
    try {
      if (this.SP) {
        this.SP.legacy = this.S;
        this.ST.write(this.SP);
      } else {
        localStorage.setItem('mme2', JSON.stringify(this.S));
      }
    } catch {
      /* ignore */
    }
  }

  private ldClassic(): LegacySave | null {
    try {
      const s = JSON.parse(localStorage.getItem('mme2') || 'null');
      if (s && s.mons && s.mons.length && s.team && s.inv && s.dead && s.bs && s.g != null && AD[s.a]) return s;
    } catch {
      /* ignore */
    }
    return null;
  }

  // ---- Navigation & Modals ----
  showTitle() {
    this.B = null;
    this.TW.on = false;
    this.modal = null;
    this.mode = 'title';
    this.emit();
  }

  closeUI() {
    this.modal = null;
    if (!this.B && this.mode !== 'title' && this.mode !== 'dead') {
      this.mode = 'play';
    }
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    this.emit();
  }

  pause() {
    if (this.mode === 'title' || this.mode === 'dead') return;
    this.modal = { type: 'pause' };
    this.mode = 'ui';
    this.emit();
  }

  // ---- Profiles ----
  openPlayers() {
    this.mode = 'title';
    this.modal = { type: 'players', list: [...this.PRF.list], cur: this.PRF.cur };
    this.emit();
  }

  selectProfile(i: number) {
    if (!this.PRF.list[i]) return;
    this.PRF.cur = this.PRF.list[i];
    try {
      localStorage.setItem(PK, JSON.stringify(this.PRF));
    } catch {
      /* ignore */
    }
    this.ST = MME3.Store(makeProfileStorage(this.PRF.cur, this.PRF.list[0]));
    this.showTitle();
  }

  addProfile(rawName: string) {
    const n = rawName.replace(/[^A-Za-z0-9 _-]/g, '').trim().slice(0, 12);
    if (!n || this.PRF.list.includes(n)) {
      this.modal = {
        type: 'players',
        list: [...this.PRF.list],
        cur: this.PRF.cur,
        error: n ? 'That name is taken.' : 'Type a name first.',
      };
      this.emit();
      return;
    }
    this.PRF.list.push(n);
    this.PRF.cur = n;
    try {
      localStorage.setItem(PK, JSON.stringify(this.PRF));
    } catch {
      /* ignore */
    }
    this.ST = MME3.Store(makeProfileStorage(n, this.PRF.list[0]));
    this.showTitle();
  }

  deleteProfile(i: number) {
    const n = this.PRF.list[i];
    if (!n || i === 0) return;
    try {
      const P = 'mmeP:' + n + ':';
      Object.keys(localStorage)
        .filter((k) => k.startsWith(P))
        .forEach((k) => localStorage.removeItem(k));
    } catch {
      /* ignore */
    }
    this.PRF.list.splice(i, 1);
    if (this.PRF.cur === n) this.PRF.cur = this.PRF.list[0];
    try {
      localStorage.setItem(PK, JSON.stringify(this.PRF));
    } catch {
      /* ignore */
    }
    this.ST = MME3.Store(makeProfileStorage(this.PRF.cur, this.PRF.list[0]));
    this.openPlayers();
  }

  // ---- Start Flows ----
  spNew() {
    if (this.ST.read().ok) {
      this.modal = { type: 'confirmNew', isSpire: true };
      this.mode = 'title';
      this.emit();
    } else {
      this.spNewYes(false);
    }
  }

  spNewYes(skipIntro = false) {
    this.SP = MME3.newState();
    this.SP.legacy = newS();
    this.SP.where = 3;
    this.SP.stars = {};
    this.SP.tut = 0;
    this.tutPend = 0;
    this.spBegin();
    if (!skipIntro) this.openIntroSlides();
  }

  spCont() {
    const r = this.ST.read();
    if (!r.ok) return this.showTitle();
    this.SP = r.state;
    this.spBegin();
  }

  private spBegin() {
    if (!this.SP) return;
    audio.unlock();
    this.TW.on = false;
    this.B = null;
    this.S = (this.SP.legacy as LegacySave) || newS();
    this.loadA(this.SP.where || 3, false, this.SP.where ? 40 : 60);
    this.modal = null;
    this.mode = 'play';
    this.save();
    this.toast(this.SP.tut === 0 ? 'Follow the Guide box at the top right.' : 'Speak to the Warden (E) to enter the Spire.');
  }

  newClassic() {
    if (this.ldClassic()) {
      this.modal = { type: 'confirmNew', isSpire: false };
      this.mode = 'title';
      this.emit();
    } else {
      this.startClassic(newS());
    }
  }

  startClassic(s?: LegacySave) {
    audio.unlock();
    this.TW.on = false;
    this.SP = null;
    this.B = null;
    this.S = s || newS();
    this.loadA(this.S.a, false, this.S.x);
    this.modal = null;
    this.mode = 'play';
    this.toast('Ember Cub breaks rocks (E). Gale Bats grant a double jump. Visit merchants!');
  }

  openIntroSlides() {
    this.modal = {
      type: 'slides',
      index: 0,
      isIntro: true,
      list: [
        [
          'Welcome to Hearthmoor',
          'A quiet town in the shadow of the Spire of Trials, a tower of thirty floors. Each floor holds a region of the world and a great guardian beast that rules it.',
        ],
        [
          'The Spire Wakes',
          'Every hundred years the Spire wakes. This year its five rune lanterns — Fire, Water, Earth, Wind, and Lightning — are guttering, and the elders fear what stirs behind a sealed gate on its roof.',
        ],
        [
          'Your Journey',
          'You are a young tamer with a single partner, Ember Cub. Climb the floors, defeat the guardians, hatch new companions, and uncover the Spire\u2019s secret.',
          'Begin',
        ],
      ],
    };
    this.mode = 'ui';
    this.emit();
  }

  nextSlide() {
    if (this.modal?.type !== 'slides') return;
    if (this.modal.index + 1 < this.modal.list.length) {
      this.modal = { ...this.modal, index: this.modal.index + 1 };
      this.emit();
    } else {
      this.closeUI();
    }
  }

  // ---- Progression & Quests ----
  bossDone = (k: number) => Boolean(this.SP && MME3.isDone(this.SP, k, MME3.SUBS(k)));
  topFloor = () => {
    let t = 1;
    while (t < 30 && this.bossDone(t)) t++;
    return t;
  };
  accF = (k: number) => k <= 1 || this.bossDone(k - 1);
  clr = () => {
    let t = 0;
    while (t < 30 && this.bossDone(t + 1)) t++;
    return t;
  };

  npcOpen(w: string) {
    if (w === 'wick') return Boolean(this.SP?.flags?.voidWon);
    if (w === 'unknown') return true;
    const k = NPC_UNLOCK[w];
    return k == null || k === 0 || Boolean(this.SP && MME3.isDone(this.SP, k, MME3.SUBS(k)));
  }

  npcLine(id: string) {
    const L = NPCL[id];
    if (!L) return null;
    const c = this.clr();
    let t = L[0][1];
    for (const [k, x] of L) if (c >= k) t = x;
    return t;
  }

  rsN() {
    let n = 0,
      v = (this.SP && this.SP.flags.rs) || 0;
    while (v) {
      n += v & 1;
      v >>= 1;
    }
    return n;
  }

  qProg(q: (typeof QD)[number]) {
    if (q.type === 'level') return Math.max(...this.S.mons.map(lvOf));
    return (this.SP?.qs && this.SP.qs[q.id]) || 0;
  }

  qAct(n: string) {
    if (!this.SP) return undefined;
    this.SP.qs = this.SP.qs || {};
    this.SP.qc = this.SP.qc || {};
    return QD.find((q) => q.npc === n && !this.SP!.qc![q.id]);
  }

  qEv(type: string, arg: ElCode | 0 = 0, n = 1) {
    if (!this.SP) return;
    this.SP.qs = this.SP.qs || {};
    this.SP.qc = this.SP.qc || {};
    QD.forEach((q) => {
      if (q.type !== type || (q.el && q.el !== arg) || this.SP!.qc![q.id] || this.qAct(q.npc) !== q || !this.npcOpen(q.npc)) return;
      this.SP!.qs![q.id] = (this.SP!.qs![q.id] || 0) + n;
    });
  }

  qClaim(id: string) {
    const q = QD.find((x) => x.id === id);
    if (!q || !this.SP || this.qProg(q) < q.need || (this.SP.qc && this.SP.qc[id])) return;
    this.S.g += q.rw.g || 0;
    Object.entries(q.rw.i || {}).forEach(([k, v]) => {
      this.S.inv[+k] = (this.S.inv[+k] || 0) + v;
    });
    this.SP.qc = this.SP.qc || {};
    this.SP.qc[id] = 1;
    audio.sfx(900, 0.2, 'triangle');
    this.toast('Quest complete: ' + q.t + '!');
    this.save();
    this.tutEv('claim');
    this.talkNpc(q.npc);
  }

  private uqEv(el: ElCode) {
    const F = this.SP?.flags;
    if (!F || !F.uq || F.voidKey) return;
    const n = this.rsN();
    if (n < 5 && UQ[n][1] === el) F.uqp = (F.uqp || 0) + 1;
  }

  // ---- World Loading & Physics ----
  loadA(a: number, right: boolean, x?: number) {
    this.A = a;
    this.W = a === 3 ? 62 : a === 36 ? 60 : 96;
    this.S.a = a;
    const d = AD[a];
    this.G = [];
    for (let r = 0; r < 10; r++) this.G.push(Array(this.W).fill('.'));
    for (let c = 0; c < this.W; c++) this.G[9][c] = '#';
    d.pf.forEach(([r, a1, b1]) => {
      for (let c = a1; c <= b1; c++) this.G[r][c] = '#';
    });
    d.wl.forEach(([c, r1, r2]) => {
      for (let r = r1; r <= r2; r++) this.G[r][c] = '#';
    });

    this.OBJ = [];
    d.o.forEach((o, i) => {
      const tag = o[0] as string;
      const ox = Number(o[1]);
      const oy = Number(o[2]);
      if (tag === 'R') {
        if (!this.S.brk[a + ':' + ox]) this.G[oy][ox] = 'R';
      } else if (tag === 'c') {
        if (!this.S.ch[a + ':' + i]) this.OBJ.push({ t: 'c', x: ox * T + 2, y: (oy + 1) * T - 10, it: Number(o[3]), i });
      } else if (tag === 'S') {
        this.OBJ.push({ t: 's', x: ox * T + 8, y: (oy + 1) * T - 28 });
      } else if (tag === 'N') {
        if (this.npcOpen(String(o[3]))) this.OBJ.push({ t: 'n', x: ox * T + 8, y: (oy + 1) * T - 24, w: String(o[3]) });
      } else if (tag === 'X') {
        this.OBJ.push({ t: 'x', x: ox * T + 8, y: (oy + 1) * T - 26, w: String(o[3]) });
      } else if (tag === 'T') {
        if (!((((this.SP && this.SP.flags.rs) || 0) >> Number(o[3])) & 1)) {
          this.OBJ.push({ t: 't', x: ox * T + 8, y: (oy + 1) * T - 20, id: Number(o[3]) });
        }
      } else if (tag === 'D') {
        this.OBJ.push({ t: 'd', x: ox * T + 8, y: (oy + 1) * T - 30, k: Number(o[3]), j: Number(o[4]) });
      } else if (!this.S.dead[a]?.includes(i)) {
        this.OBJ.push({ t: 'e', x: ox * T + 8, y: (oy + 1) * T, ch: tag, ex: ox * T + 8, ey: (oy + 1) * T, i });
      }
    });

    const r = rng(a * 77 + 5);
    this.DEC = [];
    for (let c = 2; c < this.W - 1; c += 2 + ((r() * 3) | 0)) {
      this.DEC.push({ t: d.dc[(r() * d.dc.length) | 0], x: c * T + 8 });
    }
    this.pl = { x: right ? (this.W - 3) * T : x || 40, y: 7 * T, vx: 0, vy: 0, on: 0, j: 0, f: 1, coyote: 0, jumpBuf: 0 };
    this.PT = [];
    this.emit();
  }

  private sol(c: number, r: number) {
    return c < 0 || c >= this.W || r >= 10 || (r >= 0 && (this.G[r][c] === '#' || this.G[r][c] === 'R'));
  }

  private hit(x: number, y: number) {
    return [
      [x, y],
      [x + 7.9, y],
      [x, y + 11.9],
      [x + 7.9, y + 11.9],
      [x, y + 6],
      [x + 7.9, y + 6],
    ].some(([a, b]) => this.sol(Math.floor(a / T), Math.floor(b / T)));
  }

  private hasM = (k: string) => this.S.team.some((i) => this.S.mons[i]?.k === k);

  jump() {
    this.tutEv('jump');
    this.pl.jumpBuf = 8;
    this.tryConsumeJump();
  }

  private tryConsumeJump() {
    if (this.pl.jumpBuf <= 0) return;
    if (this.pl.on || this.pl.coyote > 0) {
      this.pl.vy = -4.35;
      this.pl.on = 0;
      this.pl.coyote = 0;
      this.pl.j = 1;
      this.pl.jumpBuf = 0;
      audio.sfx(400, 0.06);
      this.spWorld(this.pl.x + 4, this.pl.y + 12, '#e8dcb8', 4);
    } else if (this.pl.j < (this.hasM('t') ? 2 : 1)) {
      this.pl.vy = -4.1;
      this.pl.j = 2;
      this.pl.jumpBuf = 0;
      audio.sfx(520, 0.06);
      this.spWorld(this.pl.x + 4, this.pl.y + 12, '#c8a0ff', 7);
    }
  }

  private spWorld(x: number, y: number, c: string, n: number) {
    for (let i = 0; i < n; i++) this.PT.push({ x, y, vx: rr(1), vy: rnd(-1.5), l: 24, c });
  }

  private near = (o: WorldObj, r = 26) => Math.abs(o.x - this.pl.x - 4) < r && Math.abs(o.y + 14 - this.pl.y) < 40;

  interact() {
    if (this.TW.on) return this.twInteract();
    // Runestone collection
    const stone = this.OBJ.find((z) => z.t === 't' && Math.abs(z.x - this.pl.x) < 22 && Math.abs(z.y - this.pl.y - 10) < 34);
    if (stone && this.SP && stone.id != null) {
      this.SP.flags.rs = (this.SP.flags.rs || 0) | (1 << stone.id);
      this.OBJ = this.OBJ.filter((z) => z !== stone);
      this.spWorld(stone.x, stone.y, '#ffd84a', 16);
      audio.sfx(900, 0.25, 'triangle');
      this.toast(`You found the ${['Fire', 'Water', 'Earth', 'Wind', 'Lightning'][stone.id]} runestone! (${this.rsN()}/5)`);
      this.save();
      return;
    }

    const o3 = this.OBJ.find((z) => 'dnsx'.includes(z.t) && this.near(z, z.t === 's' ? 30 : 26));
    if (o3) {
      if (o3.t === 's') this.openShop();
      else if (this.SP) {
        if (o3.t === 'd' && o3.k != null && o3.j != null) this.doorPanel(o3.k, o3.j);
        else if (o3.t === 'n' && o3.w) this.talkNpc(o3.w);
        else if (o3.w) this.xfer(o3.w);
      }
      return;
    }

    for (const o of this.OBJ) {
      if (o.t === 'c' && Math.abs(o.x - this.pl.x) < 16 && Math.abs(o.y - this.pl.y) < 16) {
        this.S.ch[this.A + ':' + o.i] = 1;
        this.OBJ = this.OBJ.filter((z) => z !== o);
        if (o.it === 5) this.S.g += 40;
        else if (o.it != null) this.S.inv[o.it] = (this.S.inv[o.it] || 0) + 1;
        this.toast('Found ' + ITN[o.it || 0] + '!');
        this.spWorld(o.x + 5, o.y, '#fd0', 14);
        audio.sfx(880, 0.2);
        this.save();
        return;
      }
    }

    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < this.W; c++) {
        if (this.G[r][c] === 'R' && Math.hypot(c * T + 8 - this.pl.x - 4, r * T + 8 - this.pl.y - 6) < 26) {
          if (!this.hasM('e')) return this.toast('Cracked rock... Ember Cub could break it.');
          for (let q = 0; q < 10; q++) {
            if (this.G[q][c] === 'R') {
              this.G[q][c] = '.';
              this.spWorld(c * T + 8, q * T + 8, '#c89a60', 10);
            }
          }
          this.S.brk[this.A + ':' + c] = 1;
          audio.sfx(120, 0.2, 'sawtooth');
          this.toast('Rock Break!');
          this.save();
          return;
        }
      }
    }
  }

  private upd() {
    this.S.t += 1 / 60;
    const k = (c: string) => (this.K[c] ? 1 : 0);
    const dx = k('KeyD') + k('ArrowRight') - k('KeyA') - k('ArrowLeft');
    this.pl.vx = dx * 1.45;
    if (dx) this.pl.f = dx;
    this.pl.x += this.pl.vx;
    if (this.hit(this.pl.x, this.pl.y)) this.pl.x -= this.pl.vx;

    if (this.pl.on) this.pl.coyote = 6;
    else if (this.pl.coyote > 0) this.pl.coyote--;
    if (this.pl.jumpBuf > 0) this.pl.jumpBuf--;

    this.pl.vy = Math.min(this.pl.vy + 0.22, 5);
    this.pl.y += this.pl.vy;
    this.pl.on = 0;
    if (this.hit(this.pl.x, this.pl.y)) {
      if (this.pl.vy > 0) {
        this.pl.y = Math.floor((this.pl.y + 12) / T) * T - 12;
        this.pl.on = 1;
        this.pl.j = 0;
      } else {
        this.pl.y = (Math.floor(this.pl.y / T) + 1) * T;
      }
      this.pl.vy = 0;
    }
    this.tryConsumeJump();

    if (this.pl.x > (this.W - 1) * T - 6) {
      if (this.A < 2) {
        if (this.A === 1 && !this.S.bs[0]) {
          this.pl.x -= 10;
          this.toast('The Crystal Guardian blocks the way!');
        } else {
          this.loadA(this.A + 1, false, 40);
          this.save();
          this.toast(AD[this.A].n);
        }
      }
    } else if (this.pl.x < 2 && this.A > 0 && this.A < 3) {
      this.loadA(this.A - 1, true);
      this.save();
    }

    for (const o of this.OBJ) {
      if (o.t === 'e' && o.ex != null && o.ey != null) {
        const b = o.ch === 'g' || o.ch === 'x';
        if (Math.abs(o.ex - this.pl.x - 4) < (b ? 22 : 13) && Math.abs(o.ey - this.pl.y - 12) < (b ? 30 : 16)) {
          this.startB(o);
          return;
        }
      }
    }

    this.PT = this.PT.filter((p) => {
      p.x += p.vx;
      p.y += p.vy;
      return --p.l > 0;
    });
    if (this.tm > 0) {
      this.tm--;
      if (this.tm === 0) this.emit();
    }
  }

  private endPortal() {
    if (((this.A >= 5 && this.A <= 34 && this.bossDone(this.A - 4)) || (this.A === 37 && this.bossDone(31))) && !this.OBJ.some((o) => o.end)) {
      this.OBJ.push({ t: 'x', x: 93 * T + 8, y: 9 * T - 26, w: 'tower', end: true });
    }
  }

  private drawWorld(X: CanvasRenderingContext2D) {
    this.endPortal();
    this.cam = Math.max(0, Math.min(this.W * T - CW, this.pl.x - CW / 2 + 4)) | 0;
    drawBG(X, this.cam, this.A, this.W, this.tick);

    X.imageSmoothingEnabled = false;
    this.DEC.forEach((d) => {
      const s = d.t === 'banner' && this.A >= 5 && this.A <= 34 && this.bossDone(this.A - 4) ? whiteBanner() : DS[d.t];
      const x = d.x - this.cam;
      if (!s || x < -30 || x > CW + 30) return;
      X.drawImage(s, (x - s.width / 2) | 0, 144 - s.height);
      if (d.t === 'brazier' || d.t === 'lamp') {
        const fy2 = d.t === 'lamp' ? 144 - 30 : 144 - 18;
        X.save();
        X.translate(x | 0, fy2);
        Fl(X, 0, 0, d.t === 'lamp' ? 5 : 9, d.t === 'lamp' ? 3 : 6, this.tick * 0.2 + d.x);
        X.restore();
        X.save();
        X.globalCompositeOperation = 'lighter';
        stampGlow(X, x, fy2 - 4, 34, '#ffaa3c', 0.34);
        X.restore();
      }
    });

    const ts = TS[this.A < 3 ? this.A : this.A === 3 ? 0 : this.A === 4 ? 1 : this.A >= 35 ? 2 : 3 + (((this.A - 5) % 5) + (this.A - 4 >= 16 ? 5 : 0))];
    for (let r = 0; r < 10; r++) {
      for (let c = Math.floor(this.cam / T); c <= Math.floor(this.cam / T) + 21 && c < this.W; c++) {
        const t = this.G[r][c];
        const x = c * T - this.cam;
        const y = r * T;
        if (t === '#') {
          const above = r > 0 && (this.G[r - 1][c] === '#' || this.G[r - 1][c] === 'R');
          X.drawImage((above ? ts.f : ts.t)[(c * 3 + r * 7) % 3], 0, 0, 32, 32, x, y, 16, 16);
        } else if (t === 'R') {
          X.drawImage(ts.r, 0, 0, 32, 32, x, y, 16, 16);
        }
      }
    }

    if (this.A < 2) {
      const x = (this.W - 1) * T - this.cam;
      const ok = this.A !== 1 || Boolean(this.S.bs[0]);
      const g = X.createLinearGradient(x, 0, x + 16, 0);
      g.addColorStop(0, '#0000');
      g.addColorStop(1, ok ? '#ffd07088' : '#ff304088');
      X.fillStyle = g;
      X.fillRect(x, 80, 16, 64);
      X.fillStyle = '#ffe8a0';
      X.fillRect(x + 14, 80 + ((this.tick >> 1) % 64), 2, 2);
    }

    this.OBJ.forEach((o) => {
      if (o.t === 'c') {
        const x = (o.x - this.cam) | 0;
        X.fillStyle = '#120a1c';
        X.fillRect(x - 1, o.y + 1, 14, 10);
        X.fillStyle = '#7a4a1a';
        X.fillRect(x, o.y + 2, 12, 8);
        X.fillStyle = '#b8802e';
        X.fillRect(x, o.y + 2, 12, 3);
        X.fillStyle = '#c9a24a';
        X.fillRect(x + 5, o.y + 5, 2, 3);
        X.fillRect(x, o.y + 5, 12, 1);
        X.globalAlpha = 0.4 + 0.3 * Math.sin(this.tick * 0.1);
        X.fillStyle = '#ffe080';
        X.fillRect(x + 2 + ((this.tick >> 3) % 8), o.y - 2, 1, 1);
        X.globalAlpha = 1;
      } else if (o.t === 's') {
        drawShop(X, (o.x - this.cam) | 0, o.y | 0, this.near(o, 30), this.tick);
      } else if (o.t === 'd' && o.k != null && o.j != null && this.SP) {
        drawDoor(X, (o.x - this.cam) | 0, o.y | 0, o.k, o.j, MME3.isDone(this.SP, o.k, o.j), MME3.unlocked(this.SP, o.k, o.j), this.near(o), this.tick);
      } else if (o.t === 'n' && o.w) {
        const sx = (o.x - this.cam) | 0;
        if (NP[o.w]) {
          drawPerson(X, o.x - this.cam, o.y + 24, o.w, this.tick);
          if (this.near(o)) {
            drawPromptBadge(X, sx, o.y + 8 - NP[o.w][1], 'E: Talk');
          }
        } else if (o.w === 'fountain') drawFountain(X, sx, o.y | 0, this.near(o), this.tick);
        else if (o.w === 'board') drawNoticeBoard(X, sx, o.y | 0, this.near(o));
        else drawWarden(X, sx, o.y | 0, this.near(o));
      } else if (o.t === 'x' && o.w) {
        drawExitObject(X, (o.x - this.cam) | 0, o.y | 0, o.w, o.end, this.A, this.near(o), this.tick);
      } else if (o.t === 't' && o.id != null) {
        drawRunestone(X, (o.x - this.cam) | 0, o.y, o.id, this.near(o), this.tick);
      } else if (o.t === 'e' && o.ch && o.ex != null && o.ey != null) {
        const s = SH[o.ch];
        if (!s) return;
        const F = s.F;
        const fl = this.pl.x + 4 < o.ex;
        X.save();
        X.translate((o.ex - this.cam) | 0, o.ey);
        if (!fl) X.scale(-1, 1);
        X.fillStyle = '#0006';
        X.fillRect(-8, -2, 16, 3);
        X.drawImage(s.h, ((this.tick >> 4) & 3) * F * 2, 0, F * 2, F * 2, -F / 2, -(F - 4), F, F);
        X.restore();
      }
    });

    const fr = this.pl.on ? (this.pl.vx ? 2 + ((this.tick >> 3) & 3) : (this.tick >> 5) & 1) : 6;
    const px = (this.pl.x - this.cam + 4) | 0;
    const py = (this.pl.y + 12 - 23) | 0;
    X.save();
    X.translate(px, 0);
    if (this.pl.f < 0) X.scale(-1, 1);
    X.fillStyle = '#0006';
    X.fillRect(-5, (this.pl.y + 11) | 0, 10, 2);
    X.imageSmoothingEnabled = false;
    X.drawImage(PS, fr * 24, 0, 24, 24, -12, py, 24, 24);
    X.restore();

    this.PT.forEach((p) => {
      X.fillStyle = p.c;
      X.fillRect((p.x - this.cam) | 0, p.y | 0, 2, 2);
    });
    drawAmb(X, this.A, this.tick);
    X.imageSmoothingEnabled = true;
    X.drawImage(getVignette(), 0, 0, CW, CH);
  }

  // ---- Tower Interior ----
  twEnter(f: number, x = 60) {
    this.modal = null;
    this.B = null;
    this.TW.on = true;
    this.TW.f = f;
    this.TW.x = x;
    this.TW.cy = fy(f) + FH / 2;
    this.mode = 'play';
    if (this.SP) this.SP.floor = f;
    this.TW.msg = f === 0 ? 'Ground floor' : f === 31 ? 'The roof' : 'Floor ' + f + ': ' + MME3.LV[f - 1].name;
    this.TW.mt = 140;
    this.emit();
  }

  private twUpd() {
    const k = (c: string) => (this.K[c] ? 1 : 0);
    const dx = k('KeyD') + k('ArrowRight') - k('KeyA') - k('ArrowLeft');
    this.TW.mv = dx;
    if (dx) this.TW.d = dx;
    this.TW.x = Math.max(10, Math.min(310, this.TW.x + dx * 1.6));
    this.TW.cy += (fy(this.TW.f) + FH / 2 - this.TW.cy) * 0.18;
    if (this.TW.mt > 0) this.TW.mt--;
  }

  private twInteract() {
    const f = this.TW.f,
      x = this.TW.x;
    if (x < 42) {
      const floors: number[] = [];
      for (let k = 0; k <= 31; k++) if (k === 0 || this.accF(k)) floors.push(k);
      this.modal = { type: 'lift', isInterior: true, floors };
      this.mode = 'ui';
      this.emit();
      return;
    }
    if (x > 280) {
      if (f < 31 && this.accF(f + 1)) return this.twEnter(f + 1, 250);
      this.TW.msg = 'The stairs are locked. Defeat the boss below.';
      this.TW.mt = 140;
      return;
    }
    if (f === 0 && Math.abs(x - 252) < 22) return this.spEnter(3, 27 * T);
    if (f === 31 && Math.abs(x - 232) < 24) return this.xfer('void');
    if (f >= 1 && f <= 30 && Math.abs(x - 232) < 24) {
      if (this.accF(f)) {
        if (this.SP) this.SP.floor = f;
        this.spEnter(4 + f, 6 * T);
      } else {
        this.TW.msg = "Locked. Defeat the previous level's boss.";
        this.TW.mt = 140;
      }
    }
  }

  spEnter(a: number, x = 40) {
    if (a === 5) this.tutEv('room1');
    if (a === 3) this.tutEv('home');
    this.TW.on = false;
    this.modal = null;
    this.mode = 'play';
    this.loadA(a, false, x);
    if (this.SP) this.SP.where = a;
    this.save();
    this.toast(AD[a].n);
    this.lvTut(a);
  }

  private lvTut(a: number) {
    if (!this.SP) return;
    this.SP.seen = this.SP.seen || {};
    const key = a === 20 ? 'l16' : a === 37 ? 'v31' : null;
    if (!key || this.SP.seen[key]) return;
    this.SP.seen[key] = 1;
    this.save();
    const D: Record<string, [string, string, string?][]> = {
      l16: [
        [
          'The air changes',
          'Beyond floor 15 the Spire feels different. The sky is darker, the stones are cracked, and the torches burn with a cold light. You have entered the upper Spire.',
        ],
        [
          'An intense aura',
          'Every enemy here is wrapped in a violet aura. They have reached their second stage: their level numbers look lower than the beasts below, but they are evolved and hit far harder.',
        ],
        [
          'Evolve your pets',
          'Your pets can evolve too. At Lv 15 a pet can reach its Awakened form with an Evolution Stone and gold. Heal at the fountain, spend your upgrade points, and bring your strongest team.',
        ],
      ],
      v31: [
        [
          'Welcome to the Void',
          'You have stepped into the Void Dimension. Everything here is hollow and wrong. Enemy levels are hidden and shown only as Lv ???: they are far stronger than anything you have met.',
        ],
        [
          'The rules of the Void',
          'Void creatures hit harder and shrug off more damage. Each door hides three waves of five foes, ending with an elite wave. Fallen pets stay down, so protect your tank.',
        ],
        [
          'What waits at the end',
          'Conquer the Void and its sovereign, and a trader called Wick will open an emporium in town, selling gear from the other side with enormous power.',
        ],
      ],
    };
    this.modal = { type: 'slides', list: D[key], index: 0 };
    this.mode = 'ui';
    this.emit();
  }

  // ---- NPCs & Transfers ----
  talkNpc(w: string) {
    this.tutEv(w);
    if (w === 'rook') {
      if (this.SP && (this.SP.tut || 0) < this.TUT.length) this.tutPend = null;
      this.tutEv('rook2');
    }
    if (w === 'unknown') return this.unTalk();
    if (NP[w] && this.SP) {
      const n = NP[w];
      this.SP.met = this.SP.met || {};
      this.SP.met[w] = 1;
      this.save();
      const tutCur = this.tutCur();
      const text =
        w === 'rook' && tutCur ? tutCur.say || tutCur.ob : this.npcLine(w) || n[7];
      const showQuest = !tutCur || ['claim', 'rook2'].includes(tutCur.ev);
      const q = showQuest ? this.qAct(w) : null;
      this.modal = {
        type: 'npc',
        id: w,
        text,
        quest: q
          ? {
              ...q,
              progress: Math.min(this.qProg(q), q.need),
              rewardText: [(q.rw.g ? q.rw.g + 'g' : ''), ...Object.entries(q.rw.i || {}).map(([k, v]) => v + ' ' + QI[+k])].filter(Boolean).join(' + '),
              allDone: false,
            }
          : showQuest
            ? { allDone: true }
            : null,
        isWick: w === 'wick',
      };
      this.mode = 'ui';
      this.emit();
      return;
    }
    if (w === 'warden') {
      this.modal = { type: 'warden', line: this.npcLine('warden') || '' };
      this.mode = 'ui';
      this.emit();
    } else if (w === 'fountain') {
      this.S.mons.forEach((m) => (m.hp = null));
      this.save();
      audio.sfx(780, 0.2, 'triangle');
      this.toast('The fountain fully restores your team.');
    } else {
      this.modal = { type: 'board' };
      this.mode = 'ui';
      this.emit();
    }
  }

  xfer(w: string) {
    if (w === 'tower') {
      this.tutEv(this.A === 3 ? 'tower' : 'back');
      return this.A === 3 ? this.twEnter(0, 252) : this.A === 37 ? this.twEnter(31, 200) : this.twEnter(this.A - 4, 200);
    }
    if (w === 'home') return this.spEnter(3, 27 * T);
    if (w === 'forest') return this.spEnter(36, 6 * T);
    if (w === 'town') return this.spEnter(3, 57 * T);
    if (w === 'roof') return this.twEnter(31, 200);
    if (w === 'down') return this.spEnter(34, 90 * T);
    if (w === 'void') {
      if (this.SP?.flags.voidKey && this.bossDone(30)) return this.spEnter(37, 5 * T);
      this.modal = { type: 'sealedGate', hasKey: Boolean(this.SP?.flags.voidKey) };
      this.mode = 'ui';
      this.emit();
      return;
    }
    if (w === 'lift') {
      const t = this.topFloor();
      this.modal = { type: 'lift', isInterior: false, floors: Array.from({ length: t }, (_, i) => i + 1) };
      this.mode = 'ui';
      this.emit();
      return;
    }
    const n = +w.slice(2);
    if (n > 1 && !this.bossDone(n - 1)) return this.toast('Defeat the floor boss to open the stairs.');
    this.spEnter(n > 30 ? 35 : 4 + n, 6 * T);
  }

  unTalk() {
    if (!this.SP) return;
    const F = this.SP.flags,
      n = this.rsN(),
      p = F.uqp || 0,
      ready = QD.every((q) => Boolean(this.SP?.qc?.[q.id])) && this.bossDone(30);
    let text = '';
    let action: 'accept' | 'shard' | 'forge' | null = null;
    let btnLabel = '';
    if (F.voidKey) {
      text = 'The key is yours. The gate on the roof will answer it. Go, and do not look back too long.';
    } else if (!ready) {
      text = 'You are not ready. Finish every request the townsfolk have given you, and conquer all thirty floors of the Spire. Then return to me.';
    } else if (!F.uq) {
      text = 'So you came. A key needs five shards, one for each element. I will set you five trials, one at a time. Bring me proof of each and I will forge the key.';
      action = 'accept';
      btnLabel = 'Accept the trials';
    } else if (n < 5) {
      text = `Shard ${n + 1} of 5: the essence of ${UQ[n][0]}. Defeat ${UQN} ${UQ[n][0]} creatures anywhere in the Spire and bring me proof. Progress: ${Math.min(p, UQN)}/${UQN}.`;
      if (p >= UQN) {
        action = 'shard';
        btnLabel = `Take the ${UQ[n][0]} shard`;
      }
    } else {
      text = 'All five shards. Hold still.';
      action = 'forge';
      btnLabel = 'Forge the key';
    }
    this.modal = { type: 'unknown', text, action, btnLabel };
    this.mode = 'ui';
    this.emit();
  }

  unAct(action: 'accept' | 'shard' | 'forge') {
    if (!this.SP) return;
    if (action === 'accept') {
      this.SP.flags.uq = 1;
      this.SP.flags.uqp = 0;
    } else if (action === 'shard') {
      const n = this.rsN();
      if ((this.SP.flags.uqp || 0) < UQN || n >= 5) return;
      this.SP.flags.rs = (this.SP.flags.rs || 0) | (1 << n);
      this.SP.flags.uqp = 0;
      audio.sfx(900, 0.25, 'triangle');
      this.toast(`You received a shard! (${n + 1}/5)`);
    } else if (action === 'forge') {
      if (this.rsN() < 5) return;
      MME3.grantVoidKey(this.SP);
      audio.sfx(500, 0.6, 'sawtooth');
      this.toast('The Obsidian Key is forged!');
    }
    this.save();
    this.unTalk();
  }

  openJournal() {
    if (!this.SP) return;
    this.tutEv('journal');
    const c = this.clr();
    const chapters = CHAP.filter((x) => c >= x[0]);
    const activeQuests = [...new Set(QD.map((q) => q.npc))]
      .filter((n) => this.npcOpen(n))
      .map((n) => this.qAct(n))
      .filter((q): q is (typeof QD)[number] => Boolean(q))
      .map((q) => ({ ...q, progress: Math.min(this.qProg(q), q.need) }));
    const uqText =
      this.SP.flags.uq && !this.SP.flags.voidKey
        ? this.rsN() < 5
          ? `Shard ${this.rsN() + 1} of 5: defeat ${UQN} ${UQ[this.rsN()][0]} creatures (${Math.min(this.SP.flags.uqp || 0, UQN)}/${UQN})`
          : 'Return to Unknown with all five shards.'
        : null;
    this.modal = {
      type: 'journal',
      cleared: c,
      metCount: Object.keys(this.SP.met || {}).length,
      chapters,
      quests: activeQuests,
      unknownReq: uqText,
    };
    this.mode = 'ui';
    this.emit();
  }

  // ---- Collection & Shop ----
  openPets(i = this.cs) {
    if (this.mode === 'battle' || this.mode === 'title') return;
    this.tutEv('pets');
    this.tutEv('petsLv');
    const tc = this.tutCur();
    if (tc && tc.ev === 'atk') this.ptab = 'stats';
    this.cs = this.S.mons[i] ? i : 0;
    this.modal = { type: 'pets', selectedIdx: this.cs, tab: this.ptab };
    this.mode = 'ui';
    this.emit();
  }

  setPetTab(tab: 'stats' | 'skills') {
    const c = this.tutCur();
    if (c && c.ev === 'atk') tab = 'stats';
    this.ptab = tab;
    if (tab === 'skills') this.tutEv('skills');
    audio.sfx(500, 0.04);
    this.openPets(this.cs);
  }

  spAdd(i: number, k: 'hp' | 'atk' | 'def' | 'skl', n: number) {
    const m = this.S.mons[i];
    if (!m) return;
    const tc = this.tutCur();
    if (tc && tc.ev === 'atk') {
      if (n > 0 && k !== 'skl') return;
      const gKeep = this.S.g;
      this.S.g += 1000;
      this.applySpAdd(i, k, n);
      this.S.g = gKeep;
      if (freeP(m) === 0) this.tutEv('atk');
      return;
    }
    this.applySpAdd(i, k, n);
  }

  private applySpAdd(i: number, k: 'hp' | 'atk' | 'def' | 'skl', n: number) {
    const m = this.S.mons[i];
    m.p = m.p || { hp: 0, atk: 0, def: 0, skl: 0 };
    const c = m.p[k] || 0;
    let d: number;
    if (n > 0) {
      d = Math.min(n, freeP(m), Math.floor(this.S.g / UPC));
      if (d <= 0 && freeP(m) > 0) this.toast('Not enough gold: each point costs ' + UPC + 'g');
      d = Math.max(0, d);
      this.S.g -= d * UPC;
    } else {
      d = Math.max(n, -c);
      this.S.g += Math.floor((-d * UPC) / 2);
    }
    m.p[k] = c + d;
    audio.sfx(520, 0.04);
    this.save();
    this.openPets(i);
  }

  spSet(i: number, k: 'hp' | 'atk' | 'def' | 'skl', v: number) {
    const m = this.S.mons[i];
    if (!m) return;
    this.spAdd(i, k, Math.max(0, Math.floor(v || 0)) - ((m.p && m.p[k]) || 0));
  }

  spMax(i: number, k: 'hp' | 'atk' | 'def' | 'skl') {
    const m = this.S.mons[i];
    if (m) this.spAdd(i, k, freeP(m));
  }

  spReset(i: number) {
    const m = this.S.mons[i];
    if (!m) return;
    const o = m.p || {};
    this.S.g += Math.floor((((o.hp || 0) + (o.atk || 0) + (o.def || 0) + (o.skl || 0)) * UPC) / 2);
    m.p = { hp: 0, atk: 0, def: 0, skl: 0 };
    audio.sfx(400, 0.1);
    this.save();
    this.openPets(i);
  }

  eqp(i: number) {
    const m = this.S.mons[i];
    if (!m) return;
    const c = m.eq || 0;
    if (c) this.S.inv[c] = (this.S.inv[c] || 0) + 1;
    let n = c;
    for (let z = 0; z < 4; z++) {
      n = (n + 1) % 4;
      if (n === 0 || (this.S.inv[n] || 0) > 0) break;
    }
    m.eq = n;
    if (n) this.S.inv[n] = (this.S.inv[n] || 0) - 1;
    this.save();
    this.openPets(i);
  }

  eqv(i: number) {
    const m = this.S.mons[i];
    if (!m) return;
    const opts = [0, 5, 6, 7, 8, 9].filter(
      (id) => id === 0 || id === m.vg || (this.S.inv[id] || 0) > this.S.mons.filter((x) => x !== m && x.vg === id).length
    );
    const at = opts.indexOf(m.vg || 0);
    m.vg = opts[(at + 1) % opts.length] || 0;
    m.hp = null;
    this.save();
    this.openPets(i);
  }

  tgl(i: number) {
    const p = this.S.team.indexOf(i);
    if (p >= 0) {
      if (this.S.team.length > 1) this.S.team.splice(p, 1);
    } else {
      if (this.S.team.length >= 5) {
        this.toast('Your team is full (5). Remove a pet first.');
      } else {
        this.S.team.push(i);
        this.tutEv('team');
      }
    }
    this.save();
    this.openPets(i);
  }

  evo(i: number) {
    const m = this.S.mons[i];
    if (!m) return;
    const e = m.ev || 0;
    const c = EVG * (e + 1);
    if (e >= 3 || lvOf(m) < EVL[e]) return this.toast('Needs Lv ' + EVL[e]);
    if (this.S.g < c || (this.S.inv[4] || 0) < 1) return this.toast('Evolving needs a Stone and ' + c + 'g');
    this.S.g -= c;
    this.qEv('evolve');
    m.ev = e + 1;
    this.S.inv[4]--;
    m.hp = null;
    audio.sfx(1000, 0.4, 'triangle');
    this.toast(`${MD[m.k].n} evolved into its ${FORMS[m.ev]} form!`);
    this.save();
    this.openPets(i);
  }

  hatch(j: number) {
    if (this.S.mons.length >= 20) return this.toast('Your pet list is full (20).');
    const e = this.S.eggs[j];
    if (!e) return;
    if (typeof e === 'string') {
      this.S.eggs.splice(j, 1);
      this.S.mons.push(nm(e));
      this.qEv('hatch');
      audio.sfx(1000, 0.3, 'triangle');
      this.toast(`Hatched ${MD[e].n}!`);
      this.save();
      this.openPets(this.S.mons.length - 1);
      this.tutEv('hatch');
      return;
    }
    const g = e.g || 1;
    const pool = (PETOBT[e.el] || ['e']).filter((k) => !this.S.mons.some((m) => m.k === k));
    if (!pool.length) {
      this.S.eggs.splice(j, 1);
      this.toast('You already own every pet of this element.');
      return this.openPets(this.cs);
    }
    this.S.eggs.splice(j, 1);
    const k = pool[(Math.random() * pool.length) | 0];
    const m = nm(k, XPT(eggLv(e)));
    m.eg = g;
    this.S.mons.push(m);
    this.qEv('hatch');
    audio.sfx(1000, 0.3, 'triangle');
    this.toast(`Hatched ${MD[k].n} (Lv ${lvOf(m)}, ${GRADE[g - 1]})!`);
    this.save();
    this.openPets(this.S.mons.length - 1);
    this.tutEv('hatch');
  }

  usePotion() {
    if ((this.S.inv[0] || 0) <= 0) return;
    this.S.inv[0]--;
    this.S.team.forEach((i) => {
      if (this.S.mons[i]) this.S.mons[i].hp = null;
    });
    audio.sfx(700, 0.15);
    this.save();
    this.openPets(this.cs);
  }

  openShop(cat?: 'Equipment' | 'Evolution' | 'Skill Books') {
    this.tutEv('shop');
    if (cat) this.shopCat = cat;
    this.modal = { type: 'shop', cat: this.shopCat };
    this.mode = 'ui';
    this.emit();
  }

  buyShop(i: number) {
    this.tutEv('buy');
    const x = SHOP[i];
    if (!x || this.S.g < x[2]) return;
    this.S.g -= x[2];
    this.S.inv[x[3]] = (this.S.inv[x[3]] || 0) + 1;
    audio.sfx(660, 0.1, 'triangle');
    this.save();
    this.openShop();
  }

  buySignatureBook(monIdx: number) {
    if (this.S.g < 50 || !this.S.mons[monIdx]) return;
    this.S.g -= 50;
    this.S.mons[monIdx].bk = 1;
    audio.sfx(880, 0.2, 'triangle');
    this.save();
    this.openShop();
  }

  openBookPick(bookId: string) {
    this.modal = { type: 'bookPick', bookId };
    this.mode = 'ui';
    this.emit();
  }

  buyBook(id: string, monIdx: number) {
    if (this.S.g < 90 || !this.S.mons[monIdx] || this.S.mons[monIdx].bk) return;
    this.S.g -= 90;
    this.S.mons[monIdx].bk = id;
    audio.sfx(880, 0.2, 'triangle');
    this.toast(`${MD[this.S.mons[monIdx].k].n} learned ${BOOKS[id].sk[0]}!`);
    this.save();
    this.openShop();
  }

  openVoidShop() {
    this.modal = { type: 'voidShop' };
    this.mode = 'ui';
    this.emit();
  }

  buyVoidGear(id: number) {
    const x = VG.find((v) => v[3] === id);
    if (!x || this.S.g < x[2]) return;
    this.S.g -= x[2];
    this.S.inv[id] = (this.S.inv[id] || 0) + 1;
    audio.sfx(660, 0.1, 'triangle');
    this.save();
    this.openVoidShop();
  }

  // ---- Doors & Encounters ----
  doorPanel(k: number, j: number) {
    if (k === 1 && j === 1) this.tutEv('door');
    const info = MME3.previewSub(k, j, this.SP);
    this.modal = { type: 'doorPreview', info };
    this.mode = 'ui';
    this.emit();
  }

  encFor(k: number, j: number): EncounterDef {
    const L = MME3.encounters();
    if (k === 31 && j < 10 && this.SP) {
      const w = Math.min(3, (this.SP.v31[j - 1] || 0) + 1);
      return L.find((x) => x.k === k && x.j === j && x.w === w) || L.find((x) => x.k === k && x.j === j)!;
    }
    return L.find((x) => x.k === k && x.j === j)!;
  }

  startDoor(k: number, j: number) {
    if (
      !this.S.team.some((i) => {
        const m = this.S.mons[i];
        return m && hpOf(m, calcPetStats(m)) > 0;
      })
    ) {
      this.toast('All your pets have fallen! Heal at the fountain in town.');
      return;
    }
    this.tutEv('fight');
    const E = this.encFor(k, j);
    const lu = MME3.lineup(E);
    const ks = lu.map((e) => (e.boss ? (k === 1 ? 'b1' : 'bs' + k) : /^e\d+$/.test(e.family) ? e.family : 'm'));
    const lv = Math.max(1, Math.min(6, Math.round(E.lv / 6) + (E.boss ? 1 : 0)));
    this.startB({ ch: ks[0], i: 0, spk: [k, j] }, ks, lv);
    if (!this.B) return;
    this.B.k = k;
    this.B.en.forEach((c, i) => {
      c.nm = lu[i].name;
      c.e = ECODE[lu[i].el] || c.e;
      if (k <= 15) {
        applyEnemyFix(c, k, j, E.boss, this.S.team.length, lv);
      } else {
        const m2 = MKF(k);
        if (E.boss) {
          c.mhp = c.hp = Math.round(c.mhp * m2);
          c.atk = Math.round(c.atk * 1.4 * m2);
        } else {
          c.mhp = c.hp = Math.round(c.mhp * m2);
          c.atk = Math.round(c.atk * m2);
          c.def = Math.round(c.def * Math.min(1.2, m2));
        }
        if (k === 31) {
          c.mhp = c.hp = Math.round(c.mhp * 1.2);
          c.atk = Math.round(c.atk * 1.15);
          c.def = Math.round(c.def * 1.1);
        }
      }
      c.lag = c.hp;
    });
    this.emit();
  }

  // ---- Battle Engine ----
  private mkUnit(m: any, en: 0 | 1): BattleUnit {
    const s = calcPetStats(m, Boolean(en));
    const d = MD[m.k];
    return {
      k: m.k,
      nm: d.n,
      e: d.e,
      mhp: s.hp,
      hp: en ? s.hp : hpOf(m, s),
      lag: en ? s.hp : hpOf(m, s),
      atk: s.a,
      def: s.d,
      spd: s.s,
      pw: s.pw,
      sk: SKS(m),
      cd: SKS(m).map(() => 0),
      vul: 0,
      vt: 0,
      bf: 0,
      gd: 0,
      ps: 0,
      wk: 0,
      src: m,
      en,
      vg: en ? 0 : m.vg || 0,
      boss: Boolean(en && /^(g|x|b1|bs\d+)$/.test(m.k)),
      x: 0,
      y: 0,
      ox: 0,
      oy: 0,
      dir: en ? -1 : 1,
      pose: 'i',
      pt: 0,
      fl: 0,
      dis: 0,
      F: d.F,
    };
  }

  startB(o: any, ks2?: string[], lv2?: number) {
    const pool = [['m', 'o'], ['o', 'k', 'm'], ['v', 'k', 'o']][this.A] || [];
    const boss = /^(g|x|b1|bs\d+)$/.test(o.ch);
    const ks = ks2 ? [...ks2] : [o.ch];
    if (!boss && !ks2) {
      const n = this.A === 0 ? (o.i > 2 ? 2 : 1) : this.A + 1;
      while (ks.length < n) ks.push(pool[(Math.random() * pool.length) | 0]);
    }
    const lv = lv2 || (boss ? (o.ch === 'g' ? 4 : 5) : [1, 3, 4][this.A] || 1);
    const bg = cv(CW * 2, CH * 2);
    const g = bg.getContext('2d')!;
    g.scale(2, 2);
    drawBG(g, 70, this.A, this.W, this.tick);
    if (!(this.A >= 5 && this.A <= 34)) {
      const ts = TS[this.A < 3 ? this.A : this.A === 3 ? 0 : this.A === 4 ? 1 : this.A >= 35 ? 2 : 3];
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 20; c++) g.drawImage((r ? ts.f : ts.t)[(c + r) % 3], 0, 0, 32, 32, c * 16, 88 + r * 16, 16, 16);
      }
      g.fillStyle = '#0004';
      g.fillRect(0, 88, CW, 4);
    }

    this.tm = 0;
    this.B = {
      o,
      boss,
      sp: Boolean(ks2),
      bg,
      pl: this.S.team.map((i) => this.mkUnit(this.S.mons[i], 0)),
      en: ks.map((k) => this.mkUnit({ k, l: lv }, 1)),
      i: 0,
      acts: [],
      sel: null,
      targ: null,
      pk: null,
      log: boss ? 'A guardian stirs...' : 'A wild fight begins!',
      busy: 0,
      shake: 0,
      fl: 0,
      fc: '#fff',
    };

    const pr = (c: BattleUnit) => {
      const r = (MD[c.k] && MD[c.k].r) || '';
      return /Tank/i.test(r) ? 0 : /Brute|Striker|Boss/i.test(r) ? 1 : /Support|Healer|Controller|debuff|Buff/i.test(r) ? 3 : 2;
    };
    const od = (a: BattleUnit[]) => a.map((c, i) => [c, i] as const).sort((x, y) => pr(x[0]) - pr(y[0]) || x[1] - y[1]).map((x) => x[0]);
    od(this.B.pl).forEach((c, r) => {
      c.x = [124, 100, 76, 52, 28][r] || 28;
      c.y = r % 2 ? 138 : 116;
    });
    this.B.pl.forEach((c) => {
      if (c.hp <= 0) {
        c.dis = 1;
        c.lag = 0;
        c.dx = 1;
      }
    });
    od(this.B.en).forEach((c, r) => {
      const n = this.B!.en.length;
      c.x = boss ? 236 : 232 - (n - 1) * 14 + r * 28;
      c.y = boss ? 128 : r % 2 ? 138 : 116;
    });

    this.PR = [];
    this.RG = [];
    this.PJ = [];
    this.DN = [];
    this.SLS = [];
    this.modal = null;
    this.mode = 'battle';
    audio.sfx(200, 0.2, 'sawtooth');
    this.nxt();
    this.emit();
  }

  private pt(x: number, y: number, vx: number, vy: number, l: number, c: string, s = 1, o: any = {}) {
    if (this.PR.length > 420) this.PR.shift();
    this.PR.push({ x, y, vx, vy, l, m: l, c, s, ...o });
  }
  private ring(x: number, y: number, r: number, dr: number, l: number, c: string, sq = 0.5) {
    this.RG.push({ x, y, r, dr, l, m: l, c, sq });
  }
  private cc = (c: BattleUnit): [number, number] => [c.x + c.ox, c.y + c.oy - (c.F > 50 ? 30 : 16)];
  private al = (l: BattleUnit[]) => l.filter((x) => x.hp > 0);
  private front = (l: BattleUnit[]) => {
    const a = this.al(l);
    return a.length ? a.reduce((f, c) => (l === this.B?.en ? c.x < f.x : c.x > f.x) ? c : f) : null;
  };
  private lowest = (l: BattleUnit[]) => {
    const a = this.al(l);
    return a.length ? a.reduce((f, c) => (c.hp / c.mhp < f.hp / f.mhp ? c : f)) : null;
  };
  private dealer = (l: BattleUnit[]) => {
    const a = this.al(l);
    if (!a.length) return null;
    const dd = a.filter((x) => !/Support|Healer|Controller|debuff|Buff/i.test((MD[x.k] && MD[x.k].r) || ''));
    const pool0 = dd.length ? dd : a;
    const fresh = pool0.filter((x) => !(x.wk > 0));
    const pool = fresh.length ? fresh : pool0;
    return pool.reduce((f, c) => (c.atk > f.atk ? c : f));
  };

  private aura(c: BattleUnit, n = 1) {
    const el = c.e;
    const F = FC[el];
    const x = c.x + c.ox;
    const y = c.y + c.oy - 12;
    for (let i = 0; i < n; i++) {
      if (el === 'f') this.pt(x + rr(8), y + rnd(10), rr(0.3), -0.7 - rnd(0.6), 30, F[(rnd(3) | 0)], 1, { add: 1 });
      else if (el === 'w') this.pt(x + rr(9), y + rnd(10), 0, -0.4, 34, F[0], 1 + (rnd(2) | 0));
      else if (el === 'n') this.pt(x + rr(9), y - 6, rr(0.4), 0.3, 40, F[(rnd(3) | 0)], 2, { g: 0.01 });
      else this.pt(x + rr(9), y + rnd(8), rr(0.3), -0.4 - rnd(0.3), 36, F[(rnd(3) | 0)], 2);
    }
  }

  private FX(x: number, y: number, el: ElCode, melee: boolean) {
    const B = this.B;
    if (!B) return;
    const F = FC[el];
    const pk = (a: string[]) => a[(rnd(a.length) | 0)];
    if (el === 'f') {
      for (let i = 0; i < 24; i++) this.pt(x, y, rr(2), -rnd(2.4) - 0.3, 28 + rnd(22), pk(F), 1 + (rnd(2) | 0), { g: -0.02, add: 1 });
      this.ring(x, y, 3, 2.6, 14, F[1]);
      this.ring(x, y, 1, 1.4, 18, F[0]);
    } else if (el === 'w') {
      for (let i = 0; i < 22; i++) this.pt(x, y, rr(2), -rnd(3.2) - 1, 34, pk(F.slice(0, 3)), 1 + (i % 3 === 0 ? 1 : 0), { g: 0.14 });
      this.ring(x, y + 6, 2, 2.2, 20, F[1], 0.35);
    } else if (el === 'n') {
      for (let i = 0; i < 22; i++) this.pt(x, y, rr(2.2), rr(2) - 0.7, 44, pk(F.slice(0, 3)), 2, { g: 0.04, dr: 0.96 });
      this.ring(x, y, 2, 2, 14, F[0]);
    } else if (el === 'i') {
      for (let i = 0; i < 26; i++) {
        const a = i / 4,
          r = i / 3;
        this.pt(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6, Math.cos(a + 1.6) * 0.9, Math.sin(a + 1.6) * 0.6, 32, pk(F), 1, { add: 1 });
      }
      this.ring(x, y, 2, 2.4, 16, F[1]);
    } else {
      let cx = x + rr(4);
      for (let yy = y - 90; yy < y + 6; yy += 4) {
        cx += rr(7);
        this.pt(cx, yy, 0, 0, 9 + rnd(5), '#fff', 2, { add: 1 });
        this.pt(cx + 1, yy, 0, 0, 14, F[1], 1, { add: 1 });
      }
      for (let i = 0; i < 16; i++) this.pt(x, y, rr(3), rr(3), 18, i % 2 ? '#fff' : F[1], 1, { add: 1 });
      this.ring(x, y + 6, 2, 3, 12, '#fff', 0.3);
    }
    if (melee) {
      this.SLS.push({ x, y, l: 9, m: 9, c: F[0] });
      B.shake = Math.max(B.shake || 0, 11);
    }
    B.fl = 0.5;
    B.fc = F[1];
  }

  private bupd() {
    const B = this.B;
    if (!B) return;
    [...B.pl, ...B.en].forEach((c) => {
      if (c.pose !== 'i') {
        c.pt++;
        if ((c.pose === 'h' && c.pt > 16) || (c.pose === 'a' && c.pt > 44)) c.pose = 'i';
      }
      if (c.fl > 0) c.fl--;
      c.lag += (c.hp - c.lag) * 0.08;
      if (c.lg) {
        const l = c.lg;
        l.t++;
        const e = Math.sin((Math.PI * l.t) / l.d);
        c.ox = l.dx * e;
        c.oy = l.dy * e;
        if (l.t === Math.floor(l.d / 2) && l.r) l.r();
        if (l.t >= l.d) {
          c.ox = c.oy = 0;
          c.lg = null;
        }
      }
      if (c.hp > 0 && this.tick % 7 === 0 && Math.random() < 0.5) this.aura(c);
      if (c.hp <= 0 && !c.dx && c.dis < 1) {
        c.dx = 1;
        c.dt = 1;
      }
      if (c.dt && c.dt > 0) {
        c.dt--;
        if (c.dt <= 0) {
          c.dis = 0.001;
          c.tint = null;
        }
      }
      if (c.dis > 0 && c.dis < 1) {
        const p0 = c.dis;
        c.dis = Math.min(1, c.dis + 0.03);
        const rows = PXR[c.k],
          F = c.F;
        if (rows) {
          for (let y = Math.floor(p0 * F); y < Math.floor(c.dis * F); y++) {
            (rows[y] || []).forEach(([px, col]) => {
              if (Math.random() < 0.7) {
                const fx = c.dir > 0 ? px : F - 1 - px;
                this.pt(c.x + c.ox - F / 2 + fx, c.y - (F - 4) + y, rr(0.5) + c.dir * -0.1, -0.2 - rnd(1.1), 34 + rnd(30), col, 1, { g: -0.005 });
              }
            });
          }
        }
      }
    });

    for (let i = this.PR.length - 1; i >= 0; i--) {
      const p = this.PR[i];
      if (p.dl > 0) {
        p.dl--;
        continue;
      }
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.g || 0;
      if (p.dr) {
        p.vx *= p.dr;
        p.vy *= p.dr;
      }
      if (--p.l <= 0) this.PR.splice(i, 1);
    }
    for (let i = this.RG.length - 1; i >= 0; i--) {
      const r = this.RG[i];
      r.r += r.dr;
      if (--r.l <= 0 || r.r < 0) this.RG.splice(i, 1);
    }
    for (let i = this.SLS.length - 1; i >= 0; i--) if (--this.SLS[i].l <= 0) this.SLS.splice(i, 1);
    for (let i = this.DN.length - 1; i >= 0; i--) {
      const d = this.DN[i];
      d.y -= 0.35;
      if (--d.l <= 0) this.DN.splice(i, 1);
    }
    for (let i = this.PJ.length - 1; i >= 0; i--) {
      const p = this.PJ[i];
      p.t++;
      const e = p.t / p.d;
      p.x = p.sx + (p.tx - p.sx) * e;
      p.y = p.sy + (p.ty - p.sy) * e - p.arc * Math.sin(Math.PI * e);
      const F = FC[p.el as ElCode];
      for (let k = 0; k < 3; k++) {
        this.pt(p.x + rr(2), p.y + rr(2), rr(0.3), p.el === 'f' ? -0.3 : p.el === 'w' ? 0.2 : rr(0.3), 16 + rnd(12), F[(rnd(4) | 0)], 1 + (k === 0 ? 1 : 0), { add: 1, g: p.el === 'w' ? 0.06 : 0 });
      }
      if (p.t >= p.d) {
        this.PJ.splice(i, 1);
        p.cb();
      }
    }
    if (B.shake > 0) B.shake *= 0.86;
    if (B.fl > 0) B.fl -= 0.05;
  }

  private bdraw(X: CanvasRenderingContext2D) {
    const B = this.B;
    if (!B) return;
    X.save();
    if (B.shake > 0.3) X.translate(rr(B.shake) | 0, rr(B.shake) | 0);
    X.imageSmoothingEnabled = true;
    X.drawImage(B.bg, 0, 0, CW, CH);

    const units = [...B.pl, ...B.en].sort((a, b) => a.y - b.y);
    units.forEach((c) => {
      if (c.dis >= 1) return;
      const s = SH[c.k];
      if (!s) return;
      const F = c.F;
      const fr = c.pose === 'h' ? 6 : c.pose === 'a' ? (c.pt < 16 ? 4 : 5) : (this.tick >> 3) & 3;
      const x = c.x + c.ox;
      const y = c.y + c.oy;
      X.fillStyle = '#0008';
      X.beginPath();
      X.ellipse(x, c.y + 1, F * 0.32, 3.2, 0, 0, 6.3);
      X.fill();

      // Ground elemental shadow glow
      if (c.hp > 0) {
        X.save();
        X.globalCompositeOperation = 'lighter';
        const eg = X.createRadialGradient(x, c.y, 1, x, c.y, F * 0.34);
        eg.addColorStop(0, FC[c.e][1] + '44');
        eg.addColorStop(1, '#0000');
        X.fillStyle = eg;
        X.fillRect(x - F * 0.4, c.y - 8, F * 0.8, 16);
        X.restore();
      }

      if (c.en && (B.k || 0) >= 16 && c.hp > 0) {
        const g3 = X.createRadialGradient(x, y - 16, 3, x, y - 16, 34);
        const pp = 0.45 + 0.2 * Math.sin(this.tick * 0.1 + c.x);
        X.save();
        X.globalCompositeOperation = 'lighter';
        g3.addColorStop(0, `rgba(170,60,255,${pp})`);
        g3.addColorStop(1, 'rgba(170,60,255,0)');
        X.fillStyle = g3;
        X.fillRect(x - 40, y - 56, 80, 80);
        X.restore();
      }
      if (c.pose === 'a') {
        X.save();
        X.globalCompositeOperation = 'lighter';
        const g = X.createRadialGradient(x, y - 14, 2, x, y - 14, 26);
        g.addColorStop(0, FC[c.e][2] + '88');
        g.addColorStop(1, '#0000');
        X.fillStyle = g;
        X.fillRect(x - 30, y - 44, 60, 60);
        X.restore();
      }
      X.save();
      X.translate(x | 0, y | 0);
      if (c.dir < 0) X.scale(-1, 1);
      if (c.dis > 0) {
        X.beginPath();
        X.rect(-F / 2, -(F - 4) + c.dis * F, F, F);
        X.clip();
      }
      X.imageSmoothingEnabled = false;
      if (c.fl > 0 || (c.hp <= 0 && c.dt && c.dt > 0 && c.tint)) {
        const t = this.tmpCanvas;
        t.width = F * 2;
        t.height = F * 2;
        const g = t.getContext('2d')!;
        g.clearRect(0, 0, F * 2, F * 2);
        g.drawImage(s.h, fr * F * 2, 0, F * 2, F * 2, 0, 0, F * 2, F * 2);
        g.globalCompositeOperation = 'source-atop';
        g.fillStyle = c.fl > 0 ? '#fff' : c.tint || '#fff';
        g.globalAlpha = c.fl > 0 ? 0.75 : 0.6;
        g.fillRect(0, 0, F * 2, F * 2);
        X.drawImage(t, -F / 2, -(F - 4), F, F);
      } else {
        X.drawImage(s.h, fr * F * 2, 0, F * 2, F * 2, -F / 2, -(F - 4), F, F);
      }
      X.restore();

      if (c.gd > 0) {
        X.strokeStyle = '#8fd8ff';
        X.globalAlpha = 0.7;
        X.lineWidth = 1;
        X.beginPath();
        X.ellipse(x, y - 16, F * 0.38, F * 0.42, 0, 0, 6.3);
        X.stroke();
        X.globalAlpha = 0.15;
        X.fillStyle = '#8fd8ff';
        X.fill();
        X.globalAlpha = 1;
      }
    });

    X.save();
    X.globalCompositeOperation = 'lighter';
    this.PR.forEach((p) => {
      if (p.dl > 0 || !p.add) return;
      X.globalAlpha = Math.min(1, (p.l / p.m) * 1.6);
      X.fillStyle = p.c;
      X.fillRect(p.x | 0, p.y | 0, p.s, p.s);
    });
    X.restore();

    this.PR.forEach((p) => {
      if (p.dl > 0 || p.add) return;
      X.globalAlpha = Math.min(1, (p.l / p.m) * 1.6);
      X.fillStyle = p.c;
      X.fillRect(p.x | 0, p.y | 0, p.s, p.s);
    });
    X.globalAlpha = 1;

    this.RG.forEach((r) => {
      X.globalAlpha = r.l / r.m;
      X.fillStyle = r.c;
      const n = Math.max(8, (r.r * 5) | 0);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283;
        X.fillRect((r.x + Math.cos(a) * r.r) | 0, (r.y + Math.sin(a) * r.r * r.sq) | 0, 1, 1);
      }
    });
    X.globalAlpha = 1;

    this.SLS.forEach((s) => {
      X.globalAlpha = s.l / s.m;
      X.fillStyle = s.c;
      const L = (s.m - s.l) * 3 + 4;
      for (let k = -L; k <= L; k++) X.fillRect((s.x + k) | 0, (s.y - k * 0.8) | 0, 1, 2);
      X.fillStyle = '#fff';
      for (let k = -L + 3; k <= L - 3; k++) X.fillRect((s.x + k) | 0, (s.y - k * 0.8) | 0, 1, 1);
    });
    X.globalAlpha = 1;

    X.save();
    X.globalCompositeOperation = 'lighter';
    this.PJ.forEach((p) => {
      const F = FC[p.el as ElCode];
      Fe(X, p.x, p.y, 6, 6, F[2], 0.35);
      Fe(X, p.x, p.y, 4, 4, F[1], 0.8);
      Fe(X, p.x, p.y, 2, 2, F[0], 1);
    });
    X.restore();

    // Unit HP Plates
    const cur = B.pl[B.i];
    const ph = !B.busy && cur;
    X.font = 'bold 6.5px "Plus Jakarta Sans", sans-serif';
    X.textAlign = 'center';
    [...B.pl, ...B.en].forEach((c) => {
      if (c.hp <= 0) return;
      const x = (c.x + c.ox) | 0;
      const y = (c.y + c.oy - (c.F > 50 ? 60 : 40)) | 0;
      const w = c.F > 50 ? 34 : 26;
      X.fillStyle = '#120a1c';
      X.fillRect(x - w / 2 - 1, y - 1, w + 2, 5);
      X.fillStyle = '#4a1a1a';
      X.fillRect(x - w / 2, y, w, 3);
      X.fillStyle = '#fff';
      X.fillRect(x - w / 2, y, (w * c.lag) / c.mhp, 3);
      const f = c.hp / c.mhp;
      X.fillStyle = f > 0.5 ? '#58d048' : f > 0.25 ? '#e8c038' : '#e04040';
      X.fillRect(x - w / 2, y, w * f, 3);
      const pn = B.en.length > 3 && c.en && c.nm.indexOf(' ') > 0 ? c.nm.split(' ').pop()! : c.nm;
      X.fillStyle = '#000';
      X.fillText(pn, x + 0.8, y - 2);
      X.fillStyle = EL[c.e][1];
      X.fillText(pn, x, y - 3);

      let sx = x - w / 2;
      const ic = (col: string, n: number) => {
        X.fillStyle = col;
        X.fillRect(sx, y + 5, 3, 3);
        X.fillStyle = '#fff';
        X.fillText(String(n), sx + 1, y + 12);
        sx += 8;
      };
      if (c.vul) ic(EL[c.vul][1], c.vt);
      if (c.bf > 0) ic('#ffa030', c.bf);
      if (c.gd > 0) ic('#8fd8ff', c.gd);
      if (c.ps > 0) ic('#9be04a', c.ps);
      if (c.wk > 0) ic('#b0b0c8', c.wk);

      if (ph && c === cur) {
        X.fillStyle = '#ffd34a';
        const b = (Math.sin(this.tick * 0.15) * 2) | 0;
        X.beginPath();
        X.moveTo(x - 4, y - 20 + b);
        X.lineTo(x + 4, y - 20 + b);
        X.lineTo(x, y - 14 + b);
        X.fill();
      }
      if (B.pk === c) {
        X.strokeStyle = '#fff';
        X.lineWidth = 1;
        X.beginPath();
        X.ellipse(x, c.y + c.oy - (c.F > 50 ? 30 : 16), c.F * 0.42, c.F * 0.5, 0, 0, 6.3);
        X.stroke();
      }
      if (B.targ && (B.targ === 'e') === Boolean(c.en)) {
        X.fillStyle = '#ff5050';
        const b = (Math.sin(this.tick * 0.2) * 2) | 0;
        X.beginPath();
        X.moveTo(x - 5, y - 20 + b);
        X.lineTo(x + 5, y - 20 + b);
        X.lineTo(x, y - 14 + b);
        X.fill();
      }
    });

    this.DN.forEach((d) => {
      X.globalAlpha = Math.min(1, d.l / 20);
      X.font = 'bold ' + (d.big ? 10 : 8.5) + 'px "JetBrains Mono", monospace';
      X.fillStyle = '#000';
      X.fillText(d.t, (d.x + 1) | 0, (d.y + 1) | 0);
      X.fillText(d.t, (d.x - 1) | 0, d.y | 0);
      X.fillStyle = d.c;
      X.fillText(d.t, d.x | 0, d.y | 0);
    });
    X.globalAlpha = 1;

    if (B.fl > 0) {
      X.save();
      X.globalCompositeOperation = 'lighter';
      X.globalAlpha = B.fl * 0.45;
      X.fillStyle = B.fc;
      X.fillRect(0, 0, CW, CH);
      X.restore();
    }

    drawAmb(X, this.A, this.tick);
    X.imageSmoothingEnabled = true;
    X.drawImage(getVignette(), 0, 0, CW, CH);

    // Boss Health Banner
    const boss = B.en.find((c) => c.boss && c.hp > 0);
    if (boss) {
      const w = 240,
        x = (CW - w) / 2,
        y = 14,
        f = boss.hp / boss.mhp;
      X.save();
      X.fillStyle = 'rgba(13,9,24,0.82)';
      X.fillRect(x - 4, y - 12, w + 8, 28);
      X.strokeStyle = 'rgba(218,173,79,0.65)';
      X.lineWidth = 0.8;
      X.strokeRect(x - 4, y - 12, w + 8, 28);
      X.fillStyle = '#381216';
      X.fillRect(x, y, w, 9);
      X.fillStyle = '#fff';
      X.fillRect(x, y, (w * Math.max(0, boss.lag)) / boss.mhp, 9);
      X.fillStyle = f > 0.5 ? '#d83a3a' : f > 0.25 ? '#e07a2a' : '#e8c038';
      X.fillRect(x, y, w * f, 9);
      X.font = 'bold 7.5px Cinzel, Georgia, serif';
      X.textAlign = 'center';
      X.fillStyle = '#ffe9a8';
      X.fillText(boss.nm, CW / 2, y - 3);
      X.font = 'bold 6.5px "JetBrains Mono", monospace';
      X.fillStyle = '#fff';
      X.fillText(`HP ${Math.max(0, Math.ceil(boss.hp))} / ${boss.mhp}`, CW / 2, y + 7);
      X.restore();
    }
    X.restore();
  }

  private nxt() {
    if (!this.B) return;
    while (this.B.i < this.B.pl.length && this.B.pl[this.B.i].hp <= 0) this.B.i++;
    if (this.B.i >= this.B.pl.length) this.runRound();
  }

  pickSkill(j: number) {
    if (!this.B || this.B.busy) return;
    const cur = this.B.pl[this.B.i];
    if (!cur || cur.cd[j]) return;
    const k = cur.sk[j][1];
    const target = 'adp'.includes(k) ? this.front(this.B.en) : k === 'W' ? this.dealer(this.B.en) : null;
    this.queueAct(j, target);
  }

  cancelPick() {
    if (!this.B) return;
    this.B.sel = null;
    this.B.pk = null;
    this.B.targ = null;
    this.emit();
  }

  selectTarget(side: 'e' | 'p', index: number) {
    if (!this.B || this.B.busy) return;
    let c = (side === 'e' ? this.B.en : this.B.pl)[index];
    if (!c) return;
    if (side === 'e' && this.B.sel != null && 'ap'.includes(this.B.pl[this.B.i].sk[this.B.sel][1])) {
      c = this.front(this.B.en) || c;
    }
    if (this.B.pk === c) {
      this.queueAct(this.B.sel!, c);
    } else {
      this.B.pk = c;
      audio.sfx(500, 0.05);
      this.emit();
    }
  }

  confirmPickedTarget() {
    if (!this.B || this.B.sel == null || !this.B.pk) return;
    this.queueAct(this.B.sel, this.B.pk);
  }

  openSkillDetails() {
    if (!this.B) return;
    const u = this.B.pl[this.B.i]?.hp > 0 ? this.B.pl[this.B.i] : this.B.pl.find((x) => x.hp > 0);
    if (!u) return;
    this.modal = {
      type: 'skillDetails',
      unitName: u.nm,
      el: u.e,
      skills: u.sk.map((s, j) => {
        const dmgEst = 'aAp'.includes(s[1])
          ? Math.round(u.atk * s[2] * u.pw * (u.bf > 0 ? 1.3 : 1) * (u.wk > 0 ? 0.7 : 1))
          : 0;
        return {
          name: s[0],
          icon: SIC[s[1]],
          elName: EL[u.e][0],
          tag: (s[5] && FLAGN[s[5]]) || SKD[s[1]],
          cdText: s[3] ? `Cooldown ${s[3]} turns` : 'No cooldown',
          cdCur: u.cd[j] || 0,
          dmgEst,
          longDesc: SKLONG[s[1]] ? SKLONG[s[1]](s[2], dmgEst) : '',
          flagDesc: s[5] ? FLAGD[s[5]] : '',
          rangeDesc: SKRNG[s[4]] || '',
        };
      }),
    };
    this.emit();
  }

  private queueAct(j: number, t: BattleUnit | null) {
    if (!this.B) return;
    this.B.acts.push({ s: this.B.pl[this.B.i], j, t });
    this.B.i++;
    this.B.sel = null;
    this.B.targ = null;
    this.B.pk = null;
    this.nxt();
    this.emit();
  }

  private ATKB(a: BattleUnit) {
    const r = a.rl || (a.rl = roleOfK(a.k));
    return r === 'tank' ? a.atk * 0.55 + a.mhp * 0.06 : r === 'caster' ? a.atk * (1 + (a.pw - 1) * 1.5) : r === 'support' ? a.atk * 0.85 : a.atk * 1.05;
  }

  private dm(a: BattleUnit, t: BattleUnit, sk: SkillTuple): [number, string] {
    let m = 1,
      g = '';
    if (t.vul) {
      m *= 1.3;
      g += ' MARKED!';
    }
    if (Math.random() < 0.1) {
      m *= 1.5;
      g += ' Crit!';
    }
    if (sk[5] === 'exec' && t.hp < t.mhp * 0.4) {
      m *= 1.6;
      g += ' EXECUTE!';
    }
    if (a.vg === 5) m *= 1.25;
    if (t.vg === 7) m *= 0.8;
    const b = this.ATKB(a) * sk[2] * a.pw * (a.bf > 0 ? 1.3 : 1) * (a.wk > 0 ? 0.7 : 1);
    const df = t.def * (t.gd > 0 ? 2 : 1);
    return [Math.max(1, Math.round((b - df * 0.5) * m * (0.9 + Math.random() * 0.2))), g];
  }

  private hitT(t: BattleUnit, d: number, g: string, melee: boolean, s: BattleUnit) {
    if (!this.B) return;
    t.hp = Math.max(0, t.hp - d);
    const [x, y] = this.cc(t);
    this.FX(x, y, s.e, melee);
    t.pose = 'h';
    t.pt = 0;
    t.fl = 7;
    this.B.shake = melee ? 9 : 6;
    if (g.includes('Crit') || d > 20) this.hitstop = 2;
    const c = g.includes('COMBO') ? '#ff7af0' : g.includes('Super') ? '#ffb040' : g.includes('Resisted') ? '#9aa' : g.includes('Crit') ? '#ffe040' : '#fff';
    this.DN.push({ x, y: y - 12, t: '-' + d + (g.includes('Crit') ? '!' : ''), l: 56, c, big: d > 14 });
    if (t.boss && !t.ph && t.hp > 0 && t.hp < t.mhp / 2) {
      t.ph = 1;
      t.atk = Math.round(t.atk * 1.3);
      this.B.log2 = ' The Guardian awakens!';
      this.B.shake = 14;
    }
    if (t.hp <= 0) {
      t.dis = 0.001;
      this.ring(x, y, 2, 2.5, 24, FC[t.e][1]);
      audio.sfx(90, 0.4, 'sawtooth');
    }
  }

  private projT(s: BattleUnit, t: BattleUnit, arc = 14, from?: [number, number]) {
    return new Promise<void>((res) => {
      const [sx, sy] = from || this.cc(s);
      const [tx, ty] = this.cc(t);
      this.PJ.push({ sx, sy, tx, ty, x: sx, y: sy, t: 0, d: 26, el: s.e, cb: res, arc });
    });
  }

  private lunge(s: BattleUnit, t: BattleUnit) {
    return new Promise<void>((res) => {
      const dx = t.x - s.x;
      const sg = Math.sign(dx) || 1;
      s.lg = { t: 0, d: 30, dx: dx - sg * 24, dy: t.y - s.y, r: res };
      s.pose = 'a';
      s.pt = 16;
    });
  }

  private async extra(s: BattleUnit, t: BattleUnit, sk: SkillTuple, foe: BattleUnit[], d: number) {
    const f = sk[5];
    let L = '';
    if (f === 'cleave') {
      const t2 = this.al(foe)
        .filter((x) => x !== t)
        .sort((a, b) => (s.en ? b.x - a.x : a.x - b.x))[0];
      if (t2) {
        const [d2, g2] = this.dm(s, t2, sk);
        const h = Math.round(d2 * 0.6);
        this.hitT(t2, h, g2, false, s);
        L += ` & ${t2.nm} -${h}`;
      }
    } else if (f === 'multi') {
      for (let i = 0; i < 2; i++) {
        if (t.hp <= 0) break;
        await waitFrames(8);
        const [d2, g2] = this.dm(s, t, sk);
        const h = Math.round(d2 * 0.5);
        this.hitT(t, h, g2, false, s);
        L += ` -${h}`;
      }
    } else if (f === 'drain') {
      const h = Math.round(d * 0.4);
      if (h > 0 && s.hp > 0) {
        s.hp = Math.min(s.mhp, s.hp + h);
        const [x, y] = this.cc(s);
        this.DN.push({ x, y: y - 12, t: '+' + h, l: 50, c: '#7cff8a' });
        L += ` (+${h} HP)`;
      }
    }
    return L;
  }

  private async act(a: { s: BattleUnit; j: number; t: BattleUnit | null }) {
    if (!this.B) return;
    const s = a.s;
    const sk = s.sk[a.j];
    const k = sk[1];
    const ty = sk[4];
    const foe = s.en ? this.B.pl : this.B.en;
    const fr = s.en ? this.B.en : this.B.pl;
    let t = a.t;
    if (k === 'h') t = this.al(fr).sort((x, y) => x.hp / x.mhp - y.hp / y.mhp)[0];
    else if (k === 'W') t = this.dealer(foe);
    else if (sk[5] === 'snipe' && k === 'a') t = this.lowest(foe);
    else if ('adp'.includes(k) || !t || t.hp <= 0) t = this.front(foe);
    if (!t) return;

    s.cd[a.j] = sk[3];
    this.B.log2 = '';
    this.B.log = `${s.nm} uses ${sk[0]}.`;
    this.emit();

    let L = '';
    if (ty === 'm' && k === 'a') {
      await this.lunge(s, t);
      const [d, g] = this.dm(s, t, sk);
      this.hitT(t, d, g, true, s);
      L = ` ${t.nm} -${d}${g}`;
      L += await this.extra(s, t, sk, foe, d);
    } else {
      s.pose = 'a';
      s.pt = 0;
      const [sx, sy] = [s.x + s.ox, s.y + s.oy];
      const F = FC[s.e];
      this.ring(sx, sy + 12, 5, 0, 26, F[1], 0.25);
      for (let i = 0; i < 8; i++) {
        this.aura(s, 3);
        await waitFrames(3);
      }
      if (k === 'a') {
        await this.projT(s, t);
        const [d, g] = this.dm(s, t, sk);
        this.hitT(t, d, g, false, s);
        L = ` ${t.nm} -${d}${g}`;
        L += await this.extra(s, t, sk, foe, d);
      } else if (k === 'd') {
        await this.projT(s, t, 6);
        const [x, y] = this.cc(t);
        t.vul = s.e;
        t.vt = 3;
        this.ring(x, y, 12, -0.5, 22, F[1], 0.8);
        this.DN.push({ x, y: y - 18, t: 'MARKED +30%', l: 60, c: EL[s.e][1] });
        audio.sfx(300, 0.2, 'triangle');
        L = ` ${t.nm} is marked!`;
      } else if (k === 'A') {
        const ts = this.al(foe);
        await Promise.all(ts.map((x, i) => sl(i * 150).then(() => this.projT(s, x, 0, [this.cc(x)[0] + rr(18), -8]))));
        ts.forEach((x) => {
          const [d, g] = this.dm(s, x, sk);
          this.hitT(x, d, g, false, s);
          L += ` ${x.nm} -${d}${g}`;
        });
        this.B.shake = 15;
      } else if (k === 'h') {
        const [x, y] = this.cc(t);
        const h = Math.round((s.def * 2.6 + s.atk * 0.8) * s.pw);
        for (let i = 0; i < 20; i++) this.pt(x + rr(10), y + 12, 0, -0.5 - rnd(1), 36, i % 3 ? '#b0ffb0' : '#fff', 2, { add: 1, dl: i * 2 });
        this.ring(x, y + 10, 2, 1.4, 26, '#8fff9a', 0.4);
        await waitFrames(18);
        t.hp = Math.min(t.mhp, t.hp + h);
        this.DN.push({ x, y: y - 12, t: '+' + h, l: 56, c: '#7cff8a', big: 1 });
        audio.sfx(800, 0.2, 'triangle');
        L = ` ${t.nm} +${h} HP`;
      } else if (k === 'p') {
        await this.projT(s, t);
        const [d, g] = this.dm(s, t, sk);
        this.hitT(t, d, g, false, s);
        if (t.hp > 0) {
          t.ps = 3;
          this.DN.push({ x: this.cc(t)[0], y: this.cc(t)[1] - 26, t: 'POISON', l: 50, c: '#9be04a' });
        }
        L = ` ${t.nm} -${d} and poisoned!`;
      } else if (k === 'W') {
        await this.projT(s, t, 6);
        const [x, y] = this.cc(t);
        t.wk = 3;
        this.ring(x, y, 10, -0.4, 22, '#aab', 0.8);
        this.DN.push({ x, y: y - 18, t: 'ATK DOWN', l: 56, c: '#c0c0d8' });
        audio.sfx(240, 0.2, 'triangle');
        L = ` ${t.nm} is weakened!`;
      } else if (k === 'S') {
        if (this.al(this.B.en).length < 3 && s.hp > 10) {
          const n = this.mkUnit({ k: 'm', l: s.src.l }, 1);
          const h2 = Math.ceil(s.hp / 2);
          s.hp = h2;
          n.hp = n.lag = h2;
          n.x = Math.min(296, s.x + 26);
          n.y = s.y - 6;
          this.B.en.push(n);
          const [x, y] = this.cc(s);
          this.ring(x, y, 3, 2, 20, '#8fe8d0');
          this.DN.push({ x, y: y - 18, t: 'SPLIT!', l: 56, c: '#5ee8c0' });
          L = ' It splits in two!';
        } else {
          L = ' It wobbles.';
        }
      } else if (k === 'b') {
        this.al(fr).forEach((x) => {
          x.bf = 3;
          const [cx, cy] = this.cc(x);
          this.ring(cx, cy + 8, 4, 1.6, 28, '#ffa030', 0.4);
          this.DN.push({ x: cx, y: cy - 14, t: 'ATK UP', l: 50, c: '#ffa030' });
        });
        audio.sfx(700, 0.25, 'triangle');
        L = ' Team ATK up!';
        await waitFrames(16);
      } else if (k === 'G') {
        this.al(fr).forEach((x) => {
          x.gd = 3;
          const [cx, cy] = this.cc(x);
          this.ring(cx, cy, 4, 2, 24, '#8fd8ff', 1);
          this.DN.push({ x: cx, y: cy - 18, t: 'GUARD', l: 50, c: '#8fd8ff' });
        });
        audio.sfx(260, 0.2, 'triangle');
        L = ' Team DEF up!';
        await waitFrames(16);
      } else if (k === 'g') {
        s.gd = 3;
        const [cx, cy] = this.cc(s);
        this.ring(cx, cy, 4, 2, 24, '#8fd8ff', 1);
        this.DN.push({ x: cx, y: cy - 18, t: 'GUARD', l: 50, c: '#8fd8ff' });
        audio.sfx(260, 0.2, 'triangle');
        L = ' DEF up!';
        await waitFrames(16);
      }
    }
    if (this.B) {
      this.B.log = `${s.nm} uses ${sk[0]}.${L}${this.B.log2 || ''}`;
      this.emit();
      await waitFrames(t.hp <= 0 && k === 'a' ? 42 : 28);
    }
  }

  private aiPick(e: BattleUnit): { s: BattleUnit; j: number; t: BattleUnit | null } {
    const B = this.B!;
    const ok = e.sk.map((_s, j) => j).filter((j) => !e.cd[j]);
    const Kd = (j: number) => e.sk[j][1];
    const f = (k: string) => ok.find((j) => Kd(j) === k);
    const P = this.al(B.pl);
    const hi = [...P].sort((a, b) => b.atk - a.atk)[0];
    const clP = P.find((c) => !c.ps);
    let j =
      (e.hp < e.mhp * 0.5 && this.al(B.en).length < 3 ? f('S') : undefined) ??
      (f('h') != null && (B.rnd || 0) % 3 === 0 && this.al(B.en).some((c) => c.hp < c.mhp) ? f('h') : undefined);
    let t: BattleUnit | null = null;
    if (j == null && f('p') != null && clP) {
      j = f('p');
      t = clP;
    }
    if (j == null && f('W') != null && hi && hi.wk <= 0 && Math.random() < 0.7) {
      j = f('W');
      t = hi;
    }
    if (j == null && f('A') != null && P.length > 1 && Math.random() < 0.6) j = f('A');
    if (j == null) {
      const sp2 = ok.filter((x) => x > 0);
      j = sp2.length && Math.random() < (e.boss ? 0.6 : 0.45) ? sp2[(Math.random() * sp2.length) | 0] : ok[(Math.random() * ok.length) | 0] || 0;
    }
    return { s: e, j, t };
  }

  private async runRound() {
    const B = this.B;
    if (!B) return;
    B.busy = 1;
    B.rnd = (B.rnd || 0) + 1;
    B.log = 'Round starts...';
    this.emit();

    const all = [...B.acts];
    this.al(B.en).forEach((e) => all.push(this.aiPick(e)));
    const gp = (a: { s: BattleUnit; j: number }) => ('aAp'.includes(a.s.sk[a.j][1]) ? 1 : 0);
    all.sort((a, b) => gp(a) - gp(b) || b.s.spd - a.s.spd);

    const dyw = () => ([...B.pl, ...B.en].some((c) => c.hp <= 0 && c.dis < 1) ? 80 : 28);
    for (const a of all) {
      if (a.s.hp <= 0) continue;
      await this.act(a);
      if (!this.al(B.en).length) {
        await waitFrames(dyw());
        return this.winBattle();
      }
      if (!this.al(B.pl).length) {
        await waitFrames(dyw());
        return this.loseBattle();
      }
    }

    // Poison & ticks
    let hadPoison = false;
    for (const c of [...B.pl, ...B.en]) {
      if (c.hp > 0 && c.ps > 0) {
        hadPoison = true;
        const d = Math.max(2, Math.round(c.mhp * 0.08));
        const [x, y] = this.cc(c);
        c.hp = Math.max(0, c.hp - d);
        c.ps--;
        c.pose = 'h';
        c.pt = 0;
        c.fl = 7;
        this.DN.push({ x, y: y - 12, t: `-${d} poison`, l: 56, c: '#9be04a' });
        if (c.hp <= 0) audio.sfx(90, 0.4, 'sawtooth');
      }
      c.wk--;
    }
    if (hadPoison) await waitFrames(38);
    if (!this.al(B.en).length) {
      await waitFrames(Math.max(20, dyw()));
      return this.winBattle();
    }
    if (!this.al(B.pl).length) {
      await waitFrames(Math.max(20, dyw()));
      return this.loseBattle();
    }

    [...B.pl, ...B.en].forEach((c) => {
      c.cd = c.cd.map((x) => Math.max(0, x - 1));
      c.bf--;
      c.gd--;
      if (--c.vt <= 0) c.vul = 0;
    });
    B.i = 0;
    B.acts = [];
    B.busy = 0;
    B.log = 'Choose your actions.';
    this.nxt();
    this.emit();
  }

  private winBattle() {
    const B = this.B;
    if (!B) return;
    if (B.sp && this.SP) {
      const [k, j] = B.o.spk as [number, number];
      const E = this.encFor(k, j);
      const first = !this.SP.claimed['enc:' + E.id];
      const g = Math.round(MME3.goldBattle(k, E.boss) * (first ? 1 : 0.2));
      const n = B.en.length;
      const alive = B.pl.every((p) => p.hp > 0);
      const half = B.pl.every((p) => p.hp >= p.mhp / 2);
      const stars = 1 + (alive ? 1 : 0) + (alive && half ? 1 : 0);
      this.S.g += g;
      MME3.win(this.SP, E, () => {});
      const lines: string[] = [
        `+${g} gold${first ? ' (first clear)' : ''}${E.boss ? ' · Boss defeated! The stairs are open.' : ''}`,
      ];

      const remain = (el: ElCode) =>
        (PETOBT[el] || []).filter((pk) => !this.S.mons.some((m) => m.k === pk)).length -
        this.S.eggs.filter((eg) => typeof eg !== 'string' && eg.el === el).length;

      if (E.boss && k <= 30 && ((first && k <= 3) || Math.random() < 0.4) && this.S.eggs.length < 20 && remain(ELN[MME3.LV[k - 1].el as keyof typeof ELN]) > 0) {
        const eg: EggSave = { el: ELN[MME3.LV[k - 1].el as keyof typeof ELN], g: 1 + Math.floor((k - 1) / 6), k };
        this.S.eggs.push(eg);
        lines.push(`🥚 The boss dropped a ${eggLbl(eg)}! Hatch it in Pets (I).`);
      }

      this.tutEv('win');
      if (k === 1 && j === 2) this.tutEv('win2');
      if (E.boss && k === 1) this.tutEv('boss');
      this.qEv('win');
      B.en.forEach((c) => {
        this.qEv('kill', c.e);
        this.uqEv(c.e);
      });
      this.qEv('gold', 0, g);
      if (E.boss) this.qEv('boss');
      if (k === 31 && E.boss) {
        this.SP.flags.voidWon = true;
        this.SP.v31[9] = 3;
      }
      this.SP.stars = this.SP.stars || {};
      this.SP.stars[E.id] = Math.max(this.SP.stars[E.id] || 0, stars);

      lines.push('Pets recover 30% HP.');
      this.S.team.forEach((i, q) => {
        const m = this.S.mons[i];
        if (!m) return;
        const b = lvOf(m);
        const s = calcPetStats(m);
        const p = B.pl[q];
        m.xp += n;
        if (lvOf(m) > b) lines.push(`${MD[m.k].n} reached Lv ${lvOf(m)}!`);
        m.hp = Math.min(s.hp, Math.max(0, p ? p.hp : 0) + Math.ceil(s.hp * 0.3));
      });
      audio.sfx(900, 0.3, 'triangle');
      this.save();
      this.modal = { type: 'battleResult', title: 'Victory!', stars, lines, isSpire: true, isBoss: E.boss, level: k };
      this.mode = 'ui';
      this.emit();
      return;
    }

    // Classic mode victory
    const n = B.boss ? (B.o.ch === 'x' ? 3 : 2) : B.en.length;
    const gg = B.boss ? 60 : 12 * B.en.length;
    this.S.g += gg;
    const lines = [`+${n} XP each · +${gg} gold.`];
    this.S.team.forEach((i, j) => {
      const m = this.S.mons[i];
      if (!m) return;
      const b = lvOf(m);
      m.xp += n;
      if (lvOf(m) > b) lines.push(`${MD[m.k].n} reached Lv ${lvOf(m)}!`);
      const s = calcPetStats(m);
      const p = B.pl[j];
      m.hp = p && p.hp > 0 ? Math.min(s.hp, p.hp + Math.round(s.hp * 0.3)) : 0;
    });
    const need = PETS.filter((k) => !this.S.mons.some((m) => m.k === k) && !this.S.eggs.includes(k));
    if (need.length && (B.boss || Math.random() < 0.4)) {
      this.S.eggs.push(need[0]);
      lines.push(`Dropped a ${MD[need[0]].n} egg! Hatch it in Pets (I).`);
    }
    this.S.dead[this.A].push(B.o.i);
    this.S.w++;
    this.OBJ = this.OBJ.filter((o) => o !== B.o);
    if (B.o.ch === 'g' || B.o.ch === 'b1') {
      this.S.bs[0] = 1;
      lines.push('The Crystal Guardian falls. The way is open!');
    }
    audio.sfx(900, 0.3, 'triangle');
    this.save();
    if (B.o.ch === 'x') {
      this.S.bs[1] = 1;
      this.save();
      this.B = null;
      this.mode = 'dead';
      this.modal = {
        type: 'ending',
        playtimeSec: this.S.t | 0,
        petCount: this.S.mons.length,
        wins: this.S.w,
        team: this.S.team.map((i) => {
          const m = this.S.mons[i];
          const s = calcPetStats(m);
          return { k: m.k, name: MD[m.k].n, lv: s.l, hp: s.hp, atk: s.a, def: s.d };
        }),
      };
      this.emit();
      return;
    }
    this.modal = { type: 'battleResult', title: 'Victory!', lines, isSpire: false };
    this.mode = 'ui';
    this.emit();
  }

  private loseBattle() {
    const B = this.B;
    if (!B) return;
    if (B.sp && this.SP) {
      this.S.mons.forEach((m) => (m.hp = null));
      this.B = null;
      this.twEnter(0, 252);
      this.SP.where = 3;
      this.save();
      this.modal = {
        type: 'battleResult',
        title: 'Defeated...',
        lines: ["You wake on the tower's ground floor, fully restored."],
        isSpire: true,
        isDefeat: true,
      };
      this.mode = 'ui';
      this.emit();
      return;
    }
    this.S.mons.forEach((m) => (m.hp = null));
    this.loadA(this.A, false, 40);
    this.save();
    this.modal = {
      type: 'battleResult',
      title: 'Defeated...',
      lines: ['Your team recovers at the area entrance. Try another team or use combos!'],
      isSpire: false,
      isDefeat: true,
    };
    this.mode = 'ui';
    this.emit();
  }

  endBattleContinue(isBoss?: boolean, level?: number) {
    this.B = null;
    this.closeUI();
    if (isBoss && level && level <= 30) {
      this.endPortal();
      this.toast('A portal opened at the end of the map. Walk to it to return to the tower.');
    }
  }

  // ---- Tutorial ----
  tutCur(): TutorialStep | null {
    return this.SP && this.SP.tut != null && this.SP.tut < this.TUT.length ? this.TUT[this.SP.tut] : null;
  }

  tutEv(e: string) {
    if (!this.SP || this.SP.tut == null) return;
    for (let j = this.SP.tut; j < Math.min(this.TUT.length, this.SP.tut + 3); j++) {
      if (this.TUT[j].ev === e) {
        this.SP.tut = j + 1;
        this.tutPend = j + 1;
        this.save();
        this.emit();
        return;
      }
    }
  }

  tutSkip() {
    if (this.SP) {
      this.SP.tut = this.TUT.length;
      this.tutPend = null;
      this.save();
    }
    this.closeUI();
    this.toast('Tutorial skipped. Rook is still at the tower gate if you want tips.');
  }

  private tutPoll() {
    if (!this.SP) return;
    const t = this.tutCur();
    if (this.tutPend != null && this.mode === 'play' && !this.B) {
      const i = this.tutPend;
      this.tutPend = null;
      if (i >= this.TUT.length) {
        this.SP.tut = this.TUT.length;
        this.save();
        this.modal = { type: 'tutFinish' };
        this.mode = 'ui';
        this.emit();
        return;
      } else if (this.TUT[i]?.say) {
        this.modal = { type: 'tutSay', text: this.TUT[i].say! };
        this.mode = 'ui';
        this.emit();
        return;
      }
    }
    if (t && t.ev === 'atk' && this.S.mons[0] && freeP(this.S.mons[0]) === 0) this.tutEv('atk');
    if (t && t.ev === 'move' && this.mode === 'play' && !this.TW.on) {
      if (this.tutX0 == null) this.tutX0 = this.pl.x;
      if (Math.abs(this.pl.x - this.tutX0) > 48) {
        this.tutX0 = null;
        this.tutEv('move');
      }
    }
  }

  private tutTarget(t: TutorialStep) {
    if (!t || !t.tgt) return null;
    if (this.TW.on) {
      if (t.tgt !== 'tw1' && t.tgt !== 'twhome') return null;
      const yb = fy(this.TW.f) + 80 - this.TW.cy + FH - 10;
      if (t.tgt === 'twhome') return this.TW.f > 0 ? { x: 20, y: yb - 22 } : { x: 252, y: yb - 34 };
      return this.TW.f < 1 ? { x: 300, y: yb - 26 } : this.TW.f === 1 ? { x: 232, y: yb - 42 } : { x: 20, y: yb - 22 };
    }
    if (this.A === 3) {
      const o = this.OBJ.find((z) => (t.tgt === 'S' ? z.t === 's' : z.w === t.tgt));
      return o ? { x: o.x + 6, y: o.y } : null;
    }
    if (this.A >= 5 && this.A <= 34) {
      let o: WorldObj | undefined;
      if (t.tgt === 'portal') o = this.OBJ.find((z) => z.end);
      else if (t.tgt.startsWith('door:')) {
        const n = +t.tgt.slice(5);
        o = this.OBJ.find((z) => z.t === 'd' && z.j === (n === 99 ? MME3.SUBS(this.A - 4) : n));
      }
      return o ? { x: o.x + 6, y: o.y } : null;
    }
    return null;
  }

  private tutWorld(X: CanvasRenderingContext2D) {
    const t = this.tutCur();
    if (!t || !t.tgt) return;
    const o = this.tutTarget(t);
    if (!o) return;
    const tw = this.TW.on;
    const sx = tw ? o.x : o.x - this.cam;
    const px = tw ? this.TW.x : this.pl.x - this.cam + 4;
    const gy = tw ? fy(this.TW.f) + 80 - this.TW.cy + FH - 8 : this.pl.y + 14;
    const b = Math.sin(this.tick / 8) * 3;
    X.save();
    X.setLineDash([5, 4]);
    X.lineDashOffset = -this.tick / 2;
    X.strokeStyle = 'rgba(255,216,74,.28)';
    X.lineWidth = 4;
    X.beginPath();
    X.moveTo(px, gy);
    X.lineTo(Math.max(6, Math.min(CW - 6, sx)), gy);
    X.stroke();
    X.strokeStyle = 'rgba(255,216,74,.92)';
    X.lineWidth = 1.6;
    X.stroke();
    X.setLineDash([]);
    X.fillStyle = '#ffd84a';
    X.strokeStyle = '#000';
    X.lineWidth = 1;
    X.beginPath();
    if (sx < 12 || sx > CW - 12) {
      const d = sx > CW ? 1 : -1;
      const x = d > 0 ? CW - 14 - b : 14 + b;
      X.moveTo(x + d * 8, gy - 14);
      X.lineTo(x - d * 4, gy - 23);
      X.lineTo(x - d * 4, gy - 5);
    } else {
      const y = o.y - 6;
      X.moveTo(sx - 7, y - 15 + b);
      X.lineTo(sx + 7, y - 15 + b);
      X.lineTo(sx, y - 4 + b);
    }
    X.closePath();
    X.fill();
    X.stroke();
    if (!(sx < 12 || sx > CW - 12)) {
      X.globalAlpha = 0.35 + 0.25 * Math.sin(this.tick / 10);
      X.beginPath();
      X.ellipse(sx, o.y + 4, 13, 4, 0, 0, 7);
      X.fill();
    }
    X.restore();
  }

  // ---- Input Handlers ----
  handleKeyDown(code: string, repeat: boolean) {
    this.K[code] = true;
    if (repeat) return;
    if (code === 'KeyM') {
      this.toggleMute();
      return;
    }
    if (this.mode === 'title') {
      if ((code === 'Enter' || code === 'Space') && !this.modal) {
        if (this.ST.read().ok) this.spCont();
        else this.spNew();
      } else if (code === 'Escape' && this.modal) {
        this.showTitle();
      }
      return;
    }
    if (this.mode === 'battle') {
      if (this.modal?.type === 'skillDetails' && code === 'Escape') {
        this.modal = null;
        this.emit();
        return;
      }
      if (this.B && !this.B.busy) {
        if (code === 'Digit1') this.pickSkill(0);
        else if (code === 'Digit2') this.pickSkill(1);
        else if (code === 'Digit3') this.pickSkill(2);
        else if (code === 'Digit4') this.pickSkill(3);
        else if (code === 'Escape' && this.B.sel != null) this.cancelPick();
      }
      return;
    }
    if (this.mode === 'ui') {
      if (code === 'Escape') this.closeUI();
      else if ((code === 'Enter' || code === 'Space') && this.modal) {
        if (this.modal.type === 'slides') this.nextSlide();
        else if (this.modal.type === 'tutSay' || this.modal.type === 'tutFinish') this.closeUI();
        else if (this.modal.type === 'battleResult') this.endBattleContinue(this.modal.isBoss, this.modal.level);
      } else if (code === 'KeyQ' && this.modal?.type === 'doorPreview' && this.modal.info.unlocked) {
        const { k, j } = this.modal.info;
        this.closeUI();
        this.startDoor(k, j);
      }
      return;
    }
    if (this.mode === 'play') {
      if (code === 'Space' || code === 'KeyW' || code === 'ArrowUp') this.jump();
      else if (code === 'KeyE') this.interact();
      else if (code === 'KeyI') this.openPets(this.cs);
      else if (code === 'KeyJ' && this.SP) this.openJournal();
      else if (code === 'Escape') this.pause();
    }
  }

  handleKeyUp(code: string) {
    this.K[code] = false;
  }

  clearKeys() {
    this.K = {};
    this.pointerSteerId = null;
  }

  handleCanvasPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    audio.unlock();
    const C = this.canvas;
    if (!C) return;
    const r = C.getBoundingClientRect();
    const mx = ((e.clientX - r.left) * CW) / r.width;
    const my = ((e.clientY - r.top) * CH) / r.height;

    if (this.B && !this.B.busy && this.B.targ) {
      const L = this.B.targ === 'e' ? this.B.en : this.B.pl;
      let best: number | null = null,
        bd = 1e9;
      L.forEach((c, i) => {
        if (c.hp <= 0) return;
        const [cx, cy] = this.cc(c);
        const d = Math.hypot(mx - cx, (my - cy) * 0.8);
        if (d < (c.F > 50 ? 34 : 24) && d < bd) {
          bd = d;
          best = i;
        }
      });
      if (best != null) this.selectTarget(this.B.targ, best);
      return;
    }

    if (this.mode !== 'play' || e.pointerType === 'mouse') return;
    try {
      C.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    const px = this.TW.on ? this.TW.x + 4 : this.pl.x - this.cam + 4;
    this.pointerSteerId = e.pointerId;
    if (!this.TW.on) {
      const o = this.OBJ.find(
        (z) => z.t !== 'c' && Math.abs(z.x - this.cam + 6 - mx) < 18 && Math.abs(z.y + 8 - my) < 30 && Math.abs(z.x - this.pl.x) < 34
      );
      if (o) {
        this.pointerSteerId = null;
        this.interact();
        return;
      }
      if (Math.abs(mx - px) <= 10 && Math.abs(my - (this.pl.y + 8)) <= 24) {
        this.pointerSteerId = null;
        this.interact();
        return;
      }
      if (my < this.pl.y - 26) this.jump();
    } else if (Math.abs(mx - px) <= 10) {
      this.pointerSteerId = null;
      this.interact();
      return;
    }
    this.steerTo(mx);
  }

  handleCanvasPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (this.pointerSteerId === e.pointerId && !this.B && this.mode === 'play' && this.canvas) {
      const r = this.canvas.getBoundingClientRect();
      this.steerTo(((e.clientX - r.left) * CW) / r.width);
    }
  }

  handleCanvasPointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    if (this.pointerSteerId === e.pointerId) {
      this.pointerSteerId = null;
      this.K.ArrowLeft = false;
      this.K.ArrowRight = false;
    }
  }

  private steerTo(mx: number) {
    const px = this.TW.on ? this.TW.x + 4 : this.pl.x - this.cam + 4;
    const dx = mx - px;
    this.K.ArrowLeft = false;
    this.K.ArrowRight = false;
    if (Math.abs(dx) > 10) this.K[dx > 0 ? 'ArrowRight' : 'ArrowLeft'] = true;
  }
}

export { getSpriteUrl, getIconUrl, getNpcPortraitUrl };
