/*
  QUÁI VẬT: hệ thống chung (sinh quái, đi lang thang, vẽ tên cấp và thanh máu)
  Mỗi LOẠI quái nằm trong 1 file riêng ở thư mục js/monsters/ (slime.js, wolf.js...).
  File loại quái gọi Game.registerMonster({...}) để "đăng ký" loại đó với hệ thống này.
  Muốn thêm loại mới: copy file js/monsters/_mau.js, đổi tên, sửa, rồi thêm 1 dòng <script> vào index.html.

  Hành vi theo vùng (CFG.ZONES[].ai): passive (chỉ phản đòn), aggro (chủ động đuổi đánh), swarm (kéo cả bầy). Boss Tầng 1 là con riêng (monsters/boss.js).
  Trạng thái quái m.state: idle (đi lang thang), chase (đuổi và đánh người chơi), return (bỏ cuộc, về nhà hồi máu). m.dead: đã bị hạ, chờ hồi sinh.
  Quái sinh theo BẦY đồng cấp (CFG.PACKS, xem config.js): mỗi bầy một bãi tròn, cấp trong khoảng hẹp; m.pk là số thứ tự bầy, m.z là loại (0 đến 3).

  Dữ liệu một con quái (Game.monsters là danh sách): x, y, lv, hp, maxHp, atk, s (độ lớn), face (hướng nhìn 1 hoặc -1),
  moving (đang đi hay đứng), type (loại), ph (số riêng để các con không cử động y hệt nhau),
  ai (hành vi), state, atkT (đếm ngược tới đòn kế), dead / deadT (hồi sinh), boss (true với Boss).
*/
(function (G) {
  'use strict';
  var C = G.CFG, M = C.MONSTER, Z = C.ZONES, HUB = C.HUB, V = C.VILLAGE, BOSS = C.BOSS, W = C.W, H = C.H;
  var gx = G.gfx, ctx = gx.ctx, shadow = gx.shadow;

  G.MONSTER_TYPES = [];
  G.monsters = [];

  // def: { id, name, zone (0 đến 3), r (bán kính thân), h (chiều cao để đặt tên), speed (pixel/giây),
  //        draw(ctx, m, now) vẽ bằng code,  hoặc  img: 'img/monsters/ten.png' + w, h  để dùng hình có sẵn }
  G.registerMonster = function (def) {
    def.r = def.r || 14; def.h = def.h || 36; def.speed = def.speed || 30;
    if (def.img) { def._img = new Image(); def._img.src = def.img; }
    if (def.sheet) {                                            // hình nhiều khung hình: điền giá trị mặc định rồi nạp từng hành động
      var S = def.sheet;
      S.fw = S.fw || 64; S.fh = S.fh || 64; S.scale = S.scale || 1; S.facing = S.facing || 1;
      if (S.ax == null) { S.ax = S.fw / 2; }
      if (S.ay == null) { S.ay = Math.round(S.fh * 0.6); }
      S.anims = S.anims || {};
      Object.keys(S.anims).forEach(function (k) { var a = S.anims[k]; a.fps = a.fps || 10; a.e = G.loadImage(a.src); });
    }
    G.MONSTER_TYPES.push(def);
  };

  // máu và sức đánh theo cấp (sửa công thức ở đây để cân bằng game)
  G.monsterStats = function (lv) {
    return { hp: Math.round(40 * Math.pow(lv, 1.3)), atk: Math.round(3 + lv * 2.3) };
  };

  // ---------- sinh quái ----------
  G.spawnMonsters = function () {
    var r = G.mkRng(777), list = G.monsters = [], types = [[], [], [], []];
    G.MONSTER_TYPES.forEach(function (t) { if (!t.boss) { types[t.zone].push(t); } });
    var BK = 200, bucket = {};
    function tooClose(px, py) {
      var bx = Math.floor(px / BK), by = Math.floor(py / BK), a, b, l, k;
      for (a = -1; a <= 1; a++) { for (b = -1; b <= 1; b++) {
        l = bucket[(bx + a) + ',' + (by + b)];
        if (l) { for (k = 0; k < l.length; k++) { if (G.dist(px, py, l[k].x, l[k].y) < M.MIN_GAP) { return true; } } }
      } }
      return false;
    }
    function keepOut(px, py) { var K = G.KEEP || [], q; for (q = 0; q < K.length; q++) { if (G.dist(px, py, K[q].x, K[q].y) < K[q].r) { return true; } } return false; }
    // mỗi bầy: n con trong bãi tròn, cấp rải đều trong khoảng cấp hẹp của bầy
    G.packs.forEach(function (pk) {
      var z = pk.tier, tries = 0, got = 0, tp = types[z], lo = pk.lv[0], hi = pk.lv[1];
      while (got < pk.n && tries < 4000 && tp.length) {
        tries++;
        var a = r() * 6.2832, d = Math.sqrt(r()) * pk.r, x = pk.x + Math.cos(a) * d, y = pk.y + Math.sin(a) * d;
        if (G.dist(x, y, HUB.x, HUB.y) < V.R + 160 || G.dist(x, y, BOSS.x, BOSS.y) < BOSS.r + 100) { continue; }
        if (G.safeAt(x, y, 40) || keepOut(x, y)) { continue; }          // suối nguồn và cụm công trình không có quái
        if (G.nearRoad(x, y, 40) || G.nearPond(x, y, 50) || G.nearRiver(x, y, 70) || tooClose(x, y)) { continue; }
        var t = tp[Math.floor(r() * tp.length)], e = { x: x, y: y }, s;
        G.collide(e, t.r + 6);
        if (Math.abs(e.x - x) > 0.5 || Math.abs(e.y - y) > 0.5) { continue; }   // đang nằm trong cây hoặc đá
        var lv = lo + Math.round((hi - lo) * (got / Math.max(1, pk.n - 1)) + (r() - 0.5) * 0.8);
        lv = Math.min(hi, Math.max(lo, lv));
        s = 1.15 + 0.3 * (lv - lo) / Math.max(1, hi - lo);
        var st = G.monsterStats(lv), m = {
          type: t, x: x, y: y, hx: x, hy: y, tx: x, ty: y, lv: lv, hp: st.hp, maxHp: st.hp, atk: st.atk, s: s,
          r: t.r * s, face: r() < 0.5 ? 1 : -1, moving: false, wait: r() * 3, ph: r() * 6.28, z: z, pk: pk.id,
          ai: Z[z].ai, state: 'idle', atkT: 0, dead: false, deadT: 0
        };
        list.push(m);
        (bucket[Math.floor(x / BK) + ',' + Math.floor(y / BK)] || (bucket[Math.floor(x / BK) + ',' + Math.floor(y / BK)] = [])).push(m);
        got++;
      }
      pk.count = got;
    });
    // quái lẻ: rải ngẫu nhiên khắp map, xa các bầy; cấp theo khoảng cách tới làng (xa làng thì mạnh), dao động rộng nên có con yếu con mạnh
    var LN = C.LONERS || { n: 0 }, ln = 0, lt = 0, lone = G.mkRng(4242);
    function loneLv(d) {
      var c = Math.max(1, Math.min(C.PACK_LV_MAX, 2 + (d - LN.d0) / (LN.d1 - LN.d0) * (C.PACK_LV_MAX - 2)));
      return Math.max(1, Math.min(C.PACK_LV_MAX, Math.round(c + (lone() - 0.4) * LN.spread)));
    }
    while (ln < LN.n && lt < 60000) {
      lt++;
      var lx = 60 + lone() * (W - 120), ly = 60 + lone() * (H - 120), far = G.dist(lx, ly, HUB.x, HUB.y), ok = far > V.R + LN.minVillage;
      if (!ok || G.dist(lx, ly, BOSS.x, BOSS.y) < BOSS.r + 400) { continue; }
      var pk2 = G.packAt(lx, ly, LN.packGap);
      if (pk2 || G.safeAt(lx, ly, 60) || keepOut(lx, ly) || G.nearRoad(lx, ly, 20) || G.nearPond(lx, ly, 60) || G.nearRiver(lx, ly, 80) || tooClose(lx, ly)) { continue; }
      var llv = loneLv(far), TL = C.TIER_LV, lz = llv <= TL[0] ? 0 : (llv <= TL[1] ? 1 : (llv <= TL[2] ? 2 : 3));
      if (!types[lz].length) { continue; }
      var lt2 = types[lz][Math.floor(lone() * types[lz].length)], le = { x: lx, y: ly };
      G.collide(le, lt2.r + 6);
      if (Math.abs(le.x - lx) > 0.5 || Math.abs(le.y - ly) > 0.5) { continue; }
      var ls = 1.15 + 0.3 * lone(), lst = G.monsterStats(llv), lm = {
        type: lt2, x: lx, y: ly, hx: lx, hy: ly, tx: lx, ty: ly, lv: llv, hp: lst.hp, maxHp: lst.hp, atk: lst.atk, s: ls,
        r: lt2.r * ls, face: lone() < 0.5 ? 1 : -1, moving: false, wait: lone() * 3, ph: lone() * 6.28, z: lz, pk: -1,
        ai: Z[lz].ai, state: 'idle', atkT: 0, dead: false, deadT: 0
      };
      list.push(lm);
      (bucket[Math.floor(lx / BK) + ',' + Math.floor(ly / BK)] || (bucket[Math.floor(lx / BK) + ',' + Math.floor(ly / BK)] = [])).push(lm);
      ln++;
    }
    G.lonerCount = ln;

    // Boss Tầng 1 đứng giữa hang
    var bt = G.MONSTER_TYPES.filter(function (t) { return t.boss; })[0];
    if (bt) {
      var bm = {
        type: bt, name: BOSS.name, boss: true, x: BOSS.x, y: BOSS.y, hx: BOSS.x, hy: BOSS.y, tx: BOSS.x, ty: BOSS.y, lv: BOSS.level,
        hp: BOSS.hp, maxHp: BOSS.hp, atk: BOSS.atk, s: 1, r: bt.r, face: -1, moving: false, wait: 2, ph: 0, z: 3, pk: -1,
        ai: { mode: 'aggro', aggroR: BOSS.aggroR, giveUp: BOSS.giveUp, chaseMul: BOSS.speed / bt.speed, atkCd: BOSS.atkCd }, state: 'idle', atkT: 0, dead: false, deadT: 0
      };
      list.push(bm); G.boss = bm;
    }
  };

  // ---------- hành vi: lang thang, đuổi đánh, quay về ----------
  var CB = C.COMBAT;
  // bắt quái đuổi người chơi; vùng swarm thì kéo luôn cả bầy quanh đó
  function aggro(m, depth) {
    if (m.dead) { return; }
    m.state = 'chase'; m.wait = 0;
    if (m.ai.mode === 'swarm' && !depth && m.pk >= 0) {
      var L = G.monsters, i, o, cr = m.ai.callR || 500;
      for (i = 0; i < L.length; i++) {
        o = L[i];
        if (o !== m && !o.dead && o.state !== 'chase' && o.pk === m.pk && Math.abs(o.x - m.x) < cr && Math.abs(o.y - m.y) < cr && G.dist(o.x, o.y, m.x, m.y) < cr) { aggro(o, 1); }
      }
    }
  }
  G.aggroMonster = aggro;

  G.monsterXp = function (m) { return Math.round(CB.XP_BASE * Math.pow(m.lv, 1.5) * (m.boss ? 30 : 1)); };

  // người chơi (hoặc thứ gì khác) gây sát thương lên quái
  G.damageMonster = function (m, dmg, crit) {
    if (m.dead) { return; }
    m.hp -= dmg; m.hurtT = HURT_ANIM;
    if (G.floatText) { G.floatText(m.x, m.y - m.type.h * m.s - 6, (crit ? '' : '') + dmg, crit ? '#ffd76a' : '#ffffff', crit ? 20 : 14); }
    if (m.hp <= 0) {
      m.hp = 0; m.dead = true; m.deadAge = 0; m.deadT = m.boss ? C.BOSS.respawn : CB.RESPAWN; m.state = 'idle';
      var xp = G.monsterXp(m);
      if (G.floatText) { G.floatText(m.x, m.y - 30, '+' + xp + ' XP', '#7ec0ff', 15); }
      G.addXp(xp);
      if (G.rollDrops) { G.rollDrops(m); }                 // rớt vàng, đá, trang bị (inventory.js)
      if (m.boss && G.bannerMsg) { G.bannerMsg('BOSS BỊ HẠ', C.BOSS.name, '+' + xp + ' kinh nghiệm', '#ffd76a', 3500); }
    } else if (m.state !== 'chase') { aggro(m); }
  };

  function respawn(m) {
    m.dead = false; m.deadAge = -1; m.hp = m.maxHp; m.x = m.hx; m.y = m.hy; m.tx = m.hx; m.ty = m.hy; m.state = 'idle'; m.wait = 1; m.atkT = 0; m.slowT = 0; m.bleedT = 0;
  }

  // đi tới (tx, ty) với tốc độ sp; trả về khoảng cách còn lại
  function moveTo(m, tx, ty, sp, dt) {
    var dx = tx - m.x, dy = ty - m.y, d = Math.sqrt(dx * dx + dy * dy), step = sp * dt;
    if (d > 0.01) {
      var k = Math.min(step, d) / d; m.x += dx * k; m.y += dy * k; m.moving = true;
      if (Math.abs(dx) > 1) { m.face = dx > 0 ? 1 : -1; }
      m.dir = Math.abs(dy) > Math.abs(dx) ? (dy > 0 ? 'down' : 'up') : (dx > 0 ? 'right' : 'left');   // 4 hướng cho hình có sẵn
    }
    return d;
  }

  // chỉ quái ở gần người chơi mới tính toán (cho nhẹ máy); quái đã bị hạ thì đếm ngược hồi sinh ở mọi nơi
  G.updateMonsters = function (dt0) {
    var P = G.P, list = G.monsters, i, m, A = M.ACTIVE, ai, d, sp, dt, safe = !!G.safeAt(P.x, P.y), ok = !safe && !P.dead && !(P.invul > 0), reach, a;
    for (i = 0; i < list.length; i++) {
      m = list[i]; dt = dt0;
      if (m.dead) { if (m.deadAge >= 0) { m.deadAge += dt; } m.deadT -= dt; if (m.deadT <= 0) { respawn(m); } continue; }
      if (m.slowT > 0) { m.slowT -= dt0; dt = dt0 * 0.5; }                      // Làm Chậm (kỹ năng Băng Trảm)
      if (m.bleedT > 0) { m.bleedT -= dt0; m.bleedTick -= dt0; if (m.bleedTick <= 0) { m.bleedTick = 1; G.damageMonster(m, m.bleedDmg, false); if (m.dead) { continue; } } }   // Chảy Máu (Nộ Long Trảm)
      if (m.hurtT > 0) { m.hurtT -= dt; }
      if (m.atkAnim > 0) { m.atkAnim -= dt; }
      if (Math.abs(m.x - P.x) > A || Math.abs(m.y - P.y) > A) {
        m.moving = false;
        if (m.state !== 'idle') { m.state = 'return'; if (m.hp < m.maxHp) { m.hp = m.maxHp; } m.x = m.hx; m.y = m.hy; m.state = 'idle'; }   // người chơi đi xa: quái về nhà ngay
        continue;
      }
      ai = m.ai; m.moving = false;
      d = G.dist(m.x, m.y, P.x, P.y);
      // tự bắt đầu đuổi (khu aggro và swarm)
      if (m.state === 'idle' && ai.aggroR && ok && d < ai.aggroR) { aggro(m); }

      if (m.state === 'chase') {
        if (!ok || G.dist(m.x, m.y, m.hx, m.hy) > ai.giveUp) { m.state = 'return'; }
        else {
          reach = m.r + P.r + 6;
          // mỗi con đứng ở một góc riêng quanh người chơi để cả bầy vây quanh thay vì chồng lên nhau
          a = m.ph * 3;
          var gx = P.x + Math.cos(a) * reach * 0.7, gy = P.y + Math.sin(a) * reach * 0.7;
          if (d > reach) { moveTo(m, gx, gy, m.type.speed * ai.chaseMul, dt); }
          else {
            if (Math.abs(P.x - m.x) > 1) { m.face = P.x > m.x ? 1 : -1; }
            m.dir = Math.abs(P.y - m.y) > Math.abs(P.x - m.x) ? (P.y > m.y ? 'down' : 'up') : (P.x > m.x ? 'right' : 'left');
            m.atkT -= dt;
            if (m.atkT <= 0) { m.atkT = ai.atkCd; m.atkAnim = ATK_ANIM; if (G.hurtPlayer) { G.hurtPlayer(m.atk, m); } }
          }
          G.collide(m, m.r + 4);
        }
      } else if (m.state === 'return') {
        if (moveTo(m, m.hx, m.hy, m.type.speed * 3, dt) < 10) { m.state = 'idle'; m.wait = 1; }
        m.hp = Math.min(m.maxHp, m.hp + m.maxHp * 0.4 * dt);
        G.collide(m, m.r + 4);
      } else {
        // đi lang thang
        if (m.wait > 0) { m.wait -= dt; }
        else {
          if (moveTo(m, m.tx, m.ty, m.type.speed, dt) < m.type.speed * dt + 1) {
            m.wait = 1.5 + Math.random() * 3.5; m.moving = false;
            var an = Math.random() * 6.2832, rr = Math.random() * M.LEASH;
            m.tx = m.hx + Math.cos(an) * rr; m.ty = m.hy + Math.sin(an) * rr;
          }
          G.collide(m, m.r + 4);
        }
        if (m.hp < m.maxHp) { m.hp = Math.min(m.maxHp, m.hp + m.maxHp * 0.1 * dt); }
      }
      var sp2 = G.safeAt(m.x, m.y, m.r);                         // không cho quái bước vào vùng an toàn của Trụ Nước Thánh
      if (sp2) {
        var ex = m.x - sp2.x, ey = m.y - sp2.y, ed = Math.sqrt(ex * ex + ey * ey) || 1;
        m.x = sp2.x + ex / ed * (sp2.r + m.r + 1); m.y = sp2.y + ey / ed * (sp2.r + m.r + 1);
        if (m.state === 'idle') { m.wait = 0.4; m.tx = m.hx; m.ty = m.hy; }
      }
    }
  };

  // ---------- vẽ ----------
  var ATK_ANIM = 0.25, HURT_ANIM = 0.25;           // thời gian (giây) animation ra đòn và bị đánh; phải khớp với m.atkAnim và m.hurtT ở trên

  // Quái có nằm trong khung màn hình không. strict = true: đúng khung màn hình (dùng cho chấm đỏ minimap);
  // mặc định chừa lề đủ cho thân, vòng sáng, tên và thanh máu để quái không bị cắt đột ngột ở mép màn hình.
  G.monsterOnScreen = function (m, strict) {
    var c = G.cam, v = G.view, t = m.type, up, side;
    if (strict) { return m.x >= c.x && m.x <= c.x + v.w && m.y >= c.y && m.y <= c.y + v.h; }
    up = t.h * m.s + 40;
    side = Math.max(60, (t.sheet ? t.sheet.fw * t.sheet.scale * 0.5 : 40) * m.s + 20, m.r * 2.2);
    return m.x > c.x - side && m.x < c.x + v.w + side && m.y > c.y - 30 && m.y < c.y + v.h + up;
  };

  // số khung của một hành động: ghi trong frames, nếu bỏ trống thì tự tính từ chiều rộng ảnh
  function frameCount(S, an) { return an.frames || Math.max(1, Math.floor(an.e.img.naturalWidth / S.fw)); }

  // chọn hành động theo trạng thái quái; hành động thiếu (hoặc ảnh chưa nạp) thì lùi về hành động kế tiếp trong danh sách
  function pickAnim(S, m) {
    var A = S.anims, want, i;
    if (m.atkAnim > 0) { want = ['attack', 'idle']; }
    else if (m.hurtT > 0) { want = ['hurt', 'idle']; }
    else if (m.moving) { want = (m.state === 'chase' || m.state === 'return') ? ['run', 'walk', 'idle'] : ['walk', 'idle']; }
    else { want = ['idle', 'walk']; }
    for (i = 0; i < want.length; i++) { if (A[want[i]] && A[want[i]].e.ok) { return want[i]; } }
    return null;
  }

  // vẽ khung f của hành động an (gốc toạ độ là chân quái). Hình có nhiều hàng hướng thì chọn hàng theo m.dir, hình chỉ một hàng thì lật theo m.face
  function blit(S, an, f, m) {
    var row = S.rows ? (S.rows[m.dir || 'down'] || 0) : 0, sm = ctx.imageSmoothingEnabled, sc = S.scale, fl = S.rows ? 1 : m.face * S.facing;
    ctx.imageSmoothingEnabled = false;                                         // giữ nét pixel, không làm mờ
    if (fl < 0) { ctx.save(); ctx.scale(-1, 1); }
    ctx.drawImage(an.e.img, f * S.fw, row * S.fh, S.fw, S.fh, -S.ax * sc, -S.ay * sc, S.fw * sc, S.fh * sc);
    if (fl < 0) { ctx.restore(); }
    ctx.imageSmoothingEnabled = sm;
  }

  function drawSheet(t, m, now) {
    var S = t.sheet, name = pickAnim(S, m), an, n, f;
    if (!name) { return false; }
    an = S.anims[name]; n = frameCount(S, an);
    if (name === 'attack') { f = Math.floor((1 - m.atkAnim / ATK_ANIM) * n); }
    else if (name === 'hurt') { f = Math.floor((1 - m.hurtT / HURT_ANIM) * n); }
    else { f = Math.floor(now / 1000 * an.fps + m.ph * 3); }
    blit(S, an, Math.min(n - 1, Math.max(0, f)) % n, m);
    return true;
  }

  // xác quái đang chạy animation chết (chỉ quái có hành động death). Trả về thời gian hiện xác, hoặc 0 nếu không có.
  function corpseDur(m) {
    var S = m.type.sheet, a = S && S.anims.death;
    if (!a || !a.e.ok || !(m.deadAge >= 0)) { return 0; }
    var d = S.deathDur || 1.2;
    return m.deadAge < d ? d : 0;
  }
  G.corpseVisible = function (m) { return !!(m.dead && corpseDur(m)); };

  function drawCorpse(m) {
    var S = m.type.sheet, an = S.anims.death, d = corpseDur(m), n = frameCount(S, an), p = Math.min(1, m.deadAge / (d * 0.7)), fade = d * 0.75;
    ctx.save(); ctx.translate(m.x, m.y);
    if (m.deadAge > fade) { ctx.globalAlpha = Math.max(0, 1 - (m.deadAge - fade) / (d - fade)); }
    ctx.scale(m.s, m.s);
    blit(S, an, Math.min(n - 1, Math.floor(p * n)), m);
    ctx.restore();
  }

  // render.js gọi hàm này theo thứ tự xa tới gần, cùng với cây, nhà và nhân vật
  G.drawMonster = function (m, now) {
    if (m.dead) { if (corpseDur(m)) { drawCorpse(m); } return; }
    var t = m.type, z = Z[m.z], im = t._img, ty, pulse = 0.5 + 0.5 * Math.sin(now / 420 + m.ph), txt = 'Lv ' + m.lv + ' ' + (m.name || t.name), w, col = m.boss ? '#ff4d4d' : z.color;
    // vòng sáng dưới chân và quầng sáng sau lưng (màu của vùng) để quái nổi hẳn lên khỏi cảnh vật
    ctx.fillStyle = col; ctx.globalAlpha = 0.20;
    ctx.beginPath(); ctx.ellipse(m.x, m.y + 2, m.r * 2.0, m.r * 0.85, 0, 0, 6.2832); ctx.fill();
    ctx.beginPath(); ctx.ellipse(m.x, m.y - t.h * m.s * 0.45, m.r * 1.25, t.h * m.s * 0.62, 0, 0, 6.2832); ctx.fill();
    ctx.globalAlpha = 0.55 + 0.3 * pulse; ctx.strokeStyle = col; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(m.x, m.y + 2, m.r * (1.5 + 0.25 * pulse), m.r * (0.62 + 0.1 * pulse), 0, 0, 6.2832); ctx.stroke();
    ctx.globalAlpha = 1;
    if (G.target === m) {                                       // vòng trắng dưới chân con quái đang bị đánh
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.globalAlpha = 0.9;
      ctx.beginPath(); ctx.ellipse(m.x, m.y + 2, m.r * 1.9, m.r * 0.8, 0, 0, 6.2832); ctx.stroke(); ctx.globalAlpha = 1;
    }
    var sheetOk = !!(t.sheet && pickAnim(t.sheet, m));          // hình nhiều khung đã nạp xong (hình có sẵn bóng nên khỏi vẽ bóng)
    if (!sheetOk) { shadow(m.x, m.y + 2, m.r * 1.15, m.r * 0.45); }
    var lx = 0;
    if (m.atkAnim > 0) { lx = Math.sin(m.atkAnim / ATK_ANIM * Math.PI) * 10 * m.face; }   // lao tới khi ra đòn
    ctx.save(); ctx.translate(m.x + lx, m.y);
    if (m.hurtT > 0 && !sheetOk) { ctx.globalAlpha = 0.6; }
    ctx.save(); ctx.scale((sheetOk ? 1 : m.face) * m.s, m.s);                        // hình nhiều khung tự lo hướng trái phải nên không lật ở đây
    if (sheetOk) { drawSheet(t, m, now); }
    else if (im && im.complete && im.naturalWidth) { ctx.drawImage(im, -(t.w || 48) / 2, -(t.h || 48), t.w || 48, t.h || 48); }
    else if (t.draw) { t.draw(ctx, m, now); }
    ctx.restore(); ctx.globalAlpha = 1;
    // huy hiệu tên + cấp và thanh máu phía trên đầu
    ty = -t.h * m.s - 10;
    ctx.font = '700 12px "Chakra Petch", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (m._txt !== txt) { m._txt = txt; m._txtW = ctx.measureText(txt).width + 14; }   // đo chữ một lần, không đo lại mỗi khung hình
    w = m._txtW;
    ctx.fillStyle = 'rgba(8,12,22,0.82)'; ctx.fillRect(-w / 2, ty - 22, w, 17);
    ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.strokeRect(-w / 2, ty - 22, w, 17);
    ctx.fillStyle = '#fff'; ctx.fillText(txt, 0, ty - 13);
    var bw = m.boss ? 120 : 48, hf = Math.max(0, m.hp / m.maxHp);
    ctx.fillStyle = 'rgba(8,12,22,0.85)'; ctx.fillRect(-bw / 2 - 1, ty - 3, bw + 2, 8);
    ctx.fillStyle = '#e0483c'; ctx.fillRect(-bw / 2, ty - 2, bw * hf, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(-bw / 2, ty - 2, bw * hf, 2);
    ctx.textBaseline = 'alphabetic';
    ctx.restore();
  };
})(window.Game);
