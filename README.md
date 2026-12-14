# Tháp Trăm Tầng

Game nhập vai thế giới mở nhìn từ trên xuống, chạy thẳng trên trình duyệt điện thoại.
Hiện đang ở **Bước 14** (bình hồi phục, cửa hàng, Đá May Mắn, ngoại hình và thú cưỡi có độ hiếm riêng), trước đó là **Bước 13** (trang bị theo khu, rớt đồ, túi đồ, đập đồ +0 đến +12, đá thuộc tính, vàng), trước đó là **Bước 12** (cấu hình tách riêng trong config.js: mục STATS, SPRINGS, SAVE; lưu/tải tiến trình đầy đủ, có nút Lưu ngay và Reset nhân vật test), trước đó là **Bước 11** (khung chiến đấu Tầng 1: 4 chỉ số vật lý STR/VIT/AGI/DEX, nhân vật tự đánh quái, quái hành xử theo từng khu - khu 1 và 2 chỉ phản đòn, khu 3 chủ động đuổi, khu 4 kéo cả bầy, Boss cấp 100 trong hang, Trụ Nước Thánh hồi máu theo nhịp), trước đó là **Bước 10** (nhân vật có cấp độ, 5 chỉ số cộng điểm STR/VIT/AGI/DEX/INT, máu tự tăng theo cấp và trang bị, bảng nhân vật chạm ô góc trái để mở), trước đó là **Bước 9** (cảnh vật được làm chìm xuống cho quái nổi bật hơn, có 8 **Trụ Nước Thánh** là vùng an toàn quái không vào được; quái vật xuất hiện theo 4 vùng, cấp 1-20, 20-40, 40-60, 60-80; chưa đánh nhau được): bản đồ rộng 14400 x 14400 chia 8 x 8 ô như bàn cờ vua (A1 đến H8), **Thôn Tân Thủ** (làng kiểu châu Âu: hồ nước hoạt ảnh có thiên nga, nhà khung gỗ, nhà thờ, quán rượu, lò rèn, cối xay gió, ruộng lúa mì) ở giữa, cây cỏ đá càng ra ngoài càng thưa và khô héo. Lưới và nhãn cột/hàng chỉ có trên bản đồ nhỏ. Map chia 4 vùng từ trung tâm ra rìa (mỗi vùng là một vòng của bàn cờ), càng xa càng u tối và độ khó quái càng cao; boss mạnh nhất nằm trong hang ở góc xa nhất (ô H8). 

## Cách chơi

- Chạm vào bất kỳ đâu trên màn hình, một khung tròn mờ hiện ra ngay chỗ đó; kéo ngón tay theo hướng muốn đi (kéo càng xa khung thì chạy càng nhanh), nhấc tay lên là dừng. Máy tính: giữ chuột và kéo, hoặc dùng WASD / phím mũi tên.
- Góc trên trái: ô bàn cờ và tên nơi đang đứng, vùng và độ khó (sao). Góc trên phải: bản đồ nhỏ 8 x 8 (cột A đến H từ trái sang phải, hàng 1 đến 8 từ dưới lên; viền vàng là ô đang đứng, chấm đỏ là hang boss ở H8) và nút bật/tắt toàn màn hình (iPhone không hỗ trợ nút này; có thể dùng "Thêm vào Màn hình chính").
- Cây, đá, nhà, hồ nước chặn đường. Map rộng 14400 x 14400, đi từ rìa này sang rìa kia mất khoảng một phút rưỡi.

## Cấu trúc thư mục

```
index.html        Khung trang web: các thành phần trên màn hình và danh sách file code
css/
  style.css       Giao diện: khung game phủ kín màn hình, thông tin nổi (HUD)
js/
  config.js       Các con số chính: kích thước map, tốc độ chạy, vị trí trung tâm, đường, hồ
  utils.js        Hàm tiện ích nhỏ dùng chung (khoảng cách, giới hạn số...)
  grid.js         Chia map thành lưới 8 x 8 như bàn cờ: tên ô (A1 đến H8), tìm ô theo vị trí, đặt tên cho ô
  zones.js        4 vùng từ trung tâm ra rìa: tra một điểm thuộc vùng nào, đổi độ khó thành sao
  storage.js      Lưu và tải tiến trình trên trình duyệt
  world.js        Vị trí cây, đá, nhà, giếng, cừu, bò, gà, cổng thành, hoa và va chạm
  render.js       Vẽ hình: nền, đường, hồ nhỏ, cây, đá, hang boss, camera
  village.js      Mặt đất làng: quảng trường lát đá, hồ nước hoạt ảnh, thiên nga, ruộng lúa mì
  buildings.js    Công trình làng: nhà dân (3 kiểu), quán rượu, lò rèn, nhà thờ, nhà kho, cối xay gió, sạp chợ, xe kéo
  village-props.js  Đèn đường, giếng, cây sồi, cây táo, cừu, bò, gà, bù nhìn, cổng thành, cột chỉ đường
  combat.js       Chiến đấu: tự đánh quái, quái đánh lại, gục và hồi sinh, số sát thương bay
  inventory.js    Túi đồ, rớt đồ, đập đồ, ép đá, bán đồ (logic)
  ui-inv.js       Giao diện túi đồ
  config-cosmetics.js  Cấu hình ngoại hình và thú cưỡi (độ hiếm, tỷ lệ quay, từng món)
  cosmetics.js    Quay Đá May Mắn, mặc ngoại hình, vẽ nhân vật và thú cưỡi
  shop.js         Cửa hàng (mua bình, Đá May Mắn)
  ui-cos.js       Giao diện Ngoại hình
  items.js        Dữ liệu trang bị (ô đeo và chỉ số cộng thêm)
  character.js    Cấp độ, kinh nghiệm, điểm chỉ số, máu, công thức chỉ số, lưu nhân vật
  ui-char.js      Ô cấp/máu ở góc màn hình và bảng nhân vật
  springs.js      Trụ Nước Thánh (vùng an toàn): bồn nước, trụ đá, vòng sáng dưới đất
  monsters.js     Quái vật: sinh quái theo vùng, đi lang thang, vẽ tên cấp và thanh máu
  monsters/       Mỗi LOẠI quái một file (slime.js, wolf.js, wraith.js, demon.js); _mau.js là file mẫu để thêm loại mới
  nature.js       Vẽ cây (xanh tốt đến chết khô), cỏ, đá tảng, bụi, nấm, xương, pha lê, hạt bay (bướm, lá, tàn lửa, sương)
  player.js       Nhân vật: di chuyển, va chạm, vẽ nhân vật, về trung tâm
  input.js        Chạm, chuột, bàn phím
  ui.js           Tên khu vực, bản đồ nhỏ, biểu ngữ vùng, nút toàn màn hình
  main.js         Khởi động và vòng lặp game (nạp cuối cùng)
```

## Muốn sửa gì thì mở file nào

| Muốn làm | Mở file |
| --- | --- |
| Đổi tốc độ chạy, kích thước map, vị trí hồ, đường | `js/config.js` |
| Đổi số ô chia bản đồ (8 x 8), kiểu ký hiệu ô | `js/config.js` (mục `GRID`) |
| Đặt tên riêng cho từng ô (ví dụ B7 là "Rừng Sương Mù") | `js/grid.js` (bảng `CELL_NAMES`) |
| Đổi giao diện bản đồ nhỏ (lưới, nhãn cột A đến H, hàng 1 đến 8) | `js/ui.js` |
| Đổi tên vùng, màu u tối, độ khó và cấp quái từng vùng | `js/config.js` (mục `ZONES`) |
| Đổi vị trí, tên, chỉ số boss | `js/config.js` (mục `BOSS`; boss chỉ là dữ liệu, trên map không vẽ chữ) |
| Đổi cách vẽ hang boss, trụ đá, độ tối dần giữa các vùng | `js/render.js` (hàm `drawLair`, `drawZoneTint`) |
| Thêm/bớt/dời nhà, ruộng, giếng, cây, cừu, bò trong làng | `js/config.js` (mục `VILLAGE`) |
| Đổi hình dáng và màu nhà, nhà thờ, cối xay gió | `js/buildings.js` (bảng `LOOK` là màu 3 kiểu nhà dân) |
| Đổi hình đèn đường, cây, cừu, bò, cổng thành | `js/village-props.js` |
| Đổi hành vi quái từng khu (thụ động, chủ động, bầy), tầm đuổi | `js/config.js` (mục ZONES, trường ai) |
| Đổi chỉ số, tốc độ, hồi sinh của Boss | `js/config.js` (mục BOSS) và hình ở `js/monsters/boss.js` |
| Đổi sát thương dao động, tầm đánh, hồi sinh quái, kinh nghiệm quái | `js/config.js` (mục COMBAT) |
| Đổi công thức chỉ số (sát thương, thủ, chí mạng, trần...) | `js/config.js` (mục STATS); hàm tính ở `js/character.js` (G.stats) |
| Đổi cách lưu (tên ô nhớ, chu kỳ tự lưu) | `js/config.js` (mục SAVE) và `js/storage.js` |
| Đổi điểm mỗi cấp, máu mỗi cấp, kinh nghiệm cần | `js/config.js` (mục PLAYER) |
| Thêm trang bị mới | `js/items.js` |
| Thêm tóc, mặt, màu da, thú cưỡi; đổi tỷ lệ quay, độ hiếm | `js/config-cosmetics.js` (hình vẽ ở `js/cosmetics.js`) |
| Đổi bình hồi phục, giá cửa hàng, tỷ lệ rớt bình và Đá May Mắn | `js/config.js` (mục POTIONS, SHOP, DROPS) |
| Đổi tỷ lệ rớt đồ, tỷ lệ và giá đập đồ, đá thuộc tính, sức chứa túi | `js/config.js` (mục DROPS, UPGRADE, GEMS, BAG) |
| Đổi vị trí, số lượng, kích thước vùng an toàn Trụ Nước Thánh | `js/config.js` (mục SPRINGS) |
| Đổi hình bồn nước Trụ Nước Thánh | `js/springs.js` |
| Đổi độ nổi của quái (vòng sáng, nhãn tên) | `js/monsters.js` (hàm drawMonster) |
| Đổi độ dày cây cỏ (dens, grassDens) và màu cảnh | `js/config.js` (mục ZONES) |
| Đổi hồ nước, sóng, thiên nga, ruộng lúa mì, lát đá | `js/village.js` |
| Đổi độ thưa của cây, cỏ theo vùng, màu cỏ | `js/config.js` (mục `ZONES`: `dens`, `grassDens`, `grass`) |
| Đổi tỉ lệ loại vật mọc ở mỗi vùng (cây, đá tảng, nấm, xương...) | `js/world.js` (bảng `KW`) |
| Đổi hình dạng cây, đá tảng, cỏ, nấm, hạt bay | `js/nature.js` |
| Đổi số lượng quái, khoảng cấp từng vùng | `js/config.js` (mục `MONSTER` và `monsterLv` trong `ZONES`) |
| Đổi công thức máu, sức đánh theo cấp | `js/monsters.js` (hàm `monsterStats`) |
| Sửa hình vẽ hoặc chỉ số một loại quái | file của loại đó trong `js/monsters/` |
| Thêm loại quái mới (đặt hình riêng) | copy `js/monsters/_mau.js`, làm theo hướng dẫn trong file, thêm 1 dòng `<script>` vào `index.html` |
| Sửa cách nhân vật đi, hình dạng nhân vật | `js/player.js` |
| Đổi cách điều khiển (chạm, phím) | `js/input.js` |
| Thêm thanh máu, vàng, menu trên màn hình | `js/ui.js` và `index.html` |
| Đổi màu, cỡ chữ, nút bấm | `css/style.css` |
| Lưu thêm cấp độ, vàng, đồ | `js/storage.js` |

## Cách các file nối với nhau

Mọi file dùng chung một "hộp" tên là `Game`. File nào làm ra thứ gì thì gắn vào hộp đó
(ví dụ `Game.collide`, `Game.P`), file khác muốn dùng thì gọi lại. Vì vậy **thứ tự nạp file trong
`index.html` rất quan trọng**: file nào dùng đồ của file nào thì phải đứng sau file đó.

Thêm tính năng mới (ví dụ quái, NPC, túi đồ):

1. Tạo file mới, ví dụ `js/npc.js`, viết theo mẫu của các file có sẵn (bọc trong `(function (G) { ... })(window.Game);`).
2. Thêm một dòng `<script src="js/npc.js?v=1"></script>` vào `index.html`, đặt trước `main.js`.
3. Nếu cần chạy mỗi khung hình thì gọi hàm của nó trong vòng lặp ở `main.js`, và nếu cần vẽ thì gọi trong `Game.draw` ở `render.js`.

## Chạy thử trên máy tính

Bấm đúp vào `index.html` là chạy được, không cần cài gì.

## Đưa lên GitHub Pages

1. Giải nén file zip, mở thư mục vừa giải nén, **chọn tất cả những gì bên trong** (không kéo cả thư mục cha).
2. Trong kho GitHub: **Add file** rồi **Upload files**, kéo thả mọi thứ vào (thư mục `css`, `js` cũng kéo vào được), bấm **Commit changes**.
3. Chờ 1 đến 2 phút rồi mở lại link game.

Khi sửa một file, nhớ tăng số phiên bản ở dòng nạp file đó trong `index.html`
(ví dụ `js/player.js?v=1` thành `js/player.js?v=2`) để điện thoại không dùng bản cũ đã lưu tạm.

## Bước 5: Trụ Nước Thánh và nhịp cày Tầng 1

- **Trụ Nước Thánh** (`CFG.SPRINGS`): mỗi nhân vật có hạt giống thế giới (`seed`, lưu trong bản lưu). Từ bảng `SLOTS` (các ô đặc biệt), game chọn ngẫu nhiên `COUNT` trụ cho mỗi khu (1/2/2/3), cách nhau ít nhất `MIN_GAP`. Reset nhân vật = vị trí trụ mới.
  Bán kính `R` 190, hồi `PULSE_PCT` 8% máu mỗi `PULSE_EVERY` 1 giây. Trên bản đồ nhỏ trụ vẽ to và có vòng sáng nhấp nháy ở trụ gần nhất; góc trái màn hình có chip mũi tên chỉ hướng + khoảng cách (nhấp nháy đỏ khi máu dưới 40%).
- **Nhịp cày** (đo bằng bot tự chơi, chưa tính thời gian đi bộ thật): Lv20 ≈ 1 giờ, Lv40 ≈ 2,4 giờ, Lv60 ≈ 3,6 giờ, Lv80 ≈ 4,6 giờ. Đã chỉnh: `PLAYER.XP_POW` 1.6 → 1.7, `START_POTS` 5 bình nhỏ, `monsterStats` atk 3 + 2,3*lv, Boss 220000 máu / 900 công / đánh mỗi 1,8 giây.

## Bước 6: Trụ cố định, ô cấp độ mới, NPC Cửa Hàng

- **Trụ Nước Thánh cố định theo tầng**: `CFG.SPRINGS.FLOORS[tầng]` liệt kê `[khu, lệch ngang, lệch dọc]` so với tâm làng, `FLOOR` là tầng đang chơi. Không còn ngẫu nhiên hay hạt giống thế giới.
- **Ô cấp độ** ở trên cùng bên trái: vòng tròn hiển thị Lv, vòng viền vàng chạy theo EXP, thanh máu và % EXP bên cạnh, có hiệu ứng nảy sáng khi lên cấp (`ui-char.js`, `.lvring` trong `style.css`).
- **NPC Cửa Hàng** đặt ở `CFG.VILLAGE.SHOP_NPC` (đường phía nam hồ), có nhãn, đồng xu nhún nhảy và chấm vàng trên bản đồ nhỏ. Chỉ mở cửa hàng khi đứng trong `CFG.SHOP.NPC_RANGE` (230) quanh NPC; `PLAYER.DEBUG = true` thì mở ở mọi nơi.

## Bước 7: Map 19200 x 19200

- Kích thước map tính từ một con số `CELL` ở đầu `config.js` (hiện 2400): map = CELL x 8 = 19200, lưới 8x8 (A1 đến H8, hàng 1 ở dưới như cờ vua), tâm làng ở giữa, 4 vùng là 4 vòng mỗi vòng rộng đúng một ô (`to` = CELL x 1..4). Chạy qua một ô mất khoảng 14 giây.
- Boss ở góc Đông Bắc (`BOSS.x = MAP - 600, y = 600`, ô H8). Đường nhánh từ đường Đông lên thẳng cổng đá (`G.BOSS_GATE`) ở phía Nam hang; minimap có vòng đỏ quanh hang và vạch trắng ở cổng.
- 9 Trụ Nước Thánh cố định trong `SPRINGS.FLOORS[1]` (1/2/2/4 theo khu), trụ cuối ở Khu 4 gần đường dẫn tới Boss.

## Bước 8: Vùng chia theo ô (`ZONE_GRID`)

- Bố cục vùng không còn là các vòng vuông mà do bảng `CFG.ZONE_GRID` (8 hàng x 8 ký tự, hàng 1 ở trên cùng) quyết định: Khu 1 là 4x4 ô giữa map, Khu 2 là vòng ngoài của nó, Khu 3 là các ô giữa cạnh map, Khu 4 là 4 góc (mỗi góc 2x2 ô). Boss ở góc Đông Bắc (ô H1). Muốn đổi bố cục chỉ cần sửa bảng này.
- Lưới đánh số theo ảnh quy hoạch: `GRID.CHESS = false` (hàng 1 ở trên cùng). Muốn quay lại kiểu cờ vua thì đặt `true`.
- `zones.js`: `G.zoneGrid`, `G.zoneInfo` (số ô, diện tích, khoảng cách, ô neo gần làng nhất), `G.zoneProg`. Cấp quái trong vùng tính theo khoảng cách tới tâm làng. 12 Trụ Nước Thánh cố định (2/3/3/4 theo khu).

## Bước 9: Làm lại bản đồ Tầng 1 theo hành trình

- **Bố cục**: `CFG.ZONE_GRID` là bảng ô mịn 16 x 16 (mỗi ô 1200). Làng ở giữa (Khu 1), đường chính "Thiên Lộ" (`ROUTE`, tự bo cong, dài khoảng 14.900 px) uốn khúc lên góc Đông Bắc qua Khu 2, Khu 3, Khu 4 rồi tới cổng hang Boss. Khu 4 chỉ có ở góc Đông Bắc; các hướng Bắc, Tây, Nam chỉ có đường nhánh cụt (`BRANCHES`) tới các khu khám phá.
- **Cổng khu** (`CFG.GATES`, `pos` là số pixel dọc đường chính): biển tên khu giữa 2 tháp đá, dựng ở `world.js` (`G.ZGATES`), chiều theo hướng đường (`G.routeAt`). Đuốc đá dẫn tới hang Boss, sân Boss tối đất cháy.
- **Điểm nhấn** (`CFG.LANDMARKS`): trại lữ khách, vòng đá cổ, tàn tích, vòng trụ đen. **Địa hình theo khu** (`js/biomes.js`): bãi nắng, thảm lá, đầm lầy, đất nứt có lửa. Màu u tối chuyển mềm giữa các khu (ảnh 16 x 16 phóng to có làm mịn).
- **Minimap**: tô theo ô mịn, đường chính vàng dày, vạch cổng có số khu. **Trụ Nước Thánh**: 14 trụ cố định (2/4/4/4 theo khu).
- Muốn đổi bố cục: sửa `ZONE_GRID`, `ROUTE`, `GATES`, `LANDMARKS`, `PONDS`, `SPRINGS.FLOORS` trong `config.js`.

## Bước 10 · Cảnh quan từng khu có bố cục

Chỉ sửa phần dựng/vẽ bản đồ Tầng 1, không đụng gameplay, chỉ số, túi đồ, lưu/tải.

- `js/landmarks.js` (mới): `Game.buildLandmarks()` dựng các cụm công trình có tổ chức từ `CFG.LANDMARKS` (`[loại, x, y]`): camp, farm, pasture, lumber, mine, stones, graveyard, ruins, obelisks, totems, cộng đoạn đường cuối lên Boss.
- `js/biomes.js`: thêm nền cụm công trình `G.plots` (đất, ruộng, đồng cỏ, đá, vòng đá, đất mộ, tro) vẽ bằng hình mẫu dựng sẵn, chỉ vẽ phần đang nhìn thấy.
- `js/world.js`: gọi `buildLandmarks`; đồ ven đường chính theo khu; cột mốc cắm cờ dọc ranh giới khu; rừng rậm xen đồng cỏ trống rõ hơn (`GB0/GT/GK`).
- `js/render.js`: hồ nước đổi màu theo khu (bảng `PPAL`), Khu 4 là dung nham.
- `js/village-props.js`: vật mới `fence, tomb, totem, marker, woodpile, ore`; đuốc `brazier` có màu lửa (`fc`).
- `js/config.js`: danh sách `LANDMARKS` mới; Trụ Nước Thánh số 7 dời nhẹ để tránh nghĩa địa.

## Bước 11 · Bầy quái đồng cấp, minimap chấm bi, Bản Đồ Lớn

- Bỏ cổng khu, cột mốc ranh giới, lưới A1–H8, biểu ngữ "Vùng n"; mật độ cây/đá/cỏ giảm (`CFG.DENS_MUL`).
- **Bầy quái**: `CFG.PACKS` trong config.js, mỗi dòng `{name, x, y, r, lv:[thấp,cao], n}`. Loại quái chọn theo cấp bằng `CFG.TIER_LV` [15,30,50]. Thêm bãi mới = thêm một dòng.
- `js/zones.js`: `G.packs`, `G.packAt(x,y,pad)`. `js/monsters.js`: `G.spawnMonsters` sinh theo bầy (`m.pk`), bầy Quỷ kéo cả bầy khi bị đánh.
- `js/ui.js`: minimap chỉ chấm bi (`G.MAPCOL`), chạm để mở Bản Đồ Lớn; tên nơi đứng và khoảng cấp bãi trên HUD.
- `js/bigmap.js` (mới) + CSS cuối style.css: Bản Đồ Lớn, phím M mở/đóng.

## Bước 12 · Sông suối, cầu, lối mòn, bầy rải khắp map, quái lẻ

- **Sông suối** (`CFG.RIVERS` trong config.js): 5 sông chia map thành nhiều vùng đất. Người chơi và quái đều không đi xuyên qua được. Dữ liệu bo mềm ở `C.RIVER_SEGS`; chặn đường ở `riverPush` (world.js), dò gần sông ở `G.nearRiver` (utils.js).
- **Cầu**: tự dựng tại mọi chỗ lối mòn cắt sông (`C.BRIDGES`), thêm cầu riêng bằng `BRIDGES_EXTRA: [[x, y, góc độ]]`. Trên cầu có lan can giữ người chơi trong bề rộng cầu.
- **Lối mòn**: bỏ đường lớn, `ROUTE` và `BRANCHES` giờ chỉ vẽ thành vết mòn hẹp (render.js). Bỏ cây cột, đèn, hàng rào dọc đường; cây đá mọc sát lối mòn hơn.
- **Bầy quái** (`CFG.PACKS`): 28 bầy rải khắp map, cấp theo khoảng cách tới làng (gần làng Lv 1-15, xa làng Lv 60+).
- **Quái lẻ** (`CFG.LONERS`): 170 con rải ngẫu nhiên ngoài các bãi; cấp theo khoảng cách tới làng, dao động mạnh yếu.
- Minimap và Bản Đồ Lớn hiện sông (nét xanh), cầu (ô vàng nâu), lối mòn (nét đứt mảnh).

## Bước 13 · Minimap cục bộ, Bản Đồ Lớn kiểu bản vẽ khảo cổ

- **Bản đồ nhỏ** (`G.drawMinimap` trong ui.js, vẽ mỗi khung từ main.js): chỉ soi quanh nhân vật (nhân vật ở giữa, bán kính `MM_RANGE` = 2400 px thật). Chấm xa quá dạt vào mép để chỉ hướng.
- **Bản Đồ Lớn** (bigmap.js): giấy da, màu nước theo vùng, cây và đá vẽ mực, sông xanh ngọc, lối mòn nét đứt, cầu ván, bầy quái tô màu có nét chéo kèm thẻ cấp, la bàn, thước tỉ lệ, khung viền. Phần nền vẽ sẵn một lần (`buildBase`), mỗi lần làm mới chỉ vẽ thêm lớp chọn và chấm người chơi.

## Bước 14 · Dẫn đường

- `js/nav.js` (mới): `G.setNav`, `G.clearNav`, `G.navPath` (đi thẳng được thì thẳng, bị sông chặn thì vòng qua một hoặc hai cầu), `G.navUpdate`, `G.drawNav`.
- Chọn địa điểm trên Bản Đồ Lớn (bầy quái, Boss, NPC Cửa Hàng, Trụ Nước Thánh gần nhất) là bật dẫn đường: mũi tên vàng quanh chân nhân vật, ô "Tên · khoảng cách" ở góc trái (chạm để hủy), chấm vàng viền trắng trên bản đồ nhỏ, đường nét đứt vàng có mũi tên trên Bản Đồ Lớn. Tới nơi thì tự tắt.

## Bước 15 · Minimap nhìn từ trên cao, thêm bãi quái, giao diện icon, ô dùng nhanh

- **Minimap kiểu ảnh chụp trên không** (`buildAerial` trong ui.js): vẽ sẵn một lần cả thế giới (nền cỏ/đất/đầm/vùng tối theo khu, ruộng, sông có bờ cát, ao, mái nhà làng, tán cây có bóng, đá, cầu, trụ nước), rồi mỗi khung chỉ cắt phần quanh nhân vật. Chấm bầy quái, trụ nước, NPC, Boss, dẫn đường vẫn vẽ chồng lên.
- **Bãi quái**: 44 bãi (trước 28), mỗi bãi 18 con (trước 12), thêm nhiều bãi dưới Lv 50, mỗi bãi trải rộng hơn nhiều cấp. `MONSTER.LEASH` 130 → 340 (quái đi lang thang xa nhà hơn), quái lẻ 200 con.
- **Bỏ chip "Trụ Nước Thánh gần nhất"** (đã có dẫn đường).
- **Cửa hàng mua trực tiếp từ NPC** (shop.js): lại sát NPC (`SHOP.TALK_RANGE`) thì khung trao đổi tự hiện, NPC Lão Tám chào/cảm ơn bằng câu ngẫu nhiên (`SHOP.GREETINGS / THANKS / BROKE`, viết lại thoại tùy ý). Đóng khung rồi vẫn còn nút "Nói chuyện" (hoặc phím B) khi còn đứng gần. Hết nút "Cửa hàng".
- **Icon dưới minimap**: icon túi (kèm số vàng, phím I) và icon người (kèm số điểm chưa cộng, phím C). Bỏ nút chữ. Vòng cấp độ chỉ để xem, không bấm được.
- **Bảng nhân vật có 2 tab**: "Chỉ số" (cộng điểm, chỉ số, trang bị, lưu) và "Ngoại hình" (phím K). `G.topTabs`, `G.openChar()`, `G.openCos()`.
- **Cụm nút dùng nhanh** (góc phải dưới, ui-inv.js + css): 3 nút tròn nhiều lớp (viền kim loại, mặt kính, biểu tượng bình theo màu, huy hiệu phím 1/2/3, số lượng "x8", lớp quét hồi chiêu và số giây). Ô trống hiện dấu "+".
- **Gán ô dùng nhanh**: trong Túi đồ mục "Ô dùng nhanh": chạm món tiêu hao rồi chạm ô, hoặc kéo món thả vào ô; món đang ở ô khác thì hai ô đổi chỗ; ✕ để gỡ. Lưu trong `G.char.quick` qua `G.saveGame()` (`G.setQuick`, `G.useQuick` ở inventory.js).

## Bước 16 · HUD màn ngang theo hình mẫu

- **Cố định màn ngang**: đứng dọc thì hiện lớp "Hãy xoay ngang điện thoại" (`#rot`); bấm nút toàn màn hình thì game xin khóa ngang (`screen.orientation.lock`, Android Chrome hỗ trợ). Cả HUD co giãn theo chiều cao màn (biến `--hs`, `fitHud` trong ui.js).
- **Bố cục**: trái trên = chân dung + Lv + tên + HP + EXP + thú cưỡi + vàng; giữa trên = thanh mục tiêu (quái đang đánh, Boss khung to đỏ); phải trên = FPS và giờ, nút toàn màn hình, minimap tròn, tên nơi đứng · Tầng 1, ba icon Túi đồ (số món) / Nhân vật / Bản đồ; trái dưới = cần di chuyển cố định (chạm vào cần thì tâm khung là tâm cần, chạm chỗ khác vẫn là cần nổi); phải dưới = 3 ô dùng nhanh một hàng ngang, tên và số lượng dưới nút.
- Bỏ nút "Về làng" (game không có chức năng này). Chưa có đội, buff, kỹ năng và nút Đánh thường (game đánh tự động) nên các phần đó không vẽ.

## Bước 17 · HUD chiến đấu đầy đủ (Đánh thường, kỹ năng, buff, đồng đội mẫu)

- **Kỹ năng** (`js/skills.js`, không mana, chỉ hồi chiêu): Chém Gió (Thường), Lướt Gió (Hiếm), Băng Trảm (Sử Thi, làm quái chậm), Nộ Long Trảm (Huyền Thoại, quái chảy máu, bản thân tăng công). 3 ô vòng cung phím 1 2 3; viền theo độ hiếm; vòng quét hồi chiêu + số giây. Bảng gán/sắp xếp: nút ≡ hoặc phím V (chạm kỹ năng rồi chạm ô, hoặc ▲▼ đổi thứ tự). Thêm kỹ năng mới: 1 dòng trong `G.SKILLS` + 1 biểu tượng trong ui-skills.js.
- **Đánh thường**: nút lớn góc phải dưới / phím Space. Chip AUTO/TAY trên nút (hoặc Cài đặt) bật tắt tự đánh. `G.attackNow`, `G.playerStrike` ở combat.js.
- **Buff/debuff**: hàng thẻ dưới thanh mục tiêu (xanh = lợi, tím = hại) có đếm ngược. Quái đánh trúng có thể gây Làm Chậm (Slime), Chảy Máu (Sói), Suy Yếu (Oan hồn); Quỷ và Boss ngẫu nhiên. Chết thì xóa hết hiệu ứng.
- **2 ô vật phẩm Q, E** (mặc định Bình nhỏ, Bình vừa): gán từ Túi đồ bằng chạm hoặc kéo thả, hiện số lượng, vòng quét hồi chiêu chung 4 giây, xám khi hết món.
- **Thẻ Bản thân**: thêm dòng Thú cưỡi kèm thanh nhỏ. **Đồng đội**: 3 thẻ MẪU (chưa có chức năng, tắt ở Cài đặt) có icon trạng thái, nhấp nháy đỏ khi máu thấp hoặc dính debuff.
- **Cài đặt** (bánh răng): Tự động đánh, hiện thẻ đồng đội mẫu, Lưu ngay, bảng phím tắt.
- **Bỏ** nút Về làng và nút Cửa hàng (theo yêu cầu: mua trực tiếp qua NPC).
- **Save cũ**: giữ nguyên version. Save có 3 ô dùng nhanh thì lấy 2 ô đầu; thiếu `skills` / `opt` thì dùng mặc định; id lạ hoặc trùng bị thay bằng mặc định (`sanitize` trong skills.js). Lưu thêm `char.skills`, `char.opt`, `char.quick` (2 ô).

## Bước 17b · Bản Đồ Lớn cho màn ngang

- Bản đồ vuông đúng tỉ lệ bên trái (cao hết khung, không bị kéo dãn), bên phải là chú giải, thông tin địa điểm và danh sách bãi quái cuộn riêng (`.mbody`, `.mside` trong css/style.css; markup ở bigmap.js `build`).

## Bước 17c · Chia lại cụm nút
- 3 kỹ năng cách đều quanh nút Đánh thường (cung 180°, 135°, 90°); 2 ô bình Q, E thẳng hàng bên trái cung, số lượng là huy hiệu nhỏ. Chip AUTO nằm trong nút Đánh thường.
- Cần di chuyển mờ hơn (độ mờ 0.32). Thẻ đồng đội mẫu thu nhỏ còn khoảng 1/3: một dòng gồm chân dung, tên, thanh máu, icon trạng thái.

## Bước 17d · Tinh chỉnh độ hoàn thiện
- Minimap tối giản: nền tối bán trong suốt, chỉ chấm bi quanh nhân vật (`MM_RANGE` = 2000) và 2 vòng khoảng cách mờ; không vẽ địa hình (hàm `buildAerial` không còn được gọi).
- Bỏ thanh kẻ dưới dòng Thú cưỡi; đồng đội dùng khung chân dung nhỏ viền màu (SVG) thay chữ cái; khoảng cách các khối bên trái đều 5px.
- Cụm chiến đấu sát vòng cung hơn (bán kính 80px quanh nút Đánh thường), viền tối dày + nền tối mờ phía sau (`.quick::before`).

## Bước 18 · Bố cục theo ảnh mẫu
- Nút góc dưới tính theo chiều cao màn: `--u` = chiều cao / 756 (js/ui.js `fitHud`). Tâm nút Đánh thường (91.7%, 83%); đường kính Đánh thường 120 > kỹ năng 80 > bình 62. 3 kỹ năng vòng cung bán kính 165, nút kỹ năng thứ 4 cùng hàng với Q, E ở đáy màn. Phím 1–4 (kỹ năng), Q, E (bình).
- Bỏ cần cố định: chạm bất kỳ đâu hiện cần nổi mờ (render.js `drawJoystick`), nhả tay là mất.
- Bỏ icon Bản đồ (chạm minimap mở Bản Đồ Lớn), icon nhỏ lại; HUD mờ hơn; thẻ đồng đội về cỡ gần ảnh mẫu.
- Save cũ có 3 kỹ năng: ô thứ 4 tự điền kỹ năng còn thiếu (`sanitize` ở skills.js).

## Bước 19 · Quái dùng hình có animation (Slime)
- **Bộ nạp ảnh** `js/images.js`: `Game.loadImage(đường_dẫn)` nạp một lần, trả về `{img, ok, fail}`. Hình chưa nạp xong hoặc thiếu file thì game vẽ bằng code như cũ, không bị lỗi.
- **Quái dùng hình nhiều khung**: thêm `sheet` vào `G.registerMonster` (xem chú thích đầu `js/monsters/slime.js`). Mỗi hành động một file hình (walk đi, idle đứng, hurt bị đánh, attack ra đòn), các khung xếp ngang, 4 hàng là 4 hướng (xuống, lên, trái, phải). Quái tự chọn hành động và hướng theo lúc đang đi, đứng, bị đánh hay ra đòn.
- **Slime Cỏ** đã dùng bộ Slime 1 (thư mục `img/monsters/slime1/`, khung 64x64, bản có sẵn bóng). Có thêm run.png và death.png trong thư mục để dành, chưa dùng.
- Quái bị đánh giờ giữ trạng thái "bị đánh" 0.25 giây (trước là 0.15) để kịp thấy animation.
- **Thêm quái mới dùng hình**: (1) chép các file hình vào `img/monsters/ten-quai/`; (2) copy `js/monsters/slime.js` thành file mới, sửa id, tên, zone, đường dẫn, số khung, `scale`; (3) thêm một dòng `<script src="js/monsters/ten-quai.js?v=1"></script>` vào index.html cạnh các quái khác. Muốn đổi hình thì đổi số `?v=` sau tên file hình.
- Bản quyền: hình lấy từ gói miễn phí của Craftpix, repo công khai nên cần đọc kỹ giấy phép của họ (dùng trong game, có bắt ghi nguồn không, có cho đăng lại file ảnh không).

## Bước 20 · Hoàn thiện hệ thống quái dùng hình
- **js/monsters.js** đầy đủ cho các quái sau: hành động `idle, walk, run, hurt, attack, death`. Quái **chạy (run)** khi đuổi người chơi hoặc chạy về nhà, thiếu run thì dùng walk. Quái có `death` thì xác nằm lại `deathDur` giây (mặc định 1.2) để chạy animation chết rồi mờ dần, sau đó mới biến mất và hồi sinh như cũ. Quái không có `death` (sói, oan hồn, quỷ, boss hiện tại) vẫn biến mất ngay.
- `frames` có thể bỏ trống: game tự tính = chiều rộng ảnh / `fw`. Hình chỉ **một hàng** thì bỏ `rows`, game tự lật theo hướng quái (`facing: -1` nếu hình vẽ quay mặt sang trái). `ax`, `ay`, `fw`, `fh`, `scale` có giá trị mặc định.
- **Chỉ vẽ quái trong khung màn hình**: `G.monsterOnScreen(m)` (js/monsters.js) kiểm tra theo camera, chừa lề đủ cho thân, tên và thanh máu; render.js chỉ vẽ quái qua hàm này. Chữ tên quái đo một lần rồi nhớ lại cho nhẹ máy. Quái ở xa vẫn chỉ được tính hành vi khi ở gần người chơi như trước.
- **Chấm đỏ trên minimap** cho mọi quái còn sống nằm đúng trong khung màn hình (`G.monsterOnScreen(m, true)`, js/ui.js `drawMinimap`).
- **js/monsters/_mau.js** viết lại thành mẫu đầy đủ để copy khi thêm quái mới. **slime.js** đã có thêm `run` và `death`.
- **Cửa sổ máy tính lớn**: tổng số điểm ảnh khung vẽ giới hạn khoảng 1 triệu (js/render.js `G.resize`, hằng `PX_BUDGET`), nên màn rộng tự giảm độ nét cho nhẹ máy. Điện thoại ngang không bị ảnh hưởng. Thêm biểu tượng tab rỗng để hết báo lỗi favicon 404.

## Bước 20b · Đa chạm (vừa đi vừa đánh vừa dùng skill)
- Nguyên nhân lỗi: các nút (Đánh thường, 4 kỹ năng, 2 bình Q/E) dùng sự kiện `click`, mà trình duyệt chỉ tạo `click` cho ngón đầu tiên chạm màn hình. Đang giữ cần di chuyển (ngón 1) thì ngón thứ hai bấm nút không được.
- Sửa: `G.onPress(nút, hàm)` trong js/input.js chạy ngay lúc chạm xuống (`pointerdown`), ngón nào cũng được; phím Enter hoặc Space trên nút vẫn hoạt động. Dùng cho Đánh thường (ui-skills.js), 4 kỹ năng (ui-skills.js), 2 bình Q/E (ui-inv.js). Nút nào làm sau này nên dùng `G.onPress` thay vì `click`.
- Giữ nút Đánh thường thì đánh liên tục (đánh lặp 90ms một lần, thời gian hồi do `attackNow` lo), nhả ngón là dừng.

## Bước 22 · Nhân vật nam dùng hình
- **js/player-sprite.js** (mới): vẽ nhân vật bằng hình nhiều khung, hình đặt ở `img/player/nam/` (13 file, khung 64x64, 4 hàng hướng: xuống, trái, phải, lên). Có hai bộ: `unarmed` (chưa mặc vũ khí) và `sword` (đã mặc vũ khí ở Túi đồ).
- Hành động: đứng (idle), đi (kéo cần nhẹ), chạy (kéo mạnh hoặc bàn phím), bị đánh (hurt), ra đòn (bộ sword có đòn đứng, đòn lúc đi, đòn lúc chạy). Tay không không có hình đánh nên nhân vật lao nhẹ về phía quái.
- `player.js` thêm `P.dir` (hướng 4 phía), `P.mag` (độ mạnh kéo cần); `combat.js` ghi `P.atkAt` lúc ra đòn và quay mặt về phía quái. Đang cưỡi thú hoặc hình chưa nạp thì vẽ bằng code như cũ (`G.drawAvatar` ở cosmetics.js).
- Lưu ý: tóc, mặt, màu da trong tab Ngoại hình hiện chỉ đổi ở thẻ chân dung và khi cưỡi thú, vì hình nhân vật nam ngoài đồng là một kiểu cố định. Hình death (chết) đã có sẵn trong thư mục nhưng chưa dùng vì nhân vật gục thì được đưa thẳng về làng.
