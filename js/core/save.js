/* Data pemain: koin, item yang dimiliki, item yang dipakai. Disimpan di localStorage. */
Tetris.save = {
  KEY: 'ripta-save',
  CATS: ['theme', 'block', 'fx', 'frame'],       // latar, skin balok, efek hancur, kotak permainan
  data: {
    coins: 0,
    owned: { theme: ['default'], block: ['default'], fx: ['default'], frame: ['default'] },
    equip: { theme: 'default', block: 'default', fx: 'default', frame: 'default' }
  },

  load() {
    try {
      const d = JSON.parse(localStorage.getItem(this.KEY));
      if (!d) return;
      this.data.coins = d.coins | 0;
      this.CATS.forEach(k => {
        if (d.owned && d.owned[k]) this.data.owned[k] = d.owned[k];
        if (d.equip && d.equip[k]) this.data.equip[k] = d.equip[k];
      });
    } catch (e) {}
  },
  persist() { try { localStorage.setItem(this.KEY, JSON.stringify(this.data)); } catch (e) {} },

  addCoins(n) { this.data.coins += n; this.persist(); },
  owns(cat, id) { return this.data.owned[cat].includes(id); },
  buy(cat, item) {
    if (this.owns(cat, item.id)) return true;
    if (this.data.coins < item.price) return false;
    this.data.coins -= item.price;
    this.data.owned[cat].push(item.id);
    this.persist();
    return true;
  },
  equip(cat, id) { if (this.owns(cat, id)) { this.data.equip[cat] = id; this.persist(); } }
};
Tetris.save.load();
