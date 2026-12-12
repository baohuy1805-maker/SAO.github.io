/*
  FILE MẪU: cách thêm một LOẠI QUÁI MỚI. File này không được nạp vào game (tên bắt đầu bằng dấu gạch dưới).
  Các bước:
    1. Copy file này, đặt tên mới, ví dụ js/monsters/rua-da.js
    2. Sửa các thông số bên dưới (name, zone, kích thước, tốc độ) và phần vẽ
    3. Mở index.html, thêm dòng:  <script src="js/monsters/rua-da.js?v=1"></script>
       đặt cùng chỗ với các file quái khác (sau monsters.js, trước player.js)
  Một vùng có nhiều loại quái thì mỗi con sinh ra sẽ được chọn ngẫu nhiên một loại của vùng đó.

  zone: 0 là vùng 1 (cấp 1 đến 20), 1 là vùng 2 (20 đến 40), 2 là vùng 3 (40 đến 60), 3 là vùng 4 (60 đến 80)
  r: bán kính thân (pixel), dùng để tránh cây đá     h: chiều cao (pixel), để đặt tên và thanh máu phía trên đầu
  speed: tốc độ đi lang thang (pixel mỗi giây)

  Cách 1, dùng hình có sẵn (khi đã có hình đẹp): thêm  img: 'img/monsters/rua-da.png', w: 60, h: 50
    Hình được dán với chân ở giữa đáy; quái quay mặt trái thì hình tự lật.
  Cách 2, vẽ bằng code: viết hàm draw. Gốc toạ độ (0,0) là chỗ quái đứng trên đất, trục y hướng xuống
    nên vẽ thân quái ở y âm (phía trên chân). Quái luôn được vẽ như đang quay mặt sang phải.
    m.moving cho biết đang đi hay đứng, m.ph là số riêng của từng con, now là thời gian (mili giây).
*/
(function (G) {
  'use strict';
  G.registerMonster({
    id: 'mau', name: 'Quái Mẫu', zone: 0, r: 14, h: 30, speed: 30,
    draw: function (ctx, m, now) {
      var bob = Math.sin(now / 300 + m.ph) * 2;
      ctx.fillStyle = '#c070c0';
      ctx.beginPath(); ctx.ellipse(0, -14 + bob, 14, 12, 0, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(5, -17 + bob, 3, 0, 6.2832); ctx.fill();
    }
  });
})(window.Game);
