/*
  BẢN ĐỒ LỚN (Bước 11)
  Chạm vào bản đồ nhỏ (hoặc nhấn phím M) để mở. Hiện toàn bộ Tầng 1: đường, hồ, làng, NPC Cửa Hàng, các Trụ Nước Thánh,
  Boss và từng BẦY QUÁI (vòng màu theo loại, nhãn "Lv thấp–cao"). Chạm vào một bầy trên bản đồ (hoặc trong danh sách bên dưới)
  để chọn: bầy được khoanh trắng, có đường nét đứt từ chỗ bạn tới đó, kèm tên, loại quái, số quái và khoảng cách.
  Đóng: nút X, chạm nền ngoài bảng, phím Esc hoặc M.
  Màu và tên loại lấy từ G.MAPCOL / G.TIER_NAMES (ui.js); dữ liệu bầy ở CFG.PACKS (config.js).
*/
(function (G) {
  'use strict';
  var C = G.CFG, W = C.W, HUB = C.HUB, BOSS = C.BOSS, $ = G.$, MC = G.MAPCOL, panel = $('mapPanel');
  var S = 900, K = S / W, sel = -1, built = false, cv, ctx, info, rows = [];

  // đích của một mục đã chọn: { x, y, r (bán kính coi là tới nơi), name, sel }
  function targetOf(s) {
    var p, i, bd = 1e12, d, bi = 0;
    if (s === 'boss') { return { x: BOSS.x, y: BOSS.y, r: 650, name: BOSS.name, sel: s }; }
    if (s === 'shop') { return { x: G.SHOP_NPC.x, y: G.SHOP_NPC.y, r: 220, name: 'NPC Cửa Hàng', sel: s }; }
    if (typeof s === 'string' && s.charAt(0) === 's') { i = +s.slice(1); p = G.SPRINGS[i]; return p ? { x: p.x, y: p.y, r: p.r, name: 'Trụ Nước Thánh', sel: s } : null; }
    if (typeof s === 'number' && s >= 0 && G.packs[s]) { p = G.packs[s]; return { x: p.x, y: p.y, r: p.r * 0.6, name: p.name, sel: s }; }
    return null;
  }
  function select(s) {
    var tg;
    if (s === 'spring') {                                           // trụ gần bạn nhất
      bd2 = 1e12;
      G.SPRINGS.forEach(function (sp, i) { var d = G.dist(G.P.x, G.P.y, sp.x, sp.y); if (d < bd2) { bd2 = d; s = 's' + i; } });
    }
    sel = s; tg = targetOf(sel);
    if (tg) { G.setNav(tg); } else if (G.clearNav) { G.clearNav(); }
    G.refreshBigMap();
  }
  var bd2 = 1e12;

  function lvTxt(p) { return 'Lv ' + p.lv[0] + '–' + p.lv[1]; }
  function dm(x, y) { return Math.round(G.dist(G.P.x, G.P.y, x, y) / 10); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  function build() {
    var h = '<div class="sheet mapsheet" role="dialog" aria-label="Bản đồ lớn"><div class="phead"><div><small>THÁP TRĂM TẦNG · TẦNG 1</small><b>Bản Đồ Lớn</b></div>' +
      '<button type="button" class="iconbtn" data-act="close" aria-label="Đóng"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button></div>' +
      '<div class="mbody"><canvas id="bigMapCv" width="' + S + '" height="' + S + '"></canvas><div class="mside">' +
      '<div class="mlegend"><span><i style="background:' + MC.player + '"></i>Bạn</span><span><i style="background:' + MC.shop + '"></i>Cửa Hàng</span><span><i style="background:' + MC.spring + '"></i>Trụ Nước Thánh</span><span><i style="background:' + MC.boss + '"></i>Boss</span><span><i style="background:#6fb6c0"></i>Sông suối</span><span><i style="background:' + MC.bridge + '"></i>Cầu</span>' +
      '</div><div class="mlegend">';
    [0, 1, 2, 3].forEach(function (t) { h += '<span><i style="background:' + TIERC[t] + '"></i>' + G.TIER_NAMES[t] + ' ' + ['Lv 1–' + C.TIER_LV[0], 'Lv ' + C.TIER_LV[0] + '–' + C.TIER_LV[1], 'Lv ' + C.TIER_LV[1] + '–' + C.TIER_LV[2], 'Lv ' + C.TIER_LV[2] + '+'][t] + '</span>'; });
    h += '</div><div class="minfo" id="mapInfo"></div><h3>Các bãi quái</h3><div class="mlist" id="mapList">';
    G.packs.forEach(function (p) {
      h += '<button type="button" class="mrow" data-pk="' + p.id + '"><i style="background:' + TIERC[p.tier] + '"></i><b>' + esc(p.name) + '</b><span>' + lvTxt(p) + '</span><em data-d="' + p.id + '"></em></button>';
    });
    h += '<button type="button" class="mrow" data-pk="shop"><i style="background:' + MC.shop + '"></i><b>NPC Cửa Hàng</b><span>Làng</span><em data-d="shop"></em></button>';
    h += '<button type="button" class="mrow" data-pk="spring"><i style="background:' + MC.spring + '"></i><b>Trụ Nước Thánh gần nhất</b><span>Hồi máu</span><em data-d="spring"></em></button>';
    h += '<button type="button" class="mrow" data-pk="boss"><i style="background:' + MC.boss + '"></i><b>' + esc(BOSS.name) + '</b><span>Lv ' + BOSS.level + '</span><em data-d="boss"></em></button></div></div></div></div>';
    panel.innerHTML = h;
    cv = $('bigMapCv'); ctx = cv.getContext('2d'); info = $('mapInfo');
    rows = [].slice.call(panel.querySelectorAll('.mrow'));
    built = true;
  }

  // ---------- phong cách BẢN VẼ KHẢO CỔ: giấy da, mực nâu, các mảng màu nước ----------
  var INK = '#3d2a14', SERIF = 'Georgia, "Times New Roman", serif';
  var WASH = ['#8fbf6a', '#e0a850', '#8aa0c0', '#c4606e'];            // màu nước nền theo vùng cảnh quan (chỉ để cho đẹp, không phải ranh giới)
  var TIERC = ['#4fae55', '#e08a24', '#7a64cf', '#c83f3a'];           // màu bầy quái trên giấy: Slime, Sói, Oan hồn, Quỷ
  G.MAPCOL.tier = TIERC;
  var base = null;

  function buildBase() {
    var c = document.createElement('canvas'); c.width = c.height = S;
    var g = c.getContext('2d'), R = G.mkRng(2024), i, j, p;
    // giấy da: nền, vết loang, xơ giấy, viền sẫm
    g.fillStyle = '#e8d6a6'; g.fillRect(0, 0, S, S);
    for (i = 0; i < 900; i++) { g.fillStyle = 'rgba(' + (R() < 0.5 ? '150,110,50' : '255,245,210') + ',' + (0.025 + R() * 0.04) + ')'; g.beginPath(); g.arc(R() * S, R() * S, 8 + R() * 50, 0, 6.2832); g.fill(); }
    for (i = 0; i < 700; i++) { g.strokeStyle = 'rgba(110,80,40,' + (0.05 + R() * 0.08) + ')'; g.lineWidth = 0.7; var fx = R() * S, fy = R() * S; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + (R() - 0.5) * 14, fy + (R() - 0.5) * 14); g.stroke(); }
    // màu nước theo vùng cảnh quan: ảnh 16 x 16 phóng to có làm mịn, trộn kiểu nhân (multiply) lên giấy
    var tc = document.createElement('canvas'); tc.width = tc.height = G.ZN; var tg = tc.getContext('2d');
    for (i = 0; i < G.ZN; i++) { for (j = 0; j < G.ZN; j++) { tg.fillStyle = WASH[G.zoneGrid[i][j]]; tg.fillRect(j, i, 1, 1); } }
    g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.62; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(tc, 0, 0, S, S); g.restore();
    // viền giấy cháy sẫm
    var vg = g.createRadialGradient(S / 2, S / 2, S * 0.38, S / 2, S / 2, S * 0.74);
    vg.addColorStop(0, 'rgba(90,55,20,0)'); vg.addColorStop(1, 'rgba(90,55,20,0.55)'); g.fillStyle = vg; g.fillRect(0, 0, S, S);

    // cây và đá vẽ mực nhỏ (lấy mẫu từ cảnh vật thật)
    var trees = [], rocks = [];
    G.props.forEach(function (o) { if (o.k === 'tree') { trees.push(o); } else if (o.k === 'boulder') { rocks.push(o); } });
    var st = Math.max(1, Math.floor(trees.length / 700));
    g.lineWidth = 1;
    for (i = 0; i < trees.length; i += st) {
      p = trees[i]; var tx = p.x * K, ty = p.y * K;
      g.fillStyle = 'rgba(46,84,40,0.55)'; g.strokeStyle = 'rgba(40,52,24,0.6)';
      g.beginPath(); g.moveTo(tx, ty - 6); g.lineTo(tx + 3.6, ty); g.lineTo(tx - 3.6, ty); g.closePath(); g.fill(); g.stroke();
    }
    st = Math.max(1, Math.floor(rocks.length / 160));
    g.fillStyle = 'rgba(120,108,90,0.6)'; g.strokeStyle = 'rgba(60,46,30,0.7)';
    for (i = 0; i < rocks.length; i += st) { p = rocks[i]; g.beginPath(); g.moveTo(p.x * K - 5, p.y * K + 2); g.lineTo(p.x * K - 1, p.y * K - 5); g.lineTo(p.x * K + 5, p.y * K + 2); g.closePath(); g.fill(); g.stroke(); }

    // hồ và sông: bờ mực, nước xanh ngọc, vệt sóng
    g.lineCap = 'round'; g.lineJoin = 'round';
    C.PONDS.forEach(function (q) { if (q.r) { g.fillStyle = '#6fb6c0'; g.strokeStyle = '#2f5a63'; g.lineWidth = 1.6; g.beginPath(); g.arc(q.x * K, q.y * K, Math.max(4, q.r * K), 0, 6.2832); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 1; g.beginPath(); g.arc(q.x * K - 1, q.y * K - 1, Math.max(2, q.r * K * 0.55), 3.4, 5.2); g.stroke(); } });
    C.RIVER_SEGS.forEach(function (s) { g.strokeStyle = '#2f5a63'; g.lineWidth = Math.max(5, s[4] * 2 * K * 1.55) + 3; g.beginPath(); g.moveTo(s[0] * K, s[1] * K); g.lineTo(s[2] * K, s[3] * K); g.stroke(); });
    C.RIVER_SEGS.forEach(function (s) { g.strokeStyle = '#6fb6c0'; g.lineWidth = Math.max(5, s[4] * 2 * K * 1.55); g.beginPath(); g.moveTo(s[0] * K, s[1] * K); g.lineTo(s[2] * K, s[3] * K); g.stroke(); });
    g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 1.2; g.setLineDash([8, 12]);
    g.beginPath(); C.RIVER_SEGS.forEach(function (s) { g.moveTo(s[0] * K, s[1] * K); g.lineTo(s[2] * K, s[3] * K); }); g.stroke(); g.setLineDash([]);
    // lối mòn: nét mực đứt
    g.strokeStyle = 'rgba(80,52,24,0.85)'; g.lineWidth = 1.7; g.setLineDash([6, 5]);
    g.beginPath(); C.ROADS.forEach(function (s) { g.moveTo(s[0][0] * K, s[0][1] * K); g.lineTo(s[1][0] * K, s[1][1] * K); }); g.stroke(); g.setLineDash([]);
    // cầu: ván gỗ có viền mực
    C.BRIDGES.forEach(function (bg) {
      g.save(); g.translate(bg.x * K, bg.y * K); g.rotate(bg.ang);
      g.fillStyle = '#b98a4c'; g.strokeStyle = INK; g.lineWidth = 1.5; var L = bg.len * K + 6;
      g.fillRect(-L / 2, -5.5, L, 11); g.strokeRect(-L / 2, -5.5, L, 11);
      g.lineWidth = 1; g.beginPath(); for (var q = -L / 2 + 4; q < L / 2; q += 5) { g.moveTo(q, -5.5); g.lineTo(q, 5.5); } g.stroke();
      g.restore();
    });

    // làng: vài mái nhà vẽ mực quanh hồ giữa làng
    g.fillStyle = 'rgba(214,184,120,0.85)'; g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath(); g.arc(HUB.x * K, HUB.y * K, C.VILLAGE.R * 0.62 * K, 0, 6.2832); g.fill(); g.stroke();
    g.fillStyle = '#6fb6c0'; g.beginPath(); g.arc(HUB.x * K, HUB.y * K, C.VILLAGE.LAKE.r * K, 0, 6.2832); g.fill(); g.stroke();
    for (i = 0; i < 9; i++) {
      var a = i * 0.7 + 0.3, hx = HUB.x * K + Math.cos(a) * C.VILLAGE.R * 0.46 * K, hy = HUB.y * K + Math.sin(a) * C.VILLAGE.R * 0.46 * K;
      g.fillStyle = '#c0583c'; g.beginPath(); g.moveTo(hx - 4.5, hy); g.lineTo(hx, hy - 5.5); g.lineTo(hx + 4.5, hy); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#efe0b0'; g.fillRect(hx - 3.2, hy, 6.4, 4); g.strokeRect(hx - 3.2, hy, 6.4, 4);
    }

    // bầy quái: vòng tô màu nước có nét chéo, viền mực đứt, chấm tâm, thẻ cấp
    function tag(txt, x, y, col) {
      g.font = '700 14px ' + SERIF; var w = g.measureText(txt).width + 12; x = Math.max(w / 2 + 20, Math.min(S - w / 2 - 20, x)); y = Math.max(28, Math.min(S - 112, y));
      g.fillStyle = 'rgba(246,234,200,0.94)'; g.strokeStyle = INK; g.lineWidth = 1.2; g.beginPath(); g.rect(x - w / 2, y - 9, w, 18); g.fill(); g.stroke();
      g.fillStyle = col || INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, x, y + 0.5);
    }
    G.packs.forEach(function (pk) {
      var x = pk.x * K, y = pk.y * K, r = pk.r * K, col = TIERC[pk.tier];
      g.save(); g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.clip();
      g.fillStyle = col; g.globalAlpha = 0.30; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = 0.65; g.strokeStyle = col; g.lineWidth = 1.2;
      g.beginPath(); for (var q = -r * 2; q < r * 2; q += 5) { g.moveTo(x - r + q, y + r); g.lineTo(x + q, y - r); } g.stroke(); g.restore();
      g.strokeStyle = INK; g.lineWidth = 1.8; g.setLineDash([7, 4]); g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.stroke(); g.setLineDash([]);
      g.fillStyle = col; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, 5.5, 0, 6.2832); g.fill(); g.stroke();
      tag(lvTxt(pk), x, y + r + 14, INK);
    });

    // Trụ Nước Thánh: vòng chấm, chấm xanh ngọc có giọt nước
    G.SPRINGS.forEach(function (sp) {
      var x = sp.x * K, y = sp.y * K;
      g.strokeStyle = 'rgba(30,110,130,0.7)'; g.lineWidth = 1.3; g.setLineDash([2, 3]); g.beginPath(); g.arc(x, y, Math.max(8, sp.r * K), 0, 6.2832); g.stroke(); g.setLineDash([]);
      g.fillStyle = MC.spring; g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, 6, 0, 6.2832); g.fill(); g.stroke();
      g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, y - 3.4); g.quadraticCurveTo(x + 3, y + 0.5, x, y + 2.8); g.quadraticCurveTo(x - 3, y + 0.5, x, y - 3.4); g.fill();
    });
    // NPC Cửa Hàng + tên làng
    g.font = 'italic 700 16px ' + SERIF; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 3; g.strokeStyle = 'rgba(246,234,200,0.9)'; g.strokeText(C.VILLAGE.NAME, HUB.x * K, HUB.y * K - 36); g.fillStyle = INK; g.fillText(C.VILLAGE.NAME, HUB.x * K, HUB.y * K - 36);
    g.fillStyle = MC.shop; g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.arc(G.SHOP_NPC.x * K, G.SHOP_NPC.y * K, 7, 0, 6.2832); g.fill(); g.stroke();
    g.fillStyle = INK; g.font = '700 10px system-ui, sans-serif'; g.fillText('$', G.SHOP_NPC.x * K, G.SHOP_NPC.y * K + 0.5);
    tag('Cửa Hàng', G.SHOP_NPC.x * K, G.SHOP_NPC.y * K + 20, '#7a4a05');
    // Boss: dấu đỏ có gai
    var bx = BOSS.x * K, by = BOSS.y * K;
    g.fillStyle = 'rgba(200,50,50,0.28)'; g.strokeStyle = '#8a1c1c'; g.lineWidth = 1.6; g.beginPath(); g.arc(bx, by, 22, 0, 6.2832); g.fill(); g.stroke();
    g.beginPath(); for (i = 0; i < 12; i++) { var aa = i * Math.PI / 6; g.moveTo(bx + Math.cos(aa) * 22, by + Math.sin(aa) * 22); g.lineTo(bx + Math.cos(aa) * 29, by + Math.sin(aa) * 29); } g.stroke();
    g.fillStyle = MC.boss; g.strokeStyle = INK; g.beginPath(); g.arc(bx, by, 8, 0, 6.2832); g.fill(); g.stroke();
    g.strokeStyle = '#f6eac8'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(bx - 3.5, by - 3.5); g.lineTo(bx + 3.5, by + 3.5); g.moveTo(bx + 3.5, by - 3.5); g.lineTo(bx - 3.5, by + 3.5); g.stroke();
    tag('Boss Lv ' + BOSS.level, bx - 24, by + 42, '#8a1c1c');

    // khung bản đồ: viền đôi có vạch chia, la bàn, thước tỉ lệ, tiêu đề
    g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(6, 6, S - 12, S - 12); g.lineWidth = 1; g.strokeRect(13, 13, S - 26, S - 26);
    g.lineWidth = 1; g.beginPath(); for (i = 1; i < 20; i++) { var tp = 13 + i * (S - 26) / 20; g.moveTo(tp, 6); g.lineTo(tp, 13); g.moveTo(tp, S - 6); g.lineTo(tp, S - 13); g.moveTo(6, tp); g.lineTo(13, tp); g.moveTo(S - 6, tp); g.lineTo(S - 13, tp); } g.stroke();
    var cx = 70, cy = S - 70;                                                                  // la bàn
    g.fillStyle = 'rgba(246,234,200,0.8)'; g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath(); g.arc(cx, cy, 40, 0, 6.2832); g.fill(); g.stroke(); g.beginPath(); g.arc(cx, cy, 33, 0, 6.2832); g.stroke();
    [[0, -1, '#a02a2a'], [1, 0, INK], [0, 1, INK], [-1, 0, INK]].forEach(function (d, n) {
      var px = -d[1], py = d[0]; g.fillStyle = d[2]; g.beginPath(); g.moveTo(cx + d[0] * 38, cy + d[1] * 38); g.lineTo(cx + px * 6, cy + py * 6); g.lineTo(cx - d[0] * 6, cy - d[1] * 6); g.lineTo(cx - px * 6, cy - py * 6); g.closePath(); g.fill(); g.stroke();
    });
    g.fillStyle = INK; g.font = '700 15px ' + SERIF; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('B', cx, cy - 52);
    var sw = 2000 * K;                                                                         // thước: 2000 pixel = 200 m
    g.fillStyle = INK; g.fillRect(S - 40 - sw, S - 40, sw / 2, 5); g.fillStyle = '#f6eac8'; g.fillRect(S - 40 - sw / 2, S - 40, sw / 2, 5); g.strokeStyle = INK; g.lineWidth = 1; g.strokeRect(S - 40 - sw, S - 40, sw, 5);
    g.fillStyle = INK; g.font = 'italic 13px ' + SERIF; g.textAlign = 'right'; g.fillText('200 m', S - 40, S - 50);
    g.textAlign = 'left'; g.font = 'italic 700 20px ' + SERIF; g.lineWidth = 4; g.strokeStyle = 'rgba(246,234,200,0.85)'; g.strokeText('Tầng 1 · Bản vẽ khảo cổ', 28, 40); g.fillText('Tầng 1 · Bản vẽ khảo cổ', 28, 40);
    base = c;
  }

  function draw() {
    var P = G.P, g = ctx, t = performance.now(), p;
    if (!base) { buildBase(); }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(base, 0, 0);
    g.lineCap = 'round';
    var tg = targetOf(sel);
    if (tg) {                                                        // mục đang chọn: khoanh mực đỏ + đường dẫn nét đứt vàng có mũi tên
      g.strokeStyle = '#8a1c1c'; g.lineWidth = 3; g.beginPath(); g.arc(tg.x * K, tg.y * K, Math.max(16, tg.r * K + 5), 0, 6.2832); g.stroke();
      var pts = G.nav ? G.navPoints() : G.navPath(P.x, P.y, tg.x, tg.y), ax = P.x * K, ay = P.y * K, i, nx, ny, L, q, a;
      g.lineJoin = 'round';
      for (i = 0; i < pts.length; i++) {
        nx = pts[i][0] * K; ny = pts[i][1] * K;
        g.strokeStyle = 'rgba(61,42,20,0.9)'; g.lineWidth = 6; g.beginPath(); g.moveTo(ax, ay); g.lineTo(nx, ny); g.stroke();
        g.strokeStyle = '#ffd76a'; g.lineWidth = 3.2; g.setLineDash([9, 7]); g.lineDashOffset = -(t / 40) % 16; g.beginPath(); g.moveTo(ax, ay); g.lineTo(nx, ny); g.stroke(); g.setLineDash([]);
        L = Math.hypot(nx - ax, ny - ay); a = Math.atan2(ny - ay, nx - ax);
        for (q = 40; q < L - 14; q += 64) {                          // mũi tên nhỏ dọc đường
          g.save(); g.translate(ax + Math.cos(a) * q, ay + Math.sin(a) * q); g.rotate(a); g.fillStyle = '#ffd76a'; g.strokeStyle = INK; g.lineWidth = 1.6;
          g.beginPath(); g.moveTo(7, 0); g.lineTo(-5, -6); g.lineTo(-2, 0); g.lineTo(-5, 6); g.closePath(); g.fill(); g.stroke(); g.restore();
        }
        ax = nx; ay = ny;
      }
      g.lineDashOffset = 0;
    }
    var pu = (t % 1400) / 1400;                                      // người chơi: chấm trắng viền mực, vòng sáng lan ra
    g.strokeStyle = 'rgba(61,42,20,' + (0.8 * (1 - pu)) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(P.x * K, P.y * K, 7 + pu * 14, 0, 6.2832); g.stroke();
    g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 2.2; g.beginPath(); g.arc(P.x * K, P.y * K, 6.5, 0, 6.2832); g.fill(); g.stroke();
  }

  function infoText() {
    var tg = targetOf(sel), p, n, base, nv = G.nav && tg && G.nav.sel === sel ? '<br><small>Đang dẫn đường: theo mũi tên vàng trên màn hình. <button type="button" class="navbtn" data-act="clearnav">Hủy</button></small>' : '';
    if (!tg) { return 'Chạm vào một địa điểm (bầy quái, Cửa Hàng, Trụ Nước Thánh, Boss) để được dẫn đường tới đó. Ngoài các bãi còn quái lẻ rải rác khắp map (' + (G.lonerCount || 0) + ' con), cấp càng xa làng càng cao.'; }
    if (sel === 'boss') { base = '<b style="color:#ff6a5e">' + esc(BOSS.name) + '</b> · Lv ' + BOSS.level; }
    else if (sel === 'shop') { base = '<b style="color:' + MC.shop + '">NPC Cửa Hàng</b> · bình hồi phục, Đá May Mắn'; }
    else if (typeof sel === 'string') { base = '<b style="color:' + MC.spring + '">Trụ Nước Thánh</b> · vùng an toàn, hồi máu'; }
    else { p = G.packs[sel]; n = p.count || p.n; base = '<b style="color:' + TIERC[p.tier] + '">' + esc(p.name) + '</b> · ' + G.TIER_NAMES[p.tier] + ' ' + lvTxt(p) + ' · ' + n + ' quái'; }
    return base + ' · cách bạn ' + dm(tg.x, tg.y) + ' m' + nv;
  }

  G.refreshBigMap = function () {
    if (panel.hidden) { return; }
    draw();
    info.innerHTML = infoText();
    rows.forEach(function (r) {
      var k = r.getAttribute('data-pk'), on = String(sel) === k || (k === 'spring' && typeof sel === 'string' && sel.charAt(0) === 's');
      r.classList.toggle('on', on);
      var q = k === 'spring' ? (G.nearestSpring(G.P.x, G.P.y) || {}).sp : null, tt = k === 'boss' ? BOSS : (k === 'shop' ? G.SHOP_NPC : (k === 'spring' ? q : G.packs[+k]));
      r.lastChild.textContent = (tt ? dm(tt.x, tt.y) : 0) + ' m';
    });
  };

  function open() { if (!built) { build(); } if (G.nav && G.nav.sel !== undefined) { sel = G.nav.sel; } panel.hidden = false; G.refreshBigMap(); }
  function close() { panel.hidden = true; }
  G.openBigMap = open; G.closeBigMap = close;
  window.addEventListener('keydown', function (e) { var k = e.key.toLowerCase(); if (k === 'm') { if (panel.hidden) { open(); } else { close(); } } else if (k === 'escape') { close(); } });

  panel.addEventListener('click', function (e) {
    if (e.target === panel) { close(); return; }
    var t = e.target.closest ? e.target.closest('button') : null;
    if (t) {
      var act = t.getAttribute('data-act');
      if (act === 'close') { close(); return; }
      if (act === 'clearnav') { G.clearNav(); sel = -1; G.refreshBigMap(); return; }
      var k = t.getAttribute('data-pk');
      if (k) { select(k === 'boss' || k === 'shop' || k === 'spring' ? k : +k); }
      return;
    }
    if (e.target === cv) {                                             // chạm lên bản đồ: chọn địa điểm gần nhất (ưu tiên Boss, Cửa Hàng, Trụ rồi tới bầy)
      var bb = cv.getBoundingClientRect(), wx = (e.clientX - bb.left) / bb.width * W, wy = (e.clientY - bb.top) / bb.height * W, best = -1, bd = 700, d, i;
      for (i = 0; i < G.packs.length; i++) { d = G.dist(wx, wy, G.packs[i].x, G.packs[i].y); if (d < bd) { bd = d; best = i; } }
      for (i = 0; i < G.SPRINGS.length; i++) { d = G.dist(wx, wy, G.SPRINGS[i].x, G.SPRINGS[i].y) - 250; if (d < bd) { bd = d; best = 's' + i; } }
      if (G.dist(wx, wy, G.SHOP_NPC.x, G.SHOP_NPC.y) < 500) { best = 'shop'; }
      if (G.dist(wx, wy, BOSS.x, BOSS.y) < 700) { best = 'boss'; }
      if (best === -1) { sel = -1; if (G.clearNav) { G.clearNav(); } G.refreshBigMap(); } else { select(best); }
    }
  });
})(window.Game);
