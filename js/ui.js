/*
  GIAO DIỆN TRÊN MÀN HÌNH (HUD)
  - Khung tên nơi đang đứng (làng, đường lớn, bãi quái...) và khoảng cấp quái của bãi đó, mũi tên chỉ Trụ Nước Thánh gần nhất.
  - Bản đồ nhỏ: chỉ soi phạm vi quanh nhân vật (nhân vật ở giữa), nền phẳng, chấm bi theo chức năng, không lưới, không chữ:
      chấm trắng = bạn · chấm vàng có chữ $ = NPC Cửa Hàng · chấm xanh ngọc = Trụ Nước Thánh
      chấm màu = bầy quái (xanh lá Lv thấp, cam, tím, đỏ Lv cao) · chấm đỏ có vòng = Boss · nét xanh = sông suối, ô vàng nâu = cầu
    Chạm vào bản đồ nhỏ để mở Bản Đồ Lớn (js/bigmap.js).
  Biểu ngữ giữa màn hình: G.bannerMsg(...) (dùng cho vùng an toàn, Boss bị hạ).
*/
(function (G) {
  'use strict';
  var C = G.CFG, W = C.W, HUB = C.HUB, ROADS = C.ROADS, PONDS = C.PONDS, BOSS = C.BOSS, Z = C.ZONES;
  var $ = G.$, dist = G.dist;

  // màu theo chức năng, dùng chung cho bản đồ nhỏ và Bản Đồ Lớn
  G.MAPCOL = { player: '#ffffff', shop: '#ffd76a', spring: '#7fe8ff', boss: '#ff4d4d', bg: '#102019', road: 'rgba(210,190,140,0.16)', river: 'rgba(70,150,215,0.85)', bridge: '#c79a58', pond: 'rgba(70,120,170,0.32)', village: 'rgba(200,170,110,0.35)' };
  G.TIER_NAMES = ['Slime', 'Sói', 'Oan hồn', 'Quỷ'];

  // ---------- bản đồ nhỏ: chỉ soi phạm vi quanh nhân vật (nhân vật luôn ở giữa, hướng Bắc ở trên) ----------
  // MM_RANGE là nửa bề rộng vùng nhìn thấy (pixel thật); chạm vào để mở Bản Đồ Lớn xem toàn bộ.
  var MMS = 128, MM_RANGE = 2400, MK = MMS / (MM_RANGE * 2);
  var mmCv = $('mm'), mctx = mmCv.getContext('2d'), SC = mmCv.width / MMS;
  function dotAt(g, x, y, r, fill, line) {
    g.fillStyle = fill; g.strokeStyle = line || '#07100c'; g.lineWidth = 0.9;
    g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); g.stroke();
  }
  // đưa tọa độ thật về tọa độ bản đồ nhỏ (nhân vật ở giữa)
  var ox = 0, oy = 0;
  function mx(x) { return MMS / 2 + (x - ox) * MK; }
  function my(y) { return MMS / 2 + (y - oy) * MK; }
  // chấm nằm ngoài vùng nhìn thì dạt vào mép (chấm nhỏ hơn) để biết hướng tới
  function edgeDot(g, wx, wy, r, fill, line) {
    var x = mx(wx), y = my(wy), inside = x > 3 && x < MMS - 3 && y > 3 && y < MMS - 3;
    if (!inside) {
      var dx = x - MMS / 2, dy = y - MMS / 2, k = (MMS / 2 - 5) / Math.max(Math.abs(dx), Math.abs(dy));
      x = MMS / 2 + dx * k; y = MMS / 2 + dy * k; r = r * 0.7;
    }
    dotAt(g, x, y, r, fill, line);
    return inside;
  }

  G.drawMinimap = function () {
    var P = G.P, g = mctx, MC = G.MAPCOL, i, s, p, x0, y0, x1, y1, ex = MM_RANGE + 400;
    ox = P.x; oy = P.y;
    g.setTransform(SC, 0, 0, SC, 0, 0);
    g.fillStyle = MC.bg; g.fillRect(0, 0, MMS, MMS);
    g.lineCap = 'round'; g.lineJoin = 'round';
    x0 = P.x - ex; x1 = P.x + ex; y0 = P.y - ex; y1 = P.y + ex;
    // lối mòn
    g.strokeStyle = 'rgba(210,190,140,0.35)'; g.lineWidth = 0.8; g.beginPath();
    for (i = 0; i < ROADS.length; i++) {
      s = ROADS[i];
      if (Math.max(s[0][0], s[1][0]) < x0 || Math.min(s[0][0], s[1][0]) > x1 || Math.max(s[0][1], s[1][1]) < y0 || Math.min(s[0][1], s[1][1]) > y1) { continue; }
      g.moveTo(mx(s[0][0]), my(s[0][1])); g.lineTo(mx(s[1][0]), my(s[1][1]));
    }
    g.stroke();
    // sông suối
    g.strokeStyle = MC.river;
    C.RIVER_SEGS.forEach(function (r) {
      if (Math.max(r[0], r[2]) < x0 || Math.min(r[0], r[2]) > x1 || Math.max(r[1], r[3]) < y0 || Math.min(r[1], r[3]) > y1) { return; }
      g.lineWidth = Math.max(1.4, r[4] * 2 * MK * 1.3); g.beginPath(); g.moveTo(mx(r[0]), my(r[1])); g.lineTo(mx(r[2]), my(r[3])); g.stroke();
    });
    g.fillStyle = MC.pond; PONDS.forEach(function (q) { if (q.r && Math.abs(q.x - P.x) < ex + q.r && Math.abs(q.y - P.y) < ex + q.r) { g.beginPath(); g.arc(mx(q.x), my(q.y), Math.max(1.5, q.r * MK), 0, 6.2832); g.fill(); } });
    g.fillStyle = MC.bridge; C.BRIDGES.forEach(function (b) { if (Math.abs(b.x - P.x) < ex && Math.abs(b.y - P.y) < ex) { g.fillRect(mx(b.x) - 2, my(b.y) - 2, 4, 4); } });
    g.fillStyle = MC.village; g.beginPath(); g.arc(mx(HUB.x), my(HUB.y), Math.max(4, C.VILLAGE.R * 0.6 * MK), 0, 6.2832); g.fill();
    // chấm bi theo chức năng
    for (i = 0; i < G.packs.length; i++) {
      p = G.packs[i];
      if (Math.abs(p.x - P.x) < MM_RANGE + p.r && Math.abs(p.y - P.y) < MM_RANGE + p.r) {
        g.fillStyle = p.color; g.globalAlpha = 0.22; g.beginPath(); g.arc(mx(p.x), my(p.y), p.r * MK, 0, 6.2832); g.fill(); g.globalAlpha = 1;   // vòng mờ cho biết cỡ bãi
        dotAt(g, mx(p.x), my(p.y), 2.6, p.color);
      }
    }
    G.SPRINGS.forEach(function (sp) { edgeDot(g, sp.x, sp.y, 2.4, MC.spring); });
    edgeDot(g, G.SHOP_NPC.x, G.SHOP_NPC.y, 3, MC.shop, '#5a3d05');
    if (Math.abs(G.SHOP_NPC.x - P.x) < MM_RANGE && Math.abs(G.SHOP_NPC.y - P.y) < MM_RANGE) { g.fillStyle = '#5a3d05'; g.font = '700 4.4px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', mx(G.SHOP_NPC.x), my(G.SHOP_NPC.y) + 0.3); }
    var bi = edgeDot(g, BOSS.x, BOSS.y, 3.4, MC.boss, '#2a0a0a');
    if (bi) { g.strokeStyle = MC.boss; g.lineWidth = 0.9; g.beginPath(); g.arc(mx(BOSS.x), my(BOSS.y), 6, 0, 6.2832); g.stroke(); }
    if (G.nav) { edgeDot(g, G.nav.x, G.nav.y, 3.4, '#ffd76a', '#ffffff'); }     // đích dẫn đường: chấm vàng viền trắng
    var nsp = G.nearestSpring(P.x, P.y);                       // vòng xanh ngọc nhấp nháy quanh Trụ Nước Thánh gần nhất
    if (nsp) {
      var pp = (performance.now() % 1400) / 1400;
      g.strokeStyle = 'rgba(127,232,255,' + (0.9 * (1 - pp)) + ')'; g.lineWidth = 1.2;
      g.beginPath(); g.arc(mx(nsp.sp.x), my(nsp.sp.y), 3 + pp * 7, 0, 6.2832); g.stroke();
    }
    g.fillStyle = '#ffffff'; g.strokeStyle = '#0b1220'; g.lineWidth = 0.9;      // nhân vật luôn ở giữa
    g.beginPath(); g.arc(MMS / 2, MMS / 2, 2.8, 0, 6.2832); g.fill(); g.stroke();
  };
  function drawMinimap() { G.drawMinimap(); }
  mmCv.addEventListener('click', function () { if (G.openBigMap) { G.openBigMap(); } });

  // ---------- tên nơi đang đứng ----------
  G.zoneName = function () {
    var P = G.P, pk = G.packAt(P.x, P.y, 60);
    if (dist(P.x, P.y, HUB.x, HUB.y) < C.VILLAGE.R - 20) { return C.VILLAGE.NAME; }
    if (dist(P.x, P.y, BOSS.x, BOSS.y) < BOSS.r) { return 'Hang Chúa Tể'; }
    if (G.BOSS_GATE && dist(P.x, P.y, G.BOSS_GATE.x, G.BOSS_GATE.y) < 260) { return 'Cổng Hang Chúa Tể'; }
    if (G.safeAt(P.x, P.y)) { return 'Trụ Nước Thánh'; }
    if (pk) { return pk.name; }
    if (G.nearRoad(P.x, P.y, 38)) { return 'Đường lớn'; }
    return 'Vùng hoang dã';
  };

  var banner = $('zoneBanner'), bannerTimer = 0, lastBanner = -9999;
  var wasSafe = false, savedPack = -2;
  // biểu ngữ chữ bất kỳ giữa màn hình: dòng nhỏ, dòng to, dòng phụ, màu, thời gian hiện (ms)
  G.bannerMsg = function (a, b, c, color, ms) {
    var x = document.createElement('small'), y = document.createElement('b'), z = document.createElement('span');
    x.textContent = a; y.textContent = b; z.textContent = c;
    banner.innerHTML = ''; banner.appendChild(x); banner.appendChild(y); banner.appendChild(z);
    banner.style.color = color; banner.hidden = false;
    banner.classList.remove('show'); void banner.offsetWidth; banner.classList.add('show');
    clearTimeout(bannerTimer); bannerTimer = setTimeout(function () { banner.hidden = true; }, ms);
    lastBanner = performance.now();
  };
  function showSafeBanner() { G.bannerMsg('VÙNG AN TOÀN', 'Trụ Nước Thánh', 'Quái không vào được, máu hồi theo nhịp', '#7fe8ff', 2600); }

  // cập nhật chữ, bản đồ nhỏ, biểu ngữ (gọi vài lần mỗi giây là đủ)
  G.updateHud = function () {
    var P = G.P, pk = G.packAt(P.x, P.y, 60);
    $('zoneTxt').textContent = G.zoneName();
    var d = $('dangerTxt');
    var safe = G.safeAt(P.x, P.y);
    if (safe) { d.hidden = false; d.textContent = 'Vùng an toàn'; d.style.color = '#7fe8ff'; }
    else if (pk) { d.hidden = false; d.textContent = G.TIER_NAMES[pk.tier] + ' · Lv ' + pk.lv[0] + '–' + pk.lv[1]; d.style.color = pk.color; }
    else { d.hidden = true; }
    if (safe && !wasSafe && performance.now() - lastBanner > 1500) { showSafeBanner(); }
    wasSafe = !!safe;
    var pid = pk ? pk.id : -1;
    if (pid !== savedPack) { if (savedPack !== -2) { G.saveGame('zone'); } savedPack = pid; }
    // chỉ đường tới Trụ Nước Thánh gần nhất (mũi tên xoay + khoảng cách); gần hết máu thì nhấp nháy đỏ
    var ns = G.nearestSpring(P.x, P.y), st = $('springTxt');
    if (ns && !safe) {
      var ang = Math.atan2(ns.sp.y - P.y, ns.sp.x - P.x) * 180 / Math.PI;
      st.hidden = false; $('springArrow').style.transform = 'rotate(' + ang + 'deg)';
      $('springDist').textContent = 'Trụ Nước Thánh · ' + Math.round(Math.max(0, ns.d - ns.sp.r) / 10) + ' m';
      st.classList.toggle('low', G.char.hp < G.stats().maxHp * 0.4);
    } else { st.hidden = true; }
    if (G.updateCharHud) { G.updateCharHud(); }
    if (G.navUpdate) { G.navUpdate(); }
    drawMinimap();
    if (G.refreshBigMap) { G.refreshBigMap(); }
  };

  // ---------- nút toàn màn hình (ẩn nếu trình duyệt không hỗ trợ, ví dụ iPhone) ----------
  var fsBtn = $('fsBtn'), root = document.documentElement;
  var reqFS = root.requestFullscreen || root.webkitRequestFullscreen;
  function isFull() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  if (reqFS && (document.fullscreenEnabled || document.webkitFullscreenEnabled)) {
    fsBtn.hidden = false;
    fsBtn.addEventListener('click', function () {
      try {
        if (isFull()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); }
        else { var r = reqFS.call(root); if (r && r.catch) { r.catch(function () {}); } }
      } catch (e) { /* bỏ qua */ }
    });
    var onFS = function () { document.body.classList.toggle('is-full', isFull()); };
    document.addEventListener('fullscreenchange', onFS);
    document.addEventListener('webkitfullscreenchange', onFS);
  }
})(window.Game);
