/*
  QUÁI: Slime Cỏ (vùng 1, cấp 1 đến 20)
  Dùng hình có sẵn nhiều khung hình (thư mục img/monsters/slime1/). Nếu hình chưa nạp được thì game tự vẽ bằng code (hàm draw bên dưới).

  sheet: cách khai báo hình nhiều khung hình
    fw, fh   : kích thước một khung (pixel) của file hình gốc
    ax, ay   : điểm chân quái trong khung (game đặt điểm này đúng chỗ quái đứng)
    scale    : phóng to bao nhiêu lần khi vẽ vào game (hình pixel nhỏ nên phải phóng)
    rows     : hàng nào của hình là hướng nào (xuống, lên, trái, phải), mỗi hàng là một hướng
    anims    : mỗi hành động một file: src (đường dẫn), frames (số khung nằm ngang), fps (số khung mỗi giây)
               walk = đi lang thang, run = chạy đuổi (không có thì dùng walk), idle = đứng, hurt = bị đánh,
               attack = ra đòn, death = chết. Hành động nào không có thì bỏ dòng đó.
               frames có thể bỏ trống, game tự tính = chiều rộng ảnh / fw. fps chỉ có tác dụng với walk, run, idle.
    deathDur : số giây xác nằm lại để chạy animation chết rồi mờ dần (mặc định 1.2)
*/
(function (G) {
  'use strict';
  var D = 'img/monsters/slime1/';
  G.registerMonster({
    id: 'slime', name: 'Slime Cỏ', zone: 0, r: 14, h: 34, speed: 26,
    sheet: {
      fw: 64, fh: 64, ax: 32, ay: 38, scale: 2,
      rows: { down: 0, up: 1, left: 2, right: 3 },
      deathDur: 1.2,
      anims: {
        walk:   { src: D + 'walk.png?v=1',   frames: 8,  fps: 10 },
        idle:   { src: D + 'idle.png?v=1',   frames: 6,  fps: 6 },
        hurt:   { src: D + 'hurt.png?v=1',   frames: 5,  fps: 20 },
        attack: { src: D + 'attack.png?v=1', frames: 10, fps: 40 },
        run:    { src: D + 'run.png?v=1',    frames: 8,  fps: 12 },
        death:  { src: D + 'death.png?v=1',  frames: 10, fps: 12 }
      }
    },
    draw: function (ctx, m, now) {
      var b = Math.sin(now / 260 + m.ph) * (m.moving ? 0.14 : 0.07), sx = 1 + b, sy = 1 - b;
      ctx.save(); ctx.scale(sx, sy);
      ctx.fillStyle = '#4f9a55'; ctx.beginPath(); ctx.ellipse(0, -9, 16, 11, 0, 0, 6.2832); ctx.fill();
      ctx.fillStyle = 'rgba(120,210,120,0.95)'; ctx.beginPath(); ctx.ellipse(0, -11, 15, 10, 0, Math.PI, 6.2832); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(-6, -16, 4, 2.5, -0.4, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-4, -10, 3.2, 0, 6.2832); ctx.arc(6, -10, 3.2, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#1b2a1b'; ctx.beginPath(); ctx.arc(-3, -9.5, 1.6, 0, 6.2832); ctx.arc(7, -9.5, 1.6, 0, 6.2832); ctx.fill();
      ctx.restore();
    }
  });
})(window.Game);
