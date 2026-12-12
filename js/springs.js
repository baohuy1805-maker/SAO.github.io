/*
  SUỐI NGUỒN: vài điểm an toàn rải đều trong khu có quái.
  Trong vòng tròn sáng quanh suối, quái không vào được (xem monsters.js) - sau này sẽ hồi máu cho người chơi ở đây.
  Vị trí và bán kính nằm ở CFG.SPRINGS (config.js). Danh sách đã đổi ra tọa độ thật ở G.SPRINGS (world.js).
  File này chỉ lo phần HÌNH: vòng sáng dưới đất và bồn nước có hoạt ảnh (trụ đá là các vật riêng cùng kiểu 'springp').
*/
(function (G) {
  'use strict';
  var C = G.CFG, ctx = G.gfx.ctx, shadow = G.gfx.shadow, R = C.SPRINGS.R, TAU = Math.PI * 2;

  // ---------- vòng an toàn dưới đất (vẽ sau lớp màu u tối nên luôn sáng) ----------
  G.drawSpringGround = function (cx, cy, now) {
    var L = G.SPRINGS, i, s, t = now / 1000, k, a, vw = G.view.w, vh = G.view.h, g;
    for (i = 0; i < L.length; i++) {
      s = L[i];
      if (s.x < cx - R - 20 || s.x > cx + vw + R + 20 || s.y < cy - R - 20 || s.y > cy + vh + R + 20) { continue; }
      g = ctx.createRadialGradient(s.x, s.y, 20, s.x, s.y, R);
      g.addColorStop(0, 'rgba(120,230,255,0.30)'); g.addColorStop(0.75, 'rgba(120,230,255,0.16)'); g.addColorStop(1, 'rgba(120,230,255,0.0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x, s.y, R, 0, TAU); ctx.fill();
      ctx.save(); ctx.translate(s.x, s.y);
      ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(150,240,255,0.55)';
      ctx.setLineDash([14, 12]); ctx.lineDashOffset = -t * 10;
      ctx.beginPath(); ctx.arc(0, 0, R - 8, 0, TAU); ctx.stroke();
      ctx.setLineDash([4, 10]); ctx.lineDashOffset = t * 14; ctx.strokeStyle = 'rgba(150,240,255,0.35)';
      ctx.beginPath(); ctx.arc(0, 0, R * 0.62, 0, TAU); ctx.stroke();
      ctx.setLineDash([]);
      // vài ký hiệu nhỏ quay quanh
      ctx.fillStyle = 'rgba(190,250,255,0.6)';
      for (k = 0; k < 6; k++) {
        a = t * 0.25 + k * TAU / 6;
        ctx.save(); ctx.translate(Math.cos(a) * (R - 8), Math.sin(a) * (R - 8)); ctx.rotate(a + 0.785);
        ctx.fillRect(-3, -3, 6, 6); ctx.restore();
      }
      ctx.restore();
    }
  };

  // ---------- bồn nước và trụ đá ----------
  function pillar(o) {
    shadow(o.x, o.y + 2, 9, 4);
    ctx.fillStyle = '#7d8590'; ctx.fillRect(o.x - 6, o.y - 34, 12, 34);
    ctx.fillStyle = '#9aa3ae'; ctx.fillRect(o.x - 6, o.y - 34, 4, 34);
    ctx.fillStyle = '#5f6670'; ctx.fillRect(o.x + 3, o.y - 34, 3, 34);
    ctx.fillStyle = '#aab3be'; ctx.fillRect(o.x - 8, o.y - 38, 16, 5);
    ctx.fillStyle = '#6a727c'; ctx.fillRect(o.x - 8, o.y - 3, 16, 3);
    ctx.fillStyle = 'rgba(160,245,255,0.95)'; ctx.beginPath(); ctx.arc(o.x, o.y - 44, 4, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(120,230,255,0.25)'; ctx.beginPath(); ctx.arc(o.x, o.y - 44, 11, 0, TAU); ctx.fill();
  }

  G.drawSpringProp = function (o, now) {
    if (o.k === 'springp') { pillar(o); return true; }
    if (o.k !== 'spring') { return false; }
    var t = now / 1000, x = o.x, y = o.y, k, a, p;
    shadow(x, y + 6, 70, 26);
    // thành bồn đá
    ctx.fillStyle = '#6b727c'; ctx.beginPath(); ctx.ellipse(x, y + 6, 62, 34, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#8f98a3'; ctx.beginPath(); ctx.ellipse(x, y, 62, 34, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#a9b2bd'; ctx.beginPath(); ctx.ellipse(x, y - 1, 56, 30, 0, 0, TAU); ctx.fill();
    // mặt nước
    var g = ctx.createRadialGradient(x, y, 4, x, y, 52);
    g.addColorStop(0, '#bff6ff'); g.addColorStop(0.6, '#4fc3e6'); g.addColorStop(1, '#2a86b8');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, 52, 26, 0, 0, TAU); ctx.fill();
    // gợn sóng lan ra
    ctx.lineWidth = 1.5;
    for (k = 0; k < 3; k++) {
      p = ((t * 0.5 + k / 3) % 1);
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.55 * (1 - p)) + ')';
      ctx.beginPath(); ctx.ellipse(x, y, 8 + 42 * p, 4 + 21 * p, 0, 0, TAU); ctx.stroke();
    }
    // cột nước giữa
    ctx.fillStyle = '#6a727c'; ctx.beginPath(); ctx.ellipse(x, y, 10, 5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#a9b2bd'; ctx.fillRect(x - 5, y - 22, 10, 22);
    ctx.fillStyle = '#8f98a3'; ctx.fillRect(x - 5, y - 22, 3, 22);
    ctx.fillStyle = 'rgba(190,245,255,0.85)';
    for (k = 0; k < 7; k++) {          // giọt nước bắn lên và rơi xuống
      p = ((t * 0.9 + k * 0.143) % 1); a = (k - 3) * 0.45;
      ctx.beginPath(); ctx.arc(x + a * 22 * p, y - 24 - Math.sin(p * Math.PI) * 26 + p * p * 20, 2.2, 0, TAU); ctx.fill();
    }
    // ánh sáng bay lên
    for (k = 0; k < 8; k++) {
      p = ((t * 0.22 + k * 0.125) % 1); a = k * 2.4;
      ctx.fillStyle = 'rgba(200,250,255,' + (0.8 * (1 - p)) + ')';
      ctx.beginPath(); ctx.arc(x + Math.cos(a) * 44 * (0.4 + 0.6 * ((k * 37) % 10) / 10), y - 10 - p * 80, 2.4 * (1 - p * 0.5), 0, TAU); ctx.fill();
    }
    return true;
  };
})(window.Game);
