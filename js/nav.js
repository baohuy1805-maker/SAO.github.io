/*
  DẪN ĐƯỜNG (Bước 14)
  Chọn một địa điểm trên Bản Đồ Lớn (bầy quái, Boss, Cửa Hàng, Trụ Nước Thánh) là game bật dẫn đường tới đó:
    - mũi tên vàng nhỏ quanh chân nhân vật chỉ hướng cần đi (kèm vài dấu chevron nối tới), có vòng sáng ở đích khi thấy đích trên màn hình
    - ô chữ "Tên · khoảng cách" ở góc trên trái, chạm vào để hủy; bản đồ nhỏ đánh dấu đích bằng chấm vàng viền trắng
    - Bản Đồ Lớn vẽ đường đi nét đứt vàng có mũi tên
  Đường đi tính thông minh: nếu đi thẳng bị sông chặn thì dẫn vòng qua cầu gần nhất (một hoặc hai cầu), mũi tên chỉ tới điểm kế tiếp.
  Tới nơi (vào bán kính của địa điểm) thì tự tắt. Hàm chính: G.setNav(đích), G.clearNav(), G.navPath(x1,y1,x2,y2), G.navUpdate(), G.drawNav(now).
*/
(function (G) {
  'use strict';
  var C = G.CFG, RS = C.RIVER_SEGS, BR = C.BRIDGES || [], $ = G.$;
  G.nav = null;
  var path = [], pathT = 0, remain = 0;

  // đoạn a-b có cắt tim sông nào không
  function crosses(ax, ay, bx, by) {
    var i, s, d1x = bx - ax, d1y = by - ay, d2x, d2y, den, u, v, mnx = Math.min(ax, bx) - 5, mxx = Math.max(ax, bx) + 5, mny = Math.min(ay, by) - 5, mxy = Math.max(ay, by) + 5;
    for (i = 0; i < RS.length; i++) {
      s = RS[i];
      if (Math.max(s[0], s[2]) < mnx || Math.min(s[0], s[2]) > mxx || Math.max(s[1], s[3]) < mny || Math.min(s[1], s[3]) > mxy) { continue; }
      d2x = s[2] - s[0]; d2y = s[3] - s[1]; den = d1x * d2y - d1y * d2x;
      if (Math.abs(den) < 1e-6) { continue; }
      u = ((s[0] - ax) * d2y - (s[1] - ay) * d2x) / den; v = ((s[0] - ax) * d1y - (s[1] - ay) * d1x) / den;
      if (u >= 0 && u <= 1 && v >= 0 && v <= 1) { return true; }
    }
    return false;
  }
  function ends(b) {                                                  // hai đầu cầu (đã nằm trên bờ)
    var ca = Math.cos(b.ang), sa = Math.sin(b.ang), h = b.len / 2 + 40;
    return [[b.x - ca * h, b.y - sa * h], [b.x + ca * h, b.y + sa * h]];
  }
  var D = G.dist;

  // danh sách điểm cần đi qua (không gồm điểm xuất phát) để tới (tx, ty)
  G.navPath = function (fx, fy, tx, ty) {
    if (!crosses(fx, fy, tx, ty)) { return [[tx, ty]]; }
    var best = null, bc = 1e12, i, j, k, l, e, f, c;
    for (i = 0; i < BR.length; i++) {                                  // qua một cầu
      e = ends(BR[i]);
      for (j = 0; j < 2; j++) {
        var a = e[j], b = e[1 - j];
        if (crosses(fx, fy, a[0], a[1]) || crosses(b[0], b[1], tx, ty)) { continue; }
        c = D(fx, fy, a[0], a[1]) + BR[i].len + D(b[0], b[1], tx, ty);
        if (c < bc) { bc = c; best = [a, b, [tx, ty]]; }
      }
    }
    if (best) { return best; }
    for (i = 0; i < BR.length; i++) {                                  // qua hai cầu
      e = ends(BR[i]);
      for (j = 0; j < 2; j++) {
        var a1 = e[j], b1 = e[1 - j];
        if (crosses(fx, fy, a1[0], a1[1])) { continue; }
        for (k = 0; k < BR.length; k++) {
          if (k === i) { continue; }
          f = ends(BR[k]);
          for (l = 0; l < 2; l++) {
            var a2 = f[l], b2 = f[1 - l];
            if (crosses(b1[0], b1[1], a2[0], a2[1]) || crosses(b2[0], b2[1], tx, ty)) { continue; }
            c = D(fx, fy, a1[0], a1[1]) + BR[i].len + D(b1[0], b1[1], a2[0], a2[1]) + BR[k].len + D(b2[0], b2[1], tx, ty);
            if (c < bc) { bc = c; best = [a1, b1, a2, b2, [tx, ty]]; }
          }
        }
      }
    }
    return best || [[tx, ty]];
  };

  G.setNav = function (t) { G.nav = t; pathT = 0; G.navUpdate(true); };
  G.clearNav = function () { G.nav = null; path = []; var el = $('navTxt'); if (el) { el.hidden = true; } if (G.refreshBigMap) { G.refreshBigMap(); } };

  // gọi trong updateHud (vài lần mỗi giây)
  G.navUpdate = function (force) {
    var n = G.nav, P = G.P, el = $('navTxt'), i, px, py;
    if (!n) { return; }
    if (G.dist(P.x, P.y, n.x, n.y) < n.r) {                           // tới nơi
      if (G.floatText) { G.floatText(P.x, P.y - 70, 'Đã tới ' + n.name, '#ffd76a', 16); }
      G.clearNav(); return;
    }
    pathT -= 0.1;
    if (force || pathT <= 0) { path = G.navPath(P.x, P.y, n.x, n.y); pathT = 0.4; }
    while (path.length > 1 && D(P.x, P.y, path[0][0], path[0][1]) < 90) { path.shift(); }   // qua điểm trung gian thì chuyển sang điểm kế
    remain = 0; px = P.x; py = P.y;
    for (i = 0; i < path.length; i++) { remain += D(px, py, path[i][0], path[i][1]); px = path[i][0]; py = path[i][1]; }
    if (el) {
      el.hidden = false;
      $('navArrow').style.transform = 'rotate(' + (Math.atan2(path[0][1] - P.y, path[0][0] - P.x) * 180 / Math.PI) + 'deg)';
      $('navDist').textContent = n.name + ' · ' + Math.round(remain / 10) + ' m' + (path.length > 1 ? ' (qua cầu)' : '');
    }
  };
  G.navPoints = function () { return path.slice(); };

  // vẽ trong thế giới (render.js gọi, đã có phép dịch camera)
  G.drawNav = function (now, ctx, cx, cy, vw, vh) {
    var n = G.nav, P = G.P, w, a, i, k, x, y, d;
    if (!n || !path.length) { return; }
    w = path[0]; a = Math.atan2(w[1] - P.y, w[0] - P.x); d = D(P.x, P.y, w[0], w[1]);
    for (k = 0; k < 4; k++) {                                         // dấu chevron mờ dần nối từ nhân vật ra xa
      var dd = 90 + k * 46; if (dd > d) { break; }
      x = P.x + Math.cos(a) * dd; y = P.y - 14 + Math.sin(a) * dd;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.globalAlpha = 0.75 - k * 0.17;
      ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(-5, -7); ctx.lineTo(3, 0); ctx.lineTo(-5, 7); ctx.stroke();
      ctx.restore();
    }
    var bob = Math.sin(now / 220) * 3;                                // mũi tên chính ở sát nhân vật
    x = P.x + Math.cos(a) * (50 + bob); y = P.y - 14 + Math.sin(a) * (50 + bob);
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffd76a'; ctx.strokeStyle = '#3d2a14'; ctx.lineWidth = 2; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-6, -10); ctx.lineTo(-1, 0); ctx.lineTo(-6, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    // vòng sáng ở đích nếu đích đang nằm trong màn hình
    if (n.x > cx - 60 && n.x < cx + vw + 60 && n.y > cy - 60 && n.y < cy + vh + 60) {
      var pu = (now % 1200) / 1200;
      ctx.strokeStyle = 'rgba(255,215,106,' + (0.9 * (1 - pu)) + ')'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(n.x, n.y, 30 + pu * 50, (30 + pu * 50) * 0.45, 0, 0, 6.2832); ctx.stroke();
      ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.ellipse(n.x, n.y, 26, 12, 0, 0, 6.2832); ctx.stroke(); ctx.setLineDash([]);
    }
  };
  if ($('navTxt')) { $('navTxt').addEventListener('click', G.clearNav); }
})(window.Game);
