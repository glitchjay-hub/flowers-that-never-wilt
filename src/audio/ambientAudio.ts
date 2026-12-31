import { MusicStyle } from '../types';

/**
 * Original procedural Web Audio synthesizer.
 * Generates gentle romantic ambient textures with zero external audio dependencies.
 */
class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private schedulerId: number | null = null;
  private isPlaying = false;
  private style: MusicStyle = 'nocturne';
  private step = 0;

  private ensureContext(): boolean {
    if (this.ctx) return true;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      // Soft algorithmic hall reverb impulse
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 2.8);
      const impulse = this.ctx.createBuffer(2, length, sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        for (let i = 0; i < length; i++) {
          const decay = Math.pow(1 - i / length, 2.4);
          data[i] = (Math.random() * 2 - 1) * decay * 0.45;
        }
      }
      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = impulse;

      const reverbGain = this.ctx.createGain();
      reverbGain.gain.value = 0.55;

      const dryGain = this.ctx.createGain();
      dryGain.gain.value = 0.65;

      const lowpass = this.ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 3200;

      this.masterGain.connect(dryGain);
      this.masterGain.connect(this.reverbNode);
      this.reverbNode.connect(reverbGain);
      dryGain.connect(lowpass);
      reverbGain.connect(lowpass);
      lowpass.connect(this.ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    volume: number,
    type: OscillatorType = 'sine',
    delay = 0,
    detune = 0
  ) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (detune) osc.detune.setValueAtTime(detune, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(volume, now + Math.min(0.18, duration * 0.15));
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(env);
    env.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.08);
  }

  public start(style: MusicStyle) {
    this.style = style;
    if (style === 'off') {
      this.stop();
      return;
    }
    if (!this.ensureContext() || !this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
    this.masterGain.gain.linearRampToValueAtTime(0.28, now + 1.2);

    if (this.isPlaying) return;
    this.isPlaying = true;
    this.step = 0;
    this.scheduleNext();
  }

  public setStyle(style: MusicStyle) {
    this.style = style;
    if (style === 'off') {
      this.stop();
    } else if (this.isPlaying) {
      this.step = 0;
    }
  }

  public stop() {
    this.isPlaying = false;
    if (this.schedulerId !== null) {
      window.clearTimeout(this.schedulerId);
      this.schedulerId = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
    }
  }

  public playChime(pitchOffset = 0) {
    if (!this.isPlaying || !this.ctx || this.ctx.state !== 'running') return;
    const notes = [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.51];
    const base = notes[Math.abs(Math.floor(pitchOffset)) % notes.length];
    this.playTone(base, 1.4, 0.14, 'sine', 0);
    this.playTone(base * 2, 0.9, 0.04, 'triangle', 0.04);
  }

  public playBloomChord() {
    if (!this.isPlaying || !this.ctx || this.ctx.state !== 'running') return;
    const chord = [261.63, 329.63, 392.0, 493.88, 587.33, 783.99];
    chord.forEach((f, idx) => {
      this.playTone(f, 2.8, 0.08, 'sine', idx * 0.075, idx % 2 === 0 ? -3 : 3);
    });
  }

  public get active(): boolean {
    return this.isPlaying;
  }

  private scheduleNext() {
    if (!this.isPlaying) return;

    // Gentle romantic chord progressions (frequencies in Hz)
    const progressions: Record<Exclude<MusicStyle, 'off'>, { interval: number; chords: number[][] }> = {
      nocturne: {
        interval: 4200,
        chords: [
          [174.61, 220.0, 261.63, 329.63, 392.0], // Fmaj9
          [164.81, 196.0, 246.94, 293.66, 392.0], // Em7
          [146.83, 174.61, 220.0, 261.63, 329.63], // Dm9
          [130.81, 196.0, 246.94, 293.66, 329.63], // Cmaj9
        ],
      },
      ethereal: {
        interval: 5000,
        chords: [
          [130.81, 196.0, 246.94, 329.63],
          [110.0, 164.81, 220.0, 293.66],
          [146.83, 220.0, 261.63, 349.23],
          [123.47, 196.0, 246.94, 329.63],
        ],
      },
      musicbox: {
        interval: 3400,
        chords: [
          [523.25, 659.25, 783.99, 987.77],
          [493.88, 587.33, 739.99, 987.77],
          [440.0, 523.25, 659.25, 783.99],
          [392.0, 493.88, 587.33, 783.99],
        ],
      },
    };

    const current = this.style === 'off' ? progressions.nocturne : progressions[this.style];
    const chord = current.chords[this.step % current.chords.length];
    this.step++;

    if (this.style === 'ethereal') {
      chord.forEach((f, idx) => {
        this.playTone(f, 5.4, 0.085, 'sine', idx * 0.25, -4);
        this.playTone(f * 2, 4.6, 0.025, 'sine', idx * 0.25, 5);
      });
    } else if (this.style === 'musicbox') {
      chord.forEach((f, idx) => {
        this.playTone(f, 2.2, 0.09, 'sine', idx * 0.42);
        this.playTone(f * 2, 1.1, 0.025, 'triangle', idx * 0.42);
      });
      this.playTone(chord[0] * 0.5, 3.2, 0.05, 'sine', 0);
    } else {
      // Nocturne arpeggio + warm pad
      this.playTone(chord[0], 4.5, 0.09, 'sine', 0, -2);
      this.playTone(chord[1], 4.2, 0.05, 'sine', 0.1, 2);
      chord.slice(1).forEach((f, idx) => {
        this.playTone(f, 2.8, 0.075, 'sine', 0.35 + idx * 0.58);
        this.playTone(f * 2, 1.6, 0.02, 'triangle', 0.35 + idx * 0.58);
      });
      // Delicate top sparkle note
      this.playTone(chord[chord.length - 1] * 2, 2.4, 0.04, 'sine', 2.4);
    }

    this.schedulerId = window.setTimeout(() => this.scheduleNext(), current.interval);
  }

  public dispose() {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

export const ambientAudio = new AmbientAudioEngine();
