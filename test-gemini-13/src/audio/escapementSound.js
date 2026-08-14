// Procedural Horology Escapement Sound Synthesizer (Web Audio API)
// Generates authentic mechanical high-beat ticking (28,800 vph / 4 Hz tick-tock)
export class EscapementAudio {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.volume = 0.25;
    this.masterGain = null;
    this.intervalId = null;
    this.tickCount = 0;
    this.isInitialized = false;
  }

  init() {
    if (this.isInitialized) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);
      this.isInitialized = true;
    } catch (e) {
      console.warn('Web Audio API not supported', e);
    }
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }

  toggle(enabled) {
    if (enabled !== undefined) {
      this.enabled = enabled;
    } else {
      this.enabled = !this.enabled;
    }

    if (this.enabled) {
      this.init();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      this.startLoop();
    } else {
      this.stopLoop();
    }
    return this.enabled;
  }

  startLoop() {
    this.stopLoop();
    // 28,800 vph = 8 beats per second (every 125ms)
    // Alternate slightly in pitch between 'tick' (pallet jewel strike) and 'tock' (balance roller impulse)
    this.intervalId = setInterval(() => {
      if (!this.enabled || !this.ctx) return;
      this.playTickTock(this.tickCount % 2 === 0);
      this.tickCount++;
    }, 125);
  }

  stopLoop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  playTickTock(isTick) {
    if (!this.ctx || this.ctx.state !== 'running') return;

    const t = this.ctx.currentTime;
    
    // Create dual-component sound: sharp metallic click + brief resonant ring
    // 1. Sharp impulse (Pallet jewel hitting escape wheel tooth)
    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    const filter1 = this.ctx.createBiquadFilter();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(isTick ? 3400 : 2950, t);
    osc1.frequency.exponentialRampToValueAtTime(isTick ? 800 : 650, t + 0.012);

    filter1.type = 'bandpass';
    filter1.frequency.value = isTick ? 3200 : 2800;
    filter1.Q.value = 8.0;

    gain1.gain.setValueAtTime(0.0001, t);
    gain1.gain.linearRampToValueAtTime(0.35, t + 0.001);
    gain1.gain.exponentialRampToValueAtTime(0.0001, t + 0.018);

    osc1.connect(filter1);
    filter1.connect(gain1);
    gain1.connect(this.masterGain);

    osc1.start(t);
    osc1.stop(t + 0.02);

    // 2. High-frequency micro-spring metallic chime (Hairspring & jewel resonance)
    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(isTick ? 6200 : 5400, t);

    gain2.gain.setValueAtTime(0.0001, t);
    gain2.gain.linearRampToValueAtTime(0.08, t + 0.002);
    gain2.gain.exponentialRampToValueAtTime(0.0001, t + 0.025);

    osc2.connect(gain2);
    gain2.connect(this.masterGain);

    osc2.start(t);
    osc2.stop(t + 0.03);
  }
}
