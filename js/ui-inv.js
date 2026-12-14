/*
  GIAO DIỆN TÚI ĐỒ
  - Icon hình túi (kèm số vàng) dưới bản đồ nhỏ, hoặc nhấn phím I.
  - Hai ô vật phẩm dùng nhanh ở góc phải dưới (phím Q, E): món nào nằm ở ô nào do người chơi chọn trong mục "Ô dùng nhanh" của Túi đồ:
    chạm 1 món tiêu hao rồi chạm ô, hoặc kéo món thả vào ô. Cấu hình lưu trong ch.quick (G.setQuick ở inventory.js, lưu qua G.saveGame). Hiện: đồ đang mặc, nguyên liệu, hành trang.
  - Chạm vào 1 món để xem chi tiết: mặc/tháo, đập đồ +0 đến +12, ép/nâng đá thuộc tính, bán.
  Logic nằm ở inventory.js, dữ liệu ở items.js, số liệu ở config.js; file này chỉ dựng giao diện.
*/
(function (G) {
  'use strict';
  var $ = G.$, C = G.CFG, ch = G.char, panel = $('invPanel'), btn = $('bagBtn'), sel = null, msg = null, sellArm = 0, selPot = null;
  var LABEL = { str: 'STR', vit: 'VIT', agi: 'AGI', dex: 'DEX', hp: 'Máu', atk: 'Sát thương', def: 'Phòng thủ', spd: 'Tốc độ chạy', aspd: 'Tốc độ đánh', eva: 'Né tránh', leech: 'Hút máu' };
  var PCT = { spd: 1, aspd: 1, eva: 1, leech: 1 };
  var ORDER = ['atk', 'str', 'def', 'vit', 'hp', 'agi', 'dex', 'aspd', 'eva', 'spd', 'leech'];
  var fmt = function (k, v) { return PCT[k] ? (Math.round(v * 1000) / 10) + '%' : String(v); };
  var fnum = function (n) { return n.toLocaleString('vi-VN'); };

  // ---------- cụm nút tròn dùng nhanh (góc phải dưới): viền kim loại, lớp quét hồi chiêu + số giây, số lượng ----------
  var quick = $('quick'), qs = [];
  var FLASK = function (col) {
    return '<svg viewBox="0 0 32 32" width="100%" height="100%" aria-hidden="true"><path d="M12 3h8v3h-1.5v6.5L25 24a3.2 3.2 0 0 1-2.8 4.6H9.8A3.2 3.2 0 0 1 7 24l6.5-11.5V6H12z" fill="#dfeaf7" fill-opacity=".28" stroke="#0b0f1a" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M10.2 19.5h11.6l3 5.2a2 2 0 0 1-1.7 3H8.9a2 2 0 0 1-1.7-3z" fill="' + col + '"/><path d="M12 3h8v3h-8z" fill="#c9a15a" stroke="#0b0f1a" stroke-width="1.4"/><path d="M11.5 21.5h4" stroke="#fff" stroke-opacity=".6" stroke-width="1.6" stroke-linecap="round"/></svg>';
  };
  var QK = ['Q', 'E'];
  for (var qi = 0; qi < 2; qi++) {
    var qb = document.createElement('button'); qb.type = 'button'; qb.className = 'qs q' + qi; qb.setAttribute('data-qi', qi);
    qb.innerHTML = '<span class="in"><span class="ic"></span></span><span class="cd"></span><span class="ct"></span><em class="key">' + QK[qi] + '</em><span class="lab"><b></b><small></small></span>';
    (function (i) { qb.addEventListener('click', function () { G.useQuick(i); G.updateInvHud(); }); })(qi);
    quick.appendChild(qb); qs.push({ el: qb, ic: qb.children[0].firstChild, cd: qb.children[1], ct: qb.children[2], cnt: qb.children[4], id: undefined });
  }
  // phím Q, E dùng ô nhanh: xử lý ở skills.js
  var lastCd = -1;
  function paintQuick() {                                   // chạy mỗi khung hình để vòng quét hồi chiêu mượt
    var cd = G.potCooldown(), i, q, id, n, el;
    if (cd <= 0 && lastCd === 0) { return; }
    lastCd = cd > 0 ? cd : 0;
    for (i = 0; i < 2; i++) {
      q = qs[i]; id = ch.quick[i]; n = id ? (ch.mats[id] || 0) : 0;
      if (q.id !== id) { q.id = id; q.ic.innerHTML = id ? FLASK(G.MATS[id].color) : '<span class="plus">+</span>'; q.el.classList.toggle('empty', !id); q.el.setAttribute('aria-label', id ? G.MATS[id].name : 'Ô trống ' + (i + 1)); }
      q.cnt.firstChild.textContent = id ? G.MATS[id].name : 'Ô trống'; q.cnt.lastChild.textContent = id ? 'x' + (n > 99 ? '99+' : n) : '';
      q.el.classList.toggle('z', !!id && !n);
      q.cd.style.background = cd > 0 ? 'conic-gradient(rgba(6,10,22,0.62) ' + (cd / C.POTIONS.CD * 360).toFixed(1) + 'deg, transparent 0)' : 'none';
      q.ct.textContent = cd > 0 && id ? cd.toFixed(1) + 's' : '';
    }
  }
  function loop() { paintQuick(); requestAnimationFrame(loop); }
  G.updateInvHud = function () {
    $('goldTxt').textContent = fnum(ch.gold); $('bagLbl').textContent = 'Túi đồ (' + ch.bag.length + ')';
    lastCd = -1; paintQuick();
    if (G.updateShopBtn) { G.updateShopBtn(); }
  };
  requestAnimationFrame(loop);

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
    h += '</div><h3>Ô dùng nhanh <small class="hnt">' + (selPot ? 'Chạm ô để gán ' + G.MATS[selPot].name : 'Chọn món bên dưới rồi chạm ô, hoặc kéo thả') + '</small></h3><div class="qslots">';
    for (var qi2 = 0; qi2 < 2; qi2++) {
      var qid = ch.quick[qi2];
      h += '<div class="qslot' + (selPot ? ' tgt' : '') + '" data-qi="' + qi2 + '"><em>' + QK[qi2] + '</em>' + (qid ? '<i style="background:' + G.MATS[qid].color + '"></i><span>' + G.MATS[qid].name + '</span><u data-qclr="' + qi2 + '" aria-label="Gỡ">✕</u>' : '<span class="mt0">Trống</span>') + '</div>';
    }
    h += '</div><div class="pots">';
    Object.keys(G.MATS).forEach(function (k) {
      var m = G.MATS[k], n = ch.mats[k] || 0;
      if (!m.pot) { return; }
      var inq = ch.quick.indexOf(k);
      h += '<div class="prow' + (selPot === k ? ' sel' : '') + '" data-drag="' + k + '"><i style="background:' + m.color + '"></i><span>' + m.name + '<small>hồi ' + G.potHeal(k) + ' · có ' + n + (inq >= 0 ? ' · ô ' + (inq + 1) : '') + '</small></span><button type="button" data-pot="' + k + '"' + (n ? '' : ' disabled') + '>Dùng</button></div>';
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

  function open() { sel = null; msg = null; selPot = null; panel.hidden = false; render(); }
  function close() { panel.hidden = true; sel = null; msg = null; sellArm = 0; selPot = null; }
  btn.addEventListener('click', function () { if (panel.hidden) { open(); } else { close(); } });
  window.addEventListener('keydown', function (e) { var k = e.key.toLowerCase(); if (k === 'i') { btn.click(); } else if (k === 'escape') { close(); } });

  panel.addEventListener('click', function (e) {
    if (e.target === panel) { close(); return; }
    if (dragged) { dragged = false; return; }                   // vừa kéo thả xong thì bỏ qua cú click đi kèm
    var clr = e.target.closest ? e.target.closest('[data-qclr]') : null;
    if (clr) { G.setQuick(+clr.getAttribute('data-qclr'), null); return; }
    var qsl = e.target.closest ? e.target.closest('.qslot') : null;
    if (qsl && selPot) { G.setQuick(+qsl.getAttribute('data-qi'), selPot); selPot = null; return; }
    var t = e.target.closest ? e.target.closest('button') : null;
    if (!t) { var pr = e.target.closest ? e.target.closest('.prow') : null; if (pr) { var pk = pr.getAttribute('data-drag'); selPot = selPot === pk ? null : pk; render(); } return; }
    if (t.disabled) { return; }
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

  // ---------- kéo món tiêu hao thả vào ô dùng nhanh ----------
  var dragged = false, dg = null;
  panel.addEventListener('pointerdown', function (e) {
    var r = e.target.closest ? e.target.closest('.prow') : null;
    if (!r || (e.target.closest && e.target.closest('button'))) { return; }
    dg = { id: r.getAttribute('data-drag'), x: e.clientX, y: e.clientY, ghost: null, pid: e.pointerId };
  });
  window.addEventListener('pointermove', function (e) {
    if (!dg || e.pointerId !== dg.pid) { return; }
    if (!dg.ghost) {
      if (Math.abs(e.clientX - dg.x) + Math.abs(e.clientY - dg.y) < 10) { return; }
      var gh = document.createElement('div'); gh.className = 'dghost'; gh.style.background = G.MATS[dg.id].color; gh.textContent = G.MATS[dg.id].name;
      document.body.appendChild(gh); dg.ghost = gh; panel.classList.add('dragging');
    }
    dg.ghost.style.left = e.clientX + 'px'; dg.ghost.style.top = e.clientY + 'px';
    var u = document.elementFromPoint(e.clientX, e.clientY), s2 = u && u.closest ? u.closest('.qslot') : null;
    Array.prototype.forEach.call(panel.querySelectorAll('.qslot'), function (x) { x.classList.toggle('over', x === s2); });
  });
  function endDrag(e, drop) {
    if (!dg || e.pointerId !== dg.pid) { return; }
    var d = dg; dg = null;
    if (!d.ghost) { return; }
    var u = document.elementFromPoint(e.clientX, e.clientY), s2 = u && u.closest ? u.closest('.qslot') : null;
    d.ghost.parentNode.removeChild(d.ghost); panel.classList.remove('dragging'); dragged = true; setTimeout(function () { dragged = false; }, 60);
    if (drop && s2) { selPot = null; G.setQuick(+s2.getAttribute('data-qi'), d.id); } else { render(); }
  }
  window.addEventListener('pointerup', function (e) { endDrag(e, true); });
  window.addEventListener('pointercancel', function (e) { endDrag(e, false); });
  G.updateInvHud();
})(window.Game);
