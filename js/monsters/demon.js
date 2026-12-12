/*
  QUÁI: Quỷ Tro Tàn (vùng 4, cấp 60 đến 80) - hình vẽ tạm bằng code.
*/
(function (G) {
  'use strict';
  G.registerMonster({
    id: 'demon', name: 'Quỷ Tro', zone: 3, r: 18, h: 54, speed: 38,
    draw: function (ctx, m, now) {
      var sw = m.moving ? Math.sin(now / 150 + m.ph) * 4 : 0, f = 0.5 + 0.5 * Math.sin(now / 180 + m.ph);
      ctx.fillStyle = '#1c0c16'; ctx.fillRect(-9, -10, 6, 10 + sw * 0.3); ctx.fillRect(3, -10, 6, 10 - sw * 0.3);
      ctx.fillStyle = '#2f1424'; ctx.beginPath(); ctx.ellipse(0, -24, 16, 17, 0, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#4a1d34'; ctx.beginPath(); ctx.ellipse(-4, -28, 8, 9, 0, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = '#2f1424'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-14, -28); ctx.lineTo(-22, -18 + sw); ctx.moveTo(14, -28); ctx.lineTo(22, -18 - sw); ctx.stroke(); ctx.lineCap = 'butt';
      ctx.fillStyle = '#e8d9c0';
      ctx.beginPath(); ctx.moveTo(-10, -38); ctx.quadraticCurveTo(-18, -44, -15, -54); ctx.lineTo(-8, -41); ctx.fill();
      ctx.beginPath(); ctx.moveTo(10, -38); ctx.quadraticCurveTo(18, -44, 15, -54); ctx.lineTo(8, -41); ctx.fill();
      ctx.fillStyle = 'rgba(255,' + (90 + 90 * f) + ',40,0.9)';
      ctx.beginPath(); ctx.moveTo(-5, -40); ctx.quadraticCurveTo(-4 + f * 3, -50, 0, -56 - f * 4); ctx.quadraticCurveTo(4 - f * 3, -50, 5, -40); ctx.fill();
      ctx.fillStyle = '#ffb040'; ctx.beginPath(); ctx.ellipse(-5, -28, 3, 2, 0.3, 0, 6.2832); ctx.ellipse(6, -28, 3, 2, -0.3, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#ff4a30'; ctx.fillRect(-6, -19, 12, 2);
    }
  });
})(window.Game);
