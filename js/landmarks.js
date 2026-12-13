/*
  ĐIỂM NHẬN DIỆN TỪNG KHU (Bước 10)
  Mỗi điểm nhấn là một cụm có tổ chức (nền đất, hàng rào, nhà, vật dụng) chứ không phải vật rải rời:
    camp       trại lữ khách: lều quanh đống lửa, thùng gỗ                      (Khu 1, 2)
    farm       nông trại: nhà, ruộng lúa có hàng rào, rơm, bù nhìn, cừu         (Khu 1)
    pasture    bãi chăn thả: chuồng rào có cừu và bò                             (Khu 1)
    lumber     trại đốn củi: nhà gỗ, củi chồng, gốc cây, lều                     (Khu 2)
    mine       mỏ quặng: mỏm quặng có mạch sáng, đá, đèn, lều thợ mỏ            (Khu 2)
    stones     vòng đá cổ quanh tinh thể                                         (Khu 2)
    graveyard  nghĩa địa: bia mộ xếp hàng sau hàng rào, cây chết, tường đổ       (Khu 3)
    ruins      tàn tích đổ nát có xương                                           (Khu 3)
    obelisks   vòng trụ đen phát sáng đỏ                                          (Khu 3, 4)
    totems     bãi cột xương trên nền đất cháy                                    (Khu 4)
    approach   tường thành đổ và cột xương hai bên đường lên hang Boss           (Khu 4)
  Danh sách vị trí ở CFG.LANDMARKS: [loại, x, y]. File này chỉ dựng vật thể, hàm gọi từ world.js.
  Nền đất (G.plots) được vẽ ở biomes.js.
*/
(function (G) {
  'use strict';
  var C = G.CFG, BOSS = C.BOSS, TAU = Math.PI * 2;

  // env: { add, keep, r, plots }
  G.buildLandmarks = function (env) {
    var add = env.add, keep = env.keep, r = env.r, plots = env.plots, zoneAt = G.zoneIndexAt;

    // hàng rào hình chữ nhật (cx, cy, rộng, cao), có chừa một lối đi ở giữa cạnh dưới
    function fenceRect(cx, cy, w, h, z) {
      var seg = 110, i, n, x;
      [[-1], [1]].forEach(function (sd) {                                   // cạnh trên và cạnh dưới
        n = Math.round(w / seg);
        for (i = 0; i < n; i++) {
          x = cx - w / 2 + (i + 0.5) * w / n;
          if (sd[0] === 1 && Math.abs(x - cx) < 70) { continue; }           // lối vào
          add({ x: x, y: cy + sd[0] * h / 2, cr: 0, k: 'fence', len: w / n, ang: 0, s: 1, v: 0, z: z });
        }
      });
      n = Math.round(h / seg);
      [-1, 1].forEach(function (sd) {                                       // hai cạnh bên (dọc, vẽ như cọc xoay 90 độ)
        for (i = 0; i < n; i++) { add({ x: cx + sd * w / 2, y: cy - h / 2 + (i + 0.5) * h / n, cr: 0, k: 'fence', len: h / n, ang: Math.PI / 2, s: 1, v: 0, z: z }); }
      });
    }
    function scatter(n, cx, cy, rad, make) {
      for (var i = 0; i < n; i++) { var a = r() * TAU, d = Math.sqrt(r()) * rad; make(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.75, i); }
    }

    (C.LANDMARKS || []).forEach(function (L, n) {
      var kind = L[0], lx = L[1], ly = L[2], z = zoneAt(lx, ly), j, a, s;
      if (kind === 'camp') {
        plots.push({ t: 'dirt', x: lx, y: ly + 10, w: 190, h: 120, rot: 0 });
        add({ x: lx, y: ly, sy: ly + 4, cr: 7, k: 'campfire', s: 1, v: 0, ph: n, z: z });
        for (j = 0; j < 3; j++) { a = -0.4 + j * 2.1; add({ x: lx + Math.cos(a) * 84, y: ly + Math.sin(a) * 54 - 8, sy: ly + Math.sin(a) * 54 + 14, cr: 22, k: 'tent', s: 1, v: (n * 0.3 + j * 0.34) % 1, z: z }); }
        add({ x: lx + 54, y: ly + 44, cr: 8, k: 'barrel', s: 1, v: 0, z: z }); add({ x: lx - 48, y: ly + 40, cr: 8, k: 'barrel', s: 1, v: 0.5, z: z });
        keep(lx, ly, 200);
      } else if (kind === 'farm') {
        plots.push({ t: 'dirt', x: lx - 60, y: ly, w: 230, h: 150, rot: 0 });
        plots.push({ t: 'field', x: lx + 190, y: ly + 40, w: 250, h: 160, rot: 0 });
        plots.push({ t: 'field', x: lx - 10, y: ly + 210, w: 250, h: 130, rot: 0 });
        add({ x: lx - 90, y: ly - 30, sy: ly - 30 + 34 * 0.85, cr: 38, k: 'house', s: 0.85, v: n % 3, ph: n, z: z });
        fenceRect(lx + 190, ly + 40, 280, 190, z); fenceRect(lx - 10, ly + 210, 280, 160, z);
        for (j = 0; j < 3; j++) { add({ x: lx + 60 + j * 34, y: ly - 50 + (j % 2) * 10, cr: 9, k: 'hay', s: 1, v: j / 3, z: z }); }
        add({ x: lx + 190, y: ly + 40, cr: 0, k: 'scarecrow', s: 1, v: 0, ph: n, z: z });
        for (j = 0; j < 3; j++) { add({ x: lx - 30 + j * 42, y: ly + 218 + (j % 2) * 14, cr: 0, k: 'sheep', s: 1, v: j, ph: j * 2 + n, z: z }); }
        add({ x: lx - 150, y: ly + 40, cr: 14, k: 'apple', s: 1, v: 0.3, ph: n, z: z }); add({ x: lx - 175, y: ly - 60, cr: 14, k: 'oak', s: 1, v: 0.6, ph: n, z: z });
        keep(lx + 40, ly + 90, 380);
      } else if (kind === 'pasture') {
        plots.push({ t: 'meadow', x: lx, y: ly, w: 420, h: 280, rot: 0 });
        fenceRect(lx, ly, 380, 250, z);
        for (j = 0; j < 5; j++) { add({ x: lx - 130 + j * 66, y: ly + (j % 2 ? 30 : -30), cr: 0, k: 'sheep', s: 1, v: j, ph: j * 1.3, z: z }); }
        add({ x: lx - 70, y: ly + 70, cr: 0, k: 'cow', s: 1, v: 0, ph: 1, z: z }); add({ x: lx + 90, y: ly - 70, cr: 0, k: 'cow', s: 1, v: 1, ph: 2, z: z });
        add({ x: lx + 150, y: ly + 100, cr: 9, k: 'hay', s: 1, v: 0.4, z: z });
        keep(lx, ly, 280);
      } else if (kind === 'lumber') {
        plots.push({ t: 'dirt', x: lx, y: ly, w: 300, h: 200, rot: 0 });
        add({ x: lx - 80, y: ly - 20, sy: ly - 20 + 34 * 0.8, cr: 36, k: 'house', s: 0.8, v: 0, ph: n, z: z });
        add({ x: lx + 90, y: ly + 20, sy: ly + 34, cr: 22, k: 'tent', s: 1, v: 0.4, z: z });
        add({ x: lx + 40, y: ly + 70, sy: ly + 74, cr: 7, k: 'campfire', s: 1, v: 0, ph: n, z: z });
        for (j = 0; j < 3; j++) { add({ x: lx - 150 + j * 60, y: ly + 92 - (j % 2) * 8, cr: 16, k: 'woodpile', s: 1, v: 0, z: z }); }
        scatter(7, lx, ly, 240, function (x, y) { add({ x: x, y: y, cr: 9, k: 'stump', s: 1, v: r(), h: z, z: z }); });
        scatter(3, lx, ly, 210, function (x, y) { add({ x: x, y: y, cr: 14, k: 'log', s: 1, v: r(), h: z, z: z }); });
        keep(lx, ly, 330);
      } else if (kind === 'mine') {
        plots.push({ t: 'rock', x: lx, y: ly, w: 320, h: 210, rot: 0 });
        for (j = 0; j < 5; j++) { a = j * TAU / 5 + 0.4; s = 1 + r() * 0.5; add({ x: lx + Math.cos(a) * 100, y: ly + Math.sin(a) * 66, cr: 20 * s, k: 'ore', s: s, v: r(), ph: j, col: ['#7fd0ff', '#ffd76a', '#9df0a8'][j % 3], z: z }); }
        add({ x: lx, y: ly, sy: ly + 4, cr: 7, k: 'campfire', s: 1, v: 0, ph: n, z: z });
        add({ x: lx - 150, y: ly + 50, sy: ly + 64, cr: 22, k: 'tent', s: 1, v: 0.7, z: z });
        add({ x: lx + 160, y: ly + 40, cr: 8, k: 'barrel', s: 1, v: 0.2, z: z });
        add({ x: lx + 60, y: ly + 110, cr: 6, k: 'lamp', s: 1, v: 0, ph: n, z: z });
        for (j = 0; j < 3; j++) { add({ x: lx - 120 + j * 90, y: ly - 110 + (j % 2) * 14, cr: 17, k: 'boulder', s: 1.2, v: r(), h: z, z: z }); }
        keep(lx, ly, 280);
      } else if (kind === 'stones') {
        plots.push({ t: 'ring', x: lx, y: ly, w: 300, h: 220, rot: 0 });
        for (j = 0; j < 8; j++) { a = j * TAU / 8; s = 1.25 + r() * 0.3; add({ x: lx + Math.cos(a) * 130, y: ly + Math.sin(a) * 100, cr: 17 * s, k: 'boulder', s: s, v: r(), h: z, z: z }); }
        add({ x: lx, y: ly, cr: 11, k: 'crystal', s: 1.3, v: r(), h: z, z: z });
        keep(lx, ly, 200);
      } else if (kind === 'graveyard') {
        plots.push({ t: 'grave', x: lx, y: ly, w: 420, h: 300, rot: 0 });
        fenceRect(lx, ly, 400, 280, z);
        for (j = 0; j < 12; j++) { add({ x: lx - 150 + (j % 4) * 100, y: ly - 70 + Math.floor(j / 4) * 70, cr: 8, k: 'tomb', s: 1, v: r(), z: z }); }
        for (j = 0; j < 3; j++) { a = j * 2.1 + 0.5; add({ x: lx + Math.cos(a) * 250, y: ly + Math.sin(a) * 170, cr: 14, k: 'tree', s: 1, v: r(), h: 3, sp: 0, z: z }); }
        add({ x: lx + 160, y: ly - 190, cr: 12, k: 'ruin', s: 1.4, v: r(), h: z, z: z }); add({ x: lx - 160, y: ly - 190, cr: 12, k: 'ruin', s: 1.3, v: r(), h: z, z: z });
        keep(lx, ly, 330);
      } else if (kind === 'ruins') {
        plots.push({ t: 'rock', x: lx, y: ly, w: 360, h: 240, rot: 0 });
        scatter(10, lx, ly, 170, function (x, y) { add({ x: x, y: y, cr: 12, k: 'ruin', s: 1 + r() * 0.5, v: r(), h: z, z: z }); });
        scatter(4, lx, ly, 190, function (x, y) { add({ x: x, y: y, cr: 0, k: 'bones', s: 1, v: r(), h: z, z: z }); });
        keep(lx, ly, 240);
      } else if (kind === 'obelisks') {
        plots.push({ t: 'ash', x: lx, y: ly, w: 360, h: 250, rot: 0 });
        for (j = 0; j < 6; j++) { a = j * TAU / 6 + 0.3; add({ x: lx + Math.cos(a) * 160, y: ly + Math.sin(a) * 120, cr: 12, k: 'obelisk', s: 1, v: 0, z: 3 }); }
        for (j = 0; j < 4; j++) { a = j * TAU / 4; add({ x: lx + Math.cos(a) * 70, y: ly + Math.sin(a) * 52, cr: 10, k: 'crystal', s: 1 + r() * 0.6, v: r(), h: 3, z: 3 }); }
        keep(lx, ly, 240);
      } else if (kind === 'totems') {
        plots.push({ t: 'ash', x: lx, y: ly, w: 440, h: 300, rot: 0 });
        for (j = 0; j < 7; j++) { a = j * TAU / 7; add({ x: lx + Math.cos(a) * 170, y: ly + Math.sin(a) * 115, cr: 8, k: 'totem', s: 1, v: 0, ph: j, z: 3 }); }
        scatter(5, lx, ly, 100, function (x, y) { add({ x: x, y: y, cr: 0, k: 'bones', s: 1, v: r(), h: 3, z: 3 }); });
        add({ x: lx, y: ly, cr: 10, k: 'crystal', s: 1.6, v: 0.3, h: 3, z: 3 });
        keep(lx, ly, 290);
      }
    });

    // đoạn đường cuối lên hang Boss: tường thành đổ và cột xương hai bên, trên nền tro
    plots.push({ t: 'ash', x: BOSS.x, y: BOSS.y + BOSS.r + 900, w: 560, h: 1500, rot: 0 });
    for (var k2 = 0; k2 < 7; k2++) {
      var wy = BOSS.y + BOSS.r + 500 + k2 * 230;
      [-1, 1].forEach(function (sd) {
        if (k2 % 2 === 0) { add({ x: BOSS.x + sd * 235, y: wy, cr: 13, k: 'ruin', s: 1.5, v: r(), h: 3, z: 3 }); }
        else { add({ x: BOSS.x + sd * 235, y: wy, cr: 8, k: 'totem', s: 1, v: 0, ph: k2 + sd, z: 3 }); }
      });
    }
  };
})(window.Game);
