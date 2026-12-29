/* Tutorial: 5 halaman (tujuan, tombol, mode, serangan batu, koin & toko).
   Untuk mengubah isi, edit teks di PAGES di bawah. */
Tetris.features.tutorial = (function () {
  const $ = Tetris.$;
  let root, page = 0;

  const PAGES = [
    { title: '1. Tujuan', html: `
      <p>Susun balok yang jatuh supaya membentuk <b>baris penuh tanpa celah</b>. Baris penuh akan hancur dan memberi skor serta <b>koin</b>.</p>
      <p>Permainan berakhir jika tumpukan balok mencapai bagian atas papan.</p>
      <canvas data-demo="pieces" width="462" height="64"></canvas>
      <p>Ada 7 jenis balok yang keluar <b>acak murni</b>, jadi urutannya sulit ditebak. Saat balok sudah menyentuh dasar, ada <b>jeda singkat</b> sebelum terkunci (balok meredup). Manfaatkan untuk menggeser atau memutarnya.</p>` },

    { title: '2. Tombol', html: `
      <table class="keytable">
        <tr><td><kbd>A</kbd><kbd>D</kbd> atau <kbd>←</kbd><kbd>→</kbd></td><td>Geser balok kiri / kanan</td></tr>
        <tr><td><kbd>W</kbd> atau <kbd>↑</kbd></td><td>Putar searah jarum jam</td></tr>
        <tr><td><kbd>Z</kbd> atau <kbd>CTRL</kbd></td><td>Putar berlawanan arah</td></tr>
        <tr><td><kbd>S</kbd> atau <kbd>↓</kbd></td><td>Turun lebih cepat</td></tr>
        <tr><td><kbd>SPASI</kbd></td><td>Jatuhkan balok langsung</td></tr>
        <tr><td><kbd>C</kbd> atau <kbd>SHIFT</kbd></td><td>Simpan balok (Tahan), sekali per balok</td></tr>
        <tr><td><kbd>P</kbd> atau <kbd>ESC</kbd></td><td>Jeda</td></tr>
      </table>
      <p>Di layar sentuh, tombol kontrol muncul di bawah papan. Semua tombol, kecepatan geser saat ditahan, bayangan balok, jumlah balok berikutnya, dan volume bisa diubah di menu <b>Pengaturan</b>.</p>` },

    { title: '3. Mode Permainan', html: `
      <p><b>Solo</b> — main sendiri dan kejar rekor. Pilih tingkat: <b>Santai</b> (kecepatan tetap), <b>Mudah</b> (makin cepat, pelan), <b>Sulit</b> (makin cepat, lebih cepat dari Mudah), atau <b>Extreme</b> (sangat cepat). Rekor dicatat terpisah tiap tingkat.</p>
      <p><b>Lawan Bot</b> — pilih tingkat kesulitan: <b>Mudah, Sedang, Sulit, Master</b>. Makin tinggi, bot makin cepat dan makin jarang salah menaruh balok. Urutan balok untukmu juga makin sulit ditebak (lihat kotak <b>ACAK</b>).</p>
      <p>Kamu menang jika tumpukan bot penuh lebih dulu. Kamu kalah jika tumpukanmu yang penuh lebih dulu.</p>
      <p><b>Bermain Bersama</b> — lawan pemain asli (<b>2 sampai 6 orang</b>) lewat <b>Wi-Fi</b> yang sama atau <b>kabel LAN</b>. Satu orang membuat ruangan, yang lain bergabung. Pemenangnya adalah pemain terakhir yang bertahan. Urutan balok mulai dari tingkat sedang dan makin sulit ditebak seiring waktu. Mode <b>Online</b> (lewat internet) segera hadir.</p>` },

    { title: '4. Serangan Batu', html: `
      <p>Di mode Lawan Bot, hancurkan <b>banyak baris sekaligus</b> untuk mengirim baris <b>BATU</b> ke lawan. Batu naik dari dasar papan lawan dan menutupi ruang geraknya.</p>
      <canvas data-demo="stone" width="150" height="75"></canvas>
      <p>2 baris = 1 batu, 3 baris = 2 batu, 4 baris = 4 batu. Menghancurkan baris <b>beruntun (kombo)</b> menambah batu lagi.</p>
      <p>Batu yang akan masuk ke papanmu terlihat sebagai <b>bar merah</b> di kiri papan. Hancurkan baris sebelum balok mendarat untuk membatalkannya. Tiap baris batu punya satu lubang.</p>
      <p><b>Bonus:</b> <b>T-spin</b> (memutar balok T ke celah sempit) mengirim lebih banyak batu, misalnya T-spin Double = 4 batu. <b>Back-to-Back</b> (Tetris atau T-spin beruntun) menambah 1 batu dan skor x1,5. <b>Perfect Clear</b> (papan jadi kosong) menambah 8 batu. Rotasi memakai aturan <b>SRS</b> standar Tetris modern.</p>
      <p>Setiap ada pemain yang terkena batu, kecepatan jatuh balok <b>kedua pemain naik sedikit</b>, jadi pertandingan makin panas. Lihat kotak <b>TEMPO</b> di kiri papan.</p>` },

    { title: '5. Koin & Toko', html: `
      <p>Tiap <b>1 baris</b> yang kamu hancurkan memberi <b>10 koin</b>.</p>
      <p>Belanjakan koin di <b>Toko</b>: tema latar, skin balok, efek hancur baris, dan bingkai papan. Harga mulai dari <b>500 koin</b>, makin bagus makin mahal.</p>
      <p>Siap mencoba? Tekan tombol di bawah untuk langsung main Solo.</p>` }
  ];

  function build() {
    root = document.createElement('section');
    root.id = 'tutorial'; root.className = 'screen hide';
    root.innerHTML = `
      <div class="tut-box">
        <div class="tut-head"><h2>TUTORIAL</h2><span id="tut-title"></span></div>
        <div class="tut-page" id="tut-page"></div>
        <div class="dots" id="tut-dots"></div>
        <div class="tut-nav">
          <button class="btn" id="tut-prev">◀ Kembali</button>
          <button class="btn" id="tut-next">Lanjut ▶</button>
        </div>
        <button class="btn back" id="tut-exit">← Menu</button>
      </div>`;
    document.body.appendChild(root);
    $('tut-prev').onclick = () => go(-1);
    $('tut-next').onclick = () => (page === PAGES.length - 1 ? practice() : go(1));
    $('tut-exit').onclick = stop;
    document.addEventListener('keydown', e => {
      if (root.classList.contains('hide')) return;
      if (e.key === 'Escape') stop();
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
    });
  }

  function demos() {
    root.querySelectorAll('canvas[data-demo]').forEach(c => {
      const g = c.getContext('2d');
      if (c.dataset.demo === 'pieces') {
        Tetris.PIECES.forEach((m, id) => m.forEach((row, r) => row.forEach((v, col) => {
          if (v) Tetris.render.cell(g, id * 66 + 6 + col * 14, 8 + r * 14, 14, Tetris.COLORS[id], 1, 'default');
        })));
      } else {                                                  // contoh papan dengan baris batu
        for (let r = 0; r < 5; r++) for (let col = 0; col < 10; col++) {
          if (r >= 3) { if (col !== 4) Tetris.render.stone(g, col * 15, r * 15, 15); }
          else if (r === 2 && col < 6) Tetris.render.cell(g, col * 15, r * 15, 15, Tetris.COLORS[(col + 2) % 7], 1, 'default');
        }
      }
    });
  }

  function render() {
    $('tut-page').innerHTML = PAGES[page].html;
    $('tut-title').textContent = PAGES[page].title;
    $('tut-dots').innerHTML = PAGES.map((_, i) => `<i class="${i === page ? 'on' : ''}"></i>`).join('');
    $('tut-prev').disabled = page === 0;
    $('tut-next').textContent = page === PAGES.length - 1 ? 'Coba Main ▶' : 'Lanjut ▶';
    demos();
  }

  function go(d) { page = Math.max(0, Math.min(PAGES.length - 1, page + d)); render(); }
  function practice() { root.classList.add('hide'); Tetris.features.solo.play('mudah'); }

  function start() {
    if (!root) build();
    page = 0;
    $('menu').classList.add('hide');
    root.classList.remove('hide');
    render();
  }
  function stop() { root.classList.add('hide'); Tetris.menu.show(); }

  return { start, stop };
})();
