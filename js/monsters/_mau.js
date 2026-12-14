/*
  FILE MẪU: cách thêm một LOẠI QUÁI MỚI. File này không được nạp vào game (tên bắt đầu bằng dấu gạch dưới).
  Các bước:
    1. Copy file này, đặt tên mới, ví dụ js/monsters/rua-da.js
    2. Sửa các thông số bên dưới (id, name, zone, kích thước, tốc độ) và phần hình
    3. Mở index.html, thêm dòng:  <script src="js/monsters/rua-da.js?v=1"></script>
       đặt cùng chỗ với các file quái khác (sau monsters.js, trước items.js)
  Một vùng có nhiều loại quái thì mỗi con sinh ra sẽ được chọn ngẫu nhiên một loại của vùng đó.

  id: tên riêng, KHÔNG được trùng quái khác     name: tên hiện trên đầu quái
  zone: 0 là vùng 1 (cấp 1 đến 20), 1 là vùng 2 (20 đến 40), 2 là vùng 3 (40 đến 60), 3 là vùng 4 (60 đến 80)
  r: bán kính thân (pixel), dùng để tránh cây đá     h: chiều cao (pixel), để đặt tên và thanh máu phía trên đầu
  speed: tốc độ đi lang thang (pixel mỗi giây); lúc đuổi người chơi nhanh hơn theo vùng

  CÁCH 1 (khuyên dùng): hình nhiều khung hình, khai báo sheet như bên dưới. Giải thích:
    fw, fh   : kích thước một khung (pixel) trong file hình gốc
    ax, ay   : điểm chân quái trong khung (bỏ trống thì lấy giữa ngang, 60% chiều cao)
    scale    : phóng to bao nhiêu lần khi vẽ vào game
    rows     : hình có 4 hàng hướng (xuống, lên, trái, phải) thì khai báo như dưới.
               Hình chỉ MỘT hàng thì BỎ dòng rows: game tự lật trái phải. Hình vẽ quay mặt sang trái thì thêm facing: -1
    anims    : mỗi hành động một file, các khung xếp ngang:
               idle (đứng), walk (đi lang thang), run (chạy đuổi, thiếu thì dùng walk),
               hurt (bị đánh), attack (ra đòn), death (chết). Cái nào không có thì bỏ dòng đó (idle hoặc walk nên có).
               frames bỏ trống thì tự tính từ chiều rộng ảnh. fps (số khung mỗi giây) chỉ có tác dụng với idle, walk, run.
    deathDur : số giây xác nằm lại để chạy animation chết (mặc định 1.2). Không có death thì quái biến mất ngay.
  Thiếu file hình thì game vẽ bằng hàm draw (CÁCH 2). Nếu bỏ draw thì thiếu hình quái sẽ vô hình.

  CÁCH 2: vẽ bằng code, viết hàm draw. Gốc toạ độ (0,0) là chỗ quái đứng, trục y hướng xuống
    nên vẽ thân quái ở y âm (phía trên chân). Quái luôn được vẽ như đang quay mặt sang phải.
    m.moving cho biết đang đi hay đứng, m.ph là số riêng của từng con, now là thời gian (mili giây).
*/
(function (G) {
  'use strict';
  var D = 'img/monsters/ten-quai/';          // thư mục chứa hình của quái này
  G.registerMonster({
    id: 'mau', name: 'Quái Mẫu', zone: 0, r: 14, h: 34, speed: 30,
    sheet: {
      fw: 64, fh: 64, scale: 2,
      rows: { down: 0, up: 1, left: 2, right: 3 },
      deathDur: 1.2,
      anims: {
        idle:   { src: D + 'idle.png?v=1',   fps: 6 },
        walk:   { src: D + 'walk.png?v=1',   fps: 10 },
        run:    { src: D + 'run.png?v=1',    fps: 12 },
        hurt:   { src: D + 'hurt.png?v=1' },
        attack: { src: D + 'attack.png?v=1' },
        death:  { src: D + 'death.png?v=1' }
      }
    },
    draw: function (ctx, m, now) {              // hình dự phòng khi file hình chưa nạp được
      var bob = Math.sin(now / 300 + m.ph) * 2;
      ctx.fillStyle = '#c070c0';
      ctx.beginPath(); ctx.ellipse(0, -14 + bob, 14, 12, 0, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(5, -17 + bob, 3, 0, 6.2832); ctx.fill();
    }
  });
})(window.Game);
