/*
  LƯU VÀ TẢI TIẾN TRÌNH (localStorage của trình duyệt)
  Toàn bộ tiến trình nằm trong MỘT ô nhớ duy nhất (CFG.SAVE.KEY), dạng:
    { v: phiên bản, savedAt: giờ lưu, seed: hạt giống thế giới, char: { lv, xp, points, alloc{str,vit,agi,dex}, equip{ô: món}, bag[món], mats{}, gold, cos{own,wear,pity,pulls}, hp }, pos: { x, y, zone } }
  Hàm chính (các file khác chỉ cần gọi những hàm này):
    Game.saveGame(lý_do)   lưu ngay (gọi khi có thay đổi quan trọng; tự động gọi định kỳ ở main.js)
    Game.loadSave()        đọc bản lưu (đã kiểm tra), trả về null nếu chưa có hoặc hỏng
    Game.clearSave()       xóa bản lưu
    Game.resetGame()       xóa bản lưu rồi tải lại game (nhân vật mới tinh)
    Game.lastSaveAt        giờ lưu gần nhất (ms), dùng để hiện "Đã lưu lúc ..."
  Nếu chưa có bản lưu mới mà còn bản lưu kiểu cũ (vị trí và nhân vật lưu riêng) thì tự gộp lại, không mất tiến trình.
  Cần chỉnh khoảng cách lưu tự động hay tên ô nhớ: mục SAVE trong config.js.
*/
(function (G) {
  'use strict';
  var S = G.CFG.SAVE;
  G.lastSaveAt = 0; G.resetting = false;

  function read(key) { try { var raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : null; } catch (e) { return null; } }

  // hạt giống thế giới của nhân vật (quyết định vị trí các Trụ Nước Thánh); lưu trong bản lưu, reset thì có hạt mới
  var sv0 = read(S.KEY);
  G.worldSeed = (sv0 && sv0.seed > 0) ? (sv0.seed | 0) : (Math.floor(Math.random() * 2147483646) + 1);

  // trả về { char, pos } hợp lệ hoặc null
  G.loadSave = function () {
    var sv = read(S.KEY);
    if (sv && sv.v === S.VERSION && sv.char && isFinite(sv.char.lv)) {
      if (sv.pos && !(isFinite(sv.pos.x) && isFinite(sv.pos.y))) { sv.pos = null; }
      G.lastSaveAt = +sv.savedAt || 0;
      return sv;
    }
    // bản lưu kiểu cũ (Bước 1 trở về trước): vị trí ở một ô, nhân vật ở ô khác
    var oc = read(S.LEGACY_CHAR), op = read(S.LEGACY_POS);
    if ((oc && isFinite(oc.lv)) || (op && isFinite(op.x))) {
      return { v: S.VERSION, char: (oc && isFinite(oc.lv)) ? oc : null, pos: (op && isFinite(op.x) && isFinite(op.y)) ? { x: op.x, y: op.y } : null };
    }
    return null;
  };

  G.saveGame = function (reason) {
    if (G.resetting || !G.char || !G.P) { return false; }
    var c = G.char, P = G.P;
    try {
      localStorage.setItem(S.KEY, JSON.stringify({
        v: S.VERSION, savedAt: Date.now(), seed: G.worldSeed, reason: reason || '',
        char: { lv: c.lv, xp: Math.round(c.xp), points: c.points, alloc: c.alloc, equip: c.equip, hp: Math.round(c.hp), gold: c.gold, mats: c.mats, bag: c.bag, cos: c.cos },
        pos: { x: Math.round(P.x), y: Math.round(P.y), zone: G.zoneIndexAt(P.x, P.y) }
      }));
      G.lastSaveAt = Date.now();
      return true;
    } catch (e) { return false; }
  };
  G.saveChar = function () { return G.saveGame('char'); };   // tên cũ, giữ lại cho các file đang gọi

  G.clearSave = function () {
    try { [S.KEY, S.LEGACY_CHAR, S.LEGACY_POS].forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
  };
  G.resetGame = function () { G.resetting = true; G.clearSave(); location.reload(); };
})(window.Game);
