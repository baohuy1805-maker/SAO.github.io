/*
  TÚI ĐỒ, RỚT ĐỒ VÀ ĐẬP ĐỒ (logic; giao diện ở ui-inv.js)
  Dữ liệu: G.char.gold (vàng), G.char.mats (nguyên liệu), G.char.bag (túi trang bị), G.char.equip (đang mặc). Món đồ: xem items.js.
  Hàm chính:
    G.addGold(n)  G.addMat(id, n)  G.addGear(id, lv)    nhận đồ (addGear trả về bản sao, hoặc null nếu túi đầy)
    G.findGear(uid)                  tìm món theo uid -> { inst, where: 'bag' | 'equip', slot }
    G.wearGear(uid) / G.takeOff(slot)  mặc từ túi / tháo về túi
    G.sellGear(uid)                  bán món trong túi lấy vàng (G.sellValue)
    G.upgradeInfo(inst)              thông tin lần nâng kế: { to, chance, stones, gold, max }
    G.upgradeGear(uid)               đập đồ: trả về { ok, msg, kind: 'ok' | 'keep' | 'drop' | 'err' }
    G.socketGem(uid, loại)           ép đá thuộc tính (đá mới hoặc thay đá khác loại)
    G.upgradeGem(uid)                nâng cấp đá đã ép (cần đá cùng loại)
    G.rollDrops(quái)                tung rớt đồ khi quái bị hạ (monsters.js gọi)
    G.usePotion(id)                  uống bình hồi phục (có thời gian chờ CFG.POTIONS.CD); G.potCooldown() = giây còn lại
    G.buy(id, n)                     mua bình / Đá May Mắn ở cửa hàng; G.inVillage() = đang ở trong làng
  Mọi thay đổi gọi G.statsChanged() để tính lại chỉ số, lưu bản lưu và làm mới giao diện.
  Tỷ lệ, giá, số đá: mục UPGRADE, GEMS, DROPS, BAG trong config.js.
*/
(function (G) {
  'use strict';
  var C = G.CFG, ch = G.char, UP = C.UPGRADE, GC = C.GEMS, DR = C.DROPS;

  G.addGold = function (n) { ch.gold += Math.max(0, Math.round(n)); };
  G.addMat = function (id, n) { if (G.MATS[id]) { ch.mats[id] = (ch.mats[id] || 0) + n; } };
  G.addGear = function (id, lv) {
    if (!G.ITEMS[id] || ch.bag.length >= C.BAG.SLOTS) { return null; }
    var g = G.newGear(id, lv); ch.bag.push(g); return g;
  };
  G.findGear = function (uid) {
    var i, k;
    for (i = 0; i < ch.bag.length; i++) { if (ch.bag[i].uid === uid) { return { inst: ch.bag[i], where: 'bag', index: i }; } }
    for (k in ch.equip) { if (ch.equip[k].uid === uid) { return { inst: ch.equip[k], where: 'equip', slot: k }; } }
    return null;
  };

  G.wearGear = function (uid) {
    var f = G.findGear(uid); if (!f || f.where !== 'bag') { return false; }
    var slot = G.ITEMS[f.inst.id].slot, old = ch.equip[slot];
    ch.bag.splice(f.index, 1);
    if (old) { ch.bag.push(old); }
    ch.equip[slot] = f.inst; G.statsChanged(); return true;
  };
  G.takeOff = function (slot) {
    if (!ch.equip[slot]) { return false; }
    if (ch.bag.length >= C.BAG.SLOTS) { return false; }
    ch.bag.push(ch.equip[slot]); delete ch.equip[slot]; G.statsChanged(); return true;
  };

  // giá bán: tăng theo khu và cấp nâng
  G.sellValue = function (inst) { var it = G.ITEMS[inst.id]; return Math.round(15 * Math.pow(it.zone + 1, 1.8) * (1 + inst.lv * 0.6) * (it.boss ? 5 : 1)); };
  G.sellGear = function (uid) {
    var f = G.findGear(uid); if (!f || f.where !== 'bag') { return 0; }
    var v = G.sellValue(f.inst); ch.bag.splice(f.index, 1); G.addGold(v); G.statsChanged(); return v;
  };

  // ---------- đập đồ ----------
  G.upgradeInfo = function (inst) {
    var i = inst.lv, z = G.ITEMS[inst.id].zone;
    if (i >= UP.MAX) { return { max: true, to: i }; }
    return { max: false, to: i + 1, chance: UP.CHANCE[i], stones: UP.STONES[i], gold: Math.round(UP.GOLD_BASE * Math.pow(i + 1, UP.GOLD_POW) * (1 + z * 0.8)) };
  };
  G.upgradeGear = function (uid) {
    var f = G.findGear(uid); if (!f) { return { kind: 'err', msg: 'Không tìm thấy món đồ' }; }
    var g = f.inst, info = G.upgradeInfo(g);
    if (info.max) { return { kind: 'err', msg: 'Đã đạt +' + UP.MAX }; }
    if ((ch.mats.da_nc || 0) < info.stones) { return { kind: 'err', msg: 'Thiếu Đá nâng cấp (cần ' + info.stones + ')' }; }
    if (ch.gold < info.gold) { return { kind: 'err', msg: 'Thiếu vàng (cần ' + info.gold + ')' }; }
    ch.mats.da_nc -= info.stones; ch.gold -= info.gold;                    // mất đá và vàng dù thành công hay thất bại
    var res;
    if (Math.random() < info.chance) { g.lv++; res = { kind: 'ok', msg: 'Thành công! ' + G.itemName(g) }; }
    else if (g.lv >= UP.FAIL_DROP_FROM && Math.random() < UP.FAIL_DROP_CHANCE) {
      g.lv = Math.max(0, g.lv - UP.FAIL_DROP_LV); res = { kind: 'drop', msg: 'Thất bại, tụt xuống +' + g.lv };
    } else { res = { kind: 'keep', msg: 'Thất bại, giữ nguyên +' + g.lv }; }
    G.statsChanged(); return res;
  };

  // ---------- đá thuộc tính ----------
  G.socketGem = function (uid, type) {
    var f = G.findGear(uid), key = 'gem_' + type; if (!f) { return { kind: 'err', msg: 'Không tìm thấy món đồ' }; }
    var gold = GC.SOCKET_GOLD * (G.ITEMS[f.inst.id].zone + 1);
    if (f.inst.gem && f.inst.gem.t === type) { return { kind: 'err', msg: 'Món này đã có đá ' + G.GEM_NAMES[type] + ' (hãy nâng cấp đá)' }; }
    if ((ch.mats[key] || 0) < 1) { return { kind: 'err', msg: 'Không có ' + G.MATS[key].name }; }
    if (ch.gold < gold) { return { kind: 'err', msg: 'Thiếu vàng (cần ' + gold + ')' }; }
    ch.mats[key]--; ch.gold -= gold; f.inst.gem = { t: type, lv: 1 };      // ép loại khác sẽ thay đá cũ (đá cũ mất)
    G.statsChanged(); return { kind: 'ok', msg: 'Đã ép Đá ' + G.GEM_NAMES[type] + ' cấp 1' };
  };
  G.gemUpInfo = function (inst) {
    var g = inst.gem; if (!g) { return null; }
    if (g.lv >= GC.MAX) { return { max: true }; }
    var z = G.ITEMS[inst.id].zone;
    return { max: false, chance: GC.UP_CHANCE[g.lv - 1], stones: GC.UP_STONES[g.lv - 1], gold: GC.UP_GOLD[g.lv - 1] * (z + 1), key: 'gem_' + g.t };
  };
  G.upgradeGem = function (uid) {
    var f = G.findGear(uid); if (!f || !f.inst.gem) { return { kind: 'err', msg: 'Chưa ép đá' }; }
    var info = G.gemUpInfo(f.inst);
    if (info.max) { return { kind: 'err', msg: 'Đá đã đạt cấp tối đa' }; }
    if ((ch.mats[info.key] || 0) < info.stones) { return { kind: 'err', msg: 'Thiếu ' + G.MATS[info.key].name + ' (cần ' + info.stones + ')' }; }
    if (ch.gold < info.gold) { return { kind: 'err', msg: 'Thiếu vàng (cần ' + info.gold + ')' }; }
    ch.mats[info.key] -= info.stones; ch.gold -= info.gold;
    var res;
    if (Math.random() < info.chance) { f.inst.gem.lv++; res = { kind: 'ok', msg: 'Đá lên cấp ' + f.inst.gem.lv }; }
    else { res = { kind: 'keep', msg: 'Thất bại, đá giữ cấp ' + f.inst.gem.lv }; }
    G.statsChanged(); return res;
  };

  // ---------- bình hồi phục ----------
  var potT = 0;
  G.potCooldown = function () { return Math.max(0, potT - performance.now()) / 1000; };
  G.usePotion = function (id) {
    var P = C.POTIONS.LIST[id], s = G.stats(), n;
    if (!P || (ch.mats[id] || 0) < 1) { if (G.floatText) { G.floatText(G.P.x, G.P.y - 46, 'Hết bình', '#ff8f84', 13); } return false; }
    if (G.potCooldown() > 0) { return false; }
    if (ch.hp >= s.maxHp) { if (G.floatText) { G.floatText(G.P.x, G.P.y - 46, 'Máu đã đầy', '#cfd8e6', 13); } return false; }
    n = Math.min(s.maxHp - ch.hp, G.potHeal(id));
    ch.mats[id]--; G.healPlayer(n); potT = performance.now() + C.POTIONS.CD * 1000;
    G.fxs.push({ x: G.P.x, y: G.P.y, t: 0, d: 0.5, r: 40 });
    if (G.floatText) { G.floatText(G.P.x, G.P.y - 46, '+' + n, '#7dffa8', 16); }
    G.statsChanged(); return true;
  };
  // ---------- ô dùng nhanh (3 ô, phím 1 2 3): gán món tiêu hao từ Túi đồ vào ô, lưu qua saveGame ----------
  G.setQuick = function (i, id) {
    if (!(i >= 0 && i < 3)) { return false; }
    if (id && !(G.MATS[id] && G.MATS[id].pot)) { return false; }
    if (id) { var j = ch.quick.indexOf(id); if (j >= 0 && j !== i) { ch.quick[j] = ch.quick[i]; } }   // món đã nằm ở ô khác thì hai ô đổi chỗ
    ch.quick[i] = id || null;
    G.saveGame('quick'); if (G.updateInvHud) { G.updateInvHud(); } if (G.refreshInvPanel) { G.refreshInvPanel(); }
    return true;
  };
  G.useQuick = function (i) {
    var id = ch.quick[i];
    if (!id) { if (G.floatText) { G.floatText(G.P.x, G.P.y - 46, 'Ô trống', '#cfd8e6', 13); } return false; }
    return G.usePotion(id);
  };
  G.buy = function (id, n) {
    var price = id === 'lucky' ? C.SHOP.LUCKY_PRICE : (C.POTIONS.LIST[id] && C.POTIONS.LIST[id].price);
    if (!price) { return { kind: 'err', msg: 'Không bán món này' }; }
    if (C.SHOP.REQUIRE_VILLAGE && !(G.nearShopNpc && G.nearShopNpc()) && !C.PLAYER.DEBUG) { return { kind: 'err', msg: 'Hãy lại gần NPC Cửa Hàng' }; }
    if (ch.gold < price * n) { return { kind: 'err', msg: 'Thiếu vàng (cần ' + price * n + ')' }; }
    ch.gold -= price * n; G.addMat(id, n); G.statsChanged();
    return { kind: 'ok', msg: 'Đã mua ' + n + ' ' + G.MATS[id].name };
  };
  G.inVillage = function () { return G.dist(G.P.x, G.P.y, C.HUB.x, C.HUB.y) < C.VILLAGE.R; };

  // ---------- rớt đồ khi hạ quái ----------
  function pickWeighted(w) {
    var tot = 0, k, t; for (k in w) { tot += w[k]; }
    t = Math.random() * tot; for (k in w) { t -= w[k]; if (t <= 0) { return k; } }
    return 'atk';
  }
  function randInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  G.rollDrops = function (m) {
    var z = m.z, got = [], gold, n, id, list, g, y = m.y - 20;
    function say(txt, color) { if (G.floatText) { G.floatText(m.x, y, txt, color, 13); y -= 16; } }
    function giveGear(gid) {
      g = G.addGear(gid);
      if (g) { say('+ ' + G.ITEMS[gid].name, '#ffffff'); }
      else { var v = Math.round(G.sellValue({ id: gid, lv: 0 }) ); G.addGold(v); say('Túi đầy: bán ' + G.ITEMS[gid].name + ' +' + v, '#ffd76a'); }
    }
    function zoneGear(zz) {
      list = Object.keys(G.ITEMS).filter(function (k) { return G.ITEMS[k].zone === zz && !G.ITEMS[k].boss; });
      return list[Math.floor(Math.random() * list.length)];
    }
    if (m.boss) {
      var B = DR.BOSS;
      gold = randInt(B.gold[0], B.gold[1]); G.addGold(gold); say('+' + gold + ' vàng', '#ffd76a');
      n = randInt(B.stone[0], B.stone[1]); G.addMat('da_nc', n); say('+' + n + ' Đá nâng cấp', G.MATS.da_nc.color);
      for (var i = 0; i < B.gems; i++) { id = 'gem_' + pickWeighted(DR.GEM_WEIGHTS); G.addMat(id, 1); say('+ ' + G.MATS[id].name, G.MATS[id].color); }
      for (var j = 0; j < B.zoneGear; j++) { giveGear(zoneGear(3)); }
      G.addMat('pot_l', B.potionL); say('+' + B.potionL + ' ' + G.MATS.pot_l.name, G.MATS.pot_l.color);
      G.addMat('lucky', B.lucky); say('+' + B.lucky + ' Đá May Mắn', G.MATS.lucky.color);
      if (Math.random() < B.bossGearChance) { giveGear(Math.random() < 0.5 ? 'kiem_chua_te' : 'giap_chua_te'); }
    } else {
      gold = Math.max(1, Math.round(m.lv * DR.GOLD_PER_LV[z] * (0.7 + Math.random() * 0.6))); G.addGold(gold); say('+' + gold + ' vàng', '#ffd76a');
      if (Math.random() < DR.STONE.chance[z]) { n = randInt(1, DR.STONE.max[z]); G.addMat('da_nc', n); say('+' + n + ' Đá nâng cấp', G.MATS.da_nc.color); }
      if (Math.random() < DR.POTION.chance[z]) {
        var tr = DR.POTION.tier[z], rv = Math.random(), pi = rv < tr[0] ? 0 : (rv < tr[0] + tr[1] ? 1 : 2), pid = ['pot_s', 'pot_m', 'pot_l'][pi];
        G.addMat(pid, 1); say('+ ' + G.MATS[pid].name, G.MATS[pid].color);
      }
      if (Math.random() < DR.LUCKY.chance[z]) { G.addMat('lucky', 1); say('+ Đá May Mắn', G.MATS.lucky.color); }
      if (Math.random() < DR.GEM.chance[z]) { id = 'gem_' + pickWeighted(DR.GEM_WEIGHTS); G.addMat(id, 1); say('+ ' + G.MATS[id].name, G.MATS[id].color); }
      if (Math.random() < DR.GEAR.chance[z]) { giveGear(zoneGear(z)); }
    }
    G.statsChanged();
  };
})(window.Game);
