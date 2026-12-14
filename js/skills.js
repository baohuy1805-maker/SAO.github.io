/*
  KỸ NĂNG (không dùng mana, chỉ có hồi chiêu) VÀ HIỆU ỨNG (buff / debuff)
  - G.SKILLS: bảng kỹ năng { tên, độ hiếm, hồi chiêu (giây), ... }. Thêm kỹ năng mới: thêm 1 dòng ở đây + 1 biểu tượng ở ui-skills.js.
  - ch.skills: 4 kỹ năng đang gắn vào 4 ô (phím 1, 2, 3, 4). G.setSkill(ô, id) gán (trùng thì hai ô đổi chỗ), G.moveSkill(ô, +1/-1) đổi thứ tự. Lưu qua G.saveGame('skills').
  - G.useSkill(ô): dùng kỹ năng; G.skillCd(id): số giây còn hồi.
  - Hiệu ứng: G.buffs (danh sách đang dính), G.addBuff(id, giây), G.buffMul('atk' | 'spd') (nhân vào sát thương / tốc độ chạy), G.clearBuffs().
    Quái đánh trúng có thể gây debuff lên người chơi (G.rollDebuff, theo loại quái); Băng Trảm làm quái chậm, Nộ Long Trảm làm quái chảy máu.
*/
(function (G) {
  'use strict';
  var P = G.P, ch = G.char, C = G.CFG;
  G.RARITY_SK = [{ name: 'Thường', color: '#b8c4d6' }, { name: 'Hiếm', color: '#4da3ff' }, { name: 'Sử Thi', color: '#b86bff' }, { name: 'Huyền Thoại', color: '#ffb23a' }];
  G.SKILLS = {
    cham_gio:  { name: 'Chém Gió',     rar: 0, cd: 5,  r: 125, mult: 1.5, desc: 'Chém vòng quanh người, gây 150% sát thương.' },
    luot_gio:  { name: 'Lướt Gió',     rar: 1, cd: 8,  dash: 240, self: ['haste', 3], desc: 'Lướt nhanh về phía đang đi, bất tử 0.5 giây, chạy nhanh 3 giây.' },
    bang_tram: { name: 'Băng Trảm',    rar: 2, cd: 9,  r: 155, mult: 1.6, slow: 3, desc: 'Chém băng quanh người, gây 160% sát thương và làm chậm quái 3 giây.' },
    no_long:   { name: 'Nộ Long Trảm', rar: 3, cd: 14, r: 170, mult: 2.8, bleed: 4, self: ['rage', 5], desc: 'Chém lửa gây 280% sát thương, quái chảy máu 4 giây, bản thân tăng công 5 giây.' }
  };
  G.SKILL_IDS = Object.keys(G.SKILLS);

  // chuẩn hóa dữ liệu kỹ năng từ bản lưu (id lạ hoặc trùng thì thay bằng mặc định)
  (function sanitize() {
    var def = ['luot_gio', 'bang_tram', 'no_long', 'cham_gio'], out = [], i, id;
    for (i = 0; i < 4; i++) { id = ch.skills[i]; if (!G.SKILLS[id] || out.indexOf(id) >= 0) { id = def.filter(function (d) { return out.indexOf(d) < 0; })[0]; } out.push(id); }
    ch.skills = out;
  })();

  // ---------- hồi chiêu ----------
  var cd = {};
  G.skillCd = function (id) { return cd[id] || 0; };
  G.setSkill = function (i, id) {
    if (!(i >= 0 && i < 4) || !G.SKILLS[id]) { return false; }
    var j = ch.skills.indexOf(id); if (j >= 0 && j !== i) { ch.skills[j] = ch.skills[i]; }
    ch.skills[i] = id; G.saveGame('skills'); return true;
  };
  G.moveSkill = function (i, d) {
    var j = i + d; if (j < 0 || j > 3) { return false; }
    var t = ch.skills[i]; ch.skills[i] = ch.skills[j]; ch.skills[j] = t; G.saveGame('skills'); return true;
  };

  // ---------- buff / debuff ----------
  var BD = G.BUFF_DEFS = {
    rage:  { name: 'Tăng Công', good: true,  atk: 1.25, glyph: 'A' },
    haste: { name: 'Tăng Tốc',  good: true,  spd: 1.35, glyph: 'T' },
    slow:  { name: 'Làm Chậm',  good: false, spd: 0.7,  glyph: 'C' },
    bleed: { name: 'Chảy Máu',  good: false, tick: 1,   glyph: 'M' },
    weak:  { name: 'Suy Yếu',   good: false, atk: 0.8,  glyph: 'Y' }
  };
  var buffs = G.buffs = [];
  G.addBuff = function (id, sec) {
    var b, i; if (!BD[id]) { return; }
    for (i = 0; i < buffs.length; i++) { if (buffs[i].id === id) { buffs[i].t = Math.max(buffs[i].t, sec); buffs[i].d = Math.max(buffs[i].d, sec); return; } }
    buffs.push({ id: id, t: sec, d: sec, tick: 1 });
  };
  G.clearBuffs = function () { buffs.length = 0; };
  G.buffMul = function (key) { var m = 1, i; for (i = 0; i < buffs.length; i++) { if (BD[buffs[i].id][key]) { m *= BD[buffs[i].id][key]; } } return m; };
  // quái đánh trúng: có xác suất gây debuff theo loại (Slime: chậm, Sói: chảy máu, Oan hồn: suy yếu, Quỷ và Boss: ngẫu nhiên)
  G.rollDebuff = function (m) {
    var z = m.boss ? 4 : m.z, pick = ['slow', 'bleed', 'weak'], id;
    if (Math.random() > (m.boss ? 0.3 : 0.18)) { return; }
    id = z <= 2 ? pick[z] : pick[Math.floor(Math.random() * 3)];
    G.addBuff(id, id === 'bleed' ? 4 : 3);
    if (G.floatText) { G.floatText(P.x, P.y - 62, BD[id].name, '#d9a6ff', 12); }
  };

  G.updateSkills = function (dt) {
    var k, i, b, s;
    for (k in cd) { if (cd[k] > 0) { cd[k] = Math.max(0, cd[k] - dt); } }
    for (i = buffs.length - 1; i >= 0; i--) {
      b = buffs[i]; b.t -= dt;
      if (b.id === 'bleed') {
        b.tick -= dt;
        if (b.tick <= 0) { b.tick = 1; s = G.stats(); ch.hp = Math.max(1, ch.hp - Math.max(1, Math.round(s.maxHp * 0.02))); G.floatText(P.x, P.y - 46, '-' + Math.max(1, Math.round(s.maxHp * 0.02)), '#d23a2e', 13); }
      }
      if (b.t <= 0) { buffs.splice(i, 1); }
    }
  };

  // ---------- dùng kỹ năng ----------
  function inRange(r) {
    var L = G.monsters, i, m, out = [];
    for (i = 0; i < L.length; i++) {
      m = L[i]; if (m.dead || Math.abs(m.x - P.x) > r + 60 || Math.abs(m.y - P.y) > r + 60) { continue; }
      if (G.dist(m.x, m.y, P.x, P.y) - m.r < r) { out.push(m); }
    }
    return out;
  }
  G.useSkill = function (i) {
    var id = ch.skills[i], S = G.SKILLS[id], hit, j, m, dx, dy, k, inp = G.input, tot = 0;
    if (!S || P.dead) { return false; }
    if (cd[id] > 0) { return false; }
    if (G.safeAt(P.x, P.y) && !S.dash) { G.floatText(P.x, P.y - 46, 'Vùng an toàn', '#7fe8ff', 13); return false; }
    cd[id] = S.cd;
    if (S.dash) {                                                       // Lướt Gió: đi nhanh theo hướng đang bấm (không bấm thì theo hướng nhìn)
      dx = P.face; dy = 0;
      var kx = (inp.keys.d || inp.keys.arrowright ? 1 : 0) - (inp.keys.a || inp.keys.arrowleft ? 1 : 0), ky = (inp.keys.s || inp.keys.arrowdown ? 1 : 0) - (inp.keys.w || inp.keys.arrowup ? 1 : 0);
      if (kx || ky) { k = Math.hypot(kx, ky); dx = kx / k; dy = ky / k; } else if (inp.joy.active && inp.joy.mag > 0) { dx = inp.joy.vx; dy = inp.joy.vy; }
      G.fxs.push({ x: P.x, y: P.y, t: 0, d: 0.3, r: 40 });
      for (j = 0; j < S.dash; j += 12) { P.x += dx * 12; P.y += dy * 12; G.collide(P, P.r); }
      if (Math.abs(dx) > 0.1) { P.face = dx > 0 ? 1 : -1; }
      P.invul = Math.max(P.invul || 0, 0.5);
      G.fxs.push({ x: P.x, y: P.y, t: 0, d: 0.3, r: 40 });
    } else {
      G.fxs.push({ x: P.x, y: P.y - 10, t: 0, d: 0.35, r: S.r });
      hit = inRange(S.r);
      for (j = 0; j < hit.length; j++) {
        m = hit[j]; tot += G.playerStrike(m, S.mult, true);
        if (S.slow) { m.slowT = S.slow; }
        if (S.bleed && !m.dead) { m.bleedT = S.bleed; m.bleedTick = 1; m.bleedDmg = Math.max(1, Math.round(G.stats().atk * 0.4)); }
      }
      if (!hit.length) { G.floatText(P.x, P.y - 46, S.name, SKC(S), 13); }
    }
    if (S.self) { G.addBuff(S.self[0], S.self[1]); }
    return true;
  };
  function SKC(S) { return G.RARITY_SK[S.rar].color; }
  window.addEventListener('keydown', function (e) {
    var n = +e.key, k = e.key.toLowerCase();
    if (e.ctrlKey || e.altKey || e.metaKey) { return; }
    if (n >= 1 && n <= 4) { G.useSkill(n - 1); }
    else if (k === 'q') { G.useQuick(0); if (G.updateInvHud) { G.updateInvHud(); } }
    else if (k === 'e') { G.useQuick(1); if (G.updateInvHud) { G.updateInvHud(); } }
    else if (e.key === ' ') { e.preventDefault(); G.attackNow(); }
  });
})(window.Game);
