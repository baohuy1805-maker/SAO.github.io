/*
  CỬA HÀNG (giao diện + gọi G.buy trong inventory.js)
  Mua bằng vàng: bình hồi phục (3 cỡ) và Đá May Mắn (dùng để quay ngoại hình). Chỉ mở khi đứng gần NPC Cửa Hàng ở trung tâm làng (CFG.SHOP.NPC_RANGE; DEBUG thì mở ở đâu cũng được).
  Nút "Cửa hàng" tự hiện khi lại gần NPC, hoặc nhấn phím B. Giá: CFG.POTIONS.LIST[].price và CFG.SHOP.LUCKY_PRICE.
  Chỉ số hồi phục từng bình: CFG.POTIONS.LIST.
*/
(function (G) {
  'use strict';
  var $ = G.$, C = G.CFG, ch = G.char, panel = $('shopPanel'), btn = $('shopBtn'), msg = null;
  var fnum = function (n) { return n.toLocaleString('vi-VN'); };

  function row(id, price, desc) {
    var m = G.MATS[id], can = function (n) { return ch.gold >= price * n ? '' : ' disabled'; };
    return '<div class="shr"><i style="background:' + m.color + '"></i><div class="shn"><b>' + m.name + '</b><small>' + desc + ' · đang có ' + (ch.mats[id] || 0) + '</small></div>' +
      '<span class="shp">' + fnum(price) + '</span><button type="button" data-buy="' + id + ':1"' + can(1) + '>Mua 1</button><button type="button" data-buy="' + id + ':10"' + can(10) + '>x10</button></div>';
  }
  function render() {
    var sc = panel.firstChild ? panel.firstChild.scrollTop : 0, h = '<div class="sheet" role="dialog" aria-label="Cửa hàng"><div class="phead"><div><small>THÔN TÂN THỦ</small><b>Cửa hàng</b></div><span class="gold">' + fnum(ch.gold) + ' vàng</span>' +
      '<button type="button" class="iconbtn" data-act="close" aria-label="Đóng"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button></div>';
    if (msg) { h += '<div class="rs ' + msg.kind + '">' + msg.msg + '</div>'; }
    h += '<h3>Hồi phục</h3>';
    Object.keys(C.POTIONS.LIST).forEach(function (id) { h += row(id, C.POTIONS.LIST[id].price, 'hồi ' + G.potHeal(id) + ' máu'); });
    h += '<h3>May mắn</h3>' + row('lucky', C.SHOP.LUCKY_PRICE, 'quay ngoại hình, thú cưỡi');
    h += '<p class="muted">Bình dùng ngay trong trận bằng 3 nút ở góc phải dưới (phím 1, 2, 3). Đá May Mắn dùng ở mục Ngoại hình. Bán trang bị thì mở món đó trong Túi đồ.</p></div>';
    panel.innerHTML = h; if (panel.firstChild) { panel.firstChild.scrollTop = sc; }
  }
  G.refreshShopPanel = function () { if (!panel.hidden) { render(); } };
  function nearNpc() { var n = G.SHOP_NPC; return !!n && G.dist(G.P.x, G.P.y, n.x, n.y) < C.SHOP.NPC_RANGE; }
  G.nearShopNpc = nearNpc;
  function allowed() { return C.PLAYER.DEBUG || (!C.SHOP.REQUIRE_VILLAGE ? true : nearNpc()); }
  function open() { if (!allowed()) { return; } msg = null; panel.hidden = false; render(); }
  function close() { panel.hidden = true; msg = null; }
  btn.addEventListener('click', function () { if (panel.hidden) { open(); } else { close(); } });
  window.addEventListener('keydown', function (e) { var k = e.key.toLowerCase(); if (k === 'b') { btn.click(); } else if (k === 'escape') { close(); } });
  panel.addEventListener('click', function (e) {
    if (e.target === panel) { close(); return; }
    var t = e.target.closest ? e.target.closest('button') : null; if (!t || t.disabled) { return; }
    if (t.getAttribute('data-act') === 'close') { close(); return; }
    var b = t.getAttribute('data-buy');
    if (b) { var p = b.split(':'); msg = G.buy(p[0], +p[1]); render(); }
  });
  // nút Cửa hàng chỉ hiện khi đứng gần NPC (hoặc bật DEBUG); đang mở mà đi ra khỏi làng thì tự đóng
  G.updateShopBtn = function () { var ok = allowed(); btn.hidden = !ok; if (!ok && !panel.hidden) { close(); } };
})(window.Game);
