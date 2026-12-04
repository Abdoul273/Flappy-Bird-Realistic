export class ProceduralAudio {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }

    if (!this.noiseBuffer && this.ctx) {
      const length = Math.floor(this.ctx.sampleRate * 0.65);
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }

    return this.ctx;
  }

  public playFlap(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const pitchJitter = 0.92 + Math.random() * 0.16;

    // Organic feathered wing air-whoosh (bandpass filtered noise)
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(340 * pitchJitter, now);
    filter.frequency.exponentialRampToValueAtTime(920 * pitchJitter, now + 0.08);
    filter.frequency.exponentialRampToValueAtTime(280 * pitchJitter, now + 0.17);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.19);

    // Subtle soft aerodynamic lift thump
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(165 * pitchJitter, now);
    osc.frequency.exponentialRampToValueAtTime(260 * pitchJitter, now + 0.085);

    oscGain.gain.setValueAtTime(0.001, now);
    oscGain.gain.linearRampToValueAtTime(0.065, now + 0.015);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playScore(streak: number, perfect: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const semitoneBoost = Math.min(streak, 8);
    const rootFreq = 587.33 * Math.pow(2, semitoneBoost / 12); // D5 ascending
    const notes = perfect ? [rootFreq, rootFreq * 1.25, rootFreq * 1.5] : [rootFreq, rootFreq * 1.25];

    notes.forEach((freq, idx) => {
      const t = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(perfect ? 0.11 : 0.09, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  public playRingPickup(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const freqs = [880, 1174.66, 1396.91, 1760];
    freqs.forEach((freq, i) => {
      const t = now + i * 0.04;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.09, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  public playCrash(cause: 'pipe' | 'water'): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;

    // Heavy low impact body
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = cause === 'pipe' ? 'sawtooth' : 'sine';
    osc.frequency.setValueAtTime(cause === 'pipe' ? 155 : 120, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.28);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(cause === 'pipe' ? 680 : 320, now);

    oscGain.gain.setValueAtTime(0.24, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(lowpass);
    lowpass.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.32);

    // Metallic clang or water splash burst
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = cause === 'pipe' ? 'bandpass' : 'lowpass';
    filter.frequency.setValueAtTime(cause === 'pipe' ? 1100 : 850, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + 0.35);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.22, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    src.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.38);
  }

  public playPurchase(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const t = now + i * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  public playEquip(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.09);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playShieldBreak(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [980, 620, 440].forEach((freq, i) => {
      const t = now + i * 0.035;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.4, t + 0.18);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  public playDash(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;

    // Supersonic air whoosh (low -> high -> air tail)
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(240, now);
    filter.frequency.exponentialRampToValueAtTime(2800, now + 0.11);
    filter.frequency.exponentialRampToValueAtTime(640, now + 0.27);
    filter.Q.value = 1.85;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, now);
    noiseGain.gain.linearRampToValueAtTime(0.22, now + 0.035);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    src.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.3);

    // Turbine punch sweep
    const body = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(145, now);
    body.frequency.exponentialRampToValueAtTime(560, now + 0.12);
    body.frequency.exponentialRampToValueAtTime(220, now + 0.24);

    bodyGain.gain.setValueAtTime(0.001, now);
    bodyGain.gain.linearRampToValueAtTime(0.12, now + 0.02);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    body.connect(bodyGain);
    bodyGain.connect(ctx.destination);
    body.start(now);
    body.stop(now + 0.26);

    // Light harmonic crackle shimmer
    const shimmer = ctx.createOscillator();
    const shimmerFilter = ctx.createBiquadFilter();
    const shimmerGain = ctx.createGain();
    shimmer.type = 'sawtooth';
    shimmer.frequency.setValueAtTime(740, now + 0.02);
    shimmer.frequency.exponentialRampToValueAtTime(1960, now + 0.16);

    shimmerFilter.type = 'highpass';
    shimmerFilter.frequency.setValueAtTime(1200, now);

    shimmerGain.gain.setValueAtTime(0.001, now + 0.02);
    shimmerGain.gain.linearRampToValueAtTime(0.045, now + 0.055);
    shimmerGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);

    shimmer.connect(shimmerFilter);
    shimmerFilter.connect(shimmerGain);
    shimmerGain.connect(ctx.destination);
    shimmer.start(now + 0.02);
    shimmer.stop(now + 0.21);
  }

  public playNearMiss(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const glides: Array<[number, number, number]> = [
      [987.77, 1479.98, 0],
      [1318.51, 1975.53, 0.045],
    ];

    glides.forEach(([fromFreq, toFreq, offset]) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(fromFreq, t);
      osc.frequency.exponentialRampToValueAtTime(toFreq, t + 0.11);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.17);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.19);
    });

    // Crisp crystalline overtone sparkle
    const spark = ctx.createOscillator();
    const sparkGain = ctx.createGain();
    spark.type = 'triangle';
    spark.frequency.setValueAtTime(2637.02, now + 0.06);
    sparkGain.gain.setValueAtTime(0.001, now + 0.06);
    sparkGain.gain.linearRampToValueAtTime(0.045, now + 0.072);
    sparkGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    spark.connect(sparkGain);
    sparkGain.connect(ctx.destination);
    spark.start(now + 0.06);
    spark.stop(now + 0.22);
  }

  public playFeverStart(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Warm heroic foundation fifth (D4 + A4)
    [293.66, 440].forEach((freq) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1100, now);
      filter.frequency.exponentialRampToValueAtTime(2400, now + 0.22);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.065, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.68);
    });

    // Bright cascading D-major pentatonic climb
    const notes = [587.33, 659.25, 739.99, 880, 1174.66, 1479.98];
    notes.forEach((freq, i) => {
      const t = now + i * 0.042;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i >= 4 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  public playFeverEnd(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [739.99, 659.25, 587.33, 440];
    notes.forEach((freq, i) => {
      const t = now + i * 0.075;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.96, t + 0.26);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.075, t + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.32);
    });
  }

  public playPowerUp(type?: string): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    let notes: number[];
    switch (type) {
      case 'slowmo':
        notes = [880, 659.25, 987.77, 1318.51];
        break;
      case 'magnet_burst':
        notes = [523.25, 783.99, 1046.5, 1567.98];
        break;
      case 'double_coins':
        notes = [1046.5, 1318.51, 1567.98, 2093];
        break;
      case 'mini_bird':
        notes = [1174.66, 1479.98, 1760, 2349.32];
        break;
      case 'shield_orb':
        notes = [440, 659.25, 880, 1318.51];
        break;
      default:
        notes = [659.25, 830.61, 987.77, 1318.51, 1661.22];
        break;
    }

    notes.forEach((freq, i) => {
      const t = now + i * 0.048;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.095, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.36);

      // Crystalline octave sparkle
      const overtone = ctx.createOscillator();
      const overGain = ctx.createGain();
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, t);

      overGain.gain.setValueAtTime(0.001, t);
      overGain.gain.linearRampToValueAtTime(0.032, t + 0.008);
      overGain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

      overtone.connect(overGain);
      overGain.connect(ctx.destination);
      overtone.start(t);
      overtone.stop(t + 0.24);
    });
  }

  public playRevive(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;

    // Fiery phoenix breath whoosh
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.exponentialRampToValueAtTime(2100, now + 0.18);
    filter.frequency.exponentialRampToValueAtTime(480, now + 0.48);
    filter.Q.value = 1.4;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, now);
    noiseGain.gain.linearRampToValueAtTime(0.24, now + 0.06);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

    src.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.54);

    // Triumphant rising phoenix chord (C4, G4, C5, E5, G5, C6)
    const chord = [261.63, 392, 523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, i) => {
      const t = now + 0.08 + i * 0.038;
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = i < 2 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq * 0.985, t);
      osc.frequency.exponentialRampToValueAtTime(freq, t + 0.07);

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2400, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(i < 2 ? 0.06 : 0.095, t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.65);

      osc.connect(lp);
      lp.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.68);
    });
  }

  public playLevelUp(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Luminous 5-note short fanfare: C5 - E5 - G5 - B5 - C6
    const sequence: Array<[number, number, number]> = [
      [523.25, 0.0, 0.2],
      [659.25, 0.07, 0.2],
      [783.99, 0.14, 0.2],
      [987.77, 0.21, 0.22],
      [1046.5, 0.29, 0.55],
    ];

    sequence.forEach(([freq, offset, dur], idx) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(idx === 4 ? 0.14 : 0.1, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    });

    // Final shimmer octave on the 5th note
    const tFinal = now + 0.29;
    [523.25, 783.99, 2093].forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, tFinal);
      gain.gain.setValueAtTime(0.001, tFinal);
      gain.gain.linearRampToValueAtTime(0.055, tFinal + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, tFinal + 0.56);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(tFinal);
      osc.stop(tFinal + 0.58);
    });
  }

  public playChestOpen(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Rapid ascending roll (6 crisp ticks)
    for (let i = 0; i < 6; i++) {
      const t = now + i * 0.044;
      const freq = 380 * Math.pow(1.16, i);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.085, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.075);
    }

    // Sparkling jackpot major-9th chord burst
    const burstStart = now + 0.3;
    const jackpot = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];
    jackpot.forEach((freq, i) => {
      const t = burstStart + i * 0.025;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.1, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.62);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.65);
    });

    // Brief shimmering noise sparkle on jackpot reveal
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(3200, burstStart);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, burstStart);
      gain.gain.linearRampToValueAtTime(0.075, burstStart + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, burstStart + 0.25);
      src.connect(hp);
      hp.connect(gain);
      gain.connect(ctx.destination);
      src.start(burstStart);
      src.stop(burstStart + 0.28);
    }
  }

  public playComboMilestone(streak: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const tier = Math.min(4, Math.max(0, Math.floor(streak / 5) - 1));
    const root = 659.25 * Math.pow(2, (tier * 2) / 12); // E5 stepping up by whole tones per tier
    const chord = [root, root * 1.25, root * 1.5, root * 2];

    chord.forEach((freq, i) => {
      const t = now + i * 0.036;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 3 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.095, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.4);
    });
  }

  public dispose(): void {
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.noiseBuffer = null;
  }
}
