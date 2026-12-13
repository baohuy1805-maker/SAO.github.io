/*
  KHỞI ĐỘNG VÀ VÒNG LẶP GAME
  File này nạp cuối cùng: nối các phần lại với nhau và chạy game.
  Mỗi khung hình (khoảng 60 lần mỗi giây) làm theo thứ tự:
  cập nhật nhân vật, cập nhật camera, cập nhật hiệu ứng, rồi vẽ.
*/
(function (G) {
  'use strict';

  G.spawnMonsters();   // sinh quái theo vùng
  G.restorePlayer();   // lấy vị trí đã lưu
  G.resize();          // đo kích thước khung game
  G.snapCamera();      // đặt camera vào chỗ nhân vật
  if (window.ResizeObserver) { new ResizeObserver(G.resize).observe(G.$('stage')); }
  else { window.addEventListener('resize', G.resize); }

  var last = performance.now(), hudT = 0;
  var failed = false;
  function frame(now) {
    try { step(now); } catch (e) { if (!failed) { failed = true; setTimeout(function () { throw e; }, 0); } }   // lỗi vẫn hiện lên hộp đỏ nhưng game cố chạy tiếp
    requestAnimationFrame(frame);
  }
  function step(now) {
    var dt = Math.max(0, Math.min(0.05, (now - last) / 1000));   // thời gian từ khung trước (giây)
    last = now;
    G.updatePlayer(dt);
    G.updateMonsters(dt);
    G.updateChar(dt);
    G.updateCombat(dt);
    G.updateCamera(dt);
    G.updateFx(dt);
    G.draw(now);
    if (G.drawMinimap) { G.drawMinimap(); }          // bản đồ nhỏ cuộn theo nhân vật nên vẽ mỗi khung
    hudT -= dt;
    if (hudT <= 0) { hudT = 0.1; G.updateHud(); }
  }
  G.updateHud();
  requestAnimationFrame(frame);

  // tự lưu tiến trình (storage.js): định kỳ, khi ẩn tab, khi đóng trang. Đổi cấp, cộng điểm, mặc đồ, gục... cũng lưu ngay (character.js, combat.js)
  G.saveGame('start');
  setInterval(function () { G.saveGame('auto'); }, C_SAVE() * 1000);
  function C_SAVE() { return G.CFG.SAVE.AUTO_SEC || 5; }
  document.addEventListener('visibilitychange', function () { if (document.hidden) { G.saveGame('hidden'); } });
  window.addEventListener('pagehide', function () { G.saveGame('exit'); });
})(window.Game);
