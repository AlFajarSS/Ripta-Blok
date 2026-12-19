/* Dekorasi: balok-balok jatuh di latar + deretan balok warna di atas judul */
Tetris.background = {
  init() {
    const fall = Tetris.$('fall');
    for (let n = 0; n < 14; n++) {
      const piece = document.createElement('div');
      piece.className = 'piece';
      const shape = Tetris.SHAPES[n % 7], color = Tetris.COLORS[n % 7];
      shape.forEach(([x, y]) => {
        const cell = document.createElement('i');
        cell.style.left = x * 16 + 'px';
        cell.style.top = y * 16 + 'px';
        cell.style.background = color;
        piece.appendChild(cell);
      });
      piece.style.left = Math.random() * 95 + '%';
      piece.style.animationDuration = 12 + Math.random() * 14 + 's';
      piece.style.animationDelay = -Math.random() * 20 + 's';
      fall.appendChild(piece);
    }

    ['lb', 'mb'].forEach(id => {
      const row = Tetris.$(id);
      Tetris.COLORS.forEach(c => {
        const b = document.createElement('b');
        b.style.background = c;
        row.appendChild(b);
      });
    });
  }
};
