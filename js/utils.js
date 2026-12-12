/*
  HÀM TIỆN ÍCH
  Các hàm nhỏ dùng chung: tính khoảng cách, giới hạn số, tạo số ngẫu nhiên cố định,
  kiểm tra một điểm có gần đường hoặc hồ nước không.
*/
(function (G) {
  'use strict';
  var C = G.CFG;

  // lấy phần tử HTML theo id
  G.$ = function (id) { return document.getElementById(id); };

  // khoảng cách giữa hai điểm
  G.dist = function (ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); };

  // ép số v nằm trong khoảng a..b
  G.clamp = function (v, a, b) { return v < a ? a : (v > b ? b : v); };

  // bộ tạo số ngẫu nhiên có "hạt giống": cùng hạt giống thì map luôn giống nhau
  G.mkRng = function (a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  };

  // khoảng cách từ điểm (px,py) tới đoạn thẳng a-b
  G.segDist = function (px, py, a, b) {
    var dx = b[0] - a[0], dy = b[1] - a[1];
    var t = G.clamp(((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy), 0, 1);
    return G.dist(px, py, a[0] + t * dx, a[1] + t * dy);
  };

  // điểm (x,y) có cách đường lớn nào dưới m pixel không
  G.nearRoad = function (x, y, m) {
    for (var i = 0; i < C.ROADS.length; i++) {
      if (G.segDist(x, y, C.ROADS[i][0], C.ROADS[i][1]) < m) { return true; }
    }
    return false;
  };

  // điểm (x,y) có cách hồ nước nào dưới m pixel (tính từ mép hồ) không
  G.nearPond = function (x, y, m) {
    for (var i = 0; i < C.PONDS.length; i++) {
      if (G.dist(x, y, C.PONDS[i].x, C.PONDS[i].y) < C.PONDS[i].r + m) { return true; }
    }
    return false;
  };
})(window.Game);
