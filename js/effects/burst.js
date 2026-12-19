/* Efek ledakan pixel saat tombol diklik */
Tetris.burst = {
  spawn(x, y) {
    for (let i = 0; i < 10; i++) {
      const s = document.createElement('span');
      s.className = 'spark';
      const angle = Math.random() * 6.28, dist = 30 + Math.random() * 40;
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      s.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
      s.style.setProperty('--dy', Math.sin(angle) * dist + 'px');
      s.style.background = Tetris.COLORS[i % 7];
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 650);
    }
  },

  init() {
    document.addEventListener('click', e => {
      const btn = e.target.closest('.btn');
      if (!btn) return;
      let x = e.clientX, y = e.clientY;
      if (!x && !y) { // klik lewat keyboard (Enter) -> pakai tengah tombol
        const r = btn.getBoundingClientRect();
        x = r.left + r.width / 2;
        y = r.top + r.height / 2;
      }
      this.spawn(x, y);
    });
  }
};
