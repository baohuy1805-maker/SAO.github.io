/*
  GIAO DIỆN NGOẠI HÌNH VÀ THÚ CƯỠI
  Tab "Ngoại hình" trong bảng nhân vật (icon hình người, hoặc phím K): xem nhân vật, đổi tóc, khuôn mặt, màu da, thú cưỡi; dùng Đá May Mắn để quay món mới theo độ hiếm.
  Logic quay và dữ liệu: cosmetics.js, config-cosmetics.js.
*/
(function (G) {
  'use strict';
  var $ = G.$, C = G.CFG, CS = C.COSMETICS, ch = G.char, panel = $('cosPanel'), tab = 'hair', res = null, err = null;
  var LABEL = { str: 'STR', vit: 'VIT', agi: 'AGI', dex: 'DEX', hp: 'Máu', atk: 'Sát thương', def: 'Thủ', spd: 'Tốc độ chạy', aspd: 'Tốc độ đánh', eva: 'Né', leech: 'Hút máu' };
  var PCT = { spd: 1, aspd: 1, eva: 1, leech: 1 };
  function bonusText(b) {
    if (!b) { return 'Chỉ để làm đẹp'; }
    return Object.keys(b).map(function (k) { return LABEL[k] + ' +' + (PCT[k] ? Math.round(b[k] * 100) + '%' : b[k]); }).join(' · ');
  }
  function chip(r) { var R = CS.RARITY[r.item.r]; return '<span class="rc" style="border-color:' + R.color + ';color:' + R.color + '">' + r.item.name + ' <em>' + R.name + '</em>' + (r.isNew ? ' <b>MỚI</b>' : ' <small>+' + r.gold + ' vàng</small>') + '</span>'; }

  function render() {
    var sc = panel.firstChild ? panel.firstChild.scrollTop : 0, lucky = ch.mats.lucky || 0, i, h;
    h = '<div class="sheet" role="dialog" aria-label="Ngoại hình"><div class="phead"><div><small>NGOẠI HÌNH</small><b>Nhân vật</b></div><span class="gold lk">' + lucky + ' Đá May Mắn</span>' +
      '<button type="button" class="iconbtn" data-act="close" aria-label="Đóng"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button></div>' + G.topTabs('cos');
    h += '<div class="prev"><canvas id="cosPrev" width="240" height="200"></canvas></div>';
    h += '<div class="tabs sub">' + CS.CATS.map(function (c) { return '<button type="button" class="' + (c.id === tab ? 'on' : '') + '" data-tab="' + c.id + '">' + c.name + '</button>'; }).join('') + '</div>';
    h += '<div class="cg">';
    CS[tab].forEach(function (it) {
      var has = G.cosHas(tab, it.id), worn = ch.cos.wear[tab] === it.id, R = CS.RARITY[it.r];
      h += has ? '<button type="button" class="co' + (worn ? ' worn' : '') + '" style="--rc:' + R.color + '" data-wear="' + it.id + '"><small>' + R.name + '</small><b>' + it.name + '</b><span>' + bonusText(it.bonus) + '</span></button>'
               : '<div class="co lock" style="--rc:' + R.color + '"><small>' + R.name + '</small><b>???</b><span>Chưa sở hữu</span></div>';
    });
    h += '</div>';
    if (tab === 'mount' && ch.cos.wear.mount) { h += '<button type="button" class="wide" data-act="dismount">Xuống thú</button>'; }
    h += '<h3>Quay bằng Đá May Mắn</h3><div class="rolls"><button type="button" class="pri" data-roll="any"' + (lucky >= 1 ? '' : ' disabled') + '>Quay ngẫu nhiên<br><small>1 đá</small></button>' +
      '<button type="button" data-roll="cat"' + (lucky >= 1 ? '' : ' disabled') + '>Quay mục ' + CS.CATS.filter(function (c) { return c.id === tab; })[0].name + '<br><small>1 đá</small></button>' +
      '<button type="button" data-roll="ten"' + (lucky >= 10 ? '' : ' disabled') + '>Quay x10<br><small>10 đá, chắc có ≥ ' + CS.RARITY[CS.TEN_MIN_RARITY].name + '</small></button></div>';
    if (err) { h += '<div class="rs err">' + err + '</div>'; }
    if (res) { h += '<div class="rcs">' + res.map(chip).join('') + '</div>'; }
    h += '<p class="muted">Tỷ lệ: ' + CS.RARITY.map(function (R, i) { return '<span style="color:' + R.color + '">' + R.name + ' ' + CS.RATES[i] + '%</span>'; }).join(' · ') + '. Bảo hiểm: quay ' + CS.PITY + ' lần chưa ra bậc cao nhất thì lần kế chắc chắn ra (đã quay ' + ch.cos.pity + '/' + CS.PITY + '). Trúng món đã có thì đổi thành vàng. Mua Đá May Mắn ở cửa hàng trong làng hoặc nhặt từ quái và Boss.</p></div>';
    panel.innerHTML = h;
    if (panel.firstChild) { panel.firstChild.scrollTop = sc; }
    var cv = $('cosPrev'), x = cv.getContext('2d');
    x.clearRect(0, 0, 240, 200); x.save(); x.translate(120, 172); x.scale(3.4, 3.4);
    x.fillStyle = 'rgba(0,0,0,0.3)'; x.beginPath(); x.ellipse(0, 1, ch.cos.wear.mount ? 28 : 13, 5, 0, 0, 6.2832); x.fill();
    G.drawAvatar(x, 0, 0, { face: 1, mv: false, phase: 0 }); x.restore();
  }
  G.refreshCosPanel = function () { if (!panel.hidden) { render(); } };

  function open() { res = null; err = null; if (G.closeChar) { panel.hidden = true; $('charPanel').hidden = true; } panel.hidden = false; render(); }
  function close() { panel.hidden = true; }
  G.openCos = open; G.closeCos = close; G.cosOpen = function () { return !panel.hidden; };
  window.addEventListener('keydown', function (e) { var k = e.key.toLowerCase(); if (k === 'k') { if (panel.hidden) { open(); } else { G.closeChar(); } } else if (k === 'escape') { close(); } });
  panel.addEventListener('click', function (e) {
    if (e.target === panel) { close(); return; }
    var t = e.target.closest ? e.target.closest('button') : null; if (!t || t.disabled) { return; }
    var act = t.getAttribute('data-act'), tb = t.getAttribute('data-tab'), w = t.getAttribute('data-wear'), r = t.getAttribute('data-roll');
    if (act === 'close') { close(); }
    else if (t.getAttribute('data-top') === 'char') { G.openChar(); }
    else if (tb) { tab = tb; render(); }
    else if (w) { G.cosWear(tab, w); render(); }
    else if (act === 'dismount') { G.cosWear('mount', null); render(); }
    else if (r) {
      err = null; res = null;
      if (r === 'ten') { var m = G.cosRollMany(null, 10); if (m.err) { err = m.err; } else { res = m.list; } }
      else { var o = G.cosRoll(r === 'cat' ? tab : null, 0); if (o.err) { err = o.err; } else { res = [o]; G.statsChanged(); } }
      render();
    }
  });
})(window.Game);
