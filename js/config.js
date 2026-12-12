/*
  CẤU HÌNH CHUNG
  Các con số chính của game nằm ở đây. Muốn đổi kích thước map, tốc độ chạy,
  vị trí Khu Trung Tâm, đường đi, hồ nước, 4 vùng hay boss thì sửa ở file này.
  Toàn bộ game dùng chung một "hộp" tên là Game, các file khác gắn đồ của mình vào hộp này.
*/
window.Game = window.Game || {};

Game.CFG = {
  // LƯU TIẾN TRÌNH (xem js/storage.js)
  SAVE: {
    KEY: 'thap-tram-tang-save',       // tên ô nhớ trên trình duyệt (đổi tên = mọi người chơi bắt đầu lại từ đầu)
    VERSION: 2,                       // phiên bản định dạng bản lưu
    AUTO_SEC: 5,                      // tự lưu mỗi bao nhiêu giây
    LEGACY_POS: 'thap-tram-tang-v4',  // ô nhớ kiểu cũ, chỉ để gộp lại tiến trình cũ
    LEGACY_CHAR: 'thap-tram-tang-v4-char3'
  },
  W: 14400,                           // chiều rộng bản đồ (pixel)
  H: 14400,                           // chiều cao bản đồ (pixel)
  HUB: { x: 7200, y: 7200, r: 280 },  // Khu Trung Tâm: tọa độ tâm (giữa map) và bán kính
  SPAWN: { x: 7200, y: 7380 },        // chỗ nhân vật xuất hiện lần đầu và khi bấm "Về trung tâm"
  // NHÂN VẬT: cấp độ, điểm chỉ số, máu (xem js/character.js)
  PLAYER: {
    MAX_LV: 100,
    BASE_STAT: 1,         // mỗi chỉ số lúc mới tạo
    START_POINTS: 5,      // điểm tự do tặng lúc đầu để thử
    POINTS_PER_LV: 5,     // mỗi lần lên cấp nhận bao nhiêu điểm tự do
    HP_BASE: 85,          // máu gốc; cấp 1 có 85 + 15 (từ 1 điểm VIT) = 100. Máu tăng theo cấp, VIT và trang bị
    HP_PER_LV: 20,        // máu cộng thêm mỗi cấp
    XP_BASE: 40, XP_POW: 1.7, START_POTS: 5,    // kinh nghiệm cần để lên cấp lv: XP_BASE * lv ^ XP_POW
    DEATH_XP_LOSS: 0.1,   // gục thì mất 10% kinh nghiệm của cấp hiện tại (không tụt cấp); 0 = không mất
    DEBUG: true           // true: hiện nút thử (cộng kinh nghiệm, mặc đồ thử) trong bảng nhân vật. Bản chính thức nhớ đổi thành false
  },

  SPEED: 170,                         // tốc độ chạy (pixel mỗi giây)

  // chia bản đồ thành lưới ô vuông bằng nhau như bàn cờ vua (hiện trên bản đồ nhỏ)
  GRID: {
    N: 8,                             // số ô mỗi chiều (8 x 8 = 64 ô, mỗi ô 1800 x 1800 khi map là 14400)
    CHESS: true                       // true: ký hiệu như cờ vua (cột A đến H từ trái sang phải, hàng 1 ở dưới cùng, hàng 8 ở trên cùng)
  },

  // khung điều khiển mờ hiện ra khi chạm màn hình
  JOY: {
    R: 58,                            // bán kính khung (pixel màn hình): lớn hơn = kéo xa hơn mới chạy hết tốc độ
    DEAD: 8                           // vùng chết ở giữa: kéo ít hơn số này thì nhân vật chưa chạy
  },

  /*
    4 VÙNG xếp thành 4 vòng vuông từ trung tâm ra rìa, mỗi vòng rộng đúng một ô của lưới 8 x 8:
    vùng 1 là 4 ô giữa (D4, E4, D5, E5), vùng 4 là vòng ngoài cùng sát rìa map.
    Vùng càng xa trung tâm thì càng u tối và càng nguy hiểm.
      to         khoảng cách ngoài cùng của vùng, tính từ tâm map (cột hoặc hàng nào xa tâm hơn thì tính cái đó)
      danger     độ khó từ 1 đến 4 (hiện thành sao trên màn hình)
      color      màu chữ của vùng trên màn hình
      mm         màu nền của vùng trên bản đồ nhỏ
      tint       lớp màu phủ lên mặt đất [đỏ, xanh lá, xanh dương, độ đậm từ 0 đến 1], null là không phủ
      tree, hl, trunk, rock, flowers   màu cây (2 màu tán, màu điểm sáng, màu thân), đá và hoa của vùng
      dens       số cây, đá, bụi, nấm... trên mỗi 1 triệu pixel vuông (giảm dần ra ngoài)
      grassDens  số bụi cỏ trên mỗi 1 triệu pixel vuông;  grass  2 màu cỏ của vùng
      monsterLv  cấp quái trong vùng [thấp nhất, cao nhất]
      ai         hành vi quái: mode 'passive' (chỉ phản đòn khi bị đánh), 'aggro' (chủ động đuổi đánh khi người chơi vào aggroR),
                 'swarm' (như aggro nhưng kéo cả bầy trong callR cùng lao vào); giveUp: đuổi xa nhà quá số này thì bỏ cuộc;
                 chaseMul: nhân tốc độ khi đuổi; atkCd: giây giữa 2 đòn
  */
  ZONES: [
    {
      name: 'Đồng Cỏ Bình Yên', to: 1800, danger: 1,
      color: '#6fd08a', mm: '#2e5a38', tint: null,
      tree: ['#325139', '#2c4936'], hl: 'rgba(120,190,110,0.17)', trunk: '#45372b', rock: '#70737b',
      flowers: ['#c6b560', '#cc81a0', '#e0e0e0', '#a38dd1'],
      dens: 60, grassDens: 140, grass: ['#547957', '#72a66c'],
      ai: { mode: 'passive', aggroR: 0,   giveUp: 600, chaseMul: 2.2, atkCd: 1.7 },
      monsterLv: [1, 20]
    },
    {
      name: 'Rừng Hoàng Hôn', to: 3600, danger: 2,
      color: '#f2a54a', mm: '#4a4a2c', tint: [55, 35, 20, 0.38],
      tree: ['#515132', '#5b4b32'], hl: 'rgba(210,180,90,0.14)', trunk: '#392d24', rock: '#5f5d5b',
      flowers: ['#c29054', '#baac53', '#a76b4d'],
      dens: 40, grassDens: 100, grass: ['#6d6b44', '#938255'],
      ai: { mode: 'passive', aggroR: 0,   giveUp: 650, chaseMul: 2.3, atkCd: 1.5 },
      monsterLv: [20, 40]
    },
    {
      name: 'Đầm Sương Mù', to: 5400, danger: 3,
      color: '#b79cf2', mm: '#2e3350', tint: [30, 25, 75, 0.52],
      tree: ['#313f45', '#3c4152'], hl: 'rgba(140,170,220,0.13)', trunk: '#29241f', rock: '#50525c',
      flowers: ['#8daede', '#ad9fe3', '#e0e0e0'],
      dens: 28, grassDens: 64, grass: ['#576169', '#798796'],
      ai: { mode: 'aggro',   aggroR: 240, giveUp: 700, chaseMul: 2.4, atkCd: 1.4 },
      monsterLv: [40, 60]
    },
    {
      name: 'Cõi Hắc Ám', to: 7200, danger: 4,
      color: '#ef5b5b', mm: '#2a1830', tint: [28, 4, 34, 0.70],
      tree: ['#261f2d', '#2f2231'], hl: 'rgba(160,90,170,0.12)', trunk: '#181315', rock: '#332f36',
      flowers: ['#5c353d', '#3e2e46', '#6a444e'],
      dens: 16, grassDens: 34, grass: ['#483937', '#604940'],
      ai: { mode: 'swarm',   aggroR: 280, giveUp: 800, chaseMul: 2.6, atkCd: 1.2, callR: 520 },
      monsterLv: [60, 80]
    }
  ],

  // BOSS cuối: nằm ở góc xa trung tâm nhất (ô H8, trong vùng 4) và mạnh nhất map.
  // Chỉ số dùng khi thêm quái ở bước sau, hiện mới có hang và tên.
  /*
    QUÁI VẬT (xem js/monsters.js)
      PER_M     số quái trên mỗi 1 triệu pixel vuông, theo từng vùng 1 đến 4
      LEASH     quái chỉ đi lang thang quanh chỗ sinh ra trong bán kính này (pixel)
      ACTIVE    quái cách người chơi xa hơn số này thì đứng yên cho nhẹ máy
      MIN_GAP   khoảng cách tối thiểu giữa hai con quái lúc sinh ra
    Cấp quái: sát làng thấp nhất, ra rìa vùng cao nhất (theo monsterLv của vùng).
    Máu và sức đánh tính theo cấp bằng công thức trong js/monsters.js (hàm monsterStats).
  */
  MONSTER: { PER_M: [12, 9, 7, 5], LEASH: 130, ACTIVE: 800, MIN_GAP: 110 },

  // BOSS Tầng 1: đứng trong hang ở góc xa nhất (ô H8). speed: tốc độ đuổi (pixel/giây); aggroR: khoảng cách bắt đầu đuổi;
  // giveUp: đi xa hang quá số này thì bỏ cuộc quay về; atkCd: giây giữa 2 đòn; respawn: giây hồi sinh sau khi bị hạ
  BOSS: { name: 'Chúa Tể Tầng 1', x: 13800, y: 600, r: 300, level: 100, hp: 220000, atk: 900,
          speed: 90, aggroR: 420, giveUp: 520, atkCd: 1.8, respawn: 180 },

  // CHIẾN ĐẤU (xem js/combat.js và js/monsters.js)
  COMBAT: {
    REACH: 52,          // người chơi tự đánh quái ở gần hơn số này (tính từ rìa quái)
    DMG_VAR: 0.1,       // sát thương dao động ±10%
    RESPAWN: 25,        // quái thường hồi sinh sau bao nhiêu giây
    XP_BASE: 6,         // kinh nghiệm quái = XP_BASE * cấp ^ 1.5
    INVUL: 2            // giây bất tử sau khi hồi sinh ở làng
  },

  /*
    THÔN TÂN THỦ: làng kiểu châu Âu thời trung cổ ở giữa map, quanh cái hồ lớn ở trung tâm.
    Mọi bộ số đều theo kiểu [góc độ, khoảng cách từ tâm hồ, ...]:
    góc 0 là hướng Đông, 90 là Nam, 180 là Tây, 270 là Bắc (xoay theo chiều kim đồng hồ, nhìn từ trên xuống).
      R           bán kính vùng làng (cây rừng và hoa dại không mọc trong vòng này)
      LAKE.r      bán kính hồ nước
      BUILDINGS   [loại, góc, khoảng cách, kiểu, cỡ]
                    loại: house (nhà dân), tavern (quán rượu), smith (lò rèn), church (nhà thờ)
                    kiểu của house: 0 khung gỗ mái ngói đỏ, 1 nhà đá mái xám, 2 tường trắng mái cam
      FIELDS      [góc, khoảng cách, rộng, cao]   ruộng lúa mì, có rào gỗ bao quanh
      WINDMILL, BARN, STALLS, CARTS, WELL, HAY, BARRELS, OAKS, APPLES, POPLARS,
      SHEEP, COWS, CHICKENS, SCARECROWS    các vật trang trí: [góc, khoảng cách]
      GATES       khoảng cách từ tâm tới cổng thành ở 4 đầu đường
  */
  VILLAGE: {
    NAME: 'Thôn Tân Thủ',
    R: 560,
    LAKE: { r: 118 },
    BUILDINGS: [
      ['tavern', 35, 255, 0, 1], ['house', 68, 240, 0, 1], ['house', 112, 240, 2, 1], ['smith', 148, 255, 0, 1],
      ['house', 205, 245, 1, 1], ['house', 240, 245, 0, 1], ['church', 305, 270, 0, 1], ['house', 335, 245, 2, 1]
    ],
    FIELDS: [[45, 420, 170, 115], [135, 420, 170, 115], [225, 420, 170, 115], [315, 420, 170, 115]],
    WINDMILL: [[195, 440]],
    BARN: [[160, 445]],
    STALLS: [[75, 335], [105, 335]],
    CARTS: [[15, 330], [345, 335]],
    WELL: [[250, 185]],
    HAY: [[18, 300], [172, 312], [262, 305]],
    BARRELS: [[28, 302], [42, 298], [150, 300], [138, 296]],
    OAKS: [[18, 495], [162, 495], [198, 495], [342, 495], [60, 520], [120, 520], [240, 520], [300, 520]],
    APPLES: [[22, 360], [158, 360], [202, 355], [338, 360]],
    POPLARS: [[84, 385], [96, 385], [264, 385], [276, 385]],
    SHEEP: [[28, 505], [150, 500], [210, 505], [333, 502], [78, 508]],
    COWS: [[52, 468], [232, 468]],
    CHICKENS: [[40, 292], [140, 280], [220, 280], [320, 282], [95, 205], [268, 205]],
    SCARECROWS: [[45, 420], [225, 420]],
    GATES: 475
  },

  // SUỐI NGUỒN: vùng an toàn (quái không vào được). Vị trí tính bằng độ lệch (dx, dy) so với trung tâm làng, R là bán kính vùng an toàn
  // ---------- TRANG BỊ, RỚT ĐỒ, NÂNG CẤP (xem js/items.js, inventory.js) ----------
  // Không có độ hiếm màu mè: đồ phân theo KHU (khu quái rớt ra nó) và cấp nâng +0 đến +12.
  BAG: { SLOTS: 40 },                                  // sức chứa túi (số món trang bị; nguyên liệu và vàng không chiếm chỗ)

  // Rớt đồ khi hạ quái. Mảng 4 số là theo khu 1 đến 4.
  DROPS: {
    GOLD_PER_LV: [2, 2.5, 3, 3.5],                     // vàng rơi = cấp quái * số này * (0,7 đến 1,3)
    STONE: { chance: [0.30, 0.30, 0.35, 0.40], max: [1, 2, 2, 3] },   // Đá nâng cấp: tỷ lệ, số lượng tối đa
    GEM:   { chance: [0.04, 0.05, 0.06, 0.08] },       // Đá thuộc tính
    GEM_WEIGHTS: { atk: 3, def: 3, agi: 2, dex: 2, leech: 1 },        // loại đá nào dễ rơi hơn
    GEAR:  { chance: [0.05, 0.06, 0.07, 0.08] },       // trang bị của đúng khu đó (ô đeo ngẫu nhiên)
    POTION: { chance: [0.10, 0.10, 0.10, 0.10], tier: [[1, 0, 0], [0.6, 0.4, 0], [0, 0.6, 0.4], [0, 0.35, 0.65]] },   // bình hồi phục: tỷ lệ, và tỷ lệ ra nhỏ/vừa/lớn theo khu
    LUCKY:  { chance: [0.005, 0.008, 0.012, 0.02] },    // Đá May Mắn (dùng để quay ngoại hình)
    BOSS:  { gold: [3000, 5000], stone: [6, 10], gems: 2, bossGearChance: 0.5, zoneGear: 1, potionL: 3, lucky: 3 }   // Boss: chắc chắn có vàng, đá, 2 đá thuộc tính, 1 món khu 4, 50% món riêng của Boss
  },

  // BÌNH HỒI PHỤC (dùng từ túi hoặc nút dùng nhanh, xem inventory.js): hồi = flat + pct * máu tối đa
  POTIONS: {
    CD: 4,                                             // giây chờ giữa 2 lần uống (dùng chung mọi loại)
    LIST: {
      pot_s: { flat: 40,  pct: 0.15, price: 30 },
      pot_m: { flat: 120, pct: 0.35, price: 100 },
      pot_l: { flat: 300, pct: 0.60, price: 300 }
    }
  },

  // CỬA HÀNG (xem js/shop.js): chỉ mở khi đứng trong làng (REQUIRE_VILLAGE), mua bằng vàng
  SHOP: {
    REQUIRE_VILLAGE: true,
    LUCKY_PRICE: 800                                   // giá 1 Đá May Mắn
  },

  // Đập đồ +0 đến +12. Chỉ số của món = chỉ số gốc * (1 + cấp * STAT_PER_LV).
  // CHANCE[i], STONES[i]: tỷ lệ thành công và số Đá nâng cấp khi nâng từ +i lên +(i+1). Vàng = GOLD_BASE * (i+1)^GOLD_POW * (1 + khu * 0,8).
  // Thất bại: giữ nguyên cấp. Từ +FAIL_DROP_FROM trở lên còn có FAIL_DROP_CHANCE bị tụt FAIL_DROP_LV cấp. Món đồ không bao giờ biến mất.
  UPGRADE: {
    MAX: 12, STAT_PER_LV: 0.15,
    CHANCE: [1.00, 0.95, 0.90, 0.85, 0.80, 0.70, 0.60, 0.50, 0.40, 0.30, 0.22, 0.15],
    STONES: [1, 1, 1, 2, 2, 3, 3, 4, 5, 6, 8, 10],
    GOLD_BASE: 40, GOLD_POW: 1.7,
    FAIL_DROP_FROM: 8, FAIL_DROP_CHANCE: 0.5, FAIL_DROP_LV: 1
  },

  // Đá thuộc tính: mỗi món có 1 lỗ ép đá. Đá có cấp 1 đến MAX. Hiệu ứng mỗi cấp:
  GEMS: {
    MAX: 5,
    ATK_PER_LV: 4, DEF_PER_LV: 3, AGI_PER_LV: 1, DEX_PER_LV: 1, LEECH_PER_LV: 0.015,   // atk, def: cộng thẳng; agi, dex: cộng điểm chỉ số; leech: hút máu theo % sát thương
    SOCKET_GOLD: 100,                                  // phí ép đá mới (nhân (khu + 1))
    UP_CHANCE: [0.90, 0.70, 0.50, 0.35],               // nâng đá cấp 1 lên 2, 2 lên 3...
    UP_STONES: [2, 3, 4, 5],                           // số đá cùng loại cần
    UP_GOLD: [150, 300, 600, 1200]
  },

  // CÔNG THỨC CHỈ SỐ (xem G.stats trong js/character.js): mọi con số cân bằng nằm ở đây
  // x là điểm chỉ số TỔNG (điểm gốc + điểm đã cộng + đồ); "dư" = x trừ PLAYER.BASE_STAT
  STATS: {
    ATK_BASE: 5, ATK_PER_STR: 2,                 // sát thương vật lý = (ATK_BASE + STR * ATK_PER_STR + đồ) * (1 + bonus AGI dư)
    HP_PER_VIT: 15, DEF_PER_VIT: 2,              // mỗi điểm VIT: +15 máu tối đa, +2 phòng thủ
    DEF_K: 100,                                  // giảm sát thương = DEF / (DEF + DEF_K): DEF 100 giảm 50%, 300 giảm 75%, không bao giờ 100%
    EVA_PER_AGI: 0.005, EVA_MAX: 0.5,            // né tránh: mỗi điểm AGI dư +0,5%, tối đa 50%
    ASPD_PER_AGI: 0.012, ASPD_MAX: 3,            // tốc độ đánh = 1 + AGI dư * 0,012 (đòn/giây), trần 3
    OVERFLOW_DMG: 0.5,                           // AGI dư sau khi chạm trần: mỗi +1 đòn/giây dư đổi thành +50% sát thương
    CRIT_BASE: 0.03, CRIT_PER_DEX: 0.008, CRIT_MAX: 0.8,   // chính xác = tỷ lệ chí mạng: gốc 3%, mỗi điểm DEX dư +0,8%, tối đa 80%
    CRITDMG_BASE: 1.5, CRITDMG_PER_DEX: 0.02,    // sát thương chí mạng: gốc 150%, mỗi điểm DEX dư +2%, KHÔNG giới hạn
    MOVE_PER_LV: 0.002, MOVE_MAX_LV: 0.2         // tốc độ chạy: mỗi cấp +0,2%, tối đa +20% từ cấp (đồ cộng thêm)
  },

  // TRỤ NƯỚC THÁNH (xem js/springs.js, world.js, character.js)
  // Mỗi nhân vật có một hạt giống thế giới (lưu trong bản lưu), từ đó chọn NGẪU NHIÊN vài ô trong SLOTS cho mỗi khu:
  // khu 1 có COUNT[0] trụ, khu 2 có COUNT[1]... Các trụ luôn cách nhau ít nhất MIN_GAP để rải đều. Reset nhân vật = xếp lại trụ mới.
  // SLOTS: [khu (0 đến 3), lệch ngang, lệch dọc so với tâm làng]. Các ô đã kiểm tra không nằm trên đường, ao, hang Boss hay làng.
  // Đứng trong vùng sáng (bán kính R): quái không vào được, không đánh nhau, và cứ mỗi PULSE_EVERY giây hồi PULSE_PCT máu tối đa.
  SPRINGS: {
    R: 190,
    PULSE_EVERY: 1, PULSE_PCT: 0.08,
    COUNT: [1, 2, 2, 3],
    MIN_GAP: 2000,
    SLOTS: [
      [0, -950, -950], [0, 1050, -950], [0, -1000, 1000], [0, 1000, 1050],
      [1, 2300, -1700], [1, -1900, 2800], [1, -2700, -1500], [1, 2100, 2700], [1, 3000, 900], [1, -900, -3000],
      [2, 4300, 2400], [2, -3100, -4200], [2, -4300, 2200], [2, 2600, -4500], [2, 4800, -1500], [2, -800, 4500],
      [3, -700, 5800], [3, -5800, 1200], [3, 5200, -5600], [3, 5800, 3200], [3, -4800, -6000], [3, 3000, 6200], [3, -6200, 5200]
    ]
  },

  // 4 con đường từ tâm ra rìa map: [điểm đầu, điểm cuối]
  ROADS: [
    [[7200, 7200], [7200, 0]],        // đường lên Bắc
    [[7200, 7200], [14400, 7200]],    // đường sang Đông
    [[7200, 7200], [7200, 14400]],    // đường xuống Nam
    [[7200, 7200], [0, 7200]]         // đường sang Tây
  ],

  // các hồ nước: tâm và bán kính
  PONDS: [
    { x: 2340, y: 2520, r: 260 }, { x: 6300, y: 1650, r: 180 }, { x: 12150, y: 2790, r: 210 },
    { x: 4500, y: 4800, r: 170 }, { x: 10050, y: 4500, r: 190 }, { x: 1350, y: 6450, r: 160 },
    { x: 13050, y: 8550, r: 140 }, { x: 4650, y: 9750, r: 150 }, { x: 9900, y: 9900, r: 170 },
    { x: 2880, y: 11520, r: 200 }, { x: 11520, y: 12060, r: 280 }, { x: 8400, y: 12900, r: 200 },
    { x: 1800, y: 13200, r: 190 }, { x: 5400, y: 12000, r: 160 }, { x: 12900, y: 5700, r: 170 },
    { x: 3600, y: 1000, r: 150 }, { x: 9000, y: 700, r: 160 }, { x: 800, y: 9600, r: 150 },
    { x: 13500, y: 11400, r: 190 }, { x: 6000, y: 6000, r: 0 }
  ]
};
