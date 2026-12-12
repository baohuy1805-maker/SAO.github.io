/*
  QUÁI: Slime Cỏ (vùng 1, cấp 1 đến 20)  - hình vẽ tạm bằng code, sau này thay bằng hình đẹp.
  Muốn dùng hình có sẵn thì thêm vào def: img: 'img/monsters/slime.png', w: 56, h: 48
  (hình tự đặt chân ở giữa đáy; có hình thì hàm draw bên dưới không dùng nữa).
*/
(function (G) {
  'use strict';
  G.registerMonster({
    id: 'slime', name: 'Slime Cỏ', zone: 0, r: 14, h: 28, speed: 26,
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
