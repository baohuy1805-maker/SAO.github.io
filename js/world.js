/*
  THẾ GIỚI: các vật thể trên bản đồ và va chạm
  - Game.props: danh sách cây, đá, nhà, đèn lồng, biển chỉ đường, giếng, dừa, tre, gà, trâu, cổng làng của Thôn Tân Thủ, trụ đá hang boss, hồ nước.
    Mỗi vật có tọa độ (x, y), bán kính va chạm (cr), loại (k) và vùng (z, 0 đến 3) để vẽ đúng màu u tối.
  - Game.flowers: hoa trang trí (không chặn đường), màu hoa theo vùng.
  - Game.collide(e, r): đẩy một nhân vật/quái ra khỏi vật cản và giữ trong rìa map.
  Số cây, đá, hoa tự tăng theo diện tích map (map càng rộng càng nhiều).
  Muốn thêm nhà, đổi mật độ cây, thêm vật cản mới thì sửa ở file này.
*/
(function (G) {
  'use strict';
  var C = G.CFG, W = C.W, H = C.H, HUB = C.HUB, PONDS = C.PONDS, BOSS = C.BOSS, Z = C.ZONES;
  var dist = G.dist, clamp = G.clamp;

  var props = [], flowers = [];
  
  (function genWorld() {
    var r = G.mkRng(2024), i, a, tries = 0;

    // suối nguồn (vùng an toàn): đổi độ lệch trong config ra tọa độ thật; G.safeAt dùng cho quái và giao diện
    var SR = C.SPRINGS.R;
    // chọn ngẫu nhiên (theo hạt giống của nhân vật) COUNT[khu] ô trong SLOTS, các trụ cách nhau ít nhất MIN_GAP
    G.SPRINGS = [];
    (function pickSprings() {
      var rs = G.mkRng(G.worldSeed || 1), z, k, pool, cand, j, tmp, n, ok, s;
      for (z = 0; z < 4; z++) {
        pool = C.SPRINGS.SLOTS.filter(function (q) { return q[0] === z; });
        for (j = pool.length - 1; j > 0; j--) { k = Math.floor(rs() * (j + 1)); tmp = pool[j]; pool[j] = pool[k]; pool[k] = tmp; }   // xáo trộn
        n = 0;
        for (j = 0; j < pool.length && n < C.SPRINGS.COUNT[z]; j++) {
          cand = { x: HUB.x + pool[j][1], y: HUB.y + pool[j][2], r: SR, z: z };
          ok = G.SPRINGS.every(function (o) { return dist(o.x, o.y, cand.x, cand.y) >= C.SPRINGS.MIN_GAP; });
          if (ok) { G.SPRINGS.push(cand); n++; }
        }
        for (j = 0; j < pool.length && n < C.SPRINGS.COUNT[z]; j++) {        // không đủ thì nới khoảng cách để vẫn đủ số trụ
          cand = { x: HUB.x + pool[j][1], y: HUB.y + pool[j][2], r: SR, z: z };
          if (!G.SPRINGS.some(function (o) { return o.x === cand.x && o.y === cand.y; })) { G.SPRINGS.push(cand); n++; }
        }
      }
      G.SPRINGS.forEach(function (sp, i) { sp.id = i; });
    })();
    // trụ gần nhất (để chỉ đường trên màn hình và bản đồ nhỏ)
    G.nearestSpring = function (x, y) {
      var L = G.SPRINGS, k, d, best = null, bd = 1e12;
      for (k = 0; k < L.length; k++) { d = dist(x, y, L[k].x, L[k].y); if (d < bd) { bd = d; best = L[k]; } }
      return best ? { sp: best, d: bd } : null;
    };
    G.safeAt = function (x, y, extra) {
      var L = G.SPRINGS, k, e = extra || 0;
      for (k = 0; k < L.length; k++) { if (dist(x, y, L[k].x, L[k].y) < SR + e) { return L[k]; } }
      return null;
    };
    function nearSpring(x, y, m) { return !!G.safeAt(x, y, m - SR); }

    // lưới băm: chia map thành ô nhỏ 80 pixel để kiểm tra "có vật nào quá gần" thật nhanh
    var BS = 80, buckets = {};
    function add(o) {
      props.push(o);
      if (o.k === 'pond') { return; }
      var key = Math.floor(o.x / BS) + ',' + Math.floor(o.y / BS);
      (buckets[key] || (buckets[key] = [])).push(o);
    }
    function tooClose(x, y, m) {
      var bx = Math.floor(x / BS), by = Math.floor(y / BS), i, j, k, list;
      for (i = -1; i <= 1; i++) {
        for (j = -1; j <= 1; j++) {
          list = buckets[(bx + i) + ',' + (by + j)];
          if (!list) { continue; }
          for (k = 0; k < list.length; k++) {
            if (dist(x, y, list[k].x, list[k].y) < m) { return true; }
          }
        }
      }
      return false;
    }

    // ---------- THÔN TÂN THỦ (số liệu ở CFG.VILLAGE) ----------
    // pol(góc độ, khoảng cách): đổi sang tọa độ thế giới, tính từ tâm hồ
    function pol(deg, d) {
      var t = deg * Math.PI / 180;
      return { x: HUB.x + Math.cos(t) * d, y: HUB.y + Math.sin(t) * d };
    }
    var V = C.VILLAGE, p;

    // hồ nước ở chính giữa (chặn đường; hình vẽ và hoạt ảnh nằm ở village.js)
    add({ x: HUB.x, y: HUB.y, cr: V.LAKE.r * 0.9, k: 'pond', s: 1, v: 0, z: 0 });

    // công trình: sy là độ cao dùng để xếp thứ tự vẽ (chân tường nằm thấp hơn tâm 34 pixel)
    var BCR = { house: 42, tavern: 56, smith: 46, church: 54 };
    V.BUILDINGS.forEach(function (b, n) {
      p = pol(b[1], b[2]);
      add({ x: p.x, y: p.y, sy: p.y + 34 * b[4], cr: BCR[b[0]], k: b[0], s: b[4], v: b[3], ph: n * 1.7, z: 0 });
    });
    function each(list, make) { (list || []).forEach(function (w, n) { var q = pol(w[0], w[1]), o = make(q, n); o.x = q.x; o.y = q.y; o.z = 0; if (!o.s) { o.s = 1; } if (!o.ph) { o.ph = n * 1.9; } o.v = o.v || n; add(o); }); }
    each(V.WINDMILL, function (q) { return { k: 'windmill', cr: 34, sy: q.y + 34 }; });
    each(V.BARN, function (q) { return { k: 'barn', cr: 54, sy: q.y + 34 }; });
    each(V.STALLS, function (q) { return { k: 'stall', cr: 17 }; });
    each(V.CARTS, function (q) { return { k: 'cart', cr: 16 }; });
    each(V.WELL, function (q) { return { k: 'well', cr: 22 }; });
    each(V.HAY, function (q, n) { return { k: 'hay', cr: 20, s: 0.9 + (n % 3) * 0.1 }; });
    each(V.BARRELS, function (q) { return { k: 'barrel', cr: 8 }; });
    each(V.OAKS, function (q, n) { return { k: 'oak', cr: 14, s: 0.9 + (n % 3) * 0.14 }; });
    each(V.APPLES, function (q) { return { k: 'apple', cr: 12 }; });
    each(V.POPLARS, function (q, n) { return { k: 'poplar', cr: 8, s: 0.95 + (n % 2) * 0.15 }; });
    each(V.SHEEP, function (q) { return { k: 'sheep', cr: 11 }; });
    each(V.COWS, function (q) { return { k: 'cow', cr: 22 }; });
    each(V.CHICKENS, function (q) { return { k: 'chicken', cr: 0 }; });
    each(V.SCARECROWS, function (q) { return { k: 'scarecrow', cr: 0 }; });

    // 8 cột đèn đường quanh hồ
    for (i = 0; i < 8; i++) {
      p = pol(22.5 + 45 * i, 150);
      add({ x: p.x, y: p.y, cr: 6, k: 'lamp', s: 1, v: 0, ph: i, z: 0 });
    }

    // cổng thành ở 4 đầu đường: 2 tháp đá có va chạm, hai cổng Bắc Nam có thêm xà ngang
    [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(function (d) {
      var gx = HUB.x + d[0] * V.GATES, gy = HUB.y + d[1] * V.GATES, px = d[1] !== 0 ? 60 : 0, py = d[0] !== 0 ? 60 : 0;
      add({ x: gx - px, y: gy - py, cr: 15, k: 'pillar', s: 1, v: 0, ph: gx, z: 0 });
      add({ x: gx + px, y: gy + py, cr: 15, k: 'pillar', s: 1, v: 1, ph: gy, z: 0 });
      if (d[1] !== 0) { add({ x: gx, y: gy, sy: gy + 0.5, cr: 0, k: 'beam', s: 1, v: 0, z: 0 }); }
    });

    // 4 cột chỉ đường (mũi tên gỗ, không có chữ) ở rìa làng, mũi tên chỉ ra ngoài
    [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(function (d, n) {
      add({
        x: HUB.x + d[0] * 340 + (d[1] !== 0 ? 58 : 0),
        y: HUB.y + d[1] * 340 + (d[0] !== 0 ? -58 : 0),
        cr: 7, k: 'signpost', dir: n, s: 1, v: 0, z: 0
      });
    });

    // 4 trụ đá quanh hang boss
    for (i = 0; i < 4; i++) {
      a = (45 + 90 * i) * Math.PI / 180;
      add({ x: BOSS.x + Math.cos(a) * (BOSS.r - 30), y: BOSS.y + Math.sin(a) * (BOSS.r - 30), cr: 12, k: 'obelisk', s: 1, v: 0, z: 3 });
    }

    // hồ nước (chặn đường, hình vẽ nằm ở render.js)
    PONDS.forEach(function (p) {
      add({ x: p.x, y: p.y, cr: p.r * 0.9, k: 'pond', s: 1, v: 0, z: G.zoneIndexAt(p.x, p.y) });
    });

    // ---------- thiên nhiên: cây, đá tảng, bụi, nấm, khúc gỗ, xương, pha lê, tàn tích ----------
    // Số lượng mỗi vùng = dens (config.js) x diện tích vùng, nên càng ra ngoài càng thưa.
    // grove() tạo ra những cụm rừng rậm xen kẽ bãi trống cho tự nhiên.
    function grove(x, y) {
      var u = Math.sin(x / 520 + 1.1) * Math.sin(y / 610 + 2.3), w = Math.sin((x + y) / 900 + 0.5);
      return clamp(0.5 + 0.35 * u + 0.25 * w, 0, 1);
    }
    var AREAM = Z.map(function (zz, k) { var o = zz.to * 2, n = k ? Z[k - 1].to * 2 : 0; return (o * o - n * n) / 1e6; });
    AREAM[0] -= Math.PI * V.R * V.R / 1e6;                       // trừ phần đất của làng
    var caps = Z.map(function (zz, k) { return Math.round(zz.dens * AREAM[k]); }), cnt = [0, 0, 0, 0], open = 4;
    // trọng số loại vật theo vùng (số càng lớn càng hay gặp)
    var KW = [
      { tree: 60, boulder: 8, rock: 8, bush: 10, mushroom: 6, stump: 3, log: 2 },
      { tree: 45, boulder: 10, rock: 10, bush: 6, mushroom: 5, stump: 4, log: 3, ruin: 1 },
      { tree: 30, boulder: 12, rock: 12, bush: 3, mushroom: 5, stump: 5, log: 4, bones: 3, crystal: 2, ruin: 2 },
      { tree: 18, boulder: 14, rock: 12, bush: 1, mushroom: 3, stump: 4, log: 3, bones: 8, crystal: 6, ruin: 3 }
    ];
    function pickKind(z) {
      var w = KW[z], tot = 0, k, t;
      for (k in w) { tot += w[k]; }
      t = r() * tot;
      for (k in w) { t -= w[k]; if (t <= 0) { return k; } }
      return 'tree';
    }
    var TWO_PI = Math.PI * 2;
    while (tries < 3000000 && open > 0) {
      tries++;
      var x = 40 + r() * (W - 80), y = 40 + r() * (H - 80), z = G.zoneIndexAt(x, y);
      if (cnt[z] >= caps[z]) { continue; }
      if (dist(x, y, HUB.x, HUB.y) < V.R + 20) { continue; }
      if (dist(x, y, BOSS.x, BOSS.y) < BOSS.r + 120) { continue; }
      if (r() > 0.2 + grove(x, y)) { continue; }
      var kind = pickKind(z), big = kind === 'tree' || kind === 'boulder';
      if (G.nearRoad(x, y, big ? 74 : 56)) { continue; }
      if (G.nearPond(x, y, 40) || nearSpring(x, y, 130)) { continue; }
      if (tooClose(x, y, kind === 'boulder' ? 62 : (kind === 'tree' ? 50 : 30))) { continue; }
      var sc = 0.8 + r() * 0.45, hh = z, ob = { x: x, y: y, cr: 0, k: kind, s: sc, v: r(), h: z, z: z };
      if (kind === 'tree') {
        if (r() < 0.22) { hh = Math.min(3, z + 1); } else if (z > 0 && r() < 0.15) { hh = z - 1; }
        ob.h = hh; ob.cr = 14; ob.sp = r() < 0.28 ? 1 : 0;                 // sp 1 là cây thông
      } else if (kind === 'boulder') {
        ob.s = 1.3 + r() * 0.9; ob.cr = 17 * ob.s;
        add(ob);
        for (i = 0; i < 2; i++) {                                           // vài hòn đá nhỏ quanh đá tảng
          a = r() * TWO_PI;
          add({ x: x + Math.cos(a) * 26 * ob.s, y: y + Math.sin(a) * 18 * ob.s, cr: 11, k: 'rock', s: 0.55 + r() * 0.35, v: r(), h: z, z: z });
        }
        cnt[z]++; if (cnt[z] >= caps[z]) { open--; }
        continue;
      } else if (kind === 'rock') { ob.cr = 13;
      } else if (kind === 'bush') { ob.cr = 11;
      } else if (kind === 'stump') { ob.cr = 9;
      } else if (kind === 'log') { ob.cr = 14;
      } else if (kind === 'crystal') { ob.cr = 10; ob.s = 0.8 + r() * 0.7;
      } else if (kind === 'ruin') { ob.cr = 12; }
      add(ob);
      cnt[z]++; if (cnt[z] >= caps[z]) { open--; }
    }

    // quanh hang boss: vòng pha lê tím và xương
    for (i = 0; i < 12; i++) {
      a = i * TWO_PI / 12 + 0.2;
      add({ x: BOSS.x + Math.cos(a) * (BOSS.r + 75), y: BOSS.y + Math.sin(a) * (BOSS.r + 75), cr: 10, k: 'crystal', s: 1 + r() * 0.6, v: r(), h: 3, z: 3 });
      if (i % 2) { add({ x: BOSS.x + Math.cos(a + 0.2) * (BOSS.r + 110), y: BOSS.y + Math.sin(a + 0.2) * (BOSS.r + 110), cr: 0, k: 'bones', s: 1, v: r(), h: 3, z: 3 }); }
    }

    // suối nguồn: bồn nước chặn đường (cr 50) và 4 trụ đá quanh bồn
    G.SPRINGS.forEach(function (sp) {
      add({ x: sp.x, y: sp.y, sy: sp.y + 14, cr: 50, k: 'spring', s: 1, v: 0, h: 0, z: G.zoneIndexAt(sp.x, sp.y) });
      [[-74, -38], [74, -38], [-74, 40], [74, 40]].forEach(function (d) {
        add({ x: sp.x + d[0], y: sp.y + d[1], cr: 6, k: 'springp', s: 1, v: 0, h: 0, z: 0 });
      });
    });

    // ---------- cỏ và vết trên mặt đất (không chặn đường), chia ô 300 pixel để vẽ nhanh ----------
    var GB = 300, grassB = {}, decalB = {};
    function put(map, o) {
      var key = Math.floor(o.x / GB) + ',' + Math.floor(o.y / GB);
      (map[key] || (map[key] = [])).push(o);
    }
    function groundOK(x, y, roadM) {
      return dist(x, y, HUB.x, HUB.y) >= V.R && dist(x, y, BOSS.x, BOSS.y) >= BOSS.r + 20 &&
        !G.nearRoad(x, y, roadM) && !G.nearPond(x, y, 10) && !nearSpring(x, y, 120);
    }
    // bụi cỏ: vùng 1 cao xanh tốt, vùng 4 thấp và khô cháy
    var gcaps = Z.map(function (zz, k) { return Math.round(zz.grassDens * AREAM[k]); }), gcnt = [0, 0, 0, 0], gopen = 4, GH = [13, 11, 9, 6];
    tries = 0;
    while (tries < 3000000 && gopen > 0) {
      tries++;
      var gx = r() * W, gy = r() * H, gz = G.zoneIndexAt(gx, gy);
      if (gcnt[gz] >= gcaps[gz]) { continue; }
      if (r() > 0.35 + grove(gy, gx)) { continue; }
      if (!groundOK(gx, gy, 48)) { continue; }
      put(grassB, { x: gx, y: gy, z: gz, h: GH[gz] * (0.7 + r() * 0.6), c: r() < 0.5 ? 0 : 1, n: 3 + Math.floor(r() * 3), v: r() });
      gcnt[gz]++; if (gcnt[gz] >= gcaps[gz]) { gopen--; }
    }
    // vết trên đất: rêu (vùng 1), lá rụng (vùng 2), vũng nước (vùng 3), nứt đất có lửa âm ỉ (vùng 4)
    var dcaps = Z.map(function (zz, k) { return Math.round(10 * AREAM[k]); }), dcnt = [0, 0, 0, 0], dopen = 4, DK = ['moss', 'leaves', 'puddle', 'crack'];
    tries = 0;
    while (tries < 1500000 && dopen > 0) {
      tries++;
      var dx = r() * W, dy = r() * H, dz = G.zoneIndexAt(dx, dy);
      if (dcnt[dz] >= dcaps[dz]) { continue; }
      if (!groundOK(dx, dy, 60)) { continue; }
      put(decalB, { x: dx, y: dy, z: dz, k: DK[dz], s: 0.7 + r() * 0.8, v: r() });
      dcnt[dz]++; if (dcnt[dz] >= dcaps[dz]) { dopen--; }
    }
    G.GB = GB; G.grassB = grassB; G.decalB = decalB;
    G.propBuckets = buckets; G.propBS = BS;
    G.bigProps = props.filter(function (o) { return o.k === 'pond'; });

    // hoa (màu theo vùng)
    var maxFlowers = Math.round(600 * (W * H) / (3200 * 3200) * 0.35);   // thưa hơn một chút cho nhẹ máy
    tries = 0;
    while (tries < maxFlowers * 10 && flowers.length < maxFlowers) {
      tries++;
      var fx = r() * W, fy = r() * H;
      if (dist(fx, fy, HUB.x, HUB.y) < V.R) { continue; }
      if (dist(fx, fy, BOSS.x, BOSS.y) < BOSS.r + 20) { continue; }
      if (G.nearRoad(fx, fy, 44) || G.nearPond(fx, fy, 14) || nearSpring(fx, fy, 110)) { continue; }
      var pal = Z[G.zoneIndexAt(fx, fy)].flowers;
      flowers.push({ x: fx, y: fy, c: pal[Math.floor(r() * pal.length)] });
    }
    flowers.sort(function (a, b) { return a.y - b.y; });   // xếp theo y để khi vẽ chỉ duyệt đúng dải đang thấy
  })();

  G.props = props;
  G.flowers = flowers;

  // đẩy e (có x, y) ra khỏi mọi vật cản, r là bán kính của e
  // đẩy vật e (bán kính r) ra khỏi các vật cản; chỉ xét vật ở các ô lưới xung quanh nên rất nhanh
  function pushOut(e, r, o) {
    var dx = e.x - o.x, dy = e.y - o.y, rr = r + o.cr;
    if (dx === 0 && dy === 0) { dy = 0.01; }   // đứng đúng tâm vật cản thì đẩy xuống dưới
    if (Math.abs(dx) > rr || Math.abs(dy) > rr) { return; }
    var d2 = dx * dx + dy * dy;
    if (d2 < rr * rr) {
      var d = Math.sqrt(d2) || 0.01;
      e.x = o.x + dx / d * rr;
      e.y = o.y + dy / d * rr;
    }
  }
  G.collide = function (e, r) {
    var BS = G.propBS, B = G.propBuckets, bx = Math.floor(e.x / BS), by = Math.floor(e.y / BS), i, j, k, list;
    for (i = -1; i <= 1; i++) {
      for (j = -1; j <= 1; j++) {
        list = B[(bx + i) + ',' + (by + j)];
        if (!list) { continue; }
        for (k = 0; k < list.length; k++) { if (list[k].cr) { pushOut(e, r, list[k]); } }
      }
    }
    for (k = 0; k < G.bigProps.length; k++) { pushOut(e, r, G.bigProps[k]); }   // hồ nước và ao (to hơn 1 ô lưới)
    e.x = clamp(e.x, r, W - r);
    e.y = clamp(e.y, r, H - r);
  };

})(window.Game);
