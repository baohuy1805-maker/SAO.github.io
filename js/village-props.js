/*
  VẬT TRANG TRÍ CỦA LÀNG (kiểu châu Âu)
    lamp       đèn đường sắt uốn, lồng kính sáng ấm nhấp nháy
    well       giếng đá có mái gỗ và gàu
    hay        đống rơm tròn    barrel   thùng gỗ và hòm
    oak        cây sồi to      apple    cây táo có quả     poplar   cây dương cao thon
    sheep      cừu gặm cỏ      cow      bò sữa đốm đen trắng     chicken   gà mổ thóc
    scarecrow  bù nhìn giữa ruộng, có quạ đậu
    pillar     tháp đá của cổng thành, cờ bay      beam   xà ngang cổng, treo huy hiệu (không có chữ)
    signpost   cột chỉ đường mũi tên gỗ (không có chữ)
  Mỗi hàm đăng ký vào Game.VILLAGE_DRAW (xem village.js).
*/
(function (G) {
  'use strict';
  var gx = G.gfx, ctx = gx.ctx, circ = gx.circ, shadow = gx.shadow;
  var TAU = 6.2832, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  var D = G.VILLAGE_DRAW;

  function rect(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }
  function poly(c, pts) {
    var i; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
    for (i = 2; i < pts.length; i += 2) { ctx.lineTo(pts[i], pts[i + 1]); }
    ctx.closePath(); ctx.fill();
  }

  // vầng sáng ấm vẽ sẵn một lần rồi dán lại
  var WARM = document.createElement('canvas'); WARM.width = WARM.height = 64;
  (function () {
    var g = WARM.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,190,90,1)'); gr.addColorStop(1, 'rgba(255,190,90,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  })();

  D.lamp = function (o, now) {
    var fl = 0.85 + 0.15 * sin(now / 170 + o.ph * 3), x = o.x, y = o.y;
    shadow(x, y + 2, 9, 3);
    rect(x - 4, y - 4, 8, 6, '#3a3a40'); rect(x - 2, y - 48, 4, 46, '#2f3036');   // chân và thân cột sắt
    ctx.strokeStyle = '#2f3036'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(x, y - 46); ctx.quadraticCurveTo(x + 4, y - 56, x + 14, y - 52); ctx.stroke();
    ctx.globalAlpha = 0.5 * fl; ctx.drawImage(WARM, x + 14 - 30, y - 40 - 30, 60, 60); ctx.globalAlpha = 1;
    rect(x + 9, y - 52, 10, 3, '#2f3036');
    ctx.fillStyle = 'rgba(255,214,120,' + (0.8 * fl) + ')'; ctx.fillRect(x + 10.5, y - 49, 7, 11);
    ctx.strokeStyle = '#2f3036'; ctx.lineWidth = 1.2; ctx.strokeRect(x + 10.5, y - 49, 7, 11);
    poly('#2f3036', [x + 8, y - 49, x + 14, y - 56, x + 20, y - 49]);
  };

  D.well = function (o, now) {
    ctx.save(); ctx.translate(o.x, o.y);
    shadow(0, 6, 30, 10);
    ctx.fillStyle = '#8a867c'; ctx.beginPath(); ctx.ellipse(0, 0, 22, 12, 0, 0, TAU); ctx.fill();
    rect(-22, -9, 44, 9, '#a8a498');
    ctx.strokeStyle = 'rgba(40,36,30,0.5)'; ctx.lineWidth = 1; for (var i = -16; i <= 16; i += 8) { ctx.beginPath(); ctx.moveTo(i, -9); ctx.lineTo(i, 0); ctx.stroke(); }
    ctx.fillStyle = '#8a867c'; ctx.beginPath(); ctx.ellipse(0, -9, 22, 11, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1f3d52'; ctx.beginPath(); ctx.ellipse(0, -9, 15, 7, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(-4 + sin(now / 400) * 2, -10, 4, 1.6, 0, 0, TAU); ctx.fill();
    rect(-19, -50, 4, 44, '#6b4a2b'); rect(15, -50, 4, 44, '#6b4a2b'); rect(-19, -52, 38, 4, '#5a3d25');
    poly('#b5523a', [-26, -50, 0, -70, 26, -50]); poly('#7e3523', [-26, -50, 0, -70, -3, -50]);   // mái ngói hai dốc
    ctx.strokeStyle = '#3a281c'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(0, -26 + sin(now / 900) * 1.5); ctx.stroke();
    rect(-5, -26 + sin(now / 900) * 1.5, 10, 8, '#8a5a30'); rect(-5, -26 + sin(now / 900) * 1.5, 10, 2, '#3a3a40');
    ctx.restore();
  };

  D.hay = function (o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    shadow(2, 4, 28, 9);
    ctx.fillStyle = '#d6b95a'; ctx.beginPath(); ctx.ellipse(0, -14, 20, 16, 0, 0, TAU); ctx.fill();    // bó rơm tròn nằm ngang
    ctx.fillStyle = '#e8d488'; ctx.beginPath(); ctx.ellipse(-8, -16, 8, 11, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#b8973f'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(-8, -16, 5, 7, 0, 0, TAU); ctx.ellipse(-8, -16, 2, 3, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#7a5a38'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(2, -29); ctx.lineTo(2, 1); ctx.moveTo(12, -27); ctx.lineTo(12, -2); ctx.stroke();
    ctx.restore();
  };

  D.barrel = function (o) {
    var big = o.v % 2 === 0;
    ctx.save(); ctx.translate(o.x, o.y);
    shadow(0, 2, 10, 4);
    if (big) {
      ctx.fillStyle = '#8a5a30'; ctx.beginPath(); ctx.ellipse(0, -9, 9, 11, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#3a3a40'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-8.5, -14); ctx.lineTo(8.5, -14); ctx.moveTo(-8.5, -5); ctx.lineTo(8.5, -5); ctx.stroke();
      ctx.fillStyle = '#a06c3c'; ctx.beginPath(); ctx.ellipse(0, -19, 7, 3, 0, 0, TAU); ctx.fill();
    } else {
      rect(-9, -16, 18, 17, '#a07c50'); ctx.strokeStyle = '#5a3d25'; ctx.lineWidth = 1.4; ctx.strokeRect(-9, -16, 18, 17);
      ctx.beginPath(); ctx.moveTo(-9, -16); ctx.lineTo(9, 1); ctx.moveTo(9, -16); ctx.lineTo(-9, 1); ctx.stroke();
    }
    ctx.restore();
  };

  // cây sồi to: tán lá nhiều tầng xanh đậm, thân to có rễ nổi
  D.oak = function (o, now) {
    var sw = sin(now / 1300 + o.ph) * 1.6, i;
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    shadow(2, 3, 30, 9);
    rect(-7, -26, 14, 28, '#6b4a2b'); rect(-7, -26, 4, 28, '#573a20');
    ctx.fillStyle = '#6b4a2b'; ctx.beginPath(); ctx.ellipse(-8, 2, 6, 2.6, 0, 0, TAU); ctx.ellipse(8, 2, 6, 2.6, 0, 0, TAU); ctx.fill();
    [['#2f6a3a', -22, -40, 22], ['#2f6a3a', 22, -40, 22], ['#3a7a44', 0, -52, 26], ['#3f8a4a', -12, -34, 20], ['#3f8a4a', 14, -32, 20], ['#4a9a52', 0, -68, 18]].forEach(function (b, k) {
      ctx.fillStyle = b[0]; circ(b[1] + sw * (k > 2 ? 1 : 0.5), b[2], b[3]); ctx.fill();
    });
    ctx.fillStyle = 'rgba(180,230,140,0.25)'; circ(-8 + sw, -66, 11); ctx.fill(); circ(12 + sw, -52, 8); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.13)'; ctx.beginPath(); ctx.ellipse(0, -28, 34, 9, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.1)'; for (i = 0; i < 8; i++) { circ(sw + (((i * 37) % 60) - 30), -34 - ((i * 53) % 38), 2.2); ctx.fill(); }
    ctx.restore();
  };

  D.apple = function (o, now) {
    var sw = sin(now / 1300 + o.ph) * 1.4, i;
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    shadow(2, 3, 22, 7);
    rect(-5, -22, 10, 24, '#6b4a2b');
    ctx.fillStyle = '#4a9a45'; circ(sw - 14, -32, 16); ctx.fill(); circ(sw + 14, -32, 16); ctx.fill(); circ(sw, -42, 19); ctx.fill();
    ctx.fillStyle = '#5cb050'; circ(sw - 6, -46, 10); ctx.fill();
    ctx.fillStyle = '#d8382c';
    for (i = 0; i < 7; i++) { circ(sw + ((i * 41) % 44) - 22, -26 - ((i * 29) % 26), 2.8); ctx.fill(); }
    ctx.restore();
  };

  D.poplar = function (o, now) {
    var sw = sin(now / 1100 + o.ph) * 2;
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    shadow(0, 3, 14, 5);
    rect(-3, -14, 6, 16, '#6b4a2b');
    ctx.fillStyle = '#3a7a44'; ctx.beginPath(); ctx.moveTo(-14, -10); ctx.quadraticCurveTo(-16 + sw, -60, sw, -104); ctx.quadraticCurveTo(16 + sw, -60, 14, -10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4a9a52'; ctx.beginPath(); ctx.moveTo(-3, -12); ctx.quadraticCurveTo(-8 + sw * 0.8, -60, sw, -100); ctx.quadraticCurveTo(2 + sw, -60, 3, -12); ctx.closePath(); ctx.fill();
    ctx.restore();
  };

  D.sheep = function (o, now) {
    var graze = Math.max(0, sin(now / 1900 + o.ph)), x = o.x + sin(now / 7000 + o.ph) * 6, face = o.v % 2 ? 1 : -1;
    ctx.save(); ctx.translate(x, o.y); ctx.scale(face, 1);
    shadow(0, 3, 17, 5);
    rect(-9, -8, 3, 9, '#3a3a3e'); rect(-2, -8, 3, 9, '#3a3a3e'); rect(6, -8, 3, 9, '#3a3a3e');
    ctx.fillStyle = '#f2efe6';
    [[-9, -15, 8], [0, -17, 9], [9, -15, 8], [-3, -11, 8], [6, -10, 7]].forEach(function (c) { circ(c[0], c[1], c[2]); ctx.fill(); });
    ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.beginPath(); ctx.ellipse(0, -8, 14, 4, 0, 0, TAU); ctx.fill();
    var hy = -15 + graze * 8;
    ctx.fillStyle = '#3a3a3e'; ctx.beginPath(); ctx.ellipse(15, hy, 6, 5, 0.2, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f2efe6'; ctx.beginPath(); ctx.ellipse(11, hy - 5, 3, 2, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff'; circ(16, hy - 1.5, 1); ctx.fill();
    ctx.restore();
  };

  D.cow = function (o, now) {
    var graze = Math.max(0, sin(now / 1700 + o.ph)), tail = sin(now / 450 + o.ph) * 4, face = o.v % 2 ? 1 : -1, x = o.x + sin(now / 6500 + o.ph) * 5;
    ctx.save(); ctx.translate(x, o.y); ctx.scale(face, 1);
    shadow(0, 3, 34, 9);
    ctx.fillStyle = '#e8e4da'; ctx.fillRect(-20, -14, 6, 15); ctx.fillRect(-9, -14, 6, 15); ctx.fillRect(8, -14, 6, 15); ctx.fillRect(18, -14, 6, 15);
    ctx.fillStyle = '#3a3a3e'; ctx.fillRect(-20, -2, 6, 3); ctx.fillRect(-9, -2, 6, 3); ctx.fillRect(8, -2, 6, 3); ctx.fillRect(18, -2, 6, 3);
    ctx.fillStyle = '#f4f1ea'; ctx.beginPath(); ctx.ellipse(0, -25, 28, 14, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2f2f33'; ctx.beginPath(); ctx.ellipse(-10, -28, 8, 6, 0.3, 0, TAU); ctx.ellipse(8, -20, 7, 5, -0.2, 0, TAU); ctx.ellipse(14, -31, 5, 4, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#d8d3c6'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-27, -30); ctx.quadraticCurveTo(-33 - tail, -20, -31 - tail * 1.2, -8); ctx.stroke();
    ctx.fillStyle = '#e89aa0'; ctx.beginPath(); ctx.ellipse(-6, -11, 4, 3, 0, 0, TAU); ctx.fill();                  // bầu vú
    var hx = 30, hy = -28 + graze * 12;
    ctx.fillStyle = '#f4f1ea'; ctx.beginPath(); ctx.moveTo(22, -36); ctx.lineTo(hx, hy - 8); ctx.lineTo(hx, hy + 7); ctx.lineTo(21, -20); ctx.fill();
    ctx.beginPath(); ctx.ellipse(hx + 5, hy, 10, 8, 0.15, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2f2f33'; ctx.beginPath(); ctx.ellipse(hx + 2, hy - 5, 5, 3, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e89aa0'; ctx.beginPath(); ctx.ellipse(hx + 12, hy + 3, 4.5, 4, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#ddd7c6'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(hx - 1, hy - 8); ctx.lineTo(hx - 4, hy - 13); ctx.stroke();
    ctx.fillStyle = '#111'; ctx.fillRect(hx + 5, hy - 3, 2, 2);
    ctx.restore();
  };

  var HEN = [['#f3efe6', '#d9453b'], ['#b4672f', '#d9453b'], ['#2f2f33', '#c9382f'], ['#e0b25a', '#d9453b'], ['#f3efe6', '#d9453b'], ['#a0522d', '#d9453b']];
  D.chicken = function (o, now) {
    var T = 1400 + o.v * 230, T2 = 1900 + o.v * 170;
    var x = o.x + sin(now / T + o.ph) * 22, y = o.y + cos(now / T2 + o.ph) * 11;
    var face = cos(now / T + o.ph) >= 0 ? 1 : -1, peck = Math.max(0, sin(now / 260 + o.ph * 2)), hen = HEN[o.v % HEN.length];
    shadow(x, y + 1, 8, 3);
    ctx.strokeStyle = '#d8962a'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x - 2, y - 5); ctx.lineTo(x - 2, y); ctx.moveTo(x + 2, y - 5); ctx.lineTo(x + 2, y); ctx.stroke();
    ctx.fillStyle = hen[0]; ctx.beginPath(); ctx.ellipse(x, y - 9, 7.5, 5.5, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - face * 6, y - 11); ctx.lineTo(x - face * 11, y - 17); ctx.lineTo(x - face * 4, y - 8); ctx.fill();
    var hx = x + face * (6 + peck * 3), hy = y - 15 + peck * 6;
    ctx.fillStyle = hen[0]; circ(hx, hy, 3.6); ctx.fill();
    ctx.fillStyle = hen[1]; ctx.fillRect(hx - 1, hy - 5.5, 3, 3);
    ctx.fillStyle = '#f2a23a'; ctx.beginPath(); ctx.moveTo(hx + face * 3, hy - 1); ctx.lineTo(hx + face * 7, hy + 0.5); ctx.lineTo(hx + face * 3, hy + 1.5); ctx.fill();
    ctx.fillStyle = '#111'; ctx.fillRect(hx + face * 1.5 - 0.5, hy - 1.5, 1.4, 1.4);
  };

  // bù nhìn giữa ruộng, tay áo và rơm đung đưa, có con quạ đậu trên vai
  D.scarecrow = function (o, now) {
    var sw = sin(now / 800 + o.ph) * 2, wing = sin(now / 130) * (sin(now / 3000 + o.ph) > 0.92 ? 3 : 0);
    ctx.save(); ctx.translate(o.x, o.y + 10);
    shadow(0, 2, 10, 3);
    rect(-1.5, -44, 3, 46, '#6b4a2b');
    rect(-22, -34, 44, 3, '#6b4a2b');
    poly('#4a6aa0', [-8, -36, 8, -36, 10, -14, -10, -14]);
    ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-6, -36); ctx.lineTo(-7, -14); ctx.moveTo(0, -36); ctx.lineTo(0, -14); ctx.moveTo(6, -36); ctx.lineTo(7, -14); ctx.stroke();
    ctx.strokeStyle = '#d9b95a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-22, -33); ctx.lineTo(-27 + sw, -26); ctx.moveTo(-20, -33); ctx.lineTo(-23 + sw, -24); ctx.moveTo(22, -33); ctx.lineTo(27 + sw, -26); ctx.moveTo(20, -33); ctx.lineTo(23 + sw, -24); ctx.moveTo(-6, -14); ctx.lineTo(-8 + sw, -8); ctx.moveTo(6, -14); ctx.lineTo(8 + sw, -8); ctx.stroke();
    ctx.fillStyle = '#e0c38a'; circ(0, -46, 7); ctx.fill();
    ctx.fillStyle = '#7a5a2a'; ctx.beginPath(); ctx.ellipse(0, -51, 13, 3.2, 0, 0, TAU); ctx.fill(); poly('#8a6a34', [-7, -51, -5, -62, 5, -62, 7, -51]);
    ctx.fillStyle = '#222'; circ(-2.5, -46, 1); ctx.fill(); circ(2.5, -46, 1); ctx.fill();
    ctx.fillStyle = '#1a1a20'; ctx.beginPath(); ctx.ellipse(16, -39, 6, 3.6, 0, 0, TAU); ctx.fill();               // con quạ
    ctx.beginPath(); ctx.moveTo(10, -42); ctx.lineTo(7, -45 - wing); ctx.lineTo(13, -40); ctx.fill();
    circ(20, -43, 2.6); ctx.fill();
    ctx.fillStyle = '#e0a030'; ctx.beginPath(); ctx.moveTo(22, -43); ctx.lineTo(26, -42); ctx.lineTo(22, -41); ctx.fill();
    ctx.restore();
  };

  // tháp đá của cổng thành, có lỗ châu mai và cờ bay
  D.pillar = function (o, now) {
    var x = o.x, y = o.y, i, fl = sin(now / 260 + o.ph) * 3, col = o.v ? '#2f5fa8' : '#b03030';
    shadow(x, y + 3, 20, 6);
    rect(x - 13, y - 66, 26, 68, '#a9a59a'); rect(x - 13, y - 66, 8, 68, '#8f8b80');
    ctx.strokeStyle = 'rgba(50,46,40,0.5)'; ctx.lineWidth = 1;
    for (i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(x - 13, y - 60 + i * 8); ctx.lineTo(x + 13, y - 60 + i * 8); ctx.stroke(); }
    rect(x - 16, y - 74, 32, 8, '#bdb9ad');
    for (i = 0; i < 3; i++) { rect(x - 16 + i * 12, y - 82, 8, 9, '#bdb9ad'); }       // lỗ châu mai
    rect(x - 2.5, y - 56, 5, 11, '#2a2420');                                         // khe bắn cung
    ctx.fillStyle = '#4a3220'; ctx.fillRect(x - 1, y - 112, 2, 32);                  // cột cờ
    poly(col, [x + 1, y - 110, x + 21 + fl, y - 105 + fl * 0.4, x + 1, y - 98]);
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; circ(x + 8, y - 104, 1.8); ctx.fill();
  };
  // xà ngang cổng: dầm đá treo tấm huy hiệu hình khiên, không có chữ
  D.beam = function (o) {
    var x = o.x, y = o.y;
    rect(x - 48, y - 84, 96, 12, '#a9a59a'); rect(x - 48, y - 84, 96, 3, '#c6c2b6'); rect(x - 48, y - 74, 96, 2, '#7d7970');
    ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x - 20, y - 72); ctx.lineTo(x - 20, y - 66); ctx.moveTo(x + 20, y - 72); ctx.lineTo(x + 20, y - 66); ctx.stroke();
    ctx.fillStyle = '#2f5fa8'; ctx.beginPath(); ctx.moveTo(x - 20, y - 66); ctx.lineTo(x + 20, y - 66); ctx.lineTo(x + 20, y - 46); ctx.quadraticCurveTo(x + 20, y - 36, x, y - 30); ctx.quadraticCurveTo(x - 20, y - 36, x - 20, y - 46); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#e0c25a'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = '#e0c25a'; ctx.beginPath(); ctx.moveTo(x, y - 62); ctx.lineTo(x + 5, y - 52); ctx.lineTo(x + 12, y - 52); ctx.lineTo(x + 6, y - 46); ctx.lineTo(x + 9, y - 37); ctx.lineTo(x, y - 43); ctx.lineTo(x - 9, y - 37); ctx.lineTo(x - 6, y - 46); ctx.lineTo(x - 12, y - 52); ctx.lineTo(x - 5, y - 52); ctx.closePath(); ctx.fill();
  };

  // cột chỉ đường: mũi tên gỗ chỉ ra ngoài làng (o.dir: 0 Bắc, 1 Đông, 2 Nam, 3 Tây)
  D.signpost = function (o) {
    var x = o.x, y = o.y, dx = [0, 1, 0, -1][o.dir], dy = [-1, 0, 1, 0][o.dir];
    shadow(x, y + 2, 10, 3);
    rect(x - 3, y - 46, 6, 48, '#5a3d25');
    ctx.save(); ctx.translate(x, y - 36);
    ctx.fillStyle = '#c9a15a'; ctx.strokeStyle = '#5a3d25'; ctx.lineWidth = 1.8;
    if (dx) {                                                  // mũi tên ngang
      ctx.beginPath(); ctx.moveTo(-18 * dx, -6); ctx.lineTo(10 * dx, -6); ctx.lineTo(10 * dx, -11); ctx.lineTo(26 * dx, 0); ctx.lineTo(10 * dx, 11); ctx.lineTo(10 * dx, 6); ctx.lineTo(-18 * dx, 6); ctx.closePath();
    } else {                                                   // mũi tên đứng (chỉ lên hoặc xuống màn hình)
      ctx.beginPath(); ctx.moveTo(-6, -8 * dy); ctx.lineTo(-6, 4 * dy); ctx.lineTo(-12, 4 * dy); ctx.lineTo(0, 16 * dy); ctx.lineTo(12, 4 * dy); ctx.lineTo(6, 4 * dy); ctx.lineTo(6, -8 * dy); ctx.closePath();
    }
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5a3d25'; circ(0, 0, 1.6); ctx.fill();
    ctx.restore();
  };

  // NPC Cửa Hàng: thương nhân đội mũ, tạp dề, đứng sau quầy có mái che sọc; nhãn "Cửa Hàng" và biểu tượng đồng xu nhún nhảy phía trên
  D.shopnpc = function (o, now) {
    var x = o.x, y = o.y, bob = sin(now / 420) * 1.5, near = G.P && G.dist(G.P.x, G.P.y, x, y) < G.CFG.SHOP.NPC_RANGE;
    shadow(x, y + 3, 26, 6);
    rect(x - 22, y - 10, 44, 14, '#7a5230'); rect(x - 22, y - 10, 44, 3, '#a3733f');            // quầy gỗ
    rect(x - 20, y - 8, 4, 12, '#5a3d25'); rect(x + 16, y - 8, 4, 12, '#5a3d25');
    // thân và đầu thương nhân
    rect(x - 8, y - 34 + bob, 16, 24, '#3f6e8c'); rect(x - 6, y - 26 + bob, 12, 16, '#f0e6d0');   // áo và tạp dề
    circ(x, y - 40 + bob, 8); ctx.fillStyle = '#f2c9a0'; ctx.fill();
    rect(x - 10, y - 47 + bob, 20, 4, '#5b3a22'); rect(x - 6, y - 55 + bob, 12, 9, '#7a4a2a');      // mũ
    rect(x - 4, y - 41 + bob, 2, 2, '#2a1a10'); rect(x + 2, y - 41 + bob, 2, 2, '#2a1a10');
    // mái che sọc đỏ trắng
    var i; for (i = 0; i < 6; i++) { rect(x - 30 + i * 10, y - 70, 10, 10, i % 2 ? '#f4efe4' : '#c4453c'); }
    rect(x - 30, y - 60, 60, 2, '#8c2f28'); rect(x - 28, y - 70, 3, 60, '#5a3d25'); rect(x + 25, y - 70, 3, 60, '#5a3d25');
    rect(x - 22, y - 12, 10, 5, '#e8b04a'); rect(x - 8, y - 12, 8, 5, '#d9533f'); rect(x + 4, y - 12, 12, 5, '#6fbf5c');   // hàng hóa
    // biểu tượng đồng xu nhún nhảy và nhãn
    var cy = y - 92 + sin(now / 260) * 4;
    circ(x, cy, 9); ctx.fillStyle = '#ffd76a'; ctx.fill(); ctx.strokeStyle = '#7a5a10'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#7a5a10'; ctx.font = '700 11px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', x, cy + 0.5);
    ctx.font = '700 12px "Chakra Petch", system-ui, sans-serif';
    var lab = 'Cửa Hàng', tw = ctx.measureText(lab).width + 14;
    ctx.fillStyle = near ? 'rgba(255,215,106,0.95)' : 'rgba(16,22,34,0.78)';
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - tw / 2, y - 120, tw, 18, 9) : ctx.rect(x - tw / 2, y - 120, tw, 18); ctx.fill();
    ctx.fillStyle = near ? '#2a1d05' : '#ffe9a8'; ctx.fillText(lab, x, y - 110.5);
  };

  // ---------- điểm nhấn trên đường hành trình (Bước 9) ----------
  // cổng khu: biển tên khu treo giữa 2 tháp đá (tháp là vật riêng, có va chạm). o.label là chữ, o.col là màu biển, o.ang là hướng đường
  D.zgate = function (o, now) {
    var x = o.x, y = o.y, nx = -sin(o.ang) * 84, ny = cos(o.ang) * 84, fl = sin(now / 300) * 2;
    ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 5;                                      // xà gỗ nối hai đỉnh tháp
    ctx.beginPath(); ctx.moveTo(x - nx, y - ny - 70); ctx.quadraticCurveTo(x, y - 60 + 6, x + nx, y + ny - 70); ctx.stroke();
    ctx.font = '700 13px "Chakra Petch", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var tw = ctx.measureText(o.label).width + 22, px = x, py = y - 104 + fl;
    ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(px - tw / 2 + 8, py + 11); ctx.lineTo(px - 14, y - 66); ctx.moveTo(px + tw / 2 - 8, py + 11); ctx.lineTo(px + 14, y - 66); ctx.stroke();
    ctx.fillStyle = 'rgba(20,16,28,0.92)'; ctx.fillRect(px - tw / 2, py - 12, tw, 24);
    ctx.strokeStyle = o.col; ctx.lineWidth = 2; ctx.strokeRect(px - tw / 2 + 1, py - 11, tw - 2, 22);
    ctx.fillStyle = o.col; ctx.fillText(o.label, px, py + 0.5);
  };

  // lều lữ khách (o.v chọn màu)
  D.tent = function (o) {
    var x = o.x, y = o.y, cols = ['#b5533f', '#3f6e8c', '#8a7a3a'], col = cols[Math.floor(o.v * 3) % 3];
    shadow(x, y + 3, 34, 9);
    poly('#d8caa0', [x - 34, y, x, y - 46, x + 34, y]);
    poly(col, [x - 34, y, x, y - 46, x - 6, y]);
    poly('#2a2018', [x - 6, y, x, y - 20, x + 6, y]);
    ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - 46); ctx.lineTo(x, y - 56); ctx.stroke();
    poly(col, [x, y - 56, x + 12, y - 52, x, y - 48]);
  };

  // lửa trại: vòng đá, hai khúc củi, ngọn lửa nhấp nháy và vầng sáng ấm
  D.campfire = function (o, now) {
    var x = o.x, y = o.y, fl = 0.8 + 0.2 * sin(now / 120 + o.ph * 5), i;
    shadow(x, y + 3, 16, 5);
    ctx.globalAlpha = 0.45 * fl; ctx.drawImage(WARM, x - 44, y - 50, 88, 88); ctx.globalAlpha = 1;
    ctx.fillStyle = '#7b786f'; for (i = 0; i < 8; i++) { circ(x + cos(i * 0.785) * 13, y + sin(i * 0.785) * 6, 3.2); ctx.fill(); }
    ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 9, y + 1); ctx.lineTo(x + 9, y - 3); ctx.moveTo(x - 8, y - 3); ctx.lineTo(x + 8, y + 2); ctx.stroke();
    poly('rgba(255,140,40,' + (0.9 * fl) + ')', [x - 7, y - 2, x, y - 24 * fl, x + 7, y - 2]);
    poly('rgba(255,225,120,' + (0.95 * fl) + ')', [x - 3.5, y - 2, x, y - 13 * fl, x + 3.5, y - 2]);
  };

  // đuốc đá dẫn đường tới hang Boss: lửa tím đỏ
  var FIRE = [['rgba(255,150,50,', 'rgba(255,225,130,'], ['rgba(90,170,255,', 'rgba(200,235,255,'], ['rgba(235,70,90,', 'rgba(255,180,170,']];
  D.brazier = function (o, now) {
    var x = o.x, y = o.y, fl = 0.8 + 0.2 * sin(now / 140 + o.ph * 4), fc = FIRE[o.fc === undefined ? 2 : o.fc];
    shadow(x, y + 2, 10, 3);
    rect(x - 5, y - 28, 10, 28, '#4a4750'); rect(x - 9, y - 34, 18, 8, '#5a5760'); rect(x - 7, y - 36, 14, 3, '#2a2830');
    ctx.globalAlpha = 0.5 * fl; ctx.drawImage(WARM, x - 36, y - 76, 72, 72); ctx.globalAlpha = 1;
    poly(fc[0] + (0.95 * fl) + ')', [x - 7, y - 36, x, y - 58 * fl, x + 7, y - 36]);
    poly(fc[1] + (0.9 * fl) + ')', [x - 3, y - 36, x, y - 47 * fl, x + 3, y - 36]);
  };

  // ---------- vật dựng cho điểm nhấn từng khu (Bước 10) ----------
  // đoạn hàng rào gỗ dài o.len theo hướng o.ang: cọc và hai thanh ngang
  D.fence = function (o) {
    var h = o.len / 2, n = Math.max(2, Math.round(o.len / 44)), i, px;
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.ang);
    ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-h, -9); ctx.lineTo(h, -9); ctx.moveTo(-h, -19); ctx.lineTo(h, -19); ctx.stroke();
    for (i = 0; i <= n; i++) { px = -h + o.len * i / n; rect(px - 2.5, -24, 5, 26, '#5a3d25'); rect(px - 2.5, -24, 5, 3, '#7b5833'); }
    ctx.restore();
  };

  // bia mộ (o.v chọn hình: vòm, thập tự, phiến nghiêng)
  D.tomb = function (o) {
    var x = o.x, y = o.y, t = Math.floor(o.v * 3) % 3;
    shadow(x, y + 2, 12, 4);
    if (t === 0) { rect(x - 8, y - 22, 16, 24, '#8d8b88'); ctx.fillStyle = '#8d8b88'; ctx.beginPath(); ctx.arc(x, y - 22, 8, Math.PI, 0); ctx.fill(); rect(x - 8, y - 22, 4, 24, '#767472'); }
    else if (t === 1) { rect(x - 3, y - 30, 6, 32, '#8d8b88'); rect(x - 11, y - 22, 22, 6, '#8d8b88'); rect(x - 3, y - 30, 2, 32, '#767472'); }
    else { ctx.save(); ctx.translate(x, y); ctx.rotate(0.2); rect(-9, -20, 18, 22, '#8d8b88'); rect(-9, -20, 5, 22, '#767472'); ctx.restore(); }
    ctx.fillStyle = 'rgba(70,100,60,0.55)'; ctx.fillRect(x - 10, y - 2, 20, 3);
  };

  // cột xương: cọc gỗ đen treo sọ và vải đỏ, mắt sáng nhấp nháy
  D.totem = function (o, now) {
    var x = o.x, y = o.y, fl = 0.6 + 0.4 * sin(now / 300 + o.ph * 3);
    shadow(x, y + 2, 12, 4);
    rect(x - 4, y - 62, 8, 64, '#1d1418'); rect(x - 11, y - 50, 22, 5, '#1d1418');
    poly('#7a1f2b', [x + 4, y - 56, x + 20 + sin(now / 400 + o.ph) * 3, y - 44, x + 4, y - 34]);
    ctx.fillStyle = '#d9d2c0'; circ(x, y - 68, 9); ctx.fill(); rect(x - 5, y - 62, 10, 5, '#d9d2c0');
    ctx.fillStyle = '#120a0c'; circ(x - 3.5, y - 69, 2.2); ctx.fill(); circ(x + 3.5, y - 69, 2.2); ctx.fill();
    ctx.fillStyle = 'rgba(255,70,70,' + fl + ')'; circ(x - 3.5, y - 69, 1.1); ctx.fill(); circ(x + 3.5, y - 69, 1.1); ctx.fill();
  };

  // cột mốc ranh giới khu: chồng đá nhỏ cắm cờ màu của khu (o.col)
  D.marker = function (o, now) {
    var x = o.x, y = o.y, fl = sin(now / 350 + o.ph) * 2;
    shadow(x, y + 2, 10, 3);
    rect(x - 7, y - 8, 14, 9, '#8b8984'); rect(x - 5, y - 15, 10, 8, '#a19f99'); rect(x - 3, y - 21, 6, 6, '#8b8984');
    ctx.fillStyle = '#4a3220'; ctx.fillRect(x - 0.8, y - 46, 1.6, 26);
    poly(o.col, [x + 1, y - 45, x + 17 + fl, y - 40, x + 1, y - 34]);
  };

  // đống củi xếp chồng
  D.woodpile = function (o) {
    var x = o.x, y = o.y, i, j;
    shadow(x, y + 3, 24, 6);
    for (j = 0; j < 3; j++) { for (i = 0; i < 4 - j; i++) { ctx.fillStyle = (i + j) % 2 ? '#8a6238' : '#7a5530'; circ(x - 18 + j * 9 + i * 12, y - 4 - j * 9, 6); ctx.fill(); ctx.fillStyle = '#d6b27a'; circ(x - 18 + j * 9 + i * 12, y - 4 - j * 9, 2.4); ctx.fill(); } }
  };

  // mỏm quặng: đá sẫm có mạch sáng (o.col) lấp lánh
  D.ore = function (o, now) {
    var x = o.x, y = o.y, s = o.s || 1, tw = 0.5 + 0.5 * sin(now / 260 + o.ph * 2);
    shadow(x, y + 3, 22 * s, 6 * s);
    poly('#4a4a52', [x - 22 * s, y, x - 14 * s, y - 24 * s, x + 4 * s, y - 32 * s, x + 20 * s, y - 18 * s, x + 24 * s, y]);
    poly('#5d5d66', [x - 14 * s, y - 24 * s, x + 4 * s, y - 32 * s, x + 6 * s, y - 14 * s, x - 8 * s, y - 10 * s]);
    ctx.fillStyle = o.col; ctx.globalAlpha = 0.6 + 0.4 * tw;
    poly(o.col, [x - 4 * s, y - 24 * s, x + 2 * s, y - 28 * s, x + 4 * s, y - 20 * s]); poly(o.col, [x + 8 * s, y - 12 * s, x + 14 * s, y - 14 * s, x + 12 * s, y - 6 * s]);
    ctx.globalAlpha = 1;
  };
})(window.Game);
