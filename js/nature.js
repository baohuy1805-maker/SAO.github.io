/*
  THIÊN NHIÊN: cây, cỏ, đá tảng và cảnh vật ở các vùng có quái
  Càng ra xa trung tâm thì cây càng thưa và càng khô héo:
    vùng 1  cây xanh tốt, có quả, cỏ cao, rêu bám đá, bướm bay
    vùng 2  cây ngả vàng cam, lá rụng, cỏ úa, nấm nâu, lá bay trong gió
    vùng 3  cây trơ cành chỉ còn vài nhúm lá, nấm xanh phát sáng, vũng nước, sương mù, đom đóm xanh
    vùng 4  cây chết khô có hốc, xương người, pha lê tím, nền nứt rỉ lửa, tàn lửa bay lên
  Số lượng và vị trí do world.js sinh ra (mật độ nằm ở CFG.ZONES, mục dens và grassDens),
  file này chỉ lo phần VẼ. Hai hàm file khác gọi:
    Game.drawNatureGround(cx, cy, now)  vẽ vết trên đất và cỏ (render.js, nằm dưới lớp màu u tối)
    Game.drawNatureProp(o, now)         vẽ cây, đá, bụi... (render.js, theo thứ tự xa tới gần)
    Game.drawAmbient(cx, cy, now)       hạt bay: bướm, lá, đom đóm, tàn lửa, sương (vẽ sau cùng)
  Muốn đổi hình dạng cây, màu cỏ, kiểu hạt bay... thì sửa ở file này.
*/
(function (G) {
  'use strict';
  var gx = G.gfx, ctx = gx.ctx, circ = gx.circ, shadow = gx.shadow;
  var TAU = 6.2832, sin = Math.sin, cos = Math.cos, floor = Math.floor;

  // số ngẫu nhiên cố định từ một hạt giống v: cùng v và n thì luôn ra cùng một số (0 đến 1)
  function rv(v, n) { var x = sin(v * 127.1 + n * 311.7) * 43758.5453; return x - floor(x); }

  // vầng sáng mờ vẽ sẵn một lần rồi dán lại (nhanh hơn nhiều so với tạo gradient mỗi khung hình)
  var GLOWS = {};
  function drawGlow(rgb, x, y, r, a) {
    var c = GLOWS[rgb];
    if (!c) {
      c = GLOWS[rgb] = document.createElement('canvas'); c.width = c.height = 64;
      var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(' + rgb + ',1)'); gr.addColorStop(1, 'rgba(' + rgb + ',0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    }
    ctx.globalAlpha = a; ctx.drawImage(c, x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1;
  }

  // ---------- cây ----------
  // h là độ khỏe: 0 xanh tốt, 1 ngả vàng, 2 trơ cành, 3 chết khô
  // vẽ vài cành trơ từ ngọn thân; trả về toạ độ các đầu cành để gắn nhúm lá
  function branches(o, baseY, len, col) {
    var n = 3 + floor(rv(o.v, 1) * 3), i, a, L, ex, ey, mx, my, ends = [];
    ctx.strokeStyle = col; ctx.lineCap = 'round';
    for (i = 0; i < n; i++) {
      a = -Math.PI / 2 + (i - (n - 1) / 2) * (0.75 + rv(o.v, i + 2) * 0.3);
      L = len * (0.7 + rv(o.v, i + 9) * 0.6);
      ex = cos(a) * L; ey = baseY + sin(a) * L;
      mx = cos(a) * L * 0.6; my = baseY + sin(a) * L * 0.6;
      ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(0, baseY);
      ctx.quadraticCurveTo(cos(a) * L * 0.4 + (i % 2 ? 4 : -4), baseY + sin(a) * L * 0.55, ex, ey); ctx.stroke();
      ctx.lineWidth = 1.6; ctx.beginPath();
      ctx.moveTo(mx, my); ctx.lineTo(mx + cos(a - 0.7) * L * 0.4, my + sin(a - 0.7) * L * 0.4);
      ctx.moveTo(mx, my); ctx.lineTo(mx + cos(a + 0.7) * L * 0.4, my + sin(a + 0.7) * L * 0.4);
      ctx.moveTo(ex, ey); ctx.lineTo(ex + cos(a - 0.5) * L * 0.25, ey + sin(a - 0.5) * L * 0.25); ctx.stroke();
      ends.push([ex, ey]);
    }
    ctx.lineCap = 'butt';
    return ends;
  }

  function roundTree(o, zc, h, sw) {
    var col = zc.tree[o.v < 0.5 ? 0 : 1], col2 = zc.tree[o.v < 0.5 ? 1 : 0], i, e;
    ctx.fillStyle = zc.trunk;
    ctx.beginPath(); ctx.moveTo(-6, 2); ctx.lineTo(6, 2); ctx.lineTo(3.5, -22); ctx.lineTo(-3.5, -22); ctx.fill();
    if (h <= 1) { ctx.beginPath(); ctx.ellipse(-6, 2, 5, 2.2, 0, 0, TAU); ctx.ellipse(6, 2, 5, 2.2, 0, 0, TAU); ctx.fill(); }
    if (h <= 1) {                                       // tán lá đầy
      ctx.fillStyle = col; circ(sw, -38, 27); ctx.fill();
      ctx.fillStyle = col2; circ(sw - 15, -30, 18); ctx.fill(); circ(sw + 15, -31, 19); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.13)'; ctx.beginPath(); ctx.ellipse(sw, -24, 25, 9, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = zc.hl; circ(sw - 8, -46, 14); ctx.fill(); circ(sw + 11, -41, 8); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      for (i = 0; i < 7; i++) { circ(sw + (rv(o.v, i + 20) - 0.5) * 40, -26 - rv(o.v, i + 30) * 32, 2.2); ctx.fill(); }
      if (h === 0 && o.v > 0.7) {                        // cây ăn quả
        ctx.fillStyle = '#e8453c';
        for (i = 0; i < 5; i++) { circ(sw + (rv(o.v, i + 40) - 0.5) * 36, -28 - rv(o.v, i + 50) * 24, 2.6); ctx.fill(); }
      }
      if (h === 1) {                                     // lá rụng quanh gốc
        ctx.fillStyle = '#d98a3a';
        for (i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse((rv(o.v, i + 60) - 0.5) * 44, 3 + rv(o.v, i + 70) * 5, 3.4, 1.8, rv(o.v, i), 0, TAU); ctx.fill(); }
        ctx.fillStyle = 'rgba(217,138,58,0.9)';
        for (i = 0; i < 4; i++) { circ(sw + (rv(o.v, i + 80) - 0.5) * 40, -26 - rv(o.v, i + 90) * 30, 3); ctx.fill(); }
      }
    } else {                                            // trơ cành hoặc chết khô
      e = branches(o, -20, h === 3 ? 36 : 28, h === 3 ? '#2a1c1f' : zc.trunk);
      if (h === 2) {
        ctx.fillStyle = col;
        for (i = 0; i < e.length; i++) {
          circ(e[i][0] + sw * 0.5, e[i][1] - 2, 9 + rv(o.v, i + 100) * 4); ctx.fill();
        }
        ctx.fillStyle = zc.hl;
        for (i = 0; i < e.length; i++) { circ(e[i][0] + sw * 0.5 - 3, e[i][1] - 5, 4); ctx.fill(); }
        ctx.fillStyle = 'rgba(150,150,130,0.7)';          // vài chiếc lá vàng khô rơi
        for (i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse((rv(o.v, i + 110) - 0.5) * 36, 3 + rv(o.v, i + 120) * 4, 3, 1.6, 0, 0, TAU); ctx.fill(); }
      } else {                                           // cây chết: thân nứt, có hốc đen
        ctx.fillStyle = '#120a0c'; ctx.beginPath(); ctx.ellipse(0, -9, 3.6, 6.5, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(160,110,130,0.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(0, -9, 3.6, 6.5, 0, 0.6, 3.8); ctx.stroke();
        ctx.strokeStyle = '#120a0c'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(-3, -16); ctx.lineTo(-1, -12); ctx.moveTo(3, -2); ctx.lineTo(1, 1); ctx.stroke();
      }
    }
  }

  function pineTree(o, zc, h, sw) {
    var col = zc.tree[1], col2 = zc.tree[0], i, L, y, w;
    ctx.fillStyle = zc.trunk;
    if (h === 3) {                                       // thông chết: thân trơ, gãy ngọn
      ctx.fillStyle = '#2a1c1f';
      ctx.beginPath(); ctx.moveTo(-4, 2); ctx.lineTo(4, 2); ctx.lineTo(2.2, -58); ctx.lineTo(0, -64); ctx.lineTo(-2.5, -52); ctx.fill();
      ctx.strokeStyle = '#2a1c1f'; ctx.lineWidth = 2;
      for (i = 0; i < 6; i++) {
        y = -14 - i * 8; w = (i % 2 ? 1 : -1) * (13 - i * 1.5);
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y - 6); ctx.stroke();
      }
      return;
    }
    ctx.fillRect(-3.5, -16, 7, 18);
    L = h === 0 ? 4 : (h === 1 ? 3 : 2);                // số tầng lá: càng khô càng ít
    for (i = 0; i < L; i++) {
      y = -10 - i * 15; w = (h === 2 ? 25 : 32) - i * (h === 2 ? 7 : 6);
      ctx.fillStyle = i % 2 ? col2 : col;
      ctx.beginPath(); ctx.moveTo(sw * (i / 4) - w, y); ctx.lineTo(sw * (i / 4) + w, y);
      ctx.lineTo(sw * ((i + 1) / 4), y - 26); ctx.closePath(); ctx.fill();
      ctx.fillStyle = zc.hl;
      ctx.beginPath(); ctx.moveTo(sw * (i / 4) - w, y); ctx.lineTo(sw * (i / 4), y); ctx.lineTo(sw * ((i + 1) / 4), y - 26); ctx.closePath(); ctx.fill();
      if (h === 1) {                                     // mảng lá thông ngả nâu
        ctx.fillStyle = 'rgba(150,90,40,0.35)';
        ctx.beginPath(); ctx.moveTo(sw * (i / 4) + 4, y - 4); ctx.lineTo(sw * (i / 4) + w - 4, y - 1); ctx.lineTo(sw * ((i + 1) / 4) + 2, y - 20); ctx.fill();
      }
      if (h === 2) {                                     // tầng lá thủng lỗ chỗ
        ctx.fillStyle = 'rgba(30,25,20,0.45)';
        circ(-w * 0.4, y - 4, 3); ctx.fill(); circ(w * 0.3, y - 3, 3.5); ctx.fill();
      }
    }
    if (h === 2) {                                       // cành khô lòi ra
      ctx.strokeStyle = zc.trunk; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(-14, -40); ctx.moveTo(0, -44); ctx.lineTo(12, -52); ctx.stroke();
    }
  }

  function tree(o, now) {
    var zc = G.ZONES[o.z || 0], h = o.h || 0, sw = sin(now / 1300 + o.v * 20) * (h < 2 ? 1.8 : 0.8);
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    shadow(0, 2, h === 3 ? 14 : 22, 7);
    if (o.sp) { pineTree(o, zc, h, sw); } else { roundTree(o, zc, h, sw); }
    ctx.restore();
  }

  // ---------- đá ----------
  function rock(o) {
    var zc = G.ZONES[o.z || 0], s = o.s;
    shadow(o.x, o.y + 3, 15 * s, 5 * s);
    ctx.fillStyle = zc.rock;
    ctx.beginPath(); ctx.ellipse(o.x, o.y - 4 * s, 15 * s, 11 * s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath(); ctx.ellipse(o.x - 4 * s, o.y - 8 * s, 7 * s, 4 * s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath(); ctx.ellipse(o.x + 3 * s, o.y - 1 * s, 11 * s, 5 * s, 0, 0, TAU); ctx.fill();
  }

  // đá tảng: khối nhiều mặt, có rêu (vùng 1), nứt, nứt rỉ lửa (vùng 4)
  function boulder(o, now) {
    var zc = G.ZONES[o.z || 0], s = o.s, z = o.z || 0, i, a, R, pts = [], cyy = -13 * s, n = 9;
    for (i = 0; i < n; i++) {
      a = i * TAU / n + rv(o.v, i) * 0.3;
      R = (22 + rv(o.v, i + 11) * 9) * s;
      pts.push([cos(a) * R, cyy + sin(a) * R * 0.68]);
    }
    ctx.save(); ctx.translate(o.x, o.y);
    shadow(2 * s, 3, 30 * s, 9 * s);
    ctx.beginPath();
    for (i = 0; i < n; i++) { if (i === 0) { ctx.moveTo(pts[i][0], pts[i][1]); } else { ctx.lineTo(pts[i][0], pts[i][1]); } }
    ctx.closePath();
    ctx.fillStyle = zc.rock; ctx.fill();
    ctx.save(); ctx.clip();                              // mặt trên sáng, mặt dưới tối
    ctx.fillStyle = 'rgba(255,255,255,0.17)'; ctx.fillRect(-40 * s, cyy - 30 * s, 80 * s, 30 * s);
    ctx.fillStyle = 'rgba(0,0,0,0.24)'; ctx.fillRect(-40 * s, cyy + 6 * s, 80 * s, 30 * s);
    ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.beginPath(); ctx.ellipse(-8 * s, cyy - 9 * s, 12 * s, 5 * s, -0.3, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
    if (z === 0) {                                        // rêu xanh và cỏ mọc trên đỉnh
      ctx.fillStyle = 'rgba(86,150,66,0.9)';
      ctx.beginPath(); ctx.ellipse(-6 * s, cyy - 10 * s, 11 * s, 4.5 * s, -0.2, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(8 * s, cyy - 7 * s, 7 * s, 3 * s, 0.2, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#78c86f'; ctx.lineWidth = 1.5; ctx.beginPath();
      for (i = 0; i < 4; i++) { ctx.moveTo(-10 * s + i * 4 * s, cyy - 11 * s); ctx.lineTo(-11 * s + i * 4 * s, cyy - 17 * s); }
      ctx.stroke();
    } else if (z === 1) {                                 // lá rụng đọng trên đá
      ctx.fillStyle = '#c9722c';
      ctx.beginPath(); ctx.ellipse(-4 * s, cyy - 9 * s, 4 * s, 2 * s, 0.4, 0, TAU); ctx.ellipse(5 * s, cyy - 7 * s, 3 * s, 1.6 * s, -0.3, 0, TAU); ctx.fill();
    }
    if (z >= 2) {                                         // vết nứt
      var glow = z === 3 ? 0.35 + 0.35 * sin(now / 600 + o.v * 9) : 0;
      ctx.strokeStyle = 'rgba(8,4,12,0.6)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-4 * s, cyy - 10 * s); ctx.lineTo(0, cyy - 3 * s); ctx.lineTo(-3 * s, cyy + 4 * s); ctx.lineTo(2 * s, cyy + 10 * s); ctx.stroke();
      if (z === 3) {
        ctx.strokeStyle = 'rgba(255,90,70,' + glow + ')'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(-4 * s, cyy - 10 * s); ctx.lineTo(0, cyy - 3 * s); ctx.lineTo(-3 * s, cyy + 4 * s); ctx.lineTo(2 * s, cyy + 10 * s); ctx.stroke();
      }
    }
    ctx.restore();
  }

  // ---------- bụi cây, nấm, gốc cây, khúc gỗ ----------
  function bush(o, now) {
    var zc = G.ZONES[o.z || 0], h = o.h || 0, s = o.s, i, a, L, sw = sin(now / 1100 + o.v * 15) * 1.2;
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s);
    shadow(0, 2, 18, 6);
    if (h <= 1) {
      ctx.fillStyle = zc.tree[h ? 1 : 0];
      circ(-10 + sw, -9, 9); ctx.fill(); circ(10 + sw, -9, 9); ctx.fill(); circ(sw, -14, 11); ctx.fill();
      ctx.fillStyle = zc.hl; circ(-3 + sw, -18, 6); ctx.fill();
      ctx.fillStyle = h ? '#d98a3a' : (o.v < 0.5 ? '#e8453c' : '#f08bb4');   // quả mọng hoặc hoa
      for (i = 0; i < 5; i++) { circ(sw + (rv(o.v, i) - 0.5) * 22, -8 - rv(o.v, i + 5) * 11, 2); ctx.fill(); }
    } else if (h === 2) {
      ctx.strokeStyle = zc.trunk; ctx.lineWidth = 1.6;
      for (i = 0; i < 7; i++) { a = -Math.PI * (0.1 + i * 0.13); ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(cos(a) * 15, -2 + sin(a) * 15); ctx.stroke(); }
      ctx.fillStyle = zc.tree[0]; circ(-7, -9, 5); ctx.fill(); circ(8, -11, 5); ctx.fill(); circ(0, -15, 4.5); ctx.fill();
    } else {                                              // bụi gai chết
      ctx.strokeStyle = '#2a1c1f'; ctx.lineWidth = 1.6;
      for (i = 0; i < 9; i++) {
        a = -Math.PI * (0.05 + i * 0.1); L = 11 + rv(o.v, i) * 8;
        ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(cos(a) * L, -2 + sin(a) * L);
        ctx.moveTo(cos(a) * L * 0.6, -2 + sin(a) * L * 0.6); ctx.lineTo(cos(a + 0.6) * L * 0.9, -2 + sin(a + 0.6) * L * 0.9); ctx.stroke();
      }
    }
    ctx.restore();
  }

  var CAP = ['#d9402c', '#b8793a', '#4aa8ff', '#b04aff'];
  function mushroom(o, now) {
    var h = o.h || 0, i, m, ox, oy, sc, ph = 0.75 + 0.25 * sin(now / 700 + o.v * 12);
    var spots = [[-8, 0, 0.8], [0, -2, 1.1], [9, 1, 0.7]];
    ctx.save(); ctx.translate(o.x, o.y);
    if (h >= 2) {                                          // nấm phát sáng
      drawGlow(h === 2 ? '90,180,255' : '180,90,255', 0, -8, 26, 0.35 * ph);
    }
    for (i = 0; i < 3; i++) {
      m = spots[i]; ox = m[0]; oy = m[1]; sc = m[2];
      ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(ox, oy + 1, 6 * sc, 2 * sc, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#efe6d2'; ctx.fillRect(ox - 1.6 * sc, oy - 8 * sc, 3.2 * sc, 8 * sc);
      ctx.fillStyle = CAP[h]; ctx.beginPath(); ctx.ellipse(ox, oy - 8 * sc, 7 * sc, 4.6 * sc, 0, Math.PI, TAU); ctx.fill();
      ctx.fillStyle = h === 0 ? '#ffffff' : 'rgba(255,255,255,0.65)';
      circ(ox - 2.5 * sc, oy - 10 * sc, 1.2 * sc); ctx.fill(); circ(ox + 2.5 * sc, oy - 9.5 * sc, 1 * sc); ctx.fill();
    }
    ctx.restore();
  }

  function stump(o) {
    var zc = G.ZONES[o.z || 0], h = o.h || 0;
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    shadow(0, 2, 13, 5);
    ctx.fillStyle = zc.trunk; ctx.fillRect(-9, -14, 18, 14);
    ctx.beginPath(); ctx.ellipse(-8, 1, 5, 2, 0, 0, TAU); ctx.ellipse(8, 1, 5, 2, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = h === 3 ? '#4a3a3a' : '#b58b5a'; ctx.beginPath(); ctx.ellipse(0, -14, 9, 4.6, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(70,45,25,0.6)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(0, -14, 5.5, 2.8, 0, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -14, 2, 1, 0, 0, TAU); ctx.stroke();
    if (h === 0) { ctx.fillStyle = 'rgba(86,150,66,0.9)'; ctx.beginPath(); ctx.ellipse(-5, -15, 4, 1.8, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
  }

  function log(o) {
    var zc = G.ZONES[o.z || 0], h = o.h || 0, flip = o.v < 0.5 ? 1 : -1;
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(flip * o.s, o.s);
    shadow(0, 2, 28, 6);
    ctx.fillStyle = zc.trunk; rrectPath(-24, -13, 48, 12, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-16, -11); ctx.lineTo(-10, -3); ctx.moveTo(4, -12); ctx.lineTo(10, -3); ctx.stroke();
    ctx.fillStyle = h === 3 ? '#4a3a3a' : '#b58b5a'; ctx.beginPath(); ctx.ellipse(24, -7, 3.6, 6, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(70,45,25,0.6)'; ctx.beginPath(); ctx.ellipse(24, -7, 1.6, 3, 0, 0, TAU); ctx.stroke();
    if (h === 0) { ctx.fillStyle = 'rgba(86,150,66,0.9)'; ctx.beginPath(); ctx.ellipse(-8, -13, 9, 2.4, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  function rrectPath(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }

  // ---------- xương, pha lê, tàn tích ----------
  function bones(o) {
    var i, c = '#d9d2bc';
    ctx.save(); ctx.translate(o.x, o.y);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(0, 1, 15, 4, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = c; ctx.strokeStyle = c;
    if (o.v < 0.34) {                                      // sọ người
      ctx.beginPath(); ctx.ellipse(0, -7, 7, 6, 0, 0, TAU); ctx.fill();
      ctx.fillRect(-4, -3, 8, 4);
      ctx.fillStyle = '#17101f'; circ(-2.6, -7.5, 1.9); ctx.fill(); circ(2.6, -7.5, 1.9); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(-1.2, -3); ctx.lineTo(1.2, -3); ctx.fill();
      ctx.fillStyle = '#17101f'; ctx.fillRect(-2, -1, 1, 2); ctx.fillRect(1, -1, 1, 2);
    } else if (o.v < 0.67) {                               // khung xương sườn
      ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-16, -3); ctx.lineTo(16, -3); ctx.stroke();
      ctx.lineWidth = 1.6;
      for (i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 4.5, -3); ctx.quadraticCurveTo(i * 4.5 + 2, -16, i * 4.5 + 6, -9); ctx.stroke(); }
    } else {                                               // vài khúc xương rải rác
      ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      [[-12, -2, -3, -6], [2, -4, 14, 0], [-6, 0, 4, 2]].forEach(function (b) { ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(b[2], b[3]); ctx.stroke(); circ(b[0], b[1], 1.8); ctx.fill(); circ(b[2], b[3], 1.8); ctx.fill(); });
      ctx.lineCap = 'butt';
    }
    ctx.restore();
  }

  function crystal(o, now) {
    var h = o.h || 0, s = o.s, p = 0.7 + 0.3 * sin(now / 650 + o.v * 10);
    var base = h === 3 ? '#7a4fd0' : '#7fb8e8', lit = h === 3 ? '#b89aff' : '#d4eeff';
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s);
    if (h === 3) { drawGlow('170,100,255', 0, -16, 34, 0.4 * p); } else { drawGlow('150,210,255', 0, -16, 34, 0.22 * p); }
    shadow(0, 2, 14, 5);
    [[-8, 6, 22, -3], [0, 8, 36, 2], [9, 5, 18, 3]].forEach(function (c) {
      ctx.fillStyle = base;
      ctx.beginPath(); ctx.moveTo(c[0] - c[1], 0); ctx.lineTo(c[0] - c[1] * 0.5, -c[2] * 0.7); ctx.lineTo(c[0] + c[3], -c[2]);
      ctx.lineTo(c[0] + c[1] * 0.5, -c[2] * 0.7); ctx.lineTo(c[0] + c[1], 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = lit;
      ctx.beginPath(); ctx.moveTo(c[0] - c[1], 0); ctx.lineTo(c[0] - c[1] * 0.5, -c[2] * 0.7); ctx.lineTo(c[0] + c[3], -c[2]); ctx.lineTo(c[0], -c[2] * 0.4); ctx.closePath(); ctx.fill();
    });
    ctx.restore();
  }

  function ruin(o) {
    var zc = G.ZONES[o.z || 0], h = o.h || 0, i;
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    shadow(4, 3, 26, 8);
    ctx.fillStyle = zc.rock; ctx.fillRect(-14, -9, 28, 11);
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(-14, -9, 28, 3);
    ctx.fillStyle = zc.rock;
    ctx.beginPath(); ctx.moveTo(-9, -9); ctx.lineTo(-9, -44); ctx.lineTo(-4, -49); ctx.lineTo(-1, -43); ctx.lineTo(4, -52); ctx.lineTo(9, -41); ctx.lineTo(9, -9); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 1.2;
    for (i = -3; i <= 3; i += 3) { ctx.beginPath(); ctx.moveTo(i * 2, -9); ctx.lineTo(i * 2, -42); ctx.stroke(); }
    ctx.fillStyle = zc.rock; ctx.beginPath(); ctx.ellipse(24, -4, 12, 6.5, 0.1, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(26, -3, 8, 3.4, 0.1, 0, TAU); ctx.fill();
    if (h <= 1) {                                          // dây leo
      ctx.strokeStyle = '#4a9a3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-8, -44); ctx.quadraticCurveTo(-12, -30, -7, -16); ctx.stroke();
      ctx.fillStyle = '#5fb55a'; circ(-10, -30, 2.4); ctx.fill(); circ(-7, -22, 2.2); ctx.fill();
    }
    ctx.restore();
  }

  var DRAW = { tree: tree, rock: rock, boulder: boulder, bush: bush, mushroom: mushroom, stump: stump, log: log, bones: bones, crystal: crystal, ruin: ruin };
  G.drawNatureProp = function (o, now) {
    var f = DRAW[o.k];
    if (!f) { return false; }
    f(o, now);
    return true;
  };

  // ---------- vết trên mặt đất và cỏ ----------
  function drawDecal(d, now) {
    var s = d.s, i, a, ang, px, py;
    if (d.k === 'moss') {
      ctx.fillStyle = 'rgba(30,80,40,0.30)';
      ctx.beginPath(); ctx.ellipse(d.x, d.y, 34 * s, 16 * s, d.v * 3, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(d.x + 14 * s, d.y + 5 * s, 20 * s, 9 * s, d.v * 5, 0, TAU); ctx.fill();
    } else if (d.k === 'leaves') {
      var LC = ['#d98a3a', '#b9622c', '#c9a23a'];
      for (i = 0; i < 9; i++) {
        a = rv(d.v, i) * TAU; var dd = rv(d.v, i + 9) * 28 * s;
        ctx.fillStyle = LC[i % 3]; ctx.beginPath(); ctx.ellipse(d.x + cos(a) * dd, d.y + sin(a) * dd * 0.6, 4, 2.2, rv(d.v, i + 20) * 3, 0, TAU); ctx.fill();
      }
    } else if (d.k === 'puddle') {
      ctx.fillStyle = 'rgba(40,34,30,0.35)'; ctx.beginPath(); ctx.ellipse(d.x, d.y, 30 * s, 14 * s, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(70,100,140,0.65)'; ctx.beginPath(); ctx.ellipse(d.x, d.y, 24 * s, 10.5 * s, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(210,230,255,' + (0.18 + 0.14 * sin(now / 700 + d.v * 9)) + ')'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(d.x - 4 * s, d.y - 2 * s, 12 * s, 4 * s, 0, 0.2, 3); ctx.stroke();
    } else {                                              // nứt đất rỉ lửa
      ctx.fillStyle = 'rgba(30,24,32,0.38)'; ctx.beginPath(); ctx.ellipse(d.x, d.y, 30 * s, 13 * s, 0, 0, TAU); ctx.fill();
      var glow = 0.25 + 0.25 * sin(now / 550 + d.v * 10);
      for (var pass = 0; pass < 2; pass++) {
        ctx.strokeStyle = pass ? 'rgba(255,100,70,' + glow + ')' : 'rgba(8,4,12,0.6)'; ctx.lineWidth = pass ? 1.2 : 3;
        ctx.beginPath(); px = d.x - 22 * s; py = d.y;
        ctx.moveTo(px, py);
        for (i = 1; i <= 5; i++) {
          ang = (rv(d.v, i) - 0.5) * 1.6;
          px += 9 * s; py += sin(ang * 3) * 7 * s;
          ctx.lineTo(px, py);
          if (i === 3) { ctx.lineTo(px + 4 * s, py - 8 * s); ctx.moveTo(px, py); }
        }
        ctx.stroke();
      }
    }
  }

  function drawGrassTuft(t, now) {
    var z = t.z, col = G.ZONES[z].grass[t.c], sway = sin(now / 650 + t.x * 0.04 + t.y * 0.03) * (z === 3 ? 1.2 : 2.4), k, dx;
    ctx.strokeStyle = col; ctx.lineWidth = z === 3 ? 1.2 : 1.6;
    ctx.beginPath();
    for (k = 0; k < t.n; k++) {
      dx = (k - (t.n - 1) / 2) * 2.6;
      ctx.moveTo(t.x + dx, t.y);
      ctx.lineTo(t.x + dx * 1.7 + sway * (0.6 + k * 0.12) + (k - 1) * 1.4, t.y - t.h * (0.65 + ((k * 37 + t.v * 10) % 3) * 0.17));
    }
    ctx.stroke();
  }

  G.drawNatureGround = function (cx, cy, now) {
    var GB = G.GB, vw = G.view.w, vh = G.view.h, bx0 = floor((cx - 40) / GB), bx1 = floor((cx + vw + 40) / GB);
    var by0 = floor((cy - 40) / GB), by1 = floor((cy + vh + 40) / GB), bx, by, list, i, o, pass;
    for (pass = 0; pass < 2; pass++) {
      ctx.globalAlpha = pass ? 0.6 : 0.55;   // cỏ và vết đất mờ đi cho quái nổi bật
      var map = pass ? G.grassB : G.decalB;
      for (bx = bx0; bx <= bx1; bx++) {
        for (by = by0; by <= by1; by++) {
          list = map[bx + ',' + by];
          if (!list) { continue; }
          for (i = 0; i < list.length; i++) {
            o = list[i];
            if (o.x < cx - 40 || o.x > cx + vw + 40 || o.y < cy - 20 || o.y > cy + vh + 60) { continue; }
            if (pass) { drawGrassTuft(o, now); } else { drawDecal(o, now); }
          }
        }
      }
    }
    ctx.globalAlpha = 1;
  };

  // ---------- hạt bay: bướm, lá, đom đóm, tàn lửa, sương ----------
  // mỗi hạt có vị trí tính từ giờ chạy nên không cần lưu gì; loại hạt tùy theo vùng mà nó đang bay qua
  var LEAFC = ['#d98a3a', '#b9622c', '#c9a23a'], BFLY = ['#f2d95c', '#f08bb4', '#9ec5ff', '#ffffff'];
  G.drawAmbient = function (cx, cy, now) {
    var vw = G.view.w, vh = G.view.h, PW = vw + 200, PH = vh + 200, N = 10, t = now / 1000;
    var i, r1, r2, r3, r4, up, x, y, z, vx, vy, f, w;
    for (i = 0; i < N; i++) {
      r1 = rv(i, 1); r2 = rv(i, 2); r3 = rv(i, 3); r4 = rv(i, 4);
      up = r4 < 0.5; vx = (r3 - 0.3) * 14; vy = (up ? -1 : 1) * (8 + r3 * 22);
      x = ((r1 * PW + t * vx) % PW + PW) % PW + cx - 100;
      y = ((r2 * PH + t * vy) % PH + PH) % PH + cy - 100;
      z = G.zoneIndexAt(x, y);
      if (z === 0) {
        if (i % 3 !== 0) { continue; }                      // bướm
        x += sin(t * 1.4 + i) * 14; y += cos(t * 1.1 + i * 2) * 9;
        f = 1 + 4 * Math.abs(sin(now / 90 + i * 3)); ctx.fillStyle = BFLY[i % 4];
        ctx.beginPath(); ctx.ellipse(x - 2.5, y, f, 3, -0.4, 0, TAU); ctx.ellipse(x + 2.5, y, f, 3, 0.4, 0, TAU); ctx.fill();
        ctx.fillStyle = '#2a1f1a'; ctx.fillRect(x - 0.6, y - 2, 1.2, 4);
      } else if (z === 1) {
        if (up) { continue; }                                 // lá rụng bay theo gió
        x += sin(t * 2 + i) * 10;
        ctx.save(); ctx.translate(x, y); ctx.rotate(t * 1.5 + i);
        ctx.fillStyle = LEAFC[i % 3]; ctx.beginPath(); ctx.ellipse(0, 0, 4.2, 2.2, 0, 0, TAU); ctx.fill(); ctx.restore();
      } else if (z === 2) {
        if (i % 2 === 0) { continue; }                        // đom đóm xanh
        x += sin(t * 0.9 + i) * 16; y += cos(t * 0.7 + i * 1.7) * 12;
        f = 0.5 + 0.5 * sin(now / 420 + i * 2.1);
        drawGlow('140,210,255', x, y, 11, 0.85 * f);
      } else {
        if (up) {                                             // tàn lửa bay lên
          f = 0.5 + 0.5 * sin(now / 160 + i * 3); x += sin(t * 2 + i) * 6;
          ctx.fillStyle = 'rgba(255,' + (110 + 80 * f) + ',60,' + (0.55 + 0.4 * f) + ')'; circ(x, y, 1.6 + f); ctx.fill();
        } else {                                              // tro xám rơi
          x += sin(t * 1.6 + i) * 8;
          ctx.fillStyle = 'rgba(190,180,190,0.5)'; ctx.fillRect(x, y, 2.4, 2);
        }
      }
    }
    // sương mù trôi chậm ở vùng 3 và 4
    for (i = 0; i < 3; i++) {
      w = vw + 500;
      x = ((rv(i, 7) * w + t * (4 + i)) % w + w) % w + cx - 250;
      y = ((rv(i, 8) * (vh + 300) + t * 1.5) % (vh + 300) + vh + 300) % (vh + 300) + cy - 150;
      z = G.zoneIndexAt(x, y);
      if (z < 2) { continue; }
      drawGlow(z === 2 ? '190,205,240' : '150,100,160', x, y, 110 + rv(i, 9) * 50, z === 2 ? 0.16 : 0.13);
    }
  };
})(window.Game);
