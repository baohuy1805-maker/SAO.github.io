/*
  CỬA HÀNG (giao diện + gọi G.buy trong inventory.js)
  Mua bằng vàng: bình hồi phục (3 cỡ) và Đá May Mắn (dùng để quay ngoại hình). Chỉ mở khi đứng gần NPC Cửa Hàng ở trung tâm làng (CFG.SHOP.NPC_RANGE; DEBUG thì mở ở đâu cũng được).
  Lại sát NPC (CFG.SHOP.TALK_RANGE) thì khung trao đổi tự hiện, NPC chào bằng một câu ngẫu nhiên (CFG.SHOP.GREETINGS). Đóng khung rồi vẫn còn nút "Nói chuyện" (hoặc phím B) để mở lại khi còn đứng gần. Giá: CFG.POTIONS.LIST[].price và CFG.SHOP.LUCKY_PRICE.
  Chỉ số hồi phục từng bình: CFG.POTIONS.LIST.
*/
(function (G) {
  'use strict';
  var $ = G.$, C = G.CFG, ch = G.char, panel = $('shopPanel'), talk = $('talkBtn'), msg = null, said = '', armed = false;   // mới vào game đang đứng cạnh NPC thì không tự mở
  var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  var fnum = function (n) { return n.toLocaleString('vi-VN'); };

  function row(id, price, desc) {
    var m = G.MATS[id], can = function (n) { return ch.gold >= price * n ? '' : ' disabled'; };
    return '<div class="shr"><i style="background:' + m.color + '"></i><div class="shn"><b>' + m.name + '</b><small>' + desc + ' · đang có ' + (ch.mats[id] || 0) + '</small></div>' +
      '<span class="shp">' + fnum(price) + '</span><button type="button" data-buy="' + id + ':1"' + can(1) + '>Mua 1</button><button type="button" data-buy="' + id + ':10"' + can(10) + '>x10</button></div>';
  }
  function render() {
    var sc = panel.firstChild ? panel.firstChild.scrollTop : 0, h = '<div class="sheet" role="dialog" aria-label="Cửa hàng"><div class="phead"><div><small>THÔN TÂN THỦ</small><b>Cửa hàng</b></div><span class="gold">' + fnum(ch.gold) + ' vàng</span>' +
      '<button type="button" class="iconbtn" data-act="close" aria-label="Đóng"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button></div>';
    h += '<div class="npc"><span class="av">' + C.SHOP.NPC_NAME.charAt(0) + '</span><div class="say"><b>' + C.SHOP.NPC_NAME + '</b><p>' + said + '</p></div></div>';
    if (msg) { h += '<div class="rs ' + msg.kind + '">' + msg.msg + '</div>'; }
    h += '<h3>Hồi phục</h3>';
    Object.keys(C.POTIONS.LIST).forEach(function (id) { h += row(id, C.POTIONS.LIST[id].price, 'hồi ' + G.potHeal(id) + ' máu'); });
    h += '<h3>May mắn</h3>' + row('lucky', C.SHOP.LUCKY_PRICE, 'quay ngoại hình, thú cưỡi');
    h += '<p class="muted">Bình dùng ngay trong trận bằng 3 nút tròn ở góc phải dưới (phím 1, 2, 3); đổi bình nào nằm ở ô nào trong Túi đồ. Đá May Mắn dùng ở mục Ngoại hình. Bán trang bị thì mở món đó trong Túi đồ.</p></div>';
    panel.innerHTML = h; if (panel.firstChild) { panel.firstChild.scrollTop = sc; }
  }
  G.refreshShopPanel = function () { if (!panel.hidden) { render(); } };
  function nearNpc() { var n = G.SHOP_NPC; return !!n && G.dist(G.P.x, G.P.y, n.x, n.y) < C.SHOP.NPC_RANGE; }
  G.nearShopNpc = nearNpc;
  function allowed() { return C.PLAYER.DEBUG || (!C.SHOP.REQUIRE_VILLAGE ? true : nearNpc()); }
  function open(line) { if (!allowed()) { return; } msg = null; said = line || pick(C.SHOP.GREETINGS); panel.hidden = false; render(); }
  function close() { panel.hidden = true; msg = null; }
  talk.addEventListener('click', function () { open(); });
  window.addEventListener('keydown', function (e) { var k = e.key.toLowerCase(); if (k === 'b') { if (panel.hidden) { open(); } else { close(); } } else if (k === 'escape') { close(); } });
  panel.addEventListener('click', function (e) {
    if (e.target === panel) { close(); return; }
    var t = e.target.closest ? e.target.closest('button') : null; if (!t || t.disabled) { return; }
    if (t.getAttribute('data-act') === 'close') { close(); return; }
    var b = t.getAttribute('data-buy');
    if (b) { var p = b.split(':'); msg = G.buy(p[0], +p[1]); said = pick(msg.kind === 'ok' ? C.SHOP.THANKS : C.SHOP.BROKE); render(); }
  });
  // gọi mỗi 0.1 giây: lại sát NPC thì tự mở khung (một lần, ra xa rồi quay lại mới mở tiếp); ra khỏi tầm thì tự đóng
  G.updateShopBtn = function () {
    var n = G.SHOP_NPC; if (!n) { return; }
    var d = G.dist(G.P.x, G.P.y, n.x, n.y), near = d < C.SHOP.NPC_RANGE;
    if (d < C.SHOP.TALK_RANGE) { if (armed && panel.hidden) { armed = false; open(); } }
    else if (d > C.SHOP.NPC_RANGE) { armed = true; }
    if (!near && !panel.hidden && !C.PLAYER.DEBUG) { close(); }
    talk.hidden = !(near && panel.hidden);
  };
})(window.Game);
