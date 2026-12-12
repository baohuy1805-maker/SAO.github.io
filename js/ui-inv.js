/*
  GIAO DIỆN TÚI ĐỒ
  - Nút "Túi đồ" (kèm số vàng) ở góc trái trên, hoặc nhấn phím I. Hiện: đồ đang mặc, nguyên liệu, hành trang.
  - Chạm vào 1 món để xem chi tiết: mặc/tháo, đập đồ +0 đến +12, ép/nâng đá thuộc tính, bán.
  Logic nằm ở inventory.js, dữ liệu ở items.js, số liệu ở config.js; file này chỉ dựng giao diện.
*/
(function (G) {
  'use strict';
  var $ = G.$, C = G.CFG, ch = G.char, panel = $('invPanel'), btn = $('bagBtn'), sel = null, msg = null, sellArm = 0;
  var LABEL = { str: 'STR', vit: 'VIT', agi: 'AGI', dex: 'DEX', hp: 'Máu', atk: 'Sát thương', def: 'Phòng thủ', spd: 'Tốc độ chạy', aspd: 'Tốc độ đánh', eva: 'Né tránh', leech: 'Hút máu' };
  var PCT = { spd: 1, aspd: 1, eva: 1, leech: 1 };
  var ORDER = ['atk', 'str', 'def', 'vit', 'hp', 'agi', 'dex', 'aspd', 'eva', 'spd', 'leech'];
  var fmt = function (k, v) { return PCT[k] ? (Math.round(v * 1000) / 10) + '%' : String(v); };
  var fnum = function (n) { return n.toLocaleString('vi-VN'); };

  // thanh dùng nhanh bình hồi phục (góc phải dưới) và các nút menu
  var qb = {}, quick = $('quick');
  Object.keys(C.POTIONS.LIST).forEach(function (k, i) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'qp'; b.setAttribute('aria-label', G.MATS[k].name);
    b.innerHTML = '<i style="background:' + G.MATS[k].color + '"></i><b></b><small>' + (i + 1) + '</small><u></u>';
    b.addEventListener('click', function () { G.usePotion(k); G.updateInvHud(); });
    quick.appendChild(b); qb[k] = b;
  });
  window.addEventListener('keydown', function (e) { var n = +e.key; if (n >= 1 && n <= 3 && !e.ctrlKey && !e.altKey) { G.usePotion(Object.keys(C.POTIONS.LIST)[n - 1]); G.updateInvHud(); } });
  G.updateInvHud = function () {
    $('bagGold').textContent = fnum(ch.gold);
    var cd = G.potCooldown(), k, n;
    for (k in qb) { n = ch.mats[k] || 0; qb[k].children[1].textContent = n; qb[k].classList.toggle('z', !n); qb[k].children[3].style.height = (cd > 0 ? cd / C.POTIONS.CD * 100 : 0) + '%'; }
    if (G.updateShopBtn) { G.updateShopBtn(); }
  };

  function card(inst, extra) {
    var it = G.ITEMS[inst.id];
    return '<button type="button" class="gc' + (inst.lv >= 9 ? ' hi' : '') + '" data-uid="' + inst.uid + '"><small>' + (extra || G.SLOTS.filter(function (s) { return s.id === it.slot; })[0].name) + ' · Khu ' + (it.zone + 1) + '</small>' +
      '<b>' + G.itemName(inst) + '</b><span>' + (inst.gem ? 'Đá ' + G.GEM_NAMES[inst.gem.t] + ' ' + inst.gem.lv : 'Chưa ép đá') + '</span></button>';
  }

  function list() {
    var h = '<div class="phead"><div><small>HÀNH TRANG</small><b>Túi đồ</b></div><span class="gold">' + fnum(ch.gold) + ' vàng</span>' +
      '<button type="button" class="iconbtn" data-act="close" aria-label="Đóng"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button></div>';
    h += '<h3>Đang mặc</h3><div class="gl">';
    G.SLOTS.forEach(function (sl) {
      var e = ch.equip[sl.id];
      h += e ? card(e, sl.name) : '<div class="gc empty"><small>' + sl.name + '</small><b>Trống</b></div>';
    });
    h += '</div><h3>Nguyên liệu</h3><div class="mt">';
    Object.keys(G.MATS).forEach(function (k) {
      var m = G.MATS[k], n = ch.mats[k] || 0;
      if (m.pot) { return; }
      h += '<div class="m' + (n ? '' : ' z') + '" title="' + m.desc + '"><i style="background:' + m.color + '"></i><span>' + m.name + '</span><b>' + n + '</b></div>';
    });
    h += '</div><h3>Bình hồi phục</h3><div class="pots">';
    Object.keys(C.POTIONS.LIST).forEach(function (k) {
      var m = G.MATS[k], n = ch.mats[k] || 0;
      h += '<button type="button" data-pot="' + k + '"' + (n ? '' : ' disabled') + '><i style="background:' + m.color + '"></i><span>' + m.name + '<small>hồi ' + G.potHeal(k) + ' · có ' + n + '</small></span><b>Dùng</b></button>';
    });
    h += '</div><h3>Hành trang (' + ch.bag.length + ' / ' + C.BAG.SLOTS + ')</h3>';
    h += ch.bag.length ? '<div class="gl">' + ch.bag.map(function (g) { return card(g); }).join('') + '</div>' : '<p class="muted">Chưa có trang bị. Hạ quái để nhặt đồ rơi ra.</p>';
    return h;
  }

  function detail(f) {
    var g = f.inst, it = G.ITEMS[g.id], cur = G.gearStats(g), info = G.upgradeInfo(g), nxt = info.max ? null : G.gearStats(g, g.lv + 1), UP = C.UPGRADE;
    var h = '<div class="phead"><div><small>' + G.SLOTS.filter(function (s) { return s.id === it.slot; })[0].name.toUpperCase() + ' · KHU ' + (it.zone + 1) + (it.boss ? ' · BOSS' : '') + '</small><b>' + G.itemName(g) + '</b></div>' +
      '<button type="button" class="iconbtn" data-act="back" aria-label="Quay lại"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>';
    if (msg) { h += '<div class="rs ' + msg.kind + '">' + (msg.text || msg.msg) + '</div>'; }
    h += '<div class="lvbar">' + Array.apply(null, Array(UP.MAX)).map(function (_, i) { return '<i class="' + (i < g.lv ? 'on' : '') + '"></i>'; }).join('') + '</div>';
    h += '<div class="der">';
    ORDER.forEach(function (k) {
      if (!cur[k] && !(nxt && nxt[k])) { return; }
      h += '<div class="d"><span>' + LABEL[k] + '</span><b>' + fmt(k, cur[k]) + (nxt && nxt[k] !== cur[k] ? ' <em>→ ' + fmt(k, nxt[k]) + '</em>' : '') + '</b></div>';
    });
    h += '</div>';
    h += '<div class="row2">' + (f.where === 'equip' ? '<button type="button" data-act="off">Tháo ra</button>' : '<button type="button" class="pri" data-act="on">Mặc vào</button>') + '</div>';

    h += '<h3>Đập đồ</h3>';
    if (info.max) { h += '<p class="muted">Đã đạt cấp tối đa +' + UP.MAX + '.</p>'; }
    else {
      var st = ch.mats.da_nc || 0, okS = st >= info.stones, okG = ch.gold >= info.gold;
      h += '<div class="cost"><span>+' + g.lv + ' → +' + info.to + '</span><b>' + Math.round(info.chance * 100) + '% thành công</b></div>' +
        '<div class="cost"><span class="' + (okS ? '' : 'bad') + '">Đá nâng cấp ' + st + ' / ' + info.stones + '</span><span class="' + (okG ? '' : 'bad') + '">Vàng ' + fnum(ch.gold) + ' / ' + fnum(info.gold) + '</span></div>' +
        (g.lv >= UP.FAIL_DROP_FROM ? '<p class="warn">Từ +' + UP.FAIL_DROP_FROM + ' trở lên, thất bại có thể tụt ' + UP.FAIL_DROP_LV + ' cấp (đồ không bao giờ mất).</p>' : '<p class="muted">Thất bại chỉ mất đá và vàng, giữ nguyên cấp.</p>') +
        '<button type="button" class="pri wide" data-act="up"' + (okS && okG ? '' : ' disabled') + '>Đập đồ</button>';
    }

    h += '<h3>Đá thuộc tính</h3><p class="muted">' + G.gemText(g.gem) + '</p>';
    var gi = G.gemUpInfo(g);
    if (gi && !gi.max) {
      var ok2 = (ch.mats[gi.key] || 0) >= gi.stones && ch.gold >= gi.gold;
      h += '<div class="cost"><span>Nâng đá ' + g.gem.lv + ' → ' + (g.gem.lv + 1) + '</span><b>' + Math.round(gi.chance * 100) + '%</b></div>' +
        '<div class="cost"><span>' + G.MATS[gi.key].name + ' ' + (ch.mats[gi.key] || 0) + ' / ' + gi.stones + '</span><span>Vàng ' + fnum(gi.gold) + '</span></div>' +
        '<button type="button" class="wide" data-act="gup"' + (ok2 ? '' : ' disabled') + '>Nâng cấp đá</button>';
    }
    var sg = C.GEMS.SOCKET_GOLD * (it.zone + 1);
    h += '<p class="muted">Ép đá mới (phí ' + fnum(sg) + ' vàng' + (g.gem ? ', thay đá cũ' : '') + '):</p><div class="gems">';
    Object.keys(G.MATS).forEach(function (k) {
      if (!G.MATS[k].gem) { return; }
      var n = ch.mats[k] || 0, same = g.gem && g.gem.t === G.MATS[k].gem;
      h += '<button type="button" data-gem="' + G.MATS[k].gem + '"' + (n && !same ? '' : ' disabled') + '><i style="background:' + G.MATS[k].color + '"></i>' + G.GEM_NAMES[G.MATS[k].gem] + ' <b>' + n + '</b></button>';
    });
    h += '</div>';
    if (f.where === 'bag') {
      h += '<h3>Bán</h3><button type="button" class="danger wide" data-act="sell">' + (sellArm ? 'Bấm lần nữa để bán +' + fnum(G.sellValue(g)) + ' vàng' : 'Bán lấy ' + fnum(G.sellValue(g)) + ' vàng') + '</button>';
    }
    return h;
  }

  function render() {
    var sc = panel.firstChild ? panel.firstChild.scrollTop : 0, f = sel ? G.findGear(sel) : null;
    if (sel && !f) { sel = null; }
    panel.innerHTML = '<div class="sheet inv" role="dialog" aria-label="Túi đồ">' + (f ? detail(f) : list()) + '</div>';
    if (panel.firstChild) { panel.firstChild.scrollTop = sc; }
  }
  G.refreshInvPanel = function () { if (!panel.hidden) { render(); } G.updateInvHud(); };

  function open() { sel = null; msg = null; panel.hidden = false; render(); }
  function close() { panel.hidden = true; sel = null; msg = null; sellArm = 0; }
  btn.addEventListener('click', function () { if (panel.hidden) { open(); } else { close(); } });
  window.addEventListener('keydown', function (e) { var k = e.key.toLowerCase(); if (k === 'i') { btn.click(); } else if (k === 'escape') { close(); } });

  panel.addEventListener('click', function (e) {
    if (e.target === panel) { close(); return; }
    var t = e.target.closest ? e.target.closest('button') : null;
    if (!t || t.disabled) { return; }
    var act = t.getAttribute('data-act'), uid = t.getAttribute('data-uid'), gem = t.getAttribute('data-gem');
    var pot = t.getAttribute('data-pot');
    if (pot) { G.usePotion(pot); render(); return; }
    if (uid) { sel = +uid; msg = null; sellArm = 0; render(); return; }
    if (act === 'close') { close(); }
    else if (act === 'back') { sel = null; msg = null; sellArm = 0; render(); }
    else if (act === 'on') { G.wearGear(sel); msg = { kind: 'ok', text: 'Đã mặc vào' }; render(); }
    else if (act === 'off') { msg = G.takeOff(G.findGear(sel).slot) ? { kind: 'ok', text: 'Đã tháo về túi' } : { kind: 'err', text: 'Túi đã đầy' }; render(); }
    else if (act === 'up') { msg = G.upgradeGear(sel); render(); }
    else if (act === 'gup') { msg = G.upgradeGem(sel); render(); }
    else if (gem) { msg = G.socketGem(sel, gem); render(); }
    else if (act === 'sell') {
      if (!sellArm) { sellArm = 1; render(); setTimeout(function () { if (sellArm) { sellArm = 0; if (!panel.hidden) { render(); } } }, 3500); }
      else { var v = G.sellGear(sel); sellArm = 0; sel = null; msg = null; render(); G.floatText(G.P.x, G.P.y - 44, '+' + v + ' vàng', '#ffd76a', 14); }
    }
  });
  G.updateInvHud();
})(window.Game);
