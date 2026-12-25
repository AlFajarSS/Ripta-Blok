/* Layar Pengaturan: ubah tombol, kecepatan tombol tahan, tampilan, dan volume. */
Tetris.features.settings = (function () {
  const $ = Tetris.$, S = Tetris.settings;
  let root, capture = null;                                    // capture = {action, slot} saat menunggu tombol baru

  const SLIDERS = [
    ['das', 'Jeda awal geser (ms)', 60, 300, 10], ['arr', 'Kecepatan geser berulang (ms)', 20, 120, 5],
    ['sdr', 'Kecepatan turun berulang (ms)', 10, 100, 5], ['next', 'Jumlah balok berikutnya', 1, 5, 1]
  ];
  const TOGGLES = [['ghost', 'Bayangan balok'], ['grid', 'Garis kotak papan']];
  const VOLUMES = [['vMusic', 'Volume musik'], ['vSfx', 'Volume efek suara']];

  function build() {
    root = document.createElement('section');
    root.id = 'settings'; root.className = 'screen hide';
    root.innerHTML = `
      <div class="set-box">
        <h2>PENGATURAN</h2>
        <h4>TOMBOL</h4>
        <p class="muted">Klik kotak lalu tekan tombol baru. Backspace menghapus, Esc membatalkan. Esc selalu bisa dipakai untuk jeda.</p>
        <div id="set-keys"></div>
        <h4>KECEPATAN TOMBOL TAHAN</h4><div id="set-speed"></div>
        <h4>TAMPILAN</h4><div id="set-view"></div>
        <h4>SUARA</h4><div id="set-sound"></div>
        <button class="btn" id="set-reset">Kembalikan Bawaan</button>
        <button class="btn back" id="set-back">← Kembali</button>
      </div>`;
    document.body.appendChild(root);
    $('set-back').onclick = stop;
    $('set-reset').onclick = () => { S.reset(); Tetris.music.applyVolume(); render(); Tetris.ui.toast('Pengaturan dikembalikan'); };

    // Menangkap tombol baru (fase capture agar tidak diproses handler lain)
    document.addEventListener('keydown', e => {
      if (!root || root.classList.contains('hide')) return;
      if (capture) {
        e.preventDefault(); e.stopPropagation();
        const k = S.norm(e);
        if (k !== 'Escape') S.setKey(capture.action, capture.slot, (k === 'Backspace' || k === 'Delete') ? null : k);
        capture = null; renderKeys();
      } else if (e.key === 'Escape') stop();
    }, true);
  }

  function row(label) {
    const r = document.createElement('div'); r.className = 'set-row';
    const n = document.createElement('span'); n.className = 'nm'; n.textContent = label; r.appendChild(n);
    return r;
  }

  function renderKeys() {
    const box = $('set-keys'); box.innerHTML = '';
    S.ACTIONS.forEach(([a, name]) => {
      const r = row(name);
      [0, 1].forEach(slot => {
        const b = document.createElement('button'); b.className = 'keybtn';
        const waiting = capture && capture.action === a && capture.slot === slot;
        b.textContent = waiting ? 'Tekan…' : S.label(S.data.keys[a][slot]);
        if (waiting) b.classList.add('wait');
        b.onclick = () => { capture = { action: a, slot }; renderKeys(); };
        r.appendChild(b);
      });
      box.appendChild(r);
    });
  }

  function slider(box, key, label, min, max, step, unit, onInput, onChange) {
    const r = row(label), inp = document.createElement('input'), val = document.createElement('span');
    inp.type = 'range'; inp.min = min; inp.max = max; inp.step = step; inp.value = S.data[key];
    val.className = 'val'; val.textContent = S.data[key] + unit;
    inp.oninput = () => { S.data[key] = +inp.value; val.textContent = inp.value + unit; if (onInput) onInput(); };
    inp.onchange = () => { S.save(); if (onChange) onChange(); };
    r.append(inp, val); box.appendChild(r);
  }

  function render() {
    renderKeys();
    const sp = $('set-speed'); sp.innerHTML = '';
    SLIDERS.filter(s => s[0] !== 'next').forEach(([k, l, mn, mx, st]) => slider(sp, k, l, mn, mx, st, ' ms'));
    const vw = $('set-view'); vw.innerHTML = '';
    TOGGLES.forEach(([k, l]) => {
      const r = row(l), b = document.createElement('button');
      b.className = 'keybtn'; b.textContent = S.data[k] ? 'AKTIF' : 'MATI';
      b.onclick = () => { S.data[k] = !S.data[k]; S.save(); b.textContent = S.data[k] ? 'AKTIF' : 'MATI'; };
      r.appendChild(b); vw.appendChild(r);
    });
    slider(vw, 'next', 'Jumlah balok berikutnya', 1, 5, 1, '');
    const sd = $('set-sound'); sd.innerHTML = '';
    slider(sd, 'vMusic', 'Volume musik', 0, 100, 5, '%', () => Tetris.music.applyVolume());
    slider(sd, 'vSfx', 'Volume efek suara', 0, 100, 5, '%', null, () => Tetris.sfx.play('clear', 1));
  }

  function start() {
    if (!root) build();
    capture = null;
    $('menu').classList.add('hide');
    root.classList.remove('hide');
    render();
  }
  function stop() { capture = null; root.classList.add('hide'); Tetris.menu.show(); }

  return { start, stop };
})();
