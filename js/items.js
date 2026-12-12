/*
  TRANG BỊ VÀ VẬT PHẨM (dữ liệu)
  - G.SLOTS: 5 ô đeo (weapon, helm, armor, boots, ring).
  - G.ITEMS: trang bị theo KHU (zone 0 đến 3 = khu 1 đến 4; boss: true là đồ riêng của Boss). Không có độ hiếm.
    Mỗi món: name, slot, zone và chỉ số gốc (+0):
      str vit agi dex   cộng vào điểm chỉ số
      hp atk def        cộng thẳng vào máu / sát thương vật lý / phòng thủ
      spd aspd eva      tốc độ chạy, tốc độ đánh, né tránh (0.05 = 5%)
    Món đã nâng cấp: chỉ số = gốc * (1 + cấp * CFG.UPGRADE.STAT_PER_LV).
  - Món người chơi sở hữu là "bản sao": { uid, id, lv (0 đến 12), gem: null hoặc { t: 'atk'|'def'|'agi'|'dex'|'leech', lv: 1 đến 5 } }.
    Nằm trong G.char.bag (túi) hoặc G.char.equip[ô] (đang mặc).
  - G.MATS: nguyên liệu xếp chồng (G.char.mats[id] = số lượng): da_nc là Đá nâng cấp, gem_* là đá thuộc tính.
  - G.gearStats(bản_sao): tính chỉ số cộng thêm của 1 món (đã gồm cấp nâng và đá). character.js dùng hàm này.
  Muốn thêm món mới: thêm 1 dòng vào bảng bên dưới. Muốn đổi số rớt, tỷ lệ đập: config.js.
*/
(function (G) {
  'use strict';
  var C = G.CFG;
  G.SLOTS = [
    { id: 'weapon', name: 'Vũ khí' }, { id: 'helm', name: 'Mũ' }, { id: 'armor', name: 'Giáp' },
    { id: 'boots', name: 'Giày' }, { id: 'ring', name: 'Nhẫn' }
  ];

  // bảng tên theo khu cho từng ô; chỉ số tự tính theo hệ số khu (M) để dễ cân bằng
  var NAMES = {
    weapon: [['kiem_go', 'Kiếm Gỗ'], ['kiem_sat', 'Kiếm Sắt'], ['kiem_thep', 'Kiếm Thép'], ['kiem_hac', 'Kiếm Hắc Thiết']],
    helm:   [['mu_vai', 'Mũ Vải'], ['mu_da', 'Mũ Da'], ['mu_sat', 'Mũ Sắt'], ['mu_hac', 'Mũ Hắc Giáp']],
    armor:  [['ao_vai', 'Áo Vải'], ['giap_da', 'Giáp Da Thú'], ['giap_xich', 'Giáp Xích'], ['giap_hac', 'Giáp Hắc Ám']],
    boots:  [['giay_vai', 'Giày Vải'], ['giay_da', 'Giày Da'], ['giay_gio', 'Giày Gió'], ['giay_toi', 'Giày Bóng Tối']],
    ring:   [['nhan_dong', 'Nhẫn Đồng'], ['nhan_bac', 'Nhẫn Bạc'], ['nhan_lam', 'Nhẫn Lam Ngọc'], ['nhan_huyet', 'Nhẫn Huyết']]
  };
  var M = [1, 2.2, 4, 6.5];
  var r = function (v) { return Math.round(v); };
  var STAT_OF = {
    weapon: function (m, z) { return { atk: r(8 * m), str: r(0.6 * m) }; },
    helm:   function (m, z) { return { def: r(3 * m), hp: r(25 * m) }; },
    armor:  function (m, z) { return { def: r(6 * m), hp: r(50 * m), vit: r(0.4 * m) }; },
    boots:  function (m, z) { return { def: r(2 * m), spd: 0.02 + 0.01 * z, eva: 0.01 + 0.005 * z }; },
    ring:   function (m, z) { return { dex: r(0.8 * m), agi: r(0.6 * m), hp: r(10 * m) }; }
  };
  G.ITEMS = {};
  G.SLOTS.forEach(function (sl) {
    NAMES[sl.id].forEach(function (n, z) {
      var o = STAT_OF[sl.id](M[z], z); o.name = n[1]; o.slot = sl.id; o.zone = z;
      G.ITEMS[n[0]] = o;
    });
  });
  // đồ riêng của Boss Tầng 1 (chỉ rớt từ Boss)
  G.ITEMS.kiem_chua_te = { name: 'Kiếm Chúa Tể', slot: 'weapon', zone: 3, boss: true, atk: 120, str: 8, dex: 6, aspd: 0.1 };
  G.ITEMS.giap_chua_te = { name: 'Giáp Chúa Tể', slot: 'armor', zone: 3, boss: true, def: 60, hp: 450, vit: 6, eva: 0.03 };
  for (var k in G.ITEMS) { G.ITEMS[k].id = k; }

  // nguyên liệu xếp chồng
  G.MATS = {
    da_nc:    { name: 'Đá nâng cấp', color: '#ffd76a', desc: 'Dùng để nâng trang bị +0 đến +12' },
    gem_atk:  { name: 'Đá ATK',      color: '#ff7a5c', gem: 'atk',   desc: 'Ép vào trang bị: cộng sát thương' },
    gem_def:  { name: 'Đá DEF',      color: '#7ec0ff', gem: 'def',   desc: 'Ép vào trang bị: cộng phòng thủ' },
    gem_agi:  { name: 'Đá AGI',      color: '#7dffa8', gem: 'agi',   desc: 'Ép vào trang bị: cộng điểm AGI' },
    gem_dex:  { name: 'Đá DEX',      color: '#f2a54a', gem: 'dex',   desc: 'Ép vào trang bị: cộng điểm DEX' },
    gem_leech:{ name: 'Đá Hút máu',  color: '#e0483c', gem: 'leech', desc: 'Ép vào trang bị: hút máu theo % sát thương' }
  };
  // bình hồi phục (pot: true; số hồi ở CFG.POTIONS) và Đá May Mắn (quay ngoại hình)
  G.MATS.pot_s = { name: 'Bình máu nhỏ', color: '#ff8a7a', pot: true, desc: 'Hồi máu nhỏ' };
  G.MATS.pot_m = { name: 'Bình máu vừa', color: '#ff5a4a', pot: true, desc: 'Hồi máu vừa' };
  G.MATS.pot_l = { name: 'Bình máu lớn', color: '#e02a3a', pot: true, desc: 'Hồi máu lớn' };
  G.MATS.lucky = { name: 'Đá May Mắn', color: '#c58cff', desc: 'Quay ngoại hình và thú cưỡi (mục Ngoại hình)' };
  G.GEM_NAMES = { atk: 'ATK', def: 'DEF', agi: 'AGI', dex: 'DEX', leech: 'Hút máu' };

  G.potHeal = function (id) { var p = C.POTIONS.LIST[id]; return p ? Math.round(p.flat + p.pct * G.stats().maxHp) : 0; };

  G.itemName = function (inst) { var it = G.ITEMS[inst.id]; return (it ? it.name : '?') + (inst.lv ? ' +' + inst.lv : ''); };

  // chỉ số cộng thêm của 1 món: { str, vit, agi, dex, hp, atk, def, spd, aspd, eva, leech }
  G.gearStats = function (inst, lvOverride) {
    var it = G.ITEMS[inst.id], o = { str: 0, vit: 0, agi: 0, dex: 0, hp: 0, atk: 0, def: 0, spd: 0, aspd: 0, eva: 0, leech: 0 }, k, f, g = inst.gem, GC = C.GEMS;
    if (!it) { return o; }
    f = 1 + (lvOverride == null ? inst.lv : lvOverride) * C.UPGRADE.STAT_PER_LV;
    for (k in o) { if (it[k]) { o[k] = (k === 'spd' || k === 'aspd' || k === 'eva') ? it[k] * f : Math.round(it[k] * f); } }
    if (g) {
      if (g.t === 'atk') { o.atk += GC.ATK_PER_LV * g.lv; }
      else if (g.t === 'def') { o.def += GC.DEF_PER_LV * g.lv; }
      else if (g.t === 'agi') { o.agi += GC.AGI_PER_LV * g.lv; }
      else if (g.t === 'dex') { o.dex += GC.DEX_PER_LV * g.lv; }
      else if (g.t === 'leech') { o.leech += GC.LEECH_PER_LV * g.lv; }
    }
    return o;
  };
  G.gemText = function (g) { return g ? 'Đá ' + G.GEM_NAMES[g.t] + ' cấp ' + g.lv : 'Chưa ép đá'; };

  G.TEST_SET = ['kiem_sat', 'mu_da', 'giap_da', 'giay_da', 'nhan_bac'];   // bộ đồ thử cho nút DEBUG
})(window.Game);
