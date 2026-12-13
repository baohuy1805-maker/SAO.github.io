/*
  ĐỊA HÌNH THEO KHU (Bước 9)
  Mỗi khu có "mảng đất" riêng rải trên nền cỏ để nhìn là biết đang ở khu nào, không lặp lại đều đều:
    Khu 1  mảng cỏ sáng (bãi nắng) và đám hoa
    Khu 2  thảm lá rụng cam nâu và nền rừng sẫm
    Khu 3  đầm lầy: vũng nước xanh đục, lau sậy
    Khu 4  đất cháy tím đen, nứt toác có lửa âm ỉ
  Mảng đất vẽ sẵn thành vài hình mẫu nhỏ rồi dán lên (nhẹ máy), chia theo ô mịn của ZONE_GRID để chỉ vẽ phần đang nhìn thấy.
  Hàm vẽ: Game.drawBiomeGround(cx, cy, now), gọi trong drawGround (render.js).
*/
(function (G) {
  'use strict';
  var C = G.CFG, HUB = C.HUB, V = C.VILLAGE, BOSS = C.BOSS, N = G.ZN, CELL = G.ZCELL;
  var ctx = G.gfx.ctx, TAU = Math.PI * 2;

  // hình mẫu: vết mờ tròn mềm viền
  function blob(rgb, a0, extra) {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, 'rgba(' + rgb + ',' + a0 + ')'); gr.addColorStop(0.65, 'rgba(' + rgb + ',' + (a0 * 0.7) + ')'); gr.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    if (extra) { extra(g); }
    return c;
  }
  var R = G.mkRng(991);
  var SPR = {
    glade: blob('190,235,130', 0.34, function (g) { g.fillStyle = 'rgba(255,255,255,0.16)'; for (var i = 0; i < 9; i++) { g.fillRect(24 + R() * 80, 24 + R() * 80, 3, 3); } }),
    leaf: blob('170,100,40', 0.46, function (g) { g.fillStyle = 'rgba(215,140,50,0.55)'; for (var i = 0; i < 26; i++) { g.beginPath(); g.ellipse(22 + R() * 84, 22 + R() * 84, 3.2, 1.7, R() * 3, 0, TAU); g.fill(); } }),
    forest: blob('6,22,10', 0.42),
    marsh: blob('40,90,105', 0.58, function (g) {
      g.strokeStyle = 'rgba(160,210,230,0.35)'; g.lineWidth = 1.5;
      for (var i = 0; i < 4; i++) { g.beginPath(); g.ellipse(40 + R() * 48, 40 + R() * 48, 7 + R() * 9, 3 + R() * 3, 0, 0, TAU); g.stroke(); }
      g.strokeStyle = 'rgba(90,120,80,0.8)'; g.lineWidth = 1.6;
      for (i = 0; i < 12; i++) { var x = 26 + R() * 76, y = 30 + R() * 70; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * 4, y - 9 - R() * 6); g.stroke(); }
    }),
    scorch: blob('14,2,20', 0.62),
    cracks: blob('14,2,20', 0.55, function (g) {
      g.strokeStyle = 'rgba(255,110,60,0.9)'; g.lineWidth = 1.8; g.lineCap = 'round';
      for (var i = 0; i < 4; i++) {
        var x = 64, y = 64, a = R() * TAU;
        g.beginPath(); g.moveTo(x, y);
        for (var s = 0; s < 4; s++) { a += (R() - 0.5) * 1.4; x += Math.cos(a) * (9 + R() * 8); y += Math.sin(a) * (9 + R() * 8); g.lineTo(x, y); }
        g.stroke();
      }
    })
  };
  // khu -> các kiểu mảng đất [hình, độ đậm]
  var KINDS = [
    [['glade', 1], ['glade', 0.8], ['forest', 0.5]],
    [['leaf', 1], ['leaf', 0.8], ['forest', 1]],
    [['marsh', 1], ['marsh', 0.85], ['forest', 0.7]],
    [['scorch', 1], ['cracks', 1], ['cracks', 1]]
  ];
  var PER_CELL = [3, 4, 4, 4];

  // sinh mảng đất cố định (cùng hạt giống nên mọi người chơi thấy giống nhau)
  var cells = [], i, j, k, n, rr = G.mkRng(5151);
  for (i = 0; i < N; i++) {
    cells.push([]);
    for (j = 0; j < N; j++) {
      var z = G.zoneGrid[i][j], list = [];
      for (n = 0; n < PER_CELL[z]; n++) {
        var x = j * CELL + rr() * CELL, y = i * CELL + rr() * CELL;
        if (Math.hypot(x - HUB.x, y - HUB.y) < V.R + 120) { continue; }
        if (Math.hypot(x - BOSS.x, y - BOSS.y) < BOSS.r + 40) { continue; }
        var kd = KINDS[z][Math.floor(rr() * KINDS[z].length)], s = 240 + rr() * 380;
        list.push({ x: x, y: y, w: s * (1.2 + rr() * 0.7), h: s * (0.8 + rr() * 0.5), rot: rr() * Math.PI, spr: SPR[kd[0]], a: kd[1], glow: kd[0] === 'cracks' });
      }
      cells[i].push(list);
    }
  }


  // ---------- NỀN CỤM CÔNG TRÌNH (Bước 10): G.plots do landmarks.js đẩy vào ----------
  // mỗi kiểu nền vẽ sẵn một lần (256 x 160) rồi co dãn ra đúng cỡ khi dán, nên rất nhẹ
  function plotSpr(fn) { var c = document.createElement('canvas'); c.width = 256; c.height = 160; fn(c.getContext('2d')); return c; }
  function soft(g, rgb, a, inner) {                                  // vệt ô-van mềm viền
    var gr = g.createRadialGradient(128, 80, 8, 128, 80, 128);
    gr.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); gr.addColorStop(inner || 0.7, 'rgba(' + rgb + ',' + a * 0.85 + ')'); gr.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.save(); g.scale(1, 0.625); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.restore();
  }
  function specks(g, n, col, sz) { g.fillStyle = col; for (var q = 0; q < n; q++) { var a = R() * TAU, d = Math.sqrt(R()) * 0.8; g.fillRect(128 + Math.cos(a) * d * 120, 80 + Math.sin(a) * d * 72, sz, sz); } }
  var PLOT = {
    dirt: plotSpr(function (g) { soft(g, '150,118,70', 0.9, 0.62); specks(g, 90, 'rgba(90,64,34,0.5)', 3); specks(g, 50, 'rgba(210,180,120,0.4)', 2); }),
    meadow: plotSpr(function (g) { soft(g, '150,215,105', 0.55, 0.7); specks(g, 40, 'rgba(255,255,255,0.5)', 2); specks(g, 24, 'rgba(255,225,90,0.7)', 3); }),
    rock: plotSpr(function (g) { soft(g, '96,96,106', 0.85, 0.62); specks(g, 70, 'rgba(60,60,70,0.55)', 4); specks(g, 40, 'rgba(160,160,170,0.45)', 3); }),
    grave: plotSpr(function (g) { soft(g, '38,28,44', 0.85, 0.65); specks(g, 50, 'rgba(110,100,120,0.35)', 3); }),
    ash: plotSpr(function (g) { soft(g, '22,10,28', 0.8, 0.7); specks(g, 40, 'rgba(255,110,60,0.55)', 2); specks(g, 60, 'rgba(70,50,80,0.5)', 3); }),
    ring: plotSpr(function (g) {
      soft(g, '120,132,110', 0.5, 0.7);
      g.strokeStyle = 'rgba(214,212,200,0.55)'; g.lineWidth = 7; g.setLineDash([16, 9]);
      g.beginPath(); g.ellipse(128, 80, 92, 56, 0, 0, TAU); g.stroke();
    }),
    field: plotSpr(function (g) {                                  // ruộng: nền đất cày và hàng lúa chín
      var x;
      g.fillStyle = 'rgba(112,82,44,0.95)'; g.beginPath(); g.moveTo(14, 18); g.lineTo(242, 18); g.lineTo(242, 142); g.lineTo(14, 142); g.closePath(); g.fill();
      for (x = 22; x < 238; x += 12) { g.fillStyle = (x / 12) % 2 ? '#c9a93a' : '#a98f2c'; g.fillRect(x, 24, 7, 112); g.fillStyle = 'rgba(255,230,120,0.5)'; g.fillRect(x, 24, 2, 112); }
    })
  };
  var plotCells = null, PB = 1200;                                      // chia ô lớn để chỉ duyệt cụm gần màn hình
  function bucketPlots() {
    plotCells = {};
    (G.plots || []).forEach(function (p) {
      var k = Math.floor(p.x / PB) + ',' + Math.floor(p.y / PB);
      (plotCells[k] || (plotCells[k] = [])).push(p);
    });
  }
  function drawPlots(cx, cy) {
    if (!plotCells) { bucketPlots(); }
    var v = G.view, a, i, p, spr, c0 = Math.floor((cx - 700) / PB), c1 = Math.floor((cx + v.w + 700) / PB), r0 = Math.floor((cy - 900) / PB), r1 = Math.floor((cy + v.h + 900) / PB), x, y;
    for (y = r0; y <= r1; y++) {
      for (x = c0; x <= c1; x++) {
        a = plotCells[x + ',' + y];
        if (!a) { continue; }
        for (i = 0; i < a.length; i++) {
          p = a[i];
          if (p.x + p.w / 2 < cx || p.x - p.w / 2 > cx + v.w || p.y + p.h / 2 < cy || p.y - p.h / 2 > cy + v.h) { continue; }
          spr = PLOT[p.t];
          if (p.t === 'ash' && p.h > 600) { ctx.globalAlpha = 0.9; }
          ctx.drawImage(spr, p.x - p.w / 2, p.y - p.h / 2, p.w, p.h);
          ctx.globalAlpha = 1;
        }
      }
    }
  }

  G.drawBiomeGround = function (cx, cy, now) {
    var v = G.view, c0 = Math.max(0, Math.floor((cx - 500) / CELL)), c1 = Math.min(N - 1, Math.floor((cx + v.w + 500) / CELL));
    var r0 = Math.max(0, Math.floor((cy - 500) / CELL)), r1 = Math.min(N - 1, Math.floor((cy + v.h + 500) / CELL)), a, p, q;
    for (i = r0; i <= r1; i++) {
      for (j = c0; j <= c1; j++) {
        a = cells[i][j];
        for (k = 0; k < a.length; k++) {
          p = a[k];
          if (p.x + p.w < cx || p.x - p.w > cx + v.w || p.y + p.w < cy || p.y - p.w > cy + v.h) { continue; }
          q = p.a;
          if (p.glow) { q = 0.75 + 0.25 * Math.sin(now / 700 + p.x * 0.01); }
          ctx.globalAlpha = q;
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.drawImage(p.spr, -p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      }
    }
    ctx.globalAlpha = 1;
    drawPlots(cx, cy);
  };
})(window.Game);
