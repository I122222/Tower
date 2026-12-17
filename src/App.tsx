import { useEffect, useRef, useState } from 'react';
import { BattleBar } from './components/BattleBar';
import { DoorPreviewModal } from './components/DoorPreviewModal';
import { GameHud } from './components/GameHud';
import { GameModals } from './components/GameModals';
import { PetCollectionModal } from './components/PetCollectionModal';
import { TitleScreen } from './components/TitleScreen';
import { audio } from './game/audio';
import { GameEngine, type GameSnapshot } from './game/engine';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new GameEngine();
  }
  const engine = engineRef.current;

  const [snap, setSnap] = useState<GameSnapshot>(() => engine.snapshot());

  useEffect(() => {
    const unsub = engine.subscribe(setSnap);
    if (canvasRef.current) {
      engine.mount(canvasRef.current);
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      engine.handleKeyDown(e.code, e.repeat);
    };
    const onKeyUp = (e: KeyboardEvent) => engine.handleKeyUp(e.code);
    const onBlur = () => engine.clearKeys();
    const onPointerDown = () => audio.unlock();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    return () => {
      unsub();
      engine.unmount();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [engine]);

  return (
    <div className="relative flex h-dvh w-screen flex-col overflow-hidden bg-[#0b0814] select-none">
      {/* Main Interactive Game Stage */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center p-1 sm:p-2">
        <div className="relative flex h-full w-full max-w-[1600px] items-center justify-center">
          <div className="relative aspect-[2/1] max-h-full w-full max-w-full overflow-hidden rounded-xl border border-[#d4a84f]/35 bg-[#080510] shadow-[0_20px_70px_rgba(0,0,0,0.85)]">
            <canvas
              ref={canvasRef}
              width={960}
              height={480}
              onPointerDown={(e) => engine.handleCanvasPointerDown(e)}
              onPointerMove={(e) => engine.handleCanvasPointerMove(e)}
              onPointerUp={(e) => engine.handleCanvasPointerUp(e)}
              onPointerCancel={(e) => engine.handleCanvasPointerUp(e)}
              className="block h-full w-full cursor-pointer object-contain"
            />

            <TitleScreen engine={engine} snap={snap} />
            <GameHud engine={engine} snap={snap} />
          </div>
        </div>
      </div>

      {/* Docked Battle Bar (cleanly below stage so playfield & sprites remain 100% clear) */}
      <BattleBar engine={engine} snap={snap} />

      {/* RPG Modals */}
      <DoorPreviewModal engine={engine} snap={snap} />
      <PetCollectionModal engine={engine} snap={snap} />
      <GameModals engine={engine} snap={snap} />
    </div>
  );
}
