/*
  GIAO DIỆN TRÊN MÀN HÌNH (HUD)
  - Khung ô đang đứng (ví dụ E4) và tên nơi đang đứng, khung vùng và độ khó (ví dụ Vùng 2 ★★☆☆),
    nút "Về trung tâm".
  - Biểu ngữ hiện ra vài giây mỗi khi bước sang vùng mới.
  - Bản đồ nhỏ: 4 vùng tô màu tối dần từ giữa ra ngoài, lưới 8 x 8 như bàn cờ, nhãn cột A đến H ở trên,
    nhãn hàng 1 đến 8 bên trái, viền vàng quanh ô đang đứng, chấm đỏ là hang boss.
    Lưới và nhãn chỉ có ở bản đồ nhỏ, màn chơi chính không vẽ lưới.
  Sau này thêm thanh máu, vàng, túi đồ, menu... thì thêm vào đây (kèm phần HTML trong index.html).
*/
(function (G) {
  'use strict';
  var C = G.CFG, W = C.W, HUB = C.HUB, ROADS = C.ROADS, PONDS = C.PONDS, BOSS = C.BOSS, Z = C.ZONES;
  var $ = G.$, dist = G.dist, gr = G.GRID;

  // ---------- bản đồ nhỏ ----------
  // Toàn bộ khung 128 x 128 đơn vị, trong đó M là lề dành cho nhãn, phần còn lại (MA) là bản đồ.
  // Canvas có độ phân giải gấp đôi (xem index.html) để chữ nhỏ vẫn nét, nên mọi thứ vẽ có hệ số SC.
  var MMS = 128, M = 12, MA = MMS - M;
  var MK = MA / W;                 // tỉ lệ thu nhỏ từ map thật xuống bản đồ nhỏ
  var mmCv = $('mm'), mctx = mmCv.getContext('2d');
  var SC = mmCv.width / MMS;
  var cs = MA / gr.n;              // cạnh một ô trên bản đồ nhỏ

  // phần cố định của bản đồ nhỏ, vẽ một lần
  var mmStatic = (function () {
    var c = document.createElement('canvas');
    c.width = mmCv.width; c.height = mmCv.height;
    var g = c.getContext('2d'), i, j, h;
    g.setTransform(SC, 0, 0, SC, 0, 0);
    g.fillStyle = '#0a1020'; g.fillRect(0, 0, MMS, MMS);
    g.translate(M, M);

    // 4 vùng: tô từng ô theo bảng vùng, mỗi vùng một màu tối dần
    for (i = 0; i < G.ZN; i++) {
      for (j = 0; j < G.ZN; j++) {
        g.fillStyle = Z[G.zoneGrid[i][j]].mm;
        g.fillRect(j * G.ZCELL * MK, i * G.ZCELL * MK, G.ZCELL * MK + 0.5, G.ZCELL * MK + 0.5);
      }
    }

    g.lineCap = 'round'; g.lineJoin = 'round';
    [0, 1].forEach(function (ty) {                              // đường nhánh mảnh và tối, đường chính (Thiên Lộ) vàng sáng và dày
      g.strokeStyle = ty ? '#ffd76a' : '#8a7352'; g.lineWidth = ty ? 2.4 : 1.4;
      g.beginPath();
      ROADS.forEach(function (s) { if ((s[2] | 0) === ty) { g.moveTo(s[0][0] * MK, s[0][1] * MK); g.lineTo(s[1][0] * MK, s[1][1] * MK); } });
      g.stroke();
    });
    g.lineCap = 'butt'; g.lineJoin = 'miter';
    (G.ZGATES || []).forEach(function (gt) {                    // cổng khu: vạch trắng ngang đường kèm số khu
      g.strokeStyle = '#ffffff'; g.lineWidth = 1.6; g.beginPath();
      g.moveTo(gt.x * MK - Math.sin(gt.ang) * 5, gt.y * MK + Math.cos(gt.ang) * 5); g.lineTo(gt.x * MK + Math.sin(gt.ang) * 5, gt.y * MK - Math.cos(gt.ang) * 5); g.stroke();
      g.fillStyle = '#ffffff'; g.font = '700 6px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(String(gt.zone + 1), gt.x * MK + Math.sin(gt.ang) * 9, gt.y * MK - Math.cos(gt.ang) * 9);
    });
    PONDS.forEach(function (p) {
      g.fillStyle = '#2a6fa3'; g.beginPath(); g.arc(p.x * MK, p.y * MK, Math.max(1.5, p.r * MK), 0, 6.2832); g.fill();
    });
    g.fillStyle = '#a58f5e'; g.beginPath(); g.arc(HUB.x * MK, HUB.y * MK, Math.max(3.5, C.VILLAGE.R * 0.6 * MK), 0, 6.2832); g.fill();   // làng
    g.fillStyle = '#4aa4d8'; g.beginPath(); g.arc(HUB.x * MK, HUB.y * MK, Math.max(1.8, C.VILLAGE.LAKE.r * MK), 0, 6.2832); g.fill();      // hồ giữa làng

    // NPC Cửa Hàng: chấm vàng có viền trắng giữa làng
    g.fillStyle = '#ffd76a'; g.strokeStyle = '#ffffff'; g.lineWidth = 1.2; g.beginPath(); g.arc(G.SHOP_NPC.x * MK, G.SHOP_NPC.y * MK, 3.2, 0, 6.2832); g.fill(); g.stroke();
    g.fillStyle = '#5a3d05'; g.font = '700 5px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', G.SHOP_NPC.x * MK, G.SHOP_NPC.y * MK + 0.3);

    // suối nguồn (vùng an toàn): chấm xanh ngọc có viền
    G.SPRINGS.forEach(function (sp) {
      g.fillStyle = 'rgba(120,235,255,0.30)'; g.beginPath(); g.arc(sp.x * MK, sp.y * MK, Math.max(4.5, sp.r * MK), 0, 6.2832); g.fill();
      g.strokeStyle = '#d8fbff'; g.lineWidth = 1.2; g.beginPath(); g.arc(sp.x * MK, sp.y * MK, Math.max(4.5, sp.r * MK), 0, 6.2832); g.stroke();
      g.fillStyle = '#7fe8ff'; g.strokeStyle = '#06222c'; g.lineWidth = 1; g.beginPath(); g.arc(sp.x * MK, sp.y * MK, 2.8, 0, 6.2832); g.fill(); g.stroke();
    });

    // lưới bàn cờ: ô sáng tối xen kẽ và đường kẻ
    for (i = 0; i < gr.n; i++) {
      for (j = 0; j < gr.n; j++) {
        g.fillStyle = (i + j) % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.14)';
        g.fillRect(i * cs, j * cs, cs, cs);
      }
    }
    g.strokeStyle = 'rgba(255,255,255,0.32)'; g.lineWidth = 0.6;
    g.beginPath();
    for (i = 0; i <= gr.n; i++) {
      g.moveTo(i * cs, 0); g.lineTo(i * cs, MA);
      g.moveTo(0, i * cs); g.lineTo(MA, i * cs);
    }
    g.stroke();

    // hang boss: chấm đỏ có viền
    g.fillStyle = '#ef5b5b'; g.strokeStyle = '#2a0a0a'; g.lineWidth = 0.8;
    g.beginPath(); g.arc(BOSS.x * MK, BOSS.y * MK, 3, 0, 6.2832); g.fill(); g.stroke();
    g.strokeStyle = '#ef5b5b'; g.lineWidth = 1; g.beginPath(); g.arc(BOSS.x * MK, BOSS.y * MK, Math.max(6, BOSS.r * MK * 1.4), 0, 6.2832); g.stroke();   // vòng đỏ quanh hang
    if (G.BOSS_GATE) {                                                                                                                                       // cổng hang: vạch trắng chắn ngang đường nhánh
      g.strokeStyle = '#ffffff'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(G.BOSS_GATE.x * MK - 4, G.BOSS_GATE.y * MK); g.lineTo(G.BOSS_GATE.x * MK + 4, G.BOSS_GATE.y * MK); g.stroke();
    }
    return c;
  })();

  function drawMinimap() {
    var cam = G.cam, view = G.view, P = G.P, i;
    var cell = G.cellOf(P.x, P.y);

    mctx.setTransform(SC, 0, 0, SC, 0, 0);
    mctx.clearRect(0, 0, MMS, MMS);
    mctx.drawImage(mmStatic, 0, 0, MMS, MMS);

    // nhãn: chữ cột ở trên, số hàng bên trái; cột và hàng đang đứng tô vàng
    mctx.font = '600 9px "Chakra Petch", system-ui, sans-serif';
    mctx.textAlign = 'center'; mctx.textBaseline = 'middle';
    for (i = 0; i < gr.n; i++) {
      mctx.fillStyle = i === cell.col ? '#f5c451' : 'rgba(232,238,251,0.78)';
      mctx.fillText(G.colLetter(i), M + (i + 0.5) * cs, M / 2 + 0.5);
      mctx.fillStyle = i === cell.row ? '#f5c451' : 'rgba(232,238,251,0.78)';
      mctx.fillText(String(G.rowNumber(i)), M / 2, M + (i + 0.5) * cs + 0.5);
    }

    mctx.save();
    mctx.translate(M, M);
    // viền vàng quanh ô nhân vật đang đứng
    mctx.strokeStyle = '#f5c451'; mctx.lineWidth = 1.2;
    mctx.strokeRect(cell.x0 * MK + 0.6, cell.y0 * MK + 0.6, cell.size * MK - 1.2, cell.size * MK - 1.2);
    // khung chữ nhật mỏng: phần map đang hiển thị trên màn hình
    mctx.strokeStyle = 'rgba(255,255,255,0.7)'; mctx.lineWidth = 0.6;
    mctx.strokeRect(cam.x * MK, cam.y * MK, Math.min(view.w, W) * MK, Math.min(view.h, C.H) * MK);
    // vòng xanh ngọc nhấp nháy quanh Trụ Nước Thánh gần nhất để dễ tìm
    var nsp = G.nearestSpring(P.x, P.y);
    if (nsp) {
      var pp = (performance.now() % 1400) / 1400;
      mctx.strokeStyle = 'rgba(127,232,255,' + (0.9 * (1 - pp)) + ')'; mctx.lineWidth = 1.4;
      mctx.beginPath(); mctx.arc(nsp.sp.x * MK, nsp.sp.y * MK, 5 + pp * 9, 0, 6.2832); mctx.stroke();
    }
    // chấm trắng: nhân vật
    mctx.fillStyle = '#ffffff';
    mctx.beginPath(); mctx.arc(P.x * MK, P.y * MK, 2.2, 0, 6.2832); mctx.fill();
    mctx.strokeStyle = '#0b1220'; mctx.lineWidth = 0.8; mctx.stroke();
    mctx.restore();
  }

  // ---------- tên nơi đang đứng ----------
  G.zoneName = function () {
    var P = G.P, cell = G.cellOf(P.x, P.y), tag = cell.label + ' · ';
    if (dist(P.x, P.y, HUB.x, HUB.y) < C.VILLAGE.R - 20) { return tag + C.VILLAGE.NAME; }
    if (dist(P.x, P.y, BOSS.x, BOSS.y) < BOSS.r) { return tag + 'Hang Chúa Tể'; }
    if (G.BOSS_GATE && dist(P.x, P.y, G.BOSS_GATE.x, G.BOSS_GATE.y) < 260) { return tag + 'Cổng Hang Chúa Tể'; }
    if (G.safeAt(P.x, P.y)) { return tag + 'Trụ Nước Thánh'; }
    if (G.nearRoad(P.x, P.y, 38)) { return tag + 'Đường lớn'; }
    if (G.CELL_NAMES[cell.label]) { return tag + G.CELL_NAMES[cell.label]; }
    return tag + G.zoneAt(P.x, P.y).name;
  };

  // ---------- biểu ngữ khi sang vùng mới ----------
  var banner = $('zoneBanner'), bannerTimer = 0, lastZone = -1, lastBanner = -9999;
  function showBanner(i) {
    var z = Z[i], a = document.createElement('small'), b = document.createElement('b'), c = document.createElement('span');
    a.textContent = 'VÙNG ' + (i + 1);
    b.textContent = z.name;
    c.textContent = 'Độ khó ' + G.stars(z.danger) + ' · Quái cấp ' + z.monsterLv[0] + ' – ' + z.monsterLv[1];
    banner.innerHTML = '';
    banner.appendChild(a); banner.appendChild(b); banner.appendChild(c);
    banner.style.color = z.color;
    banner.hidden = false;
    banner.classList.remove('show');
    void banner.offsetWidth;            // để hiệu ứng chạy lại từ đầu
    banner.classList.add('show');
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(function () { banner.hidden = true; }, 3300);
    lastBanner = performance.now();
  }

  var wasSafe = false, savedZone = -1;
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
    var P = G.P, zi = G.zoneIndexAt(P.x, P.y), z = Z[zi];
    $('zoneTxt').textContent = G.zoneName();
    var d = $('dangerTxt');
    var safe = G.safeAt(P.x, P.y);
    if (safe) { d.textContent = 'Vùng an toàn'; d.style.color = '#7fe8ff'; }
    else { d.textContent = 'Vùng ' + (zi + 1) + ' · ' + G.stars(z.danger); d.style.color = z.color; }
    if (safe && !wasSafe && performance.now() - lastBanner > 1500) { showSafeBanner(); }
    wasSafe = !!safe;
    if (zi !== savedZone) { if (savedZone !== -1) { G.saveGame('zone'); } savedZone = zi; }
    // lần đầu chỉ ghi nhớ vùng; đổi vùng thì hiện biểu ngữ (không hiện lại liên tục khi đứng sát ranh giới)
    // (nếu mới hiện biểu ngữ chưa lâu thì chờ, khi đủ giãn cách sẽ hiện biểu ngữ của vùng đang đứng)
    if (lastZone === -1) { lastZone = zi; }
    else if (zi !== lastZone && performance.now() - lastBanner > 2500) { showBanner(zi); lastZone = zi; }
    // chỉ đường tới Trụ Nước Thánh gần nhất (mũi tên xoay + khoảng cách); gần hết máu thì nhấp nháy đỏ
    var ns = G.nearestSpring(P.x, P.y), st = $('springTxt');
    if (ns && !safe) {
      var ang = Math.atan2(ns.sp.y - P.y, ns.sp.x - P.x) * 180 / Math.PI;
      st.hidden = false; $('springArrow').style.transform = 'rotate(' + ang + 'deg)';
      $('springDist').textContent = 'Trụ Nước Thánh · ' + Math.round(Math.max(0, ns.d - ns.sp.r) / 10) + ' m';
      st.classList.toggle('low', G.char.hp < G.stats().maxHp * 0.4);
    } else { st.hidden = true; }
    if (G.updateCharHud) { G.updateCharHud(); }
    drawMinimap();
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
