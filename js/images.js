/*
  BỘ NẠP HÌNH ẢNH dùng chung cho cả game.
  Game.loadImage('img/monsters/slime1/walk.png') trả về { img, ok, fail }:
    ok = true khi hình đã nạp xong, fail = true nếu không tìm thấy file (sai tên hoặc chưa chép vào).
  Một đường dẫn chỉ nạp một lần, những lần sau lấy lại từ bộ nhớ.
  Nơi vẽ phải kiểm tra ok trước; nếu chưa ok thì vẽ bằng code như cũ, nên thiếu hình thì game vẫn chạy.
*/
(function (G) {
  'use strict';
  var cache = {};
  G.loadImage = function (src) {
    var e = cache[src];
    if (!e) {
      e = cache[src] = { img: new Image(), ok: false, fail: false };
      e.img.onload = function () { e.ok = true; };
      e.img.onerror = function () { e.fail = true; };
      e.img.src = src;
    }
    return e;
  };
})(window.Game);
