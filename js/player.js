/*
  NHÂN VẬT
  - Game.P: thông tin nhân vật (vị trí x, y, hướng nhìn, đang đi hay đứng...).
  - Game.updatePlayer(dt): đi theo khung điều khiển mờ (hoặc bàn phím), va chạm vật cản.
  - Game.goHub(): đưa nhân vật về Khu Trung Tâm.
  - Game.drawPlayer(): vẽ nhân vật.
  Sau này thêm máu, cấp độ, đồ đạc của nhân vật thì thêm vào đây (hoặc tạo file riêng).
*/
(function (G) {
  'use strict';
  var C = G.CFG, W = C.W, H = C.H, SPEED = C.SPEED;
  var clamp = G.clamp;

  var P = G.P = { x: C.SPAWN.x, y: C.SPAWN.y, r: 12, face: 1, phase: 0, moving: false };

  // đặt lại nhân vật về vị trí đã lưu (nếu có)
  G.restorePlayer = function () {
    var sv = G.loadSave(), s = sv && sv.pos;
    if (s) {
      P.x = clamp(s.x, 20, W - 20);
      P.y = clamp(s.y, 20, H - 20);
    }
    G.collide(P, P.r);   // lỡ lưu giữa cây thì đẩy ra
  };

  G.updatePlayer = function (dt) {
    var inp = G.input, keys = inp.keys, j = inp.joy;

    // hướng đi (dx, dy có độ dài 1) và độ mạnh mag từ 0 đến 1
    var dx = 0, dy = 0, mag = 0;
    var kx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
    var ky = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
    if (kx || ky) {
      var km = Math.hypot(kx, ky);
      dx = kx / km; dy = ky / km; mag = 1;           // bàn phím: chạy hết tốc độ
    } else if (j.active && j.mag > 0) {
      dx = j.vx; dy = j.vy; mag = j.mag;             // khung mờ: kéo càng xa càng nhanh
    }

    if (mag > 0) {
      var step = SPEED * G.stats().moveMul * (G.buffMul ? G.buffMul('spd') : 1) * mag * dt;   // AGI làm chạy nhanh hơn
      var ox = P.x, oy = P.y;
      P.x += dx * step; P.y += dy * step;
      G.collide(P, P.r);
      var moved = Math.hypot(P.x - ox, P.y - oy);
      P.moving = moved > 0.2;
      if (Math.abs(dx) > 0.1) { P.face = dx > 0 ? 1 : -1; }
      P.phase += dt * 11 * (0.5 + 0.5 * mag);        // chạy nhanh thì chân đưa nhanh
    } else {
      P.moving = false;
    }
  };

  // về Khu Trung Tâm
  G.goHub = function () {
    G.fxs.push({ x: P.x, y: P.y, t: 0, d: 0.5, r: 60 });
    P.x = C.SPAWN.x; P.y = C.SPAWN.y;
    G.snapCamera();
    G.fxs.push({ x: P.x, y: P.y, t: 0, d: 0.5, r: 60 });
  };

  // vẽ nhân vật (có nhún nhảy và đung đưa chân khi đi)
  G.drawPlayer = function () {
    var g = G.gfx, ctx = g.ctx, mounted = !!G.char.cos.wear.mount;
    g.shadow(P.x, P.y + 2, mounted ? 26 : 12, mounted ? 8 : 5);
    if (P.hurtT > 0) { ctx.globalAlpha = 0.6; }
    G.drawAvatar(ctx, P.x, P.y, { face: P.face, mv: P.moving, phase: P.phase, now: performance.now() });   // hình nhân vật, tóc, mặt, thú cưỡi: cosmetics.js
    ctx.globalAlpha = 1;
  };
})(window.Game);
