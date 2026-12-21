import { SoundChannelId } from '../types/calmamind';

interface ChannelNodes {
  gain: GainNode;
  stop: () => void;
}

/**
 * Pure Web Audio API ambient sound synthesizer & breath-cue generator.
 * Requires zero external MP3 assets so playback never breaks offline or in iframes.
 */
class CalmaAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private channels = new Map<SoundChannelId, ChannelNodes>();
  private fadeTimer: number | null = null;
  private masterVolume = 0.7;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.masterVolume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext, type: 'pink' | 'brown' | 'white'): AudioBuffer {
    const length = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const output = buffer.getChannelData(0);

    if (type === 'white') {
      for (let i = 0; i < length; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      return buffer;
    }

    if (type === 'pink') {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.055;
        b6 = white * 0.115926;
      }
      return buffer;
    }

    // Brown noise
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = output[i];
      output[i] *= 2.4;
    }
    return buffer;
  }

  private buildChannel(ctx: AudioContext, id: SoundChannelId): ChannelNodes | null {
    if (!this.masterGain) return null;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(this.masterGain);

    const stopCallbacks: Array<() => void> = [];

    if (id === 'rain') {
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 'pink');
      src.loop = true;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 320;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2600;

      src.connect(hp);
      hp.connect(lp);
      lp.connect(gain);
      src.start();
      stopCallbacks.push(() => {
        try { src.stop(); } catch { /* noop */ }
        src.disconnect();
      });
    } else if (id === 'ocean') {
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 'brown');
      src.loop = true;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 520;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.11; // ~9s tidal swell
      const lfoDepth = ctx.createGain();
      lfoDepth.gain.value = 310;
      lfo.connect(lfoDepth);
      lfoDepth.connect(lp.frequency);

      const tideAmp = ctx.createGain();
      tideAmp.gain.value = 0.65;
      const ampLfoDepth = ctx.createGain();
      ampLfoDepth.gain.value = 0.32;
      lfo.connect(ampLfoDepth);
      ampLfoDepth.connect(tideAmp.gain);

      src.connect(lp);
      lp.connect(tideAmp);
      tideAmp.connect(gain);

      src.start();
      lfo.start();
      stopCallbacks.push(() => {
        try { src.stop(); lfo.stop(); } catch { /* noop */ }
        src.disconnect();
        lfo.disconnect();
      });
    } else if (id === 'wind') {
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 'pink');
      src.loop = true;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 460;
      bp.Q.value = 2.1;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.08;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 210;
      lfo.connect(lfoGain);
      lfoGain.connect(bp.frequency);

      const boost = ctx.createGain();
      boost.gain.value = 1.65;

      src.connect(bp);
      bp.connect(boost);
      boost.connect(gain);

      src.start();
      lfo.start();
      stopCallbacks.push(() => {
        try { src.stop(); lfo.stop(); } catch { /* noop */ }
        src.disconnect();
        lfo.disconnect();
      });
    } else if (id === 'brown') {
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 'brown');
      src.loop = true;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 340;

      src.connect(lp);
      lp.connect(gain);
      src.start();
      stopCallbacks.push(() => {
        try { src.stop(); } catch { /* noop */ }
        src.disconnect();
      });
    } else if (id === 'bowl') {
      const freqs = [174, 348.8, 523.5];
      const amps = [0.22, 0.09, 0.045];
      const oscs: OscillatorNode[] = [];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = f;
        const g = ctx.createGain();
        g.gain.value = amps[idx];

        const shimmer = ctx.createOscillator();
        shimmer.frequency.value = 0.14 + idx * 0.06;
        const sGain = ctx.createGain();
        sGain.gain.value = amps[idx] * 0.35;
        shimmer.connect(sGain);
        sGain.connect(g.gain);

        osc.connect(g);
        g.connect(gain);
        osc.start();
        shimmer.start();
        oscs.push(osc, shimmer);
      });
      stopCallbacks.push(() => {
        oscs.forEach((o) => {
          try { o.stop(); } catch { /* noop */ }
          o.disconnect();
        });
      });
    } else if (id === 'alpha' || id === 'theta') {
      const baseFreq = id === 'alpha' ? 210 : 176;
      const beatHz = id === 'alpha' ? 10 : 4;
      const left = ctx.createOscillator();
      const right = ctx.createOscillator();
      left.type = 'sine';
      right.type = 'sine';
      left.frequency.value = baseFreq;
      right.frequency.value = baseFreq + beatHz;

      const panL = ctx.createStereoPanner();
      const panR = ctx.createStereoPanner();
      panL.pan.value = -0.8;
      panR.pan.value = 0.8;

      const trim = ctx.createGain();
      trim.gain.value = 0.14;

      left.connect(panL);
      right.connect(panR);
      panL.connect(trim);
      panR.connect(trim);
      trim.connect(gain);

      left.start();
      right.start();
      stopCallbacks.push(() => {
        try { left.stop(); right.stop(); } catch { /* noop */ }
        left.disconnect();
        right.disconnect();
      });
    }

    return {
      gain,
      stop: () => {
        stopCallbacks.forEach((fn) => fn());
        gain.disconnect();
      },
    };
  }

  public syncMix(volumes: Record<SoundChannelId, number>, playing: boolean): void {
    if (!playing) {
      this.stopAll();
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;

    (Object.keys(volumes) as SoundChannelId[]).forEach((id) => {
      const vol = Math.max(0, Math.min(1, volumes[id] ?? 0));
      const existing = this.channels.get(id);

      if (vol <= 0.005) {
        if (existing) {
          existing.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
          setTimeout(() => {
            if ((this.channels.get(id)?.gain.gain.value ?? 1) < 0.005) {
              existing.stop();
              this.channels.delete(id);
            }
          }, 420);
        }
        return;
      }

      let node = existing;
      if (!node) {
        const created = this.buildChannel(ctx, id);
        if (!created) return;
        this.channels.set(id, created);
        node = created;
      }
      node.gain.gain.setTargetAtTime(vol * 0.85, ctx.currentTime, 0.15);
    });
  }

  public setMasterVolume(vol: number): void {
    this.masterVolume = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.masterGain && !this.muted) {
      this.masterGain.gain.setTargetAtTime(this.masterVolume, this.ctx.currentTime, 0.08);
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.masterVolume, this.ctx.currentTime, 0.08);
    }
  }

  public scheduleFadeOut(minutes: number, onComplete: () => void): void {
    if (this.fadeTimer) {
      window.clearTimeout(this.fadeTimer);
      this.fadeTimer = null;
    }
    if (minutes <= 0) return;

    const ms = minutes * 60 * 1000;
    this.fadeTimer = window.setTimeout(() => {
      if (this.ctx && this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 1.5);
      }
      window.setTimeout(() => {
        this.stopAll();
        if (this.ctx && this.masterGain && !this.muted) {
          this.masterGain.gain.setValueAtTime(this.masterVolume, this.ctx.currentTime);
        }
        onComplete();
      }, 2500);
    }, Math.max(1000, ms - 2500));
  }

  public clearFadeOut(): void {
    if (this.fadeTimer) {
      window.clearTimeout(this.fadeTimer);
      this.fadeTimer = null;
    }
  }

  public stopAll(): void {
    this.clearFadeOut();
    if (!this.ctx) {
      this.channels.forEach((ch) => ch.stop());
      this.channels.clear();
      return;
    }
    const now = this.ctx.currentTime;
    this.channels.forEach((ch) => {
      ch.gain.gain.setTargetAtTime(0, now, 0.09);
      const ref = ch;
      setTimeout(() => ref.stop(), 320);
    });
    this.channels.clear();
  }

  public playBreathChime(kind: 'inhale' | 'holdIn' | 'exhale' | 'holdOut' | 'complete'): void {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;

    const freqMap: Record<typeof kind, number[]> = {
      inhale: [293.66], // D4
      holdIn: [369.99], // F#4
      exhale: [220], // A3
      holdOut: [246.94], // B3
      complete: [293.66, 369.99, 440], // soft D major triad
    };

    const freqs = freqMap[kind];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;

      const start = ctx.currentTime + idx * 0.14;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.08 * this.masterVolume, start + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + (kind === 'complete' ? 1.5 : 0.75));

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + (kind === 'complete' ? 1.6 : 0.85));
    });
  }
}

export const audioEngine = new CalmaAudioEngine();

export function speakGuidance(text: string): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.88;
    utterance.pitch = 0.96;
    utterance.volume = 0.8;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Gracefully ignore speech synthesis errors in restricted environments
  }
}

export function stopGuidance(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // noop
  }
}
