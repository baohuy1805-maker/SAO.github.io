/*
  GIAO DIỆN CHIẾN ĐẤU: nút ĐÁNH THƯỜNG, 4 nút kỹ năng (3 xếp vòng cung + 1 ở hàng dưới, phím 1 đến 4), hàng buff/debuff dưới thanh mục tiêu, thẻ đồng đội mẫu,
  bảng Kỹ năng (nút ≡ hoặc phím V: gán và sắp xếp thứ tự), bảng Cài đặt (nút bánh răng).
  Logic kỹ năng và hiệu ứng: skills.js. Hai ô vật phẩm Q, E: ui-inv.js.
  Đồng đội hiện là THẺ MẪU để xem bố cục (PARTY_DEMO bên dưới, tắt được trong Cài đặt), chưa có chức năng thật.
*/
(function (G) {
  'use strict';
  var $ = G.$, ch = G.char, C = G.CFG, quick = $('quick');
  var CLOSE = '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';

  // ---------- biểu tượng ----------
  var ICON = {
    atk: '<svg viewBox="0 0 32 32" width="100%" height="100%"><path d="M7 25l14-14 4-6 2 2-6 4-14 14z" fill="#dfe8f5" stroke="#0b0f1a" stroke-width="1.5" stroke-linejoin="round"/><path d="M5 22l5 5M4 28l4-4" stroke="#c9a15a" stroke-width="3" stroke-linecap="round"/></svg>',
    cham_gio: '<svg viewBox="0 0 32 32" width="100%" height="100%"><path d="M4 22c6-14 18-16 25-10-8-2-16 2-25 10z" fill="#bfeaff" stroke="#0b0f1a" stroke-width="1.5" stroke-linejoin="round"/><path d="M6 27c5-6 12-9 20-8" fill="none" stroke="#7fd0ff" stroke-width="2.4" stroke-linecap="round"/></svg>',
    luot_gio: '<svg viewBox="0 0 32 32" width="100%" height="100%"><path d="M5 10h12M2 16h14M6 22h10" stroke="#9fd8ff" stroke-width="2.6" stroke-linecap="round"/><path d="M17 7l11 9-11 9v-6h-3v-6h3z" fill="#ffffff" stroke="#0b0f1a" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    bang_tram: '<svg viewBox="0 0 32 32" width="100%" height="100%"><g stroke="#cfeeff" stroke-width="2.4" stroke-linecap="round"><path d="M16 4v24M5.6 10l20.8 12M5.6 22L26.4 10"/></g><g stroke="#0b0f1a" stroke-width=".8" fill="#7fd0ff"><circle cx="16" cy="16" r="3.2"/></g></svg>',
    no_long: '<svg viewBox="0 0 32 32" width="100%" height="100%"><path d="M16 3c1 6 8 8 8 16a8 8 0 0 1-16 0c0-4 2-6 4-8 0 3 1 4 2 4 1-4-1-7 2-12z" fill="#ff8a2a" stroke="#0b0f1a" stroke-width="1.5" stroke-linejoin="round"/><path d="M16 15c1 3 4 4 4 8a4 4 0 0 1-8 0c0-3 3-4 4-8z" fill="#ffe08a"/></svg>'
  };

  // ---------- nút ĐÁNH THƯỜNG + 3 kỹ năng ----------
  var atkB = document.createElement('button'); atkB.type = 'button'; atkB.className = 'qs atk'; atkB.setAttribute('aria-label', 'Đánh thường (phím Space)');
  atkB.innerHTML = '<span class="in"><span class="ic">' + ICON.atk + '</span></span><span class="lab"><b>ĐÁNH THƯỜNG</b></span><u class="auto" id="autoChip" role="button" aria-label="Bật tắt tự đánh">AUTO</u>';
  var holdT = null, holdId = null;
  function holdStop(e) { if (holdT && (!e || e.pointerId === holdId)) { clearInterval(holdT); holdT = null; holdId = null; } }
  G.onPress(atkB, function (e) {
    if (e.target.id === 'autoChip') { ch.opt.auto = !ch.opt.auto; G.saveGame('opt'); paintAuto(); return; }
    G.attackNow();
    if (e.pointerId != null && !holdT) {                  // giữ nút thì đánh liên tục (thời gian hồi do attackNow lo)
      holdId = e.pointerId; holdT = setInterval(function () { G.attackNow(); }, 90);
    }
  });
  window.addEventListener('pointerup', holdStop); window.addEventListener('pointercancel', holdStop); window.addEventListener('blur', function () { holdStop(null); });
  quick.appendChild(atkB);
  var sk = [], i;
  for (i = 0; i < 4; i++) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'qs sk s' + i;
    b.innerHTML = '<span class="in"><span class="ic"></span></span><span class="cd"></span><span class="ct"></span><em class="key">' + (i + 1) + '</em>';
    (function (k) { G.onPress(b, function () { G.useSkill(k); }); })(i);
    quick.appendChild(b); sk.push({ el: b, ic: b.firstChild.firstChild, cd: b.children[1], ct: b.children[2], id: null });
  }
  function paintAuto() { var c = $('autoChip'); c.textContent = ch.opt.auto ? 'AUTO' : 'TAY'; c.classList.toggle('off', !ch.opt.auto); }
  paintAuto();

  function paintSkills() {
    var k, q, id, S, c;
    for (k = 0; k < 4; k++) {
      q = sk[k]; id = ch.skills[k]; S = G.SKILLS[id]; c = G.skillCd(id);
      if (q.id !== id) { q.id = id; q.ic.innerHTML = ICON[id]; q.el.style.setProperty('--rc', G.RARITY_SK[S.rar].color); q.el.setAttribute('aria-label', S.name + ' (phím ' + (k + 1) + ')'); }
      q.cd.style.background = c > 0 ? 'conic-gradient(rgba(6,10,22,0.7) ' + (c / S.cd * 360).toFixed(1) + 'deg, transparent 0)' : 'none';
      q.ct.textContent = c > 0 ? (c >= 10 ? Math.ceil(c) + 's' : c.toFixed(1) + 's') : '';
    }
  }

  // ---------- hàng buff / debuff ----------
  var bRow = $('buffs'), bKey = '', bEls = {};
  function paintBuffs() {
    var L = G.buffs, key = L.map(function (x) { return x.id; }).join(','), i, el, x, t;
    if (key !== bKey) {
      bKey = key; bEls = {}; bRow.innerHTML = '';
      L.forEach(function (x) {
        var d = G.BUFF_DEFS[x.id], e = document.createElement('div');
        e.className = 'bf ' + (d.good ? 'good' : 'bad'); e.innerHTML = '<i>' + d.glyph + '</i><b>' + d.name + '</b><small></small>';
        bRow.appendChild(e); bEls[x.id] = e.lastChild;
      });
    }
    for (i = 0; i < L.length; i++) { x = L[i]; t = bEls[x.id]; if (t) { t.textContent = '(' + Math.max(0, x.t).toFixed(1) + 's)'; } }
  }

  // ---------- thẻ đồng đội mẫu ----------
  var PARTY_DEMO = [
    { n: 'Tuyết Nhi', lv: 1, hp: 410, mx: 520, col: '#a06bff', st: [['G', true]] },
    { n: 'Phong Lam', lv: 1, hp: 380, mx: 480, col: '#6bd06b', st: [] },
    { n: 'Minh Anh',  lv: 1, hp: 120, mx: 450, col: '#e8e8f4', st: [['M', false]] }
  ];
  function paintParty() {
    var pe = $('party'), h = '';
    if (!ch.opt.party) { pe.hidden = true; return; }
    pe.hidden = false;
    PARTY_DEMO.forEach(function (p) {
      var low = p.hp / p.mx < 0.3 || p.st.some(function (s) { return !s[1]; });
      h += '<div class="pc' + (low ? ' warn' : '') + '"><span class="pa" style="--c:' + p.col + '">' + p.n.charAt(0) + '<small>Lv.' + p.lv + '</small></span><div class="pi"><b>' + p.n + '</b><div class="hb hp' + (p.hp / p.mx < 0.3 ? ' low' : '') + '"><span style="width:' + (p.hp / p.mx * 100) + '%"></span><em>HP: ' + p.hp + ' / ' + p.mx + '</em></div></div>' +
        p.st.map(function (s) { return '<span class="ps ' + (s[1] ? 'good' : 'bad') + '">' + s[0] + '</span>'; }).join('') + '</div>';
    });
    pe.innerHTML = h;
  }
  G.paintParty = paintParty; paintParty();

  function loop() { paintSkills(); paintBuffs(); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);

  // ---------- bảng Kỹ năng ----------
  var skp = $('skPanel'), sel = null;
  function skRender() {
    var h = '<div class="sheet" role="dialog" aria-label="Kỹ năng"><div class="phead"><div><small>KỸ NĂNG · KHÔNG CẦN MANA</small><b>Gán và sắp xếp</b></div><button type="button" class="iconbtn" data-act="close" aria-label="Đóng">' + CLOSE + '</button></div>';
    h += '<h3>4 ô đang dùng <small class="hnt">phím 1, 2, 3, 4</small></h3><div class="sks">';
    ch.skills.forEach(function (id, k) {
      var S = G.SKILLS[id], R = G.RARITY_SK[S.rar];
      h += '<div class="skr' + (sel ? ' tgt' : '') + '" data-slot="' + k + '" style="--rc:' + R.color + '"><em>' + (k + 1) + '</em><span class="si">' + ICON[id] + '</span><span class="sn"><b>' + S.name + '</b><small>' + R.name + ' · hồi ' + S.cd + 's</small></span>' +
        '<button type="button" data-mv="' + k + ':-1"' + (k === 0 ? ' disabled' : '') + ' aria-label="Lên">▲</button><button type="button" data-mv="' + k + ':1"' + (k === 3 ? ' disabled' : '') + ' aria-label="Xuống">▼</button></div>';
    });
    h += '</div><h3>Tất cả kỹ năng <small class="hnt">' + (sel ? 'Chạm một ô ở trên để gán ' + G.SKILLS[sel].name : 'Chạm kỹ năng rồi chạm ô để gán') + '</small></h3><div class="sks">';
    G.SKILL_IDS.forEach(function (id) {
      var S = G.SKILLS[id], R = G.RARITY_SK[S.rar], at = ch.skills.indexOf(id);
      h += '<button type="button" class="skr all' + (sel === id ? ' sel' : '') + '" data-pick="' + id + '" style="--rc:' + R.color + '"><span class="si">' + ICON[id] + '</span><span class="sn"><b>' + S.name + (at >= 0 ? ' · ô ' + (at + 1) : '') + '</b><small>' + S.desc + '</small></span></button>';
    });
    h += '</div></div>';
    skp.innerHTML = h;
  }
  function skOpen() { sel = null; skp.hidden = false; skRender(); }
  function skClose() { skp.hidden = true; }
  $('menuBtn').addEventListener('click', function () { if (skp.hidden) { skOpen(); } else { skClose(); } });
  window.addEventListener('keydown', function (e) { var k = e.key.toLowerCase(); if (k === 'v') { $('menuBtn').click(); } else if (k === 'escape') { skClose(); stClose(); } });
  skp.addEventListener('click', function (e) {
    if (e.target === skp) { skClose(); return; }
    var t = e.target.closest ? e.target.closest('button,.skr') : null; if (!t) { return; }
    if (t.getAttribute('data-act') === 'close') { skClose(); return; }
    var mv = t.getAttribute('data-mv'), pk = t.getAttribute('data-pick'), sl = t.getAttribute('data-slot');
    if (mv) { var p = mv.split(':'); G.moveSkill(+p[0], +p[1]); skRender(); }
    else if (pk) { sel = sel === pk ? null : pk; skRender(); }
    else if (sl !== null && sel) { G.setSkill(+sl, sel); sel = null; skRender(); }
  });

  // ---------- bảng Cài đặt ----------
  var stp = $('setPanel');
  function stRender() {
    stp.innerHTML = '<div class="sheet" role="dialog" aria-label="Cài đặt"><div class="phead"><div><small>CÀI ĐẶT</small><b>Tùy chọn</b></div><button type="button" class="iconbtn" data-act="close" aria-label="Đóng">' + CLOSE + '</button></div>' +
      '<div class="tg2"><span><b>Tự động đánh</b><small>Tắt thì chỉ đánh khi bấm nút ĐÁNH THƯỜNG (hoặc phím Space)</small></span><button type="button" class="' + (ch.opt.auto ? 'on' : '') + '" data-opt="auto">' + (ch.opt.auto ? 'BẬT' : 'TẮT') + '</button></div>' +
      '<div class="tg2"><span><b>Thẻ đồng đội mẫu</b><small>Chỉ để xem bố cục, chưa có đồng đội thật</small></span><button type="button" class="' + (ch.opt.party ? 'on' : '') + '" data-opt="party">' + (ch.opt.party ? 'HIỆN' : 'ẨN') + '</button></div>' +
      '<div class="sv"><small>Phím tắt PC: WASD / mũi tên đi · Space đánh · 1 2 3 4 kỹ năng · Q E bình · I túi · C nhân vật · K ngoại hình · V kỹ năng · B nói chuyện NPC</small><div><button type="button" data-act="save">Lưu ngay</button></div></div></div>';
  }
  function stClose() { stp.hidden = true; }
  $('setBtn').addEventListener('click', function () { if (stp.hidden) { stRender(); stp.hidden = false; } else { stClose(); } });
  stp.addEventListener('click', function (e) {
    if (e.target === stp) { stClose(); return; }
    var t = e.target.closest ? e.target.closest('button') : null; if (!t) { return; }
    if (t.getAttribute('data-act') === 'close') { stClose(); }
    else if (t.getAttribute('data-act') === 'save') { G.saveGame('manual'); t.textContent = '✓ Đã lưu'; }
    else if (t.getAttribute('data-opt')) { var k = t.getAttribute('data-opt'); ch.opt[k] = !ch.opt[k]; G.saveGame('opt'); stRender(); paintAuto(); paintParty(); }
  });
})(window.Game);
