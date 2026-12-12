/*
  NGOẠI HÌNH VÀ THÚ CƯỠI (logic + hình vẽ nhân vật)
  Dữ liệu các món và độ hiếm: js/config-cosmetics.js (CFG.COSMETICS). Dữ liệu người chơi: G.char.cos = { own: {hair:[id], face:[], skin:[], mount:[]}, wear: {hair, face, skin, mount}, pity, pulls }.
  Hàm chính:
    G.cosList(loại) / G.cosItem(loại, id)   danh sách món / tra 1 món (loại: 'hair' | 'face' | 'skin' | 'mount')
    G.cosHas(loại, id)  G.cosWear(loại, id)  có món chưa / mặc món (id = null để bỏ, dùng cho thú cưỡi)
    G.cosBonus()        tổng chỉ số cộng nhẹ từ ngoại hình đang mặc (G.stats() dùng)
    G.cosRoll(loại|null, bắt_buộc_hiếm)  quay 1 lần bằng 1 Đá May Mắn: trả về { cat, item, isNew, gold } hoặc { err }
    G.cosRollMany(loại|null, n)           quay n lần liên tiếp (n lần chắc chắn có ít nhất 1 món từ TEN_MIN_RARITY)
    G.drawAvatar(ctx, x, y, o)            vẽ nhân vật (cả thú cưỡi). o: { face, mv, phase, bob, look } (look không có thì lấy đang mặc)
  Mọi thay đổi gọi G.statsChanged() để tính lại chỉ số và lưu.
*/
(function (G) {
  'use strict';
  var C = G.CFG, CS = C.COSMETICS, TAU = Math.PI * 2;
  function CH() { return G.char; }          // G.char được tạo sau file này nên lấy khi cần

  G.cosList = function (cat) { return CS[cat] || []; };
  G.cosItem = function (cat, id) { var L = CS[cat] || [], i; for (i = 0; i < L.length; i++) { if (L[i].id === id) { return L[i]; } } return null; };
  G.cosHas = function (cat, id) { return CH().cos.own[cat].indexOf(id) >= 0; };
  G.cosWear = function (cat, id) {
    if (id && !G.cosHas(cat, id)) { return false; }
    if (!id && cat !== 'mount') { return false; }
    CH().cos.wear[cat] = id || null; G.statsChanged(); return true;
  };
  G.cosBonus = function () {
    var o = { str: 0, vit: 0, agi: 0, dex: 0, hp: 0, atk: 0, def: 0, spd: 0, aspd: 0, eva: 0, leech: 0 }, k, it, c, b;
    for (c in CH().cos.wear) {
      it = CH().cos.wear[c] && G.cosItem(c, CH().cos.wear[c]);
      if (it && it.bonus) { for (k in it.bonus) { o[k] += it.bonus[k]; } }
    }
    return o;
  };
  G.cosLook = function () {
    var w = CH().cos.wear;
    return { hair: G.cosItem('hair', w.hair), face: G.cosItem('face', w.face), skin: G.cosItem('skin', w.skin), mount: w.mount ? G.cosItem('mount', w.mount) : null };
  };

  // ---------- quay bằng Đá May Mắn ----------
  function pickRarity(minR) {
    var R = CS.RATES, tot = 0, i, t;
    for (i = minR || 0; i < R.length; i++) { tot += R[i]; }
    t = Math.random() * tot;
    for (i = minR || 0; i < R.length; i++) { t -= R[i]; if (t <= 0) { return i; } }
    return R.length - 1;
  }
  G.cosRoll = function (cat, minR) {
    if ((CH().mats.lucky || 0) < 1) { return { err: 'Hết Đá May Mắn' }; }
    CH().mats.lucky--;
    var cats = CS.CATS, c = cat || cats[Math.floor(Math.random() * cats.length)].id, r, pool, it, isNew, gold = 0, top = CS.RATES.length - 1;
    CH().cos.pulls++; CH().cos.pity++;
    r = CH().cos.pity >= CS.PITY ? top : pickRarity(minR);
    while (r > 0 && !(pool = CS[c].filter(function (x) { return x.r === r; })).length) { r--; }   // danh mục không có món bậc đó thì hạ bậc
    pool = CS[c].filter(function (x) { return x.r === r; });
    it = pool[Math.floor(Math.random() * pool.length)];
    if (it.r === top) { CH().cos.pity = 0; }
    isNew = !G.cosHas(c, it.id);
    if (isNew) { CH().cos.own[c].push(it.id); } else { gold = CS.DUP_GOLD[it.r]; G.addGold(gold); }
    return { cat: c, item: it, isNew: isNew, gold: gold };
  };
  G.cosRollMany = function (cat, n) {
    if ((CH().mats.lucky || 0) < n) { return { err: 'Cần ' + n + ' Đá May Mắn' }; }
    var out = [], i, best = false, r;
    for (i = 0; i < n; i++) {
      r = G.cosRoll(cat, (i === n - 1 && !best && n >= 10) ? CS.TEN_MIN_RARITY : 0);
      if (r.item.r >= CS.TEN_MIN_RARITY) { best = true; }
      out.push(r);
    }
    G.statsChanged();
    return { list: out };
  };

  // ---------- hình vẽ ----------
  function rr(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }
  function ell(ctx, x, y, a, b, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, a, b, 0, 0, TAU); ctx.fill(); }

  function drawMount(ctx, m, phase, mv, now) {
    // vẽ ở gốc (0,0) là chân, hướng nhìn sang phải (đã lật bên ngoài)
    var k = m.kind, sw = mv ? Math.sin(phase) * 4 : 0, bg = m.body, ac = m.accent, big = k === 'bear' || k === 'drake' ? 1.15 : 1;
    ctx.save(); ctx.scale(big, big);
    if (m.glow) { ctx.fillStyle = 'rgba(255,220,140,0.18)'; ctx.beginPath(); ctx.arc(0, -16, 30, 0, TAU); ctx.fill(); }
    if (k === 'drake') {                                                     // cánh phía sau
      ctx.fillStyle = ac; ctx.globalAlpha = 0.9;
      ctx.beginPath(); ctx.moveTo(-6, -24); ctx.lineTo(-20, -44 + Math.sin(phase * 0.7) * 3); ctx.lineTo(-2, -36); ctx.lineTo(8, -46 + Math.sin(phase * 0.7) * 3); ctx.lineTo(8, -24); ctx.fill(); ctx.globalAlpha = 1;
    }
    // chân sau, thân, chân trước
    rr(ctx, -15, -9, 5, 9 + sw * 0.5, ac); rr(ctx, 9, -9, 5, 9 - sw * 0.5, ac);
    ell(ctx, 0, -17, 22, 10, bg);
    rr(ctx, -9, -9, 5, 9 - sw * 0.5, bg); rr(ctx, 15, -9, 5, 9 + sw * 0.5, bg);
    // đuôi
    ctx.strokeStyle = k === 'wolf' || k === 'tiger' ? ac : (k === 'horse' || k === 'unicorn' || k === 'deer' ? ac : bg); ctx.lineWidth = k === 'wolf' ? 6 : 4;
    ctx.beginPath(); ctx.moveTo(-21, -20); ctx.quadraticCurveTo(-32, -22 + Math.sin(phase) * 3, -30, -10 + sw); ctx.stroke();
    // vằn hổ
    if (k === 'tiger') { ctx.fillStyle = ac; for (var i = -12; i <= 10; i += 7) { ctx.fillRect(i, -26, 2.5, 9); } }
    // cổ + đầu
    ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(14, -22); ctx.lineTo(22, -36); ctx.lineTo(30, -32); ctx.lineTo(22, -14); ctx.fill();
    var hx = 27, hy = -33;
    ell(ctx, hx, hy, 9, 6.5, bg);
    if (k === 'horse' || k === 'unicorn' || k === 'deer') { ell(ctx, hx + 8, hy + 2, 5, 4, bg); }
    if (k === 'wolf' || k === 'tiger') { ell(ctx, hx + 8, hy + 2, 5, 3.5, bg); }
    if (k === 'bear') { ell(ctx, hx + 7, hy + 2, 4.5, 3.5, ac); ell(ctx, hx - 3, hy - 6, 3, 3, bg); }
    if (k === 'boar') { ell(ctx, hx + 8, hy + 2, 5, 4, ac); rr(ctx, hx + 6, hy + 4, 3, 5, '#f4efe0'); }
    // tai, sừng, bờm
    if (k === 'wolf' || k === 'tiger') { ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(hx - 3, hy - 5); ctx.lineTo(hx - 1, hy - 13); ctx.lineTo(hx + 3, hy - 6); ctx.fill(); }
    if (k === 'horse' || k === 'unicorn') { ctx.strokeStyle = ac; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(14, -34); ctx.quadraticCurveTo(18, -42, 24, -40); ctx.stroke(); }
    if (k === 'unicorn') { ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.moveTo(hx + 1, hy - 5); ctx.lineTo(hx + 5, hy - 20); ctx.lineTo(hx + 5, hy - 5); ctx.fill(); }
    if (k === 'deer') { ctx.strokeStyle = ac; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(hx, hy - 5); ctx.lineTo(hx - 2, hy - 17); ctx.moveTo(hx - 2, hy - 12); ctx.lineTo(hx + 4, hy - 16); ctx.moveTo(hx + 1, hy - 5); ctx.lineTo(hx + 5, hy - 16); ctx.stroke(); }
    if (k === 'drake') {
      ctx.fillStyle = ac; ctx.beginPath(); ctx.moveTo(hx - 2, hy - 5); ctx.lineTo(hx - 6, hy - 14); ctx.lineTo(hx + 2, hy - 6); ctx.fill();
      ctx.beginPath(); ctx.moveTo(hx + 3, hy - 5); ctx.lineTo(hx + 4, hy - 14); ctx.lineTo(hx + 7, hy - 5); ctx.fill();
      if (Math.sin(phase * 0.5) > 0.8) { ell(ctx, hx + 14, hy + 1, 4, 2.5, 'rgba(255,150,40,0.8)'); }
    }
    ell(ctx, hx + 3, hy - 1.5, 1.6, 1.6, k === 'drake' ? '#ffe24a' : '#16181f');
    ctx.restore();
  }

  function drawHair(ctx, h, bob, face) {
    var c = h.color, st = h.style;
    if (h.glow) { ctx.fillStyle = c; ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.arc(0, -31 - bob, 13, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
    if (st === 'long') { rr(ctx, -9, -34 - bob, 4, 18, c); rr(ctx, 5, -34 - bob, 4, 18, c); }
    if (st === 'pony') { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(-9 * face, -29 - bob, 3, 7, 0.3 * face, 0, TAU); ctx.fill(); }
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, -34 - bob, 8.5, Math.PI, TAU); ctx.fill();
    rr(ctx, face > 0 ? 1 : -5, -34 - bob, 4, 3, c);
    if (st === 'spiky') { ctx.beginPath(); ctx.moveTo(-8, -35 - bob); ctx.lineTo(-6, -45 - bob); ctx.lineTo(-2, -37 - bob); ctx.lineTo(1, -47 - bob); ctx.lineTo(4, -37 - bob); ctx.lineTo(8, -44 - bob); ctx.lineTo(8, -35 - bob); ctx.fill(); }
  }

  // o: { face (1 | -1), mv, phase, look, now }
  G.drawAvatar = function (ctx, x, y, o) {
    var L = o.look || G.cosLook(), mv = o.mv, face = o.face || 1, ph = o.phase || 0, now = o.now || 0, mount = L.mount;
    var lift = mount ? 17 : 0, bob = mv ? Math.abs(Math.sin(ph)) * (mount ? 1 : 2) : 0, sw = mv ? Math.sin(ph) * 4 : 0;
    ctx.save(); ctx.translate(x, y);
    if (mount) { ctx.save(); ctx.scale(face, 1); drawMount(ctx, mount, ph, mv, now); ctx.restore(); }
    ctx.translate(0, -lift);
    var skin = L.skin.color;
    // chân (cưỡi thú thì hai chân gập hai bên thân thú)
    ctx.fillStyle = '#223049';
    if (mount) { ctx.fillRect(-7, -9, 5, 9); ctx.fillRect(2, -9, 5, 9); }
    else { ctx.fillRect(-6, -8, 5, 8 + sw * 0.5); ctx.fillRect(1, -8, 5, 8 - sw * 0.5); }
    rr(ctx, -8, -23 - bob, 16, 16, '#2f6fbf'); rr(ctx, -8, -23 - bob, 16, 5, 'rgba(255,255,255,0.14)');
    if (L.skin.glow) { ctx.fillStyle = 'rgba(255,215,106,0.3)'; ctx.beginPath(); ctx.arc(0, -31 - bob, 12, 0, TAU); ctx.fill(); }
    ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(0, -31 - bob, 8, 0, TAU); ctx.fill();
    rr(ctx, -8 - 1, -17 - bob, 3, 5, skin); rr(ctx, 6, -17 - bob, 3, 5, skin);   // bàn tay
    drawHair(ctx, L.hair, bob, face);
    // khuôn mặt: mắt, miệng, vết
    var f = L.face, ex = face > 0 ? 1.5 : -1.5;
    if (f.glow) { ctx.fillStyle = f.eye; ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(ex + 3 * face, -31 - bob, 4, 0, TAU); ctx.arc(ex - 1 * face, -31 - bob, 4, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
    rr(ctx, ex - 1.5 * face - 1, -32 - bob, 2, 3, f.eye); rr(ctx, ex + 3 * face - 1, -32 - bob, 2, 3, f.eye);
    ctx.strokeStyle = '#5a2e22'; ctx.lineWidth = 1;
    ctx.beginPath();
    if (f.mouth === 'smile') { ctx.arc(ex + 1 * face, -28.5 - bob, 2.2, 0.15, Math.PI - 0.15); }
    else if (f.mouth === 'grin') { ctx.arc(ex + 1 * face, -29 - bob, 3, 0.1, Math.PI - 0.1); }
    else { ctx.moveTo(ex - 1, -27 - bob); ctx.lineTo(ex + 3, -27 - bob); }
    ctx.stroke();
    if (f.mark === 'scar') { ctx.strokeStyle = '#8a3a3a'; ctx.beginPath(); ctx.moveTo(ex - 3 * face, -34 - bob); ctx.lineTo(ex + 1 * face, -26 - bob); ctx.stroke(); }
    if (f.mark === 'blush') { ctx.fillStyle = 'rgba(255,110,120,0.45)'; ctx.fillRect(ex - 4 * face - 1, -29 - bob, 3, 2); }
    ctx.restore();
  };
})(window.Game);
