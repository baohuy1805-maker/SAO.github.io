/*
  BOSS TẦNG 1: Chúa Tể Tầng 1 (cấp 100) - hình vẽ tạm bằng code.
  Chỉ số, tốc độ đuổi, tầm phát hiện, thời gian hồi sinh nằm ở CFG.BOSS (config.js).
  boss: true nên không bị rải ngẫu nhiên như quái thường; monsters.js đặt nó ở giữa hang.
*/
(function (G) {
  'use strict';
  G.registerMonster({
    id: 'boss1', name: 'Chúa Tể Tầng 1', boss: true, zone: 3, r: 44, h: 150, speed: 40,
    draw: function (ctx, m, now) {
      var t = now / 1000, br = Math.sin(t * 1.6) * 3, rage = m.state === 'chase', i;
      // quầng lửa đỏ
      ctx.fillStyle = rage ? 'rgba(255,60,60,0.22)' : 'rgba(180,40,90,0.16)';
      ctx.beginPath(); ctx.arc(0, -70, 72 + Math.sin(t * 3) * 4, 0, 6.2832); ctx.fill();
      // thân
      ctx.fillStyle = '#1c1224'; ctx.beginPath(); ctx.moveTo(-44, 0); ctx.quadraticCurveTo(-56, -80, -26, -118 + br);
      ctx.lineTo(26, -118 + br); ctx.quadraticCurveTo(56, -80, 44, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2d1a38'; ctx.fillRect(-30, -86 + br, 60, 40);
      ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(-30, -86 + br, 20, 40);
      // sừng
      ctx.fillStyle = '#d8cfc0';
      ctx.beginPath(); ctx.moveTo(-26, -116 + br); ctx.lineTo(-44, -150 + br); ctx.lineTo(-14, -122 + br); ctx.fill();
      ctx.beginPath(); ctx.moveTo(26, -116 + br); ctx.lineTo(44, -150 + br); ctx.lineTo(14, -122 + br); ctx.fill();
      // mắt
      ctx.fillStyle = rage ? '#ff3030' : '#ff9a3a';
      ctx.beginPath(); ctx.ellipse(-12, -100 + br, 6, 4, 0, 0, 6.2832); ctx.ellipse(12, -100 + br, 6, 4, 0, 0, 6.2832); ctx.fill();
      // vết nứt phát sáng trên ngực
      ctx.strokeStyle = rage ? '#ff5a3a' : '#c0304a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, -80 + br); ctx.lineTo(-8, -60); ctx.lineTo(4, -44); ctx.lineTo(-4, -20); ctx.stroke();
      // lưỡi hái
      ctx.strokeStyle = '#6a5a4a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(52, 0); ctx.lineTo(48, -120); ctx.stroke();
      ctx.fillStyle = '#b8b0a8'; ctx.beginPath(); ctx.moveTo(48, -120); ctx.quadraticCurveTo(10, -150, 2, -116); ctx.quadraticCurveTo(22, -134, 48, -108); ctx.fill();
    }
  });
})(window.Game);
