import { Info, ShieldAlert, Swords } from 'lucide-react';
import { EL, type ElCode } from '../game/data';
import type { GameEngine, GameSnapshot } from '../game/engine';

interface Props {
  engine: GameEngine;
  snap: GameSnapshot;
}

const EL_SURFACE: Record<ElCode, string> = {
  f: 'from-[#4d1e18]/95 to-[#2b100e]/95 border-[#ff7a3a]/55 hover:border-[#ffb27a]',
  w: 'from-[#163656]/95 to-[#0d1f36]/95 border-[#4ab0ff]/55 hover:border-[#9ad4ff]',
  n: 'from-[#352b18]/95 to-[#1f180e]/95 border-[#b8864a]/55 hover:border-[#e6be7d]',
  i: 'from-[#14423f]/95 to-[#0b2726]/95 border-[#5ee0d0]/55 hover:border-[#9cf5e9]',
  z: 'from-[#453912]/95 to-[#272009]/95 border-[#ffd83a]/55 hover:border-[#ffea88]',
};

export function BattleBar({ engine, snap }: Props) {
  if (snap.mode !== 'battle' || !snap.battle) return null;

  const { log, busy, activeUnit, pickingSkill } = snap.battle;
  const tutHighlight = snap.tutorial?.highlight;

  return (
    <div className="pointer-events-auto shrink-0 border-t border-[#d4a84f]/55 bg-gradient-to-b from-[#171127] to-[#0e0a18] px-3 py-2.5 sm:px-5 sm:py-3">
      <div className="mx-auto flex max-w-5xl flex-col gap-2">
        {/* Battle Log + Active Unit Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-[#f3ead6]">
            <Swords className="h-3.5 w-3.5 shrink-0 text-[#f0c76e]" />
            <span className="font-medium tracking-wide">{log}</span>
          </div>

          {activeUnit && !pickingSkill && (
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: EL[activeUnit.el][1] }}
              />
              <span className="font-display text-xs font-bold tracking-wide text-[#fff1cb]">
                {activeUnit.name}
              </span>
              <span className="text-[11px] text-[#cbbde4]">
                {activeUnit.elName}
                {activeUnit.bf > 0 ? ' · Atk+' : ''}
                {activeUnit.wk > 0 ? ' · Weak' : ''}
              </span>
              <button
                type="button"
                onClick={() => engine.openSkillDetails()}
                className="rpg-btn-secondary flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold"
              >
                <Info className="h-3 w-3 text-[#f0c76e]" />
                <span>Details</span>
              </button>
            </div>
          )}
        </div>

        {/* Target Picker State OR Skill Cards */}
        {pickingSkill ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#d4a84f]/40 bg-[#120d1f] p-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-display text-xs font-bold text-[#ffd84a]">
                {pickingSkill.name} — Select Target:
              </span>
              {pickingSkill.candidates.map((c) => {
                const picked = pickingSkill.pickedIdx === c.index;
                return (
                  <button
                    key={c.index}
                    type="button"
                    onClick={() => engine.selectTarget(pickingSkill.targetSide, c.index)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition ${
                      picked
                        ? 'border-[#ffd84a] bg-[#3f2c14] text-[#fff4cf]'
                        : 'border-[#d4a84f]/30 bg-[#1c1530] text-[#e8def5] hover:border-[#d4a84f]'
                    }`}
                  >
                    <span>{c.name}</span>
                    <span className="font-mono-num ml-1.5 text-[10px] text-[#cbbde4]">
                      {Math.ceil(c.hp)}/{c.mhp}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              {pickingSkill.pickedName && (
                <button
                  id="battle-confirm"
                  type="button"
                  onClick={() => engine.confirmPickedTarget()}
                  className="rpg-btn-primary rounded-md px-3.5 py-1.5 text-xs font-bold"
                >
                  Confirm ({pickingSkill.pickedName})
                </button>
              )}
              <button
                type="button"
                onClick={() => engine.cancelPick()}
                className="rpg-btn-secondary rounded-md px-3 py-1.5 text-xs font-semibold"
              >
                Back [Esc]
              </button>
            </div>
          </div>
        ) : busy || !activeUnit ? (
          <div className="flex h-[68px] items-center justify-center rounded-lg border border-[#d4a84f]/20 bg-[#120d1f]/80 text-xs font-medium tracking-wide text-[#cbbde4]">
            Resolving combat round...
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {activeUnit.skills.map((sk, idx) => {
              const shouldHighlight = tutHighlight === 'battle-skill' && idx === 0;
              const surface = EL_SURFACE[sk.el] || EL_SURFACE.f;
              return (
                <button
                  key={`${sk.name}-${idx}`}
                  id={idx === 0 ? 'battle-skill' : undefined}
                  type="button"
                  disabled={sk.disabled}
                  onClick={() => engine.pickSkill(sk.index)}
                  className={`group relative flex flex-col justify-between rounded-lg border bg-gradient-to-b px-3 py-2 text-left transition ${surface} ${
                    sk.disabled ? 'cursor-not-allowed opacity-45' : 'cursor-pointer hover:-translate-y-0.5'
                  } ${shouldHighlight ? 'tut-highlight' : ''}`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="flex items-center gap-1.5 font-display text-xs font-bold text-[#fff5dc] sm:text-sm">
                      <span>{sk.icon}</span>
                      <span className="truncate">{sk.name}</span>
                    </span>
                    <kbd className="font-mono-num rounded bg-black/45 px-1.5 py-0.5 text-[10px] font-bold text-[#e2b85b]">
                      {idx + 1}
                    </kbd>
                  </div>

                  <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px]">
                    <span className="truncate text-[#e6daf2]/90">{sk.tag}</span>
                    {sk.cd > 0 ? (
                      <span className="font-mono-num flex items-center gap-1 font-bold text-[#ff9380]">
                        <ShieldAlert className="h-3 w-3" />
                        CD {sk.cd}
                      </span>
                    ) : sk.dmgEst > 0 ? (
                      <span className="font-mono-num font-bold text-[#ffe28a]">~{sk.dmgEst} dmg</span>
                    ) : (
                      <span className="font-mono-num font-semibold text-[#9cf5e9]">Ready</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
