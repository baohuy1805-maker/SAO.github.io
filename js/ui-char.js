/*
  GIAO DIỆN NHÂN VẬT
  - Khung nhân vật góc trái trên: chân dung, cấp, thanh HP, EXP, thú cưỡi (chỉ để xem, không bấm được).
  - Icon hình người dưới bản đồ nhỏ (hoặc phím C) mở bảng nhân vật có 2 tab: "Chỉ số" (cộng điểm, chỉ số, trang bị) và "Ngoại hình" (ui-cos.js, phím K).
    G.topTabs(tab) dựng thanh tab dùng chung; G.openChar() / G.openCos() mở từng tab; G.closeChar() đóng cả hai.
  Dữ liệu và công thức nằm ở character.js; file này chỉ vẽ giao diện.
*/
(function (G) {
  'use strict';
  var $ = G.$, C = G.CFG, PC = C.PLAYER, ch = G.char, panel = $('charPanel'), btn = $('charBtn');
  var pct = function (v) { return Math.round(v * 100) + '%'; };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toString(); };

  // ---------- ô nhỏ trên màn hình ----------
  var lastLv = 0, lastLook = '';
  G.updateCharHud = function () {
    var s = G.stats(), need = G.xpNeed(ch.lv);
    var xpPct = ch.lv >= PC.MAX_LV ? 100 : Math.min(100, ch.xp / need * 100);
    $('pLv').textContent = ch.lv;
    $('pXpTxt').textContent = ch.lv >= PC.MAX_LV ? 'EXP MAX' : 'EXP ' + (Math.floor(xpPct * 10) / 10).toFixed(1) + '%';
    if (lastLv && ch.lv > lastLv) { var rg = $('lvRing'); rg.classList.remove('up'); void rg.offsetWidth; rg.classList.add('up'); }   // hiệu ứng lên cấp
    lastLv = ch.lv;
    $('pPts').hidden = ch.points <= 0; $('pPts').textContent = '+' + ch.points;
    $('pPts2').hidden = ch.points <= 0; $('pPts2').textContent = ch.points;
    $('pHpBar').style.width = Math.max(0, Math.min(100, ch.hp / s.maxHp * 100)) + '%';
    $('pHpTxt').textContent = 'HP: ' + Math.ceil(ch.hp) + ' / ' + s.maxHp;
    $('pHpBar').parentNode.classList.toggle('low', ch.hp / s.maxHp < 0.3);
    var mt = ch.cos.wear.mount && G.cosItem('mount', ch.cos.wear.mount), mEl = $('petTxt');
    mEl.textContent = 'Thú cưỡi: ' + (mt ? mt.name + ' (100/100)' : 'chưa có'); $('petBar').style.width = mt ? '100%' : '0%';
    var lk = JSON.stringify(ch.cos.wear);                                    // vẽ lại chân dung khi đổi ngoại hình
    if (lk !== lastLook) { lastLook = lk; var av = $('avCv'), x = av.getContext('2d'); x.clearRect(0, 0, 96, 96); x.save(); x.translate(48, 46 + (ch.cos.wear.mount ? 52 : 35) * 3.4); x.scale(3.4, 3.4); G.drawAvatar(x, 0, 0, { face: 1, mv: false, phase: 0 }); x.restore(); }
    $('pXpBar').style.width = xpPct + '%';
    if (!panel.hidden) { refreshLive(); }
    if (G.updateInvHud) { G.updateInvHud(); }
  };

  // ---------- thanh tab dùng chung của bảng nhân vật (Chỉ số | Ngoại hình) ----------
  G.topTabs = function (cur) {
    return '<div class="tabs top"><button type="button" data-top="char" class="' + (cur === 'char' ? 'on' : '') + '">Chỉ số' + (ch.points ? ' <i>' + ch.points + '</i>' : '') + '</button>' +
      '<button type="button" data-top="cos" class="' + (cur === 'cos' ? 'on' : '') + '">Ngoại hình</button></div>';
  };

  // ---------- bảng nhân vật ----------
  function row(label, val, note) { return '<div class="d"><span>' + label + '</span><b>' + val + '</b>' + (note ? '<small>' + note + '</small>' : '') + '</div>'; }
  var armed = false, armT = 0;
  function build() {
    var s = G.stats(), need = G.xpNeed(ch.lv), h = '', i;
    h += '<div class="sheet" role="dialog" aria-label="Nhân vật"><div class="phead"><div><small>NHÂN VẬT</small><b>Cấp ' + ch.lv + '</b></div>' +
      '<button type="button" class="iconbtn" id="pClose" aria-label="Đóng"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button></div>' + G.topTabs('char');
    h += '<div class="bar hp big"><span id="qHpBar"></span><em id="qHpTxt"></em></div>';
    h += '<div class="bar xp big"><span style="width:' + (ch.lv >= PC.MAX_LV ? 100 : Math.min(100, ch.xp / need * 100)) + '%"></span><em>' +
      (ch.lv >= PC.MAX_LV ? 'Cấp tối đa' : 'Kinh nghiệm ' + ch.xp + ' / ' + need) + '</em></div>';
    h += '<div class="pts' + (ch.points ? ' has' : '') + '">Điểm tự do: <b>' + ch.points + '</b><small>Mỗi cấp nhận ' + PC.POINTS_PER_LV + ' điểm</small></div>';
    h += '<div class="stats">';
    G.STAT_DEFS.forEach(function (d) {
      var tot = s.main[d.id], extra = tot - PC.BASE_STAT - ch.alloc[d.id];
      h += '<div class="st"><div class="tg"><b>' + d.tag + '</b><small>' + d.sub + '</small></div><div class="nm"><b>' + d.name + '</b><small>' + d.desc + '</small></div>' +
        '<div class="vl">' + tot + (extra ? '<small>+' + extra + ' đồ</small>' : '') + '</div>' +
        '<button type="button" class="plus" data-id="' + d.id + '"' + (ch.points ? '' : ' disabled') + ' aria-label="Cộng điểm ' + d.name + '">+</button></div>';
    });
    h += '</div><h3>Chỉ số chiến đấu</h3><div class="der">' +
      row('Máu tối đa', s.maxHp, 'cấp + VIT + trang bị') +
      row('Sát thương vật lý', s.atk, s.dmgBonus ? '+' + pct(s.dmgBonus) + ' từ AGI dư' : '') + row('Phòng thủ', s.def, 'giảm ' + (Math.round(s.reduce * 1000) / 10) + '% sát thương') +
      row('Tốc độ đánh', f1(s.atkSpd) + ' đòn/giây', s.atkSpd >= C.STATS.ASPD_MAX ? 'đã chạm trần' : 'trần ' + C.STATS.ASPD_MAX) + row('Né tránh', pct(s.eva), 'tối đa ' + pct(C.STATS.EVA_MAX)) + row('Tốc độ chạy', '+' + pct(s.moveMul - 1), 'cấp + trang bị') +
      row('Chính xác = Chí mạng', pct(s.crit), 'tối đa ' + pct(C.STATS.CRIT_MAX)) + row('Sát thương chí mạng', pct(s.critDmg), 'không giới hạn') + '</div>';
    h += '<h3>Trang bị</h3><div class="eq">';
    G.SLOTS.forEach(function (sl) {
      var it = ch.equip[sl.id];
      h += '<div class="slot' + (it ? ' on' : '') + '"><small>' + sl.name + '</small><b>' + (it ? G.itemName(it) : 'Trống') + '</b></div>';
    });
    h += '</div>';
    h += '<h3>Tiến trình</h3><div class="sv"><small id="saveInfo"></small><div>' +
      '<button type="button" data-act="save">Lưu ngay</button>' +
      '<button type="button" class="danger" data-act="reset">' + (armed ? 'Bấm lần nữa để XÓA HẾT' : 'Reset nhân vật test') + '</button></div></div>';
    if (PC.DEBUG) {
      h += '<div class="dbg"><small>Nút thử (tắt bằng PLAYER.DEBUG trong config.js)</small><div>' +
        '<button type="button" data-dbg="xp">+100 kinh nghiệm</button><button type="button" data-dbg="lv">+1 cấp</button>' +
        '<button type="button" data-dbg="pt">+10 điểm</button><button type="button" data-dbg="loot">+Vàng, đá, đồ</button><button type="button" data-dbg="heal">Hồi đầy máu</button>' +
        '<button type="button" data-dbg="god">' + (G.god ? 'Tắt bất tử' : 'Bật bất tử') + '</button>' +
        '<button type="button" data-dbg="tp0">Tới làng</button><button type="button" data-dbg="tp1">Tới bầy Lv 15+</button><button type="button" data-dbg="tp2">Tới bầy Lv 30+</button><button type="button" data-dbg="tp3">Tới bầy Lv 55+</button><button type="button" data-dbg="tp4">Tới Boss</button>' +
        '<button type="button" data-dbg="eq">' + (ch.equip.weapon ? 'Cởi đồ thử' : 'Mặc đồ thử') + '</button></div></div>';
    }
    h += '</div>';
    panel.innerHTML = h;
  }
  function saveText(prefix) {
    var el = $('saveInfo'); if (!el) { return; }
    var t = G.lastSaveAt ? new Date(G.lastSaveAt).toLocaleTimeString('vi-VN') : 'chưa lưu';
    el.textContent = (prefix || '') + 'Tự động lưu mỗi ' + C.SAVE.AUTO_SEC + ' giây · lần gần nhất: ' + t;
  }
  function refreshLive() {
    saveText();
    var s = G.stats(), a = $('qHpBar'), b = $('qHpTxt');
    if (a) { a.style.width = Math.max(0, Math.min(100, ch.hp / s.maxHp * 100)) + '%'; b.textContent = 'Máu ' + Math.ceil(ch.hp) + ' / ' + s.maxHp; }
  }
  G.refreshCharPanel = function () { if (!panel.hidden) { var sc = panel.firstChild && panel.firstChild.scrollTop; build(); refreshLive(); if (sc) { panel.firstChild.scrollTop = sc; } } };

  function open() { if (G.closeCos) { G.closeCos(); } panel.hidden = false; build(); refreshLive(); }
  function close() { panel.hidden = true; }
  G.openChar = open; G.closeChar = function () { close(); if (G.closeCos) { G.closeCos(); } };
  // icon hình người: đang mở (tab nào cũng được) thì đóng, chưa mở thì vào tab Chỉ số
  btn.addEventListener('click', function () { if (!panel.hidden || (G.cosOpen && G.cosOpen())) { G.closeChar(); } else { open(); } });
  window.addEventListener('keydown', function (e) { var k = e.key.toLowerCase(); if (k === 'c') { btn.click(); } else if (k === 'escape') { close(); } });

  panel.addEventListener('click', function (e) {
    if (e.target === panel) { close(); return; }                // chạm nền ngoài bảng để đóng
    var t = e.target.closest ? e.target.closest('button') : null;
    if (!t) { return; }
    if (t.id === 'pClose') { close(); }
    else if (t.getAttribute('data-top') === 'cos') { G.openCos(); }
    else if (t.getAttribute('data-act') === 'save') { G.saveGame('manual'); saveText('✓ Đã lưu! '); }
    else if (t.getAttribute('data-act') === 'reset') {
      if (!armed) { armed = true; t.textContent = 'Bấm lần nữa để XÓA HẾT'; clearTimeout(armT); armT = setTimeout(function () { armed = false; G.refreshCharPanel(); }, 4000); }
      else { G.resetGame(); }                                  // xóa bản lưu rồi tải lại game: nhân vật mới tinh
    }
    else if (t.classList.contains('plus')) { G.spendPoint(t.getAttribute('data-id'), 1); }
    else if (t.getAttribute('data-dbg')) {
      var k = t.getAttribute('data-dbg');
      if (k === 'xp') { G.addXp(100); }
      else if (k === 'lv') { G.addXp(G.xpNeed(ch.lv) - ch.xp); }
      else if (k === 'pt') { ch.points += 10; G.saveChar(); G.refreshCharPanel(); }
      else if (k === 'loot') { G.addGold(20000); G.addMat('da_nc', 40); Object.keys(G.MATS).forEach(function (m) { if (G.MATS[m].gem) { G.addMat(m, 8); } }); G.addGear('kiem_sat'); G.addGear('giap_da'); G.addGear('kiem_chua_te'); G.addMat('lucky', 30); G.addMat('pot_s', 5); G.addMat('pot_m', 5); G.addMat('pot_l', 5); G.statsChanged(); }
      else if (k === 'heal') { ch.hp = G.stats().maxHp; }
      else if (k === 'god') { G.god = !G.god; G.refreshCharPanel(); }
      else if (k.indexOf('tp') === 0) {                         // dịch chuyển nhanh để test từng khu
        var n = +k.slice(2), want = [0, 15, 30, 55][n], pk = null;      // tp0: làng; tp1 đến tp3: bầy đầu tiên có cấp từ 15 / 30 / 55 trở lên; tp4: cổng hang Boss
        if (n === 0) { G.P.x = C.HUB.x; G.P.y = C.HUB.y + 330; }
        else if (n < 4) { G.packs.forEach(function (p) { if (!pk && p.lv[0] >= want) { pk = p; } }); G.P.x = pk.x; G.P.y = pk.y + pk.r + 60; }
        else { G.P.x = G.BOSS_GATE.x; G.P.y = G.BOSS_GATE.y + 150; }
        G.collide(G.P, G.P.r); G.snapCamera(); close();
      }
      else if (k === 'eq') { if (ch.equip.weapon) { Object.keys(ch.equip).forEach(G.unequip); } else { G.TEST_SET.forEach(G.equipItem); } }
      else if (k === 'rs') { try { localStorage.removeItem(G.CHAR_KEY); } catch (er) {} location.reload(); }
    }
  });
})(window.Game);
