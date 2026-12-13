/*
  CẤU HÌNH CHUNG
  Các con số chính của game nằm ở đây. Muốn đổi kích thước map, tốc độ chạy,
  vị trí Khu Trung Tâm, đường đi, hồ nước, 4 vùng hay boss thì sửa ở file này.
  Toàn bộ game dùng chung một "hộp" tên là Game, các file khác gắn đồ của mình vào hộp này.
*/
window.Game = window.Game || {};

/*
  KÍCH THƯỚC MAP: chỉ cần đổi CELL (cạnh một ô của lưới 8 x 8). Map = CELL * 8, tâm làng ở giữa map,
  4 vùng là 4 vòng, mỗi vòng rộng đúng một ô. Tốc độ chạy 170 px/giây => CELL 2400 là khoảng 14 giây chạy qua một ô.
*/
var CELL = 2400, MAP = CELL * 8, MID = MAP / 2;   // 2400 * 8 = 19200

Game.CFG = {
  // LƯU TIẾN TRÌNH (xem js/storage.js)
  SAVE: {
    KEY: 'thap-tram-tang-save',       // tên ô nhớ trên trình duyệt (đổi tên = mọi người chơi bắt đầu lại từ đầu)
    VERSION: 2,                       // phiên bản định dạng bản lưu
    AUTO_SEC: 5,                      // tự lưu mỗi bao nhiêu giây
    LEGACY_POS: 'thap-tram-tang-v4',  // ô nhớ kiểu cũ, chỉ để gộp lại tiến trình cũ
    LEGACY_CHAR: 'thap-tram-tang-v4-char3'
  },
  W: MAP,                           // chiều rộng bản đồ (pixel)
  H: MAP,                           // chiều cao bản đồ (pixel)
  HUB: { x: MID, y: MID, r: 280 },  // Khu Trung Tâm: tọa độ tâm (giữa map) và bán kính
  SPAWN: { x: MID, y: MID + 180 },        // chỗ nhân vật xuất hiện lần đầu và khi bấm "Về trung tâm"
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
    N: 8,                             // số ô mỗi chiều (8 x 8 = 64 ô, mỗi ô CELL x CELL, hiện 2400 x 2400 khi map là 19200)
    CHESS: false                      // false: hàng 1 ở trên cùng, hàng 8 ở dưới cùng (như bản đồ quy hoạch); true: kiểu cờ vua, hàng 1 ở dưới cùng
  },

  // khung điều khiển mờ hiện ra khi chạm màn hình
  JOY: {
    R: 58,                            // bán kính khung (pixel màn hình): lớn hơn = kéo xa hơn mới chạy hết tốc độ
    DEAD: 8                           // vùng chết ở giữa: kéo ít hơn số này thì nhân vật chưa chạy
  },

  /*
    4 VÙNG, chia theo từng ô của lưới 8 x 8 bằng bảng ZONE_GRID ngay bên dưới (mỗi ô một số 1 đến 4).
    Vùng 1 là vùng giữa (4 x 4 ô quanh làng), vùng 2 là vòng ngoài của nó, vùng 3 là các ô giữa cạnh map,
    vùng 4 là 4 góc map (mỗi góc 2 x 2 ô), Boss nằm ở góc Tây Bắc hay Đông Bắc tùy bản đồ. Muốn đổi bố cục chỉ cần sửa bảng ZONE_GRID.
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
  // BẢNG VÙNG (làm lại ở Bước 9): lưới mịn 16 x 16, mỗi ô 1200 x 1200 (một ô của lưới tọa độ A1 đến H8 gồm 2 x 2 ô này).
  // 16 hàng từ trên xuống, 16 ký tự từ trái sang phải; 1 đến 4 là Khu 1 đến Khu 4.
  // Bố cục là một HÀNH TRÌNH: làng ở giữa (Khu 1), con đường chính "Thiên Lộ" (ROUTE) uốn khúc lên góc Đông Bắc,
  // đi qua Khu 2 rồi Khu 3 rồi Khu 4, cuối đường là cổng hang Boss. Khu 4 chỉ có ở góc Đông Bắc.
  // Các hướng Tây, Nam, Bắc chỉ có đường nhánh cụt tới Khu 2 và Khu 3 (khu khám phá, không dẫn tới Boss).
  ZONE_GRID: [
    '3333333344444444',
    '3322222233444444',
    '3222222223333344',
    '3222222222333344',
    '3222222222233334',
    '3222221112222333',
    '3222111111222233',
    '3321111111122333',
    '3311111111112333',
    '3311111111112333',
    '3321111111122233',
    '3222111111222223',
    '3322221111222233',
    '3332222222222333',
    '3333222222223333',
    '3333332222333333'
  ],



  ZONES: [
    {
      name: 'Đồng Cỏ Bình Yên', danger: 1,
      color: '#6fd08a', mm: '#2e5a38', tint: null,
      tree: ['#325139', '#2c4936'], hl: 'rgba(120,190,110,0.17)', trunk: '#45372b', rock: '#70737b',
      flowers: ['#c6b560', '#cc81a0', '#e0e0e0', '#a38dd1'],
      dens: 44, grassDens: 140, grass: ['#547957', '#72a66c'],
      ai: { mode: 'passive', aggroR: 0,   giveUp: 600, chaseMul: 2.2, atkCd: 1.7 },
      monsterLv: [1, 20]
    },
    {
      name: 'Rừng Hoàng Hôn', danger: 2,
      color: '#f2a54a', mm: '#6e5a2a', tint: [55, 35, 20, 0.38],
      tree: ['#515132', '#5b4b32'], hl: 'rgba(210,180,90,0.14)', trunk: '#392d24', rock: '#5f5d5b',
      flowers: ['#c29054', '#baac53', '#a76b4d'],
      dens: 54, grassDens: 100, grass: ['#6d6b44', '#938255'],
      ai: { mode: 'passive', aggroR: 0,   giveUp: 650, chaseMul: 2.3, atkCd: 1.5 },
      monsterLv: [20, 40]
    },
    {
      name: 'Đầm Sương Mù', danger: 3,
      color: '#b79cf2', mm: '#2c4f6a', tint: [30, 25, 75, 0.52],
      tree: ['#313f45', '#3c4152'], hl: 'rgba(140,170,220,0.13)', trunk: '#29241f', rock: '#50525c',
      flowers: ['#8daede', '#ad9fe3', '#e0e0e0'],
      dens: 30, grassDens: 64, grass: ['#576169', '#798796'],
      ai: { mode: 'aggro',   aggroR: 240, giveUp: 700, chaseMul: 2.4, atkCd: 1.4 },
      monsterLv: [40, 60]
    },
    {
      name: 'Cõi Hắc Ám', danger: 4,
      color: '#ef5b5b', mm: '#4d1d3e', tint: [28, 4, 34, 0.70],
      tree: ['#261f2d', '#2f2231'], hl: 'rgba(160,90,170,0.12)', trunk: '#181315', rock: '#332f36',
      flowers: ['#5c353d', '#3e2e46', '#6a444e'],
      dens: 20, grassDens: 34, grass: ['#483937', '#604940'],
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
  MONSTER: { PER_M: [11, 9, 8, 9], LEASH: 130, ACTIVE: 800, MIN_GAP: 110 },

  // BOSS Tầng 1: đứng trong hang ở góc Đông Bắc, xa nhất (ô H8); gateGap = khoảng cách từ rìa hang tới cổng đá ở phía Nam hang. speed: tốc độ đuổi (pixel/giây); aggroR: khoảng cách bắt đầu đuổi;
  // giveUp: đi xa hang quá số này thì bỏ cuộc quay về; atkCd: giây giữa 2 đòn; respawn: giây hồi sinh sau khi bị hạ
  BOSS: { name: 'Chúa Tể Tầng 1', x: MAP - 600, y: 600, r: 300, gateGap: 170, level: 100, hp: 220000, atk: 900,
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
    SHOP_NPC: { dx: 0, dy: 190 },                      // vị trí NPC Cửa Hàng so với tâm làng (trên đường phía nam hồ)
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

  // CỬA HÀNG (xem js/shop.js): chỉ mở khi đứng gần NPC Cửa Hàng ở trung tâm làng (NPC_RANGE), mua bằng vàng
  SHOP: {
    REQUIRE_VILLAGE: true,
    NPC_RANGE: 230,                                    // phải đứng cách NPC Cửa Hàng gần hơn số này mới mở được (DEBUG thì mở ở đâu cũng được)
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
  // Vị trí CỐ ĐỊNH theo từng tầng (mọi người chơi cùng tầng thấy trụ ở cùng chỗ). FLOOR là tầng hiện tại; FLOORS[tầng] là danh sách
  // [khu (0 đến 3), lệch ngang, lệch dọc so với tâm làng]. Thêm tầng mới = thêm một mục vào FLOORS rồi đổi FLOOR.
  // Bố trí theo hành trình: 2 trụ ở Khu 1, 4 trụ ở Khu 2, 4 trụ ở Khu 3 (kể cả khu khám phá), 4 trụ ở Khu 4 gần đường lên Boss.
  // Đứng trong vùng sáng (bán kính R): quái không vào được, không đánh nhau, và cứ mỗi PULSE_EVERY giây hồi PULSE_PCT máu tối đa.
  SPRINGS: {
    R: 190,
    PULSE_EVERY: 1, PULSE_PCT: 0.08,
    FLOOR: 1,
    FLOORS: {
      1: [
        [0, 1800, 1400],
        [0, -2600, -2000],
        [1, 1400, -2800],
        [1, 4200, -3000],
        [1, -6600, -1400],
        [1, -1400, 6400],
        [2, 7200, -2000],
        [2, 2600, -5800],
        [2, -3800, -9000],
        [2, -8700, 1200],
        [3, 5200, -7300],
        [3, 8000, -5500],
        [3, 3400, -8800],
        [3, 7400, -7900]
      ]
    }
  },



  /*
    ĐƯỜNG ĐI (làm lại ở Bước 9)
      ROUTE     đường chính "Thiên Lộ": từ tâm làng uốn khúc lên cổng hang Boss ở góc Đông Bắc. Chỉ cần ghi các điểm góc,
                game tự bo tròn thành đường cong (ROAD_SMOOTH lần).
      BRANCHES  các đường nhánh cụt ra phía Bắc, Tây, Nam (khu khám phá).
      GATES     cổng khu dựng trên đường chính. pos = số pixel tính dọc theo đường chính kể từ tâm làng.
      ROADS     danh sách đoạn thẳng nhỏ [điểm đầu, điểm cuối, loại] sinh ra từ ROUTE và BRANCHES (loại 1 là đường chính).
  */
  ROUTE: [[MID, MID], [MID + 3000, MID], [MID + 3000, MID - 1800], [MID + 5000, MID - 1800], [MID + 5000, MID - 4200],
          [MID + 7000, MID - 4200], [MID + 7000, MID - 6400], [MAP - 600, MID - 6400], [MAP - 600, 1100]],
  BRANCHES: [
    [[MID, MID], [MID, MID - 3600], [MID - 1200, MID - 5400], [MID - 1200, 1500]],          // Bắc: qua Khu 2 tới đầm Khu 3 ở rìa Bắc
    [[MID, MID], [MID - 4600, MID], [MID - 6200, MID - 800], [900, MID - 800]],             // Tây: tới rìa Tây
    [[MID, MID], [MID, MID + 3400], [MID + 1200, MID + 5200], [MID + 1200, MAP - 1800]]     // Nam: tới rìa Nam
  ],
  ROAD_SMOOTH: 2,
  GATES: [
    { pos: 3950,  zone: 1 },     // vào Khu 2
    { pos: 7520,  zone: 2 },     // vào Khu 3
    { pos: 11300, zone: 3 }      // vào Khu 4
  ],
  ROADS: [],                     // được điền ở cuối file này

  // các hồ nước: tâm và bán kính (đã kiểm tra không đè lên đường, trụ, làng); Khu 3 có cụm đầm nhỏ
  PONDS: [
    { x: 5800, y: 11800, r: 180 }, { x: 13100, y: 11800, r: 170 }, { x: 7000, y: 5900, r: 160 },
    { x: 3600, y: 3800, r: 230 }, { x: 15600, y: 10900, r: 240 }, { x: 4400, y: 14400, r: 260 },
    { x: 13400, y: 15000, r: 220 }, { x: 10900, y: 4300, r: 200 },
    { x: 2800, y: 1600, r: 150 }, { x: 3550, y: 2000, r: 120 }, { x: 3100, y: 1000, r: 110 },
    { x: 1400, y: 12400, r: 200 }, { x: 1900, y: 13050, r: 150 },
    { x: 14800, y: 16500, r: 260 }, { x: 17500, y: 10200, r: 210 },
    { x: 14100, y: 3000, r: 200 }, { x: 17800, y: 5500, r: 160 }, { x: 11800, y: 800, r: 170 },
    { x: MID, y: MID, r: 0 }
  ],

  // ĐIỂM NHẤN từng khu (Bước 10): [loại, x, y]. Loại: camp, farm, pasture, lumber, mine, stones, graveyard, ruins, obelisks, totems (xem landmarks.js)
  LANDMARKS: [
    ['camp', 11300, 8700], ['farm', 7600, 11200], ['farm', 8000, 6600], ['pasture', 6400, 8500],
    ['lumber', 12300, 6700], ['mine', 6200, 2700], ['stones', 13800, 8900], ['stones', 5200, 14800],
    ['camp', 2400, 9400], ['camp', 12000, 13700],
    ['graveyard', 15800, 6300], ['ruins', 2300, 12100], ['ruins', 7000, 800], ['ruins', 11200, 2200], ['obelisks', 14300, 4400],
    ['obelisks', 16200, 1500], ['totems', 12300, 1500]
  ]
};

// ---------- sinh ROADS từ ROUTE và BRANCHES: bo tròn góc (Chaikin) rồi cắt thành đoạn thẳng nhỏ ----------
(function (C) {
  function chaikin(pts, n) {
    var i, k, out;
    for (k = 0; k < n; k++) {
      out = [pts[0]];
      for (i = 0; i < pts.length - 1; i++) {
        var a = pts[i], b = pts[i + 1];
        out.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
      }
      out.push(pts[pts.length - 1]);
      pts = out;
    }
    return pts;
  }
  function add(pts, type) { for (var i = 0; i < pts.length - 1; i++) { C.ROADS.push([pts[i], pts[i + 1], type]); } }
  C.ROUTE_PTS = chaikin(C.ROUTE, C.ROAD_SMOOTH);
  add(C.ROUTE_PTS, 1);
  C.BRANCHES.forEach(function (b) { add(chaikin(b, C.ROAD_SMOOTH), 0); });
})(Game.CFG);
