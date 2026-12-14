/*
  CHIẾN ĐẤU: người chơi tự đánh quái ở gần, quái đánh lại, số sát thương bay lên, gục và hồi sinh.
  - G.updateCombat(dt): mỗi khung hình. Người chơi TỰ ĐỘNG đánh con quái gần nhất trong tầm (CFG.COMBAT.REACH) theo tốc độ đánh (G.stats().atkSpd).
    Mỗi đòn: sát thương = atk +-10%, chí mạng (tỷ lệ stats.crit) nhân stats.critDmg. Chính xác dùng chung với chí mạng nên không có đòn trượt.
  - G.hurtPlayer(dmg, từ_quái): quái gọi khi ra đòn. Né (stats.eva) thì không mất máu, không thì trừ máu sau khi giảm theo phòng thủ (stats.reduce).
  - Máu về 0: gục, mất một phần kinh nghiệm, hồi sinh đầy máu ở làng (bất tử ngắn).
  - Đứng trong Trụ Nước Thánh: không đánh và không bị đánh.
  - G.floatText(x, y, chữ, màu, cỡ): chữ bay lên (sát thương, hồi máu...). G.target: con quái đang bị đánh.
  Quái ra đòn và hành vi đuổi nằm ở monsters.js.
*/
(function (G) {
  'use strict';
  var C = G.CFG, CB = C.COMBAT, P = G.P, ch = G.char, fl = G.floaters = [], atkT = 0;
  G.target = null; G.god = false;

  G.floatText = function (x, y, txt, color, size) {
    if (fl.length > 60) { fl.shift(); }
    fl.push({ x: x + (Math.random() - 0.5) * 14, y: y, t: 0, d: 0.9, txt: txt, c: color || '#fff', s: size || 14 });
  };

  G.drawFloaters = function () {
    var ctx = G.gfx.ctx, i, f, p;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.85)';
    for (i = 0; i < fl.length; i++) {
      f = fl[i]; p = f.t / f.d;
      ctx.globalAlpha = p < 0.7 ? 1 : (1 - p) / 0.3;
      ctx.font = '700 ' + Math.round(f.s * (p < 0.15 ? 1 + (0.15 - p) * 3 : 1)) + 'px "Chakra Petch", system-ui, sans-serif';
      ctx.strokeText(f.txt, f.x, f.y - p * 34); ctx.fillStyle = f.c; ctx.fillText(f.txt, f.x, f.y - p * 34);
    }
    ctx.globalAlpha = 1;
  };

  // quái đánh người chơi
  G.hurtPlayer = function (atk, from) {
    var s = G.stats();
    if (P.dead || P.invul > 0 || G.god) { return; }
    if (Math.random() < s.eva) { G.floatText(P.x, P.y - 46, 'Né!', '#7fe8ff', 16); return; }
    var dmg = Math.max(1, Math.round(atk * (0.9 + Math.random() * 0.2) * (1 - s.reduce)));
    ch.hp -= dmg;
    if (from && G.rollDebuff) { G.rollDebuff(from); }                 // quái có thể gây Làm Chậm / Chảy Máu / Suy Yếu (skills.js)
    G.floatText(P.x, P.y - 46, '-' + dmg, '#ff6a5a', 17);
    P.hurtT = 0.2;
    if (ch.hp <= 0) { die(from); }
  };

  function die(from) {
    var lost = Math.round(ch.xp * CB_loss());
    ch.xp -= lost; ch.hp = G.stats().maxHp;
    G.fxs.push({ x: P.x, y: P.y, t: 0, d: 0.6, r: 70 });
    G.goHub();
    P.invul = CB.INVUL; G.target = null; if (G.clearBuffs) { G.clearBuffs(); }
    G.saveChar();
    if (G.bannerMsg) { G.bannerMsg('BẠN ĐÃ GỤC', 'Hồi sinh ở làng', lost ? 'Mất ' + lost + ' kinh nghiệm' : (from && from.boss ? 'Boss quá mạnh, hãy cày thêm' : 'Cày thêm rồi quay lại'), '#ff6a5a', 2600); }
  }
  function CB_loss() { return C.PLAYER.DEATH_XP_LOSS || 0; }

  function nearest() {
    var L = G.monsters, i, m, d, best = null, bd = 1e9, rr;
    for (i = 0; i < L.length; i++) {
      m = L[i];
      if (m.dead || Math.abs(m.x - P.x) > 140 || Math.abs(m.y - P.y) > 140) { continue; }
      d = G.dist(m.x, m.y, P.x, P.y); rr = d - m.r - P.r;
      if (rr < CB.REACH && d < bd) { bd = d; best = m; }
    }
    return best;
  }

  // một đòn của người chơi lên quái m; mult = hệ số sát thương (đánh thường 1, kỹ năng lớn hơn). Có chí mạng, Tăng Công / Suy Yếu, hút máu.
  G.playerStrike = function (m, mult, noFace) {
    var s = G.stats(), crit = Math.random() < s.crit, bm = G.buffMul ? G.buffMul('atk') : 1;
    var dmg = Math.max(1, Math.round(s.atk * bm * (mult || 1) * (1 - CB.DMG_VAR + Math.random() * 2 * CB.DMG_VAR) * (crit ? s.critDmg : 1)));
    G.fxs.push({ x: m.x, y: m.y - 14, t: 0, d: 0.18, r: crit ? 34 : 22 });
    if (!noFace && Math.abs(m.x - P.x) > 1) { P.face = m.x > P.x ? 1 : -1; }
    P.atkAt = performance.now();                           // bắt đầu animation ra đòn; quay mặt về phía quái (hướng 4 phía)
    if (!noFace) { P.dir = Math.abs(m.y - P.y) > Math.abs(m.x - P.x) ? (m.y > P.y ? 'down' : 'up') : (m.x > P.x ? 'right' : 'left'); }
    G.damageMonster(m, dmg, crit);
    if (s.leech > 0) {                                      // hút máu (đá Hút máu)
      var hl = Math.max(1, Math.round(dmg * s.leech));
      if (ch.hp < s.maxHp) { G.healPlayer(hl); G.floatText(P.x, P.y - 40, '+' + hl, '#ff7a8a', 12); }
    }
    return dmg;
  };
  G.nearestMonster = nearest;
  // nút ĐÁNH THƯỜNG / phím Space: đánh ngay nếu đủ nhịp (dùng chung nhịp với đánh tự động)
  G.attackNow = function () {
    if (P.dead || G.safeAt(P.x, P.y) || atkT > 0) { return false; }
    var m = nearest(); if (!m) { return false; }
    atkT = 1 / G.stats().atkSpd; G.playerStrike(m, 1); return true;
  };

  G.updateCombat = function (dt) {
    var s = G.stats(), m;
    for (var q = fl.length - 1; q >= 0; q--) { fl[q].t += dt; if (fl[q].t >= fl[q].d) { fl.splice(q, 1); } }
    if (P.invul > 0) { P.invul -= dt; }
    if (P.hurtT > 0) { P.hurtT -= dt; }
    if (atkT > 0) { atkT -= dt; }
    if (G.updateSkills) { G.updateSkills(dt); }
    if (G.safeAt(P.x, P.y)) { G.target = null; return; }
    m = nearest(); G.target = m;
    if (m && atkT <= 0 && ch.opt.auto) { atkT = 1 / s.atkSpd; G.playerStrike(m, 1); }
  };
})(window.Game);
