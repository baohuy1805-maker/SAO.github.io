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
  DENS_MUL: 0.6,                       // nhân mật độ cây, đá, cỏ trên toàn map (nhỏ hơn 1 = thoáng hơn)
  MONSTER: { LEASH: 340, ACTIVE: 800, MIN_GAP: 110 },

  /*
    BẦY QUÁI ĐỒNG CẤP (Bước 11): quái không còn rải theo vùng mà tập trung thành từng bầy ở những bãi cố định.
    Mỗi bầy: { name: tên bãi, x, y: tâm, r: bán kính bãi, lv: [thấp, cao] cấp quái trong bầy (hẹp để đồng sức), n: số quái }.
    Loại quái, kiểu hành vi và bảng rớt đồ chọn theo cấp bầy, ngưỡng đổi loại ở TIER_LV:
      cấp <= TIER_LV[0] slime (bị đánh mới đánh trả) · <= TIER_LV[1] sói (như trên) · <= TIER_LV[2] oan hồn (chủ động đuổi) · cao hơn quỷ (kéo cả bầy)
    Muốn thêm bãi cày: thêm một dòng vào PACKS. Muốn đổi sức bầy: sửa lv. Tọa độ nhớ tránh đường, hồ, làng, Trụ Nước Thánh (game tự bỏ chỗ vướng).
  */
  TIER_LV: [15, 30, 50],
  PACKS: [
    { name: 'Bãi Slime Bắc', x: 8900, y: 7780, r: 537, lv: [1,7], n: 18 },
    { name: 'Bãi Slime Tây', x: 7680, y: 9770, r: 491, lv: [1,7], n: 18 },
    { name: 'Bãi Slime Đông', x: 12290, y: 8750, r: 470, lv: [7,14], n: 18 },
    { name: 'Sói Đồi Tây Nam', x: 7650, y: 12470, r: 504, lv: [12,19], n: 18 },
    { name: 'Sói Rừng Nam', x: 9690, y: 13130, r: 532, lv: [13,20], n: 18 },
    { name: 'Sói Rừng Đông', x: 12980, y: 10810, r: 489, lv: [13,20], n: 18 },
    { name: 'Sói Rừng Đông Nam', x: 11660, y: 12540, r: 487, lv: [13,20], n: 18 },
    { name: 'Sói Rừng Đông Bắc', x: 11470, y: 5510, r: 515, lv: [20,27], n: 18 },
    { name: 'Sói Rừng Tây Bắc', x: 6020, y: 6110, r: 504, lv: [24,31], n: 18 },
    { name: 'Sói Rừng Tây', x: 4510, y: 10340, r: 527, lv: [25,32], n: 18 },
    { name: 'Sói Rừng Tây Nam', x: 5290, y: 12460, r: 488, lv: [25,32], n: 18 },
    { name: 'Sói Đồi Nam', x: 11190, y: 14460, r: 486, lv: [25,32], n: 18 },
    { name: 'Sói Đồi Đông Bắc', x: 14300, y: 7250, r: 476, lv: [26,33], n: 18 },
    { name: 'Oan Hồn Đầm Bắc', x: 9070, y: 4200, r: 518, lv: [27,34], n: 18 },
    { name: 'Oan Hồn Đầm Đông', x: 15490, y: 8710, r: 530, lv: [32,39], n: 18 },
    { name: 'Oan Hồn Đầm Tây Nam', x: 7190, y: 15130, r: 500, lv: [32,39], n: 18 },
    { name: 'Oan Hồn Gò Tây Bắc', x: 4150, y: 7030, r: 537, lv: [32,39], n: 18 },
    { name: 'Oan Hồn Đầm Đông Nam', x: 14360, y: 13510, r: 506, lv: [33,40], n: 18 },
    { name: 'Oan Hồn Rừng Bắc', x: 11410, y: 3410, r: 472, lv: [35,42], n: 18 },
    { name: 'Oan Hồn Đầm Đông Bắc', x: 14490, y: 5360, r: 471, lv: [36,43], n: 18 },
    { name: 'Oan Hồn Đầm Nam', x: 9780, y: 16170, r: 481, lv: [36,43], n: 18 },
    { name: 'Oan Hồn Đầm Tây Bắc', x: 5090, y: 4450, r: 534, lv: [38,45], n: 18 },
    { name: 'Oan Hồn Gò Đông', x: 16430, y: 11210, r: 484, lv: [40,47], n: 18 },
    { name: 'Oan Hồn Đầm Tây', x: 2580, y: 10450, r: 509, lv: [40,47], n: 18 },
    { name: 'Oan Hồn Gò Đông Bắc', x: 13420, y: 3470, r: 519, lv: [41,48], n: 18 },
    { name: 'Oan Hồn Gò Đông Nam', x: 14220, y: 15650, r: 513, lv: [44,51], n: 18 },
    { name: 'Oan Hồn Gò Bắc', x: 8900, y: 1960, r: 493, lv: [45,52], n: 18 },
    { name: 'Oan Hồn Rừng Tây Bắc', x: 3170, y: 5030, r: 530, lv: [46,53], n: 18 },
    { name: 'Quỷ Thạch Tây Nam', x: 2760, y: 13600, r: 506, lv: [47,54], n: 18 },
    { name: 'Quỷ Cổng Tây', x: 1420, y: 8930, r: 502, lv: [49,56], n: 18 },
    { name: 'Quỷ Thạch Nam', x: 12570, y: 17240, r: 535, lv: [49,56], n: 18 },
    { name: 'Quỷ Cổng Bắc', x: 11040, y: 1210, r: 498, lv: [51,58], n: 18 },
    { name: 'Quỷ Cổng Nam', x: 7690, y: 18160, r: 531, lv: [53,60], n: 18 },
    { name: 'Quỷ Thạch Đông', x: 17910, y: 12820, r: 471, lv: [54,61], n: 18 },
    { name: 'Quỷ Dung Nham Tây Nam', x: 4140, y: 16620, r: 536, lv: [54,61], n: 18 },
    { name: 'Quỷ Dung Nham Tây Bắc', x: 6120, y: 1420, r: 529, lv: [54,61], n: 18 },
    { name: 'Quỷ Cổng Đông', x: 18380, y: 7930, r: 536, lv: [55,62], n: 18 },
    { name: 'Quỷ Thạch Đông Nam', x: 16670, y: 15470, r: 515, lv: [57,64], n: 18 },
    { name: 'Quỷ Thạch Tây Bắc', x: 1140, y: 4970, r: 535, lv: [60,67], n: 18 },
    { name: 'Quỷ Thạch Đông Bắc', x: 14330, y: 1260, r: 508, lv: [60,67], n: 18 },
    { name: 'Quỷ Cổng Đông Bắc', x: 17730, y: 2490, r: 501, lv: [69,76], n: 18 },
    { name: 'Quỷ Cổng Tây Bắc', x: 1150, y: 1070, r: 486, lv: [75,80], n: 18 },
    { name: 'Quỷ Cổng Tây Nam', x: 1330, y: 18180, r: 508, lv: [75,80], n: 18 },
    { name: 'Quỷ Cổng Đông Nam', x: 17450, y: 18290, r: 502, lv: [75,80], n: 18 }
  ],
  // QUÁI LẺ: rải ngẫu nhiên khắp map ngoài các bãi (n con); cấp theo khoảng cách tới làng từ d0 (cấp 2) tới d1 (cấp PACK_LV_MAX), dao động ±spread/2 nên con yếu con mạnh
  LONERS: { n: 200, d0: 1700, d1: 11500, spread: 16, minVillage: 900, packGap: 300 },
  PACK_LV_MAX: 80,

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
    TALK_RANGE: 150,                                   // lại sát NPC gần hơn số này thì khung trao đổi tự hiện
    NPC_NAME: 'Lão Tám',
    GREETINGS: ['Chào lính mới! Cần bình máu hay đá may mắn không?', 'Đi săn về à? Mua chút bình máu cho chắc ăn nhé.', 'Hàng ngon giá phải chăng đây, xem thử đi!', 'Ngoài kia nguy hiểm lắm, nhớ mang đủ bình nghe.'],
    THANKS: ['Cảm ơn nhé, lần sau ghé tiếp!', 'Chốt đơn! Chúc săn vui.', 'Hàng tốt đấy, đừng để chết phí.'],
    BROKE: ['Hết vàng rồi à? Đi cày thêm đi.', 'Thiếu tiền thì chịu thôi, ta không cho nợ.'],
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
    [[MID, MID], [MID, MID - 3600], [MID - 1200, MID - 5400], [MID - 1200, 1500]],          // Bắc
    [[MID, MID], [MID - 4600, MID], [MID - 6200, MID - 800], [900, MID - 800]],             // Tây
    [[MID, MID], [MID, MID + 3400], [MID + 1200, MID + 5200], [MID + 1200, MAP - 1800]],    // Nam
    [[MID - 4600, MID], [MID - 5200, MID + 2200], [MID - 6000, MID + 4600], [MID - 7000, MID + 7200]],   // Tây Nam
    [[MID + 3000, MID], [MID + 5600, MID + 1000], [MID + 7800, MID + 2200], [MID + 8400, MID + 4800]],   // Đông Nam
    [[MID + 1200, MID + 5200], [MID + 3400, MID + 6200], [MID + 5600, MID + 7600]]                        // Nam rẽ Đông
  ],
  /*
    SÔNG SUỐI (Bước 12): chia cắt địa hình, không đi xuyên qua được (chạy, quái đuổi đều bị chặn) trừ khi qua CẦU.
      RIVERS   { name, w: bề rộng (pixel), pts: các điểm uốn (game tự bo mềm) }
      CẦU      tự dựng tại mọi chỗ đường mòn cắt sông (BRIDGES sinh ở cuối file); muốn thêm cầu riêng ghi vào BRIDGES_EXTRA [x, y, góc độ]
    Các đường (ROUTE, BRANCHES) từ Bước 12 chỉ là LỐI MÒN hẹp, không còn đường lớn.
  */
  RIVERS: [
    { name: 'Sông Bạch Vân', w: 130, pts: [[7200, 0], [6800, 2400], [7600, 4800], [6600, 7000], [4800, 8000], [2400, 7600], [0, 8400]] },
    { name: 'Sông Hắc Thủy', w: 140, pts: [[12400, 0], [12000, 2600], [13200, 4600], [12400, 6800], [14400, 9000], [15600, 11400], [15000, 14000], [16400, 16800], [16200, MAP]] },
    { name: 'Sông Lục Lam', w: 120, pts: [[0, 13000], [2600, 12400], [5200, 13400], [7400, 12600], [6600, 14400], [6000, 16800], [6600, MAP]] },
    { name: 'Suối Nam', w: 90, pts: [[9800, 15400], [12400, 15600], [14400, 14400], [15000, 14000]] },
    { name: 'Suối Tây', w: 90, pts: [[0, 3800], [2600, 4400], [4400, 3600], [6800, 2400]] }
  ],
  BRIDGES_EXTRA: [],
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
    ['lumber', 12300, 6700], ['mine', 4900, 1700], ['stones', 13800, 8900], ['stones', 5200, 14800],
    ['camp', 2400, 9400], ['camp', 12000, 13700],
    ['graveyard', 15800, 6300], ['ruins', 2300, 12100], ['ruins', 9600, 900], ['ruins', 11200, 2200], ['obelisks', 14300, 4400],
    ['obelisks', 16200, 1500], ['totems', 15500, 700]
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

  // ---------- sông suối: bo mềm thành đoạn nhỏ [x1, y1, x2, y2, nửa bề rộng] ----------
  C.RIVER_SEGS = [];
  var trails = [C.ROUTE_PTS];
  C.BRANCHES.forEach(function (b) { trails.push(chaikin(b, C.ROAD_SMOOTH)); });
  C.BRIDGES = [];
  C.RIVERS.forEach(function (rv) {
    var p = chaikin(rv.pts, 3), i, j, k, hw = rv.w / 2;
    for (i = 0; i < p.length - 1; i++) { C.RIVER_SEGS.push([p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], hw]); }
    // cầu tự dựng tại mọi chỗ lối mòn cắt sông: trục cầu theo hướng lối mòn, dài đủ bắc qua sông
    trails.forEach(function (t) {
      for (j = 0; j < t.length - 1; j++) {
        for (i = 0; i < p.length - 1; i++) {
          var a = t[j], b = t[j + 1], q = p[i], r = p[i + 1];
          var d1x = b[0] - a[0], d1y = b[1] - a[1], d2x = r[0] - q[0], d2y = r[1] - q[1], den = d1x * d2y - d1y * d2x;
          if (Math.abs(den) < 1e-6) { continue; }
          var u = ((q[0] - a[0]) * d2y - (q[1] - a[1]) * d2x) / den, v = ((q[0] - a[0]) * d1y - (q[1] - a[1]) * d1x) / den;
          if (u < 0 || u > 1 || v < 0 || v > 1) { continue; }
          var bx = a[0] + d1x * u, by = a[1] + d1y * u, ok = true;
          for (k = 0; k < C.BRIDGES.length; k++) { if (Math.hypot(C.BRIDGES[k].x - bx, C.BRIDGES[k].y - by) < 400) { ok = false; } }
          if (!ok) { continue; }
          var ang = Math.atan2(d1y, d1x), rl = Math.hypot(d2x, d2y), sinD = Math.abs(d1x * d2y - d1y * d2x) / (Math.hypot(d1x, d1y) * rl);
          C.BRIDGES.push({ x: bx, y: by, ang: ang, len: Math.min(rv.w * 3, rv.w / Math.max(0.5, sinD) + 170), w: 96, river: rv.name });
        }
      }
    });
  });
  (C.BRIDGES_EXTRA || []).forEach(function (e) { C.BRIDGES.push({ x: e[0], y: e[1], ang: e[2] * Math.PI / 180, len: 330, w: 96, river: '' }); });
})(Game.CFG);
