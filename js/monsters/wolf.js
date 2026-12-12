/*
  QUÁI: Sói Rừng Thu (vùng 2, cấp 20 đến 40) - hình vẽ tạm bằng code.
*/
(function (G) {
  'use strict';
  G.registerMonster({
    id: 'wolf', name: 'Sói Thu', zone: 1, r: 18, h: 36, speed: 46,
    draw: function (ctx, m, now) {
      var sw = m.moving ? Math.sin(now / 110 + m.ph) * 5 : 0, wag = Math.sin(now / 240 + m.ph) * 0.3;
      ctx.strokeStyle = '#5e4630'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-12, -12); ctx.lineTo(-12 + sw, 0); ctx.moveTo(-5, -12); ctx.lineTo(-5 - sw, 0);
      ctx.moveTo(8, -12); ctx.lineTo(8 - sw, 0); ctx.moveTo(15, -12); ctx.lineTo(15 + sw, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-19, -20); ctx.quadraticCurveTo(-30, -26 + wag * 10, -28, -14); ctx.stroke();
      ctx.lineCap = 'butt';
      ctx.fillStyle = '#8a6a45'; ctx.beginPath(); ctx.ellipse(0, -18, 21, 10, 0, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#b8935f'; ctx.beginPath(); ctx.ellipse(8, -22, 12, 6, 0, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#8a6a45'; ctx.beginPath(); ctx.ellipse(21, -25, 9, 8, 0, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#6e5236'; ctx.beginPath(); ctx.moveTo(26, -24); ctx.lineTo(35, -21); ctx.lineTo(26, -18); ctx.fill();
      ctx.beginPath(); ctx.moveTo(15, -31); ctx.lineTo(18, -39); ctx.lineTo(22, -31); ctx.moveTo(22, -31); ctx.lineTo(26, -38); ctx.lineTo(27, -29); ctx.fill();
      ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.arc(24, -27, 1.8, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(34, -21, 1.6, 0, 6.2832); ctx.fill();
    }
  });
})(window.Game);
