/*
  LƯỚI BẢN ĐỒ (như bàn cờ vua)
  Bản đồ vuông được chia thành N x N ô bằng nhau (mặc định 8 x 8 = 64 ô, chỉnh ở config.js, mục GRID).
  Mỗi ô có tên như cờ vua: cột là chữ A đến H (trái sang phải), hàng là số 1 đến 8
  (hàng 1 ở dưới cùng, hàng 8 ở trên cùng). Ví dụ góc dưới trái là A1, góc trên phải là H8.
  Khu Trung Tâm nằm ở giữa, trùm lên 4 ô D4, E4, D5, E5.
  File này chỉ lo dữ liệu và hàm tìm ô. Lưới và nhãn cột/hàng chỉ vẽ trên bản đồ nhỏ (ui.js),
  trên màn chơi chính không vẽ lưới.
*/
(function (G) {
  'use strict';
  var C = G.CFG, n = C.GRID.N;
  var letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  // n: số ô mỗi chiều, size: cạnh một ô (pixel), chess: có ký hiệu kiểu cờ vua không
  var grid = G.GRID = { n: n, size: C.W / n, chess: C.GRID.CHESS !== false };

  // Đặt tên riêng cho từng ô ở đây, ví dụ: G.CELL_NAMES.B7 = 'Rừng Sương Mù';
  // Ô nào có tên thì khung góc trên bên trái hiện tên đó khi nhân vật đứng trong ô.
  G.CELL_NAMES = {};

  // chữ của cột (0 là A)
  G.colLetter = function (col) { return letters.charAt(col); };

  // số của hàng, hàng đếm từ trên xuống (0 là hàng trên cùng)
  G.rowNumber = function (rowIdx) { return grid.chess ? n - rowIdx : rowIdx + 1; };

  // tên ô, ví dụ E4
  G.cellLabel = function (col, rowIdx) { return G.colLetter(col) + G.rowNumber(rowIdx); };

  // ô chứa điểm (x, y) trong thế giới
  G.cellOf = function (x, y) {
    var col = G.clamp(Math.floor(x / grid.size), 0, n - 1);
    var row = G.clamp(Math.floor(y / grid.size), 0, n - 1);
    return {
      col: col, row: row,
      label: G.cellLabel(col, row),
      x0: col * grid.size, y0: row * grid.size, size: grid.size
    };
  };
})(window.Game);
