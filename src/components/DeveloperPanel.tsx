import { useMemo } from 'react';
import { X } from 'lucide-react';
import { LIVE_CODE_LINES } from '../data/codeSnippets';
import { FORMATION_DURATION, TelemetryData } from '../types';

interface DeveloperPanelProps {
  telemetry: TelemetryData;
  onClose: () => void;
}

function renderHighlightedLine(line: string) {
  if (!line.trim()) return <span>&nbsp;</span>;
  if (line.trimStart().startsWith('//')) {
    return <span className="text-emerald-300/90 italic">{line}</span>;
  }

  // Lightweight regex syntax highlighter (keywords, GLSL types, strings, numbers)
  const tokenRegex =
    /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:const|let|function|return|export|float|vec2|vec3|vec4|if|else|for|Math)\b|\b\d+(?:\.\d+)?\b|[(){}\[\],;:+*/=<>.-]+)/g;

  const parts = line.split(tokenRegex);
  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith('"') || part.startsWith("'")) {
      return (
        <span key={idx} className="text-pink-300">
          {part}
        </span>
      );
    }
    if (/^(const|let|function|return|export|if|else|for)$/.test(part)) {
      return (
        <span key={idx} className="text-violet-300 font-medium">
          {part}
        </span>
      );
    }
    if (/^(float|vec2|vec3|vec4|Math)$/.test(part)) {
      return (
        <span key={idx} className="text-sky-300">
          {part}
        </span>
      );
    }
    if (/^\d+(?:\.\d+)?$/.test(part)) {
      return (
        <span key={idx} className="text-amber-200/90">
          {part}
        </span>
      );
    }
    if (/^[(){}\[\],;:+*/=<>.-]+$/.test(part)) {
      return (
        <span key={idx} className="text-white/70">
          {part}
        </span>
      );
    }
    return (
      <span key={idx} className="text-white">
        {part}
      </span>
    );
  });
}

export function DeveloperPanel({ telemetry, onClose }: DeveloperPanelProps) {
  const doubledLines = useMemo(() => [...LIVE_CODE_LINES, ...LIVE_CODE_LINES], []);
  const pct = Math.min(100, Math.round(telemetry.progress * 100));

  return (
    <aside
      className="fixed bottom-4 left-4 right-4 z-30 flex max-h-[38vh] flex-col overflow-hidden rounded-2xl border border-pink-200/30 bg-black/90 font-mono text-[11px] shadow-2xl backdrop-blur-xl md:bottom-auto md:left-auto md:right-5 md:top-16 md:max-h-[calc(100vh-8rem)] md:w-[390px]"
      aria-label="Developer Mode"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/15 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-pink-400 shadow-[0_0_8px_#f472b6]" />
          <span className="text-[10px] font-medium tracking-[0.2em] text-white uppercase">
            Live Shader & Geometry
          </span>
        </div>
        <button
          onClick={onClose}
          className="rounded-md p-1 text-white/75 transition hover:bg-white/15 hover:text-white"
          aria-label="Close Developer Mode"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Telemetry Metrics */}
      <div className="grid grid-cols-3 gap-2 border-b border-white/15 bg-white/[0.03] px-4 py-2.5">
        <div>
          <div className="text-[9px] tracking-widest text-white/60 uppercase">Particles</div>
          <div className="mt-0.5 text-xs font-medium text-pink-200 tabular-nums">
            {telemetry.particleCount.toLocaleString()}
          </div>
        </div>
        <div>
          <div className="text-[9px] tracking-widest text-white/60 uppercase">FPS</div>
          <div
            className={`mt-0.5 text-xs font-medium tabular-nums ${
              telemetry.fps >= 50 ? 'text-emerald-300' : telemetry.fps >= 35 ? 'text-amber-300' : 'text-rose-400'
            }`}
          >
            {telemetry.fps}
          </div>
        </div>
        <div>
          <div className="text-[9px] tracking-widest text-white/60 uppercase">Mode</div>
          <div className="mt-0.5 text-xs font-medium text-sky-200 uppercase">
            {telemetry.renderMode}
          </div>
        </div>
      </div>

      {/* Timeline Progress */}
      <div className="border-b border-white/15 px-4 py-2">
        <div className="flex items-center justify-between text-[10px] text-white/80">
          <span className="truncate pr-2">{telemetry.phase}</span>
          <span className="tabular-nums text-white">
            {telemetry.elapsedSeconds.toFixed(1)}s / {FORMATION_DURATION.toFixed(1)}s ({pct}%)
          </span>
        </div>
        <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-300 via-pink-400 to-rose-300 transition-all duration-150"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Scrolling Live Code Stream */}
      <div className="dev-scroll relative flex-1 overflow-y-auto overflow-x-hidden px-2 py-2 select-text">
        <div className="animate-code-drift">
          {doubledLines.map((line, idx) => {
            const lineNum = (idx % LIVE_CODE_LINES.length) + 1;
            return (
              <div key={idx} className="flex leading-[1.6] hover:bg-white/[0.04]">
                <span className="w-8 shrink-0 select-none pr-3 text-right text-[10px] text-white/45 tabular-nums">
                  {lineNum}
                </span>
                <code className="whitespace-pre text-[10.5px]">{renderHighlightedLine(line)}</code>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
