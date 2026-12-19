/* Musik latar.
   1) Jika ada file di Tetris.MUSIC_FILES (folder assets/audio/music), file itu dimainkan.
   2) Jika tidak ada / gagal dimuat, dimainkan musik chiptune bawaan (lagu rakyat Rusia
      "Korobeiniki", domain publik) yang dibuat langsung dengan WebAudio. */
Tetris.music = {
  muted: false, started: false, ctx: null, master: null, audio: null, idx: 0, timer: null, loopEnd: 0,
  BPM: 150,

  init() {
    try { this.muted = localStorage.getItem('ripta-muted') === '1'; } catch (e) {}
    const btn = Tetris.$('mute');
    btn.onclick = () => this.toggle();
    this.paint();
    const go = () => { this.start(); removeEventListener('pointerdown', go); removeEventListener('keydown', go); };
    addEventListener('pointerdown', go); addEventListener('keydown', go);   // browser butuh interaksi dulu
  },

  paint() { Tetris.$('mute').textContent = this.muted ? '♪✕' : '♪'; },

  toggle() {
    this.muted = !this.muted;
    try { localStorage.setItem('ripta-muted', this.muted ? '1' : '0'); } catch (e) {}
    if (this.audio) this.audio.muted = this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 1;
    this.paint();
  },

  start() {
    if (this.started) return;
    this.started = true;
    if (Tetris.MUSIC_FILES.length) this.playFile(); else this.playSynth();
  },

  /* ----- File musik ----- */
  playFile() {
    const a = this.audio = new Audio(Tetris.MUSIC_FILES[this.idx]);
    a.volume = .35; a.muted = this.muted;
    a.loop = Tetris.MUSIC_FILES.length === 1;
    a.onended = () => { this.idx = (this.idx + 1) % Tetris.MUSIC_FILES.length; this.playFile(); };
    a.onerror = () => { this.audio = null; this.playSynth(); };   // file belum ada -> musik bawaan
    a.play().catch(() => {});
  },

  /* ----- Musik bawaan (sintesis) ----- */
  playSynth() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 1;
    this.master.connect(this.ctx.destination);
    this.loopEnd = this.ctx.currentTime + .15;
    this.timer = setInterval(() => {
      if (this.ctx.currentTime > this.loopEnd - 1) { this.schedule(this.loopEnd); this.loopEnd += 32 * 60 / this.BPM; }
    }, 250);
  },

  note(midi, t, dur, type, vol) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01);
    g.gain.setValueAtTime(vol, t + dur * .75); g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + .02);
  },

  schedule(t0) {
    const B = 60 / this.BPM;
    // [nada MIDI, panjang dalam ketukan] — 8 birama (32 ketukan)
    const lead = [[76,1],[71,.5],[72,.5],[74,1],[72,.5],[71,.5],[69,1],[69,.5],[72,.5],[76,1],[74,.5],[72,.5],
      [71,1.5],[72,.5],[74,1],[76,1],[72,1],[69,1],[69,2],
      [74,1.5],[77,.5],[81,1],[79,.5],[77,.5],[76,1.5],[72,.5],[76,1],[74,.5],[72,.5],
      [71,1],[71,.5],[72,.5],[74,1],[76,1],[72,1],[69,1],[69,2]];
    const roots = [40, 45, 40, 45, 50, 48, 40, 45];             // nada bass tiap birama
    let t = 0;
    lead.forEach(([n, d]) => { this.note(n, t0 + t * B, d * B * .95, 'square', .05); t += d; });
    roots.forEach((root, bar) => {
      for (let i = 0; i < 8; i++) this.note(root + (i % 2 ? 19 : 12), t0 + (bar * 4 + i * .5) * B, .45 * B, 'triangle', .09);
    });
  }
};
