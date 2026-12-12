/*
  4 VÙNG TỪ TRUNG TÂM RA RÌA
  Dữ liệu từng vùng (tên, màu u tối, độ khó, cấp quái) nằm ở config.js, mục ZONES.
  File này chỉ có hàm tra cứu: một điểm trên map thuộc vùng nào.
  Vùng xếp thành các vòng vuông quanh trung tâm, khớp với các vòng của lưới bàn cờ 8 x 8.
*/
(function (G) {
  'use strict';
  var C = G.CFG, HUB = C.HUB, Z = C.ZONES;

  G.ZONES = Z;
  G.BOSS = C.BOSS;

  // số thứ tự vùng (0 là vùng 1 ở giữa, 3 là vùng 4 ngoài cùng) của điểm (x, y)
  G.zoneIndexAt = function (x, y) {
    var d = Math.max(Math.abs(x - HUB.x), Math.abs(y - HUB.y));
    for (var i = 0; i < Z.length - 1; i++) {
      if (d < Z[i].to) { return i; }
    }
    return Z.length - 1;
  };

  // thông tin vùng của điểm (x, y)
  G.zoneAt = function (x, y) { return Z[G.zoneIndexAt(x, y)]; };

  // độ khó thành sao, ví dụ 2 thành ★★☆☆
  G.stars = function (n) {
    var s = '', i;
    for (i = 0; i < Z.length; i++) { s += i < n ? '★' : '☆'; }
    return s;
  };
})(window.Game);
