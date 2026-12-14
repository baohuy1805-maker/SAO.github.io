/*
  QUÁI: Aqua Slime (vùng 1, cấp 1 đến 20)
  Dùng hình có sẵn nhiều khung hình (thư mục img/monsters/slime1/). Nếu hình chưa nạp được thì game tự vẽ bằng code (hàm draw bên dưới).

  sheet: cách khai báo hình nhiều khung hình
    fw, fh   : kích thước một khung (pixel) của file hình gốc
    ax, ay   : điểm chân quái trong khung (game đặt điểm này đúng chỗ quái đứng)
    scale    : phóng to bao nhiêu lần khi vẽ vào game (hình pixel nhỏ nên phải phóng)
    rows     : hàng nào của hình là hướng nào (xuống, lên, trái, phải), mỗi hàng là một hướng
    anims    : mỗi hành động một file: src (đường dẫn), frames (số khung nằm ngang), fps (số khung mỗi giây)
               walk = đi, idle = đứng, hurt = bị đánh, attack = ra đòn. Hành động nào không có thì bỏ dòng đó.
*/
(function (G) {
  'use strict';
  var D = 'img/monsters/slime1/';
  G.registerMonster({
    id: 'slime1', name: 'Aqua Slime', zone: 0, r: 14, h: 34, speed: 26,
    sheet: {
      fw: 64, fh: 64, ax: 32, ay: 38, scale: 2,
      rows: { down: 0, up: 1, left: 2, right: 3 },
      anims: {
        walk:   { src: D + 'slime1_walk_with_shadow.png?v=1',   frames: 8,  fps: 10 },
        idle:   { src: D + 'slime1_idle_with_shadow.png?v=1',   frames: 6,  fps: 6 },
        hurt:   { src: D + 'slime1_hurt_with_shadow.png?v=1',   frames: 5,  fps: 20 },
        attack: { src: D + 'slime1_attack_with_shadow.png?v=1', frames: 10, fps: 40 },
	death: 	{ src: D + 'slime1_death_with_shadow.png?v=1', frames: 10,  fps: 35 },
	run: 	{ src: D + 'slime1_run_with_shadow.png?v=1', frames: 8, fps: 10 }
      }
      }
  });
})(window.Game);
