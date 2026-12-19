/* Toko: beli item dengan koin (10 koin per baris yang dihancurkan).
   Data item ada di js/core/items.js, penyimpanan di js/core/save.js */
Tetris.features.shop = (function () {
  const $ = Tetris.$;
  const TABS = [['theme', 'LATAR'], ['block', 'BALOK'], ['fx', 'EFEK'], ['frame', 'KOTAK']];
  let root, tab = 'theme', raf = 0, last = 0, cards = {};

  function build() {
    root = document.createElement('section');
    root.id = 'shop'; root.className = 'screen hide';
    root.innerHTML = `
      <div class="shop-box">
        <div class="shop-head"><h2>TOKO</h2><div class="coins">◎ <b id="shop-coins">0</b></div></div>
        <div class="tabs" id="shop-tabs"></div>
        <div class="items" id="shop-items"></div>
        <button class="btn back" id="shop-back">← Kembali</button>
      </div>`;
    document.body.appendChild(root);
    $('shop-back').onclick = stop;
    $('shop-tabs').innerHTML = TABS.map(([id, t]) => `<button data-tab="${id}">${t}</button>`).join('');
    $('shop-tabs').querySelectorAll('button').forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !root.classList.contains('hide')) stop(); });
  }

  function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  function preview(cat, it, box) {
    if (cat === 'theme') {
      const v = it.vars;
      box.innerHTML = `<div class="swatch" style="background:linear-gradient(180deg,${v['--bg2']},${v['--bg3']});border-color:${v['--neon']}"><i style="background:${v['--neon']}"></i></div>`;
    } else if (cat === 'block') {
      const c = canvas(128, 32), g = c.getContext('2d');
      for (let i = 0; i < 4; i++) Tetris.render.cell(g, 2 + i * 31, 1, 30, Tetris.COLORS[i], 1, it.id);
      box.appendChild(c);
    } else if (cat === 'fx') {
      const c = canvas(120, 36); c.title = 'Klik untuk mencoba';
      const row = Array.from({ length: 10 }, (_, i) => i % 7 + 1);
      cards[it.id] = { g: c.getContext('2d'), list: [], row };
      c.onclick = () => Tetris.fx.add(cards[it.id].list, [1], [row], it.id, 12);
      box.appendChild(c);
      drawFx(cards[it.id]);
    } else {
      box.innerHTML = `<div class="fprev fr-${it.id}"><div></div></div>`;
    }
  }

  function drawFx(card) {
    const g = card.g; g.clearRect(0, 0, 120, 36);
    if (!card.list.length) card.row.forEach((v, i) => Tetris.render.cell(g, i * 12, 12, 12, Tetris.render.color(v), 1, 'flat'));
    Tetris.fx.draw(g, card.list);
  }

  function render() {
    const S = Tetris.save;
    $('shop-coins').textContent = S.data.coins;
    $('shop-tabs').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    const wrap = $('shop-items'); wrap.innerHTML = ''; cards = {};
    Tetris.ITEMS[tab].forEach(it => {
      const owned = S.owns(tab, it.id), eq = S.data.equip[tab] === it.id;
      const el = document.createElement('div');
      el.className = 'card' + (eq ? ' eq' : '');
      el.innerHTML = `<div class="prev"></div><div class="nm">${it.name}</div><div class="pr">${it.price ? '◎ ' + it.price : 'GRATIS'}</div>`;
      preview(tab, it, el.firstChild);
      const btn = document.createElement('button');
      btn.className = 'btn';
      btn.textContent = eq ? 'Dipakai ✓' : owned ? 'Pakai' : S.data.coins >= it.price ? 'Beli' : 'Koin kurang';
      btn.disabled = eq || (!owned && S.data.coins < it.price);
      btn.onclick = () => {
        const wasOwned = owned;
        if (!wasOwned && !S.buy(tab, it)) return;
        S.equip(tab, it.id);
        if (tab === 'theme') Tetris.theme.apply(it.id);
        Tetris.ui.toast(wasOwned ? 'Dipakai: ' + it.name : 'Dibeli & dipakai: ' + it.name);
        render();
      };
      el.appendChild(btn);
      wrap.appendChild(el);
    });
  }

  function loop(t) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(100, t - last); last = t;
    for (const id in cards) { Tetris.fx.step(cards[id].list, dt); drawFx(cards[id]); }
  }

  function start() {
    if (!root) build();
    $('menu').classList.add('hide');
    root.classList.remove('hide');
    render();
    last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  function stop() {
    cancelAnimationFrame(raf);
    root.classList.add('hide');
    Tetris.menu.show();
  }

  return { start, stop };
})();
