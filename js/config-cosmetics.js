/*
  CẤU HÌNH NGOẠI HÌNH VÀ THÚ CƯỠI (tách riêng khỏi config.js)
  Đây là bảng độ hiếm RIÊNG của ngoại hình, không liên quan trang bị chiến đấu (trang bị chỉ phân theo khu và cấp +N).

  RARITY   4 bậc độ hiếm: tên, màu
  RATES    tỷ lệ ra từng bậc khi quay (trọng số, cộng lại không cần đúng 100)
  PITY     bảo hiểm: quay liên tục PITY lần mà chưa ra bậc cuối thì lần kế chắc chắn ra bậc cuối
  TEN      quay x10 chắc chắn có ít nhất 1 món bậc từ TEN_MIN_RARITY trở lên
  DUP_GOLD quay trúng món đã có thì đổi thành vàng, theo bậc
  Mỗi danh mục (hair tóc, face khuôn mặt, skin màu da, mount thú cưỡi) là danh sách món:
    id, name, r (bậc 0 đến 3), hình dạng/màu để vẽ, và bonus (không bắt buộc) cộng nhẹ vào chỉ số khi đang mặc.
    bonus dùng cùng tên với trang bị: str vit agi dex hp atk def spd aspd eva leech
  Món có free: true là món tặng sẵn từ đầu.
  Muốn thêm món mới: thêm 1 dòng vào danh mục tương ứng. Hình vẽ nằm ở js/cosmetics.js (G.drawAvatar).
*/
(function (G) {
  'use strict';
  var C = G.CFG;
  C.COSMETICS = {
    RARITY: [{ name: 'Thường', color: '#b8c0cc' }, { name: 'Hiếm', color: '#5aa9ff' }, { name: 'Sử thi', color: '#b47aff' }, { name: 'Huyền thoại', color: '#ffb23a' }],
    RATES: [70, 22, 7, 1],
    PITY: 40,
    TEN_MIN_RARITY: 1,
    DUP_GOLD: [60, 250, 1000, 4000],
    CATS: [{ id: 'hair', name: 'Tóc' }, { id: 'face', name: 'Khuôn mặt' }, { id: 'skin', name: 'Màu da' }, { id: 'mount', name: 'Thú cưỡi' }],

    // style: short (ngắn), spiky (gai), long (dài), pony (đuôi ngựa)
    hair: [
      { id: 'h_den',   name: 'Đen ngắn',        r: 0, style: 'short', color: '#2a1f1a', free: true },
      { id: 'h_nau',   name: 'Nâu ngắn',        r: 0, style: 'short', color: '#6a4528' },
      { id: 'h_vang',  name: 'Vàng ngắn',       r: 0, style: 'short', color: '#d8b24a' },
      { id: 'h_ngua',  name: 'Đen đuôi ngựa',   r: 1, style: 'pony',  color: '#1c1a22', bonus: { agi: 1 } },
      { id: 'h_bac',   name: 'Bạc dài',         r: 1, style: 'long',  color: '#cfd6e2', bonus: { dex: 1 } },
      { id: 'h_do',    name: 'Đỏ gai',          r: 2, style: 'spiky', color: '#d8402e', bonus: { str: 1, atk: 3 } },
      { id: 'h_bien',  name: 'Xanh biển dài',   r: 2, style: 'long',  color: '#2f8fd8', bonus: { agi: 1, eva: 0.01 } },
      { id: 'h_sao',   name: 'Tím ánh sao',     r: 3, style: 'spiky', color: '#a46cff', glow: true, bonus: { dex: 2, str: 1 } }
    ],
    // eye: màu mắt; mouth: smile (cười) flat (lạnh) grin (toe); mark: scar (sẹo) blush (má hồng) none
    face: [
      { id: 'f_thuong', name: 'Bình thường',   r: 0, eye: '#20242c', mouth: 'flat',  mark: 'none', free: true },
      { id: 'f_cuoi',   name: 'Tươi cười',     r: 0, eye: '#20242c', mouth: 'smile', mark: 'none' },
      { id: 'f_ngau',   name: 'Ngầu lạnh',     r: 1, eye: '#20242c', mouth: 'flat',  mark: 'scar', bonus: { atk: 2 } },
      { id: 'f_nghich', name: 'Tinh nghịch',   r: 1, eye: '#20242c', mouth: 'grin',  mark: 'blush', bonus: { agi: 1 } },
      { id: 'f_vang',   name: 'Mắt vàng',      r: 2, eye: '#f2c230', mouth: 'flat',  mark: 'none', bonus: { dex: 1, hp: 20 } },
      { id: 'f_do',     name: 'Mắt đỏ sẹo',    r: 2, eye: '#ff4a3a', mouth: 'grin',  mark: 'scar', bonus: { str: 1, leech: 0.01 } },
      { id: 'f_xanh',   name: 'Mắt lam sáng',  r: 3, eye: '#4af0ff', mouth: 'smile', mark: 'none', glow: true, bonus: { dex: 2, eva: 0.02 } }
    ],
    skin: [
      { id: 's_sang',  name: 'Da sáng',     r: 0, color: '#f2cfa0', free: true },
      { id: 's_ngam',  name: 'Da ngăm',     r: 0, color: '#c8905a' },
      { id: 's_nau',   name: 'Da nâu',      r: 0, color: '#8a5a38' },
      { id: 's_hong',  name: 'Da hồng',     r: 1, color: '#f7b8b0', bonus: { hp: 15 } },
      { id: 's_xam',   name: 'Da xám đá',   r: 2, color: '#9aa2ae', bonus: { def: 4, vit: 1 } },
      { id: 's_xanh',  name: 'Da xanh nhạt', r: 2, color: '#8fd8c8', bonus: { agi: 1, hp: 25 } },
      { id: 's_vang',  name: 'Da ánh kim',  r: 3, color: '#ffd76a', glow: true, bonus: { str: 1, vit: 1, dex: 1, agi: 1 } }
    ],
    // kind chỉ để chọn hình: horse boar wolf deer bear tiger drake unicorn. spd: tăng tốc chạy (0.1 = +10%)
    mount: [
      { id: 'm_ngua',  name: 'Ngựa Nâu',        r: 0, kind: 'horse',   body: '#8a5a38', accent: '#4a2e1a', bonus: { spd: 0.10 } },
      { id: 'm_heo',   name: 'Heo Rừng',        r: 0, kind: 'boar',    body: '#6a5a50', accent: '#e8e0d0', bonus: { spd: 0.08, hp: 30 } },
      { id: 'm_soi',   name: 'Sói Xám',         r: 1, kind: 'wolf',    body: '#8a929e', accent: '#d8dde6', bonus: { spd: 0.15, aspd: 0.03 } },
      { id: 'm_huou',  name: 'Hươu Bạc',        r: 1, kind: 'deer',    body: '#c8ccd4', accent: '#8a6a40', bonus: { spd: 0.15, eva: 0.02 } },
      { id: 'm_gau',   name: 'Gấu Nâu',         r: 2, kind: 'bear',    body: '#6a4430', accent: '#3a2418', bonus: { spd: 0.12, def: 10, hp: 80 } },
      { id: 'm_ho',    name: 'Hổ Lửa',          r: 2, kind: 'tiger',   body: '#e8802a', accent: '#2a1a10', bonus: { spd: 0.20, atk: 8 } },
      { id: 'm_rong',  name: 'Rồng Con',        r: 3, kind: 'drake',   body: '#3a9a6a', accent: '#ff9a3a', glow: true, bonus: { spd: 0.25, atk: 15, hp: 120, leech: 0.02 } },
      { id: 'm_kylan', name: 'Kỳ Lân Ánh Sao',  r: 3, kind: 'unicorn', body: '#f2f0ff', accent: '#a98cff', glow: true, bonus: { spd: 0.30, eva: 0.05, hp: 150, def: 12 } }
    ]
  };
})(window.Game);
