import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Code2,
  Maximize2,
  Minimize2,
  RotateCcw,
  Sparkles,
  Type,
  Volume2,
  VolumeX,
  Heart,
} from 'lucide-react';
import { BouquetEngine } from './three/BouquetEngine';
import { FallbackCanvas } from './components/FallbackCanvas';
import { DeveloperPanel } from './components/DeveloperPanel';
import { CustomizeModal } from './components/CustomizeModal';
import { ambientAudio } from './audio/ambientAudio';
import { loadGiftFromUrl } from './utils/giftUrl';
import { GiftConfig, RenderMode, TelemetryData } from './types';

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export default function App() {
  const initialGiftRef = useRef<{ config: GiftConfig; isSharedGift: boolean } | null>(null);
  if (!initialGiftRef.current) {
    initialGiftRef.current = loadGiftFromUrl();
  }

  const [config, setConfig] = useState<GiftConfig>(initialGiftRef.current.config);
  const [webglSupported] = useState<boolean>(() => detectWebGL());
  const [renderMode, setRenderMode] = useState<RenderMode>('ascii');
  const [showMessage, setShowMessage] = useState(false);
  const [devMode, setDevMode] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [audioOn, setAudioOn] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const [telemetry, setTelemetry] = useState<TelemetryData>({
    fps: 60,
    particleCount: 0,
    progress: 0,
    elapsedSeconds: 0,
    phase: '01 · Awakening particles',
    renderMode: 'ascii',
    cameraDistance: 7.5,
    isPlaying: true,
  });

  const mountRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<BouquetEngine | null>(null);
  const messageShownRef = useRef(false);

  const handleFormationComplete = useCallback(() => {
    setShowMessage(true);
    setShowHint(true);
    window.setTimeout(() => setShowHint(false), 6500);
  }, []);

  // Mount Three.js engine once (zero React re-renders per frame)
  useEffect(() => {
    if (!webglSupported || !mountRef.current) return;

    const engine = new BouquetEngine(
      mountRef.current,
      initialGiftRef.current!.config.palette,
      initialGiftRef.current!.config.bouquetType,
      {
        onTelemetry: (data) => {
          setTelemetry(data);
          // Reveal closing romantic message gracefully right around 13.0s
          if (data.elapsedSeconds >= 12.9 && !messageShownRef.current) {
            messageShownRef.current = true;
            setShowMessage(true);
          }
        },
        onFormationComplete: handleFormationComplete,
        onFlowerTap: (flower) => {
          ambientAudio.playChime(flower.id);
        },
        onDoubleBloom: () => {
          ambientAudio.playBloomChord();
        },
      }
    );

    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [webglSupported, handleFormationComplete]);

  // Sync bouquet geometry when user changes palette or arrangement type
  useEffect(() => {
    engineRef.current?.updateConfig(config.palette, config.bouquetType, false);
  }, [config.palette, config.bouquetType]);

  // Sync audio style
  useEffect(() => {
    if (audioOn) {
      if (config.music === 'off') {
        ambientAudio.stop();
        setAudioOn(false);
      } else {
        ambientAudio.setStyle(config.music);
      }
    }
  }, [config.music, audioOn]);

  // Fullscreen state listener
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Clean up audio on unmount
  useEffect(() => {
    return () => ambientAudio.dispose();
  }, []);

  const handleReplay = useCallback(() => {
    messageShownRef.current = false;
    setShowMessage(false);
    setShowHint(false);
    engineRef.current?.playFormation();
  }, []);

  const handleToggleMode = useCallback(() => {
    setRenderMode((prev) => {
      const next: RenderMode = prev === 'ascii' ? 'particles' : 'ascii';
      engineRef.current?.setRenderMode(next);
      return next;
    });
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if fullscreen denied by browser iframe
    }
  }, []);

  const handleToggleAudio = useCallback(() => {
    if (audioOn) {
      ambientAudio.stop();
      setAudioOn(false);
    } else {
      const nextStyle = config.music === 'off' ? 'nocturne' : config.music;
      if (config.music === 'off') {
        setConfig((c) => ({ ...c, music: 'nocturne' }));
      }
      ambientAudio.start(nextStyle);
      setAudioOn(true);
    }
  }, [audioOn, config.music]);

  const handleBloom = useCallback(() => {
    engineRef.current?.triggerBloomPulse();
  }, []);

  const displayMessage = config.message.trim() || 'Flowers for you, that will never wilt.';

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-black text-white">
      {/* Full-screen 3D Canvas */}
      {webglSupported ? (
        <div
          ref={mountRef}
          className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing"
        />
      ) : (
        <FallbackCanvas
          paletteId={config.palette}
          onComplete={() => setShowMessage(true)}
        />
      )}

      {/* Subtle atmospheric vignette for pure cinematic focus */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, transparent 48%, rgba(0,0,0,0.45) 100%)',
        }}
      />

      {/* Top minimal utility controls */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-between p-4 sm:p-5">
        {/* High-contrast corner mark */}
        <div className="glass-pill pointer-events-none select-none rounded-full px-3 py-1.5">
          <div className="font-mono text-[10px] font-medium tracking-[0.26em] text-pink-100 uppercase">
            {renderMode === 'ascii' ? 'ASCII · Bouquet' : 'Particle · Bouquet'}
          </div>
          {devMode && (
            <div className="mt-0.5 font-mono text-[9.5px] text-white/75 tabular-nums">
              {telemetry.particleCount.toLocaleString()} pts · {telemetry.fps} fps
            </div>
          )}
        </div>

        {/* Minimal Icon Controls */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={handleToggleAudio}
            className={`glass-pill flex h-8 w-8 items-center justify-center rounded-full ${
              audioOn ? 'text-pink-200 border-pink-200/45' : 'text-white/85 hover:text-white'
            }`}
            title={audioOn ? 'Mute ambient music' : 'Play ambient music'}
            aria-label={audioOn ? 'Mute ambient music' : 'Play ambient music'}
          >
            {audioOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>

          <button
            onClick={handleToggleMode}
            className="glass-pill flex h-8 items-center gap-1.5 rounded-full px-3 font-mono text-[10px] font-medium tracking-wider text-white uppercase"
            title="Switch between ASCII and Particle rendering"
          >
            {renderMode === 'ascii' ? (
              <>
                <Type className="h-3 w-3 text-pink-200" />
                <span className="hidden sm:inline">ASCII</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3 w-3 text-sky-200" />
                <span className="hidden sm:inline">Glow</span>
              </>
            )}
          </button>

          <button
            onClick={handleReplay}
            className="glass-pill flex h-8 w-8 items-center justify-center rounded-full text-white/85 hover:text-white"
            title="Replay formation animation"
            aria-label="Replay formation animation"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            onClick={() => setDevMode((v) => !v)}
            className={`glass-pill flex h-8 w-8 items-center justify-center rounded-full ${
              devMode ? 'text-pink-200 border-pink-200/50 bg-pink-200/15' : 'text-white/85 hover:text-white'
            }`}
            title="Toggle Developer Mode"
            aria-label="Toggle Developer Mode"
          >
            <Code2 className="h-3.5 w-3.5" />
          </button>

          <button
            onClick={handleToggleFullscreen}
            className="glass-pill hidden h-8 w-8 items-center justify-center rounded-full text-white/85 hover:text-white sm:flex"
            title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </header>

      {/* Bottom dark gradient scrim for crisp message legibility over bright petals */}
      {showMessage && (
        <div
          className="pointer-events-none fixed inset-x-0 bottom-0 z-[5] h-56"
          style={{
            background:
              'linear-gradient(to top, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.55) 55%, rgba(0,0,0,0) 100%)',
          }}
        />
      )}

      {/* Romantic Closing Message Fade-In */}
      {showMessage && (
        <section
          className={`pointer-events-none fixed inset-x-0 bottom-16 z-10 flex flex-col items-center px-5 text-center transition-all duration-700 sm:bottom-20 ${
            devMode ? 'md:pr-[410px]' : ''
          }`}
        >
          <div className="animate-message-reveal max-w-xl rounded-2xl border border-pink-200/25 bg-black/65 px-6 py-3.5 shadow-[0_12px_40px_rgba(0,0,0,0.85)] backdrop-blur-md">
            {config.recipient.trim() && (
              <p className="mb-1.5 font-mono text-[11px] font-medium tracking-[0.28em] text-pink-200 uppercase">
                For {config.recipient.trim()}
              </p>
            )}
            <h1 className="font-serif text-[25px] font-normal italic leading-snug tracking-wide text-white [text-shadow:0_2px_16px_rgba(0,0,0,0.95),0_0_22px_rgba(255,140,190,0.5)] sm:text-[33px]">
              “{displayMessage}”
            </h1>
            {config.sender.trim() && (
              <p className="mt-2 font-serif text-base font-normal tracking-wider text-pink-100 [text-shadow:0_1px_10px_rgba(0,0,0,0.9)]">
                — {config.sender.trim()}
              </p>
            )}
          </div>
        </section>
      )}

      {/* Subtle interaction hint after opening animation */}
      {showHint && !customizeOpen && (
        <div
          className={`pointer-events-none fixed inset-x-0 bottom-4 z-10 flex justify-center transition-opacity duration-1000 ${
            devMode ? 'hidden md:flex md:pr-[410px]' : ''
          }`}
        >
          <p className="rounded-full border border-white/15 bg-black/75 px-3.5 py-1 font-mono text-[9.5px] tracking-[0.18em] text-white/85 uppercase backdrop-blur-sm">
            Drag to rotate · Scroll to zoom · Tap flower · Double-tap to bloom
          </p>
        </div>
      )}

      {/* Bottom Right Minimal CTA: Make it yours + quick Bloom trigger */}
      <footer className="pointer-events-none fixed bottom-4 right-4 z-20 flex items-center gap-2 sm:bottom-5 sm:right-5">
        {showMessage && !devMode && (
          <button
            onClick={handleBloom}
            className="glass-pill pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full text-pink-200 hover:text-white"
            title="Bloom pulse"
            aria-label="Trigger bloom pulse"
          >
            <Sparkles className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          onClick={() => setCustomizeOpen(true)}
          className="glass-pill pointer-events-auto flex h-9 items-center gap-2 rounded-full px-4 text-xs font-medium tracking-wider text-white hover:text-pink-100"
        >
          <Heart className="h-3.5 w-3.5 text-pink-300" />
          <span>Make it yours</span>
        </button>
      </footer>

      {/* Developer Mode Panel (disabled by default) */}
      {devMode && (
        <DeveloperPanel telemetry={telemetry} onClose={() => setDevMode(false)} />
      )}

      {/* Personalization Modal */}
      {customizeOpen && (
        <CustomizeModal
          config={config}
          onChange={setConfig}
          onPreview={handleReplay}
          onClose={() => setCustomizeOpen(false)}
        />
      )}
    </main>
  );
}
