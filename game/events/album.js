/* Sơ Yếu Lý Lịch: finding the album the last generation left behind. */
(function (SY) {
  'use strict';
  const { E, c, free } = SY.kit, { X } = SY;
  E('alb_tim', 'loss', [8, 95], ['Cuốn album trong hộp bánh', 'The album in the biscuit tin'], ['Dọn tủ của {n}, bạn thấy một hộp bánh quy. Bên trong không có bánh, cũng không có kim chỉ. Có {k} tấm ảnh.', 'Clearing {n}\'s cupboard you find a biscuit tin. There are no biscuits inside, and for once no sewing kit. There are {k} photographs.'], [
    c(['Ngồi xuống xem từng tấm', 'Sit down and look at every one'], { joy: 7 }, null, { s: ['Album có trong Hoạt động, mục Giải trí', 'The album is under Activities, Fun'], f: (S, g, p) => { S.fl.albok = 1; return p.s ? X('Sau tấm cuối có một mẩu giấy gấp tư, nét chữ của {n}: "Có một chuyện mình chưa bao giờ dám kể". Trang sau bị xé. Bạn cất nó lại chỗ cũ.', 'Behind the last photo is a slip folded in four, in {n}\'s hand: "There is one thing I never dared to tell." The next page is torn out. You put it back where it was.', p) : X('Có tấm {n} trẻ hơn bạn bây giờ. Bạn nhận ra cái cằm của mình.', 'In one of them {n} is younger than you are now. You recognise your own chin.', p); } }),
    c(['Gọi cả nhà tới xem chung', 'Call the family over to look together'], { joy: 5, bond: { parents: 5, kids: 5, partner: 3, sib: 6 } }, ['Mỗi người nhớ một kiểu. Tới nửa đêm, không ai thống nhất được hôm đó trời nắng hay mưa.', 'Everyone remembers it differently. By midnight nobody can agree whether it rained that day.'], { f: S => { S.fl.albok = 1; } }),
    c(['Cất lên, chưa xem được', 'Put it away, not yet'], { joy: -1 }, ['Bạn đặt hộp lên nóc tủ. Nó ở đó, và đợi được.', 'You put the tin on top of the cupboard. It is there, and it can wait.'])
  ], { chain: 1, when: S => free(S) && !!S.albp });
})(globalThis.SY = globalThis.SY || {});
