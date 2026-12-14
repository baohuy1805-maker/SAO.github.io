/*
  ĐIỀU KHIỂN: khung di chuyển mờ (joystick nổi), chuột, bàn phím
  - Đặt ngón tay (hoặc giữ chuột) vào BẤT KỲ ĐÂU trên màn hình: một khung tròn mờ hiện ra
    ngay chỗ đó. Kéo ngón tay theo hướng muốn đi, kéo càng xa khung thì chạy càng nhanh.
    Nhấc tay lên thì khung biến mất và nhân vật dừng.
  - Bàn phím: WASD hoặc phím mũi tên.
  File này chỉ ghi lại thao tác của người chơi vào Game.input,
  việc di chuyển thật nằm ở player.js, hình khung vẽ ở render.js.
  Kích thước khung chỉnh ở config.js (mục JOY).
*/
(function (G) {
  'use strict';
  var cv = G.canvas;
  var R = G.CFG.JOY.R, DEAD = G.CFG.JOY.DEAD;

  var inp = G.input = {
    keys: {},          // các phím đang được giữ
    joy: {
      active: false,   // đang chạm
      id: null,        // mã của ngón tay đang điều khiển (chỉ nhận ngón đầu tiên)
      cx: 0, cy: 0,    // tâm khung (chỗ ngón tay chạm xuống), tính theo màn hình game
      kx: 0, ky: 0,    // vị trí núm tròn (theo ngón tay, bị giới hạn trong khung)
      vx: 0, vy: 0,    // hướng đi (độ dài 1)
      mag: 0,          // độ mạnh từ 0 đến 1 (kéo càng xa càng lớn)
      t0: 0, t1: -9999 // thời điểm chạm xuống và nhấc lên, để vẽ hiệu ứng hiện/tắt dần
    }
  };

  // vị trí ngón tay theo tọa độ màn hình game
  function localPos(e) {
    var rc = cv.getBoundingClientRect();
    return {
      x: (e.clientX - rc.left) * (G.view.w / rc.width),
      y: (e.clientY - rc.top) * (G.view.h / rc.height)
    };
  }

  // tính lại núm tròn, hướng và độ mạnh từ vị trí ngón tay
  function setKnob(j, p) {
    var dx = p.x - j.cx, dy = p.y - j.cy, len = Math.hypot(dx, dy);
    var k = len > R ? R / len : 1;
    j.kx = j.cx + dx * k;
    j.ky = j.cy + dy * k;
    if (len < DEAD) {
      j.vx = 0; j.vy = 0; j.mag = 0;
    } else {
      j.vx = dx / len; j.vy = dy / len;
      j.mag = Math.min(1, (len - DEAD) / (R - DEAD));
    }
  }

  function hideHint() { G.$('hint').hidden = true; }

  cv.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    var j = inp.joy;
    if (j.active) { return; }             // đã có một ngón đang điều khiển
    var p = localPos(e);
    j.active = true; j.id = e.pointerId;
    j.cx = p.x; j.cy = p.y; j.kx = p.x; j.ky = p.y;
    j.vx = 0; j.vy = 0; j.mag = 0;
    var jb = G.$('joyBase');                                   // chạm vào cần cố định góc trái dưới thì tâm khung là tâm cần
    if (jb) {
      var br = jb.getBoundingClientRect(), bx = br.left + br.width / 2, by = br.top + br.height / 2;
      if (Math.hypot(e.clientX - bx, e.clientY - by) < br.width * 0.65) { var q = localPos({ clientX: bx, clientY: by }); j.cx = q.x; j.cy = q.y; setKnob(j, p); }
    }
    j.t0 = performance.now();
    try { cv.setPointerCapture(e.pointerId); } catch (err) {}
    hideHint();
  });

  cv.addEventListener('pointermove', function (e) {
    var j = inp.joy;
    if (j.active && e.pointerId === j.id) { setKnob(j, localPos(e)); }
  });

  function release(e) {
    var j = inp.joy;
    if (e && e.pointerId !== j.id) { return; }
    if (!j.active) { return; }
    j.active = false; j.id = null;
    j.vx = 0; j.vy = 0; j.mag = 0;
    j.kx = j.cx; j.ky = j.cy;
    j.t1 = performance.now();
  }
  cv.addEventListener('pointerup', release);
  cv.addEventListener('pointercancel', release);
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });   // chặn menu hiện ra khi giữ lâu

  window.addEventListener('keydown', function (e) {
    var k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].indexOf(k) >= 0) { e.preventDefault(); }
    inp.keys[k] = true;
    hideHint();
  });
  window.addEventListener('keyup', function (e) { inp.keys[e.key.toLowerCase()] = false; });
  window.addEventListener('blur', function () { inp.keys = {}; release(null); });
})(window.Game);
