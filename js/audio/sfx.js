/* Efek suara (dibuat dengan WebAudio, tanpa file). Ikut mati saat tombol ♪ dimatikan.
   Tetris.sfx.play('clear', jumlahBaris) | 'drop' | 'attack' | 'hit' | 'win' | 'over' */
Tetris.sfx = {
  ctx: null, out: null,

  get() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.out = this.ctx.createGain(); this.out.gain.value = .5; this.out.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },

  tone(f, t, d, type, vol, to) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(this.out); o.start(t); o.stop(t + d + .02);
  },

  play(name, n) {
    if (Tetris.music.muted) return;
    const c = this.get(); if (!c) return;
    this.out.gain.value = .5 * Tetris.settings.data.vSfx / 80;                // volume dari Pengaturan
    const t = c.currentTime;
    switch (name) {
      case 'drop':   this.tone(140, t, .09, 'square', .22, 55); break;
      case 'clear': {                                          // naik nada; makin banyak baris makin meriah
        const steps = [1, 1.25, 1.5, 2, 2.5, 3].slice(0, n === 4 ? 6 : n + 1);
        steps.forEach((s, i) => this.tone(523 * s, t + i * .06, .16, 'square', .13));
        if (n === 4) this.tone(1046, t + .38, .5, 'triangle', .12);
        break;
      }
      case 'attack': this.tone(1100, t, .28, 'sawtooth', .1, 180); this.tone(700, t + .08, .25, 'square', .07, 120); break;
      case 'hit':    this.tone(220, t, .35, 'sawtooth', .16, 50); this.tone(90, t, .3, 'square', .14, 40); break;
      case 'special': [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, t + i * .07, .2, 'triangle', .14)); break;
      case 'pc':      [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => this.tone(f, t + i * .08, .3, 'square', .12)); this.tone(2093, t + .5, .6, 'triangle', .1); break;
      case 'win':    [523, 659, 784, 1046].forEach((f, i) => this.tone(f, t + i * .12, .25, 'square', .12)); break;
      case 'over':   [392, 330, 262, 196].forEach((f, i) => this.tone(f, t + i * .16, .3, 'triangle', .16)); break;
    }
  }
};
