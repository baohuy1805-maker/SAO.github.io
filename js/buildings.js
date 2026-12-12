/*
  CÔNG TRÌNH CỦA LÀNG (kiểu châu Âu thời trung cổ)
    house     nhà dân, 3 kiểu: 0 khung gỗ mái ngói đỏ, 1 nhà đá mái ngói xám, 2 tường trắng cửa xanh mái cam
    tavern    quán rượu 2 tầng, biển treo hình ly bia, cửa sổ sáng đèn
    smith     lò rèn: lửa lò nhấp nháy, tia lửa, khói
    church    nhà thờ có tháp chuông, mũi tháp nhọn, cửa sổ kính màu
    barn      nhà kho gỗ đỏ có mái vòm, cửa chữ X
    windmill  cối xay gió, 4 cánh quay chậm
    stall     sạp chợ mái vải sọc
    cart      xe kéo chở rơm
  Gốc toạ độ (0, 0) là tâm vật cản; chân tường nằm ở y = +34, các hình vẽ hướng lên trên (y âm).
  Mỗi hàm đăng ký vào Game.VILLAGE_DRAW (xem village.js). Muốn đổi màu nhà thì sửa bảng LOOK bên dưới.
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
  // mái ngói hình thang: đáy từ xl đến xr ở độ cao yb, đỉnh từ xtl đến xtr ở độ cao yt; các hàng ngói cong
  function tileRoof(xl, xr, yb, xtl, xtr, yt, base, dark, light) {
    var rows = Math.max(3, Math.round((yb - yt) / 8)), i, j, t, y, xa, xb, n, sw;
    poly(base, [xl, yb, xtl, yt, xtr, yt, xr, yb]);
    ctx.strokeStyle = dark; ctx.lineWidth = 1.2;
    for (i = 1; i <= rows; i++) {
      t = i / rows; y = yt + (yb - yt) * t; xa = xtl + (xl - xtl) * t; xb = xtr + (xr - xtr) * t;
      n = Math.max(4, Math.round((xb - xa) / 9)); sw = (xb - xa) / n;
      ctx.beginPath();
      for (j = 0; j < n; j++) { ctx.moveTo(xa + j * sw + sw, y); ctx.arc(xa + j * sw + sw / 2, y, sw / 2, 0, PI); }
      ctx.stroke();
    }
    ctx.fillStyle = light; ctx.globalAlpha = 0.18;
    ctx.beginPath(); ctx.moveTo(xtl, yt); ctx.lineTo(xtr, yt); ctx.lineTo(xtr + (xr - xtr) * 0.35, yt + (yb - yt) * 0.35); ctx.lineTo(xtl + (xl - xtl) * 0.35, yt + (yb - yt) * 0.35); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = dark; ctx.lineWidth = 2.2;                    // viền mái
    ctx.beginPath(); ctx.moveTo(xl, yb); ctx.lineTo(xtl, yt); ctx.lineTo(xtr, yt); ctx.lineTo(xr, yb); ctx.stroke();
    rect(xtl - 1, yt - 3, xtr - xtl + 2, 4, dark);                  // đỉnh nóc
  }
  function windowAt(x, y, w, h, shutter, lit, now) {
    rect(x - 2, y - 2, w + 4, h + 4, '#4a331e');
    rect(x, y, w, h, lit ? '#ffd986' : '#b9d4e6');
    if (lit) { ctx.fillStyle = 'rgba(255,170,60,' + (0.15 + 0.05 * sin(now / 300 + x)) + ')'; circ(x + w / 2, y + h / 2, w * 1.1); ctx.fill(); }
    rect(x + w / 2 - 0.8, y, 1.6, h, '#4a331e'); rect(x, y + h / 2 - 0.8, w, 1.6, '#4a331e');
    if (shutter) { rect(x - 6, y - 1, 5, h + 2, shutter); rect(x + w + 1, y - 1, 5, h + 2, shutter); }
  }
  function flowerBox(x, y, w, c) {
    var i; rect(x, y, w, 5, '#6b4a2b');
    for (i = 0; i < w; i += 4) { ctx.fillStyle = c; circ(x + 2 + i, y - 1, 2.3); ctx.fill(); }
    ctx.fillStyle = '#4a9a3a'; ctx.fillRect(x, y - 1, w, 1.5);
  }
  function archDoor(x, y, w, h, col) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - w / 2, y + h); ctx.lineTo(x - w / 2, y); ctx.arc(x, y, w / 2, PI, 0); ctx.lineTo(x + w / 2, y + h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y - w / 2); ctx.lineTo(x, y + h); ctx.stroke();
    ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x - w / 2, y + 5); ctx.lineTo(x - 1, y + 5); ctx.moveTo(x + 1, y + 5); ctx.lineTo(x + w / 2, y + 5); ctx.stroke();
    ctx.fillStyle = '#e0b85a'; circ(x - 2.5, y + h * 0.55, 1.3); ctx.fill(); circ(x + 2.5, y + h * 0.55, 1.3); ctx.fill();
  }
  function smoke(x, y, now, ph, n) {
    var i, t;
    for (i = 0; i < (n || 4); i++) {
      t = (now / 3400 + i / (n || 4) + ph) % 1;
      ctx.fillStyle = 'rgba(232,232,236,' + (0.42 * (1 - t)) + ')';
      circ(x + sin(t * 6 + ph) * 6 + t * 14, y - t * 56, 4 + t * 9); ctx.fill();
    }
  }
  function chimney(x, y, w, h, now, ph) {
    rect(x, y, w, h, '#8c7f72'); rect(x - 2, y - 3, w + 4, 4, '#6e635a');
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x, y + h * 0.33); ctx.lineTo(x + w, y + h * 0.33); ctx.moveTo(x, y + h * 0.66); ctx.lineTo(x + w, y + h * 0.66); ctx.stroke();
    smoke(x + w / 2, y - 4, now, ph);
  }
  // tường trát vữa có khung gỗ lộ ra ngoài (kiểu Tudor)
  function timberWall(x, y, w, h, plaster, beam) {
    var i;
    rect(x, y, w, h, plaster);
    ctx.strokeStyle = beam; ctx.lineWidth = 3;
    ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
    for (i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + w * i / 4, y); ctx.lineTo(x + w * i / 4, y + h); ctx.stroke(); }
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + 2, y + h - 2); ctx.lineTo(x + w / 4, y + 2); ctx.moveTo(x + w - 2, y + h - 2); ctx.lineTo(x + w * 3 / 4, y + 2); ctx.stroke();
  }
  function stoneWall(x, y, w, h, base, mortar) {
    var i, j, off;
    rect(x, y, w, h, base);
    ctx.strokeStyle = mortar; ctx.lineWidth = 1;
    for (j = 0; j * 8 < h; j++) {
      ctx.beginPath(); ctx.moveTo(x, y + j * 8); ctx.lineTo(x + w, y + j * 8); ctx.stroke();
      off = j % 2 ? 7 : 0;
      for (i = off; i < w; i += 14) { ctx.beginPath(); ctx.moveTo(x + i, y + j * 8); ctx.lineTo(x + i, y + j * 8 + 8); ctx.stroke(); }
    }
  }
  function foundation(x, w) { rect(x, 28, w, 6, '#7d786f'); rect(x, 28, w, 1.5, '#a09b90'); }

  // ---------- nhà dân ----------
  // bảng màu 3 kiểu nhà: tường, khung/viền, mái (nền, vạch tối, vạch sáng), cửa chớp, hoa
  var LOOK = [
    { wall: '#eadfc2', beam: '#4f3420', roof: ['#b5523a', '#7e3523', '#e07a5c'], shut: '#3f6a4a', flower: '#e8453c' },
    { wall: '#9a948a', beam: '#4a4640', roof: ['#5f6f86', '#3d4a5e', '#9fb0c8'], shut: '#5a3d25', flower: '#f2d95c' },
    { wall: '#f3efe6', beam: '#c9bfae', roof: ['#d0763c', '#8f4a22', '#f0a468'], shut: '#3d6fa8', flower: '#f08bb4' }
  ];
  D.house = function (o, now) {
    var v = o.v % 3, L = LOOK[v], rf = L.roof;
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(6, 36, 58, 11, 0, 0, TAU); ctx.fill();
    if (v === 0) { timberWall(-42, -12, 84, 42, L.wall, L.beam); rect(-45, -14, 90, 4, L.beam); }
    else if (v === 1) { stoneWall(-42, -12, 84, 42, L.wall, 'rgba(40,36,30,0.55)'); }
    else { rect(-42, -12, 84, 42, L.wall); rect(-42, 22, 84, 8, '#d9d2c2'); rect(-42, -12, 84, 3, '#dcd3c0'); }
    foundation(-44, 88);
    // mái và cửa sổ mái
    tileRoof(-54, 54, -10, -26, 26, -64, rf[0], rf[1], rf[2]);
    rect(-13, -46, 26, 20, L.wall); ctx.strokeStyle = L.beam; ctx.lineWidth = 2; ctx.strokeRect(-13, -46, 26, 20);
    rect(-8, -42, 16, 12, '#b9d4e6'); rect(-0.8, -42, 1.6, 12, L.beam);
    poly(rf[1], [-17, -44, 0, -60, 17, -44]); poly(rf[0], [-14, -45, 0, -57, 14, -45]);
    // cửa chính vòm, 2 cửa sổ có chớp và hộp hoa
    archDoor(0, 8, 17, 26, '#5a3a22');
    rect(-11, 34, 22, 3, '#8a847a');
    windowAt(-34, 2, 14, 14, L.shut, v === 1, now); windowAt(20, 2, 14, 14, L.shut, v === 1, now);
    flowerBox(-35, 18, 16, L.flower); flowerBox(19, 18, 16, L.flower);
    if (v === 1) {                                         // dây thường xuân bám tường đá
      ctx.fillStyle = '#4f8a45';
      [[-40, -4, 7], [-38, 6, 6], [-41, 16, 7], [-36, 24, 5], [38, -2, 6], [40, 10, 7]].forEach(function (p) { circ(p[0], p[1], p[2]); ctx.fill(); });
    }
    // đèn lồng cạnh cửa
    ctx.fillStyle = '#2a2a2a'; ctx.fillRect(13, 4, 5, 1.5);
    ctx.fillStyle = 'rgba(255,190,90,' + (0.8 + 0.2 * sin(now / 220 + o.ph)) + ')'; ctx.fillRect(15, 6, 4, 6);
    chimney(24, -76, 11, 24, now, o.ph);
    ctx.restore();
  };

  // ---------- quán rượu ----------
  D.tavern = function (o, now) {
    var L = LOOK[0], rf = ['#6e4b32', '#45301f', '#a07850'], i;
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(8, 36, 74, 12, 0, 0, TAU); ctx.fill();
    timberWall(-56, -44, 112, 40, '#e6d8b4', L.beam);               // tầng trên
    timberWall(-60, -6, 120, 40, '#eadfc2', L.beam);                // tầng dưới
    rect(-62, -8, 124, 5, L.beam);
    foundation(-62, 124);
    tileRoof(-66, 66, -42, -36, 36, -88, rf[0], rf[1], rf[2]);
    windowAt(-44, -32, 14, 14, '#7a2a24', true, now); windowAt(-7, -32, 14, 14, '#7a2a24', true, now); windowAt(30, -32, 14, 14, '#7a2a24', true, now);
    windowAt(-50, 6, 15, 15, '#7a2a24', true, now); windowAt(36, 6, 15, 15, '#7a2a24', true, now);
    archDoor(-5, 10, 20, 24, '#4a301c');
    // mái hiên sọc đỏ trắng trên cửa
    for (i = 0; i < 6; i++) { poly(i % 2 ? '#f3efe6' : '#c0392b', [-20 + i * 6, -2, -14 + i * 6, -2, -15 + i * 6, 5, -20.5 + i * 6, 5]); }
    // biển treo hình ly bia (không có chữ)
    ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(58, -2); ctx.lineTo(80, -2); ctx.moveTo(58, 4); ctx.lineTo(74, -2); ctx.stroke();
    var sw = sin(now / 900 + o.ph) * 1.5;
    rect(70 + sw, 0, 20, 24, '#d9b25a'); ctx.strokeStyle = '#5a3d25'; ctx.lineWidth = 2; ctx.strokeRect(70 + sw, 0, 20, 24);
    rect(75 + sw, 7, 9, 12, '#f2f2ea'); rect(75 + sw, 7, 9, 4, '#f7c64a'); ctx.strokeStyle = '#f2f2ea'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(87 + sw, 12, 3, -1.4, 1.4); ctx.stroke();
    chimney(36, -100, 12, 28, now, o.ph);
    ctx.restore();
  };

  // ---------- lò rèn ----------
  D.smith = function (o, now) {
    var fl = 0.7 + 0.3 * sin(now / 90 + o.ph) * sin(now / 230), i, t;
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(6, 36, 62, 11, 0, 0, TAU); ctx.fill();
    stoneWall(-48, -14, 96, 48, '#8a8680', 'rgba(30,28,26,0.55)');
    foundation(-50, 100);
    tileRoof(-58, 58, -12, -30, 30, -56, '#4e5663', '#2e343e', '#8a96aa');
    // lò rèn mở phía trước, lửa nhấp nháy
    rect(-40, 0, 40, 34, '#1a1412');
    var g = ctx.createRadialGradient(-20, 22, 2, -20, 22, 28);
    g.addColorStop(0, 'rgba(255,200,90,' + (0.95 * fl) + ')'); g.addColorStop(0.5, 'rgba(255,110,40,' + (0.55 * fl) + ')'); g.addColorStop(1, 'rgba(255,80,20,0)');
    ctx.fillStyle = g; ctx.fillRect(-40, 0, 40, 34);
    ctx.fillStyle = '#3a3430'; ctx.fillRect(-40, -2, 40, 4); ctx.fillRect(-42, 0, 4, 34); ctx.fillRect(0, 0, 4, 34);
    archDoor(26, 8, 16, 26, '#4a301c');
    // đe và búa trước lò
    rect(-14, 30, 18, 4, '#2c2c30'); rect(-10, 26, 10, 5, '#3a3a40'); rect(-16, 24, 8, 3, '#3a3a40');
    // biển treo hình búa và đe
    ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(48, -2); ctx.lineTo(66, -2); ctx.stroke();
    rect(56, 0, 18, 20, '#c9a15a'); ctx.strokeStyle = '#5a3d25'; ctx.lineWidth = 2; ctx.strokeRect(56, 0, 18, 20);
    rect(64, 4, 2.6, 12, '#3a2a1a'); rect(59, 4, 12, 5, '#6a6a72');
    // ống khói lớn, tia lửa và khói
    chimney(-34, -66, 14, 44, now, o.ph);
    for (i = 0; i < 5; i++) {
      t = (now / 900 + i / 5 + o.ph) % 1;
      ctx.fillStyle = 'rgba(255,' + (140 + 80 * (1 - t)) + ',60,' + (0.9 * (1 - t)) + ')';
      circ(-27 + sin(t * 9 + i) * 8, -70 - t * 38, 1.6); ctx.fill();
    }
    ctx.restore();
  };

  // ---------- nhà thờ ----------
  D.church = function (o, now) {
    var i, bell = sin(now / 700 + o.ph) * 3;
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(6, 36, 64, 11, 0, 0, TAU); ctx.fill();
    // thân nhà thờ
    stoneWall(-50, -14, 100, 48, '#b9b4a8', 'rgba(60,56,48,0.45)');
    foundation(-52, 104);
    tileRoof(-58, 58, -12, -32, 32, -52, '#55627a', '#343e52', '#98a8c4');
    for (i = 0; i < 2; i++) {                                      // cửa sổ vòm kính màu hai bên
      var wx = i ? 28 : -38;
      ctx.fillStyle = '#4a331e'; ctx.beginPath(); ctx.moveTo(wx - 1, 24); ctx.lineTo(wx - 1, 2); ctx.arc(wx + 6, 2, 7, PI, 0); ctx.lineTo(wx + 13, 24); ctx.fill();
      ctx.fillStyle = '#5a8ad0'; ctx.beginPath(); ctx.moveTo(wx + 1, 22); ctx.lineTo(wx + 1, 2); ctx.arc(wx + 6, 2, 5, PI, 0); ctx.lineTo(wx + 11, 22); ctx.fill();
      ctx.fillStyle = '#e8c04a'; ctx.fillRect(wx + 5, 0, 2, 22); ctx.fillStyle = '#c0504a'; ctx.fillRect(wx + 1, 12, 10, 3);
    }
    for (i = -1; i <= 1; i += 2) { rect(i * 48 - 3, -14, 6, 48, 'rgba(0,0,0,0.12)'); }
    // tháp chuông ở giữa phía trước
    stoneWall(-18, -96, 36, 130, '#c6c1b4', 'rgba(60,56,48,0.45)');
    rect(-20, -98, 40, 5, '#a09b90'); rect(-20, 28, 40, 6, '#7d786f');
    ctx.fillStyle = '#2a2420'; ctx.beginPath(); ctx.moveTo(-8, -62); ctx.lineTo(-8, -76); ctx.arc(0, -76, 8, PI, 0); ctx.lineTo(8, -62); ctx.fill();   // ô chuông
    ctx.save(); ctx.translate(0, -78); ctx.rotate(bell * 0.04);
    ctx.fillStyle = '#d9a83a'; ctx.beginPath(); ctx.moveTo(-5, 12); ctx.quadraticCurveTo(-5, 2, 0, 0); ctx.quadraticCurveTo(5, 2, 5, 12); ctx.closePath(); ctx.fill(); ctx.restore();
    // mũi tháp nhọn, có cây thánh giá
    poly('#55627a', [-23, -96, 0, -152, 23, -96]);
    poly('#7b8aa6', [-23, -96, 0, -152, -8, -96]);
    ctx.strokeStyle = '#343e52'; ctx.lineWidth = 1.2;
    for (i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-23 + i * 2.4, -96 - i * 11); ctx.lineTo(23 - i * 2.4, -96 - i * 11); ctx.stroke(); }
    ctx.strokeStyle = '#e0c25a'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, -152); ctx.lineTo(0, -168); ctx.moveTo(-5, -162); ctx.lineTo(5, -162); ctx.stroke();
    // cửa chính vòm đôi và cửa sổ hoa hồng tròn
    archDoor(0, 6, 20, 28, '#4a301c');
    ctx.fillStyle = '#4a331e'; circ(0, -34, 11); ctx.fill();
    for (i = 0; i < 8; i++) { ctx.fillStyle = ['#c0504a', '#5a8ad0', '#e8c04a', '#4f9a55'][i % 4]; ctx.beginPath(); ctx.moveTo(0, -34); ctx.arc(0, -34, 9, i * PI / 4, (i + 1) * PI / 4); ctx.fill(); }
    ctx.strokeStyle = '#4a331e'; ctx.lineWidth = 1.2; circ(0, -34, 9); ctx.stroke();
    ctx.restore();
  };

  // ---------- nhà kho ----------
  D.barn = function (o, now) {
    var i;
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(6, 36, 70, 12, 0, 0, TAU); ctx.fill();
    rect(-58, -16, 116, 50, '#a83a2c');
    ctx.strokeStyle = 'rgba(60,15,10,0.45)'; ctx.lineWidth = 1.2;
    for (i = -52; i < 58; i += 8) { ctx.beginPath(); ctx.moveTo(i, -16); ctx.lineTo(i, 34); ctx.stroke(); }
    rect(-60, 30, 120, 5, '#6a6258');
    poly('#5a4030', [-66, -14, -60, -42, -34, -70, 34, -70, 60, -42, 66, -14]);   // mái vòm
    ctx.strokeStyle = '#3a281c'; ctx.lineWidth = 1.2;
    for (i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-64 + i * 3, -14 - i * 9); ctx.lineTo(64 - i * 3, -14 - i * 9); ctx.stroke(); }
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-66, -14); ctx.lineTo(-60, -42); ctx.lineTo(-34, -70); ctx.lineTo(34, -70); ctx.lineTo(60, -42); ctx.lineTo(66, -14); ctx.stroke();
    rect(-10, -44, 20, 16, '#2a1a14'); rect(-8, -34, 16, 6, '#d9b84a');             // cửa kho rơm trên cao
    rect(-22, 4, 44, 30, '#8a2e24'); ctx.strokeStyle = '#f3efe6'; ctx.lineWidth = 2.4;  // cửa lớn có khung trắng chữ X
    ctx.strokeRect(-22, 4, 44, 30); ctx.beginPath(); ctx.moveTo(-22, 4); ctx.lineTo(0, 34); ctx.moveTo(0, 4); ctx.lineTo(-22, 34); ctx.moveTo(0, 4); ctx.lineTo(22, 34); ctx.moveTo(22, 4); ctx.lineTo(0, 34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(0, 34); ctx.stroke();
    ctx.restore();
  };

  // ---------- cối xay gió ----------
  D.windmill = function (o, now) {
    var a = now / 4200 + o.ph, i, k;
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(6, 36, 40, 10, 0, 0, TAU); ctx.fill();
    poly('#d8d2c2', [-30, 34, -19, -52, 19, -52, 30, 34]);
    poly('rgba(0,0,0,0.12)', [8, 34, 10, -52, 19, -52, 30, 34]);
    ctx.strokeStyle = 'rgba(70,60,50,0.4)'; ctx.lineWidth = 1;
    for (i = 0; i < 9; i++) { var yy = 28 - i * 9; ctx.beginPath(); ctx.moveTo(-30 + (34 - yy) * 0.13, yy); ctx.lineTo(30 - (34 - yy) * 0.13, yy); ctx.stroke(); }
    poly('#6a4a30', [-24, -50, 0, -82, 24, -50]);                      // mũ gỗ hình nón
    ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 1.2;
    for (i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-24 + i * 6, -50 - i * 8); ctx.lineTo(24 - i * 6, -50 - i * 8); ctx.stroke(); }
    archDoor(0, 12, 14, 22, '#4a301c');
    rect(-5, -24, 10, 12, '#4a331e'); rect(-3, -22, 6, 8, '#ffd986');
    // 4 cánh quạt có khung lưới, quay chậm
    ctx.save(); ctx.translate(0, -60); ctx.rotate(a);
    for (k = 0; k < 4; k++) {
      ctx.save(); ctx.rotate(k * PI / 2);
      ctx.fillStyle = '#6a4a30'; ctx.fillRect(-1.6, 0, 3.2, 74);
      ctx.fillStyle = 'rgba(240,232,214,0.92)'; ctx.fillRect(1.6, 10, 15, 62);
      ctx.strokeStyle = '#6a4a30'; ctx.lineWidth = 1.2; ctx.strokeRect(1.6, 10, 15, 62);
      for (i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(1.6, 10 + i * 10.4); ctx.lineTo(16.6, 10 + i * 10.4); ctx.stroke(); }
      ctx.restore();
    }
    ctx.restore();
    ctx.fillStyle = '#4a3220'; circ(0, -60, 5); ctx.fill(); ctx.fillStyle = '#c9a15a'; circ(0, -60, 2); ctx.fill();
    ctx.restore();
  };

  // ---------- sạp chợ ----------
  D.stall = function (o, now) {
    var i;
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(2, 28, 36, 8, 0, 0, TAU); ctx.fill();
    rect(-26, -30, 3, 56, '#6b4a2b'); rect(23, -30, 3, 56, '#6b4a2b');
    rect(-26, 4, 52, 22, '#8a6a43'); rect(-28, 2, 56, 4, '#a07c50');
    ctx.strokeStyle = 'rgba(50,30,15,0.5)'; ctx.lineWidth = 1; for (i = -20; i < 26; i += 10) { ctx.beginPath(); ctx.moveTo(i, 6); ctx.lineTo(i, 26); ctx.stroke(); }
    for (i = 0; i < 6; i++) {                                     // mái vải sọc đỏ trắng
      poly(i % 2 ? '#f3efe6' : '#c0392b', [-30 + i * 10, -34, -20 + i * 10, -34, -22 + i * 10, -14, -32 + i * 10, -14]);
      ctx.fillStyle = i % 2 ? '#f3efe6' : '#c0392b'; ctx.beginPath(); ctx.arc(-27 + i * 10, -14, 5, 0, PI); ctx.fill();
    }
    ctx.fillStyle = o.v % 2 ? '#e8453c' : '#e8c04a';                 // hàng hoá: táo hoặc bánh mì
    for (i = 0; i < 6; i++) { circ(-18 + i * 7, 0 + (i % 2) * 2, 3.4); ctx.fill(); }
    ctx.fillStyle = '#c98a4a'; ctx.beginPath(); ctx.ellipse(-10, -2, 8, 3, 0, 0, TAU); ctx.ellipse(10, -3, 8, 3, 0.1, 0, TAU); ctx.fill();
    ctx.restore();
  };

  // ---------- xe kéo chở rơm ----------
  D.cart = function (o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(2, 12, 28, 7, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#5a3d25'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-26, -2); ctx.lineTo(-44, 6); ctx.moveTo(-26, 4); ctx.lineTo(-44, 8); ctx.stroke();
    rect(-24, -14, 48, 18, '#8a6a43'); rect(-24, -14, 48, 3, '#a07c50');
    ctx.fillStyle = '#d9b95a'; ctx.beginPath(); ctx.moveTo(-22, -14); ctx.quadraticCurveTo(0, -38, 22, -14); ctx.fill();
    ctx.strokeStyle = '#b8973f'; ctx.lineWidth = 1.2; for (var i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 5, -12); ctx.lineTo(i * 6, -28); ctx.stroke(); }
    ctx.fillStyle = '#4a331e'; ctx.beginPath(); ctx.ellipse(0, 6, 5, 11, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 6, 5, 11, 0, 0, TAU); ctx.stroke();
    ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(0, 17); ctx.moveTo(-4, 6); ctx.lineTo(4, 6); ctx.stroke();
    ctx.restore();
  };
})(window.Game);
