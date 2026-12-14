/*
  NHÂN VẬT DÙNG HÌNH (nhân vật nam)
  Vẽ nhân vật bằng hình nhiều khung hình thay cho hình vẽ bằng code. Hình có sẵn bóng dưới chân.
  Mỗi file hình là một hành động: các khung xếp NGANG, 4 hàng là 4 hướng nhìn (xuống, trái, phải, lên).
  Có hai bộ hình: 'unarmed' (tay không, khi chưa mặc vũ khí) và 'sword' (cầm kiếm, khi đã mặc vũ khí trong Túi đồ).
  Trạng thái nhân vật chọn hành động: đứng yên = idle; kéo cần nhẹ = walk; kéo mạnh hoặc bàn phím = run;
  vừa bị đánh = hurt; vừa ra đòn = attack (đứng), walkAttack (đi), runAttack (chạy), chỉ bộ sword mới có.
  Tay không không có hình đánh nên nhân vật lao nhẹ về phía trước khi ra đòn.
  Hình chưa nạp được hoặc đang cưỡi thú thì game vẽ nhân vật bằng code như cũ (cosmetics.js, hàm drawAvatar).
  Tóc, mặt, màu da trong tab Ngoại hình hiện chỉ đổi ở thẻ chân dung và khi cưỡi thú; hình nhân vật ngoài đồng là một kiểu cố định.

  Đổi nhân vật: sửa SPR bên dưới (đường dẫn, số khung frames, fps, scale). frames bỏ trống thì tự tính = chiều rộng ảnh / fw.
  Hình death (chết) đã có sẵn trong thư mục nhưng chưa dùng, vì hiện nhân vật gục thì được đưa thẳng về làng.
*/
(function (G) {
  'use strict';
  var P = G.P, D = 'img/player/nam/', V = '?v=1', ATK_DUR = 0.4, HURT_DUR = 0.2;
  function A(name, frames, fps) { return { src: D + name + '.png' + V, frames: frames, fps: fps || 10 }; }
  var SPR = {
    fw: 64, fh: 64, ax: 32, ay: 42, scale: 2,       // ax, ay: điểm chân trong khung; scale: phóng to khi vẽ
    rows: { down: 0, left: 1, right: 2, up: 3 },
    sets: {
      unarmed: { idle: A('unarmed_idle', 12, 8), walk: A('unarmed_walk', 6), run: A('unarmed_run', 8), hurt: A('unarmed_hurt', 5) },
      sword: {
        idle: A('sword_idle', 12, 8), walk: A('sword_walk', 6), run: A('sword_run', 8), hurt: A('sword_hurt', 5),
        attack: A('sword_attack', 8), walkAttack: A('sword_walk_attack', 6), runAttack: A('sword_run_attack', 8)
      }
    }
  };
  Object.keys(SPR.sets).forEach(function (s) { Object.keys(SPR.sets[s]).forEach(function (k) { SPR.sets[s][k].e = G.loadImage(SPR.sets[s][k].src); }); });
  G.PLAYER_SPRITE = SPR;

  function setName() { return G.char && G.char.equip && G.char.equip.weapon ? 'sword' : 'unarmed'; }
  function ok(a) { return a && a.e.ok; }

  // chọn hành động; trả về { a: hành động, name, atk: tiến độ đòn đánh 0 đến 1 hoặc -1 }
  function pick(now) {
    var set = SPR.sets[setName()], run = P.moving && P.mag > 0.6, el = (now - (P.atkAt || -1e9)) / 1000, atk = el >= 0 && el < ATK_DUR ? el / ATK_DUR : -1, n;
    if (atk >= 0 && set.attack) { n = P.moving ? (run ? 'runAttack' : 'walkAttack') : 'attack'; if (ok(set[n])) { return { a: set[n], name: n, atk: atk }; } }
    if (P.hurtT > 0 && ok(set.hurt)) { return { a: set.hurt, name: 'hurt', atk: -1 }; }
    n = P.moving ? (run ? 'run' : 'walk') : 'idle';
    if (ok(set[n])) { return { a: set[n], name: n, atk: atk }; }
    return ok(set.idle) ? { a: set.idle, name: 'idle', atk: atk } : null;
  }

  // vẽ nhân vật bằng hình tại chỗ P đứng; trả về false nếu hình chưa dùng được (khi đó vẽ bằng code)
  G.drawPlayerSprite = function (ctx, now) {
    var s = pick(now), a, n, f, row, sm, lx = 0, ly = 0, sc = SPR.scale;
    if (!s) { return false; }
    a = s.a; n = a.frames || Math.max(1, Math.floor(a.e.img.naturalWidth / SPR.fw));
    if (s.name === 'hurt') { f = Math.floor((1 - Math.max(0, P.hurtT) / HURT_DUR) * n); }
    else if (s.name === 'attack' || s.name === 'walkAttack' || s.name === 'runAttack') { f = Math.floor(s.atk * n); }
    else if (s.name === 'idle') { f = Math.floor(now / 1000 * a.fps); }
    else { f = Math.floor(P.phase * (s.name === 'run' ? 1.15 : 0.95)); }       // đi chạy theo bước chân nên chậm thì chân chậm
    f = Math.max(0, f) % n;
    row = SPR.rows[P.dir || 'down'] || 0;
    if (s.atk >= 0 && !SPR.sets[setName()].attack) {                             // tay không: lao nhẹ về phía mục tiêu
      var k = Math.sin(s.atk * Math.PI) * 7, d = P.dir;
      lx = d === 'left' ? -k : d === 'right' ? k : 0; ly = d === 'up' ? -k : d === 'down' ? k : 0;
    }
    sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;             // giữ nét pixel
    ctx.drawImage(a.e.img, f * SPR.fw, row * SPR.fh, SPR.fw, SPR.fh, Math.round(P.x + lx - SPR.ax * sc), Math.round(P.y + ly - SPR.ay * sc), SPR.fw * sc, SPR.fh * sc);
    ctx.imageSmoothingEnabled = sm;
    return true;
  };
})(window.Game);
