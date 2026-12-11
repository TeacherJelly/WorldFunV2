import { ThemeMode } from '../types';

/**
 * Dedicated Game Launcher Sound Engine
 *
 * Strictly isolated from the game's audio controller (`src/utils/audio.ts`).
 * Generates bespoke Web Audio sound effects, UI sound events, launch/execution
 * audio transitions, and an original procedural background soundtrack solely
 * for the Game Launcher.
 */
class LauncherSoundController {
  private ctx: AudioContext | null = null;
  private masterSfxGain: GainNode | null = null;
  private masterEventsGain: GainNode | null = null;
  private musicMasterGain: GainNode | null = null;
  private gestureBound = false;

  public sfxEnabled = true;
  public sfxVolume = 0.75;

  public soundEventsEnabled = true;
  public soundEventsVolume = 0.85;

  public musicEnabled = false;
  public musicVolume = 0.25;
  public activeTheme: ThemeMode = 'dark';

  private musicTimerId: number | null = null;
  private musicStep = 0;
  private isMusicPlaying = false;

  constructor() {
    this.bindUnlockGesture();
  }

  private bindUnlockGesture() {
    if (typeof window === 'undefined' || this.gestureBound) return;
    this.gestureBound = true;
    const onGesture = () => {
      const ctx = this.ensureContext(true);
      if (ctx && this.musicEnabled && !this.isMusicPlaying) {
        this.startMusic();
      }
    };
    window.addEventListener('pointerdown', onGesture, { passive: true, capture: true });
    window.addEventListener('keydown', onGesture, { passive: true, capture: true });
  }

  private ensureContext(allowResume = true): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (allowResume && this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getSfxBus(ctx: AudioContext): GainNode {
    if (!this.masterSfxGain) {
      const g = ctx.createGain();
      g.gain.setValueAtTime(Math.max(0, Math.min(1, this.sfxVolume)), ctx.currentTime);
      g.connect(ctx.destination);
      this.masterSfxGain = g;
    }
    return this.masterSfxGain;
  }

  private getEventsBus(ctx: AudioContext): GainNode {
    if (!this.masterEventsGain) {
      const g = ctx.createGain();
      g.gain.setValueAtTime(Math.max(0, Math.min(1, this.soundEventsVolume)), ctx.currentTime);
      g.connect(ctx.destination);
      this.masterEventsGain = g;
    }
    return this.masterEventsGain;
  }

  private getMusicBus(ctx: AudioContext): GainNode {
    if (!this.musicMasterGain) {
      const g = ctx.createGain();
      g.gain.setValueAtTime(Math.max(0, Math.min(1, this.musicVolume)) * 0.42, ctx.currentTime);
      g.connect(ctx.destination);
      this.musicMasterGain = g;
    }
    return this.musicMasterGain;
  }

  public unlock() {
    this.ensureContext(true);
    if (this.musicEnabled && !this.isMusicPlaying) {
      this.startMusic();
    }
  }

  private playSynthNote(
    freq: number,
    duration: number,
    type: OscillatorType,
    gainPeak: number,
    delay = 0,
    slideTo?: number,
    bus: 'sfx' | 'events' | 'music' = 'sfx'
  ) {
    if (bus === 'sfx' && (!this.sfxEnabled || this.sfxVolume <= 0)) return;
    if (bus === 'events' && (!this.soundEventsEnabled || this.soundEventsVolume <= 0)) return;
    if (bus === 'music' && (!this.musicEnabled || this.musicVolume <= 0)) return;
    const ctx = this.ensureContext(false);
    if (!ctx || ctx.state === 'suspended') return;

    try {
      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (slideTo && slideTo > 0) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
      }

      const targetBus =
        bus === 'music'
          ? this.getMusicBus(ctx)
          : bus === 'events'
            ? this.getEventsBus(ctx)
            : this.getSfxBus(ctx);
      const scale =
        bus === 'sfx'
          ? Math.max(0.02, this.sfxVolume)
          : bus === 'events'
            ? Math.max(0.02, this.soundEventsVolume)
            : 1;
      const peak = Math.max(0.001, gainPeak * scale);

      env.gain.setValueAtTime(0.0005, start);
      env.gain.linearRampToValueAtTime(peak, start + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0005, start + duration);

      osc.connect(env);
      env.connect(targetBus);
      osc.start(start);
      osc.stop(start + duration + 0.03);
    } catch {
      // Ignore Web Audio errors prior to gesture
    }
  }

  // --- Launcher Sound Effects & Events ---

  /** Crisp wooden/glass toybox pop for Launcher buttons */
  public playTap() {
    this.unlock();
    this.playSynthNote(680, 0.055, 'triangle', 0.16, 0, 920);
    this.playSynthNote(1360, 0.04, 'sine', 0.06, 0.008, 1520);
  }

  /** Subtle airy crystalline micro-tick on game card hover */
  public playCardHover() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext(false);
    if (!ctx || ctx.state === 'suspended') return;
    this.playSynthNote(1180, 0.035, 'sine', 0.045, 0, 1340);
  }

  /** Snappy dual-chime for View/Sort/Filter switches */
  public playFilterSwitch() {
    this.unlock();
    this.playSynthNote(587.33, 0.065, 'triangle', 0.14, 0, 659.25);
    this.playSynthNote(880, 0.085, 'sine', 0.13, 0.045);
  }

  /** Quick descending sweep when clearing search */
  public playSearchClear() {
    this.unlock();
    this.playSynthNote(740, 0.08, 'sine', 0.12, 0, 415);
  }

  /** Bespoke Launcher Day/Night harmonic transition */
  public playThemeShift(toDark: boolean) {
    this.unlock();
    if (toDark) {
      // Cozy twilight bell cascade
      this.playSynthNote(880, 0.16, 'sine', 0.11, 0, undefined, 'events');
      this.playSynthNote(659.25, 0.2, 'sine', 0.11, 0.06, undefined, 'events');
      this.playSynthNote(523.25, 0.3, 'triangle', 0.1, 0.12, undefined, 'events');
    } else {
      // Bright morning toybox chime
      this.playSynthNote(523.25, 0.14, 'sine', 0.12, 0, undefined, 'events');
      this.playSynthNote(659.25, 0.16, 'sine', 0.12, 0.055, undefined, 'events');
      this.playSynthNote(987.77, 0.28, 'triangle', 0.11, 0.11, undefined, 'events');
    }
  }

  /** Theme confirmation arpeggio in Theme Selector */
  public playThemeConfirm() {
    this.unlock();
    this.playSynthNote(659.25, 0.12, 'triangle', 0.14, 0, undefined, 'events');
    this.playSynthNote(783.99, 0.14, 'triangle', 0.14, 0.065, undefined, 'events');
    this.playSynthNote(1046.5, 0.26, 'sine', 0.16, 0.13, undefined, 'events');
  }

  /** Mechanical vault-latch click-down when locking the Launcher */
  public playLockEngage() {
    this.unlock();
    this.playSynthNote(440, 0.06, 'square', 0.07, 0, 220, 'events');
    this.playSynthNote(311.13, 0.14, 'triangle', 0.14, 0.05, 196, 'events');
  }

  /** Muted double-thud for invalid master password on the Lock Screen */
  public playLockDenied() {
    this.unlock();
    this.playSynthNote(210, 0.11, 'triangle', 0.16, 0, 165, 'events');
    this.playSynthNote(175, 0.15, 'triangle', 0.16, 0.12, 130, 'events');
  }

  /**
   * Signature Game Launch & Execution Sound Sequence:
   * Rising filtered swoosh + sparkling 5-note ignition fanfare + warm landing chord.
   */
  public playLaunchSequence() {
    this.unlock();
    const ctx = this.ensureContext(true);
    if (!ctx || !this.soundEventsEnabled || this.soundEventsVolume <= 0) return;

    // 1. Filtered noise whoosh sweep
    try {
      const dur = 0.42;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.45;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(2.4, ctx.currentTime);
      filter.frequency.setValueAtTime(320, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(2600, ctx.currentTime + dur);

      const gain = ctx.createGain();
      const vol = Math.max(0.02, this.soundEventsVolume * 0.22);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + 0.14);
      gain.gain.exponentialRampToValueAtTime(0.0005, ctx.currentTime + dur);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.getEventsBus(ctx));
      noise.start(ctx.currentTime);
      noise.stop(ctx.currentTime + dur + 0.02);
    } catch {
      // Ignore noise buffer error
    }

    // 2. Ascending arcade ignition arpeggio
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
    notes.forEach((freq, idx) => {
      this.playSynthNote(
        freq,
        idx === notes.length - 1 ? 0.38 : 0.13,
        'triangle',
        0.15,
        idx * 0.068,
        undefined,
        'events'
      );
    });

    // 3. Execution spark chord at peak
    this.playSynthNote(1318.51, 0.36, 'sine', 0.13, 0.31, undefined, 'events');
    this.playSynthNote(1567.98, 0.4, 'sine', 0.12, 0.34, undefined, 'events');
  }

  /** Gentle landing chime when exiting back into the Game Launcher */
  public playReturnToLauncher() {
    this.unlock();
    this.playSynthNote(783.99, 0.11, 'sine', 0.12, 0, 587.33, 'events');
    this.playSynthNote(523.25, 0.2, 'triangle', 0.13, 0.08, undefined, 'events');
  }

  // --- Original Procedural Launcher Background Soundtrack ---
  // Plays strictly in the Game Launcher and adapts to the active Light/Dark theme.

  public syncSettings(opts: {
    sfxEnabled: boolean;
    sfxVolume: number;
    soundEventsEnabled?: boolean;
    soundEventsVolume?: number;
    musicEnabled: boolean;
    musicVolume: number;
    theme: ThemeMode;
    shouldPlayMusic: boolean;
  }) {
    this.sfxEnabled = opts.sfxEnabled;
    this.sfxVolume = Math.max(0, Math.min(1, opts.sfxVolume));
    this.soundEventsEnabled =
      typeof opts.soundEventsEnabled === 'boolean' ? opts.soundEventsEnabled : true;
    this.soundEventsVolume =
      typeof opts.soundEventsVolume === 'number'
        ? Math.max(0, Math.min(1, opts.soundEventsVolume))
        : 0.85;
    this.musicVolume = Math.max(0, Math.min(1, opts.musicVolume));
    this.activeTheme = opts.theme;
    const nextPlayMusic = opts.musicEnabled && opts.shouldPlayMusic;
    const musicChanged = this.musicEnabled !== nextPlayMusic;
    this.musicEnabled = nextPlayMusic;

    if (this.ctx) {
      if (this.masterSfxGain) {
        this.masterSfxGain.gain.setTargetAtTime(this.sfxVolume, this.ctx.currentTime, 0.02);
      }
      if (this.masterEventsGain) {
        this.masterEventsGain.gain.setTargetAtTime(
          this.soundEventsVolume,
          this.ctx.currentTime,
          0.02
        );
      }
      if (this.musicMasterGain) {
        this.musicMasterGain.gain.setTargetAtTime(
          this.musicVolume * 0.42,
          this.ctx.currentTime,
          0.04
        );
      }
    }

    if (!this.musicEnabled) {
      this.stopMusic();
    } else if (musicChanged || !this.isMusicPlaying) {
      this.startMusic();
    }
  }

  public startMusic() {
    if (!this.musicEnabled || typeof window === 'undefined') return;
    if (this.isMusicPlaying) return;

    const ctx = this.ensureContext(true);
    if (!ctx) return;

    this.isMusicPlaying = true;
    const stepMs = this.activeTheme === 'dark' ? 320 : 270;

    // 16-step original Launcher melodies (Light: "Toybox Horizon", Dark: "Starlight Toybox")
    const lightMelody = [
      523.25, 0, 659.25, 783.99,
      659.25, 0, 880.0, 783.99,
      698.46, 0, 659.25, 587.33,
      523.25, 587.33, 659.25, 0,
    ];
    const lightBass = [
      130.81, 0, 196.0, 0,
      146.83, 0, 220.0, 0,
      174.61, 0, 196.0, 0,
      130.81, 0, 196.0, 0,
    ];

    const darkMelody = [
      440.0, 0, 523.25, 0,
      659.25, 587.33, 523.25, 0,
      392.0, 0, 493.88, 0,
      587.33, 523.25, 440.0, 0,
    ];
    const darkBass = [
      174.61, 0, 0, 261.63,
      196.0, 0, 0, 293.66,
      164.81, 0, 0, 246.94,
      146.83, 0, 220.0, 0,
    ];

    const tick = () => {
      if (!this.musicEnabled || !this.isMusicPlaying) return;
      const activeCtx = this.ensureContext(false);
      if (!activeCtx || activeCtx.state === 'suspended') return;

      const idx = this.musicStep % 16;
      const isDark = this.activeTheme === 'dark';
      const lead = isDark ? darkMelody[idx] : lightMelody[idx];
      const bass = isDark ? darkBass[idx] : lightBass[idx];

      if (lead > 0) {
        this.playSynthNote(
          lead,
          isDark ? 0.52 : 0.34,
          isDark ? 'sine' : 'triangle',
          isDark ? 0.12 : 0.11,
          0,
          undefined,
          'music'
        );
        if (!isDark && idx % 4 === 0) {
          // Subtle sparkling celesta overtone in Light mode
          this.playSynthNote(lead * 2, 0.22, 'sine', 0.04, 0.01, undefined, 'music');
        }
      }
      if (bass > 0) {
        this.playSynthNote(
          bass,
          isDark ? 0.65 : 0.4,
          'sine',
          isDark ? 0.11 : 0.12,
          0,
          undefined,
          'music'
        );
      }

      this.musicStep = (this.musicStep + 1) % 16;
    };

    tick();
    this.musicTimerId = window.setInterval(tick, stepMs);
  }

  public stopMusic() {
    this.isMusicPlaying = false;
    if (this.musicTimerId !== null) {
      window.clearInterval(this.musicTimerId);
      this.musicTimerId = null;
    }
  }
}

export const launcherSound = new LauncherSoundController();
