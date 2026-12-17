import { BookOpen, Coins, Compass, Menu, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { EL } from '../game/data';
import type { GameEngine, GameSnapshot } from '../game/engine';

interface Props {
  engine: GameEngine;
  snap: GameSnapshot;
}

export function GameHud({ engine, snap }: Props) {
  if (snap.mode === 'title' || snap.mode === 'dead') return null;

  const tut = snap.tutorial;
  const hl = tut?.highlight;

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-2.5 sm:p-3.5">
      {/* Top Perimeter Strip */}
      <div className="flex items-start justify-between gap-2">
        {/* Top-Left: Location, Gold, Compact Team Health */}
        <div className="pointer-events-auto flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[#d4a84f]/35 bg-[#120d1f]/88 px-3 py-1.5 shadow-lg">
            <span className="flex items-center gap-1.5 font-display text-xs font-semibold tracking-wide text-[#f7e5bc] sm:text-sm">
              <Compass className="h-3.5 w-3.5 text-[#e2b85b]" />
              {snap.locationName}
            </span>
            <span className="h-3.5 w-px bg-[#d4a84f]/30" />
            <span className="font-mono-num flex items-center gap-1 text-xs font-bold text-[#ffd65a]">
              <Coins className="h-3.5 w-3.5 text-[#f5b731]" />
              {snap.gold}g
            </span>
          </div>

          {snap.mode !== 'battle' && snap.teamSummary.length > 0 && (
            <div className="hidden flex-wrap items-center gap-1.5 sm:flex">
              {snap.teamSummary.map((m, idx) => {
                const pct = m.mhp > 0 ? Math.max(0, Math.min(100, Math.round((m.hp / m.mhp) * 100))) : 0;
                const elColor = EL[m.el]?.[1] || '#f0c76e';
                return (
                  <div
                    key={`${m.name}-${idx}`}
                    className="flex items-center gap-1.5 rounded border border-[#d4a84f]/25 bg-[#120d1f]/82 px-2 py-0.5 text-[11px]"
                  >
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: elColor }} />
                    <span className="max-w-[78px] truncate font-medium text-[#f3ead6]">{m.name}</span>
                    <span className="font-mono-num text-[10px] text-[#e2b85b]">Lv{m.lv}</span>
                    <div className="h-1.5 w-9 overflow-hidden rounded-sm bg-black/60">
                      <div
                        className="h-full transition-all duration-200"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: pct > 50 ? '#56d178' : pct > 22 ? '#f0a63b' : '#e44d4d',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Top-Right: Menu Actions + Tutorial Guide */}
        <div className="flex flex-col items-end gap-2">
          <div className="pointer-events-auto flex items-center gap-1.5">
            {snap.mode !== 'battle' && (
              <>
                <button
                  id="hud-pets"
                  type="button"
                  onClick={() => engine.openPets()}
                  className={`rpg-btn-secondary flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                    hl === 'hud-pets' ? 'tut-highlight border-[#ffd84a]' : ''
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#f0c76e]" />
                  <span>Pets</span>
                  <kbd className="hidden rounded bg-black/40 px-1 text-[10px] text-[#d4a84f] sm:inline">I</kbd>
                </button>

                {snap.isSpire && (
                  <button
                    id="hud-journal"
                    type="button"
                    onClick={() => engine.openJournal()}
                    className={`rpg-btn-secondary flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                      hl === 'hud-journal' ? 'tut-highlight border-[#ffd84a]' : ''
                    }`}
                  >
                    <BookOpen className="h-3.5 w-3.5 text-[#88c8ff]" />
                    <span>Journal</span>
                    <kbd className="hidden rounded bg-black/40 px-1 text-[10px] text-[#d4a84f] sm:inline">J</kbd>
                  </button>
                )}
              </>
            )}

            <button
              type="button"
              onClick={() => engine.toggleMute()}
              aria-label={snap.mute ? 'Unmute audio' : 'Mute audio'}
              className="rpg-btn-secondary rounded-lg p-1.5 text-xs"
            >
              {snap.mute ? (
                <VolumeX className="h-4 w-4 text-[#e67878]" />
              ) : (
                <Volume2 className="h-4 w-4 text-[#f0c76e]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => engine.pause()}
              aria-label="Pause Menu"
              className="rpg-btn-secondary flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
            >
              <Menu className="h-3.5 w-3.5 text-[#f0c76e]" />
              <span className="hidden sm:inline">Menu</span>
            </button>
          </div>

          {/* Tutorial Objective Card (non-blocking top-right card during play) */}
          {tut?.active && snap.mode === 'play' && !snap.modal && (
            <div className="pointer-events-auto max-w-[270px] rounded-lg border border-[#ffd84a]/60 bg-[#150f24]/92 px-3 py-2 text-xs shadow-xl">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-[11px] font-bold tracking-wider text-[#ffd84a] uppercase">
                  Captain Rook {tut.arrow}
                </span>
                <button
                  type="button"
                  onClick={() => engine.tutSkip()}
                  className="text-[10px] font-semibold text-[#bbaad8] underline-offset-2 hover:text-white hover:underline"
                >
                  Skip
                </button>
              </div>
              <p className="mt-1 leading-snug text-[#f7f0de]">{tut.text}</p>
              {tut.tip && <p className="mt-1 text-[11px] text-[#cbbde4]">{tut.tip}</p>}
            </div>
          )}
        </div>
      </div>

      {/* Transient World Toast */}
      {snap.toast && (
        <div className="pointer-events-none mx-auto -mt-1 rounded-lg border border-[#e2b85b]/55 bg-[#150f24]/95 px-4 py-1.5 text-center text-xs font-semibold tracking-wide text-[#fff1cb] shadow-xl sm:text-sm">
          {snap.toast}
        </div>
      )}

      {/* Touch Controls for Phone Mode Only */}
      {snap.isPhone && snap.mode === 'play' && !snap.modal ? (
        <div className="pointer-events-auto flex items-end justify-between pb-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onPointerDown={() => engine.handleKeyDown('ArrowLeft', false)}
              onPointerUp={() => engine.handleKeyUp('ArrowLeft')}
              onPointerLeave={() => engine.handleKeyUp('ArrowLeft')}
              onPointerCancel={() => engine.handleKeyUp('ArrowLeft')}
              className="rpg-btn-secondary flex h-12 w-12 items-center justify-center rounded-xl text-lg font-bold select-none"
            >
              ◀
            </button>
            <button
              type="button"
              onPointerDown={() => engine.handleKeyDown('ArrowRight', false)}
              onPointerUp={() => engine.handleKeyUp('ArrowRight')}
              onPointerLeave={() => engine.handleKeyUp('ArrowRight')}
              onPointerCancel={() => engine.handleKeyUp('ArrowRight')}
              className="rpg-btn-secondary flex h-12 w-12 items-center justify-center rounded-xl text-lg font-bold select-none"
            >
              ▶
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onPointerDown={() => engine.interact()}
              className="rpg-btn-primary flex h-12 px-4 items-center justify-center rounded-xl text-xs font-bold tracking-wide uppercase select-none"
            >
              Act (E)
            </button>
            <button
              type="button"
              onPointerDown={() => engine.jump()}
              className="rpg-btn-secondary flex h-12 px-4 items-center justify-center rounded-xl text-xs font-bold tracking-wide uppercase select-none"
            >
              Jump
            </button>
          </div>
        </div>
      ) : (
        <div />
      )}
    </div>
  );
}
