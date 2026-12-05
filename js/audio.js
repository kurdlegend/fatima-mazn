/**
 * Realistic Acoustic Sound & Dual-Track Calm Romantic Music Engine
 * - Door Knocks: 100% pure physical walnut door knock + courtyard reflection (zero music).
 * - Door Open: Antique latch release + calm romantic background music ("hesti-aram").
 * - Keepsake CD Player: Play/pause featured wedding song ("sozi-dil" or "hesti-aram")
 *   or an optional custom MP3 file via CUSTOM_SONG_URL.
 */
(function (global) {
  'use strict';

  // ئەگەر دەتەوێت گۆرانی MP3ـی خۆت لەناو سیدییەکەدا دابنێیت، فایلەکە بخە ناو فۆڵدەری assets
  // پاشان لە خوارەوە بنووسە: const CUSTOM_SONG_URL = 'assets/song.mp3';
  const CUSTOM_SONG_URL = '';

  // Track 2 ("هەستی ئارام"): Dreamy calm F-Major / D-Minor felt piano & warm strings
  const TRACK_CALM_BARS = [
    {
      pad: [146.83, 220.0, 293.66],
      arp: [146.83, 220.0, 293.66, 329.63, 349.23, 293.66],
      melody: [
        { step: 0, freq: 587.33, dur: 2.2, vel: 0.72 },
        { step: 3, freq: 659.25, dur: 1.5, vel: 0.65 },
      ],
    },
    {
      pad: [116.54, 174.61, 293.66],
      arp: [116.54, 174.61, 233.08, 293.66, 349.23, 293.66],
      melody: [
        { step: 0, freq: 698.46, dur: 2.6, vel: 0.75 },
        { step: 4, freq: 659.25, dur: 1.4, vel: 0.6 },
      ],
    },
    {
      pad: [174.61, 261.63, 349.23],
      arp: [174.61, 261.63, 329.63, 349.23, 440.0, 349.23],
      melody: [
        { step: 0, freq: 523.25, dur: 2.8, vel: 0.7 },
      ],
    },
    {
      pad: [130.81, 196.0, 329.63],
      arp: [130.81, 196.0, 261.63, 329.63, 392.0, 329.63],
      melody: [
        { step: 0, freq: 440.0, dur: 1.9, vel: 0.62 },
        { step: 3, freq: 523.25, dur: 1.8, vel: 0.66 },
      ],
    },
    {
      pad: [146.83, 220.0, 349.23],
      arp: [146.83, 220.0, 261.63, 349.23, 440.0, 349.23],
      melody: [
        { step: 0, freq: 587.33, dur: 2.1, vel: 0.72 },
        { step: 3, freq: 698.46, dur: 1.8, vel: 0.74 },
      ],
    },
    {
      pad: [196.0, 233.08, 293.66],
      arp: [196.0, 233.08, 293.66, 349.23, 440.0, 349.23],
      melody: [
        { step: 0, freq: 783.99, dur: 2.4, vel: 0.7 },
        { step: 4, freq: 698.46, dur: 1.5, vel: 0.62 },
      ],
    },
    {
      pad: [116.54, 174.61, 261.63],
      arp: [116.54, 174.61, 261.63, 293.66, 349.23, 293.66],
      melody: [
        { step: 0, freq: 659.25, dur: 2.3, vel: 0.68 },
        { step: 3, freq: 587.33, dur: 1.8, vel: 0.64 },
      ],
    },
    {
      pad: [130.81, 196.0, 293.66],
      arp: [130.81, 196.0, 261.63, 293.66, 329.63, 261.63],
      melody: [
        { step: 0, freq: 523.25, dur: 3.1, vel: 0.68 },
      ],
    },
  ];

  // Track 1 ("سۆزی دڵ"): Expressive D-Major / B-Minor romantic wedding harp & piano ballad
  const TRACK_WEDDING_BARS = [
    {
      pad: [146.83, 220.0, 369.99], // Dmaj (D3, A3, F#4)
      arp: [146.83, 220.0, 293.66, 369.99, 440.0, 369.99],
      melody: [
        { step: 0, freq: 739.99, dur: 2.0, vel: 0.8 },  // F#5
        { step: 3, freq: 880.0, dur: 1.6, vel: 0.76 },  // A5
      ],
    },
    {
      pad: [110.0, 220.0, 329.63], // A/C# (A2, A3, E4)
      arp: [138.59, 220.0, 277.18, 329.63, 440.0, 329.63],
      melody: [
        { step: 0, freq: 659.25, dur: 2.4, vel: 0.74 }, // E5
        { step: 4, freq: 739.99, dur: 1.4, vel: 0.68 }, // F#5
      ],
    },
    {
      pad: [123.47, 185.0, 293.66], // Bm7 (B2, F#3, D4)
      arp: [123.47, 185.0, 246.94, 293.66, 369.99, 293.66],
      melody: [
        { step: 0, freq: 587.33, dur: 2.2, vel: 0.78 }, // D5
        { step: 3, freq: 659.25, dur: 1.7, vel: 0.72 }, // E5
      ],
    },
    {
      pad: [98.0, 196.0, 293.66], // Gmaj7 (G2, G3, D4)
      arp: [196.0, 246.94, 293.66, 369.99, 493.88, 369.99],
      melody: [
        { step: 0, freq: 739.99, dur: 2.8, vel: 0.76 }, // F#5
      ],
    },
    {
      pad: [164.81, 246.94, 329.63], // Em9 (E3, B3, E4)
      arp: [164.81, 246.94, 293.66, 369.99, 440.0, 369.99],
      melody: [
        { step: 0, freq: 783.99, dur: 2.1, vel: 0.74 }, // G5
        { step: 3, freq: 739.99, dur: 1.6, vel: 0.7 },  // F#5
      ],
    },
    {
      pad: [146.83, 220.0, 293.66], // D/F#
      arp: [185.0, 220.0, 293.66, 369.99, 440.0, 369.99],
      melody: [
        { step: 0, freq: 659.25, dur: 1.8, vel: 0.7 },  // E5
        { step: 3, freq: 587.33, dur: 1.8, vel: 0.72 }, // D5
      ],
    },
    {
      pad: [196.0, 246.94, 329.63], // Gmaj9
      arp: [196.0, 246.94, 293.66, 329.63, 440.0, 329.63],
      melody: [
        { step: 0, freq: 493.88, dur: 2.0, vel: 0.68 }, // B4
        { step: 3, freq: 587.33, dur: 1.8, vel: 0.72 }, // D5
      ],
    },
    {
      pad: [110.0, 220.0, 329.63], // Asus4 -> A
      arp: [110.0, 220.0, 293.66, 329.63, 440.0, 329.63],
      melody: [
        { step: 0, freq: 659.25, dur: 2.9, vel: 0.72 }, // E5
      ],
    },
  ];

  const TRACKS = {
    'sozi-dil': {
      title: 'ئاوازی یەکەم — سۆزی دڵ',
      stepDur: 0.52,
      bars: TRACK_WEDDING_BARS,
    },
    'hesti-aram': {
      title: 'ئاوازی دووەم — هەستی ئارام',
      stepDur: 0.56,
      bars: TRACK_CALM_BARS,
    },
  };

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.noiseBuffer = null;
      this.masterGain = null;
      this.musicGain = null;
      this.reverbInput = null;
      this.musicPlaying = false;
      this.cdPlaying = false;
      this.currentTrack = 'sozi-dil';
      this.musicTimer = null;
      this.barIndex = 0;
      this.nextBarTime = 0;
      this.customAudio = null;
      this.listeners = [];
    }

    onCDStateChange(cb) {
      this.listeners.push(cb);
    }

    _emitCDState() {
      let title;
      if (this.currentTrack === 'custom' && this.customAudio && this.customAudio._customName) {
        title = this.customAudio._customName;
      } else if (CUSTOM_SONG_URL && this.currentTrack === 'custom') {
        title = 'گۆرانی تایبەتی مازن & فاتیمە';
      } else {
        title = (TRACKS[this.currentTrack] || TRACKS['sozi-dil']).title;
      }
      const info = {
        playing: this.cdPlaying && !this.muted,
        track: this.currentTrack,
        title,
      };
      this.listeners.forEach((cb) => cb(info));
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 0.88;
        this.masterGain.connect(this.ctx.destination);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.0001;
        this.musicGain.connect(this.masterGain);

        this.noiseBuffer = this._createNoiseBuffer(0.5);
        this.reverbInput = this._createLushDelayBus();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    setMuted(muted) {
      this.muted = Boolean(muted);
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(
          this.muted ? 0 : 0.88,
          this.ctx.currentTime,
          0.06
        );
      }
      if (this.customAudio) {
        this.customAudio.muted = this.muted;
      }
      this._emitCDState();
    }

    _createNoiseBuffer(seconds) {
      const rate = this.ctx.sampleRate;
      const length = Math.floor(rate * seconds);
      const buffer = this.ctx.createBuffer(1, length, rate);
      const data = buffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.96300 * b1 + white * 0.2965164;
        b2 = 0.57000 * b2 + white * 1.0526913;
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.18;
      }
      return buffer;
    }

    _createLushDelayBus() {
      const ctx = this.ctx;
      const input = ctx.createGain();
      input.gain.value = 0.65;

      const d1 = ctx.createDelay(1.0);
      const d2 = ctx.createDelay(1.0);
      d1.delayTime.value = 0.19;
      d2.delayTime.value = 0.31;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1400;

      const fb1 = ctx.createGain();
      const fb2 = ctx.createGain();
      fb1.gain.value = 0.42;
      fb2.gain.value = 0.36;

      input.connect(d1);
      input.connect(d2);
      d1.connect(lp);
      d2.connect(lp);
      lp.connect(fb1);
      lp.connect(fb2);
      fb1.connect(d2);
      fb2.connect(d1);

      lp.connect(this.musicGain);
      return input;
    }

    _playNoiseBurst({ startTime, duration, filterType, freq, q, gain, dest }) {
      const ctx = this.ctx;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = filterType || 'bandpass';
      filter.frequency.setValueAtTime(freq, startTime);
      if (q) filter.Q.setValueAtTime(q, startTime);

      const amp = ctx.createGain();
      amp.gain.setValueAtTime(0.0001, startTime);
      amp.gain.exponentialRampToValueAtTime(gain, startTime + 0.003);
      amp.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      src.connect(filter);
      filter.connect(amp);
      amp.connect(dest || this.masterGain);

      src.start(startTime, Math.random() * 0.15, duration + 0.02);
    }

    _playTone({ startTime, freq, endFreq, duration, type, gain, dest }) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);
      }

      const amp = ctx.createGain();
      amp.gain.setValueAtTime(0.0001, startTime);
      amp.gain.exponentialRampToValueAtTime(gain, startTime + 0.004);
      amp.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(amp);
      amp.connect(dest || this.masterGain);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.03);
    }

    /**
     * Pure physical wooden door knock ("تاقە تاقی دەرگا").
     */
    playDoorKnock(knockIndex) {
      const ctx = this.ensureContext();
      if (!ctx || this.muted) return;

      const t = ctx.currentTime + 0.005;
      const jitter = (Math.random() - 0.5) * 6;
      const intensity = 0.9 + knockIndex * 0.05;

      this._playTone({
        startTime: t,
        freq: 138 + jitter,
        endFreq: 66,
        duration: 0.11,
        type: 'triangle',
        gain: 0.62 * intensity,
      });

      this._playTone({
        startTime: t,
        freq: 235 + jitter * 1.5,
        endFreq: 170,
        duration: 0.08,
        type: 'sine',
        gain: 0.28 * intensity,
      });

      this._playNoiseBurst({
        startTime: t,
        duration: 0.034,
        filterType: 'bandpass',
        freq: 760 + jitter * 4,
        q: 1.9,
        gain: 0.68 * intensity,
      });

      this._playNoiseBurst({
        startTime: t,
        duration: 0.018,
        filterType: 'bandpass',
        freq: 1750,
        q: 2.6,
        gain: 0.34 * intensity,
      });

      this._playNoiseBurst({
        startTime: t + 0.062,
        duration: 0.04,
        filterType: 'lowpass',
        freq: 520,
        q: 0.8,
        gain: 0.12 * intensity,
      });
    }

    playDoorOpenLight() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const t = ctx.currentTime + 0.02;

      if (!this.muted) {
        this._playNoiseBurst({
          startTime: t,
          duration: 0.045,
          filterType: 'bandpass',
          freq: 1750,
          q: 3.2,
          gain: 0.32,
        });
        this._playTone({
          startTime: t + 0.04,
          freq: 460,
          endFreq: 260,
          duration: 0.065,
          type: 'triangle',
          gain: 0.14,
        });
      }

      // Start calm ambient track when the door opens
      this.startRomanticMusic('hesti-aram', t + 0.26, false);
    }

    startRomanticMusic(trackId = 'hesti-aram', startAt, markCdPlaying = false) {
      if (CUSTOM_SONG_URL && markCdPlaying) {
        this._playCustomSong();
        return;
      }

      const ctx = this.ensureContext();
      if (!ctx) return;

      this._stopSynthLoop();
      this.currentTrack = TRACKS[trackId] ? trackId : 'hesti-aram';
      this.musicPlaying = true;
      this.cdPlaying = Boolean(markCdPlaying);

      const t0 = startAt || ctx.currentTime + 0.05;
      this.musicGain.gain.cancelScheduledValues(t0);
      this.musicGain.gain.setValueAtTime(0.0001, t0);
      this.musicGain.gain.exponentialRampToValueAtTime(markCdPlaying ? 0.56 : 0.42, t0 + 1.8);

      this.barIndex = 0;
      this.nextBarTime = t0;

      const track = TRACKS[this.currentTrack];
      const scheduleAhead = () => {
        if (!this.ctx || !this.musicPlaying) return;
        const stepDur = track.stepDur;
        const barDur = stepDur * 6;
        while (this.nextBarTime < this.ctx.currentTime + 2.4) {
          this._scheduleRomanticBar(track.bars[this.barIndex], this.nextBarTime, stepDur);
          this.nextBarTime += barDur;
          this.barIndex = (this.barIndex + 1) % track.bars.length;
        }
      };

      scheduleAhead();
      this.musicTimer = setInterval(scheduleAhead, 850);
      this._emitCDState();
    }

    _stopSynthLoop() {
      this.musicPlaying = false;
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
      if (this.musicGain && this.ctx) {
        this.musicGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.12);
      }
    }

    pauseCDMusic() {
      if (this.customAudio) {
        this.customAudio.pause();
      }
      this._stopSynthLoop();
      this.cdPlaying = false;
      this._emitCDState();
    }

    toggleCDMusic(preferredTrack) {
      if (this.muted) {
        this.setMuted(false);
      }
      if (this.cdPlaying) {
        this.pauseCDMusic();
        return false;
      }
      const trackToPlay =
        preferredTrack ||
        (this.currentTrack === 'hesti-aram' ? 'sozi-dil' : this.currentTrack);
      if (this.currentTrack === 'custom' && this.customAudio) {
        this._stopSynthLoop();
        this.customAudio.muted = this.muted;
        this.customAudio.play().catch(() => {});
        this.cdPlaying = true;
        this._emitCDState();
      } else if (CUSTOM_SONG_URL) {
        this.currentTrack = 'custom';
        this._playCustomSong();
      } else {
        this.startRomanticMusic(trackToPlay, null, true);
      }
      return true;
    }

    selectCDTrack(trackId) {
      if (!TRACKS[trackId]) return;
      this.currentTrack = trackId;
      if (this.customAudio) {
        this.customAudio.pause();
      }
      this.startRomanticMusic(trackId, null, true);
    }

    _playCustomSong() {
      this._stopSynthLoop();
      if (!this.customAudio) {
        this.customAudio = new Audio(CUSTOM_SONG_URL);
        this.customAudio.loop = true;
      }
      this.customAudio.muted = this.muted;
      this.customAudio.play().catch(() => {
        // Fallback to built-in track if custom MP3 fails to load
        this.startRomanticMusic('sozi-dil', null, true);
      });
      this.cdPlaying = true;
      this._emitCDState();
    }

    loadLocalAudioFile(file) {
      if (!file) return;
      this._stopSynthLoop();
      if (this.customAudio) {
        this.customAudio.pause();
        if (this.customAudio._objectUrl) {
          URL.revokeObjectURL(this.customAudio._objectUrl);
        }
      }
      const objectUrl = URL.createObjectURL(file);
      this.customAudio = new Audio(objectUrl);
      this.customAudio._objectUrl = objectUrl;
      this.customAudio._customName = file.name.replace(/\.[^/.]+$/, '');
      this.customAudio.loop = true;
      this.customAudio.muted = this.muted;
      this.customAudio.play().catch(() => {});
      this.cdPlaying = true;
      this.currentTrack = 'custom';
      this._emitCDState();
    }

    _scheduleRomanticBar(bar, barStart, stepDur) {
      const barDur = stepDur * 6;

      bar.pad.forEach((freq) => {
        this._playWarmStringNote(freq, barStart, barDur + 0.8, 0.055);
      });

      bar.arp.forEach((freq, idx) => {
        const microTiming = (Math.random() - 0.5) * 0.014;
        const vel = idx === 0 ? 0.14 : 0.09 + (idx % 2) * 0.015;
        this._playFeltPianoNote(freq, barStart + idx * stepDur + microTiming, 2.4, vel);
      });

      bar.melody.forEach((m) => {
        this._playFeltPianoNote(
          m.freq,
          barStart + m.step * stepDur,
          m.dur + 0.7,
          m.vel * 0.18
        );
      });
    }

    _playFeltPianoNote(freq, startTime, duration, volume) {
      const ctx = this.ctx;
      const oscMain = ctx.createOscillator();
      const oscWarm = ctx.createOscillator();
      oscMain.type = 'triangle';
      oscWarm.type = 'sine';
      oscMain.frequency.setValueAtTime(freq, startTime);
      oscWarm.frequency.setValueAtTime(freq * 2, startTime);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(2200, freq * 4.5), startTime);
      filter.frequency.exponentialRampToValueAtTime(Math.max(260, freq * 1.4), startTime + duration * 0.7);

      const amp = ctx.createGain();
      amp.gain.setValueAtTime(0.0001, startTime);
      amp.gain.linearRampToValueAtTime(volume, startTime + 0.032);
      amp.gain.exponentialRampToValueAtTime(volume * 0.42, startTime + 0.45);
      amp.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.value = 0.22;

      oscMain.connect(filter);
      oscWarm.connect(overtoneGain);
      overtoneGain.connect(filter);

      filter.connect(amp);
      amp.connect(this.musicGain);
      amp.connect(this.reverbInput);

      oscMain.start(startTime);
      oscWarm.start(startTime);
      oscMain.stop(startTime + duration + 0.06);
      oscWarm.stop(startTime + duration + 0.06);
    }

    _playWarmStringNote(freq, startTime, duration, volume) {
      const ctx = this.ctx;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq * 0.9985, startTime);
      osc2.frequency.setValueAtTime(freq * 1.0015, startTime);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(720, startTime);

      const amp = ctx.createGain();
      amp.gain.setValueAtTime(0.0001, startTime);
      amp.gain.linearRampToValueAtTime(volume, startTime + 0.95);
      amp.gain.setValueAtTime(volume, startTime + Math.max(1.0, duration - 1.1));
      amp.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(amp);
      amp.connect(this.musicGain);
      amp.connect(this.reverbInput);

      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + duration + 0.1);
      osc2.stop(startTime + duration + 0.1);
    }

    playLockOpen() {
      const ctx = this.ensureContext();
      if (!ctx || this.muted) return;
      const t = ctx.currentTime + 0.01;

      [0, 0.065].forEach((offset, idx) => {
        this._playNoiseBurst({
          startTime: t + offset,
          duration: 0.032,
          filterType: 'highpass',
          freq: 2100 + idx * 600,
          q: 2.0,
          gain: 0.3,
        });
        this._playTone({
          startTime: t + offset,
          freq: 1850 + idx * 450,
          endFreq: 1100,
          duration: 0.075,
          type: 'sine',
          gain: 0.07,
        });
      });

      this._playNoiseBurst({
        startTime: t + 0.26,
        duration: 0.45,
        filterType: 'bandpass',
        freq: 1450,
        q: 1.1,
        gain: 0.14,
      });
    }

    playSparkle() {
      const ctx = this.ensureContext();
      if (!ctx || this.muted) return;
      const t = ctx.currentTime + 0.01;
      const notes = [698.46, 880.0, 1046.5];
      notes.forEach((freq, i) => {
        this._playFeltPianoNote(freq, t + i * 0.09, 1.3, 0.07);
      });
    }
  }

  global.SoundEngine = new SoundEngine();
})(window);
