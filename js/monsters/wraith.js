/*
  QUÁI: Oan Hồn Sương (vùng 3, cấp 40 đến 60) - hình vẽ tạm bằng code.
*/
(function (G) {
  'use strict';
  G.registerMonster({
    id: 'wraith', name: 'Oan Hồn', zone: 2, r: 14, h: 52, speed: 34,
    draw: function (ctx, m, now) {
      var fl = -14 + Math.sin(now / 520 + m.ph) * 4, i, w = Math.sin(now / 300 + m.ph);
      ctx.save(); ctx.translate(0, fl);
      ctx.fillStyle = 'rgba(150,180,255,0.18)'; ctx.beginPath(); ctx.arc(0, -16, 26, 0, 6.2832); ctx.fill();
      ctx.fillStyle = 'rgba(175,195,245,0.78)';
      ctx.beginPath(); ctx.moveTo(-14, -6); ctx.quadraticCurveTo(-16, -34, 0, -36); ctx.quadraticCurveTo(16, -34, 14, -6);
      for (i = 14; i >= -14; i -= 7) { ctx.lineTo(i, -6 + 9 + (i % 14 === 0 ? 0 : 6) + w * 2); }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(40,50,110,0.6)'; ctx.beginPath(); ctx.ellipse(0, -24, 8, 6, 0, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#9af4ff'; ctx.beginPath(); ctx.ellipse(-4, -26, 2.2, 3.2, 0, 0, 6.2832); ctx.ellipse(4, -26, 2.2, 3.2, 0, 0, 6.2832); ctx.fill();
      ctx.restore();
    }
  });
})(window.Game);
