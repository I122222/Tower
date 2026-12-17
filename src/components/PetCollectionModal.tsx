import { ArrowUpCircle, Egg, Heart, RotateCcw, Shield, Sparkles, Star, Swords, Users, X, Zap } from 'lucide-react';
import {
  EL,
  EVG,
  EVL,
  FLAGN,
  FORMS,
  GRADE,
  ITN,
  MAXL,
  MD,
  SIC,
  SKD,
  SKLONG,
  UPC,
  VGN,
} from '../game/data';
import {
  SKS,
  XPT,
  calcPetStats,
  eggLbl,
  freeP,
  getSpriteUrl,
  hpOf,
  lvOf,
  type GameEngine,
  type GameSnapshot,
} from '../game/engine';

interface Props {
  engine: GameEngine;
  snap: GameSnapshot;
}

const STAT_META: {
  key: 'atk' | 'def' | 'hp' | 'skl';
  label: string;
  desc: string;
  icon: typeof Swords;
  color: string;
}[] = [
  { key: 'atk', label: 'Attack', desc: '+0.27 base ATK / pt', icon: Swords, color: '#ff8a5a' },
  { key: 'def', label: 'Defense', desc: '+0.22 base DEF / pt', icon: Shield, color: '#6ec4ff' },
  { key: 'hp', label: 'Vitality', desc: '+1.8 max HP / pt', icon: Heart, color: '#65db84' },
  { key: 'skl', label: 'Skill Power', desc: '+0.3% Skill Power / pt', icon: Zap, color: '#ffd84a' },
];

export function PetCollectionModal({ engine, snap }: Props) {
  if (snap.modal?.type !== 'pets' || !snap.legacy) return null;

  const { legacy, sp, tutorial } = snap;
  const tutHl = tutorial?.highlight;
  const idx = snap.modal.selectedIdx;
  const tab = snap.modal.tab;
  const m = legacy.mons[idx] || legacy.mons[0];
  if (!m) return null;

  const d = MD[m.k];
  const st = calcPetStats(m);
  const curHp = hpOf(m, st);
  const lv = lvOf(m);
  const curXpBase = XPT(lv);
  const nextXp = lv < MAXL ? XPT(lv + 1) : curXpBase;
  const xpPct =
    lv >= MAXL
      ? 100
      : Math.max(0, Math.min(100, Math.round(((m.xp - curXpBase) / Math.max(1, nextXp - curXpBase)) * 100)));

  const ptsLeft = freeP(m);
  const inTeam = legacy.team.includes(idx);
  const ev = m.ev || 0;
  const evCost = EVG * (ev + 1);
  const evLvReq = EVL[ev] ?? 999;
  const canEvo = ev < 3 && lv >= evLvReq && legacy.g >= evCost && (legacy.inv[4] || 0) > 0;

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-black/75 p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) engine.closeUI();
      }}
    >
      <div className="rpg-panel flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#d4a84f]/30 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Sparkles className="h-5 w-5 shrink-0 text-[#f0c76e]" />
            <h2 className="font-display truncate text-base font-bold tracking-wide text-[#fff1cb] sm:text-lg">
              Companions & Party
            </h2>
            <span className="font-mono-num shrink-0 whitespace-nowrap rounded bg-[#1c1530] px-2 py-0.5 text-xs font-semibold text-[#ffd65a]">
              {legacy.team.length}/5 Active
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono-num text-xs font-bold text-[#ffd65a]">{legacy.g}g</span>
            <button
              type="button"
              onClick={() => engine.closeUI()}
              aria-label="Close"
              className="rpg-btn-secondary rounded-lg p-1.5"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Two-Column Body */}
        <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-[260px_1fr]">
          {/* Left Column: Roster + Eggs */}
          <div className="flex min-h-0 flex-col border-b border-[#d4a84f]/20 bg-[#100b1b]/80 md:border-r md:border-b-0">
            <div className="flex-1 space-y-1.5 overflow-y-auto p-3">
              <div className="text-[10px] font-bold tracking-widest text-[#b8a5db] uppercase">
                Monsters ({legacy.mons.length}/20)
              </div>
              {legacy.mons.map((mon, i) => {
                const md = MD[mon.k];
                const mlv = lvOf(mon);
                const active = legacy.team.includes(i);
                const sel = i === idx;
                return (
                  <button
                    key={`${mon.k}-${i}`}
                    type="button"
                    onClick={() => engine.openPets(i)}
                    className={`flex w-full items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left transition ${
                      sel
                        ? 'border-[#ffd84a] bg-[#2a1f42]'
                        : 'border-[#d4a84f]/15 bg-[#161026]/80 hover:border-[#d4a84f]/45'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: EL[md.e][1] }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-xs font-bold text-[#fff3d6]">{md.n}</span>
                        {active && <Star className="h-3.5 w-3.5 shrink-0 fill-[#ffd84a] text-[#ffd84a]" />}
                      </div>
                      <div className="font-mono-num text-[10px] text-[#cbbde4]">
                        Lv {mlv} · {FORMS[mon.ev || 0]}
                      </div>
                    </div>
                  </button>
                );
              })}

              {/* Eggs Section */}
              {legacy.eggs.length > 0 && (
                <div className="pt-3">
                  <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold tracking-widest text-[#f0c76e] uppercase">
                    <Egg className="h-3 w-3" />
                    <span>Eggs ({legacy.eggs.length})</span>
                  </div>
                  <div className="space-y-1.5">
                    {legacy.eggs.map((eg, j) => (
                      <div
                        key={j}
                        className="rpg-subpanel flex items-center justify-between gap-2 rounded-lg p-2 text-xs"
                      >
                        <span className="leading-tight text-[#efe3c8]">{eggLbl(eg)}</span>
                        <button
                          id={j === 0 ? 'egg-hatch' : undefined}
                          type="button"
                          onClick={() => engine.hatch(j)}
                          className={`rpg-btn-primary shrink-0 rounded px-2.5 py-1 text-[11px] font-bold ${
                            tutHl === 'egg-hatch' && j === 0 ? 'tut-highlight' : ''
                          }`}
                        >
                          Hatch
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Potion Footer */}
            <div className="border-t border-[#d4a84f]/20 p-3">
              <button
                type="button"
                disabled={(legacy.inv[0] || 0) <= 0}
                onClick={() => engine.usePotion()}
                className="rpg-btn-secondary flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold"
              >
                <span>Use Potion (Heal Party)</span>
                <span className="font-mono-num rounded bg-black/40 px-1.5 py-0.5 text-[#ffd65a]">
                  x{legacy.inv[0] || 0}
                </span>
              </button>
            </div>
          </div>

          {/* Right Column: Selected Monster Details */}
          <div className="flex min-h-0 flex-col overflow-y-auto p-4 sm:p-5">
            {/* Hero Summary */}
            <div className="rpg-subpanel flex flex-wrap items-center gap-4 rounded-xl p-3.5">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-[#d4a84f]/35 bg-[#120d1f]">
                <img
                  src={getSpriteUrl(m.k)}
                  alt={d.n}
                  className="pixel-img h-16 w-16 object-contain"
                />
              </div>

              <div className="min-w-[200px] flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-lg font-bold text-[#fff1cb]">{d.n}</h3>
                  <span
                    className="rounded px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase"
                    style={{
                      backgroundColor: `${EL[d.e][1]}22`,
                      color: EL[d.e][1],
                      border: `1px solid ${EL[d.e][1]}55`,
                    }}
                  >
                    {EL[d.e][0]}
                  </span>
                  <span className="rounded border border-[#d4a84f]/30 bg-[#1f1733] px-2 py-0.5 text-[10px] font-semibold text-[#e2d6f5]">
                    {d.r} · {FORMS[ev]}
                    {m.eg && m.eg > 1 ? ` · ${GRADE[m.eg - 1]}` : ''}
                  </span>
                </div>

                {/* HP + XP */}
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div>
                    <div className="font-mono-num mb-0.5 flex justify-between text-[11px] text-[#d6c8eb]">
                      <span>HP</span>
                      <span>
                        {curHp} / {st.hp}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-black/60">
                      <div
                        className="h-full bg-gradient-to-r from-[#38b864] to-[#74eb95]"
                        style={{ width: `${Math.round((curHp / Math.max(1, st.hp)) * 100)}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="font-mono-num mb-0.5 flex justify-between text-[11px] text-[#d6c8eb]">
                      <span>Lv {lv}</span>
                      <span>{lv >= MAXL ? 'MAX' : `${m.xp - curXpBase}/${nextXp - curXpBase} XP`}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-black/60">
                      <div className="xp-fill-anim h-full" style={{ width: `${xpPct}%` }} />
                    </div>
                  </div>
                </div>

                {d.ps && <p className="mt-2 text-[11px] text-[#cbbde4]">{d.ps}</p>}
              </div>
            </div>

            {/* Tabs */}
            <div className="mt-3 flex items-center gap-2 border-b border-[#d4a84f]/20 pb-2">
              <button
                type="button"
                onClick={() => engine.setPetTab('stats')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                  tab === 'stats'
                    ? 'rpg-btn-primary'
                    : 'rpg-btn-secondary'
                }`}
              >
                Stats & Training
              </button>
              <button
                id="pets-skills-tab"
                type="button"
                onClick={() => engine.setPetTab('skills')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                  tab === 'skills' ? 'rpg-btn-primary' : 'rpg-btn-secondary'
                } ${tutHl === 'pets-skills-tab' ? 'tut-highlight' : ''}`}
              >
                Skills
              </button>
            </div>

            {/* Tab Content */}
            {tab === 'stats' ? (
              <div className="mt-3 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#d4a84f]/25 bg-[#18122b] px-3 py-2 text-xs">
                  <span>
                    Available Upgrade Points:{' '}
                    <strong className="font-mono-num text-sm text-[#ffd84a]">{ptsLeft}</strong>
                    <span className="ml-2 text-[#cbbde4]">({UPC}g each, half refunded on reset)</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => engine.spReset(idx)}
                    className="rpg-btn-secondary flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-semibold"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset Points</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {STAT_META.map((sm) => {
                    const Icon = sm.icon;
                    const pts = (m.p && m.p[sm.key]) || 0;
                    const val =
                      sm.key === 'atk'
                        ? st.a
                        : sm.key === 'def'
                          ? st.d
                          : sm.key === 'hp'
                            ? st.hp
                            : `${Math.round(st.pw * 100)}%`;
                    const isTutSkl = tutHl === 'stat-skl' && sm.key === 'skl';

                    return (
                      <div
                        key={sm.key}
                        id={sm.key === 'skl' ? 'stat-skl' : undefined}
                        className={`rpg-subpanel rounded-lg p-3 ${isTutSkl ? 'tut-highlight' : ''}`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Icon className="h-4 w-4" style={{ color: sm.color }} />
                            <span className="text-xs font-bold text-[#fff3d6]">{sm.label}</span>
                          </div>
                          <span className="font-mono-num text-sm font-bold text-[#ffd84a]">
                            {val}
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-center justify-between text-[10px] text-[#cbbde4]">
                          <span>{sm.desc}</span>
                          <span className="font-mono-num">Allocated: {pts}</span>
                        </div>

                        <div className="mt-2 flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => engine.spAdd(idx, sm.key, -10)}
                            className="rpg-btn-secondary rounded px-1.5 py-1 text-[10px] font-bold"
                          >
                            -10
                          </button>
                          <button
                            type="button"
                            onClick={() => engine.spAdd(idx, sm.key, -1)}
                            className="rpg-btn-secondary rounded px-2 py-1 text-[10px] font-bold"
                          >
                            -1
                          </button>
                          <input
                            type="number"
                            min={0}
                            value={pts}
                            onChange={(e) => engine.spSet(idx, sm.key, Number(e.target.value))}
                            className="font-mono-num w-14 rounded border border-[#d4a84f]/30 bg-[#0d0a16] px-1.5 py-1 text-center text-xs text-[#fff1cb]"
                          />
                          <button
                            type="button"
                            onClick={() => engine.spAdd(idx, sm.key, 1)}
                            className="rpg-btn-secondary rounded px-2 py-1 text-[10px] font-bold"
                          >
                            +1
                          </button>
                          <button
                            type="button"
                            onClick={() => engine.spAdd(idx, sm.key, 10)}
                            className="rpg-btn-secondary rounded px-1.5 py-1 text-[10px] font-bold"
                          >
                            +10
                          </button>
                          <button
                            type="button"
                            onClick={() => engine.spMax(idx, sm.key)}
                            className="rpg-btn-primary ml-auto rounded px-2 py-1 text-[10px] font-bold"
                          >
                            MAX
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="mt-3 space-y-2">
                {SKS(m).map((sk, i) => {
                  const dmgEst = 'aAp'.includes(sk[1]) ? Math.round(st.a * sk[2] * st.pw) : 0;
                  return (
                    <div key={`${sk[0]}-${i}`} className="rpg-subpanel rounded-lg p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span>{SIC[sk[1]]}</span>
                          <span className="font-display text-sm font-bold text-[#fff1cb]">
                            {sk[0]}
                          </span>
                          <span className="rounded bg-[#251c3b] px-2 py-0.5 text-[10px] font-semibold text-[#e2b85b]">
                            {(sk[5] && FLAGN[sk[5]]) || SKD[sk[1]]}
                          </span>
                        </div>
                        <span className="font-mono-num text-xs text-[#cbbde4]">
                          {sk[3] ? `CD ${sk[3]} turns` : 'No CD'}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#dfd5ee]">
                        {SKLONG[sk[1]] ? SKLONG[sk[1]](sk[2], dmgEst) : ''}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Footer Equipment, Team Toggle, Evolution */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#d4a84f]/20 pt-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => engine.eqp(idx)}
                  className="rpg-btn-secondary rounded-lg px-3 py-1.5 text-xs font-semibold"
                >
                  Charm: <span className="text-[#ffd84a]">{m.eq ? ITN[m.eq] : 'None'}</span>
                </button>

                {sp?.flags?.voidWon && (
                  <button
                    type="button"
                    onClick={() => engine.eqv(idx)}
                    className="rpg-btn-secondary rounded-lg px-3 py-1.5 text-xs font-semibold"
                  >
                    Void Gear:{' '}
                    <span className="text-[#d7b5ff]">{m.vg ? VGN[m.vg] : 'None'}</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  id="pet-add-team"
                  type="button"
                  onClick={() => engine.tgl(idx)}
                  className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold ${
                    inTeam ? 'rpg-btn-secondary' : 'rpg-btn-primary'
                  } ${tutHl === 'pet-add-team' && !inTeam ? 'tut-highlight' : ''}`}
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>{inTeam ? 'Remove from Team' : 'Add to Team'}</span>
                </button>

                {ev < 3 && (
                  <button
                    type="button"
                    disabled={!canEvo}
                    onClick={() => engine.evo(idx)}
                    className="rpg-btn-primary flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold"
                  >
                    <ArrowUpCircle className="h-3.5 w-3.5" />
                    <span>
                      Evolve → {FORMS[ev + 1]} (Lv{evLvReq}, {evCost}g, 1 Stone)
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
