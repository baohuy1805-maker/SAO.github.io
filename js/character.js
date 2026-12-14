/*
  NHÂN VẬT: cấp độ, kinh nghiệm, điểm chỉ số, máu, trang bị
  Game.char là dữ liệu được lưu:  lv, xp, points (điểm tự do), alloc (điểm đã cộng vào từng chỉ số), equip (ô -> id món), hp.
  Game.stats() tính ra mọi chỉ số cuối cùng (đã cộng cấp, điểm, trang bị) để các phần khác (đánh nhau, di chuyển, giao diện) dùng chung.

  4 chỉ số vật lý cộng điểm (không có phép / mana):
    str  (ATK) Sức mạnh:   sát thương vật lý
    vit  (DEF) Thể lực:    máu tối đa và phòng thủ
    agi  (SPD) Nhanh nhẹn: tốc độ đánh (có trần) và né tránh (tối đa 50%); AGI dư sau khi chạm trần tốc độ đánh đổi thành % sát thương
    dex  (HIT) Khéo léo:   chính xác = tỷ lệ chí mạng (dùng chung 1 chỉ số, tối đa 80%) và % sát thương chí mạng (không giới hạn)
  Giảm sát thương dùng công thức tiệm cận DEF / (DEF + DEF_K): không bao giờ bất tử 100%.
  Tốc độ chạy KHÔNG tốn điểm: tăng nhẹ theo cấp và cộng thêm từ trang bị.
  Công thức nằm trong G.stats() bên dưới, muốn cân bằng game thì sửa ở đó (và mục PLAYER trong config.js).
*/
(function (G) {
  'use strict';
  var C = G.CFG, PC = C.PLAYER, ST = C.STATS, SP = C.SPRINGS;

  G.STAT_DEFS = [
    { id: 'str', tag: 'STR', name: 'Sức mạnh',   sub: 'ATK', desc: 'Sát thương vật lý' },
    { id: 'vit', tag: 'VIT', name: 'Thể lực',    sub: 'DEF', desc: 'Máu tối đa và phòng thủ' },
    { id: 'agi', tag: 'AGI', name: 'Nhanh nhẹn', sub: 'SPD', desc: 'Tốc độ đánh và né tránh' },
    { id: 'dex', tag: 'DEX', name: 'Khéo léo',   sub: 'HIT', desc: 'Chính xác = chí mạng, sát thương chí mạng' }
  ];

  var ch = G.char = { quick: ['pot_s', 'pot_m'], skills: ['luot_gio', 'bang_tram', 'no_long', 'cham_gio'], opt: { auto: true, party: true }, lv: 1, xp: 0, points: PC.START_POINTS, alloc: { str: 0, vit: 0, agi: 0, dex: 0 }, equip: {}, hp: 0,
    gold: 0, mats: {}, bag: [], uid: 1,
    cos: { own: {}, wear: { hair: null, face: null, skin: null, mount: null }, pity: 0, pulls: 0 } };   // cos: ngoại hình đã có / đang mặc (cosmetics.js)
  ch.mats.pot_s = PC.START_POTS || 0;                                       // nhân vật mới có sẵn vài bình nhỏ
  C.COSMETICS.CATS.forEach(function (c) {
    ch.cos.own[c.id] = C.COSMETICS[c.id].filter(function (x) { return x.free; }).map(function (x) { return x.id; });
    var f = C.COSMETICS[c.id].filter(function (x) { return x.free; })[0]; ch.cos.wear[c.id] = f ? f.id : null;
  });   // equip: ô -> bản sao món { uid, id, lv, gem }; bag: danh sách bản sao; mats: nguyên liệu xếp chồng

  G.xpNeed = function (lv) { return Math.round(PC.XP_BASE * Math.pow(lv, PC.XP_POW)); };

  // ---------- tính chỉ số ----------
  var cache = null;
  G.stats = function () {
    if (cache) { return cache; }
    var s = { main: {}, eq: { hp: 0, atk: 0, def: 0, spd: 0, aspd: 0, eva: 0, leech: 0 } }, k, b;
    G.STAT_DEFS.forEach(function (x) { s.main[x.id] = PC.BASE_STAT + ch.alloc[x.id]; });
    for (k in ch.equip) {
      if (!ch.equip[k]) { continue; }
      b = G.gearStats(ch.equip[k]);                                         // chỉ số của món đang mặc: đã gồm cấp +N và đá ép (items.js)
      G.STAT_DEFS.forEach(function (x) { s.main[x.id] += b[x.id] || 0; });
      s.eq.hp += b.hp; s.eq.atk += b.atk; s.eq.def += b.def;
      s.eq.spd += b.spd; s.eq.aspd += b.aspd; s.eq.eva += b.eva; s.eq.leech += b.leech;
    }
    b = G.cosBonus();                                                       // ngoại hình và thú cưỡi đang mặc cộng nhẹ (cosmetics.js)
    G.STAT_DEFS.forEach(function (x) { s.main[x.id] += b[x.id] || 0; });
    s.eq.hp += b.hp; s.eq.atk += b.atk; s.eq.def += b.def; s.eq.spd += b.spd; s.eq.aspd += b.aspd; s.eq.eva += b.eva; s.eq.leech += b.leech;
    var m = s.main, over = function (v) { return v - PC.BASE_STAT; };      // điểm vượt mức gốc
    s.maxHp = PC.HP_BASE + PC.HP_PER_LV * (ch.lv - 1) + m.vit * ST.HP_PER_VIT + s.eq.hp;
    s.def = Math.round(m.vit * ST.DEF_PER_VIT + s.eq.def);                  // điểm thủ
    s.reduce = s.def / (s.def + ST.DEF_K);                                  // % giảm sát thương, tiệm cận (DEF 100 = 50%, 300 = 75%, 900 = 90%)
    s.moveMul = 1 + Math.min(ST.MOVE_MAX_LV, (ch.lv - 1) * ST.MOVE_PER_LV) + s.eq.spd; // tốc độ chạy: theo cấp (tối đa +20%) và trang bị
    s.eva = Math.min(ST.EVA_MAX, over(m.agi) * ST.EVA_PER_AGI + s.eq.eva);                  // tỷ lệ né đòn, tối đa 50%
    var rawSpd = 1 + over(m.agi) * ST.ASPD_PER_AGI + s.eq.aspd;                       // tốc độ đánh nếu không có trần
    s.atkSpd = Math.min(ST.ASPD_MAX, rawSpd);                               // số đòn mỗi giây, có trần
    s.dmgBonus = Math.max(0, rawSpd - ST.ASPD_MAX) * ST.OVERFLOW_DMG;                   // AGI dư sau khi chạm trần: mỗi +1 đòn/giây dư = +50% sát thương
    s.atk = Math.round((ST.ATK_BASE + m.str * ST.ATK_PER_STR + s.eq.atk) * (1 + s.dmgBonus));      // sát thương vật lý
    s.crit = Math.min(ST.CRIT_MAX, ST.CRIT_BASE + over(m.dex) * ST.CRIT_PER_DEX);                     // chính xác = tỷ lệ chí mạng (1 chỉ số chung), tối đa 80%
    s.hit = s.crit;
    s.leech = s.eq.leech;                                                   // hút máu: % sát thương gây ra hồi lại thành máu (từ đá Hút máu)
    s.critDmg = ST.CRITDMG_BASE + over(m.dex) * ST.CRITDMG_PER_DEX;                                   // sát thương chí mạng: gốc 150%, mỗi điểm +2%, không giới hạn
    return (cache = s);
  };
  function dirty() { cache = null; var mx = G.stats().maxHp; if (ch.hp > mx) { ch.hp = mx; } G.saveChar(); if (G.refreshCharPanel) { G.refreshCharPanel(); } if (G.refreshInvPanel) { G.refreshInvPanel(); } if (G.refreshShopPanel) { G.refreshShopPanel(); } if (G.refreshCosPanel) { G.refreshCosPanel(); } }

  // ---------- hành động ----------
  G.spendPoint = function (id, n) {
    n = Math.min(n || 1, ch.points);
    if (!(id in ch.alloc) || n <= 0) { return false; }
    ch.alloc[id] += n; ch.points -= n; dirty(); return true;
  };
  G.addXp = function (n) {
    var up = 0;
    if (ch.lv >= PC.MAX_LV) { return 0; }
    ch.xp += n;
    while (ch.lv < PC.MAX_LV && ch.xp >= G.xpNeed(ch.lv)) {
      ch.xp -= G.xpNeed(ch.lv); ch.lv++; ch.points += PC.POINTS_PER_LV; up++;
    }
    if (ch.lv >= PC.MAX_LV) { ch.xp = 0; }
    cache = null;
    if (up) {
      ch.hp = G.stats().maxHp;                                             // lên cấp được hồi đầy máu
      G.fxs.push({ x: G.P.x, y: G.P.y, t: 0, d: 0.9, r: 90 });
      if (G.bannerMsg) { G.bannerMsg('LÊN CẤP', 'Cấp ' + ch.lv, '+' + (up * PC.POINTS_PER_LV) + ' điểm chỉ số tự do', '#ffd76a', 2800); }
    }
    G.saveChar(); if (G.refreshCharPanel) { G.refreshCharPanel(); }
    return up;
  };
  // ---------- trang bị (chi tiết túi đồ, mặc/tháo, đập đồ nằm ở inventory.js) ----------
  G.newGear = function (id, lv) { return { uid: ch.uid++, id: id, lv: lv || 0, gem: null }; };
  // mặc thẳng 1 món mới theo id (dùng cho nút thử); món đang mặc ở ô đó được cất vào túi
  G.equipItem = function (id) {
    var it = G.ITEMS[id]; if (!it) { return false; }
    if (ch.equip[it.slot]) { ch.bag.push(ch.equip[it.slot]); }
    ch.equip[it.slot] = G.newGear(id); dirty(); return true;
  };
  G.unequip = function (slot) { if (ch.equip[slot]) { ch.bag.push(ch.equip[slot]); delete ch.equip[slot]; dirty(); } };
  G.statsChanged = dirty;                                                   // gọi sau khi đổi trang bị / đá / cấp nâng để tính lại chỉ số và lưu
  G.healPlayer = function (n) { var mx = G.stats().maxHp; ch.hp = Math.max(0, Math.min(mx, ch.hp + n)); };

  // mỗi khung hình: Trụ Nước Thánh hồi máu theo nhịp (mỗi PULSE_EVERY giây hồi PULSE_PCT máu tối đa)
  var pulseT = 0;
  G.updateChar = function (dt) {
    var mx = G.stats().maxHp;
    if (G.safeAt(G.P.x, G.P.y)) {
      pulseT += dt;
      if (pulseT >= SP.PULSE_EVERY) {
        pulseT = 0;
        if (ch.hp < mx) {
          var n = Math.min(mx - ch.hp, Math.max(1, Math.round(mx * SP.PULSE_PCT)));
          G.healPlayer(n);
          G.fxs.push({ x: G.P.x, y: G.P.y, t: 0, d: 0.6, r: 46 });
          if (G.floatText) { G.floatText(G.P.x, G.P.y - 44, '+' + n, '#7dffa8', 15); }
        }
      }
    } else { pulseT = 0; }
  };

  // ---------- tải tiến trình (việc ghi nằm ở storage.js: Game.saveGame) ----------
  (function load() {
    var sv = G.loadSave(), c = sv && sv.char;
    if (c) {
      ch.lv = Math.max(1, Math.min(PC.MAX_LV, c.lv | 0)); ch.xp = Math.max(0, +c.xp || 0); ch.points = Math.max(0, c.points | 0);
      G.STAT_DEFS.forEach(function (x) { ch.alloc[x.id] = Math.max(0, (c.alloc && c.alloc[x.id]) | 0); });
      // trang bị: bản sao { id, lv, gem }; bản lưu cũ chỉ ghi id (chuỗi) thì đổi thành bản sao +0
      var okGear = function (g, slot) {
        if (typeof g === 'string') { g = { id: g, lv: 0, gem: null }; }
        if (!g || !G.ITEMS[g.id] || (slot && G.ITEMS[g.id].slot !== slot)) { return null; }
        var gm = g.gem && G.GEM_NAMES[g.gem.t] ? { t: g.gem.t, lv: Math.max(1, Math.min(C.GEMS.MAX, g.gem.lv | 0)) } : null;
        return { uid: ch.uid++, id: g.id, lv: Math.max(0, Math.min(C.UPGRADE.MAX, g.lv | 0)), gem: gm };
      };
      var gg;
      for (var k in (c.equip || {})) { gg = okGear(c.equip[k], k); if (gg) { ch.equip[k] = gg; } }
      (c.bag || []).forEach(function (g) { gg = okGear(g); if (gg && ch.bag.length < C.BAG.SLOTS) { ch.bag.push(gg); } });
      ch.gold = Math.max(0, +c.gold || 0);
      if (c.cos) {                                                          // ngoại hình: chỉ nhận id còn tồn tại
        C.COSMETICS.CATS.forEach(function (cc) {
          var ids = (c.cos.own && c.cos.own[cc.id]) || [];
          ids.forEach(function (id) { if (G.cosItem(cc.id, id) && ch.cos.own[cc.id].indexOf(id) < 0) { ch.cos.own[cc.id].push(id); } });
          var w = c.cos.wear && c.cos.wear[cc.id];
          if (w && ch.cos.own[cc.id].indexOf(w) >= 0) { ch.cos.wear[cc.id] = w; } else if (w === null && cc.id === 'mount') { ch.cos.wear.mount = null; }
        });
        ch.cos.pity = Math.max(0, c.cos.pity | 0); ch.cos.pulls = Math.max(0, c.cos.pulls | 0);
      }
      for (var mk in G.MATS) { ch.mats[mk] = Math.max(0, (c.mats && c.mats[mk]) | 0); }
      if (Array.isArray(c.quick)) {                                         // ô dùng nhanh (Q, E): chỉ nhận món tiêu hao còn tồn tại, không trùng; save cũ có 3 ô thì lấy 2 ô đầu
        ch.quick = [0, 1].map(function (i) { var id = c.quick[i]; return id && G.MATS[id] && G.MATS[id].pot ? id : null; });
        if (ch.quick[0] && ch.quick[0] === ch.quick[1]) { ch.quick[1] = null; }
      }
      if (Array.isArray(c.skills)) { ch.skills = c.skills.slice(0, 4).map(String); }   // kiểm tra id ở skills.js
      if (c.opt) { ch.opt.auto = c.opt.auto !== false; ch.opt.party = c.opt.party !== false; }
      ch.hp = +c.hp || 0;
    }
    for (var mk2 in G.MATS) { ch.mats[mk2] = ch.mats[mk2] || 0; }
    cache = null;
    if (!(ch.hp > 0)) { ch.hp = G.stats().maxHp; }
    ch.hp = Math.min(ch.hp, G.stats().maxHp);
  })();
})(window.Game);
