/* Layar loading: progress bar + tips, lalu memanggil onDone */
Tetris.loading = {
  tips: [
    'Hancurkan banyak baris sekaligus untuk mengisi bar skill lebih cepat.',
    'Gunakan A/D atau panah kiri/kanan untuk menggeser balok.',
    'Tekan W atau panah atas untuk memutar balok.',
    'Di mode Bot, makin tinggi kesulitan makin jago lawanmu.'
  ],

  start(onDone) {
    const fill = Tetris.$('fill'), pct = Tetris.$('pct');
    Tetris.$('tip').textContent = this.tips[Math.floor(Math.random() * this.tips.length)];

    let value = 0;
    const timer = setInterval(() => {
      value = Math.min(100, value + Math.random() * 9 + 2);
      fill.style.width = value + '%';
      pct.textContent = Math.floor(value) + '%';
      if (value >= 100) {
        clearInterval(timer);
        setTimeout(onDone, 400);
      }
    }, 120);
  }
};
