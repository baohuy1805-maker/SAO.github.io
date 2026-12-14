/*
  VẼ HÌNH: camera, nền cỏ, đường, hồ nhỏ, cây, đá, hang boss, hiệu ứng
  - Game.view: kích thước khung nhìn. Game.cam: góc trên trái của camera trong thế giới.
  - Game.gfx: vài hàm vẽ cơ bản (hình tròn, bóng đổ, chữ có viền) cho các file khác dùng.
  - Game.draw(now): vẽ toàn bộ một khung hình.
  Muốn đổi màu cỏ, hình dạng cây, đá, hang boss... thì sửa ở file này. Làng (nhà, hồ nước) nằm ở village.js.
*/
(function (G) {
  'use strict';
  var C = G.CFG, W = C.W, H = C.H, HUB = C.HUB, ROADS = C.ROADS, PONDS = C.PONDS;
  var dist = G.dist, clamp = G.clamp;

  var cv = G.$('cv'), ctx = cv.getContext('2d');
  var view = { w: 400, h: 500, dpr: 1 };
  var cam = { x: 0, y: 0 };
  var fxs = [];            // hiệu ứng vòng tròn tạm thời
  G.canvas = cv; G.view = view; G.cam = cam; G.fxs = fxs;

  // ---------- hàm vẽ cơ bản ----------
  function circ(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); }
  function shadow(x, y, rx, ry) {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.2832); ctx.fill();
  }
  function text(t, x, y, color, size) {
    ctx.font = '700 ' + size + 'px "Chakra Petch", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.75)';
    ctx.strokeText(t, x, y);
    ctx.fillStyle = color; ctx.fillText(t, x, y);
  }
  G.gfx = { ctx: ctx, circ: circ, shadow: shadow, text: text };

  // ---------- nền cỏ (một ô nhỏ lặp lại) ----------
  var grassTile = (function () {
    var c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    var g = c.getContext('2d'), r = G.mkRng(7);
    g.fillStyle = '#2e5a38'; g.fillRect(0, 0, 256, 256);
    for (var i = 0; i < 220; i++) {
      g.fillStyle = r() < 0.5 ? 'rgba(70,125,70,0.35)' : 'rgba(22,55,32,0.3)';
      g.fillRect(r() * 256, r() * 256, 3 + r() * 5, 2 + r() * 3);
    }
    return c;
  })();
  var grassPat = ctx.createPattern(grassTile, 'repeat');

  // ---------- vẽ mặt đất: cỏ, đường, hồ, hoa, quảng trường ----------
  var PPAL = [['#4a9ad0', '#2a6fa3', '#cdbf8a', 'rgba(255,255,255,0.25)'], ['#3fa08c', '#23665c', '#a8935a', 'rgba(220,255,230,0.25)'],
              ['#55705f', '#26363a', '#4a4a3c', 'rgba(170,200,190,0.2)'], ['#ffb03a', '#c2300f', '#2a1418', 'rgba(255,230,140,0.45)']];
  function drawGround(cx, cy, now) {
    var i, j, vw = view.w, vh = view.h;

    ctx.fillStyle = grassPat;
    ctx.fillRect(cx, cy, vw, vh);

    // địa hình theo khu (mảng đất, thảm lá, đầm lầy, đất nứt): vẽ trước đường để đường nằm đè lên
    G.drawBiomeGround(cx, cy, now);

    // lối mòn (không còn đường lớn): vệt đất mờ rộng + lõi đất nén hẹp, mỗi lớp vẽ một lần cho cả đường nên không bị chồng đậm ở các khớp
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    var vis = [];
    ROADS.forEach(function (s) {
      var a = s[0], b = s[1];
      if (Math.max(a[0], b[0]) < cx - 60 || Math.min(a[0], b[0]) > cx + vw + 60 || Math.max(a[1], b[1]) < cy - 60 || Math.min(a[1], b[1]) > cy + vh + 60) { return; }
      vis.push(s);
    });
    [[44, 'rgba(112,92,58,0.16)', 0], [30, 'rgba(120,98,62,0.30)', 0], [19, 'rgba(138,112,72,0.55)', 0], [9, 'rgba(176,150,104,0.35)', 1]].forEach(function (w) {
      ctx.strokeStyle = w[1]; ctx.lineWidth = w[0];
      ctx.beginPath();
      vis.forEach(function (s) { if (!w[2] || s[2] === 1) { ctx.moveTo(s[0][0], s[0][1]); ctx.lineTo(s[1][0], s[1][1]); } });
      ctx.stroke();
    });
    ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';

    // sông suối: bờ cát, nước, lõi sáng và vệt sóng trôi theo dòng
    var rv = [];
    C.RIVER_SEGS.forEach(function (s) {
      var m = s[4] + 20;
      if (Math.max(s[0], s[2]) + m < cx || Math.min(s[0], s[2]) - m > cx + vw || Math.max(s[1], s[3]) + m < cy || Math.min(s[1], s[3]) - m > cy + vh) { return; }
      rv.push(s);
    });
    if (rv.length) {
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      // vẽ theo từng đoạn (mỗi đoạn có bề rộng riêng): bờ, nước, lõi
      rv.forEach(function (s) { ctx.strokeStyle = '#a8966a'; ctx.lineWidth = s[4] * 2 + 26; ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); ctx.stroke(); });
      rv.forEach(function (s) { ctx.strokeStyle = '#2b78a8'; ctx.lineWidth = s[4] * 2; ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); ctx.stroke(); });
      rv.forEach(function (s) { ctx.strokeStyle = '#3f93c6'; ctx.lineWidth = s[4] * 1.1; ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); ctx.stroke(); });
      ctx.strokeStyle = 'rgba(235,248,255,0.42)'; ctx.lineWidth = 3; ctx.setLineDash([22, 54]); ctx.lineDashOffset = -(now / 28) % 76;
      ctx.beginPath(); rv.forEach(function (s) { ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); }); ctx.stroke();
      ctx.setLineDash([]); ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
    }

    // cầu gỗ bắc qua sông: ván, lan can hai bên có cọc
    C.BRIDGES.forEach(function (bg) {
      var m = bg.len / 2 + 60;
      if (bg.x + m < cx || bg.x - m > cx + vw || bg.y + m < cy || bg.y - m > cy + vh) { return; }
      var hl = bg.len / 2, hwid = bg.w / 2, q;
      ctx.save(); ctx.translate(bg.x, bg.y); ctx.rotate(bg.ang);
      ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(-hl + 4, -hwid + 8, bg.len, bg.w);
      ctx.fillStyle = '#9a7646'; ctx.fillRect(-hl, -hwid, bg.len, bg.w);
      ctx.strokeStyle = 'rgba(60,40,20,0.55)'; ctx.lineWidth = 2; ctx.beginPath();
      for (q = -hl + 14; q < hl; q += 16) { ctx.moveTo(q, -hwid); ctx.lineTo(q, hwid); }
      ctx.stroke();
      ctx.fillStyle = '#5a3d25'; ctx.fillRect(-hl, -hwid - 5, bg.len, 8); ctx.fillRect(-hl, hwid - 3, bg.len, 8);
      ctx.fillStyle = '#7b5833';
      for (q = -hl; q <= hl; q += 44) { ctx.fillRect(q - 4, -hwid - 8, 8, 12); ctx.fillRect(q - 4, hwid - 4, 8, 12); }
      ctx.restore();
    });

    // hồ nước: mỗi khu một màu (Khu 1 xanh trong, Khu 2 xanh lục, Khu 3 đầm đục, Khu 4 dung nham phát sáng)
    PONDS.forEach(function (p) {
      if (p.x + p.r < cx || p.x - p.r > cx + vw || p.y + p.r < cy || p.y - p.r > cy + vh) { return; }
      if (p.z === undefined) { p.z = G.zoneIndexAt(p.x, p.y); }
      var pp = PPAL[p.z], lava = p.z === 3;
      ctx.fillStyle = pp[2]; circ(p.x, p.y, p.r + 12); ctx.fill();
      if (lava) { ctx.fillStyle = 'rgba(255,90,30,' + (0.22 + 0.08 * Math.sin(now / 500 + p.x)) + ')'; circ(p.x, p.y, p.r + 34); ctx.fill(); }
      var gr = ctx.createRadialGradient(p.x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.1, p.x, p.y, p.r);
      gr.addColorStop(0, pp[0]); gr.addColorStop(1, pp[1]);
      ctx.fillStyle = gr; circ(p.x, p.y, p.r); ctx.fill();
      ctx.strokeStyle = pp[3]; ctx.lineWidth = 2;
      for (j = 1; j <= 3; j++) {
        ctx.beginPath();
        ctx.ellipse(p.x - p.r * 0.2, p.y - p.r * 0.15, p.r * 0.18 * j, p.r * 0.07 * j, 0, 0, 6.2832);
        ctx.stroke();
      }
    });

    // hoa
    var fl = G.flowers, lo = 0, hi = fl.length;
    while (lo < hi) { var mid = (lo + hi) >> 1; if (fl[mid].y < cy - 6) { lo = mid + 1; } else { hi = mid; } }
    for (i = lo; i < fl.length; i++) {
      var f = fl[i];
      if (f.y > cy + vh + 6) { break; }
      if (f.x < cx - 6 || f.x > cx + vw + 6) { continue; }
      ctx.fillStyle = f.c; ctx.fillRect(f.x, f.y, 4, 4);
      ctx.fillStyle = '#e8d24a'; ctx.fillRect(f.x + 1, f.y + 1, 2, 2);
    }

    // vết trên đất và cỏ (nature.js), nằm dưới lớp màu u tối nên cũng u tối theo vùng
    G.drawNatureGround(cx, cy, now);

    // phủ màu u tối theo vùng (phủ lên cỏ, đường, hồ, hoa; làng nằm ở vùng 1 nên không bị phủ)
    drawZoneTint();

    // Thôn Tân Thủ: đất làng, ruộng lúa, hồ nước có hoạt ảnh (file village.js)
    G.drawVillageGround(cx, cy, now);

    // vòng sáng an toàn quanh suối nguồn (springs.js), vẽ sau lớp u tối nên luôn sáng
    G.drawSpringGround(cx, cy, now);
  }

  // ---------- màu u tối theo vùng ----------
  function zoneRGBA(t, a) { return 'rgba(' + t[0] + ',' + t[1] + ',' + t[2] + ',' + a + ')'; }

  // một dải màu mờ dần: hình chữ nhật (rx, ry, rw, rh), gradient chạy từ (gx0, gy0) tới (gx1, gy1)
  function tintStrip(rx, ry, rw, rh, gx0, gy0, gx1, gy1, t, a) {
    var g = ctx.createLinearGradient(gx0, gy0, gx1, gy1);
    g.addColorStop(0, zoneRGBA(t, a));
    g.addColorStop(1, zoneRGBA(t, 0));
    ctx.fillStyle = g;
    ctx.fillRect(rx, ry, rw, rh);
  }

  // màu u tối theo vùng: một ảnh nhỏ 16 x 16 (mỗi điểm ảnh là một ô mịn của ZONE_GRID, mang màu và độ đậm của khu đó),
  // phóng to phủ cả map với làm mịn: ranh giới giữa các khu tự chuyển màu mềm mại trên quãng khoảng một ô, không có đường cắt cứng
  var tintTex = (function () {
    var c = document.createElement('canvas'), n = G.ZN, g, img, i, j, t, o;
    c.width = c.height = n; g = c.getContext('2d'); img = g.createImageData(n, n);
    for (i = 0; i < n; i++) {
      for (j = 0; j < n; j++) {
        t = G.ZONES[G.zoneGrid[i][j]].tint; o = (i * n + j) * 4;
        if (t) { img.data[o] = t[0]; img.data[o + 1] = t[1]; img.data[o + 2] = t[2]; img.data[o + 3] = Math.round(t[3] * 255); }
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  })();
  function drawZoneTint() {
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(tintTex, 0, 0, G.ZN, G.ZN, 0, 0, W, H);
  }

  // ---------- hang boss ở ô H8, góc xa trung tâm nhất ----------
  function drawLair(cx, cy, now) {
    var L = G.BOSS, p = 0.5 + 0.5 * Math.sin(now / 400), i, a, px, py;
    if (L.x + L.r * 2.3 < cx || L.x - L.r * 2.3 > cx + view.w || L.y + L.r * 2.3 < cy || L.y - L.r * 2.3 > cy + view.h) { return; }
    var ag = ctx.createRadialGradient(L.x, L.y, L.r * 0.8, L.x, L.y, L.r * 2.3);          // nền đất cháy quanh sân Boss
    ag.addColorStop(0, 'rgba(12,2,16,0.75)'); ag.addColorStop(1, 'rgba(12,2,16,0)');
    ctx.fillStyle = ag; circ(L.x, L.y, L.r * 2.3); ctx.fill();
    ctx.fillStyle = '#17101f'; circ(L.x, L.y, L.r); ctx.fill();
    ctx.strokeStyle = '#4b2a5e'; ctx.lineWidth = 10; ctx.stroke();
    var gl = ctx.createRadialGradient(L.x, L.y, 10, L.x, L.y, L.r);
    gl.addColorStop(0, 'rgba(239,91,91,' + (0.16 + 0.1 * p) + ')');
    gl.addColorStop(1, 'rgba(239,91,91,0)');
    ctx.fillStyle = gl; circ(L.x, L.y, L.r); ctx.fill();
    ctx.strokeStyle = 'rgba(239,91,91,' + (0.45 + 0.3 * p) + ')'; ctx.lineWidth = 3;
    circ(L.x, L.y, L.r * 0.8); ctx.stroke();
    circ(L.x, L.y, L.r * 0.52); ctx.stroke();
    ctx.beginPath();                                   // ngôi sao năm cánh
    for (i = 0; i < 5; i++) {
      a = -Math.PI / 2 + i * 4 * Math.PI / 5;
      px = L.x + Math.cos(a) * L.r * 0.8; py = L.y + Math.sin(a) * L.r * 0.8;
      if (i === 0) { ctx.moveTo(px, py); } else { ctx.lineTo(px, py); }
    }
    ctx.closePath(); ctx.stroke();
  }

  // ---------- vẽ từng loại vật thể ----------
  function drawProp(o, now) {
    if (G.drawVillageProp(o, now)) { return; }   // nhà, giếng, cừu, bò... của làng nằm ở village.js, buildings.js, village-props.js
    if (G.drawSpringProp(o, now)) { return; }    // suối nguồn an toàn (springs.js)
    if (G.drawNatureProp(o, now)) { return; }    // cây, đá, bụi, nấm, xương... nằm ở nature.js
    if (o.k === 'obelisk') {
      shadow(o.x, o.y + 3, 16, 6);
      ctx.fillStyle = '#2a2233';
      ctx.beginPath();
      ctx.moveTo(o.x - 12, o.y); ctx.lineTo(o.x - 8, o.y - 70); ctx.lineTo(o.x, o.y - 82);
      ctx.lineTo(o.x + 8, o.y - 70); ctx.lineTo(o.x + 12, o.y);
      ctx.closePath(); ctx.fill();
      var og = ctx.createRadialGradient(o.x, o.y - 60, 1, o.x, o.y - 60, 30);
      og.addColorStop(0, 'rgba(239,91,91,0.35)'); og.addColorStop(1, 'rgba(239,91,91,0)');
      ctx.fillStyle = og; circ(o.x, o.y - 60, 30); ctx.fill();
      ctx.fillStyle = 'rgba(239,91,91,' + (0.6 + 0.3 * Math.sin(now / 400)) + ')';
      circ(o.x, o.y - 60, 4); ctx.fill();
    }
  }

  // ---------- điều khiển camera ----------
  // cập nhật kích thước khung nhìn khi cửa sổ đổi cỡ
  G.resize = function () {
    var rc = G.$('stage').getBoundingClientRect();
    view.w = Math.max(200, Math.round(rc.width));
    view.h = Math.max(200, Math.round(rc.height));
    // giới hạn độ nét: tối đa 1.5 lần, và tổng số điểm ảnh khung vẽ không quá PX_BUDGET.
    // Cửa sổ máy tính rộng thì tự giảm độ nét xuống cho nhẹ máy (điện thoại ngang ~850x390 không bị ảnh hưởng).
    var PX_BUDGET = 1000000;
    view.dpr = Math.max(0.6, Math.min(1.5, window.devicePixelRatio || 1, Math.sqrt(PX_BUDGET / (view.w * view.h))));
    cv.width = Math.round(view.w * view.dpr);
    cv.height = Math.round(view.h * view.dpr);
    grassPat = ctx.createPattern(grassTile, 'repeat');
  };

  // đưa camera tới ngay chỗ nhân vật (không lướt)
  G.snapCamera = function () {
    cam.x = clamp(G.P.x - view.w / 2, 0, Math.max(0, W - view.w));
    cam.y = clamp(G.P.y - view.h / 2, 0, Math.max(0, H - view.h));
  };

  // camera bám theo nhân vật một cách mượt
  G.updateCamera = function (dt) {
    var wx = clamp(G.P.x - view.w / 2, 0, Math.max(0, W - view.w));
    var wy = clamp(G.P.y - view.h / 2, 0, Math.max(0, H - view.h));
    var k = Math.min(1, dt * 9);
    cam.x += (wx - cam.x) * k;
    cam.y += (wy - cam.y) * k;
  };

  // hiệu ứng vòng tròn tự mất dần
  G.updateFx = function (dt) {
    for (var i = fxs.length - 1; i >= 0; i--) {
      fxs[i].t += dt;
      if (fxs[i].t >= fxs[i].d) { fxs.splice(i, 1); }
    }
  };

  // ---------- khung điều khiển mờ ----------
  // vẽ ngay chỗ ngón tay chạm, tính theo màn hình (không đi theo camera); hiện và tắt dần cho mượt
  function drawJoystick(now) {
    var j = G.input.joy, R = G.CFG.JOY.R, a;
    if (j.active) { a = Math.min(1, (now - j.t0) / 120); }
    else { a = 1 - (now - j.t1) / 160; }
    if (a <= 0) { return; }
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    circ(j.cx, j.cy, R); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.26)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(242,165,74,0.4)';
    circ(j.kx, j.ky, R * 0.42); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.38)'; ctx.stroke();
    ctx.restore();
  }

  // ---------- vẽ một khung hình ----------
  G.draw = function (now) {
    var cx = Math.round(cam.x), cy = Math.round(cam.y), i;
    var P = G.P, props = G.props;

    ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    ctx.clearRect(0, 0, view.w, view.h);
    ctx.save();
    ctx.translate(-cx, -cy);

    drawGround(cx, cy, now);
    drawLair(cx, cy, now);

    // vật thể và nhân vật vẽ theo thứ tự từ xa tới gần (y nhỏ vẽ trước)
    var items = [], o, bx, by, list, k, BS = G.propBS;
    for (bx = Math.floor((cx - 90) / BS); bx <= Math.floor((cx + view.w + 90) / BS); bx++) {
      for (by = Math.floor((cy - 40) / BS); by <= Math.floor((cy + view.h + 130) / BS); by++) {
        list = G.propBuckets[bx + ',' + by];
        if (!list) { continue; }
        for (k = 0; k < list.length; k++) {
          o = list[k];
          if (o.x > cx - 90 && o.x < cx + view.w + 90 && o.y > cy - 40 && o.y < cy + view.h + 130) { items.push({ y: o.sy || o.y, o: o }); }
        }
      }
    }
    var ms = G.monsters;
    for (i = 0; i < ms.length; i++) {
      o = ms[i];
      if (o.dead && !G.corpseVisible(o)) { continue; }          // quái đã hạ thì ẩn (trừ lúc đang chạy animation chết)
      if (G.monsterOnScreen(o)) { items.push({ y: o.y, m: o }); }   // chỉ vẽ quái nằm trong khung màn hình (có chừa lề cho tên và thanh máu)
    }
    items.push({ y: P.y, pl: true });
    items.sort(function (a, b) { return a.y - b.y; });
    for (i = 0; i < items.length; i++) {
      if (items[i].pl) { G.drawPlayer(); } else if (items[i].m) { G.drawMonster(items[i].m, now); } else { drawProp(items[i].o, now); }
    }

    if (G.drawNav) { G.drawNav(now, ctx, cx, cy, view.w, view.h); }   // mũi tên dẫn đường (nav.js)
    G.drawAmbient(cx, cy, now);   // bướm, lá bay, đom đóm, tàn lửa, sương

    if (G.drawFloaters) { G.drawFloaters(); }   // số sát thương bay lên (combat.js)

    // hiệu ứng vòng tròn
    for (i = 0; i < fxs.length; i++) {
      var f = fxs[i], p = f.t / f.d;
      ctx.strokeStyle = 'rgba(255,255,255,' + (1 - p) + ')'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(f.x, f.y - 6, f.r * p, 0, 6.2832); ctx.stroke();
    }
    ctx.restore();

    drawJoystick(now);   // vẽ sau cùng, nằm trên mọi thứ
  };
})(window.Game);
