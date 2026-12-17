import { Volume2, VolumeX, Users, Sparkles, Compass } from 'lucide-react';
import type { GameEngine, GameSnapshot } from '../game/engine';

interface Props {
  engine: GameEngine;
  snap: GameSnapshot;
}

export function TitleScreen({ engine, snap }: Props) {
  if (snap.mode !== 'title' || snap.modal) return null;

  return (
    <div className="pointer-events-auto absolute inset-0 z-20 flex flex-col justify-between px-6 py-5 sm:px-10 sm:py-7">
      {/* Top Bar: Profile & Sound */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => engine.openPlayers()}
          className="rpg-btn-secondary flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold tracking-wide"
        >
          <Users className="h-3.5 w-3.5 text-[#f0c76e]" />
          <span>{snap.playerProfile}</span>
        </button>

        <button
          type="button"
          onClick={() => engine.toggleMute()}
          aria-label={snap.mute ? 'Unmute audio' : 'Mute audio'}
          className="rpg-btn-secondary flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold tracking-wide"
        >
          {snap.mute ? (
            <VolumeX className="h-3.5 w-3.5 text-[#e67878]" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 text-[#f0c76e]" />
          )}
          <span>{snap.mute ? 'Sound Off' : 'Sound On'}</span>
        </button>
      </div>

      {/* Center-Upper Emblem & Title (leaves lower third open for Hearthmoor hills) */}
      <div className="mx-auto flex max-w-xl flex-col items-center text-center -mt-4 sm:-mt-8">
        <div className="mb-2 drop-shadow-[0_6px_18px_rgba(0,0,0,0.75)]">
          <svg
            width="68"
            height="68"
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="crestGold" x1="12" y1="6" x2="52" y2="58" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#fff1b8" />
                <stop offset="45%" stopColor="#e2b85b" />
                <stop offset="100%" stopColor="#8c621b" />
              </linearGradient>
              <radialGradient id="gemCore" cx="50%" cy="40%" r="55%">
                <stop offset="0%" stopColor="#ffe4a0" />
                <stop offset="55%" stopColor="#ff7438" />
                <stop offset="100%" stopColor="#7a1c14" />
              </radialGradient>
            </defs>
            <path
              d="M32 4L42 15L56 17L47 30L51 45L32 58L13 45L17 30L8 17L22 15L32 4Z"
              fill="rgba(18,12,30,0.88)"
              stroke="url(#crestGold)"
              strokeWidth="2.2"
            />
            <path
              d="M32 10L39 20L48 22L41 31L44 41L32 50L20 41L23 31L16 22L25 20L32 10Z"
              stroke="rgba(255,230,164,0.4)"
              strokeWidth="1"
            />
            {/* Spire silhouette inside crest */}
            <path d="M32 14L36 28L34 45H30L28 28L32 14Z" fill="url(#crestGold)" opacity="0.92" />
            <circle cx="32" cy="31" r="6" fill="url(#gemCore)" stroke="#fff0c4" strokeWidth="1.2" />
          </svg>
        </div>

        <h1
          className="font-display text-3xl font-bold tracking-[0.06em] text-[#fff2d2] sm:text-5xl"
          style={{
            textShadow: '0 4px 20px rgba(0,0,0,0.92), 0 1px 0 #5b3c0b',
          }}
        >
          Mini Monster Expedition
        </h1>
        <p
          className="font-display mt-1.5 text-sm font-semibold tracking-[0.26em] text-[#f0c76e] uppercase sm:text-base"
          style={{ textShadow: '0 2px 12px rgba(0,0,0,0.95)' }}
        >
          Spire of Trials
        </p>

        {/* Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {snap.hasSpireSave ? (
            <>
              <button
                type="button"
                data-start="true"
                onClick={() => engine.spCont()}
                className="rpg-btn-primary flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-bold tracking-wide sm:text-base"
              >
                <Compass className="h-4 w-4" />
                <span>Continue Adventure</span>
              </button>
              <button
                type="button"
                onClick={() => engine.spNew()}
                className="rpg-btn-secondary rounded-lg px-5 py-3 text-sm font-semibold"
              >
                New Game
              </button>
            </>
          ) : (
            <button
              type="button"
              data-start="true"
              onClick={() => engine.spNew()}
              className="rpg-btn-primary flex items-center gap-2 rounded-lg px-7 py-3.5 text-sm font-bold tracking-wide sm:text-base"
            >
              <Sparkles className="h-4 w-4" />
              <span>Begin Expedition</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => engine.newClassic()}
            className="rpg-btn-secondary rounded-lg px-4 py-3 text-xs font-semibold tracking-wide text-[#d4c8e8] sm:text-sm"
          >
            Classic Mode
          </button>
        </div>
      </div>

      {/* Single Flat Footer Hint */}
      <div className="mx-auto flex items-center gap-4 text-[11px] font-medium tracking-wide text-[#e2d4b4]/90 sm:text-xs" style={{ textShadow: '0 2px 8px rgba(0,0,0,0.95)' }}>
        <span>Enter / Space: Start</span>
        <span className="text-[#d4a84f]">·</span>
        <span>A / D: Move</span>
        <span className="text-[#d4a84f]">·</span>
        <span>W / Space: Jump</span>
        <span className="text-[#d4a84f]">·</span>
        <span>E: Interact</span>
      </div>
    </div>
  );
}
