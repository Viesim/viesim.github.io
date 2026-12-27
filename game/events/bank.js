/* Sơ Yếu Lý Lịch: more exam questions. Data only.
   A row is [question vi, question en, right answer, three wrong ones]; an answer is one string for both languages or a [vi, en] pair.
   Rows are appended to SY.BANK and SY.AWB, never put in the middle: a save remembers a question by its number. */
(function (SY) {
  'use strict';
  /* dấu phẩy thập phân và dấu chấm phẩy trong tọa độ đổi theo cách viết tiếng Anh */
  const two = x => typeof x === 'string' ? [x, x.replace(/(\d),(\d)/g, '$1.$2').replace(/(\d); /g, '$1, ')] : x;
  const row = r => [[r[0], r[1]], two(r[2]), two(r[3]), two(r[4]), two(r[5])];
  const add = (to, o) => { for (const k in o) to[k] = (to[k] || []).concat(o[k].map(row)); };

  /* ---------- graduation exam, police test, grade 10 ---------- */
  add(SY.BANK, {
    toan: [
      ['Một nguyên hàm của cos x là', 'An antiderivative of cos x is', 'sin x', '-sin x', 'cos x', 'tan x'],
      ['Hình chóp có diện tích đáy 6, chiều cao 5. Thể tích là', 'A pyramid has base area 6 and height 5. Its volume is', '10', '30', '15', '11'],
      ['Chọn 2 học sinh từ 10 học sinh có bao nhiêu cách?', 'How many ways are there to choose 2 pupils out of 10?', '45', '20', '90', '100'],
      ['Phương trình 2ˣ = 32 có nghiệm x bằng', 'The solution of 2ˣ = 32 is x =', '5', '16', '4', '6'],
      ['Khoảng cách từ gốc tọa độ đến điểm (1; 2; 2) là', 'The distance from the origin to the point (1, 2, 2) is', '3', '5', '9', '√5'],
      ['Tiệm cận đứng của đồ thị y = (x + 1)/(x - 2) là', 'The vertical asymptote of y = (x + 1)/(x - 2) is', 'x = 2', 'x = -1', 'y = 1', 'x = -2']],
    ly: [
      ['Quá trình đẳng nhiệt: áp suất khí tăng gấp đôi thì thể tích', 'At constant temperature the pressure of a gas doubles. Its volume', ['giảm một nửa', 'halves'], ['tăng gấp đôi', 'doubles'], ['không đổi', 'stays the same'], ['giảm bốn lần', 'falls to a quarter']],
      ['Hạt nhân có 6 proton và 8 neutron. Số khối là', 'A nucleus has 6 protons and 8 neutrons. Its mass number is', '14', '6', '8', '2'],
      ['Vật 2 kg chịu hợp lực 10 N thì có gia tốc', 'A net force of 10 N acts on a 2 kg body. Its acceleration is', '5 m/s²', '20 m/s²', '12 m/s²', '0,2 m/s²'],
      ['Chất phóng xạ có chu kỳ bán rã 8 ngày. Sau 16 ngày còn lại', 'A radioactive sample has a half-life of 8 days. After 16 days what is left is', '1/4', '1/2', '1/8', '0']],
    hoa: [
      ['Chất nào làm quỳ tím chuyển xanh?', 'Which one turns litmus blue?', 'NaOH', 'HCl', 'NaCl', 'CH₃COOH'],
      ['Phản ứng của chất béo với dung dịch kiềm gọi là phản ứng', 'The reaction of fat with an alkali is called', ['xà phòng hóa', 'saponification'], ['trùng hợp', 'polymerisation'], ['lên men', 'fermentation'], ['trung hòa', 'neutralisation']],
      ['Khối lượng mol của CaCO₃ là', 'The molar mass of CaCO₃ is', '100 g/mol', '84 g/mol', '56 g/mol', '68 g/mol'],
      ['Kim loại dẫn điện tốt nhất là', 'The best electrical conductor among metals is', ['bạc', 'silver'], ['sắt', 'iron'], ['nhôm', 'aluminium'], ['chì', 'lead']]],
    sinh: [
      ['Đơn phân của protein là', 'The building blocks of protein are', ['axit amin', 'amino acids'], ['nucleotide', 'nucleotides'], ['glucose', 'glucose units'], ['axit béo', 'fatty acids']],
      ['Trong chuỗi thức ăn cỏ, châu chấu, ếch, rắn thì châu chấu là', 'In the food chain grass, grasshopper, frog, snake, the grasshopper is a', ['sinh vật tiêu thụ bậc 1', 'primary consumer'], ['sinh vật sản xuất', 'producer'], ['sinh vật tiêu thụ bậc 2', 'secondary consumer'], ['sinh vật phân giải', 'decomposer']],
      ['Quá trình tổng hợp RNA từ khuôn DNA gọi là', 'Making RNA from a DNA template is called', ['phiên mã', 'transcription'], ['dịch mã', 'translation'], ['tái bản', 'replication'], ['đột biến', 'mutation']],
      ['Hội chứng Down liên quan đến thừa một nhiễm sắc thể số', 'Down syndrome comes from an extra copy of chromosome', '21', '13', '18', '23']],
    tin: [
      ['Phép toán logic nào chỉ đúng khi cả hai vế đều đúng?', 'Which logical operation is true only when both sides are true?', 'AND', 'OR', 'XOR', 'NOR'],
      ['Trong Python, len("abcd") trả về', 'In Python, len("abcd") returns', '4', '3', '5', 'abcd'],
      ['Trong cơ sở dữ liệu quan hệ, khóa chính dùng để', 'In a relational database the primary key is there to', ['phân biệt từng bản ghi', 'tell every record apart'], ['mã hóa dữ liệu', 'encrypt the data'], ['sao lưu bảng', 'back up the table'], ['đếm số cột', 'count the columns']],
      ['Địa chỉ IPv4 dài bao nhiêu bit?', 'How many bits long is an IPv4 address?', '32', '16', '64', '128']],
    van: [
      ['"Áo chàm đưa buổi phân ly", lấy áo chàm để chỉ người. Đó là biện pháp', '"Indigo shirts see them off at the parting": the shirt stands for the people. This device is', ['hoán dụ', 'metonymy'], ['so sánh', 'simile'], ['nói quá', 'hyperbole'], ['điệp ngữ', 'repetition']],
      ['Câu "Bạn An học rất chăm, vì vậy bạn ấy tiến bộ nhanh" có quan hệ', 'In "An studies hard, so she improves fast" the two halves are linked by', ['nguyên nhân và kết quả', 'cause and effect'], ['tương phản', 'contrast'], ['lựa chọn', 'choice'], ['tăng tiến', 'escalation']],
      ['Đoạn văn nêu ý chính ở câu cuối được viết theo cách', 'A paragraph that states its main idea in the last sentence is', ['quy nạp', 'inductive'], ['diễn dịch', 'deductive'], ['song hành', 'parallel'], ['móc xích', 'linked in a chain']]],
    su: [
      ['Chiến dịch Hồ Chí Minh toàn thắng ngày nào?', 'On what date did the Hồ Chí Minh Campaign end in victory?', '30/4/1975', '2/9/1945', '7/5/1954', '27/1/1973'],
      ['Công cuộc Đổi mới bắt đầu từ năm nào?', 'In which year did the Đổi mới reforms begin?', '1986', '1975', '1991', '1995'],
      ['Liên Hợp Quốc thành lập năm nào?', 'In which year was the United Nations founded?', '1945', '1919', '1949', '1955']],
    dia: [
      ['Việt Nam nằm trong khu vực khí hậu', 'Vietnam lies in the', ['nhiệt đới ẩm gió mùa', 'tropical monsoon zone'], ['ôn đới hải dương', 'temperate oceanic zone'], ['cận nhiệt khô', 'dry subtropical zone'], ['hoang mạc', 'desert zone']],
      ['Nơi có mật độ dân số cao nhất trong các vùng sau là', 'Which of these regions has the highest population density?', ['Đồng bằng sông Hồng', 'Red River Delta'], ['Tây Nguyên', 'Central Highlands'], ['Trung du và miền núi phía Bắc', 'Northern midlands and mountains'], ['Bắc Trung Bộ', 'North Central Coast']],
      ['Vịnh Hạ Long thuộc tỉnh nào?', 'Hạ Long Bay is in which province?', 'Quảng Ninh', 'Thanh Hóa', 'Khánh Hòa', 'Quảng Trị']],
    anh: [
      ['Điền từ: The book ___ I bought yesterday is great.', 'Fill in: The book ___ I bought yesterday is great.', 'which', 'who', 'whose', 'where'],
      ['Điền từ: English ___ all over the world.', 'Fill in: English ___ all over the world.', 'is spoken', 'speaks', 'is speaking', 'spoke'],
      ['Điền từ: She asked me where I ___.', 'Fill in: She asked me where I ___.', 'lived', 'do live', 'living', 'did live'],
      ['Từ đồng nghĩa với "rapid" là', 'A synonym of "rapid" is', 'fast', 'calm', 'heavy', 'late']],
    ktpl: [
      ['Khi cung không đổi mà cầu tăng thì giá thường', 'Supply stays the same and demand rises. The price usually', ['tăng', 'rises'], ['giảm', 'falls'], ['bằng không', 'drops to zero'], ['đứng yên', 'does not move']],
      ['Công dân từ đủ bao nhiêu tuổi có quyền bầu cử?', 'From what age may a citizen vote?', '18', '16', '20', '21']],
    cncn: [
      ['Thiết bị tự ngắt điện khi quá tải là', 'The device that cuts the power on overload is a', ['aptomat', 'circuit breaker'], ['công tơ', 'meter'], ['ổ cắm', 'socket'], ['công tắc', 'switch']],
      ['Trong bản vẽ kỹ thuật, nét đứt mảnh dùng để vẽ', 'In technical drawing thin dashed lines show', ['cạnh khuất', 'hidden edges'], ['đường kích thước', 'dimension lines'], ['khung tên', 'the title block'], ['cạnh thấy', 'visible edges']]],
    cnnn: [
      ['Ba chữ N, P, K trên bao phân bón là đạm, lân và', 'N, P and K on a bag of fertiliser stand for nitrogen, phosphorus and', ['kali', 'potassium'], ['canxi', 'calcium'], ['kẽm', 'zinc'], ['sắt', 'iron']],
      ['Trồng luân phiên các loại cây khác nhau trên một thửa đất gọi là', 'Growing different crops in turn on one field is called', ['luân canh', 'crop rotation'], ['xen canh', 'intercropping'], ['độc canh', 'monoculture'], ['thâm canh', 'intensive farming']]],
    l10: [
      ['Đường tròn bán kính 3 cm có chu vi', 'A circle of radius 3 cm has a circumference of', '6π cm', '9π cm', '3π cm', '12π cm'],
      ['Hệ x + y = 5, x - y = 1 có nghiệm', 'The system x + y = 5, x - y = 1 has the solution', '(3; 2)', '(2; 3)', '(4; 1)', '(5; 0)'],
      ['Tam giác vuông có hai cạnh góc vuông 6 và 8. Cạnh huyền là', 'A right triangle has legs 6 and 8. Its hypotenuse is', '10', '14', '12', '9'],
      ['Điền từ: They ___ football when it started to rain.', 'Fill in: They ___ football when it started to rain.', 'were playing', 'are playing', 'play', 'have played']],
    c_toan: [
      ['Có bao nhiêu số tự nhiên có hai chữ số chia hết cho 7?', 'How many two-digit numbers are divisible by 7?', '13', '14', '12', '7'],
      ['Giá trị nhỏ nhất của x² - 6x + 11 là', 'The smallest value of x² - 6x + 11 is', '2', '11', '3', '-9'],
      ['Tích hai nghiệm của x² - 7x + 10 = 0 là', 'The product of the two solutions of x² - 7x + 10 = 0 is', '10', '7', '-10', '17']],
    c_tin: [
      ['Vòng lặp chạy i từ 1 đến 5 và cộng dồn i. Kết quả là', 'A loop runs i from 1 to 5 and adds up i. The result is', '15', '5', '10', '120'],
      ['Sắp xếp 3 thẻ số khác nhau có bao nhiêu thứ tự?', 'In how many orders can 3 different number cards be placed?', '6', '3', '9', '8']],
    c_ly: [
      ['Vật nổi trên mặt nước khi khối lượng riêng của nó', 'A body floats on water when its density is', ['nhỏ hơn của nước', "less than water's"], ['lớn hơn của nước', "greater than water's"], ['gấp đôi của nước', "twice water's"], ['bằng của chì', "the same as lead's"]],
      ['Bóng đèn 60 W thắp 10 giờ tiêu thụ', 'A 60 W bulb left on for 10 hours uses', '0,6 kWh', '6 kWh', '60 kWh', '0,06 kWh']],
    c_hoa: [
      ['Đốt cháy hoàn toàn khí metan thu được', 'Burning methane completely gives', ['CO₂ và H₂O', 'CO₂ and H₂O'], ['CO và H₂', 'CO and H₂'], ['chỉ có CO₂', 'CO₂ only'], ['C và H₂O', 'C and H₂O']],
      ['Dung dịch có pH bằng 3 là dung dịch', 'A solution of pH 3 is', ['axit', 'acidic'], ['bazơ', 'basic'], ['trung tính', 'neutral'], ['muối bão hòa', 'a saturated salt']]],
    c_sinh: [
      ['Bộ phận nào của cây hút nước là chính?', 'Which part of a plant takes up most of the water?', ['Rễ', 'The roots'], ['Lá', 'The leaves'], ['Hoa', 'The flowers'], ['Quả', 'The fruit']],
      ['Tim người có mấy ngăn?', 'How many chambers does the human heart have?', '4', '2', '3', '6']],
    c_van: [
      ['Tục ngữ "Ăn quả nhớ kẻ trồng cây" nói về', 'The proverb "Eating the fruit, remember who planted the tree" is about', ['lòng biết ơn', 'gratitude'], ['tính tiết kiệm', 'thrift'], ['sự kiên trì', 'patience'], ['lòng dũng cảm', 'courage']],
      ['Từ nào là từ láy?', 'Which is a reduplicated word?', ['long lanh', 'long lanh (sparkling)'], ['sách vở', 'sách vở (books)'], ['nhà cửa', 'nhà cửa (housing)'], ['xe đạp', 'xe đạp (bicycle)']]],
    c_su: [
      ['Kinh đô của nhà nước Văn Lang thuộc vùng đất ngày nay là', 'The capital of the Văn Lang state was in what is now', 'Phú Thọ', 'Cần Thơ', 'Huế', 'Đà Nẵng'],
      ['Nhà Trần mấy lần kháng chiến chống quân Mông Nguyên?', 'How many times did the Trần dynasty resist the Mongol Yuan armies?', '3', '1', '2', '5']],
    c_dia: [
      ['Đường xích đạo có vĩ độ', 'The latitude of the equator is', '0°', '90°', '23°27′', '180°'],
      ['Nước ta tiếp giáp biển nào?', 'Which sea borders Vietnam?', ['Biển Đông', 'the East Sea'], ['Địa Trung Hải', 'the Mediterranean'], ['Biển Đen', 'the Black Sea'], ['Biển Đỏ', 'the Red Sea']]],
    c_anh: [
      ['Điền từ: He has been learning Japanese ___ two years.', 'Fill in: He has been learning Japanese ___ two years.', 'for', 'since', 'at', 'from'],
      ['Từ nào có trọng âm ở âm tiết thứ hai?', 'Which word is stressed on the second syllable?', 'begin', 'table', 'happy', 'doctor']]
  });

  /* ---------- the national excellent-student exam: two papers, harder than the graduation exam ---------- */
  SY.HSGB = {};
  add(SY.HSGB, {
    toan: [
      ['Hai chữ số tận cùng của 7²⁰²⁶ là', 'The last two digits of 7²⁰²⁶ are', '49', '07', '43', '01'],
      ['Có bao nhiêu hoán vị của 5 phần tử không giữ nguyên phần tử nào?', 'How many permutations of 5 items leave no item in its place?', '44', '24', '60', '76'],
      ['Phương trình x + y + z = 10 có bao nhiêu nghiệm nguyên không âm?', 'How many solutions in non-negative integers does x + y + z = 10 have?', '66', '55', '36', '45'],
      ['Đa giác lồi 10 cạnh, không có ba đường chéo nào đồng quy bên trong. Các đường chéo cắt nhau tại bao nhiêu điểm trong?', 'A convex 10-gon has no three diagonals meeting inside. How many interior crossing points do the diagonals make?', '210', '35', '45', '120'],
      ['Có bao nhiêu số từ 1 đến 100 nguyên tố cùng nhau với 100?', 'How many numbers from 1 to 100 are coprime to 100?', '40', '50', '20', '25'],
      ['Với a, b, c dương, giá trị nhỏ nhất của a/b + b/c + c/a là', 'For positive a, b, c the smallest value of a/b + b/c + c/a is', '3', '1', '2', '0'],
      ['Trong hình vuông cạnh 2 lấy 5 điểm bất kỳ. Luôn có hai điểm cách nhau không quá', 'Take any 5 points in a square of side 2. Two of them are always no further apart than', '√2', '1', '2', '1/2'],
      ['P(x) chia cho x - 1 dư 3, chia cho x - 2 dư 5. P(x) chia cho (x - 1)(x - 2) dư', 'P(x) leaves 3 when divided by x - 1 and 5 when divided by x - 2. Divided by (x - 1)(x - 2) it leaves', '2x + 1', 'x + 2', '15', '3x + 5'],
      ['Ước chung lớn nhất của 2¹² - 1 và 2¹⁸ - 1 là', 'The greatest common divisor of 2¹² - 1 and 2¹⁸ - 1 is', '63', '1', '7', '4095'],
      ['Dãy a₁ = 1, aₙ₊₁ = 2aₙ + 1. Số hạng a₁₀ là', 'A sequence has a₁ = 1 and aₙ₊₁ = 2aₙ + 1. Then a₁₀ is', '1023', '1024', '511', '2047']],
    tin: [
      ['Mảng 10⁵ phần tử, 10⁵ lần vừa sửa một phần tử vừa hỏi tổng một đoạn. Nên dùng', 'An array of 10⁵ items gets 10⁵ mixed point updates and range sum queries. Best use a', ['cây chỉ số nhị phân', 'Fenwick tree'], ['danh sách liên kết', 'linked list'], ['ngăn xếp', 'stack'], ['hàng đợi', 'queue']],
      ['Đồ thị đầy đủ 5 đỉnh có bao nhiêu cây khung?', 'How many spanning trees does the complete graph on 5 vertices have?', '125', '25', '120', '10'],
      ['Dijkstra dùng đống nhị phân trên đồ thị n đỉnh, m cạnh chạy trong', 'Dijkstra with a binary heap on n vertices and m edges runs in', 'O((n + m) log n)', 'O(n³)', 'O(2ⁿ)', 'O(n!)'],
      ['Đồ thị có hướng không chu trình. Muốn xếp đỉnh sao cho mọi cạnh đi từ trước ra sau, ta dùng', 'In a directed acyclic graph, ordering vertices so that every edge points forward takes a', ['sắp xếp tô pô', 'topological sort'], ['tìm kiếm nhị phân', 'binary search'], ['băm', 'hash'], ['cây khung nhỏ nhất', 'minimum spanning tree']],
      ['Có bao nhiêu dãy ngoặc đúng gồm 4 cặp ngoặc?', 'How many valid sequences can be made from 4 pairs of brackets?', '14', '16', '24', '8'],
      ['Tìm mẫu dài m trong văn bản dài n bằng thuật toán KMP mất', 'Finding a pattern of length m in a text of length n with KMP takes', 'O(n + m)', 'O(n · m)', 'O(n²)', 'O(m²)'],
      ['Tìm đồng thời số lớn nhất và nhỏ nhất của 100 số cần ít nhất bao nhiêu phép so sánh (trường hợp xấu nhất)?', 'In the worst case, how many comparisons are needed to find both the maximum and minimum of 100 numbers?', '148', '99', '198', '200'],
      ['Trò chơi Nim có ba đống 3, 5, 6 viên sỏi. Người đi trước', 'A game of Nim has piles of 3, 5 and 6 stones. The first player', ['thua nếu đối thủ chơi đúng', 'loses if the other plays well'], ['luôn thắng', 'always wins'], ['luôn hòa', 'always draws'], ['thắng nếu lấy hết đống 3', 'wins by clearing the pile of 3']]],
    ly: [
      ['Hai viên bi giống hệt va chạm đàn hồi xuyên tâm, một viên đang đứng yên. Sau va chạm', 'Two identical balls collide elastically head on, one of them at rest. Afterwards', ['hai viên đổi vận tốc cho nhau', 'they swap velocities'], ['cả hai đứng yên', 'both stop'], ['cả hai cùng đi với nửa vận tốc', 'both move at half speed'], ['cả hai bật ngược lại', 'both bounce back']],
      ['Momen quán tính của quả cầu đặc khối lượng M, bán kính R với trục qua tâm là', 'The moment of inertia of a solid sphere of mass M and radius R about an axis through its centre is', '2MR²/5', 'MR²', 'MR²/2', '2MR²/3'],
      ['Quả cầu đặc, trụ đặc và vành tròn lăn không trượt từ cùng một đỉnh dốc. Tới chân dốc trước là', 'A solid sphere, a solid cylinder and a hoop roll without slipping down the same slope. First to the bottom is', ['quả cầu đặc', 'the solid sphere'], ['trụ đặc', 'the solid cylinder'], ['vành tròn', 'the hoop'], ['cả ba cùng lúc', 'all three together']],
      ['Vận tốc thoát khỏi một hành tinh lớn hơn vận tốc quay sát mặt đất của vệ tinh', 'Escape velocity is larger than the speed of a satellite skimming the surface by a factor of', '√2', '2', 'π', '4'],
      ['Nhiệt độ tuyệt đối của vật đen tăng gấp đôi thì công suất bức xạ tăng', 'The absolute temperature of a black body doubles. Its radiated power grows by a factor of', '16', '2', '4', '8'],
      ['Tụ điện đã tích điện nối song song với một tụ giống hệt chưa tích điện. Năng lượng điện trường còn lại', 'A charged capacitor is joined in parallel to an identical empty one. The stored energy left is', ['một nửa', 'one half'], ['nguyên vẹn', 'all of it'], ['một phần tư', 'one quarter'], ['gấp đôi', 'twice as much']],
      ['Bình nước hở có lỗ nhỏ ở độ sâu h dưới mặt nước. Tốc độ tia nước là', 'An open tank has a small hole at depth h below the surface. The jet leaves at', '√(2gh)', 'gh', '2gh', '√(gh/2)'],
      ['Tỉ số nhiệt dung γ của khí lý tưởng đơn nguyên tử là', 'The heat capacity ratio γ of a monatomic ideal gas is', '5/3', '7/5', '4/3', '1']],
    hoa: [
      ['Nguyên tử carbon trong C₂H₂ ở trạng thái lai hóa', 'The carbon atoms in C₂H₂ are hybridised', 'sp', 'sp²', 'sp³', 'sp³d'],
      ['Phân tử SF₆ có dạng hình học', 'The shape of the SF₆ molecule is', ['bát diện đều', 'octahedral'], ['tứ diện', 'tetrahedral'], ['chữ T', 'T-shaped'], ['đường thẳng', 'linear']],
      ['Dung dịch đệm CH₃COOH và CH₃COONa cùng nồng độ, pKa = 4,76. pH bằng', 'A buffer has equal concentrations of CH₃COOH and CH₃COONa, with pKa = 4.76. Its pH is', ['4,76', '4.76'], ['7,00', '7.00'], ['2,38', '2.38'], ['9,24', '9.24']],
      ['Phản ứng bậc nhất có chu kỳ bán hủy 10 phút. Sau 30 phút, chất đầu còn lại', 'A first-order reaction has a half-life of 10 minutes. After 30 minutes the reactant left is', ['12,5%', '12.5%'], '25%', ['33,3%', '33.3%'], '0%'],
      ['Ion Fe³⁺ tự do có bao nhiêu electron độc thân?', 'How many unpaired electrons does a free Fe³⁺ ion have?', '5', '3', '4', '1'],
      ['Có bao nhiêu ancol là đồng phân cấu tạo của C₄H₁₀O?', 'How many structural isomers of C₄H₁₀O are alcohols?', '4', '2', '3', '7'],
      ['Điện phân dung dịch CuSO₄ với điện cực trơ, khí thoát ra ở anot là', 'Electrolysing CuSO₄ solution with inert electrodes gives which gas at the anode?', 'O₂', 'H₂', 'SO₂', 'Cl₂'],
      ['Số oxi hóa của Cr trong K₂Cr₂O₇ là', 'The oxidation number of Cr in K₂Cr₂O₇ is', '+6', '+3', '+7', '+2']],
    sinh: [
      ['Quần thể cân bằng Hardy-Weinberg có tần số alen a bằng 0,3. Tỉ lệ kiểu gen Aa là', 'A population in Hardy-Weinberg equilibrium has allele a at frequency 0.3. The share of Aa is', '42%', '21%', '9%', '49%'],
      ['Lai AaBb với AaBb, các gen phân li độc lập, trội hoàn toàn. Tỉ lệ con trội cả hai tính trạng là', 'Cross AaBb with AaBb, independent genes, full dominance. The share showing both dominant traits is', '9/16', '3/16', '1/4', '3/4'],
      ['Trong mã di truyền chuẩn, bao nhiêu codon mã hóa axit amin?', 'In the standard genetic code, how many codons stand for amino acids?', '61', '64', '20', '60'],
      ['Ở tế bào nhân thực, chu trình Krebs diễn ra ở', 'In eukaryotic cells the Krebs cycle takes place in the', ['chất nền ti thể', 'mitochondrial matrix'], ['tế bào chất', 'cytosol'], ['nhân tế bào', 'nucleus'], ['màng sinh chất', 'cell membrane']],
      ['Bố nhóm máu O, mẹ nhóm máu AB. Con có thể có nhóm máu', 'The father has blood type O and the mother AB. A child can be', ['A hoặc B', 'A or B'], ['O hoặc AB', 'O or AB'], ['chỉ AB', 'AB only'], ['chỉ O', 'O only']],
      ['Trao đổi chéo giữa các nhiễm sắc thể tương đồng xảy ra ở', 'Crossing over between homologous chromosomes happens in', ['kỳ đầu giảm phân I', 'prophase I of meiosis'], ['kỳ sau giảm phân II', 'anaphase II of meiosis'], ['kỳ giữa nguyên phân', 'metaphase of mitosis'], ['kỳ cuối giảm phân II', 'telophase II of meiosis']],
      ['Oxygen thoát ra khi quang hợp có nguồn gốc từ', 'The oxygen released in photosynthesis comes from', ['nước', 'water'], ['CO₂', 'CO₂'], ['glucose', 'glucose'], ['chất diệp lục', 'chlorophyll']],
      ['Hormone nào làm giảm đường huyết?', 'Which hormone lowers blood sugar?', 'Insulin', 'Glucagon', 'Adrenaline', 'Cortisol']],
    van: [
      ['Bản dịch Nôm quen thuộc của "Chinh phụ ngâm" viết theo thể', 'The well-known Nôm version of "Chinh phụ ngâm" is written in', ['song thất lục bát', 'song thất lục bát, pairs of seven then six and eight'], ['thất ngôn bát cú', 'eight lines of seven words'], ['thơ tự do', 'free verse'], ['ngũ ngôn', 'lines of five words']],
      ['"Truyện Kiều" dài bao nhiêu câu thơ?', 'How many lines does "The Tale of Kiều" have?', ['3.254', '3,254'], ['1.000', '1,000'], ['2.082', '2,082'], ['5.000', '5,000']],
      ['Trong bài thất ngôn bát cú Đường luật, những cặp câu phải đối nhau là', 'In a classical eight-line regulated poem, the lines that must be parallel are', ['3 với 4 và 5 với 6', '3 with 4 and 5 with 6'], ['1 với 2 và 7 với 8', '1 with 2 and 7 with 8'], ['1 với 8', '1 with 8'], ['2 với 3 và 6 với 7', '2 with 3 and 6 with 7']],
      ['"Truyền kỳ mạn lục" được viết bằng', '"Truyền kỳ mạn lục" was written in', ['chữ Hán', 'classical Chinese'], ['chữ Nôm', 'Nôm script'], ['chữ Quốc ngữ', 'the Vietnamese alphabet'], ['tiếng Pháp', 'French']],
      ['Phong trào Thơ mới ở Việt Nam ra đời vào thập niên', 'The New Poetry movement in Vietnam began in the', '1930', '1900', '1950', '1970'],
      ['"Đầu xanh có tội tình gì" dùng "đầu xanh" để chỉ người trẻ. Đó là biện pháp', '"What sin has the dark-haired head committed" uses the hair for a young person. This device is', ['hoán dụ', 'metonymy'], ['so sánh', 'simile'], ['nói quá', 'hyperbole'], ['nói giảm nói tránh', 'euphemism']]],
    su: [
      ['Nhà Lý dời đô từ Hoa Lư ra Thăng Long năm nào?', 'In which year did the Lý dynasty move the capital from Hoa Lư to Thăng Long?', '1010', '938', '1075', '1225'],
      ['Hiệp định Genève 1954 lấy vĩ tuyến nào làm giới tuyến quân sự tạm thời?', 'Which parallel did the 1954 Geneva Accords take as the temporary military line?', '17', '16', '20', '38'],
      ['Việt Nam trở thành thành viên Liên Hợp Quốc năm nào?', 'In which year did Vietnam become a member of the United Nations?', '1977', '1945', '1986', '1995'],
      ['Quốc hiệu Đại Cồ Việt được đặt từ triều', 'The country was first named Đại Cồ Việt under the', ['Đinh', 'Đinh dynasty'], ['Lý', 'Lý dynasty'], ['Trần', 'Trần dynasty'], ['Nguyễn', 'Nguyễn dynasty']],
      ['Việt Nam chính thức là thành viên Tổ chức Thương mại Thế giới từ năm', 'Vietnam formally joined the World Trade Organization in', '2007', '1995', '2000', '2015'],
      ['Hiệp định Paris về chấm dứt chiến tranh, lập lại hòa bình ở Việt Nam ký năm nào?', 'In which year were the Paris Peace Accords on Vietnam signed?', '1973', '1968', '1954', '1975'],
      ['Khởi nghĩa Lam Sơn kết thúc thắng lợi, mở đầu triều', 'The victory of the Lam Sơn uprising opened the', ['Lê sơ', 'Later Lê dynasty'], ['Trần', 'Trần dynasty'], ['Hồ', 'Hồ dynasty'], ['Mạc', 'Mạc dynasty']]],
    dia: [
      ['Hà Nội đang 12 giờ trưa mùa đông. Ở London là', 'It is noon in Hanoi in winter. In London it is', ['5 giờ sáng', '5 a.m.'], ['7 giờ tối', '7 p.m.'], ['12 giờ đêm', 'midnight'], ['9 giờ sáng', '9 a.m.']],
      ['Sông Mekong chảy qua lãnh thổ bao nhiêu quốc gia?', 'How many countries does the Mekong flow through?', '6', '4', '5', '8'],
      ['Bản đồ tỉ lệ 1:50.000. Khoảng cách 4 cm trên bản đồ ứng với thực địa', 'On a 1:50,000 map, 4 cm stands for', '2 km', '200 m', '20 km', ['12,5 km', '12.5 km']],
      ['Ngày 22/6, Mặt Trời lên thiên đỉnh lúc giữa trưa tại', 'On 22 June the midday sun is directly overhead at the', ['chí tuyến Bắc', 'Tropic of Cancer'], ['xích đạo', 'equator'], ['chí tuyến Nam', 'Tropic of Capricorn'], ['vòng cực Bắc', 'Arctic Circle']],
      ['Trong tầng đối lưu, cứ lên cao 100 m thì nhiệt độ trung bình giảm khoảng', 'In the troposphere the temperature falls, on average, for every 100 m of height by about', ['0,6 °C', '0.6 °C'], '6 °C', ['0,06 °C', '0.06 °C'], '3 °C'],
      ['Gió phơn khô nóng ở ven biển Bắc Trung Bộ hình thành khi gió vượt qua dãy', 'The hot dry foehn wind on the North Central coast forms when air crosses the', ['Trường Sơn', 'Trường Sơn range'], ['Hoàng Liên Sơn', 'Hoàng Liên Sơn range'], ['Đông Triều', 'Đông Triều range'], ['Ngân Sơn', 'Ngân Sơn range']],
      ['Đất trồng cây công nghiệp lâu năm chính ở Tây Nguyên là', 'The main soil for perennial cash crops in the Central Highlands is', ['đất đỏ badan', 'red basalt soil'], ['đất phù sa', 'alluvial soil'], ['đất phèn', 'acid sulphate soil'], ['đất cát', 'sandy soil']]],
    anh: [
      ['Điền từ: Not until he left ___ how much I missed him.', 'Fill in: Not until he left ___ how much I missed him.', 'did I realise', 'I realised', 'I did realise', 'realised I'],
      ['Điền từ: Hardly had we sat down ___ the lights went out.', 'Fill in: Hardly had we sat down ___ the lights went out.', 'when', 'than', 'then', 'that'],
      ['"Once in a blue moon" nghĩa là', '"Once in a blue moon" means', ['rất hiếm khi', 'very rarely'], ['mỗi tháng một lần', 'once a month'], ['vào ban đêm', 'at night'], ['rất thường xuyên', 'very often']],
      ['Điền từ: He denied ___ the window.', 'Fill in: He denied ___ the window.', 'breaking', 'to break', 'break', 'broke'],
      ['Từ nào có trọng âm ở âm tiết thứ hai?', 'Which word is stressed on the second syllable?', 'develop', 'photograph', 'difficult', 'interview'],
      ['Từ gần nghĩa nhất với "meticulous" là', 'The closest word to "meticulous" is', 'thorough', 'careless', 'noisy', 'generous'],
      ['Điền từ: Had I known, I ___ earlier.', 'Fill in: Had I known, I ___ earlier.', 'would have come', 'will come', 'came', 'would come'],
      ['Điền từ: The match was called ___ because of the storm.', 'Fill in: The match was called ___ because of the storm.', 'off', 'in', 'at', 'by']],
    trung: [
      ['Điền từ: 我___去过北京。(Tôi chưa từng đến Bắc Kinh)', 'Fill in: 我___去过北京。(I have never been to Beijing)', '没', '不', '别', '很'],
      ['Lượng từ đi với 书 (sách) là', 'The measure word for 书 (book) is', '本', '条', '张', '只'],
      ['Điền từ: 他比我___。(Anh ấy cao hơn tôi)', 'Fill in: 他比我___。(He is taller than me)', '高', '很高', '非常高', '最高'],
      ['Thành ngữ 半途而废 nghĩa là', 'The idiom 半途而废 means', ['bỏ dở giữa chừng', 'to give up halfway'], ['đi nửa ngày đường', 'to travel for half a day'], ['học nhanh hiểu sâu', 'to learn fast'], ['quay về quê cũ', 'to return home']],
      ['Điền từ: 请你___门关上。(Làm ơn đóng cửa lại)', 'Fill in: 请你___门关上。(Please close the door)', '把', '被', '比', '从'],
      ['Chữ 好 ghép từ hai chữ', 'The character 好 is made of', ['女 và 子', '女 and 子'], ['木 và 子', '木 and 子'], ['女 và 马', '女 and 马'], ['人 và 子', '人 and 子']]],
    nhat: [
      ['Điền trợ từ: 私___学生です。', 'Fill in the particle: 私___学生です。', 'は', 'を', 'へ', 'で'],
      ['Thể て của động từ 書く là', 'The て form of 書く is', '書いて', '書きて', '書って', '書んで'],
      ['Kính ngữ của 食べる là', 'The honorific form of 食べる is', '召し上がる', 'いただく', '申す', '参る'],
      ['Chữ 森 (ba chữ 木) nghĩa là', 'The character 森 (three 木) means', ['rừng', 'forest'], ['sông', 'river'], ['núi', 'mountain'], ['lửa', 'fire']],
      ['Quá khứ phủ định của 高い là', 'The past negative of 高い is', '高くなかった', '高いじゃなかった', '高なかった', '高いなかった'],
      ['Để đếm tờ giấy, dùng trợ số từ', 'Sheets of paper are counted with', '枚', '本', '匹', '冊']],
    phap: [
      ['Điền từ: Il faut que tu ___ demain. (venir)', 'Fill in: Il faut que tu ___ demain. (venir)', 'viennes', 'viens', 'venir', 'viendras'],
      ['Điền từ: Elle est ___ à Paris hier. (aller)', 'Fill in: Elle est ___ à Paris hier. (aller)', 'allée', 'allé', 'aller', 'allait'],
      ['Giống cái của "beau" là', 'The feminine of "beau" is', 'belle', 'beaue', 'bel', 'beaux'],
      ['Số nhiều của "cheval" là', 'The plural of "cheval" is', 'chevaux', 'chevals', 'chevales', 'cheval'],
      ['Điền từ: Si j\'avais le temps, je ___. (voyager)', 'Fill in: Si j\'avais le temps, je ___. (voyager)', 'voyagerais', 'voyagerai', 'voyageais', 'voyage'],
      ['"Quatre-vingt-dix" là số', '"Quatre-vingt-dix" is the number', '90', '80', '70', '94']],
    nga: [
      ['Danh từ tiếng Nga có mấy cách?', 'How many cases do Russian nouns have?', '6', '4', '2', '8'],
      ['Danh từ "окно" thuộc giống', 'The noun "окно" is', ['trung', 'neuter'], ['đực', 'masculine'], ['cái', 'feminine'], ['chung', 'of common gender']],
      ['Điền từ: Я читаю ___.', 'Fill in: Я читаю ___.', 'книгу', 'книга', 'книге', 'книгой'],
      ['Thể hoàn thành của "писать" là', 'The perfective partner of "писать" is', 'написать', 'писал', 'пишу', 'пишет'],
      ['Điền từ: пять ___', 'Fill in: пять ___', 'студентов', 'студенты', 'студента', 'студентам'],
      ['Chữ cái В trong tiếng Nga đọc gần như', 'The Russian letter В sounds close to', 'v', 'b', 'n', 'p']]
  });

  /* ---------- Olympic selection, student olympiad, ICPC, and the AI contests ---------- */
  add(SY.AWB, {
    q_toan: [
      ['Có bao nhiêu cách lát bảng 2 × 10 bằng domino?', 'In how many ways can a 2 × 10 board be tiled with dominoes?', '89', '55', '100', '1024'],
      ['Số n nhỏ nhất để n! tận cùng bằng đúng 24 chữ số 0 là', 'The smallest n for which n! ends in exactly 24 zeros is', '100', '96', '120', '240'],
      ['Tổng 1/(1·2) + 1/(2·3) + ... + 1/(99·100) bằng', 'The sum 1/(1·2) + 1/(2·3) + ... + 1/(99·100) equals', '99/100', '1', '1/100', '98/99'],
      ['3¹⁰⁰⁰ chia 13 dư', 'The remainder when 3¹⁰⁰⁰ is divided by 13 is', '3', '1', '9', '12']],
    q_ly: [
      ['Thanh đều khối lượng M, dài L quay quanh trục qua một đầu. Momen quán tính là', 'A uniform rod of mass M and length L turns about one end. Its moment of inertia is', 'ML²/3', 'ML²/12', 'ML²', 'ML²/2'],
      ['Tàu bay với tốc độ 0,6c. Hệ số Lorentz là', 'A ship flies at 0.6c. Its Lorentz factor is', ['1,25', '1.25'], ['1,67', '1.67'], ['0,8', '0.8'], ['2,5', '2.5']],
      ['Năng lượng của electron ở mức n = 2 của nguyên tử hydro khoảng', 'The energy of the electron at level n = 2 in hydrogen is about', ['-3,4 eV', '-3.4 eV'], ['-13,6 eV', '-13.6 eV'], ['-6,8 eV', '-6.8 eV'], ['-1,5 eV', '-1.5 eV']],
      ['Theo định luật Lenz, dòng điện cảm ứng có chiều', 'By Lenz\'s law an induced current flows so as to', ['chống lại sự biến thiên từ thông', 'oppose the change in flux'], ['làm từ thông tăng thêm', 'increase the flux further'], ['luôn theo chiều kim đồng hồ', 'always run clockwise'], ['cùng chiều đường sức từ', 'follow the field lines']]],
    q_hoa: [
      ['Cấu hình electron của crom là', 'The electron configuration of chromium is', '[Ar] 3d⁵ 4s¹', '[Ar] 3d⁴ 4s²', '[Ar] 3d⁶', '[Ar] 3d³ 4s² 4p¹'],
      ['Thêm chất xúc tác thì hằng số cân bằng', 'Adding a catalyst makes the equilibrium constant', ['không đổi', 'stay the same'], ['tăng', 'rise'], ['giảm', 'fall'], ['bằng 1', 'equal to 1']],
      ['2,3-dibromobutan có bao nhiêu đồng phân lập thể?', 'How many stereoisomers does 2,3-dibromobutane have?', '3', '2', '4', '1'],
      ['Phổ ¹H NMR phân giải thấp của ethanol có mấy tín hiệu?', 'How many signals does a low-resolution ¹H NMR spectrum of ethanol show?', '3', '1', '2', '6']],
    q_sinh: [
      ['Ở sinh vật nhân thực, intron bị loại bỏ khi', 'In eukaryotes introns are removed during', ['xử lý mRNA sơ khai', 'processing of the pre-mRNA'], ['nhân đôi DNA', 'DNA replication'], ['dịch mã', 'translation'], ['phân bào', 'cell division']],
      ['Thực vật CAM mở khí khổng chủ yếu vào', 'CAM plants open their stomata mostly', ['ban đêm', 'at night'], ['giữa trưa', 'at midday'], ['buổi sáng', 'in the morning'], ['cả ngày', 'all day long']],
      ['Ở ruồi giấm đực, trao đổi chéo', 'In male fruit flies crossing over', ['không xảy ra', 'does not happen'], ['xảy ra nhiều hơn ruồi cái', 'is more common than in females'], ['chỉ ở nhiễm sắc thể Y', 'happens only on the Y chromosome'], ['luôn đạt 50%', 'always reaches 50%']],
      ['Enzyme EcoRI nhận biết trình tự GAATTC, dài', 'The enzyme EcoRI recognises GAATTC, a site of', ['6 cặp base', '6 base pairs'], ['3 cặp base', '3 base pairs'], ['12 cặp base', '12 base pairs'], ['2 cặp base', '2 base pairs']]],
    q_tin: [
      ['Đồ thị phẳng liên thông có 10 đỉnh, 15 cạnh. Số mặt, kể cả mặt ngoài, là', 'A connected planar graph has 10 vertices and 15 edges. Counting the outer one, its faces number', '7', '5', '25', '6'],
      ['Thuật toán Floyd-Warshall trên n đỉnh chạy trong', 'The Floyd-Warshall algorithm on n vertices runs in', 'O(n³)', 'O(n²)', 'O(n log n)', 'O(2ⁿ)'],
      ['Bài toán cái túi với n đồ vật, sức chứa W, giải bằng quy hoạch động mất', 'The knapsack problem with n items and capacity W takes, with dynamic programming,', 'O(n · W)', 'O(n + W)', 'O(log W)', 'O(n!)'],
      ['Trong mạng, giá trị luồng cực đại bằng', 'In a network the value of the maximum flow equals', ['sức chứa của lát cắt nhỏ nhất', 'the capacity of the minimum cut'], ['số đỉnh của mạng', 'the number of vertices'], ['tổng mọi sức chứa', 'the sum of all capacities'], ['đường đi ngắn nhất', 'the shortest path']]],
    s_toan: [
      ['Tích phân của e⁻ˣ từ 0 đến vô cực bằng', 'The integral of e⁻ˣ from 0 to infinity is', '1', '0', 'e', ['vô cực', 'infinity']],
      ['Ma trận có hai hàng (2, 1) và (1, 2) có các trị riêng', 'The matrix with rows (2, 1) and (1, 2) has eigenvalues', ['1 và 3', '1 and 3'], ['2 và 2', '2 and 2'], ['0 và 4', '0 and 4'], ['-1 và 5', '-1 and 5']],
      ['Tổng 1 + 1/4 + 1/9 + 1/16 + ... bằng', 'The sum 1 + 1/4 + 1/9 + 1/16 + ... equals', 'π²/6', '2', 'e', 'π/2'],
      ['Nhóm các hoán vị của 4 phần tử có bao nhiêu phần tử?', 'How many elements does the group of permutations of 4 objects have?', '24', '4', '16', '12']],
    s_ly: [
      ['Phương trình Maxwell cho biết không có đơn cực từ là', "Maxwell's equation saying there are no magnetic monopoles is", 'div B = 0', 'div E = 0', 'rot B = 0', 'rot E = 0'],
      ['Entropy của hệ cô lập trong quá trình thuận nghịch', 'In a reversible process the entropy of an isolated system', ['không đổi', 'stays the same'], ['luôn giảm', 'always falls'], ['luôn tăng', 'always rises'], ['bằng 0', 'is zero']],
      ['Spin của electron bằng', 'The spin of the electron is', '1/2', '0', '1', '3/2'],
      ['Hạt trong giếng thế vô hạn bề rộng L. Năng lượng mức n tỉ lệ với', 'For a particle in an infinite well of width L, the energy of level n grows as', 'n²', 'n', '1/n²', '√n']],
    s_hoa: [
      ['Ở nhiệt độ và áp suất không đổi, quá trình tự diễn biến khi', 'At constant temperature and pressure a process is spontaneous when', 'ΔG < 0', 'ΔG > 0', 'ΔH > 0', 'ΔS < 0'],
      ['Theo định luật Beer-Lambert, độ hấp thụ quang tỉ lệ thuận với', 'By the Beer-Lambert law absorbance is proportional to', ['nồng độ', 'concentration'], ['nhiệt độ', 'temperature'], ['áp suất', 'pressure'], ['thể tích bình', 'the volume of the flask']],
      ['Vòng benzen có bao nhiêu electron π?', 'How many π electrons does the benzene ring have?', '6', '3', '12', '4'],
      ['Sắc ký tách các chất nhờ khác nhau về', 'Chromatography separates substances by differences in', ['phân bố giữa pha tĩnh và pha động', 'their split between the stationary and mobile phases'], ['màu sắc', 'colour'], ['tính phóng xạ', 'radioactivity'], ['mùi', 'smell']]],
    s_sinh: [
      ['Phản ứng PCR dùng enzyme chịu nhiệt nào?', 'Which heat-resistant enzyme is used in PCR?', 'Taq polymerase', 'Pepsin', 'Lactase', 'Trypsin'],
      ['Nhuộm Gram, vi khuẩn Gram dương bắt màu', 'In a Gram stain, Gram-positive bacteria turn', ['tím', 'purple'], ['hồng', 'pink'], ['xanh lá', 'green'], ['không màu', 'colourless']],
      ['Tế bào nào tiết ra kháng thể?', 'Which cells release antibodies?', ['Tương bào', 'Plasma cells'], ['Hồng cầu', 'Red blood cells'], ['Tiểu cầu', 'Platelets'], ['Tế bào thần kinh', 'Nerve cells']],
      ['Ribosome 70S là loại ribosome của', '70S ribosomes are found in', ['vi khuẩn', 'bacteria'], ['tế bào chất của người', 'the human cytosol'], ['nhân tế bào', 'the cell nucleus'], ['virus', 'viruses']]],
    s_tin: [
      ['Trường hợp xấu nhất, quicksort cơ bản chạy trong', 'In the worst case plain quicksort runs in', 'O(n²)', 'O(n log n)', 'O(n)', 'O(log n)'],
      ['Số 255 viết trong hệ 16 là', '255 in base 16 is', 'FF', 'F0', '100', 'EE'],
      ['Giao thức nào bảo đảm dữ liệu đến đủ và đúng thứ tự?', 'Which protocol makes sure data arrives complete and in order?', 'TCP', 'UDP', 'IP', 'ARP'],
      ['Bốn điều kiện cùng xảy ra (loại trừ lẫn nhau, giữ và chờ, không thu hồi, chờ vòng tròn) dẫn tới', 'Mutual exclusion, hold and wait, no preemption and circular wait together can cause', ['bế tắc', 'a deadlock'], ['tràn bộ nhớ', 'a memory overflow'], ['mất điện', 'a power cut'], ['chia cho 0', 'a division by zero']]],
    s_cohoc: [
      ['Dầm công xôn dài L chịu lực P ở đầu tự do. Momen uốn tại ngàm là', 'A cantilever of length L carries a load P at its free end. The bending moment at the wall is', 'PL', 'PL/2', 'PL/4', 'PL/8'],
      ['Vật rắn tự do trong không gian có mấy bậc tự do?', 'How many degrees of freedom does a free rigid body have in space?', '6', '3', '4', '9'],
      ['Ứng suất pháp trong thanh kéo đúng tâm bằng', 'The normal stress in a bar under pure tension is', ['lực chia cho diện tích mặt cắt', 'force divided by cross-section area'], ['lực nhân với chiều dài', 'force times length'], ['khối lượng chia cho thể tích', 'mass divided by volume'], ['lực nhân với diện tích', 'force times area']],
      ['Lực ma sát nghỉ cực đại tỉ lệ thuận với', 'The greatest static friction is proportional to', ['phản lực pháp tuyến', 'the normal force'], ['diện tích tiếp xúc', 'the contact area'], ['tốc độ của vật', 'the speed of the body'], ['nhiệt độ', 'the temperature']]],
    icpc: [
      ['log₂ của 10⁹ gần bằng', 'log₂ of 10⁹ is about', '30', '9', '20', '90'],
      ['Các đội giải được số bài bằng nhau thì xếp hạng theo', 'Teams with the same number of solved problems are ranked by', ['tổng thời gian phạt', 'total penalty time'], ['số dòng mã', 'lines of code'], ['bốc thăm', 'drawing lots'], ['tuổi trung bình', 'average age']],
      ['Máy chấm báo "Time Limit Exceeded". Nghĩa là', 'The judge says "Time Limit Exceeded". It means', ['chương trình chạy quá lâu', 'the program ran too long'], ['nộp bài sau giờ thi', 'you submitted after the contest'], ['kết quả sai', 'the answer is wrong'], ['chương trình không biên dịch được', 'the code did not compile']],
      ['Số nguyên có dấu 32 bit lớn nhất vào khoảng', 'The largest signed 32-bit integer is about', ['2,1 tỷ', '2.1 billion'], ['4,2 triệu', '4.2 million'], ['65 nghìn', '65 thousand'], ['9 tỷ tỷ', '9 quintillion']],
      ['Tìm kiếm theo chiều sâu bằng đệ quy trên một đường thẳng 10⁷ đỉnh dễ gặp lỗi', 'A recursive depth-first search along a path of 10⁷ vertices is likely to hit', ['tràn ngăn xếp', 'a stack overflow'], ['chia cho 0', 'a division by zero'], ['mất mạng', 'a lost connection'], ['sai kiểu chữ', 'a wrong font']],
      ['Các bài đếm hay yêu cầu lấy dư cho 10⁹ + 7 vì số này', 'Counting problems often ask for the answer modulo 10⁹ + 7 because this number is', ['là số nguyên tố', 'prime'], ['là lũy thừa của 2', 'a power of 2'], ['là số chẵn', 'even'], ['chia hết cho 9', 'divisible by 9']]],
    ai: [
      ['Mô hình đúng 99% trên dữ liệu huấn luyện nhưng chỉ 60% trên dữ liệu mới. Mô hình đang bị', 'A model is 99% right on its training data but only 60% on new data. It is', ['quá khớp', 'overfitting'], ['chưa khớp', 'underfitting'], ['hết bộ nhớ', 'out of memory'], ['quá nhỏ', 'too small']],
      ['Tập ảnh có 95% là mèo. Một mô hình luôn đoán "mèo" đạt độ chính xác', '95% of a set of photos are cats. A model that always says "cat" scores an accuracy of', '95%', '50%', '5%', '100%'],
      ['Hàm ReLU của -3 bằng', 'ReLU of -3 is', '0', '-3', '3', '1'],
      ['Mô hình báo 10 ca dương tính, 8 ca đúng. Precision bằng', 'A model flags 10 positives and 8 are right. Its precision is', '80%', '20%', '8%', '125%'],
      ['Học có giám sát cần dữ liệu', 'Supervised learning needs data that is', ['có nhãn', 'labelled'], ['không có nhãn', 'unlabelled'], ['đã xóa', 'deleted'], ['đã mã hóa', 'encrypted']],
      ['K-means là thuật toán', 'K-means is an algorithm for', ['phân cụm', 'clustering'], ['sắp xếp', 'sorting'], ['nén ảnh không mất mát', 'lossless image compression'], ['mã hóa', 'encryption']],
      ['Tích chập 3 × 3, bước 1, không đệm trên ảnh 28 × 28 cho đầu ra', 'A 3 × 3 convolution, stride 1, no padding, turns a 28 × 28 image into', '26 × 26', '28 × 28', '25 × 25', '14 × 14'],
      ['Các giá trị đầu ra của hàm softmax cộng lại bằng', 'The outputs of a softmax add up to', '1', '0', '100', ['số lớp', 'the number of classes']],
      ['Tốc độ học đặt quá lớn thì hàm mất mát thường', 'With a learning rate that is far too high the loss usually', ['dao động hoặc tăng vọt', 'bounces around or blows up'], ['giảm đều đến 0', 'falls smoothly to zero'], ['không bao giờ đổi', 'never changes'], ['luôn bằng 1', 'is always 1']],
      ['Lớp tuyến tính 10 đầu vào, 5 đầu ra, có bias, chứa bao nhiêu tham số?', 'How many parameters does a linear layer with 10 inputs, 5 outputs and a bias hold?', '55', '50', '15', '60'],
      ['Tập kiểm tra được để riêng nhằm', 'A test set is kept apart in order to', ['đo mô hình trên dữ liệu chưa gặp', 'measure the model on unseen data'], ['huấn luyện nhanh hơn', 'train faster'], ['tiết kiệm ổ đĩa', 'save disk space'], ['tăng số nhãn', 'get more labels']],
      ['Cơ chế chú ý (attention) là phần chính của kiến trúc', 'Attention is the core of which architecture?', 'Transformer', ['Cây quyết định', 'Decision tree'], ['Hồi quy tuyến tính', 'Linear regression'], 'K-means']],
    ais: [
      ['Precision bằng 0,5 và recall bằng 1. Điểm F1 khoảng', 'Precision is 0.5 and recall is 1. The F1 score is about', ['0,67', '0.67'], ['0,75', '0.75'], ['0,50', '0.50'], ['1,50', '1.50']],
      ['Dropout 0,5 khi huấn luyện sẽ', 'During training, dropout of 0.5 will', ['tắt ngẫu nhiên khoảng nửa số nơ-ron', 'switch off about half the neurons at random'], ['bỏ nửa số dữ liệu', 'throw away half the data'], ['giảm nửa số lớp', 'cut the layers by half'], ['dừng sau nửa thời gian', 'stop at half time']],
      ['Ảnh đối kháng (adversarial) là ảnh', 'An adversarial image is one that is', ['bị sửa rất nhẹ để mô hình đoán sai', 'changed slightly to fool the model'], ['chụp thiếu sáng', 'taken in poor light'], ['do hai người cùng vẽ', 'drawn by two people'], ['nén quá nhiều', 'compressed too hard']],
      ['Kết nối tắt (residual) giúp mạng rất sâu', 'Residual connections help very deep networks', ['truyền gradient dễ hơn', 'pass gradients through'], ['không cần dữ liệu', 'do without data'], ['chạy không cần điện', 'run without power'], ['luôn đúng 100%', 'always be right']],
      ['Tinh chỉnh mô hình lớn bằng LoRA nghĩa là chỉ huấn luyện', 'Fine-tuning a large model with LoRA trains only', ['các ma trận hạng thấp thêm vào', 'small added low-rank matrices'], ['lớp đầu tiên', 'the first layer'], ['bộ từ vựng', 'the vocabulary'], ['toàn bộ trọng số', 'every weight']],
      ['Gradient biến mất hay gặp nhất với hàm kích hoạt', 'Vanishing gradients are most common with which activation?', 'sigmoid', 'ReLU', 'Leaky ReLU', 'GELU'],
      ['Mô hình gán xác suất 1 cho nhãn đúng. Cross-entropy bằng', 'A model gives the right label a probability of 1. The cross-entropy is', '0', '1', '-1', ['vô cực', 'infinity']],
      ['Thông tin của tập kiểm tra lọt vào lúc huấn luyện gọi là', 'When test information slips into training it is called', ['rò rỉ dữ liệu', 'data leakage'], ['tăng cường dữ liệu', 'data augmentation'], ['chuẩn hóa', 'normalisation'], ['học chuyển giao', 'transfer learning']],
      ['PCA giữ lại những hướng có', 'PCA keeps the directions with the', ['phương sai lớn nhất', 'largest variance'], ['phương sai nhỏ nhất', 'smallest variance'], ['trung bình bằng 1', 'mean equal to 1'], ['nhiều nhãn nhất', 'most labels']],
      ['Có 3.200 mẫu, mỗi lô 32 mẫu. Một epoch gồm bao nhiêu bước?', 'There are 3,200 samples in batches of 32. How many steps make one epoch?', '100', '32', ['3.200', '3,200'], '10'],
      ['Max pooling 2 × 2, bước 2 trên bản đồ 8 × 8 cho ra', 'Max pooling of 2 × 2 with stride 2 turns an 8 × 8 map into', '4 × 4', '8 × 8', '6 × 6', '2 × 2'],
      ['Điểm BLEU thường dùng để đánh giá', 'The BLEU score usually rates', ['bản dịch máy', 'machine translation'], ['ảnh y tế', 'medical images'], ['tốc độ mạng', 'network speed'], ['giọng hát', 'singing']]]
  });

  /* câu chưa gặp trong đời này: rút một lần, nhớ số thứ tự trong S.fl.uq; hết câu thì quay vòng */
  SY.unasked = function (S, k, l) {
    const u = S.fl.uq = S.fl.uq || {}, had = u[k] || []; let free = l.map((x, i) => i).filter(i => !had.includes(i));
    if (!free.length) { free = l.map((x, i) => i).filter(i => i !== had[had.length - 1]); had.length = 0; }
    const n = SY.pick(S, free); u[k] = had.concat(n); return n;
  };
})(globalThis.SY = globalThis.SY || {});
