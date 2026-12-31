import { useMemo, useState } from 'react';
import { Check, Copy, Link2, Sparkles, X } from 'lucide-react';
import { GiftConfig, MusicStyle, PaletteId } from '../types';
import { BOUQUET_TYPES, PALETTES, buildShareUrl } from '../utils/giftUrl';

interface CustomizeModalProps {
  config: GiftConfig;
  onChange: (next: GiftConfig) => void;
  onPreview: () => void;
  onClose: () => void;
}

const MUSIC_OPTIONS: { id: MusicStyle; label: string }[] = [
  { id: 'nocturne', label: 'Nocturne' },
  { id: 'ethereal', label: 'Ethereal' },
  { id: 'musicbox', label: 'Music Box' },
  { id: 'off', label: 'Silent' },
];

export function CustomizeModal({ config, onChange, onPreview, onClose }: CustomizeModalProps) {
  const [copied, setCopied] = useState(false);

  const shareUrl = useMemo(() => buildShareUrl(config), [config]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback select
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#0a0a0d]/95 shadow-[0_0_80px_rgba(255,105,165,0.12)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div>
            <h2 className="font-serif text-2xl font-light tracking-wide text-white">
              Make it yours
            </h2>
            <p className="mt-0.5 text-xs text-white/45">
              Personalize this bouquet and share a link that never wilts.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-white/50 transition hover:bg-white/10 hover:text-white"
            aria-label="Close customization modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <div className="dev-scroll flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Recipient & Sender */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-[10px] tracking-[0.18em] text-white/50 uppercase">
                For (Recipient)
              </span>
              <input
                type="text"
                maxLength={60}
                value={config.recipient}
                onChange={(e) => onChange({ ...config, recipient: e.target.value })}
                placeholder="e.g. Elena"
                className="w-full rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-white/25 outline-none transition focus:border-pink-300/50 focus:bg-white/[0.06]"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[10px] tracking-[0.18em] text-white/50 uppercase">
                From (Sender)
              </span>
              <input
                type="text"
                maxLength={60}
                value={config.sender}
                onChange={(e) => onChange({ ...config, sender: e.target.value })}
                placeholder="e.g. Julian"
                className="w-full rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-white/25 outline-none transition focus:border-pink-300/50 focus:bg-white/[0.06]"
              />
            </label>
          </div>

          {/* Personal Message */}
          <label className="block">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[10px] tracking-[0.18em] text-white/50 uppercase">
                Personal Message
              </span>
              <span className="font-mono text-[10px] text-white/30">
                {config.message.length}/220
              </span>
            </div>
            <textarea
              rows={2}
              maxLength={220}
              value={config.message}
              onChange={(e) => onChange({ ...config, message: e.target.value })}
              placeholder="Flowers for you, that will never wilt."
              className="w-full resize-none rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-white/25 outline-none transition focus:border-pink-300/50 focus:bg-white/[0.06]"
            />
          </label>

          {/* Flower Colours */}
          <div>
            <span className="mb-2 block text-[10px] tracking-[0.18em] text-white/50 uppercase">
              Flower Palette
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {(Object.keys(PALETTES) as PaletteId[]).map((pid) => {
                const pal = PALETTES[pid];
                const active = config.palette === pid;
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => onChange({ ...config, palette: pid })}
                    className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs transition ${
                      active
                        ? 'border-pink-300/60 bg-pink-300/10 text-white'
                        : 'border-white/10 bg-white/[0.03] text-white/65 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    <span className="flex -space-x-1 shrink-0">
                      {pal.swatch.map((hex, i) => (
                        <span
                          key={i}
                          className="h-3.5 w-3.5 rounded-full border border-black/40"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </span>
                    <span className="truncate">{pal.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bouquet Type */}
          <div>
            <span className="mb-2 block text-[10px] tracking-[0.18em] text-white/50 uppercase">
              Bouquet Arrangement
            </span>
            <div className="grid grid-cols-2 gap-2">
              {BOUQUET_TYPES.map((bt) => {
                const active = config.bouquetType === bt.id;
                return (
                  <button
                    key={bt.id}
                    type="button"
                    onClick={() => onChange({ ...config, bouquetType: bt.id })}
                    className={`rounded-xl border px-3.5 py-2.5 text-left transition ${
                      active
                        ? 'border-pink-300/60 bg-pink-300/10'
                        : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                    }`}
                  >
                    <div className={`text-xs font-medium ${active ? 'text-white' : 'text-white/80'}`}>
                      {bt.label}
                    </div>
                    <div className="mt-0.5 text-[10.5px] text-white/40">{bt.description}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Music */}
          <div>
            <span className="mb-2 block text-[10px] tracking-[0.18em] text-white/50 uppercase">
              Ambient Music
            </span>
            <div className="grid grid-cols-4 gap-2">
              {MUSIC_OPTIONS.map((opt) => {
                const active = config.music === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChange({ ...config, music: opt.id })}
                    className={`rounded-xl border px-2 py-2 text-center text-xs transition ${
                      active
                        ? 'border-pink-300/60 bg-pink-300/10 text-white'
                        : 'border-white/10 bg-white/[0.03] text-white/60 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Share Link Output */}
          <div className="rounded-2xl border border-white/10 bg-black/60 p-3.5">
            <div className="mb-2 flex items-center gap-1.5 text-[10px] tracking-[0.18em] text-white/50 uppercase">
              <Link2 className="h-3 w-3" />
              Shareable Gift Link
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="min-w-0 flex-1 truncate rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 font-mono text-[11px] text-white/70 outline-none"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="flex shrink-0 items-center gap-1.5 rounded-lg bg-pink-200 px-3.5 py-2 text-xs font-medium text-black transition hover:bg-pink-100 active:scale-95"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-white/10 bg-black/40 px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="text-xs text-white/55 transition hover:text-white"
          >
            Done
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onPreview();
            }}
            className="flex items-center gap-1.5 rounded-full border border-pink-200/40 bg-pink-200/15 px-4 py-2 text-xs font-medium text-pink-100 transition hover:bg-pink-200/25 active:scale-95"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Preview Gift Animation
          </button>
        </div>
      </div>
    </div>
  );
}
