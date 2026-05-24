export class SoundManager {
  constructor() {
    this._ctx = null;
    this._masterGain = null;
    this._enabled = true;
    this._volume = 0.3;
    this._lastIncomeTime = 0;
    this._incomeThrottle = 2000;

    this.audioContext = null;
    this.musicGain = null;
    this.musicNodes = [];
    this.currentMusicTrack = 'calm';
    this.musicVolume = 0.3;
    this.musicEnabled = true;
    this.masterVolume = 0.8;
    
    this.musicTracks = {
      calm: this._createCalmTrack(),
      active: this._createActiveTrack(),
      prestige: this._createPrestigeTrack(),
      event: this._createEventTrack()
    };
  }

  init() {
    if (this._ctx) return;
    try {
      this._ctx = new (window.AudioContext || window.webkitAudioContext)();
      this._masterGain = this._ctx.createGain();
      this._masterGain.gain.value = this._volume;
      this._masterGain.connect(this._ctx.destination);
    } catch (e) {
      console.warn('Web Audio API not supported:', e);
      this._enabled = false;
    }
  }

  _ensureContext() {
    if (!this._ctx && this._enabled) {
      this.init();
    }
    if (this._ctx && this._ctx.state === 'suspended') {
      this._ctx.resume();
    }
  }

  _createOscillator(type, frequency, duration, gain = 0.3) {
    this._ensureContext();
    if (!this._ctx) return;

    const osc = this._ctx.createOscillator();
    const gainNode = this._ctx.createGain();

    osc.type = type;
    osc.frequency.value = frequency;

    gainNode.gain.setValueAtTime(gain, this._ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, this._ctx.currentTime + duration);

    osc.connect(gainNode);
    gainNode.connect(this._masterGain);

    osc.start();
    osc.stop(this._ctx.currentTime + duration);

    return { osc, gainNode };
  }

  _playNoise(duration, gain = 0.1) {
    this._ensureContext();
    if (!this._ctx) return;

    const bufferSize = this._ctx.sampleRate * duration;
    const buffer = this._ctx.createBuffer(1, bufferSize, this._ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this._ctx.createBufferSource();
    noise.buffer = buffer;

    const gainNode = this._ctx.createGain();
    gainNode.gain.setValueAtTime(gain, this._ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, this._ctx.currentTime + duration);

    const filter = this._ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1000;

    noise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this._masterGain);

    noise.start();
    noise.stop(this._ctx.currentTime + duration);
  }

  playCardPurchase() {
    this._ensureContext();
    if (!this._ctx) return;

    const now = this._ctx.currentTime;

    const osc1 = this._ctx.createOscillator();
    const gain1 = this._ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(800, now);
    osc1.frequency.exponentialRampToValueAtTime(1200, now + 0.1);
    gain1.gain.setValueAtTime(0.3, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc1.connect(gain1);
    gain1.connect(this._masterGain);
    osc1.start(now);
    osc1.stop(now + 0.3);

    const osc2 = this._ctx.createOscillator();
    const gain2 = this._ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1200, now + 0.08);
    osc2.frequency.exponentialRampToValueAtTime(1600, now + 0.18);
    gain2.gain.setValueAtTime(0.25, now + 0.08);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc2.connect(gain2);
    gain2.connect(this._masterGain);
    osc2.start(now + 0.08);
    osc2.stop(now + 0.35);

    this._playNoise(0.15, 0.08);
  }

  playCardPlacement() {
    this._ensureContext();
    if (!this._ctx) return;

    const now = this._ctx.currentTime;

    const osc = this._ctx.createOscillator();
    const gain = this._ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.1);
    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(this._masterGain);
    osc.start(now);
    osc.stop(now + 0.15);

    const filter = this._ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 400;

    const noiseBuffer = this._ctx.createBuffer(1, this._ctx.sampleRate * 0.08, this._ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    }

    const noise = this._ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const noiseGain = this._ctx.createGain();
    noiseGain.gain.setValueAtTime(0.15, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this._masterGain);
    noise.start(now);
  }

  playCardRotation() {
    this._ensureContext();
    if (!this._ctx) return;

    const now = this._ctx.currentTime;

    const osc = this._ctx.createOscillator();
    const gain = this._ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.setValueAtTime(800, now + 0.03);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(this._masterGain);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  playUpgradePurchase() {
    this._ensureContext();
    if (!this._ctx) return;

    const now = this._ctx.currentTime;

    const notes = [523, 659, 784, 1047];
    notes.forEach((freq, i) => {
      const osc = this._ctx.createOscillator();
      const gain = this._ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.2, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.2);
      osc.connect(gain);
      gain.connect(this._masterGain);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.25);
    });
  }

  playPrestige() {
    this._ensureContext();
    if (!this._ctx) return;

    const now = this._ctx.currentTime;

    const chordNotes = [262, 330, 392, 523];
    chordNotes.forEach((freq, i) => {
      const osc = this._ctx.createOscillator();
      const gain = this._ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
      osc.connect(gain);
      gain.connect(this._masterGain);
      osc.start(now);
      osc.stop(now + 1.5);
    });

    setTimeout(() => {
      if (!this._ctx) return;
      const t = this._ctx.currentTime;
      const highNotes = [784, 988, 1180, 1575];
      highNotes.forEach((freq, i) => {
        const osc = this._ctx.createOscillator();
        const gain = this._ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.2, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
        osc.connect(gain);
        gain.connect(this._masterGain);
        osc.start(t);
        osc.stop(t + 0.8);
      });
    }, 400);
  }

  playDisasterWarning() {
    this._ensureContext();
    if (!this._ctx) return;

    const now = this._ctx.currentTime;

    for (let i = 0; i < 3; i++) {
      const osc = this._ctx.createOscillator();
      const gain = this._ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(440, now + i * 0.2);
      osc.frequency.setValueAtTime(220, now + i * 0.2 + 0.1);
      gain.gain.setValueAtTime(0.15, now + i * 0.2);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.2 + 0.15);
      osc.connect(gain);
      gain.connect(this._masterGain);
      osc.start(now + i * 0.2);
      osc.stop(now + i * 0.2 + 0.2);
    }
  }

  playButtonClick() {
    this._ensureContext();
    if (!this._ctx) return;

    const now = this._ctx.currentTime;

    const osc = this._ctx.createOscillator();
    const gain = this._ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1000, now);
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.05);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(this._masterGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  playSynthBeep(frequency = 800, duration = 0.1, type = 'sine', volume = 0.15) {
    this._ensureContext();
    if (!this._ctx) return;

    const now = this._ctx.currentTime;

    const osc = this._ctx.createOscillator();
    const gainNode = this._ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    gainNode.gain.setValueAtTime(volume, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gainNode);
    gainNode.connect(this._masterGain);
    osc.start(now);
    osc.stop(now + duration);
  }

  playIncomeTick() {
    const now = Date.now();
    if (now - this._lastIncomeTime < this._incomeThrottle) return;
    this._lastIncomeTime = now;

    this._ensureContext();
    if (!this._ctx) return;

    const t = this._ctx.currentTime;

    const osc = this._ctx.createOscillator();
    const gain = this._ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, t);
    osc.frequency.exponentialRampToValueAtTime(1000, t + 0.05);
    osc.frequency.exponentialRampToValueAtTime(900, t + 0.1);
    gain.gain.setValueAtTime(0.06, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    osc.connect(gain);
    gain.connect(this._masterGain);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  playCollectionMilestone() {
    this._ensureContext();
    if (!this._ctx) return;

    const now = this._ctx.currentTime;

    const notes = [523, 659, 784, 1047, 1319];
    notes.forEach((freq, i) => {
      const osc = this._ctx.createOscillator();
      const gain = this._ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.2, now + i * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.3);
      osc.connect(gain);
      gain.connect(this._masterGain);
      osc.start(now + i * 0.1);
      osc.stop(now + i * 0.1 + 0.35);
    });
  }

  playBonusUnlocked() {
    this._ensureContext();
    if (!this._ctx) return;

    const now = this._ctx.currentTime;

    const osc1 = this._ctx.createOscillator();
    const gain1 = this._ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(600, now);
    osc1.frequency.exponentialRampToValueAtTime(1200, now + 0.15);
    gain1.gain.setValueAtTime(0.25, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc1.connect(gain1);
    gain1.connect(this._masterGain);
    osc1.start(now);
    osc1.stop(now + 0.25);

    const osc2 = this._ctx.createOscillator();
    const gain2 = this._ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(800, now + 0.1);
    osc2.frequency.exponentialRampToValueAtTime(1600, now + 0.25);
    gain2.gain.setValueAtTime(0.2, now + 0.1);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc2.connect(gain2);
    gain2.connect(this._masterGain);
    osc2.start(now + 0.1);
    osc2.stop(now + 0.35);
  }

  playSetCompleted() {
    this._ensureContext();
    if (!this._ctx) return;

    const now = this._ctx.currentTime;

    const chordNotes = [392, 494, 587, 784];
    chordNotes.forEach((freq, i) => {
      const osc = this._ctx.createOscillator();
      const gain = this._ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1);
      osc.connect(gain);
      gain.connect(this._masterGain);
      osc.start(now + i * 0.05);
      osc.stop(now + 1.1);
    });

    setTimeout(() => {
      if (!this._ctx) return;
      const t = this._ctx.currentTime;
      const fanfare = [1047, 1175, 1319, 1568];
      fanfare.forEach((freq, i) => {
        const osc = this._ctx.createOscillator();
        const gain = this._ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.25, t + i * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.12 + 0.5);
        osc.connect(gain);
        gain.connect(this._masterGain);
        osc.start(t + i * 0.12);
        osc.stop(t + i * 0.12 + 0.55);
      });
    }, 300);
  }

  setVolume(vol) {
    this._volume = Math.max(0, Math.min(1, vol));
    if (this._masterGain) {
      this._masterGain.gain.value = this._volume;
    }
  }

  setEnabled(enabled) {
    this._enabled = enabled;
  }

  get enabled() {
    return this._enabled;
  }

  get volume() {
    return this._volume;
  }

  _initAudioContext() {
    if (this.audioContext) return;
    this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    this.musicGain = this.audioContext.createGain();
    this.musicGain.connect(this.audioContext.destination);
    this.musicGain.gain.value = this.musicVolume * this.masterVolume;
  }

  _createCalmTrack() {
    return {
      notes: [261.63, 329.63, 392.00, 523.25],
      pattern: [0, 2, 1, 3],
      tempo: 0.5,
      waveform: 'sine',
      filterFreq: 800,
      reverb: 0.8
    };
  }

  _createActiveTrack() {
    return {
      notes: [261.63, 329.63, 392.00, 523.25, 587.33],
      pattern: [0, 1, 2, 3, 4, 3, 2, 1],
      tempo: 0.8,
      waveform: 'triangle',
      filterFreq: 1200,
      reverb: 0.5
    };
  }

  _createPrestigeTrack() {
    return {
      notes: [261.63, 329.63, 392.00, 523.25, 659.25],
      pattern: [0, 2, 4, 3, 2, 0, 1, 2],
      tempo: 1.0,
      waveform: 'sawtooth',
      filterFreq: 2000,
      reverb: 0.3,
      arpeggio: true
    };
  }

  _createEventTrack() {
    return {
      notes: [523.25, 659.25, 783.99, 1046.50],
      pattern: [0, 1, 2, 3, 2, 1, 0, 1],
      tempo: 1.2,
      waveform: 'square',
      filterFreq: 3000,
      reverb: 0.2,
      arpeggio: true
    };
  }

  startMusic(trackName = 'calm') {
    this._initAudioContext();
    if (!this.musicEnabled) return;

    this.stopMusic();

    const track = this.musicTracks[trackName];
    if (!track) return;

    this.currentMusicTrack = trackName;

    const oscCount = track.notes.length;
    for (let i = 0; i < oscCount; i++) {
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();
      const filter = this.audioContext.createBiquadFilter();

      osc.type = track.waveform;
      osc.frequency.value = track.notes[i];

      filter.type = 'lowpass';
      filter.frequency.value = track.filterFreq;

      gain.gain.value = 0;

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);

      osc.start();

      this.musicNodes.push({ osc, gain, filter });
    }

    this._runMusicPattern(track, trackName);
  }

  _runMusicPattern(track, trackName) {
    let step = 0;
    const stepTime = (60 / track.tempo) * 1000 / 4;

    this.musicInterval = setInterval(() => {
      if (!this.musicEnabled || this.currentMusicTrack !== trackName) {
        clearInterval(this.musicInterval);
        return;
      }

      const noteIndex = track.pattern[step % track.pattern.length];

      for (let i = 0; i < this.musicNodes.length; i++) {
        const targetGain = i === noteIndex ? 0.15 : 0;
        this.musicNodes[i].gain.gain.linearRampToValueAtTime(
          targetGain,
          this.audioContext.currentTime + 0.1
        );
      }

      step++;
    }, stepTime);
  }

  stopMusic() {
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }

    for (const node of this.musicNodes) {
      try {
        node.osc.stop();
        node.osc.disconnect();
      } catch (e) {}
    }
    this.musicNodes = [];
  }

  setMusicVolume(volume) {
    this.musicVolume = Math.max(0, Math.min(1, volume));
    if (this.musicGain) {
      this.musicGain.gain.value = this.musicVolume * this.masterVolume;
    }
  }

  setMasterVolume(volume) {
    this.masterVolume = Math.max(0, Math.min(1, volume));
    if (this.musicGain) {
      this.musicGain.gain.value = this.musicVolume * this.masterVolume;
    }
  }

  toggleMusic() {
    this.musicEnabled = !this.musicEnabled;
    if (!this.musicEnabled) {
      this.stopMusic();
    } else {
      this.startMusic(this.currentMusicTrack);
    }
    return this.musicEnabled;
  }

  transitionMusic(gameState) {
    if (!this.musicEnabled) return;

    let newTrack = 'calm';

    if (gameState.prestige?.count > 0 && gameState.activeEvents?.length > 0) {
      newTrack = 'event';
    } else if (gameState.prestige?.count > 0) {
      newTrack = 'prestige';
    } else if (gameState.citizens > 100 || gameState.stats?.cardsPlaced > 50) {
      newTrack = 'active';
    }

    if (newTrack !== this.currentMusicTrack) {
      this.startMusic(newTrack);
    }
  }

  getMusicEnabled() {
    return this.musicEnabled;
  }

  getCurrentTrack() {
    return this.currentMusicTrack;
  }
}

export const soundManager = new SoundManager();