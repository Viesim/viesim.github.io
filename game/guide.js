/* Sơ Yếu Lý Lịch: what is worth looking at right now. Suggestions for the year and goals for a life.
   Reads the state only: draws no random numbers and changes nothing, so it can be asked as often as the screen is drawn. */
(function (SY) {
  'use strict';
  const { X, M } = SY, has = (S, id) => S.ach.includes(id), held = S => !!(S.jail || S.mil || SY.wayOut(S) || (S.sin && S.sin.run !== undefined));
  const LAWLESS = SY.LAWLESS = ['sin', 'drug', 'theft'], NOTIP = SY.NOTIP = ['nghiviec', 'veso', 'thammy', 'game'];   // có trong danh sách nhưng trò chơi không mời

  /* ---------- goals: every milestone, the ages at which it can still be reached, and a hint ---------- */
  const corp = S => SY.isCorp(S), uni = S => !!S.edu.uni, co = S => SY.allBiz(S).some(b => b.k === 'cty'), sing = S => !!(S.star && S.star.sing), tik = S => !!(S.star && S.star.tik), lec = S => SY.isLec(S), state = S => !!S.job && ['civil', 'army', 'police'].includes(S.job.k);
  /* [tuổi từ, tuổi đến, gợi ý, đang ở đúng chỗ để làm (được xếp lên trước)] */
  const G = SY.GOALS = {
    concung: [20, 85, ['Cưới người có con riêng và đối xử tốt với đứa trẻ: thân từ 66 trở lên', 'Marry someone with a child and be good to them: closeness of 66 or more'], S => SY.stepOf(S).length > 0],
    songtiep: [18, 100, ['Đăng ký hiến mô, tạng trong Hoạt động, và nói với gia đình', 'Register as an organ donor under Activities, and tell your family'], S => !!S.fl.hien],
    totruong: [20, 88, ['Sống ở chung cư, vào ban quản trị và không nhận phong bì', 'Live in a flat, join the management board and take no envelopes'], S => !!S.ap && S.ap.bq !== undefined],
    vancuoc: [18, 75, ['Chạy xe qua ứng dụng khoảng mười năm', 'Ride for an app for about ten years'], S => SY.riding(S)],
    convui: [22, 80, ['Mở trang của con trong Quan hệ: niềm vui của con lúc 18 tuổi cần từ 68', 'Open your child\'s page under People: their happiness at 18 must be 68 or more'], S => S.rel.some(r => r.alive && r.role === 'child' && r.age < 18)],
    tinhtao: [20, 100, ['Dừng lại và tự gọi số chính thức mỗi khi có lời mời lạ', 'Stop and call the official number yourself whenever something seems odd'], S => !!S.scm && S.scm.ok > 0],
    noithat: [18, 100, ['Có chuyện cũ chưa nói thì tự nói ra trước, trong Hoạt động', 'If you carry an old secret, tell it first, under Activities'], S => (S.sec || []).length > 0],
    tuyenqg: [8, 34, ['Theo nghiệp thể thao từ nhỏ, mở mục Thể thao trong Học và việc', 'Take up a sport young: open Sport under School, work'], S => !S.sp || !S.sp.end],
    vangsea: [14, 34, ['Lên đội tuyển rồi giành vàng ở SEA Games, tổ chức vào năm lẻ', 'Make the national team, then win gold at the SEA Games, held in odd years'], S => SY.spOn(S)],
    olympic: [16, 36, ['Trình độ thể thao trên 88 mới có cơ hội thật ở Olympic', 'You need a sporting level above 88 for a real chance at the Olympics'], S => SY.spOn(S)],
    xuatngoai: [18, 36, ['Cầu thủ giỏi được đội Thái Lan, Hàn Quốc, Nhật Bản, châu Âu mời', 'Good players get offers from Thailand, Korea, Japan and Europe'], S => SY.spOn(S)],
    top100: [17, 36, ['Đánh quần vợt hoặc cầu lông chuyên nghiệp', 'Play tennis or badminton professionally'], S => SY.spOn(S) && ['tn', 'bm'].includes(S.sp.s)],
    hlvtruong: [28, 66, ['Giải nghệ rồi làm huấn luyện viên. Có bằng thì vào nghề ở nấc cao hơn', 'Retire, then coach. A licence starts you higher up'], S => !!S.sp && !!S.sp.end],
    typhunong: [22, 76, ['Làm nông với diện tích lớn, đúng năm được giá', 'Farm a large area in a year of high prices'], S => !!S.farm],
    khoiung: [30, 95, ['Tầm soát để thấy sớm, chữa đủ năm năm', 'Screen early, then complete five years of treatment'], S => (S.ill || []).some(x => x.id === 'k' && x.k && !x.ok)],
    hsg: [14, 17, ['Lớp 11, 12, học lực trên 70: vào Hoạt động, mục Học hành', 'In grades 11 and 12 with learning above 70: Activities, Learning'], S => !!S.edu.grade],
    olyqt: [15, 18, ['Có giải quốc gia rồi mới được gọi đi thi quốc tế', 'Win a national prize first, then you may be called up'], S => !!S.fl.hsg],
    ioai: [15, 18, ['Giỏi Toán và học lực cao khi còn học cấp ba', 'Be good at maths with high learning while in high school'], S => !!S.edu.grade],
    hocbong: [16, 20, ['Nộp hồ sơ học bổng lúc đăng ký nguyện vọng đại học', 'Apply for scholarships when you list your universities'], S => !!S.edu.grade],
    olpsv: [18, 24, ['Khi học đại học, vào Hoạt động, mục Học hành', 'At university, look under Activities, Learning'], uni],
    olpai: [18, 24, ['Khi học đại học, lập đội ba người đi thi', 'At university, form a team of three and enter'], uni],
    icpc: [18, 24, ['Ở đại học, lập đội lập trình trong Hoạt động, mục Học hành', 'At university, form a programming team under Activities, Learning'], uni],
    thukhoa: [18, 26, ['Tốt nghiệp đại học với GPA từ 3,6', 'Graduate with a GPA of 3.6 or more'], uni],
    dunglai: [24, 60, ['Cố có con nhiều năm không được, rồi cùng nhau dừng lại trong mục Chuyện có con', 'After years of trying for a child, decide together to stop, under Trying for a child'], S => !!S.ttc && S.ttc.y >= 1 && !S.ttc.end],
    lamhoa: [18, 100, ['Mở trang của người bạn đang giận trong Quan hệ rồi làm hòa', 'Open the page of a friend you fell out with and make peace'], S => SY.pals(S).some(r => r.pal.x)],
    bacthay: [6, 100, ['Tập một sở thích đều mỗi năm tới tay nghề 80', 'Practise one hobby every year to a skill of 80'], S => !!S.hob],
    giaiso: [12, 90, ['Sở thích đủ tay nghề thì có cuộc thi trong mục Sở thích', 'With enough skill, contests open under Hobbies'], S => !!S.hob],
    rasach: [18, 95, ['Viết lách tới tay nghề 66 rồi gửi bản thảo', 'Reach 66 in writing, then send a manuscript'], S => !!SY.hobOf(S, 'viet')],
    thucung: [6, 100, ['Nhận nuôi chó hoặc mèo trong Hoạt động, mục Giải trí', 'Adopt a dog or cat under Activities, Fun'], S => !S.mil && !S.abroad],
    hocnghe: [22, 62, ['Mở AI và nghề của bạn, chọn một nghề đang mở rộng để học lại', 'Open AI and your work, then retrain for a growing trade'], S => S.year > 2030],
    xaynha: [22, 90, ['Mua đất ở rồi bấm Xây nhà', 'Buy a residential plot, then choose Build a house'], S => S.assets.some(a => a.k === 'land' && !a.farm)],
    daohan: [22, 60, ['Mua bảo hiểm hỗn hợp và đóng đủ 15 năm', 'Buy a savings policy and pay for all 15 years'], S => !!(S.ins && S.ins.me && S.ins.me.k === 'hh')],
    baove: [25, 80, ['Giữ một hợp đồng bảo hiểm nhân thọ còn hiệu lực, khai đúng sức khỏe', 'Keep a life policy in force, with an honest health declaration'], S => !!(S.ins && S.ins.me)],
    xuatngu: [18, 25, ['Viết đơn tình nguyện nhập ngũ, hoặc nhận lệnh gọi', 'Volunteer for service, or answer the call-up'], S => !S.fl.vet],
    duhocsinh: [17, 45, ['Mở mục Du học trong Học và việc', 'Open Study abroad under School, work'], S => !S.job],
    hbcp: [17, 40, ['Xin học bổng chính phủ khi nộp hồ sơ du học', 'Ask for a government scholarship when applying abroad'], S => !!(S.fl.ielts)],
    ket_hon: [20, 70, ['Tìm người yêu trong Hoạt động, rồi bàn chuyện cưới', 'Find someone under Activities, then talk about marriage'], S => S.rel.some(r => r.alive && r.role === 'partner')],
    lambome: [20, 50, ['Sinh con hoặc nhận con nuôi', 'Have or adopt a child'], S => S.rel.some(r => r.alive && r.role === 'spouse')],
    connuoi: [22, 65, ['Vào Hoạt động, mục Bạn bè và cộng đồng', 'Look under Activities, People and community'], S => S.cash > 3e8],
    congchuc: [22, 45, ['Ôn thi rồi đăng ký ở bảng tuyển công chức', 'Study, then sign up on the civil service board'], S => SY.hasDeg(S, 'dh')],
    lanhdao: [28, 58, ['Vào nhà nước, vào Đảng và giữ xếp loại tốt nhiều năm', 'Join the state sector and the Party, and keep good ratings'], state],
    caocap: [40, 62, ['Đi hết đường chức vụ, tới cấp trung ương', 'Climb the posts all the way to the central level'], S => has(S, 'lanhdao')],
    tuong: [40, 60, ['Vào quân đội hoặc công an và giữ chức chỉ huy cao', 'Join the army or police and hold a high command'], S => SY.isArms(S)],
    daibieu: [21, 70, ['Uy tín cao thì được giới thiệu ứng cử', 'With high standing you may be put forward'], S => S.st.rep >= 65],
    quanly: [24, 58, ['Xem Đường thăng tiến trong Học và việc', 'See the career ladder under School, work'], S => corp(S) || SY.isUnit(S)],
    giamdoc: [30, 60, ['Lên quản lý trước, giữ kết quả công việc cao', 'Become a manager first and keep performance high'], S => corp(S) && S.job.lv >= 4],
    tgd: [38, 62, ['Từ ghế giám đốc đi tiếp lên cao nhất', 'From director, go on to the very top'], S => corp(S) && S.job.lv >= 5],
    dungdau: [38, 62, ['Lên lãnh đạo ở trường học, bệnh viện hoặc viện công', 'Lead a public school, hospital or institute'], S => SY.isUnit(S)],
    tiensi: [24, 60, ['Làm nghiên cứu sinh sau khi có bằng thạc sĩ', "Do doctoral study after a master's"], S => SY.hasDeg(S, 'ths') || !!(S.edu.pg && S.edu.pg.lv === 'ts')],
    noitru: [23, 31, ['Học ngành Y khoa, rồi thi nội trú một lần ngay khi ra trường', 'Study medicine, then sit the residency exam once, right after graduating'], S => !!SY.medDeg(S) || SY.inResidency(S)],
    ck2: [30, 60, ['Làm bác sĩ có chuyên khoa vài năm rồi học chuyên khoa II', 'Work as a specialist for some years, then take the second degree'], S => !!SY.docLv(S)],
    doitac: [18, 78, ['Mở kinh doanh, rồi vào mục Hợp đồng của cơ sở', 'Start a business, then open its Contracts section'], S => SY.allBiz(S).length > 0],
    dinhcu: [22, 55, ['Du học, xin việc ở lại, rồi xin visa lao động hoặc thường trú', 'Study abroad, find a job there, then get a work visa or residence'], S => !!S.abroad && !!S.abroad.st],
    dukhach: [18, 85, ['Mỗi năm đi một nơi mới trong mục Đi du lịch', 'Visit somewhere new each year under Travel'], () => true],
    namchau: [18, 82, ['Đi đủ châu Á, Âu, Mỹ, Đại Dương và Phi', 'Travel to Asia, Europe, the Americas, Oceania and Africa'], () => true],
    truonglab: [30, 68, ['Làm giảng viên có bằng tiến sĩ, công bố nhiều bài', 'Lecture with a doctorate and publish often'], lec],
    pgs: [32, 68, ['Giảng viên tiến sĩ, đủ bài báo và số năm dạy', 'A lecturer with a doctorate, enough papers and years'], lec],
    gs: [38, 70, ['Sau khi là phó giáo sư', 'After associate professor'], S => has(S, 'pgs')],
    casi: [15, 60, ['Theo nghề ca sĩ, đạt 3 triệu người theo dõi', 'Take up singing and reach 3 million followers'], sing],
    liveshow: [16, 65, ['Ca sĩ có đủ khán giả thì tổ chức được liveshow', 'A singer with enough fans can hold a concert'], sing],
    trieufollow: [15, 65, ['Mở kênh TikTok và đăng đều', 'Start a TikTok channel and post often'], tik],
    hoakhoi: [18, 27, ['Vào Hoạt động, mục Ngoại hình và tên tuổi', 'Look under Activities, Looks and fame'], S => SY.beaOf(S) >= 65],
    nguoinoitieng: [18, 80, ['Ca hát, làm kênh, thi người đẹp hoặc lên đỉnh sự nghiệp', 'Sing, run a channel, win a pageant or reach the top of a career'], S => SY.fameOf(S) >= 35],
    nha: [20, 80, ['Dành dụm rồi vào Tài sản, mua nhà hoặc vay mua nhà', 'Save, then buy under Assets, with a loan if you like'], S => S.cash + S.inv.dep > 3e8],
    codong: [22, 85, ['Mua cổ phiếu ở sàn chứng khoán, trong Tài sản', 'Buy shares on the exchange, under Assets'], S => SY.netWorth(S) > 3e9],
    chuoi: [22, 80, ['Mở kinh doanh rồi mở thêm chi nhánh', 'Start a business, then open branches'], S => SY.allBiz(S).length > 0],
    doanhnhan: [22, 80, ['Mở công ty và nuôi nó lớn qua 30 tỷ doanh thu', 'Start a company and grow it past 30bn in revenue'], co],
    lensan: [28, 80, ['Công ty đủ lớn và có lãi thì lên sàn được', 'A company that is large enough and profitable can list'], S => has(S, 'doanhnhan')],
    ongba: [42, 95, ['Nuôi con lớn, rồi chờ', 'Raise children, then wait'], S => S.rel.some(r => r.alive && r.role === 'child' && r.age >= 20)],
    luonghuu: [50, 75, ['Đóng bảo hiểm xã hội đủ 15 năm trước khi nghỉ', 'Pay into social insurance for 15 years before you stop'], S => S.si.y >= 8 && !S.ret],
    docdac: [18, 90, ['Mua vé số. Khả năng là một phần triệu mỗi tờ', 'Buy lottery tickets. The odds are one in a million each'], () => false],
    noitiep: [0, 0, ['Cuối đời, chọn sống tiếp đời con hoặc cháu', "At the end of a life, carry on as a child or grandchild"], () => false]
  };
  /* mục tiêu còn làm được trong đời này; cái đang ở đúng chỗ đứng trước, rồi tới cái chưa từng đạt ở đời nào */
  SY.goalsNow = function (S, got) {
    return Object.keys(G).filter(k => SY.ACH[k] && !has(S, k) && S.age >= G[k][0] && S.age <= G[k][1]).map((k, i) => ({ k, on: !!G[k][3](S), i })).sort((a, b) => (b.on - a.on) || ((got && got[a.k] ? 1 : 0) - (got && got[b.k] ? 1 : 0)) || a.i - b.i);
  };
  /* đã đi được bao xa: [đang có, cần có, loại số]. Chỉ ghi những mục tiêu có ngưỡng rõ trong trò chơi */
  const best = (l, f) => l.reduce((n, x) => Math.max(n, f(x)), 0), rung = n => S => corp(S) ? [S.job.lv, n, 'cấp', 'rungs'] : null, sk = n => S => SY.spOn(S) ? [Math.round(S.sp.sk), n(S), 'điểm trình độ', 'level'] : null;
  const PG = {
    luonghuu: S => [Math.floor(S.si.y), 15, 'năm đóng', 'years paid'], thukhoa: S => uni(S) && S.edu.uni.gs.length ? [SY.gpa(S.edu.uni), 3.6, 'GPA', 'GPA'] : null, khoiung: S => { const x = (S.ill || []).find(q => q.id === 'k' && q.k && !q.ok); return x ? [x.tx && x.tx !== 'nam' ? x.y || 0 : 0, 5, 'năm chữa', 'years treated'] : null; },
    casi: S => sing(S) ? [S.star.sing.f, 3e6, 'f'] : null, trieufollow: S => tik(S) ? [S.star.tik.f, 1e6, 'f'] : null, nguoinoitieng: S => [Math.round(S.st.fame || 0), 70, 'điểm nổi tiếng', 'fame'], codong: S => [SY.exVal(S) + S.inv.stock, 1e10, 'd'],
    chuoi: S => SY.allBiz(S).length ? [best(SY.allBiz(S), b => b.br || 0), 5, 'chi nhánh', 'branches'] : null, doanhnhan: S => co(S) ? [best(SY.allBiz(S), b => b.k === 'cty' && b.last ? b.last.rev : 0), 30e9, 'd'] : null, doitac: S => SY.allBiz(S).length ? [S.fl.deals || 0, 10, 'hợp đồng', 'contracts'] : null,
    dukhach: S => [Object.keys(S.trv || {}).filter(k => SY.DEST[k]).length, 10, 'nơi', 'places'], namchau: S => [new Set(Object.keys(S.trv || {}).filter(k => SY.DEST[k]).map(k => SY.DEST[k].k).filter(k => 'aemof'.includes(k))).size, 5, 'châu lục', 'continents'], dinhcu: S => S.abroad ? [S.fl.osw || 0, 10, 'năm làm ở nước ngoài', 'years working abroad'] : null,
    quanly: rung(4), giamdoc: rung(5), tgd: rung(7), typhunong: S => S.farm && S.farm.last ? [Math.max(0, S.farm.last.net), 1e9, 'd'] : null, tuyenqg: sk(S => SY.SPK[S.sp.s].nat), olympic: sk(() => 88)
  };
  SY.goalProg = function (S, k) {
    const r = PG[k] && PG[k](S); if (!r) return null; const [a, z, u, e] = r, p = Math.max(0, Math.min(1, a / z)), f = v => u === 'f' ? SY.grp(Math.round(v)) : u === 'd' ? M(Math.round(v)) : Number.isInteger(v) ? [String(v), String(v)] : SY.num(v, 1);
    return { p, t: u === 'f' ? X('{a}/{z} người theo dõi', '{a}/{z} followers', { a: f(a), z: f(z) }) : u === 'd' ? X('{a} trên {z}', '{a} of {z}', { a: f(a), z: f(z) }) : X('{a}/{z} ' + u, '{a}/{z} ' + e, { a: f(a), z: f(z) }) };
  };
  /* mục tiêu đang gần nhất: cái đã chọn, rồi cái đi được xa nhất */
  SY.goalsNear = (S, got, n) => { const l = SY.goalsNow(S, got).map(x => Object.assign(x, { pg: SY.goalProg(S, x.k) })), w = x => (S.goal === x.k ? 9 : 0) + (x.on ? 1 : 0) + (x.pg && x.pg.p > 0 ? 1 + x.pg.p : 0); l.sort((a, b) => w(b) - w(a)); return [l.slice(0, n), l.slice(n)]; };

  /* ---------- the diary folded into decades: which lines still matter years later ---------- */
  const BIG = [[3, /kết hôn|ly hôn|chào đời|qua đời|dấu đỏ\. |phá sản|chung thân|tuyên phạt|tuyên án|đi tù|phạt tù|Olympic|huy chương vàng|lên sàn|bổ nhiệm|truy nã/], [2, /tốt nghiệp|trúng tuyển|tuyển thẳng|thủ khoa|thăng chức|thành lập|đăng ký hộ kinh doanh|đội tuyển quốc gia|huy chương|Giải nghệ|giải nghệ|nghỉ hưu|nhập ngũ|cháu nội|cháu ngoại|căn cước lần đầu|định cư|thường trú|ung thư|đột quỵ, |bão|dịch bệnh/], [1, /^Bạn mua (nhà|căn|biệt thự|chung cư|đất|liền kề|penthouse|shophouse)|xây xong|chính thức quen|trả xong khoản vay|được nhận vào|nghỉ hết việc khác|triệu một tháng\.$/]], DULL = /^(Lương cả năm|Tháng nào|Năm nay chữa|Bạn chữa|Thu nhập)|khán giả năm qua|trại giam|bảo hiểm trả|đọc sách|câu quyết định|sơ tuyển|Thêm một năm trốn/;
  const weigh = i => i.k === 'loss' || i.k === 'end' ? 3 : DULL.test(i.t[0]) ? 0 : (BIG.find(b => b[1].test(i.t[0])) || [0])[0];
  SY.logWeight = weigh;
  /* những năm gần đây để nguyên; năm cũ gom theo từng mười tuổi, mỗi nhóm giữ tối đa n dòng đáng nhớ */
  SY.folds = function (S, keep, n) {
    const cut = S.age - keep, old = S.log.filter(y => y.a <= cut), out = []; if (old.length < 6) return { old: [], now: S.log };
    for (const y of old) { const d = Math.floor(y.a / 10); let g = out[out.length - 1]; if (!g || g.d !== d) out.push(g = { d, a: y.a, ys: [] }); g.z = y.a; g.ys.push(y); }
    for (const g of out) { const all = []; g.n = 0; g.ys.forEach(y => y.i.forEach(i => { g.n++; const w = weigh(i); if (w) all.push({ a: y.a, k: i.k, t: i.t, w, o: all.length }); })); g.big = all.sort((p, q) => q.w - p.w || p.o - q.o).slice(0, n).sort((p, q) => p.o - q.o); }
    return { old: out, now: S.log.filter(y => y.a > cut) };
  };
  SY.goalLate = (S, k) => !has(S, k) && S.age > G[k][1];

  /* ---------- suggestions for this year ----------
     each: k id, w weight (higher first), l what, s why, a and v the button action */
  SY.tips = function (S, tried) {
    if (!S.alive || S.age < 6 || held(S)) return [];
    const out = [], add = (k, w, l, s, a, v) => out.push({ k, w, l, s, a, v }), acts = SY.acts(S), can = id => { const a = acts.find(x => x.id === id); return a && !a.off ? a : null; }, near = S.rel.filter(r => r.alive), spare = S.cash + S.inv.dep, grown = S.age >= 18;
    const debt = S.loans.reduce((t, l) => t + l.bal, 0);
    { const x = (S.ill || []).find(q => q.k && !q.ok && !q.tx); if (x && grown) add('benh', 99, X('Chữa {n}', 'Treat your {n}', { n: SY.low(SY.illName(x)) }), ['Bệnh nặng lên mỗi năm nếu không chữa', 'It gets worse every year it is left alone'], 'open', 'ill'); }
    if (S.sp && !S.sp.end && S.sp.of.length) add('sport', 93, X('{n} đội muốn ký với bạn', '{n} teams want to sign you', { n: String(S.sp.of.length) }), ['Lời mời chỉ còn trong năm nay', 'The offers are open this year only'], 'open', 'sport'); else if (SY.spOn(S) && SY.spLeft(S) > 1 && !S.jail && !S.mil && !S.abroad) add('sport', 71, X('Tập {n}', 'Train for {m}', { n: SY.low(SY.spName(S.sp))[0], m: SY.low(SY.spName(S.sp))[1] }), X('Còn {n} lượt tập năm nay', '{n} training moves left this year', { n: String(SY.spLeft(S)) }), 'open', 'sport');
    if (S.farm && SY.farmLeft(S) > 1 && !SY.farmOff(S)) add('farm', 69, ['Chăm ruộng vườn', 'Tend the farm'], X('Còn {n} lượt việc đồng năm nay', '{n} farm moves left this year', { n: String(SY.farmLeft(S)) }), 'open', 'farm');
    if (S.big && grown) add('big', 73, SY.SHOCK[S.big.k].t, ['Xem năm nay giá cả, việc làm đổi ra sao', 'See what it does to prices and jobs this year'], 'open', 'money');
    if (grown && !SY.hiOf(S).r && can('bhyt')) add('bhyt', 76, ['Mua bảo hiểm y tế', 'Buy health insurance'], ['Bạn đang không có thẻ. Một ca bệnh nặng sẽ phải tự trả hết', 'You have none. A serious illness would be entirely on you'], 'do', 'bhyt');
    if (S.age >= 40 && S.age % 2 === 0 && can('tamsoat')) add('tamsoat', 57, ['Tầm soát ung thư', 'Get screened for cancer'], ['Thấy sớm thì rẻ hơn và dễ chữa hơn', 'Found early, it is cheaper and easier to treat'], 'do', 'tamsoat');
    if (S.st.hp < 45 && can('kham')) add('kham', 100, ['Đi khám sức khỏe', 'Get a health check'], X('Sức khỏe chỉ còn {n}', 'Your health is down to {n}', { n: String(Math.round(S.st.hp)) }), 'do', 'kham');
    else if (S.st.hp < 60 && can('gym') && !S.fl.gym) add('gym', 60, ['Chăm sức khỏe', 'Look after your health'], X('Sức khỏe đang là {n}', 'Your health is at {n}', { n: String(Math.round(S.st.hp)) }), 'open', 'act|hp');
    if (S.st.joy < 40) add('joy', 95, ['Làm gì đó cho vui', 'Do something fun'], X('Tinh thần chỉ còn {n}', 'Your mood is down to {n}', { n: String(Math.round(S.st.joy)) }), 'open', 'act|fun');
    if (grown && S.cash < 0) add('no', 98, ['Xem lại chi tiêu', 'Look at your spending'], ['Bạn đang tiêu quá số tiền mình có', 'You are spending more than you have'], 'open', 'money');
    else if (grown && debt > 0 && debt > SY.netWorth(S) && debt > 5e7) add('no', 62, ['Xem các khoản nợ', 'Look at your debts'], X('Tổng nợ {v}, lớn hơn tài sản ròng', 'You owe {v}, more than your net worth', { v: M(debt) }), 'open', 'money');
    const idle = grown && !S.job && !S.biz && !S.ret && !SY.selfWork(S) && SY.canWork(S) && S.age < SY.LAW.retire[S.me.sex];
    if (idle) add('viec', 97, ['Xem bảng tuyển dụng', 'See the job board'], ['Bạn đang không có việc làm', 'You have no job right now'], 'open', 'jobs|emp');
    if (S.job && !S.ret && (SY.isCorp(S) || SY.isUnit(S))) { const n = SY.rungNext(S), miss = n ? n.c.filter(c => !c.ok).length : 9; if (n && miss <= 1) add('thang', miss ? 58 : 78, X('Tiến lên {t}', 'Move up to {t}', { t: SY.low(n.t) }), miss ? ['Còn thiếu một điều kiện', 'One condition to go'] : ['Đã đủ điều kiện, xem cách tăng khả năng', 'You meet the conditions; see how to raise your odds'], 'open', 'ladder'); }
    const fresh = acts.filter(a => a.fresh && !a.off && !LAWLESS.includes(a.cat) && !NOTIP.includes(a.id)); if (fresh.length) add('moi', 85, X('{n} hoạt động mới mở ở tuổi {a}', '{n} new activities at age {a}', { n: String(fresh.length), a: String(S.age) }), [fresh.slice(0, 3).map(a => a.l[0]).join(', '), fresh.slice(0, 3).map(a => a.l[1]).join(', ')], 'open', 'act|top');
    if (SY.medDeg(S) && !S.ret && !SY.ckWhy(S, 'ck1').length) add('ck', 80, ['Học chuyên khoa I', 'Train as a specialist'], ['Lương viện tư, phụ cấp và phòng khám đều cần chuyên khoa', 'Private pay, allowances and a clinic all depend on a specialty'], 'open', 'doc');
    { const L = SY.allBiz(S), i = L.findIndex(b => (b.of || []).length && !b.off); if (i >= 0) add('hopdong', 77, X('Có công ty muốn hợp tác với {n}', 'A firm wants to work with {n}', { n: SY.bizName(L[i]) }), ['Lời mời chỉ còn trong năm nay', 'The offer is open this year only'], 'bzgo', i + ',5'); }
    if (S.abroad && S.abroad.st === 2) add('osw', 57, ['Sắp xếp cuộc sống ở nước ngoài', 'Plan your life abroad'], ['Xin tăng lương, nhảy việc, thường trú, đón gia đình', 'Ask for a raise, change jobs, apply for residence, bring family'], 'open', 'osw');
    if (S.edu.grade >= 10 && !S.fl.ielts && can('ngoaingu')) add('anh', 56, ['Học tiếng Anh, thi IELTS', 'Study English and sit the IELTS'], ['Có thể được cộng điểm khi xét đại học', 'It may add points to university applications'], 'open', 'act|edu');
    if (S.edu.grade === 12) add('hb', 70, ['Tính đường sau lớp 12', 'Plan for after grade 12'], ['Xem du học và học bổng trước khi đăng ký nguyện vọng', 'Look at studying abroad and scholarships before you list universities'], 'open', 'os');
    if (uni(S) && can('thuctap')) add('tt', 72, ['Đi thực tập', 'Do an internship'], ['Ra trường xin việc dễ hơn', 'It makes the first job easier to get'], 'do', 'thuctap');
    if (S.age >= 21 && S.age <= 48 && !near.some(r => ['spouse', 'partner'].includes(r.role)) && !S.abroad) add('yeu', 50, ['Tìm người yêu', 'Look for love'], ['Ứng dụng hẹn hò, mai mối, bạn bè giới thiệu', 'A dating app, a matchmaker, friends of friends'], 'open', 'love');
    const far = near.filter(r => ['spouse', 'child', 'mother', 'father', 'partner'].includes(r.role) && r.c < 45 && r.age >= 3).sort((a, b) => a.c - b.c)[0];
    if (far) add('than', 74, X('Dành thời gian cho {n}', 'Spend time with {n}', { n: far.n }), X('Độ thân thiết chỉ còn {c}', 'You have grown apart: closeness {c}', { c: String(Math.round(far.c)) }), 'open', 'person|' + far.id);
    if (grown && !S.abroad && S.cash > 1.5e8 && S.cash > spare * 0.6) add('tien', 48, ['Cho tiền làm việc', 'Put your money to work'], X('{v} tiền mặt chưa gửi, chưa đầu tư', '{v} in cash, neither saved nor invested', { v: M(S.cash) }), 'open', 'money');
    if (S.age >= 24 && !S.abroad && spare > 8e8 && !S.assets.some(a => a.k === 'home')) add('nha', 54, ['Xem nhà để mua', 'Look at homes to buy'], ['Bạn đang ở thuê hoặc ở nhờ', 'You are renting or living with family'], 'open', 'shop');
    if (S.age >= 23 && S.age < 60 && !S.abroad && spare > 3e8 && !SY.allBiz(S).length && !state(S)) add('kd', 40, ['Mở kinh doanh', 'Start a business'], ['Hộ kinh doanh hoặc công ty, chọn vốn từ nhỏ tới lớn', 'A household business or a company, at any size you can fund'], 'open', 'biz');
    if (S.age >= 62 && !S.will && SY.netWorth(S) > 2e8) add('dichuc', 66, ['Lập di chúc', 'Write a will'], ['Không có di chúc thì tài sản chia theo luật', 'Without one your estate is divided by law'], 'will');
    /* gợi ý khám phá: một việc chưa từng thử, đổi theo tuổi */
    if (tried) { const l = acts.filter(a => !a.off && !a.fresh && !tried[a.id] && !LAWLESS.includes(a.cat) && !NOTIP.includes(a.id)); if (l.length) { const a = l[S.age * 7 % l.length]; add('thu', 52, X('Thử: {l}', 'Try: {l}', { l: SY.low(a.l) }), a.s || ['Bạn chưa làm việc này ở đời nào', 'You have not done this in any life'], 'open', a.pan || (a.opts ? 'actopt|' + a.id : 'act|' + a.cat)); } }
    /* cùng một gợi ý không đứng đầu mãi: hai năm một lần nhường chỗ, trừ việc gấp */
    return out.map(x => Object.assign(x, { w: x.w < 90 && (S.age + x.k.length) % 3 === 0 ? x.w - 25 : x.w })).sort((a, b) => b.w - a.w).slice(0, 3);
  };
})(globalThis.SY = globalThis.SY || {});
