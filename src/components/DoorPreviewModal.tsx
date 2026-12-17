import { Lock, Star, Swords, X } from 'lucide-react';
import { ECOL } from '../game/data';
import type { GameEngine, GameSnapshot } from '../game/engine';
import { getEnemyPortraitUrl, getIconUrl } from '../game/sprites';

interface Props {
  engine: GameEngine;
  snap: GameSnapshot;
}

export function DoorPreviewModal({ engine, snap }: Props) {
  if (snap.modal?.type !== 'doorPreview') return null;

  const info = snap.modal.info;
  const tutGlow = snap.tutorial?.highlight === 'door-start';

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-black/72 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) engine.closeUI();
      }}
    >
      <div className="rpg-panel relative flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-xl p-5 sm:p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-lg font-bold tracking-wide text-[#fff1cb] sm:text-xl">
                {info.title}
              </h2>
              {info.boss && (
                <span className="rounded border border-[#ff7050]/60 bg-[#4b1712] px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#ffbea8] uppercase">
                  Boss
                </span>
              )}
            </div>
            <div className="mt-1 flex items-center gap-1" aria-label={`Rating ${info.stars} of 3 stars`}>
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`h-4 w-4 ${
                    s <= info.stars ? 'fill-[#ffd84a] text-[#ffd84a]' : 'text-[#5b4d78]'
                  }`}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => engine.closeUI()}
            aria-label="Close"
            className="rpg-btn-secondary rounded-lg p-1.5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[#dfd5ee] sm:text-sm">{info.intro}</p>

        {/* Enemy Lineup */}
        <div className="mt-4 overflow-y-auto pr-1">
          <h3 className="font-display text-[11px] font-bold tracking-widest text-[#e2b85b] uppercase">
            Encounters
          </h3>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {info.enemies.map((e, i) => (
              <div
                key={`${e.name}-${i}`}
                className="rpg-subpanel flex items-center gap-3 rounded-lg p-2"
              >
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-[#d4a84f]/30 bg-[#120d1f]">
                  <img
                    src={getEnemyPortraitUrl(e)}
                    alt={e.name}
                    className="pixel-img h-full w-full object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-bold text-[#fff3d6]">{e.name}</div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span
                      className="inline-block h-2 w-2 rounded-full"
                      style={{ backgroundColor: ECOL[e.el] || '#f0c76e' }}
                    />
                    <span className="capitalize text-[#cbbde4]">{e.el}</span>
                    <span className="text-[#786a94]">·</span>
                    <span className="font-mono-num font-semibold text-[#ffe28a]">
                      Lv {e.lvShown}
                    </span>
                  </div>
                  {e.tierLabel && (
                    <div className="text-[10px] font-medium text-[#b8a5db]">{e.tierLabel}</div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {info.hiddenWaves > 0 && (
            <div className="mt-2 rounded-lg border border-[#b070ff]/40 bg-[#21103a] px-3 py-2 text-xs text-[#e0c8ff]">
              + {info.hiddenWaves} hidden wave{info.hiddenWaves > 1 ? 's' : ''}: ???
            </div>
          )}

          {/* Rewards */}
          {info.loot.length > 0 && (
            <div className="mt-4">
              <h3 className="font-display text-[11px] font-bold tracking-widest text-[#e2b85b] uppercase">
                Possible Rewards
              </h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {info.loot.map((l, i) => (
                  <div
                    key={`${l.key}-${i}`}
                    className="rpg-subpanel flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-[#f3ead6]"
                  >
                    <img
                      src={getIconUrl(l.key)}
                      alt=""
                      className="pixel-img h-4 w-4 object-contain"
                    />
                    <span>{l.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Lock Reason or Actions */}
        {!info.unlocked && info.reason && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#e66464]/45 bg-[#36151c] px-3 py-2 text-xs text-[#ffc6c6]">
            <Lock className="h-4 w-4 shrink-0 text-[#ff8b8b]" />
            <span>{info.reason}</span>
          </div>
        )}

        <div className="mt-5 flex items-center justify-end gap-2.5 border-t border-[#d4a84f]/20 pt-4">
          <button
            type="button"
            onClick={() => engine.closeUI()}
            className="rpg-btn-secondary rounded-lg px-4 py-2 text-xs font-semibold"
          >
            Close [Esc]
          </button>
          <button
            id="door-start"
            type="button"
            disabled={!info.unlocked}
            onClick={() => {
              engine.closeUI();
              engine.startDoor(info.k, info.j);
            }}
            className={`rpg-btn-primary flex items-center gap-2 rounded-lg px-5 py-2 text-xs font-bold ${
              tutGlow && info.unlocked ? 'tut-highlight' : ''
            }`}
          >
            <Swords className="h-4 w-4" />
            <span>Start [Q]</span>
          </button>
        </div>
      </div>
    </div>
  );
}
