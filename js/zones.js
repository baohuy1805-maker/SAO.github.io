/*
  4 VÙNG TỪ TRUNG TÂM RA RÌA
  Dữ liệu từng vùng (tên, màu u tối, độ khó, cấp quái) nằm ở config.js, mục ZONES.
  File này chỉ có hàm tra cứu: một điểm trên map thuộc vùng nào.
  Vùng chia theo bảng ô mịn CFG.ZONE_GRID (hành trình từ làng lên góc Đông Bắc).
*/
(function (G) {
  'use strict';
  var C = G.CFG, HUB = C.HUB, Z = C.ZONES;

  G.ZONES = Z;
  G.BOSS = C.BOSS;

  // bảng vùng theo ô mịn 16 x 16 (CFG.ZONE_GRID): zoneGrid[hàng][cột] = số vùng 0 đến 3; G.ZCELL là cạnh một ô mịn
  var N = C.ZONE_GRID.length, CELL = C.W / N, zg = G.zoneGrid = [], i, j, k;
  for (i = 0; i < N; i++) { zg.push([]); for (j = 0; j < N; j++) { zg[i].push(+C.ZONE_GRID[i].charAt(j) - 1); } }

  // số thứ tự vùng (0 là vùng 1 quanh làng, 3 là vùng 4 ở các góc) của điểm (x, y)
  G.ZN = N; G.ZCELL = CELL;
  G.zoneIndexAt = function (x, y) {
    var col = Math.min(N - 1, Math.max(0, Math.floor(x / CELL))), row = Math.min(N - 1, Math.max(0, Math.floor(y / CELL)));
    return zg[row][col];
  };

  // thống kê từng vùng: số ô, diện tích (triệu pixel vuông), khoảng cách gần nhất / xa nhất tới tâm làng (để tính cấp quái), ô gần làng nhất
  G.zoneInfo = Z.map(function () { return { cells: 0, area: 0, dmin: 1e9, dmax: 0, anchor: null, ad: 1e9 }; });
  for (i = 0; i < N; i++) {
    for (j = 0; j < N; j++) {
      k = zg[i][j];
      var zi = G.zoneInfo[k], cx = (j + 0.5) * CELL, cy = (i + 0.5) * CELL, d = Math.hypot(cx - HUB.x, cy - HUB.y);
      zi.cells++; zi.area += CELL * CELL / 1e6;
      zi.dmin = Math.min(zi.dmin, d - CELL / 2); zi.dmax = Math.max(zi.dmax, d + CELL / 2);
      if (d < zi.ad) { zi.ad = d; zi.anchor = { x: cx, y: cy }; }
    }
  }
  G.zoneInfo[0].dmin = C.VILLAGE.R + 100;
  // tiến độ trong vùng: 0 ở mép gần làng, 1 ở mép xa làng
  G.zoneProg = function (z, x, y) {
    var zi = G.zoneInfo[z], d = Math.hypot(x - HUB.x, y - HUB.y);
    return Math.min(1, Math.max(0, (d - zi.dmin) / Math.max(1, zi.dmax - zi.dmin)));
  };

  // thông tin vùng của điểm (x, y)
  G.zoneAt = function (x, y) { return Z[G.zoneIndexAt(x, y)]; };

  // ĐƯỜNG CHÍNH: độ dài và hàm lấy điểm + hướng tại khoảng cách `pos` tính từ tâm làng (dùng đặt cổng khu, đuốc, chỉ đường)
  var RP = C.ROUTE_PTS, racc = [0], rl = 0;
  for (i = 1; i < RP.length; i++) { rl += Math.hypot(RP[i][0] - RP[i - 1][0], RP[i][1] - RP[i - 1][1]); racc.push(rl); }
  G.routeLen = rl;
  G.routeAt = function (pos) {
    pos = Math.max(0, Math.min(rl, pos));
    for (var i = 1; i < racc.length; i++) {
      if (racc[i] >= pos) {
        var t = (pos - racc[i - 1]) / (racc[i] - racc[i - 1]), a = RP[i - 1], b = RP[i];
        return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
      }
    }
    return { x: RP[RP.length - 1][0], y: RP[RP.length - 1][1], ang: 0 };
  };

  // BẦY QUÁI (CFG.PACKS): gán loại theo cấp (CFG.TIER_LV) và màu theo loại
  G.packs = C.PACKS;
  G.packs.forEach(function (p, n) {
    var mid = (p.lv[0] + p.lv[1]) / 2, TL = C.TIER_LV;
    p.id = n; p.tier = mid <= TL[0] ? 0 : (mid <= TL[1] ? 1 : (mid <= TL[2] ? 2 : 3)); p.color = Z[p.tier].color;
  });
  // bầy mà điểm (x, y) đang ở trong hoặc sát rìa (pad pixel); không có thì null
  G.packAt = function (x, y, pad) {
    var best = null, bd = 1e9, i, p, d;
    pad = pad === undefined ? 140 : pad;
    for (i = 0; i < G.packs.length; i++) {
      p = G.packs[i]; d = Math.hypot(x - p.x, y - p.y);
      if (d < p.r + pad && d < bd) { bd = d; best = p; }
    }
    return best;
  };

  // độ khó thành sao, ví dụ 2 thành ★★☆☆
  G.stars = function (n) {
    var s = '', i;
    for (i = 0; i < Z.length; i++) { s += i < n ? '★' : '☆'; }
    return s;
  };
})(window.Game);
