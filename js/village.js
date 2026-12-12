/*
  THÔN TÂN THỦ (phần mặt đất): làng kiểu châu Âu quanh hồ nước ở giữa map
  - Mặt đất cố định vẽ sẵn một lần: đất nện, quảng trường lát đá quanh hồ, đường lát đá,
    bờ hồ xếp đá, ruộng lúa mì có rào gỗ.
  - Hồ nước có hoạt ảnh: sóng gợn, vòng tròn lan ra, lấp lánh, lá sen trôi, cá nhảy,
    thiên nga bơi, lau sậy đung đưa, cầu gỗ ra hồ.
  - Ruộng lúa mì: bông lúa vàng đung đưa trong gió.
  Các công trình và vật trang trí nằm ở 2 file khác, đều đăng ký vào Game.VILLAGE_DRAW:
    buildings.js       nhà dân, quán rượu, lò rèn, nhà thờ, trại, cối xay gió, sạp chợ, xe kéo
    village-props.js   đèn đường, giếng, cây sồi, cây táo, cừu, bò, gà, bù nhù, cổng thành...
  Vị trí mọi thứ nằm ở CFG.VILLAGE (config.js) và world.js; các file này chỉ lo phần VẼ.
  Hai hàm file khác gọi: Game.drawVillageGround(cx, cy, now) và Game.drawVillageProp(o, now).
*/
(function (G) {
  'use strict';
  var C = G.CFG, HUB = C.HUB, V = C.VILLAGE, LR = V.LAKE.r;
  var gx = G.gfx, ctx = gx.ctx, circ = gx.circ, shadow = gx.shadow, text = gx.text;
  var TAU = 6.2832, sin = Math.sin, cos = Math.cos;

  // ---------- hình dạng hồ (không tròn hẳn, hơi méo cho tự nhiên) ----------
  function lakeR(t) { return LR * (1 + 0.045 * sin(3 * t + 1) + 0.035 * sin(5 * t + 2.2) + 0.02 * sin(2 * t)); }
  var NPT = 72, UNIT = [];
  (function () { for (var i = 0; i < NPT; i++) { var t = i * TAU / NPT; UNIT.push([t, lakeR(t)]); } })();

  // vẽ đường viền hồ trên ctx c, (ox, oy) là tâm, extra là phần nở ra ngoài bờ
  function lakePath(c, ox, oy, extra) {
    c.beginPath();
    for (var i = 0; i < NPT; i++) {
      var u = UNIT[i], r = u[1] + extra, x = ox + cos(u[0]) * r, y = oy + sin(u[0]) * r;
      if (i === 0) { c.moveTo(x, y); } else { c.lineTo(x, y); }
    }
    c.closePath();
  }
  function rrect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function pol(deg, d) { var t = deg * Math.PI / 180; return { x: HUB.x + cos(t) * d, y: HUB.y + sin(t) * d }; }

  // ---------- phần mặt đất cố định: vẽ sẵn một lần vào tấm ảnh nháp ----------
  var HALF = 620, off = document.createElement('canvas');
  off.width = off.height = HALF * 2;
  var fields = V.FIELDS.map(function (p) { var c = pol(p[0], p[1]); return { x: c.x, y: c.y, w: p[2], h: p[3] }; });
  var STONE = ['#a9a69d', '#97948b', '#b8b4a8', '#807d76', '#c2beb0'];

  (function build() {
    var o = off.getContext('2d'), r = G.mkRng(99), i, j, a, d, x, y, n, rad;
    o.translate(HALF, HALF);

    // đất nện của làng, mép mờ dần vào cỏ
    var gr = o.createRadialGradient(0, 0, 0, 0, 0, 330);
    gr.addColorStop(0, 'rgba(128,116,86,0.95)'); gr.addColorStop(0.78, 'rgba(128,116,86,0.9)'); gr.addColorStop(1, 'rgba(128,116,86,0)');
    o.fillStyle = gr; o.beginPath(); o.arc(0, 0, 330, 0, TAU); o.fill();
    for (i = 0; i < 520; i++) {
      a = r() * TAU; d = Math.sqrt(r()) * 300;
      o.fillStyle = r() < 0.5 ? 'rgba(190,178,140,0.3)' : 'rgba(80,70,50,0.28)';
      o.fillRect(cos(a) * d, sin(a) * d, 2 + r() * 3, 2 + r() * 2);
    }

    // đường lát đá chạy từ quảng trường ra 4 cổng thành
    [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(function (dv) {
      var len = V.GATES + 40, px = -dv[1], py = dv[0];
      o.fillStyle = '#6f6c64';
      o.save(); o.translate(0, 0);
      o.beginPath();
      o.moveTo(dv[0] * LR + px * 33, dv[1] * LR + py * 33); o.lineTo(dv[0] * len + px * 33, dv[1] * len + py * 33);
      o.lineTo(dv[0] * len - px * 33, dv[1] * len - py * 33); o.lineTo(dv[0] * LR - px * 33, dv[1] * LR - py * 33);
      o.closePath(); o.fill(); o.restore();
      for (d = LR + 20; d < len; d += 9) {
        for (j = -3; j <= 3; j++) {
          o.fillStyle = STONE[Math.floor(r() * 5)];
          o.beginPath();
          o.ellipse(dv[0] * (d + r() * 3) + px * (j * 9 + (r() - 0.5) * 3), dv[1] * (d + r() * 3) + py * (j * 9 + (r() - 0.5) * 3), 4.4, 3.4, dv[0] ? 0 : 0, 0, TAU);
          o.fill();
        }
      }
    });

    // quảng trường lát đá hình vòng quanh hồ
    o.fillStyle = '#6f6c64'; o.beginPath(); o.arc(0, 0, LR + 82, 0, TAU); o.fill();
    for (rad = LR + 18; rad < LR + 80; rad += 9) {
      n = Math.floor(TAU * rad / 10);
      for (i = 0; i < n; i++) {
        a = i / n * TAU + r() * 0.05;
        o.fillStyle = STONE[Math.floor(r() * 5)];
        o.beginPath(); o.ellipse(cos(a) * rad, sin(a) * rad, 4.6, 3.6, a, 0, TAU); o.fill();
      }
    }
    o.strokeStyle = 'rgba(40,38,34,0.5)'; o.lineWidth = 2;
    o.beginPath(); o.arc(0, 0, LR + 83, 0, TAU); o.stroke();

    // bờ hồ xếp đá
    o.fillStyle = '#6e6c66'; lakePath(o, 0, 0, 14); o.fill();
    o.fillStyle = '#4a5a60'; lakePath(o, 0, 0, 6); o.fill();
    for (i = 0; i < 64; i++) {
      a = i / 64 * TAU; d = lakeR(a) + 10;
      o.fillStyle = 'rgba(0,0,0,0.25)'; o.beginPath(); o.ellipse(cos(a) * d + 1, sin(a) * d + 2, 8, 5.5, a, 0, TAU); o.fill();
      o.fillStyle = STONE[Math.floor(r() * 5)]; o.beginPath(); o.ellipse(cos(a) * d, sin(a) * d, 7.5, 5, a, 0, TAU); o.fill();
    }

    // ruộng lúa mì: đất cày luống, rào gỗ bao quanh
    fields.forEach(function (p) {
      var px = p.x - HUB.x, py = p.y - HUB.y, x0 = px - p.w / 2, y0 = py - p.h / 2, k;
      o.fillStyle = 'rgba(0,0,0,0.2)'; rrect(o, x0 - 6, y0 - 2, p.w + 20, p.h + 20, 8); o.fill();
      o.fillStyle = '#6b4f2f'; rrect(o, x0, y0, p.w, p.h, 5); o.fill();
      o.strokeStyle = '#563d24'; o.lineWidth = 2;
      for (k = x0 + 9; k < x0 + p.w - 4; k += 9) { o.beginPath(); o.moveTo(k, y0 + 3); o.lineTo(k, y0 + p.h - 3); o.stroke(); }
      // rào gỗ: 2 thanh ngang và các cọc
      var fx0 = x0 - 12, fy0 = y0 - 12, fw = p.w + 24, fh = p.h + 24;
      o.strokeStyle = '#7a5a38'; o.lineWidth = 3;
      o.strokeRect(fx0, fy0 + 5, fw, fh - 10); o.strokeRect(fx0, fy0 + 12, fw, fh - 24);
      o.fillStyle = '#5e4326';
      for (k = fx0; k <= fx0 + fw + 1; k += 22) { o.fillRect(k - 2, fy0, 4, 12); o.fillRect(k - 2, fy0 + fh - 10, 4, 12); }
      for (k = fy0 + 22; k < fy0 + fh - 10; k += 22) { o.fillRect(fx0 - 2, k - 2, 4, 12); o.fillRect(fx0 + fw - 2, k - 2, 4, 12); }
    });
  })();

  // ---------- hồ nước có hoạt ảnh ----------
  // lá sen: [góc, tỉ lệ bán kính, có hoa không]
  var PADS = [[0.4, 0.62, 1], [1.5, 0.45, 0], [2.4, 0.7, 0], [3.3, 0.55, 1], [4.2, 0.66, 0], [5.0, 0.4, 0], [5.8, 0.72, 1]];

  function drawLake(now) {
    var x = HUB.x, y = HUB.y, i, k, t, a, rad, sx, sy, tw, al;
    ctx.save();
    lakePath(ctx, x, y, 0);
    var g = ctx.createRadialGradient(x - LR * 0.25, y - LR * 0.3, LR * 0.1, x, y, LR * 1.05);
    g.addColorStop(0, '#5cb8e2'); g.addColorStop(0.6, '#3b8fc4'); g.addColorStop(1, '#2a6c9e');
    ctx.fillStyle = g; ctx.fill();
    ctx.clip();

    // sóng gợn chạy ngang
    ctx.lineWidth = 2;
    for (k = 0; k < 10; k++) {
      var yy = y - LR + (k + 0.5) * LR * 2 / 10;
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.1 + 0.08 * sin(now / 900 + k)) + ')';
      ctx.beginPath();
      for (i = -LR; i <= LR; i += 12) {
        var wy = yy + sin(i / 16 + now / 500 + k * 1.3) * 3;
        if (i === -LR) { ctx.moveTo(x + i, wy); } else { ctx.lineTo(x + i, wy); }
      }
      ctx.stroke();
    }

    // vòng tròn lan ra như có giọt nước rơi
    for (k = 0; k < 3; k++) {
      t = (now / 3200 + k / 3) % 1;
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.45 * (1 - t)) + ')'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(x + cos(k * 2.1 + 1) * LR * 0.35, y + sin(k * 2.7) * LR * 0.3, 4 + t * 40, 2 + t * 18, 0, 0, TAU);
      ctx.stroke();
    }

    // lấp lánh dưới nắng
    for (i = 0; i < 18; i++) {
      tw = sin(now / (260 + i * 23) + i * 1.7);
      if (tw < 0.55) { continue; }
      al = (tw - 0.55) / 0.45;
      a = i * 2.4; rad = ((i * 37) % 100) / 100 * LR * 0.85;
      sx = x + cos(a) * rad; sy = y + sin(a) * rad * 0.8;
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.9 * al) + ')'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sx - 2 - 3 * al, sy); ctx.lineTo(sx + 2 + 3 * al, sy);
      ctx.moveTo(sx, sy - 2 - 3 * al); ctx.lineTo(sx, sy + 2 + 3 * al);
      ctx.stroke();
    }

    // lá sen trôi nhẹ, vài lá có hoa
    PADS.forEach(function (p, n) {
      var px = x + cos(p[0]) * LR * p[1] + sin(now / 2300 + n) * 4;
      var py = y + sin(p[0]) * LR * p[1] * 0.85 + cos(now / 2900 + n * 1.3) * 3;
      ctx.save(); ctx.translate(px, py); ctx.scale(1, 0.72); ctx.rotate(p[0] + sin(now / 3500 + n) * 0.15);
      ctx.fillStyle = '#3f9a52'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 12, 0.35, 0.35 + 5.6); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(20,80,40,0.45)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.restore();
      if (p[2]) {
        ctx.fillStyle = '#f4a6c4'; circ(px, py - 2, 5); ctx.fill();
        ctx.fillStyle = '#fff4c8'; circ(px, py - 2, 2); ctx.fill();
      }
    });

    // cá nhảy lên mặt nước, mỗi 3,5 giây một lần ở chỗ khác nhau
    var cyc = Math.floor(now / 3500), ph = (now % 3500) / 3500;
    if (ph < 0.3) {
      var fa = cyc * 2.7, fr = (0.25 + ((cyc * 53) % 40) / 100) * LR;
      var fx = x + cos(fa) * fr, fy = y + sin(fa) * fr * 0.8, u = ph / 0.3;
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.7 * (1 - u)) + ')'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(fx, fy, 4 + u * 20, 2 + u * 9, 0, 0, TAU); ctx.stroke();
      if (u < 0.7) {
        var jh = sin(u / 0.7 * Math.PI) * 16;
        ctx.fillStyle = '#e8b04a';
        ctx.beginPath(); ctx.ellipse(fx, fy - jh, 6, 2.6, -0.5 + u * 1.2, 0, TAU); ctx.fill();
        ctx.fillStyle = '#d9843a';
        ctx.beginPath(); ctx.moveTo(fx - 5, fy - jh + 1); ctx.lineTo(fx - 10, fy - jh - 3); ctx.lineTo(fx - 10, fy - jh + 4); ctx.fill();
      }
    }
    ctx.restore();

    // viền sáng ở mép nước
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2; lakePath(ctx, x, y, -1); ctx.stroke();
  }

  // lau sậy quanh bờ, đung đưa theo gió
  var REEDS = (function () {
    var list = [], r = G.mkRng(5), i, a;
    for (i = 0; i < 19; i++) {
      a = 0.25 + i * TAU / 19;
      if (Math.abs(a - Math.PI) < 0.3 || Math.abs(a - TAU) < 0.2) { continue; }   // chừa chỗ cầu gỗ và lối bắc
      list.push({ a: a, d: lakeR(a) + 6 + r() * 7, ph: r() * 6 });
    }
    return list;
  })();
  function drawReeds(now) {
    REEDS.forEach(function (e, n) {
      var bx = HUB.x + cos(e.a) * e.d, by = HUB.y + sin(e.a) * e.d, j, sw, tx, ty;
      for (j = 0; j < 3; j++) {
        sw = sin(now / 700 + e.ph + j) * 3;
        tx = bx + (j - 1) * 5 + sw; ty = by - 20 - j * 4;
        ctx.strokeStyle = '#5f9a48'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(bx + (j - 1) * 2, by); ctx.quadraticCurveTo(bx + (j - 1) * 3 + sw * 0.3, by - 12, tx, ty); ctx.stroke();
        if (j === 1) { ctx.fillStyle = '#6b4a2b'; ctx.beginPath(); ctx.ellipse(tx, ty - 2, 2, 5, sw * 0.05, 0, TAU); ctx.fill(); }
      }
    });
  }

  // cầu gỗ nhỏ nhô ra hồ ở phía Tây
  function drawPier() {
    var x1 = HUB.x - lakeR(Math.PI) + 26, x0 = x1 - 76, y = HUB.y, i;
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(x0 + 3, y - 12, x1 - x0, 32);
    ctx.fillStyle = '#8b6a43'; ctx.fillRect(x0, y - 16, x1 - x0, 32);
    ctx.strokeStyle = '#6e5233'; ctx.lineWidth = 1.5;
    for (i = x0 + 8; i < x1; i += 9) { ctx.beginPath(); ctx.moveTo(i, y - 16); ctx.lineTo(i, y + 16); ctx.stroke(); }
    ctx.fillStyle = '#5a4128';
    [[x0 + 3, y - 16], [x0 + 3, y + 16], [x1 - 6, y - 16], [x1 - 6, y + 16]].forEach(function (p) { circ(p[0], p[1], 4); ctx.fill(); });
  }

  // thiên nga bơi vòng quanh hồ
  function drawSwan(now, n) {
    var dir = n ? -1 : 1, ang = now / (5200 + n * 2200) * dir + n * 2.4;
    var px = HUB.x + cos(ang) * LR * 0.5, py = HUB.y + sin(ang) * LR * 0.38;
    var face = (-sin(ang) * dir) >= 0 ? 1 : -1, bob = sin(now / 420 + n) * 0.8;
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(px, py + 2, 18 + sin(now / 400) * 1.5, 6, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#f7f6f2';
    ctx.beginPath(); ctx.ellipse(px, py - 3 + bob, 12, 7, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(px - face * 10, py - 6 + bob); ctx.lineTo(px - face * 19, py - 11 + bob); ctx.lineTo(px - face * 9, py - 1 + bob); ctx.fill();
    ctx.strokeStyle = '#d9d6cc'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(px - face * 7, py - 5 + bob); ctx.quadraticCurveTo(px, py - 11 + bob, px + face * 6, py - 5 + bob); ctx.stroke();
    ctx.strokeStyle = '#f7f6f2'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(px + face * 8, py - 6 + bob);
    ctx.bezierCurveTo(px + face * 15, py - 9 + bob, px + face * 5, py - 18 + bob, px + face * 11, py - 26 + bob); ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.fillStyle = '#f7f6f2'; circ(px + face * 11, py - 27 + bob, 3.4); ctx.fill();
    ctx.fillStyle = '#f08a2a'; ctx.beginPath(); ctx.moveTo(px + face * 13.5, py - 28 + bob); ctx.lineTo(px + face * 19, py - 26 + bob); ctx.lineTo(px + face * 13.5, py - 25 + bob); ctx.fill();
    ctx.fillStyle = '#111'; ctx.fillRect(px + face * 12.5 - 0.5, py - 29, 1.5, 1.5);
  }

  // ---------- ruộng lúa mì có hoạt ảnh ----------
  function drawFields(cx, cy, now) {
    var vw = G.view.w, vh = G.view.h;
    fields.forEach(function (p, n) {
      var x0 = p.x - p.w / 2, y0 = p.y - p.h / 2, i, j, bx, by, sw, rows = 8, cols = Math.floor(p.w / 9), pass;
      if (x0 > cx + vw + 30 || x0 + p.w < cx - 30 || y0 > cy + vh + 30 || y0 + p.h < cy - 30) { return; }
      for (pass = 0; pass < 2; pass++) {              // 2 màu vàng xen kẽ hàng
        ctx.strokeStyle = pass ? '#e0c25a' : '#c9a63c'; ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (j = pass; j < rows; j += 2) {
          by = y0 + 16 + j * (p.h - 28) / (rows - 1);
          for (i = 0; i < cols; i++) {
            bx = x0 + 7 + i * (p.w - 14) / (cols - 1);
            sw = sin(now / 520 + i * 0.5 + j * 0.8 + n) * 2.6;
            ctx.moveTo(bx, by); ctx.lineTo(bx + sw, by - 16);
          }
        }
        ctx.stroke();
        ctx.strokeStyle = pass ? '#f3dc80' : '#e2bf4a'; ctx.lineWidth = 4.2;   // bông lúa
        ctx.beginPath();
        for (j = pass; j < rows; j += 2) {
          by = y0 + 16 + j * (p.h - 28) / (rows - 1);
          for (i = 0; i < cols; i++) {
            bx = x0 + 7 + i * (p.w - 14) / (cols - 1);
            sw = sin(now / 520 + i * 0.5 + j * 0.8 + n) * 2.6;
            ctx.moveTo(bx + sw * 0.9, by - 21); ctx.lineTo(bx + sw, by - 15);
          }
        }
        ctx.stroke();
      }
      ctx.fillStyle = '#d4402c';                      // vài bông hoa anh túc đỏ
      for (i = 0; i < 6; i++) { circ(x0 + 14 + ((i * 53 + n * 17) % (p.w - 28)), y0 + 10 + ((i * 31 + n * 7) % (p.h - 20)) + sin(now / 520 + i) * 1.5, 2.2); ctx.fill(); }
    });
  }

  // ---------- mặt đất của cả làng (render.js gọi mỗi khung hình) ----------
  G.drawVillageGround = function (cx, cy, now) {
    var d = V.R + 60;
    if (cx > HUB.x + d || cx + G.view.w < HUB.x - d || cy > HUB.y + d || cy + G.view.h < HUB.y - d) { return; }
    ctx.drawImage(off, HUB.x - HALF, HUB.y - HALF);
    drawFields(cx, cy, now);
    drawLake(now);
    drawPier();
    drawReeds(now);
    drawSwan(now, 0); drawSwan(now, 1);
  };

  // ---------- vật thể của làng: các file buildings.js và village-props.js đăng ký hàm vẽ vào đây ----------
  G.VILLAGE_DRAW = {};
  G.drawVillageProp = function (o, now) {
    var f = G.VILLAGE_DRAW[o.k];
    if (!f) { return false; }
    f(o, now);
    return true;
  };
})(window.Game);
