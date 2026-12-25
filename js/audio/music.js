/* Musik latar — beda untuk LOBI (menu/toko) dan PERMAINAN.
   Daftar file ada di js/core/config.js:
     Tetris.MUSIC_LOBBY  = musik lobi       (kosong/tidak ada -> musik bawaan yang tenang)
     Tetris.MUSIC_FILES  = musik permainan  (kosong/gagal    -> "Korobeiniki" bawaan)
   Di dalam permainan tempo naik sedikit seiring level. */
Tetris.music = {
  muted: false, started: false, scene: null, want: 'lobby', level: 1,
  ctx: null, master: null, bus: null, audio: null, idx: 0, timer: null, loopEnd: 0,

  init() {
    try { this.muted = localStorage.getItem('ripta-muted') === '1'; } catch (e) {}
    Tetris.$('mute').onclick = () => this.toggle();
    this.paint();
    const go = () => { removeEventListener('pointerdown', go); removeEventListener('keydown', go); this.start(); };
    addEventListener('pointerdown', go); addEventListener('keydown', go);   // browser butuh interaksi dulu
  },

  paint() { Tetris.$('mute').textContent = this.muted ? '♪✕' : '♪'; },

  toggle() {
    this.muted = !this.muted;
    try { localStorage.setItem('ripta-muted', this.muted ? '1' : '0'); } catch (e) {}
    if (this.audio) this.audio.muted = this.muted;
    this.applyVolume();
    this.paint();
  },

  // Volume musik dari Pengaturan (70% = volume bawaan)
  applyVolume() {
    const f = Tetris.settings.data.vMusic / 70;
    if (this.audio) this.audio.volume = Math.min(1, .35 * f);
    if (this.master) this.master.gain.value = this.muted ? 0 : f;
  },

  start() { this.started = true; this.play(this.want); },

  files(scene) { return (scene === 'lobby' ? Tetris.MUSIC_LOBBY : Tetris.MUSIC_FILES) || []; },

  // Ganti suasana: 'lobby' atau 'game'
  play(scene) {
    this.want = scene;
    if (!this.started || this.scene === scene) return;
    this.stopCurrent();
    this.scene = scene; this.idx = 0;
    if (this.files(scene).length) this.playFile(); else this.playSynth();
  },

  stopCurrent() {
    if (this.audio) { this.audio.onended = this.audio.onerror = null; this.audio.pause(); this.audio = null; }
    clearInterval(this.timer); this.timer = null;
    if (this.bus) {
      const b = this.bus; b.gain.setTargetAtTime(0, this.ctx.currentTime, .08);
      setTimeout(() => b.disconnect(), 600); this.bus = null;
    }
  },

  // Tempo naik sedikit tiap level (maksimal +15%)
  setLevel(lvl) {
    this.level = lvl;
    if (this.audio && this.scene === 'game') this.audio.playbackRate = 1 + Math.min(.1, (lvl - 1) * .01);
  },
  bpm() { return this.scene === 'game' ? 150 * (1 + Math.min(.15, (this.level - 1) * .012)) : 92; },

  /* ----- File musik ----- */
  playFile() {
    const list = this.files(this.scene), scene = this.scene;
    const a = this.audio = new Audio(list[this.idx]);
    a.volume = Math.min(1, .35 * Tetris.settings.data.vMusic / 70); a.muted = this.muted; a.loop = list.length === 1;
    a.onended = () => { this.idx = (this.idx + 1) % list.length; this.playFile(); };
    a.onerror = () => { this.audio = null; if (this.scene === scene) this.playSynth(); };   // file belum ada -> bawaan
    a.play().catch(() => {});
    this.setLevel(this.level);
  },

  /* ----- Musik bawaan (sintesis) ----- */
  playSynth() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!this.ctx) {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : Tetris.settings.data.vMusic / 70;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    clearInterval(this.timer);
    this.bus = this.ctx.createGain(); this.bus.connect(this.master);
    const song = this.songs[this.scene];
    this.loopEnd = this.ctx.currentTime + .15;
    this.timer = setInterval(() => {
      if (this.ctx.currentTime > this.loopEnd - 1) {
        const B = 60 / this.bpm();
        this.loopEnd += song.call(this, this.loopEnd, B) * B;
      }
    }, 250);
  },

  note(midi, t, dur, type, vol) {
    if (!midi || !this.bus) return;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01);
    g.gain.setValueAtTime(vol, t + dur * .75); g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + dur + .02);
  },

  songs: {
    // PERMAINAN: "Korobeiniki" (lagu rakyat Rusia, domain publik) — 8 birama, 32 ketukan
    game(t0, B) {
      const lead = [[76,1],[71,.5],[72,.5],[74,1],[72,.5],[71,.5],[69,1],[69,.5],[72,.5],[76,1],[74,.5],[72,.5],
        [71,1.5],[72,.5],[74,1],[76,1],[72,1],[69,1],[69,2],
        [74,1.5],[77,.5],[81,1],[79,.5],[77,.5],[76,1.5],[72,.5],[76,1],[74,.5],[72,.5],
        [71,1],[71,.5],[72,.5],[74,1],[76,1],[72,1],[69,1],[69,2]];
      const roots = [40, 45, 40, 45, 50, 48, 40, 45];
      let t = 0;
      lead.forEach(([n, d]) => { this.note(n, t0 + t * B, d * B * .95, 'square', .05); t += d; });
      roots.forEach((r, bar) => {
        for (let i = 0; i < 8; i++) this.note(r + (i % 2 ? 19 : 12), t0 + (bar * 4 + i * .5) * B, .45 * B, 'triangle', .09);
      });
      return 32;
    },

    // LOBI: progresi Am - F - C - G, tenang dan santai — 8 birama, 32 ketukan
    lobby(t0, B) {
      const chords = [[57,60,64],[53,57,60],[55,60,64],[55,59,62]];
      const arp = [0, 1, 2, 1, 0, 1, 2, 1];
      for (let bar = 0; bar < 8; bar++) {
        const ch = chords[bar % 4], t = t0 + bar * 4 * B;
        ch.forEach(n => this.note(n - 12, t, 4 * B, 'sine', .03));                       // pad
        this.note(ch[0] - 24, t, 2 * B, 'sine', .08); this.note(ch[0] - 24, t + 2 * B, 2 * B, 'sine', .07);   // bass
        arp.forEach((k, i) => this.note(ch[k] + (i % 4 === 2 ? 12 : 0), t + i * .5 * B, .6 * B, 'triangle', .05));
      }
      const mel = [[76,2],[72,1],[74,1],[69,3],[0,1],[72,2],[76,1],[74,1],[71,3],[0,1],
        [76,1],[79,1],[76,1],[74,1],[72,2],[69,2],[67,1],[72,1],[74,1],[76,1],[74,3],[0,1]];
      let m = 0;
      mel.forEach(([n, d]) => { this.note(n, t0 + m * B, d * B * .9, 'sine', .06); m += d; });
      return 32;
    }
  }
};
