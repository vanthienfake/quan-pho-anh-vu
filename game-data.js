/* ============ PHỞ ANH VŨ v2 – DATA ============ */

// ── ĐỘ KHÓ ──
const DIFFICULTY={
  zen:{customerTime:999,spawnRate:.95,moneyMult:0.8,startMoney:250000,label:'🧘 Thư Giãn'},
  easy:{customerTime:60,spawnRate:.85,moneyMult:1.2,startMoney:150000,label:'🌱 Dễ'},
  normal:{customerTime:40,spawnRate:.75,moneyMult:1,startMoney:100000,label:'⚔️ Thường'},
  hard:{customerTime:25,spawnRate:.55,moneyMult:.85,startMoney:60000,label:'💀 Khó'},
  nightmare:{customerTime:15,spawnRate:.3,moneyMult:2.0,startMoney:20000,label:'👹 Ác Mộng'},
  hell:{customerTime:10,spawnRate:.15,moneyMult:2.5,startMoney:10000,label:'🔥 Siêu Khó'}
};

// ── NGUYÊN LIỆU ──
const INGREDIENTS={
  pho:{name:'Bánh Phở',emoji:'🍜',cost:{normal:3000,premium:6000}},
  meat:{name:'Thịt Bò',emoji:'🥩',cost:{normal:5000,premium:10000}},
  broth:{name:'Nước Dùng',emoji:'🫕',cost:{normal:2000,premium:4000}},
  herb:{name:'Rau Thơm',emoji:'🌿',cost:{normal:1000,premium:2000}},
  crab:{name:'Cua Đồng',emoji:'🦀',cost:{normal:8000,premium:16000}},
  rice:{name:'Bột Gạo',emoji:'🌾',cost:{normal:2500,premium:5000}}
};

// ── CÔNG THỨC ──
// Tầng: 1=cơ bản(mặc định), 2=VIP(cần floor2), 3=thượng lưu(cần floor3)
const RECIPES={
  // ── TẦNG 1: Bếp Cơ Bản ──
  tai:{name:'Phở Tái',emoji:'🍜',base:35000,premMult:1.4,needs:{pho:1,meat:1,broth:1,herb:1},cookTime:3000,unlocked:true,floor:1},
  chin:{name:'Phở Chín',emoji:'🍜',base:40000,premMult:1.4,needs:{pho:1,meat:2,broth:1,herb:1},cookTime:4000,unlocked:true,floor:1},
  special:{name:'Phở Đặc Biệt',emoji:'🌟',base:60000,premMult:1.5,needs:{pho:2,meat:2,broth:2,herb:2},cookTime:5000,unlocked:true,floor:1},
  ga:{name:'Phở Gà',emoji:'🐔',base:45000,premMult:1.4,needs:{pho:1,meat:1,broth:2,herb:1},cookTime:3500,unlocked:false,floor:1,shopId:'recipe-ga'},
  bunbo:{name:'Bún Bò Huế',emoji:'🌶️',base:55000,premMult:1.45,needs:{pho:1,meat:2,broth:1,herb:2},cookTime:4500,unlocked:false,floor:1,shopId:'recipe-bunbo'},
  chaolong:{name:'Cháo Lòng',emoji:'🥣',base:38000,premMult:1.3,needs:{pho:1,meat:1,broth:2,herb:1},cookTime:3500,unlocked:false,floor:1,shopId:'recipe-chaolong'},
  // ── TẦNG 2: Bếp VIP ──
  duoibo:{name:'Phở Đuôi Bò',emoji:'🦴',base:85000,premMult:1.6,needs:{pho:2,meat:3,broth:2,herb:1},cookTime:6000,unlocked:false,floor:2,shopId:'recipe-duoibo'},
  buncua:{name:'Bún Riêu Cua',emoji:'🦀',base:70000,premMult:1.55,needs:{pho:1,crab:2,broth:2,herb:2},cookTime:5500,unlocked:false,floor:2,shopId:'recipe-buncua'},
  miquang:{name:'Mì Quảng',emoji:'🍝',base:75000,premMult:1.5,needs:{pho:1,meat:2,broth:1,herb:2},cookTime:5000,unlocked:false,floor:2,shopId:'recipe-miquang'},
  // ── TẦNG 3: Bếp Thượng Lưu ──
  banhcanh:{name:'Bánh Canh Cua',emoji:'🍲',base:100000,premMult:1.7,needs:{rice:2,crab:3,broth:2,herb:1},cookTime:7000,unlocked:false,floor:3,shopId:'recipe-banhcanh'},
  phochua:{name:'Phở Chua Cao Cấp',emoji:'🌺',base:120000,premMult:1.8,needs:{pho:2,meat:2,broth:1,herb:3},cookTime:7500,unlocked:false,floor:3,shopId:'recipe-phochua'},
  hotpot:{name:'Lẩu Bò Thượng Lưu',emoji:'🫕',base:180000,premMult:2.0,needs:{pho:2,meat:4,broth:3,herb:2},cookTime:9000,unlocked:false,floor:3,shopId:'recipe-hotpot'},
  // ── TẦNG 4: Bếp Cung Đình ──
  phokobe:{name:'Phở Bò Kobe',emoji:'🥩',base:250000,premMult:2.2,needs:{pho:2,meat:5,broth:3,herb:2},cookTime:10000,unlocked:false,floor:4,shopId:'recipe-phokobe'},
  phobatda:{name:'Phở Bát Đá',emoji:'🌋',base:350000,premMult:2.5,needs:{pho:3,meat:5,broth:4,herb:3},cookTime:12000,unlocked:false,floor:4,shopId:'recipe-phobatda'},
  phophuonghoang:{name:'Phở Phượng Hoàng',emoji:'🕊️',base:500000,premMult:3.0,needs:{pho:3,meat:6,broth:5,herb:4},cookTime:15000,unlocked:false,floor:4,shopId:'recipe-phophuonghoang'},
  // ── TẦNG 5: Bếp Vũ Trụ ──
  phokhonggian:{name:'Phở Tương Lai',emoji:'🚀',base:1000000,premMult:4.0,needs:{pho:4,meat:8,broth:6,herb:5},cookTime:20000,unlocked:false,floor:5,shopId:'recipe-phokhonggian'},
  hotpotvutru:{name:'Lẩu Trọng Lực 0',emoji:'🌌',base:2000000,premMult:5.0,needs:{pho:5,meat:10,broth:8,herb:6},cookTime:30000,unlocked:false,floor:5,shopId:'recipe-hotpotvutru'}
};

// ── TÊN KHÁCH ──
const NAMES=['Cô Lan','Chú Nam','Bà Tư','Anh Hùng','Cháu Bi','Chị Mai','Ông Ba','Bé Cún','Anh Tài','Cô Hoa','Bác Sáu','Chị Yến','Chú Minh','Cô Thúy','Anh Dũng','Cụ Già','Bé Gái','Ông Hai','Bà Năm'];
const EMOJIS=['👩','🧑','👴','👱','🧒','👨','🧔','👩‍🦰','🧕','👦','👵','🧓'];

// ── MÓN ĂN KÈM ──
const SIDE_DISHES={
  traDa:{name:'Trà Đá',emoji:'🧊',price:5000,spawnChance:.35},
  quay:{name:'Quẩy Nóng',emoji:'🥖',price:10000,spawnChance:.25},
  suaDau:{name:'Sữa Đậu',emoji:'🥛',price:12000,spawnChance:.15}
};

// ── THỜI TIẾT ──
const WEATHER_EVENTS=[
  {id:'rain',label:'🌧️ Trời Mưa',icon:'🌧️',spawnMult:.6,expensiveBias:true,traDaMult:.3,msg:'Trời mưa lất phất — khách ít nhưng gọi món đắt tiền!'},
  {id:'hot',label:'☀️ Nắng Nóng',icon:'☀️',spawnMult:1.3,traDaMult:2.5,msg:'Nắng gắt! Trà Đá bán chạy, khách mất kiên nhẫn hơn!'},
  {id:'normal',label:'🌤️ Bình Thường',icon:'🌤️',spawnMult:1,traDaMult:1,msg:'Thời tiết đẹp, khách đông đều.'}
];

// ── KHÁCH VIP ──
const VIP_CUSTOMERS=[
  {name:'Bí Thư Quận',emoji:'👔',tipMult:2.5,patience:1.2},
  {name:'Nghệ Sĩ Nổi Tiếng',emoji:'🎭',tipMult:2,patience:.9},
  {name:'Bác Sĩ Trưởng',emoji:'🩺',tipMult:2.2,patience:1.1},
  {name:'Giám Đốc Công Ty',emoji:'🏢',tipMult:3,patience:.8},
  {name:'Độmixi Nà ná á',emoji:'📱',tipMult:1.5,patience:.75,isReviewer:true}
];

// ── SỰ KIỆN ĐÊM ──
const NIGHT_EVENTS=[
  {id:'shadow',day:1,title:'🌑 Bóng Tối Trong Bếp',sub:'Có gì đó di chuyển trong bếp lúc nửa đêm...',visual:'👁️',
   story:'Anh Vũ thức dậy vì tiếng động từ bếp. Ánh đèn leo lắt. Bóng tối kỳ lạ in trên tường — hình dáng như người đang nấu phở...',
   clue:'Một cái bát cũ úp ngược trên bếp, không ai nhớ để ở đó.',
   choices:[
     {text:'🔦 Bật đèn kiểm tra',result:'Chỉ là mèo hoang. Nhưng cái bát... vẫn còn đó.',reward:5000,story_pts:1},
     {text:'🚪 Khóa cửa ngủ tiếp',result:'Sáng hôm sau một tô phở lạ xuất hiện trên bếp. Ai nấu vậy?',penalty:0,story_pts:0}
   ]},
  {id:'whisper',day:2,title:'👻 Tiếng Thì Thầm',sub:'Tiếng người thì thầm từ cuối quán...',visual:'👻',
   story:'Khi Anh Vũ rửa bát, nghe rõ ràng tiếng thì thầm: "Phở ngon lắm... thơm lắm..." Quay lại — không có ai.',
   clue:'Dấu bàn chân ướt dẫn vào bếp rồi... biến mất giữa chừng.',
   choices:[
     {text:'🙏 Thắp hương khấn vái',result:'Không khí dịu lại. Hương thơm thoảng qua.',reward:0,story_pts:1},
     {text:'🏃 Chạy ra ngoài',result:'Vấp cái xô, đau chân — mất ngủ đến sáng.',penalty:10000,story_pts:0}
   ]},
  {id:'redbroth',day:3,title:'🩸 Nước Dùng Đỏ',sub:'Nồi nước dùng mang màu kỳ lạ...',visual:'🫕',
   story:'Nồi nước dùng hôm nay đỏ sẫm, đặc hơn thường. Mùi thơm nhưng có gì đó sai sai...',
   clue:'Trong nhật ký cũ tìm thấy dưới bếp: "Đừng bao giờ dùng nước dùng màu đỏ vào Ngày thứ 3."',
   choices:[
     {text:'🚮 Đổ đi, nấu lại',result:'Đúng rồi. Bên trong có thứ gì đó đen ngòm.',reward:0,story_pts:2},
     {text:'🤷 Dùng thử xem sao',result:'Khách kêu vị lạ, bỏ về. Nhưng một khách cũ trả gấp đôi và nói "Cảm ơn đã nhớ công thức bí mật."',penalty:15000,story_pts:1}
   ]},
  {id:'thief',day:4,title:'🐕 Kẻ Trộm Chó!',sub:'Cu Vàng đang bị đe dọa!',visual:'⚠️',
   story:'Lúc 2 giờ sáng, Cu Vàng sủa inh ỏi. Một người lạ mặt đang tiến lại chuồng chó...',
   clue:'Kẻ trộm bỏ lại mảnh giấy: "Con chó này biết quá nhiều."',
   choices:[
     {text:'📢 La to, bật đèn đuổi',result:'Kẻ trộm bỏ chạy! Cu Vàng an toàn! Mảnh giấy bí ẩn nằm lại...',reward:5000,saveDog:true,story_pts:2},
     {text:'😴 Coi như không thấy',result:'Sáng không thấy Cu Vàng đâu nữa.',penalty:0,dogStolen:true,story_pts:0}
   ]},
  {id:'oldman',day:5,title:'👴 Ông Khách Lạ',sub:'Người đứng trước quán lúc nửa đêm...',visual:'👴',
   story:'Ông cụ mặc áo dài trắng đứng trước quán, nhìn vào bên trong. Gõ cửa xin ăn phở. Nhưng đã 1 giờ sáng...',
   clue:'Ông cụ tên Sáu — từng là chủ quán phở này 30 năm trước, và đã mất tích bí ẩn.',
   choices:[
     {text:'🚪 Mở cửa mời vào',result:'Ông cụ ăn xong cảm ơn rồi biến mất. Trên bàn: 50.000đ và một tờ giấy ghi "Bí mật nằm dưới bếp cũ."',reward:50000,story_pts:3},
     {text:'🙅 Không mở cửa',result:'Ông cụ nhìn buồn rồi đi. Sáng thấy hình ảnh mờ trên cửa kính.',penalty:0,story_pts:0}
   ]},
  {id:'cellar',day:6,title:'🚪 Cái Cửa Bí Mật',sub:'Phát hiện cửa bí mật dưới sàn bếp...',visual:'🔑',
   story:'Khi dọn bếp, Anh Vũ phát hiện tấm ván lỏng lẻo. Bên dưới là một cầu thang dẫn xuống tầng hầm tối om.',
   clue:'Trong hầm: một cuốn sổ ghi công thức phở với ghi chú "Đây là công thức của người đã khuất — hãy giữ lấy."',
   choices:[
     {text:'🕯️ Xuống hầm xem',result:'Tìm thấy cuốn sổ cũ với toàn bộ bí mật công thức gia truyền! Bí ẩn dần sáng tỏ.',reward:30000,story_pts:4},
     {text:'🔒 Đóng lại không vào',result:'Đóng tấm ván. Tối hôm đó tiếng gõ từ dưới sàn vang lên...',penalty:0,story_pts:0}
   ]},
  {id:'truth',day:7,title:'✨ Sự Thật Được Hé Lộ',sub:'Đêm cuối — bí mật của quán phở...',visual:'🌟',
   story:'Anh Vũ nhìn lại tất cả manh mối đã thu thập. Quán phở này không chỉ bán phở — đây là nơi ông Sáu đã giấu công thức truyền đời trước khi mất tích. Và linh hồn ông vẫn ở đây, chờ ai đó xứng đáng tiếp nhận.',
   clue:'Bí mật cuối: Công thức nước dùng của quán dùng 9 loại gia vị đặc biệt — không ai khác biết.',
   choices:[
     {text:'🙏 Hứa sẽ giữ gìn quán',result:'Ông Sáu mỉm cười, ánh sáng tỏa ra — linh hồn ông thanh thản rời đi. Bạn thừa hưởng quán phở bí truyền!',reward:100000,story_pts:5,ending:'good'},
     {text:'📱 Đăng lên mạng kiếm nổi tiếng',result:'Ông Sáu thất vọng biến mất. Quán phở... bỗng lạnh toát người.',penalty:50000,story_pts:0,ending:'bad'}
   ]}
];

// ── SỰ KIỆN ĐÊM PHẦN 2 (Extended Story, ngày 8-14) ──
const NIGHT_EVENTS_P2=[
  {id:'ghost_returns',day:8,title:'👻 Linh Hồn Ông Sáu Trở Lại',sub:'Chưa hết — Ông muốn kể thêm...',visual:'🗣️',
   story:'Sau khi nhận bí mật, Anh Vũ tưởng mọi thứ đã xong. Nhưng linh hồn Ông Sáu lại xuất hiện, lần này trông đau buồn hơn: "Còn một bí mật nữa. Bí mật này... nguy hiểm hơn."',
   clue:'Có người khác đang tìm kiếm công thức bí truyền.',
   choices:[
     {text:'👂 Lắng nghe ông',result:'Ông kể rằng có một kẻ đang theo dõi quán phở bạn. Hãy cẩn thận!',reward:30000,story_pts:2},
     {text:'😴 Ngủ tiếp, không ngại',result:'Sáng hôm sau tìm thấy vết nứt lạ trong bếp. Ai đã làm vậy?',penalty:10000,story_pts:0}
   ]},
  {id:'spy_spotted',day:9,title:'🕵️ Kẻ Theo Dõi',sub:'Ai đó đang tiếp cận quán phở bạn...',visual:'👁️',
   story:'Một người đàn ông đeo kính mát đen đã ngồi uống trà tại quán mấy tiếng. Hắn chụp ảnh mọi thứ trong bếp bằng điện thoại.',
   clue:'Hắn làm việc cho một công ty thực phẩm muốn ăn cắp công thức.',
   choices:[
     {text:'🚨 Gọi cảnh sát',result:'Cảnh sát tới và bắt kẻ gian. Bạn nhận phần thưởng!',reward:50000,story_pts:2},
     {text:'🤔 Để hắn đi, theo dõi tiếp',result:'Hắn đi nhưng để lại USB chứa file... có cái gì trong này?',reward:10000,story_pts:3}
   ]},
  {id:'usb_secret',day:10,title:'💾 Bí Mật Trong USB',sub:'File trong USB tiết lộ sự thật choáng váng...',visual:'💻',
   story:'USB chứa hàng trăm ảnh chụp lén tại quán và một file PDF: "Kế Hoạch Mua Lại Quán Phở Bí Truyền Anh Vũ với Giá 0 Đồng."',
   clue:'Công ty này muốn đoạt quán bằng cách phá sản hóa Anh Vũ.',
   choices:[
     {text:'📢 Đăng mạng phơi bày',result:'Vụ bê bối lan truyền viral! Khách ủng hộ ồ ạt và shop kia bị tẩy chay.',reward:80000,story_pts:3},
     {text:'🔐 Chứng cứ sử dụng pháp lý',result:'Bạn thắng kiện! Công ty đó được bói quán bằng bảng thông báo phá sản.',reward:60000,story_pts:4}
   ]},
  {id:'assistant_ghost',day:11,title:'👻 NGƯỜI PHỤ VIỆC CŨ',sub:'Linh hồn người phụ việc cũ xuất hiện...',visual:'🤷',
   story:'Một linh hồn phụ nữ quẹo vào quán. Bà tự giới thiệu là Thị Tư — người phụ việc gắn bó với Ông Sáu 30 năm trước. Bà khóc nức nở.',
   clue:'Ông Sáu có một đứa con gái thất lạc từ nhỏ — hiện vẫn đâu đó trong làng.',
   choices:[
     {text:'📰 Đăng thông báo tìm người',result:'Cuối ngày có người dẫn tới đến quán — một gái trẻ tên Hương.',reward:20000,story_pts:3},
     {text:'🙏 Cầu nguyện cho bà',result:'Linh hồn bà thanh thản hơn. Bà để lại chiếc vòng tay cũ.',reward:15000,story_pts:2}
   ]},
  {id:'huong_truth',day:12,title:'🌸 Hương — Con Gái Ông Sáu',sub:'Người gái lạ khóc trước cửa quán...',visual:'👧',
   story:'Hương — 22 tuổi, tản lạc từ lúc 3 tuổi. Cô được nhận dạng nhờ chiếc vòng tay cũ. Cô đã tìm về quán phở của cha mình.',
   clue:'Công thức bí truyền có thể được sử dụng cho cả hai người.',
   choices:[
     {text:'🤝 Chia sẻ quán với Hương',result:'Hương khóc sung sướng. Cô trở thành đồng chủ quán!',reward:50000,story_pts:4},
     {text:'😢 Từ chối, quán là của bạn',result:'Hương ra đi buồn bã. Linh hồn Ông Sáu xuất hiện, lắc đầu thất vọng.',penalty:20000,story_pts:1}
   ]},
  {id:'rival_fire',day:13,title:'🔥 Cục Lửa Giữa Đêm',sub:'Có ai đang phóng hỏa vào quán!',visual:'🚨',
   story:'Lúc 2 giờ sáng, Anh Vũ nghe tiếng thính lam theo — có người đang cố đốt quán! Kẻ thù của công thức bí truyền quay trở lại lần cuối.',
   clue:'Đối thủ sợ rằng công thức này sẽ thống trị toàn bộ ngành phở.',
   choices:[
     {text:'🗡️ Chiến đấu bảo vệ quán',result:'Anh Vũ chiến đấu bước ra được! Đối thủ bỏ chạy. Quán còn nguyên!',reward:40000,story_pts:3},
     {text:'📱 Gọi cứu hỏa',result:'Quán chỉ bị cháy nhẹ cạnh sàn. Mất ít tiền sửa nhưng hắn bị bắt.',penalty:30000,story_pts:2}
   ]},
  {id:'grand_truth',day:14,title:'🌟 Đêm Cuối — Sự Thật Cuối Cùng',sub:'Mọi bí ẩn đều sắp lộ diện...',visual:'💫',
   story:'Ông Sáu xuất hiện lần cuối, lần này với nụ cười mãn nguyện: "Con đã làm tất cả những gì cần làm. Công thức này, quán phở này, và tình người này sẽ sống mãi." Ông giơ tay — ánh sáng phun ra từ khắp nơi.',
   clue:'Công thức bí truyền đã được giữ gìn vững đời.',
   choices:[
     {text:'🙏 Cảm ơn Ông Sáu từ đáy lòng',result:'Ánh sáng vàng tỏa ra. Hương và Anh Vũ cùng tiếp quản quán — Phở Anh Vũ Gia Truyền mở rộng khắp Đan Phượng.',reward:200000,story_pts:5,ending:'good'},
     {text:'📸 Chụp ảnh selfie với linh hồn',result:'Ông Sáu bờ người, biến mất. Nhưng tiền truy đăng linh hồn đó viral khắp mạng!',penalty:0,story_pts:2,ending:'mystery'}
   ]}
];

// ── THÀNH TÍCH ──
const ACHIEVEMENTS=[
  {id:'first_bowl',name:'Tô Phở Đầu Tiên',desc:'Nấu xong tô phở đầu tiên',icon:'🍜',cond:s=>s.totalBowls>=1},
  {id:'pho_master',name:'Bậc Thầy Phở',desc:'Nấu tổng cộng 50 tô phở',icon:'👨‍🍳',cond:s=>s.totalBowls>=50},
  {id:'rich',name:'Phú Gia Địch Quốc',desc:'Tích lũy 500.000đ',icon:'💰',cond:s=>s.totalEarned>=500000},
  {id:'survivor',name:'Người Sống Sót',desc:'Qua 5 đêm bí ẩn',icon:'🌙',cond:s=>s.day>5},
  {id:'dog_lover',name:'Người Bạn Chó',desc:'Cu Vàng luôn an toàn suốt game',icon:'🐕',cond:s=>s.dogAlive&&s.day>=7},
  {id:'detective',name:'Thám Tử Nghiệp Dư',desc:'Thu thập 5 manh mối',icon:'🔍',cond:s=>s.journalEntries.length>=5},
  {id:'vip_host',name:'Chủ Quán Đẳng Cấp',desc:'Phục vụ 5 khách VIP',icon:'👔',cond:s=>s.totalVIPServed>=5},
  {id:'story_complete',name:'Giải Mã Bí Ẩn',desc:'Khám phá 100% cốt truyện',icon:'📖',cond:s=>s.storyPoints>=18},
  {id:'tiktoker_viral',name:'Viral Tóp Tóp!',desc:'Phục vụ Độmixi Nà ná á và nhận review 5 sao',icon:'📱',cond:s=>s.viralAchieved},
  {id:'perfect_cook',name:'Đầu Bếp Hoàn Hảo',desc:'Nấu 10 tô phở hoàn hảo (Perfect Timing)',icon:'⭐',cond:s=>(s.perfectBowls||0)>=10},
  {id:'side_dish_king',name:'Vua Đồ Ăn Kèm',desc:'Bán 20 phần đồ ăn kèm',icon:'🧊',cond:s=>(s.totalSideDish||0)>=20},
  {id:'endless_survivor',name:'Bất Tử',desc:'Tồn tại đến ngày 10 trong Endless Mode',icon:'🔥',cond:s=>s.day>=10&&s.endlessMode},
  {id:'story_extended',name:'Người Kể Chuyện',desc:'Hoàn thành toàn bộ cốt truyện mở rộng 14 ngày',icon:'📖',cond:s=>s.day>=14&&s.extendedStory},
  {id:'endless_legend',name:'Huyền Thoại Vô Tận',desc:'Tồn tại đến ngày 20 trong Endless Mode',icon:'♾️',cond:s=>s.day>=20&&s.endlessMode}
];

// ── SHOP ITEMS ──
const SHOP_UPGRADES=[
  {id:'table-extra',name:'Thêm Bàn Ăn',desc:'Mở thêm 2 bàn (tối đa 8 bàn)',icon:'🪑',price:80000,apply:s=>{s.tables=Math.min(s.tables+2,8);return'Đã thêm 2 bàn mới!'}},
  {id:'pot-lv2',name:'Nâng Cấp Nồi Lv.2',desc:'Tất cả 4 nồi nhanh hơn 25% — lửa mạnh hơn!',icon:'🔥',price:150000,apply:s=>{s.potLevel=2;return'Nồi nâng cấp Lv.2 — nấu nhanh hơn 25%!'}},
  {id:'pot-lv3',name:'Nâng Cấp Nồi Lv.3',desc:'Tất cả 4 nồi nhanh hơn 50% — bếp công nghiệp! (cần Lv.2)',icon:'⚡',price:300000,apply:s=>{s.potLevel=3;return'Nồi nâng cấp Lv.3 — nấu nhanh hơn 50%!'}},
  {id:'fridge',name:'Tủ Lạnh',desc:'Mua nguyên liệu x5 thay vì x3',icon:'🧈',price:100000,apply:s=>{s.bulkBuy=5;return'Tủ lạnh hoạt động — mua nguyên liệu nhiều hơn!'}},
  {id:'sign',name:'Bảng Hiệu Đèn LED',desc:'+10% uy tín mỗi ngày',icon:'🪟',price:60000,apply:s=>{s.repBonus=.1;return'Bảng hiệu lung linh — khách thấy từ xa!'}},
  {id:'marketing',name:'Quảng Cáo Facebook',desc:'Kích hoạt x2 lượng khách trong 60 giây (dùng 1 lần/ngày)',icon:'📣',price:70000,apply:s=>{s.marketingOwned=true;return'Đã mua gói quảng cáo! Nhấn nút Chạy QC để kích hoạt!'}},
  {id:'ac',name:'Máy Lạnh Inverter',desc:'Giữ chân khách — lòng kiên nhẫn tăng thêm 20%',icon:'❄️',price:120000,apply:s=>{s.acOwned=true;return'Lắp máy lạnh xong! Khách ngồi mát chờ phở!'}},
  {id:'music',name:'Loa Phát Nhạc Lo-Fi',desc:'Âm nhạc du dương — khách tip nhiều hơn 20%',icon:'📻',price:85000,apply:s=>{s.tipBonus=(s.tipBonus||0)+0.2;return'Mở chút nhạc nhẹ! Tip khách sẽ tăng!'}},
  {id:'delivery_pro',name:'Trạm Giao Hàng Xịn',desc:'Ship cực nhanh: doanh thu đơn giao hàng tăng 25%',icon:'📦',price:150000,apply:s=>{s.delBonus=(s.delBonus||0)+0.25;return'Trạm ship hàng nâng cấp, doanh thu delivery x1.25!'}},
  {id:'tuong-than-tai',name:'Tượng Thần Tài',desc:'Giảm 50% tiền phạt khi gặp sự kiện xui xẻo ban đêm',icon:'🏆',price:90000,apply:s=>{s.phongThuy=(s.phongThuy||0)+1;return'Thần Tài đã về nhà — Giảm phạt đêm 50%!'}},
  {id:'bat-huong',name:'Bát Hương Gỗ Hương',desc:'Tăng 30% tỷ lệ khách tip tiền',icon:'🕯️',price:55000,apply:s=>{s.tipBonus=(s.tipBonus||0)+.3;return'Bát hương thơm tỏa — khách tip hào phóng hơn!'}},
  {id:'bua-binh-an',name:'Bùa Bình An',desc:'Cu Vàng không bao giờ bị đánh cắp trong phần còn lại của game',icon:'🧯',price:80000,apply:s=>{s.dogProtected=true;return'Bùa Bình An — Cu Vàng được bảo vệ!'}},
  // ── NÂNG CẤP TẦNG ──
  {id:'floor2',name:'Xây Tầng 2 — Phòng VIP',desc:'+6 bàn VIP, mở bếp VIP (3 công thức mới), +30% cơ hội VIP, doanh thu VIP x2',icon:'🏗️',price:400000,apply:s=>{s.floorLevel=2;s.tables=Math.min(s.tables+6,20);s.vipChanceBonus=(s.vipChanceBonus||0)+0.3;s.vipRevenueX2=true;s.ingredients.crab=s.ingredients.crab||0;s.ingredients.rice=s.ingredients.rice||0;return'Tầng 2 xây xong! Phòng VIP & Bếp VIP mở ra!'}},
  {id:'floor3',name:'Xây Tầng 3 — Thượng Lưu',desc:'+6 bàn VVIP, mở bếp Thượng Lưu (3 công thức siêu cao cấp), +50% toàn bộ doanh thu',icon:'👑',price:800000,apply:s=>{s.floorLevel=3;s.tables=Math.min(s.tables+6,26);s.revenueBonus=(s.revenueBonus||0)+0.5;s.vvipEnabled=true;return'Tầng 3 hoàn thành! Bếp Thượng Lưu & VVIP xuất hiện!'}},
  {id:'table-extra-f3',name:'Mở Rộng Tầng 3',desc:'Thêm 6 bàn VVIP cực xịn cho Tầng 3 (Tối đa 12 bàn Thượng Lưu). Cần Tầng 3.',icon:'🏰',price:1000000,apply:s=>{s.tables+=6;return'Tầng 3 được mở rộng! Thêm 6 bàn VVIP!'}},
  {id:'floor4',name:'Xây Tầng 4 — Cung Đình',desc:'+6 bàn Hoàng Kim, mở bếp Michelin, doanh thu Tầng 4 x2.5.',icon:'⛩️',price:2000000,apply:s=>{s.floorLevel=4;s.tables+=6;s.revenueBonus=(s.revenueBonus||0)+0.8;s.vipChanceBonus=(s.vipChanceBonus||0)+0.5;return'Tầng 4 hoàn thành! Đẳng cấp Hoàng Gia!'}},
  {id:'floor5',name:'Xây Tầng 5 — Vũ Trụ',desc:'+4 bàn Không Trọng Lực, món ăn đỉnh cao, x10 Tip khách.',icon:'🚀',price:5000000,apply:s=>{s.floorLevel=5;s.tables+=4;s.tipBonus=(s.tipBonus||0)+9.0;return'Tầng 5 hoàn thành! Vươn tầm Không Gian!'}}
];
const SHOP_RECIPES=[
  // ── TẦNG 1 — Bếp Cơ Bản (luôn mở) ──
  {id:'recipe-ga',name:'🐔 Phở Gà',desc:'Mở khóa Phở Gà (45.000đ/tô) — nhẹ nhàng, khách thích',icon:'🐔',price:90000,floor:1,apply:s=>{RECIPES.ga.unlocked=true;return'Đã học công thức Phở Gà!'}},
  {id:'recipe-bunbo',name:'🌶️ Bún Bò Huế',desc:'Mở khóa Bún Bò Huế (55.000đ/tô) — vị cay đặc trưng miền Trung',icon:'🌶️',price:110000,floor:1,apply:s=>{RECIPES.bunbo.unlocked=true;return'Đã học công thức Bún Bò Huế!'}},
  {id:'recipe-chaolong',name:'🥣 Cháo Lòng',desc:'Mở khóa Cháo Lòng (38.000đ/tô) — nấu nhanh, khách bình dân yêu thích',icon:'🥣',price:70000,floor:1,apply:s=>{RECIPES.chaolong.unlocked=true;return'Đã học công thức Cháo Lòng!'}},
  // ── TẦNG 2 — Bếp VIP (cần Floor 2) ──
  {id:'recipe-duoibo',name:'🦴 Phở Đuôi Bò',desc:'Mở khóa Phở Đuôi Bò (85.000đ/tô) — đặc sản cao cấp. Cần Tầng 2',icon:'🦴',price:150000,floor:2,apply:s=>{RECIPES.duoibo.unlocked=true;return'Đã học công thức Phở Đuôi Bò!'}},
  {id:'recipe-buncua',name:'🦀 Bún Riêu Cua',desc:'Mở khóa Bún Riêu Cua (70.000đ/tô) — dùng Cua Đồng tươi. Cần Tầng 2',icon:'🦀',price:180000,floor:2,apply:s=>{RECIPES.buncua.unlocked=true;return'Đã học công thức Bún Riêu Cua!'}},
  {id:'recipe-miquang',name:'🍝 Mì Quảng',desc:'Mở khóa Mì Quảng (75.000đ/tô) — đặc sản Quảng Nam. Cần Tầng 2',icon:'🍝',price:160000,floor:2,apply:s=>{RECIPES.miquang.unlocked=true;return'Đã học công thức Mì Quảng!'}},
  // ── TẦNG 3 — Bếp Thượng Lưu (cần Floor 3) ──
  {id:'recipe-banhcanh',name:'🍲 Bánh Canh Cua',desc:'Mở khóa Bánh Canh Cua (100.000đ/tô) — sang trọng, dùng Bột Gạo. Cần Tầng 3',icon:'🍲',price:250000,floor:3,apply:s=>{RECIPES.banhcanh.unlocked=true;return'Đã học công thức Bánh Canh Cua!'}},
  {id:'recipe-phochua',name:'🌺 Phở Chua Cao Cấp',desc:'Mở khóa Phở Chua (120.000đ/tô) — hương vị độc đáo VVIP. Cần Tầng 3',icon:'🌺',price:300000,floor:3,apply:s=>{RECIPES.phochua.unlocked=true;return'Đã học công thức Phở Chua!'}},
  {id:'recipe-hotpot',name:'🫕 Lẩu Bò Thượng Lưu',desc:'Mở khóa Lẩu Bò (180.000đ/tô) — siêu phẩm đỉnh cao. Cần Tầng 3',icon:'🫕',price:400000,floor:3,apply:s=>{RECIPES.hotpot.unlocked=true;return'Đã học công thức Lẩu Bò Thượng Lưu!'}},
  // ── TẦNG 4 — Bếp Cung Đình ──
  {id:'recipe-phokobe',name:'🥩 Phở Bò Kobe',desc:'Mở khóa Phở Bò Kobe (250K/tô). Cần Tầng 4',icon:'🥩',price:800000,floor:4,apply:s=>{RECIPES.phokobe.unlocked=true;return'Đã học công thức Bò Kobe!'}},
  {id:'recipe-phobatda',name:'🌋 Phở Bát Đá',desc:'Mở khóa Phở Bát Đá (350K/tô). Cần Tầng 4',icon:'🌋',price:1200000,floor:4,apply:s=>{RECIPES.phobatda.unlocked=true;return'Đã học công thức Phở Bát Đá!'}},
  {id:'recipe-phophuonghoang',name:'🕊️ Phở Phượng Hoàng',desc:'Mở khóa Phở Phượng Hoàng (500K/tô). Cần Tầng 4',icon:'🕊️',price:2000000,floor:4,apply:s=>{RECIPES.phophuonghoang.unlocked=true;return'Đã học công thức Phở Phượng Hoàng!'}},
  // ── TẦNG 5 — Bếp Vũ Trụ ──
  {id:'recipe-phokhonggian',name:'🚀 Phở Tương Lai',desc:'Mở khóa Phở Tương Lai (1M/tô). Cần Tầng 5',icon:'🚀',price:5000000,floor:5,apply:s=>{RECIPES.phokhonggian.unlocked=true;return'Đã học tinh hoa ẩm thực Tương Lai!'}},
  {id:'recipe-hotpotvutru',name:'🌌 Lẩu Trọng Lực 0',desc:'Siêu phẩm cuối cùng: Lẩu Không Gian (2M/tô). Cần Tầng 5',icon:'🌌',price:10000000,floor:5,apply:s=>{RECIPES.hotpotvutru.unlocked=true;return'Đã nắm giữ bí kíp Lẩu Vũ Trụ!'}}
];
const SHOP_STAFF=[
  {id:'staff1',name:'Phụ Bếp Minh',desc:'Tự động nấu 1 tô phở mỗi 30 giây',icon:'👦',price:200000,apply:s=>{s.staff.push({id:'staff1',name:'Minh',emoji:'👦',busy:false});return'Đã thuê Minh làm phụ bếp!'}},
  {id:'staff2',name:'Phục Vụ Lan',desc:'Tự động phục vụ khách chờ lâu nhất',icon:'👧',price:250000,apply:s=>{s.staff.push({id:'staff2',name:'Lan',emoji:'👧',isServer:true,busy:false});return'Đã thuê Lan làm phục vụ!'}},
  {id:'staff3',name:'Phục Vụ Hoa',desc:'Phục vụ TẤT CẢ khách cùng lúc, không bao giờ bận',icon:'👩',price:350000,apply:s=>{s.staff.push({id:'staff3',name:'Hoa',emoji:'👩',isServer:true,isExpress:true,busy:false});return'Đã thuê Hoa — phục vụ toàn bộ khách một lúc!'}},
  {id:'staff4',name:'Phụ Bếp Nam',desc:'Tự động mua nguyên liệu khi sắp hết (< 3 loại)',icon:'👨‍🍳',price:300000,apply:s=>{s.staff.push({id:'staff4',name:'Nam',emoji:'👨‍🍳',isBuyer:true,busy:false});return'Đã thuê Nam — tự động mua nguyên liệu!'}},
  // ── NHÂN VIÊN MỚI ──
  {id:'staff5',name:'🏭 Thủ Kho Bình',desc:'Tăng gấp đôi nguyên liệu mua mỗi lần + tự động tích trữ khi dư tiền',icon:'🧑‍🏭',price:280000,apply:s=>{s.staff.push({id:'staff5',name:'Bình',emoji:'🧑‍🏭',isWarehouse:true,busy:false});s.bulkBuy=Math.min((s.bulkBuy||3)*2,20);return'Đã thuê Bình làm Thủ Kho! Mua nguyên liệu gấp đôi!'}},
  {id:'staff6',name:'🍳 Bếp Trưởng Khải',desc:'Nấu đồng thời 2 nồi phở, tốc độ nấu nhanh hơn 40%',icon:'👨‍🍳',price:450000,apply:s=>{s.staff.push({id:'staff6',name:'Khải',emoji:'👨‍🍳',isHeadChef:true,busy:false});s.headChefOwned=true;return'Đã thuê Bếp Trưởng Khải! Nấu 2 nồi đồng thời!'}},
  {id:'staff7',name:'💼 Thu Ngân Linh',desc:'+20% doanh thu tất cả tô phở. Tự động lưu sổ sách',icon:'👩‍💼',price:320000,apply:s=>{s.staff.push({id:'staff7',name:'Linh',emoji:'👩‍💼',isCashier:true,busy:false});s.cashierBonus=(s.cashierBonus||0)+0.2;return'Đã thuê Thu Ngân Linh! +20% doanh thu!'}},
  {id:'staff8',name:'🛡️ Bảo Vệ Tuấn',desc:'Bảo vệ Cu Vàng khỏi kẻ trộm + giảm 70% tiền phạt Thanh Tra',icon:'💂',price:180000,apply:s=>{s.staff.push({id:'staff8',name:'Tuấn',emoji:'💂',isGuard:true,busy:false});s.dogProtected=true;s.inspectorProtected=true;return'Đã thuê Bảo Vệ Tuấn! Cu Vàng được bảo vệ!'}},
  {id:'staff9',name:'🎨 Trang Trí Viên Mai',desc:'+0.15 uy tín/ngày, +15% cơ hội khách VIP xuất hiện',icon:'👩‍🎨',price:200000,apply:s=>{s.staff.push({id:'staff9',name:'Mai',emoji:'👩‍🎨',isDecorator:true,busy:false});s.decoratorOwned=true;return'Đã thuê Trang Trí Viên Mai! Quán đẹp hơn nhiều!'}},
  {id:'staff10',name:'📢 Marketing Hùng',desc:'Tự động x2 lượng khách mỗi 90 giây trong 15 giây',icon:'📱',price:350000,apply:s=>{s.staff.push({id:'staff10',name:'Hùng',emoji:'📱',isMarketer:true,busy:false});s.marketerOwned=true;return'Đã thuê Marketing Hùng! Tiếp thị tự động!'}},
  {id:'staff11',name:'👸 Phục Vụ VIP Châu',desc:'Chỉ phục vụ khách VIP/VVIP — x3 tip, không bao giờ bận. Cần Tầng 2',icon:'👸',price:500000,apply:s=>{s.staff.push({id:'staff11',name:'Châu',emoji:'👸',isVIPServer:true,busy:false});s.vipServerOwned=true;return'Đã thuê Phục Vụ VIP Châu! Khách VIP sẽ được ưu tiên!'}},
  {id:'staff12',name:'🛵 Shipper Tuấn',desc:'Chuyên chạy đơn Delivery! Tài xế đợi lâu hơn 40% (Giảm rủi ro hủy đơn)',icon:'🛵',price:250000,apply:s=>{s.staff.push({id:'staff12',name:'Tuấn',emoji:'🛵',isShipper:true,busy:false});s.shipperOwned=true;return'Đã thuê Shipper Tuấn lo đơn xa!'}},
  {id:'staff13',name:'🧹 Tạp Vụ Hương',desc:'Dọn dẹp siêu nhanh, giúp khách thoải mái hơn (khách chờ lâu hơn 15%)',icon:'🧹',price:180000,apply:s=>{s.staff.push({id:'staff13',name:'Hương',emoji:'🧹',isCleaner:true,busy:false});s.cleanerOwned=true;return'Thuê Hương dọn bàn siêu tốc!'}}
];


// ── CỐT TRUYỆN KẾT THÚC ──
const ENDINGS={
  good:{label:'✨ Kết Thúc: Thừa Kế Bí Truyền',color:'#ffd60a',story:'Anh Vũ trở thành chủ quán hợp pháp của "Phở Anh Vũ Bí Truyền". Linh hồn ông Sáu thanh thản. Quán phở ngày càng nổi tiếng khắp Đan Phượng.'},
  bad:{label:'😈 Kết Thúc: Hậu Quả Tham Lam',color:'#e53935',story:'Sau khi tiết lộ bí mật, mọi thứ sụp đổ. Quán phở đóng cửa, linh hồn ông Sáu không yên nghỉ. Anh Vũ không bao giờ thoát khỏi ký ức về quán phở đó.'},
  mystery:{label:'🌙 Kết Thúc: Bí Ẩn Vĩnh Cửu',color:'#9c27b0',story:'Không ai biết điều gì đã xảy ra với Anh Vũ. Quán phở bỗng dưng đóng cửa vào một đêm tháng 10. Người ta chỉ thấy một tô phở còn nóng hổi trên bàn đầu tiên...'}
};

// ── THÔNG ĐIỆP NGÀY ──
const DAY_MSG=[
  {day:1,msg:'🌅 Ngày đầu tiên mở quán. Hàng xóm tò mò ghé thăm!'},
  {day:2,msg:'📢 Tiếng đồn lan rộng. Khách đông dần...'},
  {day:3,msg:'⚠️ Đêm qua có tiếng lạ. Anh Vũ cảm thấy bất an.'},
  {day:4,msg:'👁️ Vài khách kể chuyện kỳ lạ khi ăn ở đây...'},
  {day:5,msg:'🌙 Ban đêm ngày càng đáng sợ. Anh Vũ bắt đầu điều tra.'},
  {day:6,msg:'💀 Bí mật bắt đầu hé lộ. Lịch sử đen tối của quán phở...'},
  {day:7,msg:'🔥 Đêm cuối — Anh Vũ phải đối mặt với sự thật!'}
];

// ── UTILS ──
function rand(a,b){return Math.floor(Math.random()*(b-a+1))+a}
function pick(arr){return arr[Math.floor(Math.random()*arr.length)]}
function fmt(n){return n.toLocaleString('vi-VN')+'đ'}
function showScreen(id){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));const el=document.getElementById(id);if(el)el.classList.add('active')}
function closeModal(id){document.getElementById(id).style.display='none'}

function toast(msg,type='info',dur=3000){
  const c=document.getElementById('toast-container');
  const t=document.createElement('div');
  t.className='toast '+type;t.textContent=msg;
  c.appendChild(t);setTimeout(()=>t.remove(),dur+300);
}

function addLog(msg,type=''){
  const c=document.getElementById('log-messages');
  const e=document.createElement('div');
  e.className='log-entry '+type;e.textContent=msg;
  c.insertBefore(e,c.firstChild);
  while(c.children.length>10)c.removeChild(c.lastChild);
}

// Rain canvas
function startRain(canvasId){
  const c=document.getElementById(canvasId),ctx=c.getContext('2d');
  c.style.display='block';c.width=window.innerWidth;c.height=window.innerHeight;
  const drops=Array.from({length:120},()=>({x:rand(0,c.width),y:rand(-c.height,0),speed:rand(8,18),len:rand(10,25),alpha:Math.random()*.4+.1}));
  let raf;
  function draw(){ctx.clearRect(0,0,c.width,c.height);ctx.strokeStyle='rgba(150,180,255,0.25)';ctx.lineWidth=1;drops.forEach(d=>{ctx.globalAlpha=d.alpha;ctx.beginPath();ctx.moveTo(d.x,d.y);ctx.lineTo(d.x-2,d.y+d.len);ctx.stroke();d.y+=d.speed;if(d.y>c.height){d.y=-d.len;d.x=rand(0,c.width)}});ctx.globalAlpha=1;raf=requestAnimationFrame(draw);}
  draw();return()=>{cancelAnimationFrame(raf);c.style.display='none';ctx.clearRect(0,0,c.width,c.height)};
}

// Fireworks with flexible target
function startFireworksOn(containerId){
  const c=document.getElementById(containerId);
  if(!c)return;
  c.innerHTML='';
  const parts=['🎆','🎇','✨','🎉','🎊'];
  for(let i=0;i<18;i++){const d=document.createElement('div');d.style.cssText=`position:absolute;left:${rand(5,95)}%;top:${rand(5,80)}%;font-size:${rand(18,36)}px;animation:float ${rand(2,4)}s ease-in-out infinite;animation-delay:${rand(0,2000)}ms`;d.textContent=pick(parts);c.appendChild(d);}
}
function startFireworks(){startFireworksOn('win-fireworks');}


// Stars on title
function generateStars(){
  const f=document.getElementById('star-field');if(!f)return;
  for(let i=0;i<60;i++){const s=document.createElement('div');s.className='star';s.style.cssText=`left:${rand(0,100)}%;top:${rand(0,100)}%;animation-delay:${rand(0,3000)}ms;animation-duration:${rand(2,5)}s`;f.appendChild(s);}
}

// Web Audio
let audioCtx=null;
function getAudio(){if(!audioCtx)audioCtx=new(window.AudioContext||window.webkitAudioContext)();return audioCtx}
function playBeep(freq=440,dur=0.15,vol=0.15,type='sine'){
  try{const a=getAudio(),o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);o.frequency.value=freq;o.type=type;g.gain.setValueAtTime(vol,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+dur);o.start();o.stop(a.currentTime+dur);}catch(e){}
}
function playCash(){playBeep(880,.08,.12);setTimeout(()=>playBeep(1100,.08,.1),100);}
function playCook(){playBeep(400,.2,.08,'sawtooth');}
function playBad(){playBeep(200,.3,.15,'sawtooth');}
function playNight(){playBeep(220,.5,.07,'sine');setTimeout(()=>playBeep(185,.7,.06,'sine'),300);}
function playCombo(){playBeep(660,.08,.12);setTimeout(()=>playBeep(880,.08,.13),80);setTimeout(()=>playBeep(1100,.1,.15),160);}
function playSkillUp(){playBeep(500,.1,.1);setTimeout(()=>playBeep(700,.1,.12),120);setTimeout(()=>playBeep(900,.15,.14),240);}
function playLottery(){playBeep(800,.05,.08);setTimeout(()=>playBeep(1000,.05,.1),60);setTimeout(()=>playBeep(1200,.05,.12),120);setTimeout(()=>playBeep(1500,.2,.15),180);}

// ── THỬ THÁCH HẰNG NGÀY ──
const DAILY_CHALLENGES=[
  {id:'serve5',text:'Phục vụ 5 khách hôm nay',goal:5,type:'served',reward:30000,icon:'🍜'},
  {id:'earn150k',text:'Kiếm được 150.000đ hôm nay',goal:150000,type:'earned',reward:25000,icon:'💰'},
  {id:'serve3vip',text:'Phục vụ 3 khách VIP',goal:3,type:'vip',reward:40000,icon:'👑'},
  {id:'cook10',text:'Nấu tổng cộng 10 tô trong ngày',goal:10,type:'bowls',reward:20000,icon:'🔥'},
  {id:'nolose',text:'Không để khách nào bỏ về (cả ngày)',goal:0,type:'nolose',reward:50000,icon:'⭐'},
  {id:'streak5',text:'Đạt Combo x5 trong ngày',goal:5,type:'streak',reward:35000,icon:'🔗'},
  {id:'earn300k',text:'Kiếm được 300.000đ hôm nay',goal:300000,type:'earned',reward:60000,icon:'💎'}
];

// ── CÂY KỸ NĂNG ──
const SKILL_TREE={
  knife:{name:'Dao Sắc Lẹm',desc:'Giảm 10% thời gian nấu mỗi cấp',icon:'🔪',costPerLevel:3,maxLevel:3,effect:'cookSpeed'},
  fire:{name:'Lửa Bùng Cháy',desc:'+10% giá bán tô phở mỗi cấp',icon:'🔥',costPerLevel:3,maxLevel:3,effect:'priceBoost'},
  smile:{name:'Nụ Cười Thân Thiện',desc:'+20% kiên nhẫn khách mỗi cấp',icon:'😊',costPerLevel:3,maxLevel:2,effect:'patience'},
  herbs:{name:'Bí Quyết Gia Vị',desc:'+10% tỷ lệ nhận double tip',icon:'🌿',costPerLevel:4,maxLevel:2,effect:'doubleTip'},
  economy:{name:'Tiết Kiệm Bếp',desc:'10% cơ hội không tốn nguyên liệu',icon:'💡',costPerLevel:4,maxLevel:2,effect:'saveIngredient'},
  charm:{name:'Sức Hút Cá Nhân',desc:'+5% cơ hội xuất hiện khách VIP',icon:'✨',costPerLevel:5,maxLevel:2,effect:'vipChance'}
};

// ── DANH HIỆU ──
const TITLES=[
  {id:'novice',name:'Người Mới Vào Nghề',icon:'🥣',cond:s=>s.totalBowls>=1},
  {id:'cook',name:'Đầu Bếp Nghiệp Dư',icon:'👨‍🍳',cond:s=>s.totalBowls>=20},
  {id:'master',name:'Bậc Thầy Phở',icon:'🏆',cond:s=>s.totalBowls>=50},
  {id:'legend',name:'Huyền Thoại Đan Phượng',icon:'👑',cond:s=>s.totalBowls>=100},
  {id:'rich',name:'Phú Thương Địch Quốc',icon:'💰',cond:s=>s.money>=500000},
  {id:'vip_friend',name:'Người Bạn Của VIP',icon:'🤝',cond:s=>s.totalVIPServed>=10},
  {id:'survivor',name:'Kẻ Sống Sót Đêm Tối',icon:'🌙',cond:s=>s.storyPoints>=10},
  {id:'streak_king',name:'Vua Combo Phở',icon:'🔗',cond:s=>(s.maxStreak||0)>=10},
  {id:'lucky',name:'Kẻ May Mắn',icon:'🍀',cond:s=>(s.lotteryWins||0)>=3},
  {id:'dog_guardian',name:'Người Giữ Cu Vàng',icon:'🐕',cond:s=>s.dogAlive&&s.day>=7}
];

// ── TIN TỨC ──
const NEWSPAPER_EVENTS=[
  {id:'festival',title:'🎊 Lễ Hội Làng Đan Phượng!',desc:'Khách đến quán đông gấp đôi hôm nay!',spawnMult:2,priceMult:1,tipMult:1,costMult:1},
  {id:'food_critic',title:'🍽️ Nhà Phê Bình Ẩm Thực Ghé Thăm!',desc:'Phục vụ tốt để được lên báo!',spawnMult:1.3,reviewBonus:true,priceMult:1.2,tipMult:1,costMult:1},
  {id:'rain_flood',title:'🌊 Đường Làng Bị Ngập!',desc:'Ít khách nhưng gọi món đắt hơn 30%!',spawnMult:0.4,priceMult:1.3,tipMult:1,costMult:1},
  {id:'competitor',title:'😤 Đối Thủ Cạnh Tranh Mở Quán!',desc:'Quán phở mới cướp đi 30% khách!',spawnMult:0.7,priceMult:1,tipMult:1,costMult:1},
  {id:'payday',title:'💵 Ngày Lĩnh Lương Toàn Xã!',desc:'Khách hào phóng — tip tăng 50%!',spawnMult:1,priceMult:1,tipMult:1.5,costMult:1},
  {id:'celebrity',title:'⭐ Sao Hạng A Sẽ Ghé Quán!',desc:'Tin đồn lan nhanh — quán đông đảo!',spawnMult:1.8,priceMult:1,tipMult:1.2,costMult:1},
  {id:'shortage',title:'⚠️ Khan Hiếm Nguyên Liệu Trên Thị Trường!',desc:'Giá nhập nguyên liệu tăng gấp đôi hôm nay!',spawnMult:1,priceMult:1,tipMult:1,costMult:2}
];

// ── BÀI KIỂM TRA NGÀY 7 (Boss Quiz) ──
const BOSS_QUIZ={
  title:'⚡ Thử Thách Tri Thức Phở',
  intro:'Linh hồn Ông Sáu hiện ra! Trả lời đúng 3 câu hỏi để nhận kho báu bí truyền!',
  questions:[
    {q:'Gia vị đặc trưng nào KHÔNG có trong phở Bắc thính?',answers:['🌟 Hoa Hồi','🌶️ Sa Tế','🧅 Hành Nướng'],correct:1,icon:'🍜'},
    {q:'Thời gian ninh xương để đạt nước dùng hoàn hảo?',answers:['⏰ 2 tiếng','⏱️ 6 tiếng','🕐 12-24 tiếng'],correct:2,icon:'🦴'},
    {q:'Bí quyết để bánh phở không bị nát khi chần?',answers:['❄️ Chần qua nước lạnh','🧂 Ngâm muối 10 phút','☀️ Để ráo tự nhiên'],correct:0,icon:'🌟'}
  ],
  reward:{correct:30000,all:200000}
};

// ── KHÁCH KHÓ TÍNH ──
const HARD_CUSTOMERS=[
  {name:'Anh Sành Ăn',emoji:'🧐',patienceMult:0.5,tipMult:3.5,tag:'⚡Khó Chiều'},
  {name:'Bà Phê Bình Ẩm Thực',emoji:'👓',patienceMult:0.45,tipMult:4,tag:'📝Chuyên Gia'},
  {name:'Ông Chủ Tịch Phường',emoji:'🧑‍💼',patienceMult:0.4,tipMult:5,tag:'👔VVIP'}
];

// ── CHI PHÍ VẬN HÀNH ──
const OPERATING_COSTS={
  base:15000,
  perTable:3000,
  perStaff:8000,
  label:'Chi phí điện nước + thuê mặt bằng'
};
