/* Pengaturan pemain (disimpan di localStorage): tombol, kecepatan tombol tahan, tampilan, volume. */
Tetris.settings = {
  KEY: 'ripta-settings',
  // Tiap aksi punya 2 slot tombol. Esc selalu bisa dipakai untuk jeda/menu.
  DEFAULT_KEYS: {
    left: ['a', 'ArrowLeft'], right: ['d', 'ArrowRight'], down: ['s', 'ArrowDown'],
    rotate: ['w', 'ArrowUp'], rotateL: ['z', 'Control'], drop: [' ', null], hold: ['c', 'Shift'], pause: ['p', null]
  },
  ACTIONS: [['left', 'Geser kiri'], ['right', 'Geser kanan'], ['down', 'Turun cepat'], ['rotate', 'Putar searah jarum jam'],
    ['rotateL', 'Putar berlawanan'], ['drop', 'Jatuhkan langsung'], ['hold', 'Simpan balok (Tahan)'], ['pause', 'Jeda']],
  data: null,

  defaults() {
    return { das: 150, arr: 50, sdr: 40,                      // ms: jeda awal, geser berulang, turun berulang
      ghost: true, grid: true, next: 3,                       // bayangan, garis kotak, jumlah balok berikutnya
      vMusic: 70, vSfx: 80,                                   // volume (%)
      keys: JSON.parse(JSON.stringify(this.DEFAULT_KEYS)) };
  },
  load() {
    this.data = this.defaults();
    try {
      const d = JSON.parse(localStorage.getItem(this.KEY));
      if (!d) return;
      ['das', 'arr', 'sdr', 'next', 'vMusic', 'vSfx'].forEach(k => { if (typeof d[k] === 'number') this.data[k] = d[k]; });
      ['ghost', 'grid'].forEach(k => { if (typeof d[k] === 'boolean') this.data[k] = d[k]; });
      if (d.keys) for (const a in this.data.keys) if (Array.isArray(d.keys[a])) this.data.keys[a] = [d.keys[a][0] || null, d.keys[a][1] || null];
    } catch (e) {}
  },
  save() { try { localStorage.setItem(this.KEY, JSON.stringify(this.data)); } catch (e) {} },
  reset() { this.data = this.defaults(); this.save(); },

  norm(e) { return e.key.length === 1 ? e.key.toLowerCase() : e.key; },
  action(key) { const k = this.data.keys; for (const a in k) if (k[a].includes(key)) return a; return null; },
  setKey(action, slot, key) {                                  // tombol yang sama di aksi lain otomatis dilepas
    const k = this.data.keys;
    if (key) for (const a in k) k[a] = k[a].map(v => (v === key ? null : v));
    k[action][slot] = key; this.save();
  },
  label(key) {
    if (!key) return '—';
    const m = { ' ': 'SPASI', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Control: 'CTRL', Shift: 'SHIFT', Enter: 'ENTER', Tab: 'TAB' };
    return m[key] || key.toUpperCase();
  },
  labels(action) { const l = this.data.keys[action].filter(Boolean).map(k => this.label(k)); return l.length ? l.join('/') : '—'; }
};
Tetris.settings.load();
