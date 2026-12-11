import type { Era } from "./data";

export interface AudioBus {
  resume: () => void;
  engine: (level: number, era: Era) => void;
  shot: (kind: string) => void;
  hit: () => void;
  boom: (big: boolean) => void;
  silence: () => void;
  setMuted: (muted: boolean) => void;
}

export function createAudio(): AudioBus {
  let ctx: AudioContext | null = null;
  let osc: OscillatorNode | null = null;
  let engineGain: GainNode | null = null;
  let muted = false;
  let dead = false;
  let lastShot = 0;

  function ensure() {
    if (dead || ctx) return;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) {
      dead = true;
      return;
    }
    ctx = new Ctx();
    osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.value = 62;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 220;
    engineGain = ctx.createGain();
    engineGain.gain.value = 0;
    osc.connect(filter);
    filter.connect(engineGain);
    engineGain.connect(ctx.destination);
    osc.start();
  }

  function guard(run: () => void) {
    if (dead || muted) return;
    try {
      run();
    } catch {
      dead = true;
      ctx = null;
    }
  }

  function burst(freq: number, dur: number, type: OscillatorType, gain: number, slide = 0) {
    if (!ctx || muted) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ctx.currentTime + dur);
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    o.connect(g);
    g.connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + dur + 0.02);
  }

  function noise(dur: number, gain: number, cutoff: number) {
    if (!ctx || muted) return;
    const n = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, n, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = cutoff;
    const g = ctx.createGain();
    g.gain.value = gain;
    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start();
  }

  return {
    resume() {
      guard(() => {
        ensure();
        if (ctx && ctx.state === "suspended") void ctx.resume();
      });
    },
    setMuted(next) {
      muted = next;
      try {
        if (next && engineGain && ctx) engineGain.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
      } catch {
        dead = true;
        ctx = null;
      }
    },
    engine(level, era) {
      guard(() => {
        if (!ctx || !engineGain || !osc) return;
        const base = era === "jet" ? 96 : era === "single" ? 74 : 58;
        const span = era === "jet" ? 90 : 36;
        engineGain.gain.setTargetAtTime(Math.max(0, level) * 0.028, ctx.currentTime, 0.12);
        osc.frequency.setTargetAtTime(base + level * span, ctx.currentTime, 0.12);
      });
    },
    shot(kind) {
      guard(() => {
        if (!ctx) return;
        const now = ctx.currentTime;
        if (now - lastShot < 0.045) return;
        lastShot = now;
        if (kind === "laser") burst(880, 0.05, "square", 0.03, -400);
        else if (kind === "lightning") burst(220, 0.12, "sawtooth", 0.04, 300);
        else if (kind === "rocket" || kind === "missile") noise(0.18, 0.05, 400);
        else if (kind === "shotgun" || kind === "cannon") noise(0.09, 0.06, 900);
        else if (kind === "rifle") burst(180, 0.07, "square", 0.04, -80);
        else noise(0.04, 0.035, 1800);
      });
    },
    hit() {
      guard(() => burst(320, 0.05, "square", 0.03, -180));
    },
    boom(big) {
      guard(() => {
        noise(big ? 0.4 : 0.18, big ? 0.08 : 0.05, big ? 180 : 320);
        burst(big ? 70 : 110, big ? 0.3 : 0.14, "sine", big ? 0.06 : 0.03, -40);
      });
    },
    silence() {
      guard(() => {
        if (!ctx || !engineGain) return;
        engineGain.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
      });
    },
  };
}
