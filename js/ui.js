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
  var MMS = 128, MM_RANGE = 2000, MK = MMS / (MM_RANGE * 2);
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

  // ---------- ảnh "chụp từ trên cao" của cả thế giới, vẽ sẵn một lần rồi cắt ra từng khung cho bản đồ nhỏ ----------
  var AT = 1536, AK = AT / W, aerial = null;
  var GROUND = ['#6aa84f', '#a39445', '#4d6e64', '#5d3a45'];            // màu đất theo vùng cảnh quan: đồng cỏ, rừng thu, đầm, đất cháy
  var CROWN = [['#2f7a3a', '#5fb35a'], ['#b0601f', '#e0963a'], ['#2f4f49', '#5f8c80'], ['#4a2431', '#8a4458']];   // tán cây: màu tối và màu sáng
  function buildAerial() {
    var c = document.createElement('canvas'); c.width = c.height = AT;
    var g = c.getContext('2d'), R = G.mkRng(91), i, j, o, z, q;
    var tc = document.createElement('canvas'); tc.width = tc.height = G.ZN; var tg = tc.getContext('2d');
    for (i = 0; i < G.ZN; i++) { for (j = 0; j < G.ZN; j++) { tg.fillStyle = GROUND[G.zoneGrid[i][j]]; tg.fillRect(j, i, 1, 1); } }
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(tc, 0, 0, AT, AT);
    for (i = 0; i < 1400; i++) {                                         // loang đất cỏ cho đỡ phẳng
      g.fillStyle = R() < 0.5 ? 'rgba(20,50,20,0.07)' : 'rgba(255,255,200,0.06)';
      g.beginPath(); g.arc(R() * AT, R() * AT, 6 + R() * 30, 0, 6.2832); g.fill();
    }
    (G.plots || []).forEach(function (p) {                               // nền ruộng, đất, bãi cỏ của các cụm công trình
      var col = { field: '#d4b23a', dirt: '#a98a5a', meadow: '#8fd06a', rock: '#7a7a82', ring: '#b8b8a8', grave: '#3a2c44', ash: '#241422' }[p.t] || '#a98a5a';
      g.fillStyle = col; g.globalAlpha = 0.8; g.beginPath(); g.ellipse(p.x * AK, p.y * AK, Math.max(2, p.w * AK / 2), Math.max(2, p.h * AK / 2), 0, 0, 6.2832); g.fill(); g.globalAlpha = 1;
    });
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = 'rgba(196,166,112,0.95)'; g.lineWidth = 3; g.beginPath();   // lối mòn đất
    ROADS.forEach(function (s) { g.moveTo(s[0][0] * AK, s[0][1] * AK); g.lineTo(s[1][0] * AK, s[1][1] * AK); }); g.stroke();
    PONDS.forEach(function (p) { if (p.r) { g.fillStyle = '#d2c28e'; g.beginPath(); g.arc(p.x * AK, p.y * AK, p.r * AK + 2, 0, 6.2832); g.fill(); g.fillStyle = '#3f93c6'; g.beginPath(); g.arc(p.x * AK, p.y * AK, p.r * AK, 0, 6.2832); g.fill(); } });
    C.RIVER_SEGS.forEach(function (s) { g.strokeStyle = '#d2c28e'; g.lineWidth = s[4] * 2 * AK + 4; g.beginPath(); g.moveTo(s[0] * AK, s[1] * AK); g.lineTo(s[2] * AK, s[3] * AK); g.stroke(); });
    C.RIVER_SEGS.forEach(function (s) { g.strokeStyle = '#3f93c6'; g.lineWidth = s[4] * 2 * AK; g.beginPath(); g.moveTo(s[0] * AK, s[1] * AK); g.lineTo(s[2] * AK, s[3] * AK); g.stroke(); });
    g.strokeStyle = 'rgba(190,230,255,0.45)'; g.lineWidth = 1.6; g.beginPath(); C.RIVER_SEGS.forEach(function (s) { g.moveTo(s[0] * AK, s[1] * AK); g.lineTo(s[2] * AK, s[3] * AK); }); g.stroke();
    // làng: nền đá cuội, hồ giữa làng và các mái nhà nhìn từ trên xuống
    g.fillStyle = '#b9ab8c'; g.beginPath(); g.arc(HUB.x * AK, HUB.y * AK, C.VILLAGE.R * 0.72 * AK, 0, 6.2832); g.fill();
    g.fillStyle = '#3f93c6'; g.beginPath(); g.arc(HUB.x * AK, HUB.y * AK, C.VILLAGE.LAKE.r * AK, 0, 6.2832); g.fill();
    G.props.forEach(function (o) {
      if (o.k === 'tree' || o.k === 'boulder') { return; }
      if (G.dist(o.x, o.y, HUB.x, HUB.y) < C.VILLAGE.R * 0.9 && (o.k === 'house' || o.k === 'tavern' || o.k === 'church' || o.k === 'smith' || o.k === 'shop' || o.k === 'barn')) {
        g.fillStyle = '#b8503a'; g.fillRect(o.x * AK - 4, o.y * AK - 4, 8, 8); g.fillStyle = '#7a3322'; g.fillRect(o.x * AK - 4, o.y * AK - 4, 8, 2);
      }
    });
    // cây (tán tròn có điểm sáng) và đá, sắp theo y để cây phía dưới đè lên cây phía trên
    var trees = [];
    G.props.forEach(function (o) { if (o.k === 'tree') { trees.push(o); } });
    trees.sort(function (a, b) { return a.y - b.y; });
    trees.forEach(function (o) {
      z = o.z !== undefined ? o.z : G.zoneIndexAt(o.x, o.y); q = CROWN[z] || CROWN[0];
      var r = 3.4 + (o.s || 1) * 1.1;
      g.fillStyle = 'rgba(0,0,0,0.22)'; g.beginPath(); g.arc(o.x * AK + 1.5, o.y * AK + 1.5, r, 0, 6.2832); g.fill();
      g.fillStyle = q[0]; g.beginPath(); g.arc(o.x * AK, o.y * AK, r, 0, 6.2832); g.fill();
      g.fillStyle = q[1]; g.beginPath(); g.arc(o.x * AK - r * 0.28, o.y * AK - r * 0.3, r * 0.55, 0, 6.2832); g.fill();
    });
    g.fillStyle = '#8a8a92';
    G.props.forEach(function (o) { if (o.k === 'boulder') { g.beginPath(); g.arc(o.x * AK, o.y * AK, 3.2, 0, 6.2832); g.fill(); } });
    C.BRIDGES.forEach(function (b) {
      g.save(); g.translate(b.x * AK, b.y * AK); g.rotate(b.ang); g.fillStyle = '#a07a46'; g.strokeStyle = '#4a321a'; g.lineWidth = 1;
      g.fillRect(-b.len * AK / 2, -b.w * AK / 2 - 1, b.len * AK, b.w * AK + 2); g.strokeRect(-b.len * AK / 2, -b.w * AK / 2 - 1, b.len * AK, b.w * AK + 2); g.restore();
    });
    G.SPRINGS.forEach(function (sp) {                                   // Trụ Nước Thánh: vòng nước sáng nhìn từ trên
      g.fillStyle = 'rgba(120,230,255,0.45)'; g.beginPath(); g.arc(sp.x * AK, sp.y * AK, sp.r * AK, 0, 6.2832); g.fill();
      g.strokeStyle = '#bff4ff'; g.lineWidth = 1.5; g.stroke();
    });
    // hơi tối dần ra phía rìa để có chiều sâu
    return c;
  }

  G.drawMinimap = function () {
    var P = G.P, g = mctx, MC = G.MAPCOL, i, p;
    ox = P.x; oy = P.y;
    g.setTransform(SC, 0, 0, SC, 0, 0);
    g.clearRect(0, 0, MMS, MMS);                                  // tối giản: nền tối bán trong suốt (CSS), chỉ chấm bi + 2 vòng khoảng cách mờ
    g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = 0.6;
    g.beginPath(); g.arc(MMS / 2, MMS / 2, MMS * 0.25, 0, 6.2832); g.stroke(); g.beginPath(); g.arc(MMS / 2, MMS / 2, MMS * 0.46, 0, 6.2832); g.stroke();
    // chấm bi theo chức năng
    for (i = 0; i < G.packs.length; i++) {
      p = G.packs[i];
      if (Math.abs(p.x - P.x) < MM_RANGE + p.r && Math.abs(p.y - P.y) < MM_RANGE + p.r) {
        g.fillStyle = p.color; g.globalAlpha = 0.22; g.beginPath(); g.arc(mx(p.x), my(p.y), p.r * MK, 0, 6.2832); g.fill(); g.globalAlpha = 1;   // vòng mờ cho biết cỡ bãi
        dotAt(g, mx(p.x), my(p.y), 3, p.color);
      }
    }
    for (i = 0; i < G.monsters.length; i++) {                      // chấm đỏ cho từng quái đang nằm trong khung màn hình
      p = G.monsters[i];
      if (!p.dead && G.monsterOnScreen(p, true)) { dotAt(g, mx(p.x), my(p.y), 1.7, '#ff3b3b', '#3a0606'); }
    }
    G.SPRINGS.forEach(function (sp) { edgeDot(g, sp.x, sp.y, 2.4, MC.spring); });
    edgeDot(g, G.SHOP_NPC.x, G.SHOP_NPC.y, 3, MC.shop, '#5a3d05');
    if (Math.abs(G.SHOP_NPC.x - P.x) < MM_RANGE && Math.abs(G.SHOP_NPC.y - P.y) < MM_RANGE) { g.fillStyle = '#5a3d05'; g.font = '700 4.4px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', mx(G.SHOP_NPC.x), my(G.SHOP_NPC.y) + 0.3); }
    var bi = edgeDot(g, BOSS.x, BOSS.y, 3.4, MC.boss, '#2a0a0a');
    if (bi) { g.strokeStyle = MC.boss; g.lineWidth = 0.9; g.beginPath(); g.arc(mx(BOSS.x), my(BOSS.y), 6, 0, 6.2832); g.stroke(); }
    if (G.nav) { edgeDot(g, G.nav.x, G.nav.y, 3.4, '#ffd76a', '#ffffff'); }     // đích dẫn đường: chấm vàng viền trắng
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
    $('zoneTxt').textContent = G.zoneName() + ' \u2022 T\u1ea7ng 1';
    var d = $('dangerTxt');
    var safe = G.safeAt(P.x, P.y);
    if (safe) { d.hidden = false; d.textContent = 'Vùng an toàn'; d.style.color = '#7fe8ff'; }
    else if (pk) { d.hidden = false; d.textContent = G.TIER_NAMES[pk.tier] + ' · Lv ' + pk.lv[0] + '–' + pk.lv[1]; d.style.color = pk.color; }
    else { d.hidden = true; }
    if (safe && !wasSafe && performance.now() - lastBanner > 1500) { showSafeBanner(); }
    wasSafe = !!safe;
    var pid = pk ? pk.id : -1;
    if (pid !== savedPack) { if (savedPack !== -2) { G.saveGame('zone'); } savedPack = pid; }
    if (G.updateCharHud) { G.updateCharHud(); }
    updateTarget();
    if (G.navUpdate) { G.navUpdate(); }
    drawMinimap();
    if (G.refreshBigMap) { G.refreshBigMap(); }
  };

  // ---------- thanh mục tiêu giữa trên (quái đang bị đánh; Boss có khung to hơn) ----------
  var tgtEl = $('tgt');
  function updateTarget() {
    var m = G.target;
    if (!m || m.dead || m.hp <= 0) { tgtEl.hidden = true; return; }
    tgtEl.hidden = false; tgtEl.classList.toggle('boss', !!m.boss);
    $('tgtName').textContent = 'Lv.' + m.lv + ' ' + (m.name || m.type.name);
    $('tgtSub').textContent = m.boss ? 'Chúa Tể Tầng 1' : G.TIER_NAMES[m.z] + (m.pk >= 0 ? ' · bầy' : ' · lẻ');
    $('tgtBar').style.width = Math.max(0, m.hp / m.maxHp * 100) + '%';
    $('tgtTxt').textContent = 'HP: ' + Math.ceil(m.hp).toLocaleString('vi-VN') + ' / ' + m.maxHp.toLocaleString('vi-VN');
  }

  // ---------- màn hình ngang: co giãn HUD theo chiều cao màn, nhắc xoay ngang, FPS và giờ ----------
  function fitHud() {
    var k = Math.max(0.8, Math.min(1.6, window.innerHeight / 420));
    document.documentElement.style.setProperty('--hs', k.toFixed(3));
    document.documentElement.style.setProperty('--u', (window.innerHeight / 756).toFixed(4) + 'px');   // 1 đơn vị = 1 điểm ảnh của ảnh mẫu 1344x756 (nút góc dưới tính theo chiều cao màn)
    document.body.classList.toggle('portrait', window.innerHeight > window.innerWidth);
  }
  window.addEventListener('resize', fitHud); window.addEventListener('orientationchange', fitHud); fitHud();
  function lockLandscape() { try { if (screen.orientation && screen.orientation.lock) { var r = screen.orientation.lock('landscape'); if (r && r.catch) { r.catch(function () {}); } } } catch (e) {} }
  document.addEventListener('fullscreenchange', function () { if (document.fullscreenElement) { lockLandscape(); } });
  document.addEventListener('webkitfullscreenchange', function () { if (document.webkitFullscreenElement) { lockLandscape(); } });
  var fpsN = 0, fpsT = performance.now();
  (function fpsLoop(t) {
    fpsN++;
    if (t - fpsT >= 1000) {
      var d = new Date(), pad = function (n) { return (n < 10 ? '0' : '') + n; };
      $('fpsTxt').textContent = Math.round(fpsN * 1000 / (t - fpsT)) + ' FPS · ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
      fpsN = 0; fpsT = t;
    }
    requestAnimationFrame(fpsLoop);
  })(performance.now());

  // ---------- nút toàn màn hình (ẩn nếu trình duyệt không hỗ trợ, ví dụ iPhone) ----------
  var fsBtn = $('fsBtn'), root = document.documentElement;
  var reqFS = root.requestFullscreen || root.webkitRequestFullscreen;
  function isFull() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  if (reqFS && (document.fullscreenEnabled || document.webkitFullscreenEnabled)) {
    fsBtn.hidden = false;
    fsBtn.addEventListener('click', function () {
      try {
        if (isFull()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); }
        else { var r = reqFS.call(root); if (r && r.then) { r.then(lockLandscape, function () {}); } }
      } catch (e) { /* bỏ qua */ }
    });
    var onFS = function () { document.body.classList.toggle('is-full', isFull()); };
    document.addEventListener('fullscreenchange', onFS);
    document.addEventListener('webkitfullscreenchange', onFS);
  }
})(window.Game);
