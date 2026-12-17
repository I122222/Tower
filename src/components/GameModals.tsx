import { useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Coins,
  Crown,
  KeyRound,
  Layers,
  Play,
  RotateCcw,
  ScrollText,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { BOOKS, EL, MD, NP, SHOP, VG } from '../game/data';
import {
  getNpcPortraitUrl,
  getSpriteUrl,
  type GameEngine,
  type GameSnapshot,
} from '../game/engine';

interface Props {
  engine: GameEngine;
  snap: GameSnapshot;
}

export function GameModals({ engine, snap }: Props) {
  const [newName, setNewName] = useState('');
  const m = snap.modal;
  if (!m || m.type === 'doorPreview' || m.type === 'pets') return null;

  const tutHl = snap.tutorial?.highlight;

  const wrap = (maxW: string, children: React.ReactNode, closeOnBackdrop = true) => (
    <div
      className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-black/75 p-4"
      onClick={(e) => {
        if (closeOnBackdrop && e.target === e.currentTarget) engine.closeUI();
      }}
    >
      <div
        className={`rpg-panel relative flex max-h-[88vh] w-full ${maxW} flex-col overflow-hidden rounded-xl p-5 sm:p-6`}
      >
        {children}
      </div>
    </div>
  );

  // 1. Confirm New Game
  if (m.type === 'confirmNew') {
    return wrap(
      'max-w-md',
      <>
        <h2 className="font-display text-lg font-bold text-[#fff1cb]">
          {m.isSpire ? 'Start a New Spire Expedition?' : 'Start a New Classic Expedition?'}
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-[#dfd5ee] sm:text-sm">
          This will replace your current saved adventure on profile{' '}
          <strong className="text-[#ffd84a]">{snap.playerProfile}</strong>.
        </p>
        <div className="mt-5 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={() => engine.showTitle()}
            className="rpg-btn-secondary rounded-lg px-4 py-2 text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => (m.isSpire ? engine.spNewYes(false) : engine.startClassic())}
            className="rpg-btn-primary rounded-lg px-5 py-2 text-xs font-bold"
          >
            Overwrite & Start
          </button>
        </div>
      </>,
      false
    );
  }

  // 2. Player Profiles
  if (m.type === 'players') {
    return wrap(
      'max-w-md',
      <>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[#f0c76e]" />
            <h2 className="font-display text-lg font-bold text-[#fff1cb]">Tamer Profiles</h2>
          </div>
          <button
            type="button"
            onClick={() => engine.showTitle()}
            className="rpg-btn-secondary rounded-lg p-1.5"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 space-y-2 overflow-y-auto">
          {m.list.map((name, i) => (
            <div
              key={name}
              className={`rpg-subpanel flex items-center justify-between rounded-lg px-3 py-2 ${
                name === m.cur ? 'border-[#ffd84a]' : ''
              }`}
            >
              <button
                type="button"
                onClick={() => engine.selectProfile(i)}
                className="flex flex-1 items-center gap-2 text-left text-xs font-bold text-[#fff1cb]"
              >
                <span>{name}</span>
                {name === m.cur && (
                  <span className="rounded bg-[#3b2b10] px-1.5 py-0.5 text-[10px] text-[#ffd84a]">
                    Active
                  </span>
                )}
              </button>
              {i > 0 && (
                <button
                  type="button"
                  onClick={() => engine.deleteProfile(i)}
                  aria-label={`Delete ${name}`}
                  className="text-[#e67878] hover:text-[#ff9c9c]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>

        <form
          className="mt-4 flex gap-2 border-t border-[#d4a84f]/20 pt-3"
          onSubmit={(e) => {
            e.preventDefault();
            engine.addProfile(newName);
            setNewName('');
          }}
        >
          <input
            type="text"
            value={newName}
            maxLength={12}
            placeholder="New tamer name..."
            onChange={(e) => setNewName(e.target.value)}
            className="flex-1 rounded-lg border border-[#d4a84f]/35 bg-[#0d0a16] px-3 py-1.5 text-xs text-[#fff1cb] outline-none focus:border-[#ffd84a]"
          />
          <button type="submit" className="rpg-btn-primary rounded-lg px-4 py-1.5 text-xs font-bold">
            Create
          </button>
        </form>
        {m.error && <p className="mt-2 text-xs text-[#ff8b8b]">{m.error}</p>}
      </>,
      false
    );
  }

  // 3. Pause Menu
  if (m.type === 'pause') {
    return wrap(
      'max-w-sm',
      <>
        <h2 className="font-display text-center text-xl font-bold text-[#fff1cb]">Paused</h2>
        <div className="mt-4 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => engine.closeUI()}
            className="rpg-btn-primary flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold"
          >
            <Play className="h-4 w-4" />
            <span>Resume Adventure</span>
          </button>
          <button
            type="button"
            onClick={() => engine.openPets()}
            className="rpg-btn-secondary rounded-lg py-2.5 text-xs font-semibold"
          >
            Companions & Party [I]
          </button>
          {snap.isSpire && (
            <button
              type="button"
              onClick={() => engine.openJournal()}
              className="rpg-btn-secondary rounded-lg py-2.5 text-xs font-semibold"
            >
              Expedition Journal [J]
            </button>
          )}
          <button
            type="button"
            onClick={() => engine.toggleMute()}
            className="rpg-btn-secondary rounded-lg py-2.5 text-xs font-semibold"
          >
            Audio: {snap.mute ? 'Muted' : 'Enabled'} [M]
          </button>
          <button
            type="button"
            onClick={() => engine.showTitle()}
            className="rpg-btn-secondary flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold text-[#ffb3a8]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Return to Title</span>
          </button>
        </div>
      </>
    );
  }

  // 4. Story Slides
  if (m.type === 'slides') {
    const [title, body, cta] = m.list[m.index];
    const last = m.index + 1 >= m.list.length;
    return wrap(
      'max-w-lg',
      <>
        <div className="font-mono-num text-[11px] font-bold tracking-widest text-[#e2b85b] uppercase">
          Chapter {m.index + 1} of {m.list.length}
        </div>
        <h2 className="font-display mt-1 text-xl font-bold text-[#fff1cb]">{title}</h2>
        <p className="mt-3 text-sm leading-relaxed text-[#e8def5]">{body}</p>
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={() => engine.nextSlide()}
            className="rpg-btn-primary rounded-lg px-6 py-2.5 text-xs font-bold"
          >
            {cta || (last ? 'Continue' : 'Next')}
          </button>
        </div>
      </>,
      false
    );
  }

  // 5. Captain Rook Tutorial Popups
  if (m.type === 'tutSay' || m.type === 'tutFinish') {
    return wrap(
      'max-w-md',
      <>
        <div className="flex items-center gap-3">
          <img
            src={getNpcPortraitUrl('rook')}
            alt="Captain Rook"
            className="pixel-img h-14 w-12 rounded-lg border border-[#d4a84f]/40 object-cover"
          />
          <div>
            <div className="font-display text-sm font-bold text-[#ffd84a]">Captain Rook</div>
            <div className="text-[11px] text-[#cbbde4]">
              {m.type === 'tutFinish' ? 'Training Complete' : 'Expedition Guide'}
            </div>
          </div>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-[#f3ead6] sm:text-sm">
          {m.type === 'tutFinish'
            ? 'You know the Spire now. Climb higher, forge new allies, and claim the summit.'
            : m.text}
        </p>
        <div className="mt-5 flex justify-between">
          {m.type === 'tutSay' ? (
            <button
              type="button"
              onClick={() => engine.tutSkip()}
              className="rpg-btn-secondary rounded-lg px-3.5 py-2 text-xs font-semibold"
            >
              Skip Tutorial
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={() => engine.closeUI()}
            className="rpg-btn-primary rounded-lg px-5 py-2 text-xs font-bold"
          >
            Got it
          </button>
        </div>
      </>,
      false
    );
  }

  // 6. Merchant Shop
  if (m.type === 'shop' && snap.legacy) {
    const legacy = snap.legacy;
    const cats: ('Equipment' | 'Evolution' | 'Skill Books')[] = [
      'Equipment',
      'Evolution',
      'Skill Books',
    ];
    return wrap(
      'max-w-2xl',
      <>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[#f0c76e]" />
            <h2 className="font-display text-lg font-bold text-[#fff1cb]">Hearthmoor Market</h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono-num flex items-center gap-1 text-xs font-bold text-[#ffd65a]">
              <Coins className="h-3.5 w-3.5" />
              {legacy.g}g
            </span>
            <button
              type="button"
              onClick={() => engine.closeUI()}
              className="rpg-btn-secondary rounded-lg p-1.5"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-3 flex gap-2 border-b border-[#d4a84f]/20 pb-2.5">
          {cats.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => engine.openShop(c)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold ${
                m.cat === c ? 'rpg-btn-primary' : 'rpg-btn-secondary'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="mt-3 space-y-2 overflow-y-auto pr-1">
          {m.cat === 'Skill Books' ? (
            <>
              <div className="text-[11px] font-bold tracking-wider text-[#e2b85b] uppercase">
                Signature Techniques (50g)
              </div>
              {legacy.mons.map((mon, i) => {
                const md = MD[mon.k];
                if (!md.bk) return null;
                const learned = Boolean(mon.bk);
                return (
                  <div
                    key={`${mon.k}-${i}`}
                    className="rpg-subpanel flex items-center justify-between gap-3 rounded-lg p-2.5 text-xs"
                  >
                    <div>
                      <div className="font-bold text-[#fff1cb]">
                        {md.n} — {md.bk[0]}
                      </div>
                      <div className="text-[11px] text-[#cbbde4]">Unlock innate signature skill</div>
                    </div>
                    <button
                      type="button"
                      disabled={learned || legacy.g < 50}
                      onClick={() => engine.buySignatureBook(i)}
                      className="rpg-btn-primary rounded-md px-3 py-1.5 text-xs font-bold"
                    >
                      {learned ? 'Learned' : '50g'}
                    </button>
                  </div>
                );
              })}

              <div className="pt-2 text-[11px] font-bold tracking-wider text-[#e2b85b] uppercase">
                Arcane Manuals (90g)
              </div>
              {Object.entries(BOOKS).map(([id, bk]) => (
                <div
                  key={id}
                  className="rpg-subpanel flex items-center justify-between gap-3 rounded-lg p-2.5 text-xs"
                >
                  <div>
                    <div className="font-bold text-[#fff1cb]">{bk.n}</div>
                    <div className="text-[11px] text-[#cbbde4]">{bk.d}</div>
                  </div>
                  <button
                    type="button"
                    disabled={legacy.g < 90}
                    onClick={() => engine.openBookPick(id)}
                    className="rpg-btn-primary rounded-md px-3 py-1.5 text-xs font-bold"
                  >
                    Teach (90g)
                  </button>
                </div>
              ))}
            </>
          ) : (
            SHOP.map((item, i) => {
              const isEvo = item[3] === 4;
              if ((m.cat === 'Evolution') !== isEvo) return null;
              return (
                <div
                  key={item[0]}
                  className="rpg-subpanel flex items-center justify-between gap-3 rounded-lg p-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2 font-bold text-[#fff1cb]">
                      <span>{item[0]}</span>
                      <span className="font-mono-num text-[10px] text-[#cbbde4]">
                        Owned: {legacy.inv[item[3]] || 0}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#cbbde4]">{item[1]}</div>
                  </div>
                  <button
                    id={i === 0 ? 'shop-first' : undefined}
                    type="button"
                    disabled={legacy.g < item[2]}
                    onClick={() => engine.buyShop(i)}
                    className={`rpg-btn-primary shrink-0 rounded-md px-3.5 py-1.5 text-xs font-bold ${
                      tutHl === 'shop-first' && i === 0 ? 'tut-highlight' : ''
                    }`}
                  >
                    {item[2]}g
                  </button>
                </div>
              );
            })
          )}
        </div>
      </>
    );
  }

  // 7. Book Pick
  if (m.type === 'bookPick' && snap.legacy) {
    const bk = BOOKS[m.bookId];
    return wrap(
      'max-w-md',
      <>
        <h2 className="font-display text-lg font-bold text-[#fff1cb]">Teach {bk?.n}</h2>
        <p className="mt-1 text-xs text-[#cbbde4]">{bk?.d}</p>
        <div className="mt-3 space-y-2 overflow-y-auto">
          {snap.legacy.mons.map((mon, i) => {
            const md = MD[mon.k];
            return (
              <div
                key={`${mon.k}-${i}`}
                className="rpg-subpanel flex items-center justify-between rounded-lg p-2.5 text-xs"
              >
                <span className="font-bold text-[#fff1cb]">
                  {md.n} ({EL[md.e][0]})
                </span>
                <button
                  type="button"
                  disabled={Boolean(mon.bk) || snap.legacy!.g < 90}
                  onClick={() => engine.buyBook(m.bookId, i)}
                  className="rpg-btn-primary rounded px-3 py-1 text-xs font-bold"
                >
                  {mon.bk ? 'Has Book' : 'Teach 90g'}
                </button>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() => engine.openShop('Skill Books')}
            className="rpg-btn-secondary rounded-lg px-4 py-1.5 text-xs font-semibold"
          >
            Back
          </button>
        </div>
      </>
    );
  }

  // 8. Wick's Void Emporium
  if (m.type === 'voidShop' && snap.legacy) {
    return wrap(
      'max-w-lg',
      <>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#c79bff]" />
            <h2 className="font-display text-lg font-bold text-[#eedcff]">
              Wick&apos;s Void Emporium
            </h2>
          </div>
          <span className="font-mono-num text-xs font-bold text-[#ffd65a]">{snap.legacy.g}g</span>
        </div>
        <div className="mt-3 space-y-2 overflow-y-auto">
          {VG.map(([name, desc, cost, id]) => (
            <div
              key={id}
              className="rpg-subpanel flex items-center justify-between gap-3 rounded-lg p-3 text-xs"
            >
              <div>
                <div className="font-bold text-[#f3e6ff]">
                  {name}{' '}
                  <span className="font-mono-num text-[10px] text-[#c79bff]">
                    (Owned: {snap.legacy!.inv[id] || 0})
                  </span>
                </div>
                <div className="mt-0.5 text-[11px] text-[#cbbde4]">{desc}</div>
              </div>
              <button
                type="button"
                disabled={snap.legacy!.g < cost}
                onClick={() => engine.buyVoidGear(id)}
                className="rpg-btn-primary shrink-0 rounded px-3 py-1.5 text-xs font-bold"
              >
                {cost}g
              </button>
            </div>
          ))}
        </div>
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() => engine.closeUI()}
            className="rpg-btn-secondary rounded-lg px-4 py-1.5 text-xs font-semibold"
          >
            Close [Esc]
          </button>
        </div>
      </>
    );
  }

  // 9. NPC Dialogue & Quests
  if (m.type === 'npc') {
    const n = NP[m.id];
    const q = m.quest;
    return wrap(
      'max-w-lg',
      <>
        <div className="flex items-start gap-3.5">
          <img
            src={getNpcPortraitUrl(m.id)}
            alt={n?.[0] || m.id}
            className="pixel-img h-20 w-16 shrink-0 rounded-lg border border-[#d4a84f]/40 object-cover"
          />
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-lg font-bold text-[#fff1cb]">{n?.[0] || m.id}</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#e8def5] sm:text-sm">{m.text}</p>
          </div>
        </div>

        {q && (
          <div className="rpg-subpanel mt-4 rounded-xl p-3.5 text-xs">
            {q.allDone ? (
              <div className="flex items-center gap-2 text-[#80e8a4]">
                <CheckCircle2 className="h-4 w-4" />
                <span>You have completed all requests from {n?.[0]}.</span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-[#ffd84a]">{q.t}</div>
                  <div className="mt-0.5 text-[#dfd5ee]">
                    {q.d} (<span className="font-mono-num">{q.progress}/{q.need}</span>)
                  </div>
                  {q.rewardText && (
                    <div className="mt-1 text-[11px] text-[#b8e2ff]">Reward: {q.rewardText}</div>
                  )}
                </div>
                <button
                  id="quest-claim"
                  type="button"
                  disabled={q.progress < q.need}
                  onClick={() => engine.qClaim(q.id)}
                  className={`rpg-btn-primary rounded-lg px-4 py-1.5 text-xs font-bold ${
                    tutHl === 'quest-claim' && q.progress >= q.need ? 'tut-highlight' : ''
                  }`}
                >
                  Claim
                </button>
              </div>
            )}
          </div>
        )}

        <div className="mt-4 flex justify-end gap-2">
          {m.isWick && (
            <button
              type="button"
              onClick={() => engine.openVoidShop()}
              className="rpg-btn-primary rounded-lg px-4 py-2 text-xs font-bold"
            >
              Open Void Emporium
            </button>
          )}
          <button
            type="button"
            onClick={() => engine.closeUI()}
            className="rpg-btn-secondary rounded-lg px-4 py-2 text-xs font-semibold"
          >
            Farewell [Esc]
          </button>
        </div>
      </>
    );
  }

  // 10. Warden, Notice Board, Unknown, Sealed Gate
  if (m.type === 'warden') {
    return wrap(
      'max-w-md',
      <>
        <div className="flex items-start gap-3">
          <img
            src={getNpcPortraitUrl('warden')}
            alt="Spire Warden"
            className="pixel-img h-20 w-16 rounded-lg border border-[#d4a84f]/40 object-cover"
          />
          <div>
            <h2 className="font-display text-lg font-bold text-[#fff1cb]">Spire Warden</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#e8def5] sm:text-sm">{m.line}</p>
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => engine.closeUI()}
            className="rpg-btn-secondary rounded-lg px-4 py-2 text-xs font-semibold"
          >
            Stay in Town
          </button>
          <button
            type="button"
            onClick={() => {
              engine.closeUI();
              engine.xfer('tower');
            }}
            className="rpg-btn-primary rounded-lg px-5 py-2 text-xs font-bold"
          >
            Enter the Spire
          </button>
        </div>
      </>
    );
  }

  if (m.type === 'board') {
    return wrap(
      'max-w-md',
      <>
        <h2 className="font-display text-lg font-bold text-[#fff1cb]">Hearthmoor Notice Board</h2>
        <p className="mt-2 text-xs leading-relaxed text-[#e8def5] sm:text-sm">
          Townsfolk post new favors as you climb the Spire. Visit houses in Hearthmoor or press{' '}
          <strong className="text-[#ffd84a]">J</strong> to review your active quests and lore chapters.
        </p>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={() => engine.closeUI()}
            className="rpg-btn-primary rounded-lg px-4 py-2 text-xs font-bold"
          >
            Close
          </button>
        </div>
      </>
    );
  }

  if (m.type === 'unknown') {
    return wrap(
      'max-w-md',
      <>
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-[#c79bff]" />
          <h2 className="font-display text-lg font-bold text-[#eedcff]">The Masked Figure</h2>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[#e8def5] sm:text-sm">{m.text}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => engine.closeUI()}
            className="rpg-btn-secondary rounded-lg px-4 py-2 text-xs font-semibold"
          >
            Step Back
          </button>
          {m.action && (
            <button
              type="button"
              onClick={() => engine.unAct(m.action!)}
              className="rpg-btn-primary rounded-lg px-4 py-2 text-xs font-bold"
            >
              {m.btnLabel || 'Proceed'}
            </button>
          )}
        </div>
      </>
    );
  }

  if (m.type === 'sealedGate') {
    return wrap(
      'max-w-md',
      <>
        <h2 className="font-display text-lg font-bold text-[#eedcff]">The Void Gate</h2>
        <p className="mt-2 text-xs leading-relaxed text-[#e8def5] sm:text-sm">
          {m.hasKey
            ? 'The Obsidian Key trembles in your hand, yet the threshold demands mastery over Floor 30 first.'
            : 'Five empty keyholes ring a silent doorway of black glass. Seek the figure in the Dense Forest after mastering the Spire and aiding Hearthmoor.'}
        </p>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={() => engine.closeUI()}
            className="rpg-btn-primary rounded-lg px-4 py-2 text-xs font-bold"
          >
            Close
          </button>
        </div>
      </>
    );
  }

  // 11. Tower Lift
  if (m.type === 'lift') {
    return wrap(
      'max-w-xl',
      <>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-[#f0c76e]" />
            <h2 className="font-display text-lg font-bold text-[#fff1cb]">Spire Lift</h2>
          </div>
          <button
            type="button"
            onClick={() => engine.closeUI()}
            className="rpg-btn-secondary rounded-lg p-1.5"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4">
          {m.floors.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => {
                if (m.isInterior) engine.twEnter(f, f === 0 ? 220 : 60);
                else engine.spEnter(f > 30 ? 35 : 4 + f);
              }}
              className="rpg-btn-secondary rounded-lg px-3 py-2 text-xs font-bold"
            >
              {f === 0 ? 'Ground Floor' : f === 31 ? 'The Roof' : `Floor ${f}`}
            </button>
          ))}
        </div>
      </>
    );
  }

  // 12. Journal
  if (m.type === 'journal') {
    return wrap(
      'max-w-2xl',
      <>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-[#88c8ff]" />
            <h2 className="font-display text-lg font-bold text-[#fff1cb]">Expedition Journal</h2>
          </div>
          <button
            type="button"
            onClick={() => engine.closeUI()}
            className="rpg-btn-secondary rounded-lg p-1.5"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="font-mono-num mt-2 flex gap-4 text-xs text-[#cbbde4]">
          <span>Floors Cleared: {m.cleared}/30</span>
          <span>Townsfolk Met: {m.metCount}</span>
        </div>

        <div className="mt-3 space-y-4 overflow-y-auto pr-1">
          {m.unknownReq && (
            <div className="rounded-lg border border-[#b070ff]/45 bg-[#201138] p-3 text-xs text-[#e6d0ff]">
              <strong className="font-display block text-[#ffd84a]">Void Key Trial</strong>
              {m.unknownReq}
            </div>
          )}

          <div>
            <h3 className="font-display flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#e2b85b] uppercase">
              <ScrollText className="h-3.5 w-3.5" />
              <span>Active Town Quests</span>
            </h3>
            <div className="mt-2 space-y-2">
              {m.quests.length === 0 ? (
                <p className="text-xs text-[#a99bc2]">
                  No active quests right now. Speak with townsfolk in Hearthmoor.
                </p>
              ) : (
                m.quests.map((q) => (
                  <div
                    key={q.id}
                    className="rpg-subpanel flex items-center justify-between gap-2 rounded-lg p-2.5 text-xs"
                  >
                    <div>
                      <div className="font-bold text-[#fff1cb]">
                        {q.t} <span className="text-[10px] text-[#cbbde4]">({NP[q.npc]?.[0]})</span>
                      </div>
                      <div className="text-[11px] text-[#dfd5ee]">{q.d}</div>
                    </div>
                    <span className="font-mono-num font-bold text-[#ffd84a]">
                      {q.progress}/{q.need}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div>
            <h3 className="font-display text-xs font-bold tracking-wider text-[#e2b85b] uppercase">
              Chronicles of the Spire
            </h3>
            <div className="mt-2 space-y-2">
              {m.chapters.map(([lv, title, body]) => (
                <div key={lv} className="rpg-subpanel rounded-lg p-3 text-xs">
                  <div className="font-display font-bold text-[#ffd84a]">{title}</div>
                  <p className="mt-1 leading-relaxed text-[#dfd5ee]">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </>
    );
  }

  // 13. Battle Result
  if (m.type === 'battleResult') {
    return wrap(
      'max-w-md',
      <>
        <div className="text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full border border-[#d4a84f]/50 bg-[#231938]">
            <Award className={`h-6 w-6 ${m.isDefeat ? 'text-[#ff7d7d]' : 'text-[#ffd84a]'}`} />
          </div>
          <h2 className="font-display text-2xl font-bold text-[#fff1cb]">{m.title}</h2>
          {m.stars != null && !m.isDefeat && (
            <div className="mt-2 flex justify-center gap-1.5">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`h-5 w-5 ${
                    s <= m.stars! ? 'fill-[#ffd84a] text-[#ffd84a]' : 'text-[#52456e]'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        <ul className="rpg-subpanel mt-4 space-y-1.5 rounded-xl p-3.5 text-xs text-[#efe3c8]">
          {m.lines.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>

        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={() => engine.endBattleContinue(m.isBoss, m.level)}
            className="rpg-btn-primary rounded-lg px-7 py-2.5 text-xs font-bold"
          >
            Continue
          </button>
        </div>
      </>,
      false
    );
  }

  // 14. Classic Ending
  if (m.type === 'ending') {
    return wrap(
      'max-w-lg',
      <>
        <div className="text-center">
          <Crown className="mx-auto h-10 w-10 text-[#ffd84a]" />
          <h2 className="font-display mt-2 text-2xl font-bold text-[#fff1cb]">
            Expedition Complete!
          </h2>
          <p className="font-mono-num mt-1 text-xs text-[#cbbde4]">
            Time: {m.playtimeSec}s · Pets: {m.petCount}/5 · Victories: {m.wins}
          </p>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {m.team.map((t, i) => (
            <div key={i} className="rpg-subpanel flex items-center gap-2.5 rounded-lg p-2">
              <img src={getSpriteUrl(t.k)} alt={t.name} className="pixel-img h-10 w-10" />
              <div className="text-xs">
                <div className="font-bold text-[#fff1cb]">
                  {t.name} (Lv {t.lv})
                </div>
                <div className="font-mono-num text-[10px] text-[#cbbde4]">
                  HP {t.hp} · ATK {t.atk} · DEF {t.def}
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={() => engine.showTitle()}
            className="rpg-btn-primary rounded-lg px-6 py-2.5 text-xs font-bold"
          >
            Return to Title
          </button>
        </div>
      </>,
      false
    );
  }

  // 15. Skill Details in Battle
  if (m.type === 'skillDetails') {
    return wrap(
      'max-w-lg',
      <>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#fff1cb]">
            {m.unitName} — Techniques
          </h2>
          <button
            type="button"
            onClick={() => engine.closeUI()}
            className="rpg-btn-secondary rounded-lg p-1.5"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-3 space-y-2.5 overflow-y-auto pr-1">
          {m.skills.map((s, i) => (
            <div key={i} className="rpg-subpanel rounded-lg p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-bold text-[#fff1cb]">
                  {s.icon} {s.name}
                </span>
                <span className="font-mono-num text-[11px] text-[#ffd84a]">{s.cdText}</span>
              </div>
              <div className="mt-1 text-[11px] text-[#e2b85b]">
                {s.tag} · {s.rangeDesc}
              </div>
              {s.longDesc && <p className="mt-1 text-[#dfd5ee]">{s.longDesc}</p>}
              {s.flagDesc && <p className="mt-1 text-[11px] text-[#9cf5e9]">{s.flagDesc}</p>}
            </div>
          ))}
        </div>
      </>
    );
  }

  return null;
}
