class YugaAudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.droneGain = null;
  }

  ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== "undefined") {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx && !this.droneGain) {
      this.startDrone();
    }
    return this.ctx;
  }

  startDrone() {
    if (!this.ctx || this.droneGain) return;
    const gain = this.ctx.createGain();
    gain.gain.value = this.muted ? 0 : 0.022;
    gain.connect(this.ctx.destination);
    [130.81, 196.0, 261.63].forEach((freq) => {
      const osc = this.ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      osc.connect(gain);
      osc.start();
    });
    this.droneGain = gain;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.droneGain && this.ctx) {
      this.droneGain.gain.setTargetAtTime(this.muted ? 0 : 0.022, this.ctx.currentTime, 0.1);
    }
    return this.muted;
  }

  playShankha() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc1.type = "sawtooth";
    osc2.type = "triangle";
    osc1.frequency.setValueAtTime(196, now);
    osc1.frequency.linearRampToValueAtTime(220, now + 0.35);
    osc1.frequency.linearRampToValueAtTime(207, now + 1.1);
    osc2.frequency.setValueAtTime(392, now);
    osc2.frequency.linearRampToValueAtTime(440, now + 0.35);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 1.28);
    osc2.stop(now + 1.28);
  }
}

export const yugaAudio = new YugaAudioEngine();