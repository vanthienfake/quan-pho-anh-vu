/* ============ PHỞ ANH VŨ v2 – LOGIC ============ */
(function(){
  // Nếu có query ?reset thì xóa tất cả localStorage
  if(location.search.includes('reset')){
    localStorage.clear();
    history.replaceState(null,'',location.pathname);
  }
  // Xóa các key cũ
  ['phoAnhVu_save'].forEach(k=>localStorage.removeItem(k));
  // Kiểm tra version
  const sv=localStorage.getItem('pav_save');
  if(sv){try{const d=JSON.parse(sv);if(d.version!==2)localStorage.removeItem('pav_save');}catch(e){localStorage.removeItem('pav_save');}}
})();

const Game = {
S: null, // State
diff: 'normal',
stopRain: null,
potTimers: [],
staffTimer: null,
staffBuyerTimer: null,
dayTimer: null,
custTimer: null,
tickTimer: null,
autoServeTimer: null,
autoCookTimer: null,
marketerTimer: null,
headChefTimer: null,

// ══ STATE RESET ══
initState(name){
  const d=DIFFICULTY[this.diff]||DIFFICULTY.normal;
  return{
    playerName:name,day:1,money:d.startMoney,score:0,phase:'day',
    difficulty:this.diff,ingQuality:'normal',shift:this.shift||'morning',
    ingredients:{pho:5,meat:5,broth:10,herb:8,crab:0,rice:0},
    readyBowls:[],customers:[],tables:4,pots:4,potLevel:1,
    staff:[],bulkBuy:3,repBonus:0,
    cooking:[false,false,false,false],
    dayTime:0,dailyStats:{served:0,earned:0,lost:0,vip:0,bowls:0},
    totalBowls:0,totalEarned:d.startMoney,totalServed:0,totalVIPServed:0,
    dogHunger:30,dogSafety:100,dogAlive:true,
    achievements:[],journalEntries:[],storyPoints:0,
    nightChoices:{},repStars:3,ending:null,
    owned:[],nextCustId:1,npcActive:false,currentNPC:null,currentNight:null,
    autoCookEnabled:false,autoCookRecipe:'tai',
    // ── NEW FEATURES STATE ──
    combo:0,maxStreak:0,
    drinks: {traDa: 10, quay: 5, suaDau: 5},
    weather: 'normal',
    customerDex: [],
    deliveryActive: false,
    deliveryTimer: 0,
    deliveryOrder: null,
    rivalRep: 100,
    dailyChallenge:null,challengeProgress:0,challengeDone:false,
    skillPoints:5,skills:{knife:0,fire:0,smile:0,herbs:0,economy:0,charm:0},
    earnedTitles:[],currentTitle:null,
    albumPhotos:[],
    loanAmount:0,loanDays:0,
    reviewScore:4.5,totalReviews:0,
    lotteryWins:0,lotteryUsedToday:false,
    newsEvent:null,newsEventTimer:0,
    pendingQueue:[],
    kitchenTemp:80,minigameActive:false,
    ngp:false,ngpBonus:0,
    operatingCostPaid:false,
    inspectorWarnings:0,
    // ── FLOOR EXPANSION STATE ──
    floorLevel:1,
    vipChanceBonus:0,vipRevenueX2:false,
    revenueBonus:0,vvipEnabled:false,
    cashierBonus:0,headChefOwned:false,
    marketerOwned:false,decoratorOwned:false,
    dogProtected:false,inspectorProtected:false,
    vipServerOwned:false,
    marketerActive:false,marketerUntil:0,
    floorsBuilt:1,
    // ── POST-GAME MODES ──
    endlessMode:false,
    extendedStory:false,
    version:2
  };
},

// ══ START ══
newGame(){showScreen('screen-name');document.getElementById('player-name-input').value='';},
setDifficulty(d){
  this.diff=d;
  document.querySelectorAll('.diff-btn').forEach(b=>b.classList.remove('active'));
  document.getElementById('diff-'+d).classList.add('active');
  toast(`Đã chọn độ khó: ${DIFFICULTY[d].label}`,'info');
},
startWithName(){
  const n=document.getElementById('player-name-input').value.trim();
  if(!n){toast('Hãy nhập tên!','bad');return;}
  this._pendingName=n;
  showScreen('screen-shift');
},
selectShift(shift){
  this.shift=shift;
  // Xóa mọi save cũ
  localStorage.removeItem('pav_save');
  localStorage.removeItem('phoAnhVu_save');
  this.S=this.initState(this._pendingName);
  this.S.shift=shift;
  Object.keys(RECIPES).forEach(k=>{
    const r=RECIPES[k];
    RECIPES[k].unlocked=(k==='tai'||k==='chin'||k==='special');
  });
  this.startDay();
},
continueGame(){
  const sv=localStorage.getItem('pav_save');
  if(!sv){toast('Không có dữ liệu lưu!','bad');return;}
  try{
    const parsed=JSON.parse(sv);
    if(parsed.version!==2){localStorage.removeItem('pav_save');toast('Dữ liệu cũ không tương thích. Hãy bắt đầu mới!','bad');showScreen('screen-title');return;}
    this.S=parsed;
    // Fix cooking array length nếu không khớp với pots
    const numPots=this.S.pots||4;
    if(!Array.isArray(this.S.cooking)||this.S.cooking.length!==numPots){
      this.S.cooking=Array(numPots).fill(false);
    }
    this.shift=this.S.shift||'morning';
    Object.keys(RECIPES).forEach(k=>{RECIPES[k].unlocked=(k==='tai'||k==='chin'||k==='special')||this.S.owned.includes('recipe-'+k);});
    this.diff=this.S.difficulty||'normal';
    this.startDay();
  }catch(e){localStorage.removeItem('pav_save');toast('Lỗi đọc dữ liệu!','bad');}
},

startDay(){
  if(!this.S){console.error('startDay called with null state!');return;}
  this.clearAll();
  // Reset trạng thái ngày
  this.S.phase='day';this.S.dayTime=0;
  this.S.customers=[];this.S.readyBowls=[];
  this.S.cooking=Array(this.S.pots||4).fill(false);
  this.S.npcActive=false;
  this.S.dailyStats={served:0,earned:0,lost:0,vip:0,bowls:0};
  showScreen('screen-game');
  this.applyShiftTheme();
  this.renderAll();
  const dm=DAY_MSG.find(m=>m.day===this.S.day);
  if(dm)setTimeout(()=>{addLog(dm.msg,'spooky');toast(dm.msg,'spooky',4000);},1500);
  const shiftLabel=this.S.shift==='morning'?'☀️ Ca Sáng':'🌙 Ca Tối';
  addLog(`${shiftLabel} — Ngày ${this.S.day} bắt đầu!`,'good');
  // Hiển thị thông tin tầng
  if(this.S.floorLevel>1){
    const floorMsg=this.S.floorLevel===3?'👑 Tầng 3 Thượng Lưu đang mở cửa!':'🏗️ Tầng 2 Phòng VIP đang phục vụ!';
    addLog(floorMsg,'gold');
  }
  this.dayTimer=setInterval(()=>this.tickDay(),500);
  this.custTimer=setInterval(()=>this.tryAddCustomer(),3000);
  this.tickTimer=setInterval(()=>this.tickCustomers(),350);
  this.autoServeTimer=setInterval(()=>this.tryAutoServe(),1200);
  if(this.S.staff.some(s=>!s.isServer&&!s.isBuyer&&!s.isHeadChef))this.staffTimer=setInterval(()=>this.staffCook(),30000);
  if(this.S.staff.some(s=>s.isBuyer))this.staffBuyerTimer=setInterval(()=>this.staffBuyIngredients(),15000);
  // Bếp Trưởng Khải — nấu nhanh hơn, chạy riêng
  if(this.S.headChefOwned)this.headChefTimer=setInterval(()=>this.headChefCook(),18000);
  // Marketing Hùng — tự động x2 khách mỗi 90 giây
  if(this.S.marketerOwned)this.marketerTimer=setInterval(()=>this.marketerBoost(),90000);
  this.autoCookTimer=setInterval(()=>this.autoCookLoop(),2000);
  this.newsTimer=setInterval(()=>this.tickNewsEvent(),1000);
  this.renderAutoCookUI();
  this.renderFloorUI();
  // Daily startup events
  this.pickDailyChallenge();
  this.pickNewsEvent();
  this.applyOperatingCosts();
  // Trang Trí Viên Mai — tăng uy tín mỗi ngày
  if(this.S.decoratorOwned){this.S.repStars=Math.min(5,this.S.repStars+0.15);addLog('👩‍🎨 Mai trang trí quán — uy tín +0.15!','good');}
  this.S.lotteryUsedToday=false;
  this.S.operatingCostPaid=false;
  if(!this.S.nextDomixiDay) this.S.nextDomixiDay=rand(2,3);
  if(this.S.day>=this.S.nextDomixiDay){
    this.S.domixiSpawnsLeft=rand(3,4);
    this.S.nextDomixiDay=this.S.day+rand(2,3);
  }
  this.renderChallengeUI();
  this.renderComboUI();
  this.pickWeather();
  this.renderDrinks();
  
  // Khởi động sự kiện đối thủ cạnh tranh từ Ngày 4
  if (this.S.day >= 4 && Math.random() < 0.35) {
    setTimeout(() => {
      if(this.S.phase!=='day') return;
      document.getElementById('modal-rival').style.display = 'flex';
      playBad();
      addLog("Khuyến mãi sập sàn từ Tiệm Phở Cơ Liễu!", "bad");
      if(!this.S.newsEvent) this.S.newsEvent = {spawnMult: 0.5, name: 'Đối thủ'};
    }, rand(15000, 35000));
  }
  
  // Lên lịch đơn GrabFood từ Ngày 3
  if(this.S.day >= 3) {
    this.scheduleDelivery();
  }
},

// ══ V3 MEGA UPDATE NEW FEATURES ══
getInflation() {
  if (!this.S || !this.S.floorLevel) return 1;
  return Math.pow(1.5, this.S.floorLevel - 1);
},

pickWeather() {
  const w = pick(WEATHER_EVENTS);
  this.S.weather = w;
  const wBadge = document.getElementById('hud-weather');
  if(wBadge) {
    wBadge.style.display = 'inline-flex';
    wBadge.textContent = w.label;
    if(w.id === 'hot') wBadge.style.color = '#ff9800';
    else if(w.id === 'rain') wBadge.style.color = '#4fc3f7';
    else wBadge.style.color = 'var(--text)';
  }
  addLog(w.msg, 'info');
  if(w.id === 'rain'){
    if(this.stopRain) this.stopRain();
    this.stopRain = startRain('rain-canvas');
  } else {
    if(this.stopRain) { this.stopRain(); this.stopRain = null; }
  }
},

renderDrinks() {
  const dl = document.getElementById('drink-list');
  if(!dl) return;
  const dKeys = Object.keys(SIDE_DISHES);
  dl.innerHTML = dKeys.map(k => {
    const d = SIDE_DISHES[k];
    const qty = this.S.drinks[k] || 0;
    const btnCls = qty>0 ? 'btn-primary' : 'btn-outline';
    return `<div style="display:flex; flex-direction:column; background:rgba(255,117,143,0.05); padding:4px; border-radius:8px; border:1px solid var(--border); text-align:center; align-items:center;">
      <span style="font-size:1.6rem; animation:float 3s infinite;">${d.emoji}</span>
      <span style="font-size:0.7rem; font-weight:800; color:var(--text); margin-top:2px;">${d.name} : <span style="color:var(--accent)">${qty}</span></span>
      <button class="btn-sm" style="margin-top:4px; font-size:0.65rem; width:100%" onclick="Game.buyDrink('${k}')">Nhập x5 (${fmt(Math.floor(d.price * 2.5 * this.getInflation()))})</button>
    </div>`;
  }).join('');
},
buyDrink(k) {
  const cost = Math.floor(SIDE_DISHES[k].price * 2.5 * this.getInflation());
  if(this.S.money < cost) {toast('Không đủ vốn nhập nước!', 'bad'); return;}
  this.S.money -= cost;
  this.S.drinks[k] = (this.S.drinks[k]||0) + 5;
  toast(`✔️ Đã nhập 5 ${SIDE_DISHES[k].name}`, 'good');
  this.renderDrinks(); this.updateHUD();
},

scheduleDelivery() {
  this.S.deliveryActive = false;
  setTimeout(() => {
    if(this.S.phase!=='day') return;
    this.S.deliveryActive = true;
    const recipeKeys = Object.keys(RECIPES).filter(k=>RECIPES[k].unlocked);
    const dTimer = this.S.shipperOwned ? 50 : 35;
    this.S.deliveryOrder = {
      recipe: pick(recipeKeys),
      qty: rand(2,4),
      timer: dTimer, maxTimer: dTimer,
      id: Math.random().toString(36).substr(2,9)
    };
    document.getElementById('delivery-hud').style.display='block';
    document.getElementById('del-order-text').textContent = `${this.S.deliveryOrder.qty}x ${RECIPES[this.S.deliveryOrder.recipe].name}`;
    playCash(); toast('Ting ting! Có đơn Delivery!', 'gold');
    addLog('🛵 Đơn giao hàng mới vào app!', 'gold');
    if(!this.deliveryInterval) this.deliveryInterval = setInterval(()=>this.tickDelivery(), 1000);
  }, rand(20000, 50000));
},

tickDelivery() {
  if(!this.S.deliveryActive || !this.S.deliveryOrder) return;
  this.S.deliveryOrder.timer--;
  const pct = Math.max(0, (this.S.deliveryOrder.timer/this.S.deliveryOrder.maxTimer)*100);
  document.getElementById('del-timer-bar').style.width = pct + '%';
  if(this.S.deliveryOrder.timer <= 0) {
    this.S.deliveryActive = false;
    document.getElementById('delivery-hud').style.display='none';
    toast('Tài xế đã hủy đơn vì chờ quá lâu!', 'bad');
    addLog('❌ Đơn giao hàng bị hủy', 'bad');
    this.S.repStars = Math.max(1, this.S.repStars - 0.1);
    this.updateHUD();
    clearInterval(this.deliveryInterval); this.deliveryInterval = null;
    this.scheduleDelivery();
  }
},

serveDelivery() {
  if(!this.S.deliveryActive || !this.S.deliveryOrder) return;
  const o = this.S.deliveryOrder;
  const matchingBowls = this.S.readyBowls.map((b,i)=>({b,i})).filter(x => x.b.recipeId === o.recipe);
  if(matchingBowls.length < o.qty) {
    toast(`Thiếu bát ${RECIPES[o.recipe].name}! Cần ${o.qty}, nhưng chỉ có ${matchingBowls.length}.`, 'bad');
    playBad(); return;
  }
  const indexesToRemove = matchingBowls.slice(0, o.qty).map(x=>x.i).sort((a,b)=>b-a);
  indexesToRemove.forEach(i => this.S.readyBowls.splice(i, 1));
  
  const basePrice = RECIPES[o.recipe].base * o.qty;
  const weatherMult = (this.S.weather && this.S.weather.id==='rain') ? 1.5 : 1.2;
  const earning = Math.floor(basePrice * weatherMult * (1 + (this.S.delBonus||0)));
  
  this.S.money += earning;
  this.S.totalEarned += earning;
  this.S.dailyStats.earned += earning;
  this.S.score += 25;
  this.S.repStars = Math.min(5, this.S.repStars + 0.1);
  toast(`✅ Tài xế đã lấy đơn! Nhận +${fmt(earning)}`, 'good');
  addLog(`🛵 Giao đủ ${o.qty} tô cho shipper. Doanh thu +${fmt(earning)}`, 'good');
  playCash();
  
  this.S.deliveryActive = false;
  this.S.deliveryOrder = null;
  document.getElementById('delivery-hud').style.display='none';
  clearInterval(this.deliveryInterval); this.deliveryInterval = null;
  
  this.renderBowls(); this.updateHUD(); this.updateStats(); this.save();
  this.scheduleDelivery();
},

counterRival() {
  const cost = Math.floor(15000 * this.getInflation());
  if(this.S.money < cost) { toast(`Không đủ tiền bơm quảng cáo! Cần ${fmt(cost)}`, 'bad'); return; }
  this.S.money -= cost;
  if(this.S.newsEvent && this.S.newsEvent.name === 'Đối thủ') this.S.newsEvent = null;
  toast('Đã chạy Ads dập tắt khuyến mãi đối thủ! Lượng khách bình thường hóa.', 'good');
  addLog('📢 Chạy quảng cáo dập tắt tiệm Cơ Liễu!', 'good');
  closeModal('modal-rival');
  this.updateHUD(); this.save();
},

openDex() {
  if(!this.S) return;
  const grid = document.getElementById('dex-grid');
  let found = 0;
  grid.innerHTML = VIP_CUSTOMERS.map(v => {
    const discovered = this.S.customerDex && this.S.customerDex.includes(v.name);
    if(discovered) found++;
    return `<div style="background:rgba(255,215,0,0.05); border:2px solid ${discovered?'#ffd60a':'#cfd8dc'}; border-radius:12px; padding:10px;text-align:center; filter:${discovered?'none':'grayscale(1) opacity(0.5)'}; transition:all 0.3s">
      <div style="font-size:2.5rem">${v.emoji}</div>
      <div style="font-size:0.8rem; font-weight:800; margin-top:5px; color:var(--text);">${discovered ? v.name : '???'}</div>
      <div style="font-size:0.65rem; color:var(--dim); margin-top:2px; font-style:italic">${discovered ? v.tag||'Khách VIP' : 'Chưa Mở Khóa'}</div>
    </div>`;
  }).join('');
  document.getElementById('dex-progress').textContent = `${found}/${VIP_CUSTOMERS.length}`;
  if(found === VIP_CUSTOMERS.length && !this.S.dexRewardClaimed) {
    document.getElementById('dex-reward-btn-container').style.display='block';
  } else {
    document.getElementById('dex-reward-btn-container').style.display='none';
  }
  document.getElementById('modal-dex').style.display = 'flex';
},

claimDexReward() {
  this.S.dexRewardClaimed = true;
  this.S.skillPoints = (this.S.skillPoints||0) + 10;
  this.S.repStars = 5;
  toast('🎁 Tuyệt vời! Nhận ngay 10 Điểm Kỹ Năng & Uy Tín Đạt Đỉnh!', 'gold', 5000);
  addLog('🌟 Thưởng Danh Hiệu Siêu Đầu Bếp! Nhận 10 SP.', 'gold');
  playSkillUp();
  closeModal('modal-dex');
  this.save();
},
// ════════════════════════════════════════

// ══ DAY LOOP ══
tickDay(){
  if(this.S.phase!=='day')return;
  this.S.dayTime+=0.4;
  if(this.S.dayTime>=100){this.endDay();return;}
  // Tính giờ theo ca
  const shift=this.S.shift||'morning';
  let startH,totalH;
  if(shift==='morning'){startH=6;totalH=8;} // 06:00-14:00
  else{startH=18;totalH=6;}                 // 18:00-24:00
  const h=startH+Math.floor(this.S.dayTime/100*totalH);
  const m=Math.floor(((this.S.dayTime/100*totalH)%1)*60);
  const displayH=h%24;
  document.getElementById('time-display').textContent=`${String(displayH).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
  document.getElementById('day-progress').style.width=this.S.dayTime+'%';
  // NPC random spawn
  if(!this.S.npcActive&&this.S.day>=3&&Math.random()<.001){this.spawnNPC();}
  // Dog hunger
  if(Math.random()<.002){this.S.dogHunger=Math.min(100,this.S.dogHunger+3);this.updateDogUI();}
},

// ══ CUSTOMERS ══
tryAddCustomer(){
  if(this.S.phase!=='day')return;
  const d=DIFFICULTY[this.S.difficulty]||DIFFICULTY.normal;
  
  // Custom Domixi Spawn Logic
  let forceDomixi=false;
  if(this.S.domixiSpawnsLeft>0&&Math.random()<0.2){
    forceDomixi=true;this.S.domixiSpawnsLeft--;
  }

  // Shift Mechanics
  const isNight = this.S.shift === 'evening';
  const spawnMult = isNight ? 0.75 : 1.25; 
  if(!forceDomixi&&Math.random()<(1-d.spawnRate * spawnMult))return;

  const vipBonus = isNight ? 0.1 : 0;
  const baseVipChance=0.1+(this.S.vipChanceBonus||0)+vipBonus; // +30% nếu có Tầng 2
  const vvipChance=this.S.vvipEnabled&&this.S.day>=4?(0.05+vipBonus/2):0; // VVIP chỉ xuất hiện từ Tầng 3
  const isVVIP=this.S.day>=4&&Math.random()<vvipChance;
  const isVIP=!isVVIP&&this.S.day>=2&&Math.random()<baseVipChance;
  const isGroup=!isVVIP&&!isVIP&&this.S.day>=3&&Math.random()<(isNight?.15:.05);
  const recipe=pick(Object.keys(RECIPES).filter(k=>RECIPES[k].unlocked));
  const id=this.S.nextCustId++;
  const patience=this.getCustomerPatience();
  const c={id,emoji:pick(EMOJIS),order:recipe,timer:patience,maxTimer:patience,seated:true};
  if(isVVIP){
    // Khách VVIP: Giám đốc, Nghệ sĩ, Nhà đầu tư
    const vvips=[
      {name:'Giám Đốc Minh Khoa',emoji:'🤵',tipMult:5},
      {name:'Ca Sĩ Bông Tuyết',emoji:'🎤',tipMult:4},
      {name:'Nhà Đầu Tư Thành',emoji:'💎',tipMult:6},
      {name:'Blogger Ẩm Thực Hà Lan',emoji:'📸',tipMult:4},
    ];
    const vvip=pick(vvips);
    c.name=vvip.name;c.isVVIP=true;c.tipMult=vvip.tipMult;c.emoji=vvip.emoji;
  } else if(forceDomixi){
    c.name='Độmixi Nà ná á';c.isVIP=true;c.tipMult=1.5;c.emoji='📱';
  } else if(isVIP){
    const v=pick(VIP_CUSTOMERS);c.name=v.name;c.isVIP=true;c.tipMult=v.tipMult;c.emoji=v.emoji||'👔';
  }
  else if(isGroup){c.name='Gia Đình '+pick(NAMES);c.isGroup=true;c.groupSize=rand(2,4);}
  else{c.name=pick(NAMES);}
  
  if(c.name && c.name.includes('Độmixi')){
    c.timer=240;c.maxTimer=240;
    try{
      let mixiFrame = document.getElementById('mixi-audio');
      if(!mixiFrame) {
        mixiFrame = document.createElement('iframe');
        mixiFrame.id = 'mixi-audio';
        mixiFrame.style.display = 'none';
        mixiFrame.setAttribute('allow', 'autoplay');
        mixiFrame.src = 'https://www.youtube.com/embed/PD61lIYrG-M?autoplay=1';
        document.body.appendChild(mixiFrame);
      } else {
        mixiFrame.src = 'https://www.youtube.com/embed/PD61lIYrG-M?autoplay=1';
      }
    }catch(e){}
  }

  // Tùy loại khách vào đúng khu: VVIP (T3,4,5), VIP (T2), Group/Thường (T1)
  let allowedFloors = [1];
  if(isVVIP) allowedFloors = [3, 4, 5].filter(f => f <= (this.S.floorLevel || 1));
  else if(isVIP || forceDomixi) allowedFloors = [2].filter(f => f <= (this.S.floorLevel || 1));
  else allowedFloors = [1];
  
  if(allowedFloors.length === 0) return; // Khu chưa mở
  
  // Mỗi tầng có đúng 6 bàn
  let validSeats = [];
  allowedFloors.forEach(f => {
    for(let i = (f-1)*6; i < f*6; i++) validSeats.push(i);
  });
  
  const occupiedSeats = this.S.customers.map(cust => cust.seat);
  const emptySeats = validSeats.filter(s => !occupiedSeats.includes(s));
  
  if(emptySeats.length === 0) return; // Khu này đã kín bàn
  
  c.seat = pick(emptySeats); // Chọn ngẫu nhiên bàn trống

  this.S.customers.push(c);
  const typeTag=isVVIP?' 💎 VVIP':isVIP?' 👑 VIP':isGroup?` (nhóm ${c.groupSize} người)`:'';
  addLog(`${c.emoji} ${c.name} vào ngồi, gọi ${RECIPES[recipe].name}${typeTag}`,isVVIP?'gold':isVIP?'gold':'');
  this.renderTables();
  if(isVVIP)toast(`💎 VVIP ${c.name} đến! Phục vụ tốt nhé!`,'gold',4000);
  else if(isVIP)toast(`👑 Khách VIP ${c.name} đã đến!`,'gold');
},

tickCustomers(){
  if(this.S.phase!=='day')return;
  let changed=false;
  this.S.customers=this.S.customers.filter(c=>{
    c.timer-=.35;
    if(c.timer<=0){
      if(c.name && c.name.includes('Độmixi')) { 
        const otherDomixi = this.S.customers.filter(cust => cust.name && cust.name.includes('Độmixi') && cust.id !== c.id);
        if(otherDomixi.length === 0) { const m = document.getElementById('mixi-audio'); if(m) m.remove(); }
      }
      this.S.dailyStats.lost++;
      addLog(`😤 ${c.name} bỏ về vì chờ quá lâu!`,'bad');
      playBad();
      this.S.score=Math.max(0,this.S.score-5);
      this.S.repStars=Math.max(1,this.S.repStars-.05);
      changed=true;return false;
    }return true;
  });
  if(changed)this.renderTables();
  else this.renderTimers();
  this.updateHUD();
},

// ══ COOKING ══
cookBowl(recipeId){
  if(this.S.phase!=='day'){toast('Không thể nấu vào ban đêm!','bad');return;}
  // Tự động tìm nồi trống đầu tiên
  const pots=this.S.pots||1;
  let potIdx=-1;
  for(let i=0;i<pots;i++){if(!this.S.cooking[i]){potIdx=i;break;}}
  if(potIdx<0){toast(`🫕 Tất cả ${pots} nồi đang bận! Chờ xíu...`,'bad');return;}
  const r=RECIPES[recipeId];if(!r||!r.unlocked)return;
  const ing=this.S.ingredients;
  for(const[k,v]of Object.entries(r.needs)){
    if(ing[k]<v){toast(`Thiếu ${INGREDIENTS[k].name}! Cần ${v}, còn ${ing[k]}.`,'bad');playBad();return;}
  }
  for(const[k,v]of Object.entries(r.needs)){
    // Skill: economy — chance to save ingredients
    const saveChance=(this.S.skills?.economy||0)*0.1;
    if(Math.random()<saveChance){addLog(`💡 Tiết kiệm! Không tốn nguyên liệu nấu ${r.name}!`,'good');}
    else {ing[k]-=v;}
  }
  this.S.cooking[potIdx]=recipeId;
  this.updateIngredients();playCook();
  addLog(`🔥 Đang nấu ${r.name}...`,'');
  const lv=this.S.potLevel||1;
  // Skill: knife — reduce cook time
  const knifeBonus=(this.S.skills?.knife||0)*0.1;
  const speedMult=(lv===3?0.5:lv===2?0.75:1)*(1-knifeBonus);
  const actualTime=Math.floor(r.cookTime*speedMult);
  this.animatePot(potIdx,r,actualTime,()=>{
    this.S.cooking[potIdx]=false;
    const q=this.S.ingQuality;
    // Skill: fire — price boost
    const fireBonus=1+(this.S.skills?.fire||0)*0.1;
    const price=Math.floor(r.base*(q==='premium'?r.premMult:1)*(DIFFICULTY[this.S.difficulty]||DIFFICULTY.normal).moneyMult*fireBonus*(this.S.newsEvent?.priceMult||1));
    this.S.readyBowls.push({recipeId,name:r.name,emoji:r.emoji,price,premium:q==='premium'});
    this.S.totalBowls++;this.S.dailyStats.bowls=(this.S.dailyStats.bowls||0)+1;
    addLog(`✅ ${r.emoji} ${r.name} sẵn sàng${q==='premium'?' ✨':''}!`,'good');
    this.renderAll();this.checkAchievements();
    this.updateChallengeProgress();
    this.tryAutoServe();
  });
},

animatePot(idx,recipe,duration,onDone){
  const wrap=document.getElementById(`pot-prog-${idx}`);
  const bar=document.getElementById(`pot-bar-${idx}`);
  const stat=document.getElementById(`pot-stat-${idx}`);
  if(wrap)wrap.style.display='block';
  let elapsed=0;
  const iv=setInterval(()=>{
    elapsed+=200;const pct=Math.min(100,(elapsed/duration)*100);
    if(bar)bar.style.width=pct+'%';
    if(stat)stat.textContent=`${recipe.name}... ${Math.round(pct)}%`;
    if(elapsed>=duration){
      clearInterval(iv);if(wrap)wrap.style.display='none';if(stat)stat.textContent='';
      this.S.cooking[idx]=false;onDone();
    }
  },200);
},

setIngQuality(q){
  this.S.ingQuality=q;
  document.getElementById('q-normal').classList.toggle('active',q==='normal');
  document.getElementById('q-premium').classList.toggle('active',q==='premium');
  toast(q==='premium'?'✨ Dùng nguyên liệu cao cấp — giá bán tăng!':'🥩 Dùng nguyên liệu thường','info');
},

buyIngredient(type,potIdx){
  const bulk=this.S.bulkBuy||3;
  const q=this.S.ingQuality;
  const cost=Math.floor(INGREDIENTS[type].cost[q]*bulk*this.getInflation());
  if(this.S.money<cost){toast(`Không đủ tiền! Cần ${fmt(cost)}`,'bad');return;}
  this.S.money-=cost;this.S.ingredients[type]+=bulk;
  addLog(`🛒 Mua thêm ${INGREDIENTS[type].name} x${bulk} (–${fmt(cost)})`,'');
  this.updateIngredients();this.updateHUD();this.save();
},

// ══ SERVING ══
serveCustomer(custId,bowlIdx){
  const bowl=this.S.readyBowls[bowlIdx];
  const cust=this.S.customers.find(c=>c.id===custId);
  if(!bowl||!cust)return;
  const correctOrder=bowl.recipeId===cust.order;
  let price=bowl.price;
  // Skàll: herbs — double tip chance
  const doubleTipChance=(this.S.skills?.herbs||0)*0.1;
  const doubleTip=Math.random()<doubleTipChance;
  // VIP Server Châu — x3 tip cho khách VIP
  const vipTipMult=this.S.vipServerOwned&&(cust.isVIP||cust.isVVIP)?3:1;
  if(cust.isVVIP){
    // VVIP: Tiền cực cao
    price=Math.floor(price*(cust.tipMult||4)*(this.S.newsEvent?.tipMult||1)*vipTipMult*(doubleTip?2:1));
  } else if(cust.isVIP){
    const tipM=(this.S.newsEvent?.tipMult||1);
    const vipMult=this.S.vipRevenueX2?2:1; // Tầng 2: x2 doanh thu VIP
    price=Math.floor(price*(cust.tipMult||2)*tipM*vipMult*vipTipMult*(doubleTip?2:1));
  }
  else if(cust.isGroup)price=Math.floor(price*(cust.groupSize||2)*(doubleTip?1.5:1));
  else if(doubleTip){price=Math.floor(price*2);addLog('🌿 Double tip! Khách hào phóng!','gold');}
  if(!correctOrder)price=Math.floor(price*.7);
  // Thu Ngân Linh — +cashierBonus% doanh thu
  if(this.S.cashierBonus)price=Math.floor(price*(1+(this.S.cashierBonus||0)));
  // Tầng 3 — +revenueBonus% toàn bộ
  if(this.S.revenueBonus)price=Math.floor(price*(1+(this.S.revenueBonus||0)));
  
  // Ca tối — Khách thưởng thêm 30% do bán khuya
  if(this.S.shift === 'evening' && correctOrder){
    price=Math.floor(price*1.3);
  }

  if(!correctOrder)price=Math.max(1,price); // reset sau áp dụng bonus
  this.S.money+=price;this.S.totalEarned+=price;
  this.S.dailyStats.earned+=price;this.S.dailyStats.served++;
  this.S.totalServed++;
  if(cust.isVIP || cust.isVVIP){
    this.S.dailyStats.vip++;this.S.totalVIPServed++;
    if(!this.S.customerDex) this.S.customerDex = [];
    if(!this.S.customerDex.includes(cust.name)) {
      this.S.customerDex.push(cust.name);
      toast(`📕 Đã thêm ${cust.name} vào Sổ Khách!`, 'gold');
    }
  }
  // ── PASSIVE DRINK SELLING ──
  if (correctOrder && Math.random() < 0.2 * ((this.S.weather && this.S.weather.id==='hot') ? 2.5 : 1)) {
    const avail = Object.keys(SIDE_DISHES).filter(k => this.S.drinks && this.S.drinks[k] > 0);
    if(avail.length > 0) {
      const dKey = pick(avail);
      this.S.drinks[dKey]--;
      price += SIDE_DISHES[dKey].price;
      addLog(`🥤 Bán kèm ${SIDE_DISHES[dKey].name} cho ${cust.name}! (+${fmt(SIDE_DISHES[dKey].price)})`, 'good');
      this.renderDrinks();
    }
  }
  // COMBO system
  if(correctOrder){
    this.S.combo=(this.S.combo||0)+1;
    if(this.S.combo>this.S.maxStreak)this.S.maxStreak=this.S.combo;
    if(this.S.combo>=3){
      const bonus=Math.floor(price*0.1*Math.min(this.S.combo,10));
      this.S.money+=bonus;toast(`🔗 COMBO x${this.S.combo}! +${fmt(bonus)} thưởng!`,'gold');
      playCombo();
    }
  } else {this.S.combo=0;}
  this.renderComboUI();
  this.S.score+=correctOrder?15:5;
  this.S.repStars=Math.min(5,this.S.repStars+(correctOrder?0.05:0.01));
  // Online review
  if(correctOrder){this.S.totalReviews++;const r=Math.min(5,3+Math.random()*2);this.S.reviewScore=((this.S.reviewScore*((this.S.totalReviews-1)||1))+r)/Math.max(1,this.S.totalReviews);}
  const msg=correctOrder?`✅ ${cust.name} hài lòng! +${fmt(price)}`:`😐 ${cust.name} nhận sai món, trả ${fmt(price)}`;
  addLog(msg,correctOrder?'good':'bad');
  if(correctOrder)playCash();
  toast(correctOrder?`🍜 ${cust.name}: +${fmt(price)}`:`⚠️ Sai món — ${fmt(price)}`,correctOrder?'good':'bad');
  if(cust.name && cust.name.includes('Độmixi')) { 
    const otherDomixi = this.S.customers.filter(c => c.name && c.name.includes('Độmixi') && c.id !== cust.id);
    if(otherDomixi.length === 0) { const m = document.getElementById('mixi-audio'); if(m) m.remove(); }
  }
  this.S.customers=this.S.customers.filter(c=>c.id!==custId);
  this.S.readyBowls.splice(bowlIdx,1);
  this.renderTables();this.renderBowls();this.updateHUD();this.updateStats();this.save();
  this.checkAchievements();this.updateChallengeProgress();this.checkTitles();
},

// ══ DOG ══
feedDog(){
  if(!this.S.dogAlive){toast('Cu Vàng không còn ở đây nữa...','bad');return;}
  const cost=Math.floor(5000*this.getInflation());
  if(this.S.money<cost){toast('Không đủ tiền mua xương!','bad');return;}
  this.S.money-=cost;this.S.dogHunger=Math.max(0,this.S.dogHunger-40);
  addLog('🦴 Cu Vàng vẫy đuôi mừng!','good');toast('🐕 Cu Vàng đã ăn no!','good');
  this.updateDogUI();this.updateHUD();this.save();
},

// ══ NPC ══
spawnNPC(){
  const npcs=[
    {icon:'👴',text:'Ông lão bí ẩn đứng trước cửa, nhìn vào không nói gì...',reward:20000,clue:'Ông lão tên Sáu, từng là chủ quán này.'},
    {icon:'🧕',text:'Bà hàng xóm mang đến một gói gia vị cũ...',reward:15000,clue:'Gói gia vị có nhãn viết tay: "Dùng vào đêm thứ 3".'},
    {icon:'🕵️',text:'Thám tử tư hỏi về lịch sử quán phở...',reward:10000,clue:'Quán phở từng có vụ mất tích bí ẩn năm 1994.'}
  ];
  this.S.currentNPC=pick(npcs);this.S.npcActive=true;
  const b=document.getElementById('npc-banner');
  document.getElementById('npc-icon').textContent=this.S.currentNPC.icon;
  document.getElementById('npc-text').textContent=this.S.currentNPC.text;
  b.style.display='flex';
  addLog(`${this.S.currentNPC.icon} ${this.S.currentNPC.text}`,'spooky');
  toast(this.S.currentNPC.text,'spooky',5000);
},
interactNPC(){
  if(!this.S.currentNPC)return;
  const n=this.S.currentNPC;
  this.S.money+=n.reward;this.S.storyPoints+=2;
  this.S.journalEntries.push({icon:n.icon,title:'Gặp Người Lạ',clue:n.clue,day:this.S.day});
  toast(`${n.icon} +${fmt(n.reward)} và 1 manh mối mới!`,'gold');
  addLog(`📓 Manh mối: "${n.clue}"`,'spooky');
  document.getElementById('npc-banner').style.display='none';
  this.S.npcActive=false;this.S.currentNPC=null;
  this.updateHUD();this.checkAchievements();this.save();
},

// ══ PICK NIGHT EVENT ══
_pickNightEvent(){
  const day=this.S.day;
  // Extended story: dùng NIGHT_EVENTS_P2 cho ngày 8-14
  if(this.S.extendedStory){
    const idx=(day-8)%NIGHT_EVENTS_P2.length;
    return NIGHT_EVENTS_P2[idx];
  }
  // Endless mode: xen kẽ giữa NIGHT_EVENTS và NIGHT_EVENTS_P2
  if(this.S.endlessMode){
    const all=[...NIGHT_EVENTS,...NIGHT_EVENTS_P2];
    return all[(day-1)%all.length];
  }
  // Story mode bình thường: NIGHT_EVENTS
  return NIGHT_EVENTS[(day-1)%NIGHT_EVENTS.length];
},

// ══ END DAY ══
endDay(){
  if(this.S.phase!=='day')return;
  this.S.phase='night';this.clearAll();
  if(this.deliveryInterval){clearInterval(this.deliveryInterval);this.deliveryInterval=null;}
  if(document.getElementById('delivery-hud'))document.getElementById('delivery-hud').style.display='none';
  this.S.dogHunger=Math.min(100,this.S.dogHunger+rand(5,15));
  if(Math.random()<.15+this.S.day*.04)this.S.dogSafety=Math.max(0,this.S.dogSafety-rand(15,35));
  this.updateDogUI();
  const ev=this._pickNightEvent();
  this.S.currentNight=ev;
  this.renderNight(ev);showScreen('screen-night');
  if(this.stopRain)this.stopRain();
  this.stopRain=startRain('night-rain');
  playNight();this.save();
},

renderNight(ev){
  document.getElementById('night-title').textContent=ev.title;
  document.getElementById('night-subtitle').textContent=ev.sub;
  document.getElementById('night-visual').textContent=ev.visual;
  document.getElementById('night-story').textContent=ev.story;
  document.getElementById('night-clue').style.display='none';
  const ch=document.getElementById('night-choices');ch.innerHTML='';
  ev.choices.forEach((c,i)=>{
    const b=document.createElement('button');b.className='night-choice-btn';b.textContent=c.text;
    b.onclick=()=>this.makeChoice(i);ch.appendChild(b);
  });
},
makeChoice(idx){
  const ev=this.S.currentNight;const c=ev.choices[idx];
  document.getElementById('night-choices').innerHTML='';
  document.getElementById('night-story').textContent=c.result;
  if(c.reward){this.S.money+=c.reward;toast(`+${fmt(c.reward)}! ${c.result}`,'good');}
  if(c.penalty){this.S.money=Math.max(0,this.S.money-c.penalty);toast(`−${fmt(c.penalty)}`,'bad');}
  if(c.saveDog){this.S.dogSafety=100;this.S.dogAlive=true;}
  if(c.dogStolen){this.S.dogAlive=false;toast('💔 Cu Vàng đã bị bắt!','bad');}
  if(c.story_pts){
    this.S.storyPoints+=c.story_pts;
    if(ev.clue){
      this.S.journalEntries.push({icon:'🔍',title:ev.title,clue:ev.clue,day:this.S.day});
      const cl=document.getElementById('night-clue');
      document.getElementById('clue-text').textContent=ev.clue;
      cl.style.display='block';toast(`📓 Manh mối mới: ${ev.clue}`,'spooky',5000);
    }
  }
  if(c.ending)this.S.ending=c.ending;
  this.S.nightChoices[ev.id]=idx;
  if(this.stopRain){this.stopRain();this.stopRain=null;}
  this.checkAchievements();
  setTimeout(()=>this.showSummary(),2800);
},

showSummary(){
  const s=this.S;const bonus=s.dailyStats.served*5;s.score+=bonus;
  const repStar=this.repToStars(s.repStars);
  document.getElementById('summary-day').textContent=s.day;
  document.getElementById('sum-served').textContent=s.dailyStats.served;
  document.getElementById('sum-money').textContent=fmt(s.dailyStats.earned);
  document.getElementById('sum-rep').textContent=repStar;
  document.getElementById('sum-score').textContent=s.score;
  const newAch=ACHIEVEMENTS.filter(a=>!s.achievements.includes(a.id)&&a.cond(s));
  newAch.forEach(a=>{s.achievements.push(a.id);});
  document.getElementById('sum-badges').innerHTML=newAch.map(a=>`<span class="badge-chip">${a.icon} ${a.name}</span>`).join('');
  let msg='';
  if(s.dailyStats.served>=6)msg='🌟 Xuất sắc! Quán đông khách!';
  else if(s.dailyStats.served>=3)msg='👍 Ổn! Tiếp tục cố gắng!';
  else if(s.dailyStats.served>=1)msg='😐 Hôm nay khá ế...';
  else msg='😞 Không phục vụ được khách nào!';
  if(!s.dogAlive)msg+='\n💔 Cu Vàng đã bị bắt mất...';
  document.getElementById('sum-message').textContent=msg;
  showScreen('screen-summary');this.save();
},

nextDay(){
  if(this.S.loanAmount>0){
    this.S.loanDays=(this.S.loanDays||0)+1;
    if(this.S.loanDays>=10){
      const penalty=Math.floor((this.S.loanOrigin||this.S.loanAmount)*0.5);
      this.S.money-=penalty;
      this.S.loanDays=0;
      toast(`⚠️ Quá hạn 10 ngày! Giang hồ siết nợ ${fmt(penalty)}!`,`bad`,6000);
      playBad();
      if(this.S.money<0){this.gameOver('Phá sản! Giang hồ đã siết nợ và đánh sập quán của bạn...');return;}
    }
  }
  if(this.S.money<=0){this.gameOver('Hết tiền! Quán đành đóng cửa...');return;}
  // Endless mode: tiếp tục vô tận, khó dần
  if(this.S.endlessMode){
    this.S.day++;
    this.S.ingredients.pho+=3;this.S.ingredients.broth+=5;this.S.ingredients.herb+=3;
    this.S.ingredients.crab+=this.S.floorLevel>=2?2:0;this.S.ingredients.rice+=this.S.floorLevel>=3?2:0;
    if(this.S.repBonus)this.S.repStars=Math.min(5,this.S.repStars+this.S.repBonus);
    this.S.skillPoints=(this.S.skillPoints||0)+1; // thưởng SP mỗi ngày
    this.startDay();
    return;
  }
  // Extended story mode: thêm 7 ngày cốt truyện dài
  if(this.S.extendedStory){
    if(this.S.day>=14){this.showFinalWin();return;}
    this.S.day++;
    this.S.ingredients.pho+=3;this.S.ingredients.broth+=5;this.S.ingredients.herb+=3;
    this.S.ingredients.crab+=this.S.floorLevel>=2?2:0;this.S.ingredients.rice+=this.S.floorLevel>=3?2:0;
    if(this.S.repBonus)this.S.repStars=Math.min(5,this.S.repStars+this.S.repBonus);
    this.startDay();
    return;
  }
  // Story mode bình thường: sau ngày 7 → hiện màn chọn chế độ
  if(this.S.day>=7){this.showWin();return;}
  this.S.day++;
  this.S.ingredients.pho+=3;this.S.ingredients.broth+=5;this.S.ingredients.herb+=3;
  this.S.ingredients.crab+=this.S.floorLevel>=2?2:0;this.S.ingredients.rice+=this.S.floorLevel>=3?2:0;
  // Staff rep bonus
  if(this.S.repBonus)this.S.repStars=Math.min(5,this.S.repStars+this.S.repBonus);
  this.startDay();
},

// ══ GAME OVER / WIN ══
gameOver(reason){
  this.clearAll();
  document.getElementById('go-reason').textContent=reason;
  document.getElementById('go-days').textContent=this.S.day;
  document.getElementById('go-score').textContent=this.S.score;
  document.getElementById('go-served').textContent=this.S.totalServed;
  document.getElementById('go-achievements').innerHTML=this.S.achievements.map(id=>{const a=ACHIEVEMENTS.find(x=>x.id===id);return a?`<span class="badge-chip">${a.icon} ${a.name}</span>`:''}).join('');
  this.saveLeaderboard();localStorage.removeItem('pav_save');showScreen('screen-gameover');
},

showWin(){
  this.clearAll();
  const s=this.S;
  const ending=s.ending||(s.storyPoints>=15?'good':s.storyPoints>=8?'mystery':'bad');
  const e=ENDINGS[ending];
  // Hiển thị màn chọn chế độ hậu phá đảo
  document.getElementById('postgame-name').textContent=s.playerName;
  document.getElementById('postgame-ending-label').textContent=e.label;
  document.getElementById('postgame-ending-label').style.background=`${e.color}22`;
  document.getElementById('postgame-ending-label').style.borderColor=e.color;
  document.getElementById('postgame-ending-story').textContent=e.story;
  document.getElementById('postgame-score').textContent=s.score;
  document.getElementById('postgame-money').textContent=fmt(s.money);
  document.getElementById('postgame-served').textContent=s.totalServed;
  document.getElementById('postgame-pct').textContent=Math.round(s.storyPoints/18*100)+'%';
  document.getElementById('postgame-achievements').innerHTML=s.achievements.map(id=>{const a=ACHIEVEMENTS.find(x=>x.id===id);return a?`<span class="badge-chip">${a.icon} ${a.name}</span>`:''}).join('');
  this.saveLeaderboard();
  // Save state để người chơi có thể tiếp tục
  this.save();
  showScreen('screen-postgame');
  startFireworksOn('postgame-fireworks');
},

// ══ POST-GAME MODES ══
startEndlessMode(){
  // Giữ toàn bộ progress, tiếp tục ngày 8, 9, 10...
  this.S.endlessMode=true;
  this.S.extendedStory=false;
  this.S.day=8;
  this.S.skillPoints=(this.S.skillPoints||0)+3; // Bonus SP cho endless
  this.S.ingredients.pho+=10;this.S.ingredients.broth+=15;this.S.ingredients.herb+=10;this.S.ingredients.meat+=8;
  this.S.ingredients.crab+=5;this.S.ingredients.rice+=5;
  toast('🔥 Chế Độ Vô Tận đã bắt đầu! Ngày cứ tăng mãi — càng lâu càng khó!','gold',5000);
  addLog('♾️ Endless Mode — Tồn tại càng lâu càng nhiều điểm!','gold');
  this.startDay();
},

startExtendedStory(){
  // Cốt truyện mở rộng: 7 ngày mới với night events khác
  this.S.endlessMode=false;
  this.S.extendedStory=true;
  this.S.day=8;
  this.S.skillPoints=(this.S.skillPoints||0)+5;
  this.S.ingredients.pho+=10;this.S.ingredients.broth+=15;this.S.ingredients.herb+=10;
  this.S.ingredients.crab+=5;this.S.ingredients.rice+=5;
  // Bonus tiền khởi đầu phần 2
  this.S.money+=100000;
  toast('📖 Cốt Truyện Mở Rộng — 7 ngày bí ẩn mới đang chờ! +100.000đ khởi đầu!','gold',5000);
  addLog('📖 PHẦN 2 BẮT ĐẦU — Bí mật sâu hơn đang hé lộ...','spooky');
  this.startDay();
},

showFinalWin(){
  // Màn kết thúc cuối cùng sau extended story 14 ngày
  this.clearAll();
  const s=this.S;
  const e=ENDINGS.good; // Extended story luôn kết thúc tốt
  document.getElementById('win-name').textContent=s.playerName;
  document.getElementById('win-ending-label').textContent='🌟 GRAND FINALE — Hoàn Thành Toàn Bộ Hành Trình!';
  document.getElementById('win-ending-label').style.background='#ffd60a22';
  document.getElementById('win-ending-label').style.border='1px solid #ffd60a';
  document.getElementById('win-ending-story').textContent='Anh Vũ đã vượt qua 14 ngày cam go, giải mã toàn bộ bí ẩn của quán phở. Tên tuổi Phở Anh Vũ Đan Phượng vang danh khắp nơi. Đây là kết thúc xứng đáng cho một hành trình huyền thoại!';
  document.getElementById('win-score').textContent=s.score;
  document.getElementById('win-money').textContent=fmt(s.money);
  document.getElementById('win-served').textContent=s.totalServed;
  document.getElementById('win-pct').textContent='100%';
  document.getElementById('win-achievements').innerHTML=s.achievements.map(id=>{const a=ACHIEVEMENTS.find(x=>x.id===id);return a?`<span class="badge-chip">${a.icon} ${a.name}</span>`:''}).join('');
  this.saveLeaderboard();localStorage.removeItem('pav_save');
  showScreen('screen-win');startFireworks();
},

// ══ SHOP ══
openShop(){
  if(!this.S){toast('Hãy bắt đầu game trước!','bad');return;}
  document.getElementById('shop-money').textContent='💰 '+fmt(this.S.money);
  this.showShopTab('upgrade');
  document.getElementById('modal-shop').style.display='flex';
},
showShopTab(tab){
  document.querySelectorAll('.shop-tab').forEach((b,i)=>{b.classList.toggle('active',['upgrade','recipe','staff'][i]===tab);});
  const items=tab==='upgrade'?SHOP_UPGRADES:tab==='recipe'?SHOP_RECIPES:SHOP_STAFF;
  const s=this.S;
  document.getElementById('shop-content').innerHTML=items.map(item=>{
    const owned=s.owned.includes(item.id);
    let disabled=owned;
    let disabledReason='';
    if(!owned){
      if(item.id==='pot-lv3'&&!s.owned.includes('pot-lv2')){disabled=true;disabledReason='Cần Nồi Lv.2';}
      if(item.id==='floor3'&&!s.owned.includes('floor2')){disabled=true;disabledReason='Cần xây Tầng 2 trước';}
      if(item.id==='staff11'&&!s.owned.includes('floor2')){disabled=true;disabledReason='Cần Tầng 2 — Phòng VIP';}
      if(item.id==='table-extra-f3'&&!s.owned.includes('floor3')){disabled=true;disabledReason='Cần xây Tầng 3 trước';}
    }
    // Hiển thị badge tầng nếu là nâng cấp tầng
    const floorBadge=item.id==='floor2'?'<span class="floor-badge floor2-badge">🏗️ Tầng 2</span>':item.id==='floor3'?'<span class="floor-badge floor3-badge">👑 Tầng 3</span>':item.id==='table-extra-f3'?'<span class="floor-badge floor3-badge">👑 Tầng 3</span>':'';
    return`<div class="shop-item${item.id.startsWith('floor')||item.id==='table-extra-f3'?(' floor-shop-item'+item.id.replace('floor','').replace('table-extra-f3','3')):''}">
      <div class="shop-item-icon">${item.icon}</div>
      <div class="shop-item-info"><h4>${item.name}${floorBadge}</h4><p>${item.desc}</p>${disabledReason?`<p style="color:#f44336;font-size:.72rem">🔒 ${disabledReason}</p>`:''}</div>
      <div class="shop-item-price">
        <span class="price-tag">${fmt(Math.floor(item.price*this.getInflation()))}</span>
        <button class="shop-btn${owned?' owned':''}" ${disabled?'disabled':''} onclick="Game.buyShopItem('${item.id}')">
          ${owned?'✓ Đã mua':disabledReason?'🔒 Khóa':'Mua'}
        </button>
      </div>
    </div>`;
  }).join('');
},
buyShopItem(id){
  const all=[...SHOP_UPGRADES,...SHOP_RECIPES,...SHOP_STAFF];
  const item=all.find(i=>i.id===id);if(!item)return;
  if(this.S.owned.includes(id)){toast('Đã mua rồi!','bad');return;}
  // Kiểm tra điều kiện
  if(item.id==='floor3'&&!this.S.owned.includes('floor2')){toast('Cần xây Tầng 2 trước!','bad');return;}
  if(item.id==='staff11'&&!this.S.owned.includes('floor2')){toast('Đầu tiên cần xây Tầng 2!','bad');return;}
  if(item.id==='table-extra-f3'&&!this.S.owned.includes('floor3')){toast('Cần xây Tầng 3 trước!','bad');return;}
  if(item.id==='pot-lv3'&&!this.S.owned.includes('pot-lv2')){toast('Cần Nấu nồi Lv.2 trước!','bad');return;}
  const cost=Math.floor(item.price*this.getInflation());
  if(this.S.money<cost){toast(`Không đủ tiền! Cần ${fmt(cost)}`,'bad');return;}
  this.S.money-=cost;
  const msg=item.apply(this.S);
  this.S.owned.push(id);
  toast(`🏪 ${msg}`,'gold',4000);addLog(`🏪 ${msg}`,'gold');
  // Kừi động timer cho nhân viên mới ngay sau khi thuê
  if(id==='staff6'&&!this.headChefTimer)this.headChefTimer=setInterval(()=>this.headChefCook(),18000);
  if(id==='staff10'&&!this.marketerTimer)this.marketerTimer=setInterval(()=>this.marketerBoost(),90000);
  if(id==='staff5')this.S.bulkBuy=Math.min((this.S.bulkBuy||3)*2,20);
  this.openShop();this.renderAll();this.updateHUD();this.renderFloorUI();this.save();
},

// ══ JOURNAL ══
openJournal(){
  if(!this.S){toast('Hãy bắt đầu game trước!','bad');return;}
  const pct=Math.min(100,Math.round(this.S.storyPoints/18*100));
  document.getElementById('journal-pct').textContent=pct+'%';
  document.getElementById('journal-prog').style.width=pct+'%';
  const entr=document.getElementById('journal-entries');
  if(this.S.journalEntries.length===0){
    entr.innerHTML='<p class="journal-empty">📭 Chưa có manh mối nào. Hãy khám phá bí ẩn ban đêm!</p>';
  }else{
    entr.innerHTML=this.S.journalEntries.map((e,i)=>`
      <div class="journal-entry">
        <div class="journal-entry-num">${e.icon}</div>
        <div class="journal-entry-body"><h4>Ngày ${e.day}: ${e.title}</h4><p>${e.clue}</p></div>
      </div>`).join('');
  }
  document.getElementById('modal-journal').style.display='flex';
},

// ══ ACHIEVEMENTS ══
openAchievements(){
  if(!this.S){toast('Hãy bắt đầu game trước!','bad');return;}
  const s=this.S;
  document.getElementById('achievements-grid').innerHTML=ACHIEVEMENTS.map(a=>{
    const done=s.achievements.includes(a.id);
    return`<div class="ach-item${done?' unlocked':''}">
      <div class="ach-icon">${a.icon}</div>
      <div class="ach-info"><h4>${a.name}</h4><p>${done?a.desc:'<span class="ach-locked-txt">🔒 Chưa mở khóa</span>'}</p></div>
    </div>`;
  }).join('');
  document.getElementById('modal-achievements').style.display='flex';
},
checkAchievements(){
  const s=this.S;
  ACHIEVEMENTS.forEach(a=>{
    if(!s.achievements.includes(a.id)&&a.cond(s)){
      s.achievements.push(a.id);
      toast(`🏅 Thành tích mới: ${a.icon} ${a.name}!`,'gold',5000);
      addLog(`🏅 ${a.icon} ${a.name} mở khoá!`,'gold');
    }
  });
},

// ══ LEADERBOARD ══
saveLeaderboard(){
  const lb=JSON.parse(localStorage.getItem('pav_lb')||'[]');
  lb.push({name:this.S.playerName,score:this.S.score,day:this.S.day,diff:this.S.difficulty});
  lb.sort((a,b)=>b.score-a.score);lb.splice(5);
  localStorage.setItem('pav_lb',JSON.stringify(lb));
},

// ══ SHIFT THEME ══
applyShiftTheme(){
  const shift=this.S.shift||'morning';
  const scr=document.getElementById('screen-game');
  const overlay=document.getElementById('shift-overlay');
  // Reset classes
  scr.classList.remove('shift-morning','shift-evening');
  document.body.classList.remove('shift-morning','shift-evening');
  overlay.classList.remove('morning','evening');
  
  scr.classList.add('shift-'+shift);
  document.body.classList.add('shift-'+shift);
  overlay.classList.add(shift);
  // HUD indicator
  const ind=document.getElementById('shift-indicator');
  if(ind){
    ind.className='hud-badge'+(shift==='morning'?' morning-ind':' evening-ind');
    ind.id='shift-indicator';
    ind.textContent=shift==='morning'?'☀️ Cả sáng':'🌙 Ca tối';
  }
  // Cập nhật màu progress bar thời gian
  const dayBar=document.getElementById('day-progress');
  if(dayBar){
    dayBar.style.background=shift==='morning'
      ?'linear-gradient(90deg,#ffd60a,#ff8c00,#e85d04)'
      :'linear-gradient(90deg,#4a6aff,#9ab0ff,#c8d8ff)';
  }
},

// ══ RENDER ══
renderAll(){
  if(!this.S)return; // Guard: chỉ render khi có state
  this.updateHUD();this.updateIngredients();this.renderRecipes();
  this.renderPots();this.renderTables();this.renderBowls();
  this.updateDogUI();this.updateStats();this.renderStaff();
  this.renderDrinks();
},

updateHUD(){
  if(!this.S)return;
  const s=this.S,d=DIFFICULTY[s.difficulty]||DIFFICULTY.normal;
  // Hiển thị ngày phù hợp với mode
  let dayLabel;
  if(s.endlessMode)dayLabel=`♾️ Ngày ${s.day} ∞`;
  else if(s.extendedStory)dayLabel=`📖 Ngày ${s.day}/14`;
  else dayLabel=`📅 Ngày ${s.day}/7`;
  document.getElementById('hud-day').textContent=dayLabel;
  document.getElementById('hud-phase').textContent=s.phase==='day'?'🌅 Ban Ngày':'🌙 Ban Đêm';
  document.getElementById('hud-diff').textContent=d.label;
  document.getElementById('hud-money').textContent='💰 '+fmt(s.money);
  document.getElementById('hud-score').textContent=`🎯 ${s.score} điểm`;
  document.getElementById('hud-dog').textContent=s.dogAlive?'🐕 An toàn':'💔 Mất rồi!';
  document.getElementById('hud-rep').textContent=this.repToStars(s.repStars)+' Uy Tín';
  document.getElementById('rep-stars').textContent=this.repToStars(s.repStars);
  // Shift indicator
  const ind=document.getElementById('shift-indicator');
  if(ind){
    const shift=s.shift||'morning';
    ind.className='hud-badge'+(shift==='morning'?' morning-ind':' evening-ind');
    ind.id='shift-indicator';
    ind.textContent=shift==='morning'?'☀️ Cả Sáng':'🌙 Ca Tối';
  }
  const wBadge = document.getElementById('hud-weather');
  if(wBadge && s.weather && s.weather.label) {
    wBadge.style.display = 'inline-flex';
    wBadge.textContent = s.weather.label;
    if(s.weather.id === 'hot') wBadge.style.color = '#ff9800';
    else if(s.weather.id === 'rain') wBadge.style.color = '#4fc3f7';
    else wBadge.style.color = 'var(--text)';
  }
},

repToStars(r){const n=Math.round(Math.min(5,Math.max(1,r)));return'⭐'.repeat(n)+'☆'.repeat(5-n);},

updateIngredients(){
  if(!this.S)return;
  const ing=this.S.ingredients;
  document.getElementById('ingredient-list').innerHTML=Object.entries(INGREDIENTS).map(([k,v])=>{
    const cnt=ing[k]||0;const low=cnt<=10;
    return`<div class="ing-item">
      <span>${v.emoji} ${v.name}</span>
      <span class="ing-count${low?' low':''}">${cnt}</span>
      <button class="ing-buy" onclick="Game.buyIngredient('${k}')" title="Mua +${this.S.bulkBuy||3} (${fmt(Math.floor(v.cost[this.S.ingQuality]*(this.S.bulkBuy||3)*this.getInflation()))})">+</button>
    </div>`;
  }).join('');
},


renderRecipes(){
  if(!this.S)return;
  const pots=this.S.pots||1;
  const freePots=this.S.cooking.slice(0,pots).filter(c=>!c).length;
  const fl=this.S.floorLevel||1;
  const potStatus=freePots>0
    ?`<span style="color:#4caf50;font-size:.7rem">🫕 ${freePots}/${pots} nồi trống</span>`
    :`<span style="color:#f44336;font-size:.7rem">🔥 Tất cả nồi đang bận</span>`;
  const floorMeta={1:{icon:'🏠',label:'Tầng 1',col:'#e85d04'},2:{icon:'🏗️',label:'Tầng 2 VIP',col:'#88c0d0'},3:{icon:'👑',label:'Tầng 3 Thượng Lưu',col:'#ffd60a'}};
  let html=`<div style="margin-bottom:4px">${potStatus}</div>`;
  [1,2,3].forEach(f=>{
    const fm=floorMeta[f];
    const entries=Object.entries(RECIPES).filter(([,r])=>r.floor===f);
    if(!entries.length)return;
    const zoneLocked=fl<f;
    html+=`<div class="recipe-floor-header" style="--fcolor:${fm.col}">${fm.icon} ${fm.label}${zoneLocked?` <span class="recipe-floor-lock">🔒 Cần xây tầng ${f}</span>`:''}</div>`;
    entries.forEach(([id,r])=>{
      const locked=!r.unlocked||zoneLocked;
      const cantCook=freePots===0&&!locked;
      const price=r.base*(this.S.ingQuality==='premium'?r.premMult:1);
      const ingStr=Object.entries(r.needs).map(([k,v])=>`${INGREDIENTS[k]?.emoji||'?'}x${v}`).join(' ');
      html+=`<button class="recipe-btn${locked?' locked':''}${cantCook?' dimmed':''}" ${locked||cantCook?'disabled':''} onclick="Game.cookBowl('${id}')">
        ${r.emoji} ${r.name} <span class="recipe-price">${fmt(price)}</span>
        <small>${ingStr}${r.cookTime?` ⏱${(r.cookTime/1000).toFixed(1)}s`:''}</small>
      </button>`;
    });
  });
  document.getElementById('recipe-list').innerHTML=html;
},

renderPots(){
  if(!this.S)return;
  const pots=this.S.pots||1;
  const lv=this.S.potLevel||1;
  const lvBadge=lv>1?` <span style="font-size:.65rem;color:#ffd60a">${lv===3?'⚡Lv3':'🔥Lv2'}</span>`:'';
  document.getElementById('pots-area').innerHTML=`
    <p class="panel-label">Nồi nấu (${pots}):${lvBadge}</p>
    <div class="${pots>1?'pots-grid':''}">${Array.from({length:pots},(_,i)=>`
      <div class="pot-item">
        <div class="pot-emoji" id="pot-em-${i}">${this.S.cooking[i]?'🔥':'🫕'}</div>
        <div class="pot-label">Nồi ${i+1}</div>
        <div id="pot-prog-${i}" style="display:none">
          <div class="progress-bar-wrap"><div id="pot-bar-${i}" class="progress-bar" style="width:0%"></div></div>
          <div class="pot-status" id="pot-stat-${i}"></div>
        </div>
      </div>`).join('')}
    </div>`;
},

renderTables(){
  if(!this.S)return;
  const area=document.getElementById('tables-area');area.innerHTML='';
  const fl=this.S.floorLevel||1;

  const renderFloorHeader=(icon,label,cls,desc)=>{
    const h=document.createElement('div');h.className=`floor-zone-header ${cls}`;
    h.innerHTML=`<span class="fzh-icon">${icon}</span><span class="fzh-label">${label}</span><span class="fzh-desc">${desc}</span>`;
    area.appendChild(h);
  };
  const renderSeat=(i)=>{
    const c=this.S.customers.find(cust => cust.seat === i) || null;
    const seat=document.createElement('div');seat.className='table-seat';
    if(c){
      const pct=Math.max(0,(c.timer/c.maxTimer)*100);
      const col=pct>60?'#4caf50':pct>30?'#ffc107':'#f44336';
      seat.className+=' occupied'+(c.isVVIP?' vvip':c.isVIP?' vip':c.isGroup?' group':'');
      const bowls=this.S.readyBowls.map((b,idx)=>`<button class="serve-btn" onclick="Game.serveCustomer(${c.id},${idx})">${b.emoji}${b.name}</button>`).join('');
      const nameTag=c.isVVIP?` <span class="vvip-tag">💎 VVIP</span>`:c.isVIP?` <span class="vip-tag">👑VIP</span>`:c.isGroup?` <span class="loyal-tag">👨‍👩‍👧x${c.groupSize}</span>`:'';
      seat.innerHTML=`<div class="customer-emoji">${c.emoji}</div>
        <div class="customer-name">${c.name}${nameTag}</div>
        <div class="customer-order">Gọi: ${RECIPES[c.order]?.name}</div>
        <div class="customer-timer-wrap"><div class="customer-timer" id="ctimer-${c.id}" style="width:${pct}%;background:${col}"></div></div>
        ${bowls||'<span style="font-size:.68rem;color:var(--dim)">Chưa có tô nào</span>'}`;
    }else{seat.innerHTML='<span class="empty-seat-txt">Bàn trống</span>';}
    return seat;
  };
  // Tầng 1: Khu Cơ Bản
  renderFloorHeader('🏠','Tầng 1 — Khu Cơ Bản','fzh-floor1','Bếp Phở Truyền Thống');
  const g1=document.createElement('div');g1.className='tables-zone floor-zone-1';
  for(let i=0; i<6; i++) g1.appendChild(renderSeat(i));
  area.appendChild(g1);
  // Tầng 2: Khu VIP
  if(fl>=2){
    renderFloorHeader('💎','Tầng 2 — Phòng VIP','fzh-floor2','Bếp Cao Cấp · Đón Tiếp Khách Thượng Thống');
    const g2=document.createElement('div');g2.className='tables-zone floor-zone-2';
    for(let i=6; i<12; i++) g2.appendChild(renderSeat(i));
    area.appendChild(g2);
  }
  // Tầng 3: Khu Thượng Lưu
  if(fl>=3){
    renderFloorHeader('👑','Tầng 3 — Thượng Lưu','fzh-floor3','Bếp Hoàng Gia · Chỉ Dành Riêng VVIP');
    const g3=document.createElement('div');g3.className='tables-zone floor-zone-3';
    for(let i=12; i<18; i++) g3.appendChild(renderSeat(i));
    area.appendChild(g3);
  }
  // Tầng 4: Khu Cung Đình
  if(fl>=4){
    renderFloorHeader('⛩️','Tầng 4 — Cung Đình','fzh-floor4','Bếp Michelin · Đẳng Cấp Hoàng Kim');
    const g4=document.createElement('div');g4.className='tables-zone floor-zone-4';
    for(let i=18; i<24; i++) g4.appendChild(renderSeat(i));
    area.appendChild(g4);
  }
  // Tầng 5: Khu Vũ Trụ
  if(fl>=5){
    renderFloorHeader('🚀','Tầng 5 — Vũ Trụ','fzh-floor5','Bếp Tương Lai · Không Trọng Lực');
    const g5=document.createElement('div');g5.className='tables-zone floor-zone-5';
    for(let i=24; i<30; i++) g5.appendChild(renderSeat(i));
    area.appendChild(g5);
  }
},



renderTimers(){
  this.S.customers.forEach(c=>{
    const el=document.getElementById('ctimer-'+c.id);if(!el)return;
    const pct=Math.max(0,(c.timer/c.maxTimer)*100);
    el.style.width=pct+'%';
    el.style.background=pct>60?'#4caf50':pct>30?'#ffc107':'#f44336';
  });
},

renderBowls(){
  if(!this.S)return;
  document.getElementById('bowl-count').textContent=this.S.readyBowls.length;
  document.getElementById('ready-bowls').innerHTML=this.S.readyBowls.length===0
    ?'<span style="font-size:.72rem;color:var(--dim)">Chưa có tô nào</span>'
    :this.S.readyBowls.map((b,i)=>`<div class="ready-bowl${b.premium?' premium':''}">${b.emoji} ${b.name}${b.premium?' ✨':''}<br><span style="font-size:.68rem;color:var(--accent)">${fmt(b.price)}</span></div>`).join('');
},

renderStaff(){
  if(!this.S)return;
  const area=document.getElementById('staff-area');
  const list=document.getElementById('staff-list');
  if(!this.S.staff||!this.S.staff.length){area.style.display='none';return;}
  area.style.display='block';
  const lv=this.S.potLevel||1;
  const lvLabel=lv===3?'⚡Lv3':lv===2?'🔥Lv2':'';
  const getRole=(s)=>{
    if(s.isVIPServer)return 'PV VIP';
    if(s.isExpress)return 'Express';
    if(s.isServer)return 'Phục Vụ';
    if(s.isBuyer)return 'Mua NL';
    if(s.isHeadChef)return 'Bếp Trưởng';
    if(s.isCashier)return 'Thu Ngân';
    if(s.isGuard)return 'Bảo Vệ';
    if(s.isDecorator)return 'Trang Trí';
    if(s.isMarketer)return 'Marketing';
    if(s.isWarehouse)return 'Thủ Kho';
    return 'Phụ Bếp';
  };
  const lvBadge=lvLabel?`<span style="font-size:.58rem;color:#ffd60a;margin-left:.3rem">${lvLabel}</span>`:'';
  list.innerHTML=`<div style="font-size:.62rem;color:var(--dim);margin-bottom:.2rem;display:flex;align-items:center">👥 Nhân viên${lvBadge}</div>
  <div class="staff-roster">${this.S.staff.map(s=>
    `<div class="staff-member" title="${s.name} — ${getRole(s)}">
      <span class="staff-emoji">${s.emoji}</span>
      <span class="staff-name-mini">${s.name.split(' ').pop()}</span>
      <div class="staff-busy ${s.busy?'active':'idle'}"></div>
    </div>`
  ).join('')}</div>`;
},


staffCook(){
  if(this.S.phase!=='day')return;
  // Chỉ lấy nhân viên phụ bếp thuần túy (không phải server, buyer, hay head chef)
  const cook=this.S.staff.find(s=>!s.isServer&&!s.isBuyer&&!s.isHeadChef&&!s.isWarehouse&&!s.isCashier&&!s.isGuard&&!s.isDecorator&&!s.isMarketer&&!s.isVIPServer&&!s.busy);
  if(!cook)return;
  const recipe=pick(Object.keys(RECIPES).filter(k=>RECIPES[k].unlocked));
  const r=RECIPES[recipe];const ing=this.S.ingredients;
  let ok=true;for(const[k,v]of Object.entries(r.needs))if((ing[k]||0)<v){ok=false;break;}
  if(!ok)return;
  cook.busy=true;this.renderStaff();
  for(const[k,v]of Object.entries(r.needs))ing[k]-=v;
  this.updateIngredients();addLog(`👦 ${cook.name} đang nấu ${r.name}...`,'');
  const lv=this.S.potLevel||1;
  const speedMult=lv===3?0.5:lv===2?0.75:1;
  setTimeout(()=>{
    cook.busy=false;
    const price=Math.floor(r.base*(DIFFICULTY[this.S.difficulty]||DIFFICULTY.normal).moneyMult);
    this.S.readyBowls.push({recipeId:recipe,name:r.name,emoji:r.emoji,price,premium:false});
    this.S.totalBowls++;
    addLog(`✅ ${cook.name} nấu xong ${r.emoji} ${r.name}!`,'good');
    this.renderAll();this.tryAutoServe();
  },r.cookTime*speedMult);
},

// ══ AUTO-BUY (nhân viên Nam) ══ mua khi còn ≤ 10
staffBuyIngredients(){
  if(this.S.phase!=='day')return;
  const buyer=this.S.staff&&this.S.staff.find(s=>s.isBuyer&&!s.busy);
  if(!buyer)return;
  const ing=this.S.ingredients;
  const q=this.S.ingQuality;
  let bought=false;
  for(const[k,v] of Object.entries(INGREDIENTS)){
    const cur=ing[k]||0;
    if(cur<=10){
      // Mua đủ để đạt ~15, tối thiểu 1 lần bulk
      const needed=Math.max(this.S.bulkBuy||3, 15-cur);
      const bulkUnit=this.S.bulkBuy||3;
      const times=Math.ceil(needed/bulkUnit);
      const totalAmt=bulkUnit*times;
      const cost=Math.floor(v.cost[q]*totalAmt*this.getInflation());
      if(this.S.money>=cost){
        this.S.money-=cost;ing[k]+=totalAmt;
        addLog(`🛒 ${buyer.name} mua ${v.name} x${totalAmt} (còn ${cur}) –${fmt(cost)}`,'');
        bought=true;
      } else if(this.S.money>=Math.floor(v.cost[q]*bulkUnit*this.getInflation())){
        // Mua được ít hơn thì mua 1 lần
        const smallCost=Math.floor(v.cost[q]*bulkUnit*this.getInflation());
        this.S.money-=smallCost;ing[k]+=bulkUnit;
        addLog(`🛒 ${buyer.name} mua ${v.name} x${bulkUnit} (còn ${cur}) –${fmt(smallCost)}`,'');
        bought=true;
      }
    }
  }
  if(bought){this.updateIngredients();this.updateHUD();this.save();}
},


// ══ AUTO-SERVE (nhân viên Lan / Hoa) ══
tryAutoServe(){
  if(!this.S||this.S.phase!=='day')return;
  if(!this.S.readyBowls.length||!this.S.customers.length)return;
  // Ưu tiên: Hoa (isExpress) phục vụ TẤT CẢ khách cùng lúc không bận
  const expressServer=this.S.staff&&this.S.staff.find(s=>s.isServer&&s.isExpress);
  if(expressServer){
    let served=false;
    // Duyệt ngược để tránh index lệch khi xóa
    for(let ci=this.S.customers.length-1;ci>=0;ci--){
      const cust=this.S.customers[ci];
      const bowlIdx=this.S.readyBowls.findIndex(b=>b.recipeId===cust.order);
      if(bowlIdx>=0){
        addLog(`👩 ${expressServer.name} phục vụ ${cust.name}!`,'good');
        this.serveCustomer(cust.id,bowlIdx);
        served=true;
        if(!this.S.readyBowls.length)break;
      }
    }
    if(served)this.renderStaff();
    return;
  }
  // Lan: phục vụ từng khách (có thể bận)
  const server=this.S.staff&&this.S.staff.find(s=>s.isServer&&!s.isExpress&&!s.busy);
  if(!server)return;
  for(let ci=0;ci<this.S.customers.length;ci++){
    const cust=this.S.customers[ci];
    const bowlIdx=this.S.readyBowls.findIndex(b=>b.recipeId===cust.order);
    if(bowlIdx>=0){
      server.busy=true;this.renderStaff();
      addLog(`👧 ${server.name} đang phục vụ ${cust.name}...`,'');
      setTimeout(()=>{
        server.busy=false;
        const stillHere=this.S.customers.find(c=>c.id===cust.id);
        const bowl=this.S.readyBowls[bowlIdx];
        if(stillHere&&bowl){
          this.serveCustomer(cust.id,this.S.readyBowls.indexOf(bowl));
          addLog(`👧 ${server.name} phục vụ xong ${cust.name}!`,'good');
        }
        this.renderStaff();
      },1500);
      return;
    }
  }
},


updateDogUI(){
  if(!this.S)return;
  const alive=this.S.dogAlive;
  document.getElementById('dog-sprite').textContent=alive?(this.S.dogHunger>70?'😰':this.S.dogSafety<40?'😨':'🐕'):'💔';
  document.getElementById('dog-mood').textContent=alive?(this.S.dogHunger>70?'😰 Đói quá!':this.S.dogSafety<40?'😨 Nguy hiểm!':'😊 Vui vẻ'):'😢 Đã mất';
  if(alive){
    document.getElementById('dog-hunger-bar').style.width=this.S.dogHunger+'%';
    document.getElementById('dog-safety-bar').style.width=this.S.dogSafety+'%';
  }
},

updateStats(){
  if(!this.S)return;
  const s=this.S.dailyStats;
  document.getElementById('stat-served').textContent=s.served;
  document.getElementById('stat-earned').textContent=fmt(s.earned);
  document.getElementById('stat-lost').textContent=s.lost;
  document.getElementById('stat-vip').textContent=s.vip;
},

// ══ SAVE ══
save(){
  try{const t={...this.S,dayTimer:null,custTimer:null,tickTimer:null,staffTimer:null,potTimers:[]};localStorage.setItem('pav_save',JSON.stringify(t));}catch(e){}
},

clearAll(){
  [this.dayTimer,this.custTimer,this.tickTimer,this.staffTimer,this.staffBuyerTimer,
   this.autoServeTimer,this.autoCookTimer,this.newsTimer,this.marketerTimer,this.headChefTimer
  ].forEach(t=>{if(t)clearInterval(t);});
  this.dayTimer=this.custTimer=this.tickTimer=this.staffTimer=this.staffBuyerTimer=
  this.autoServeTimer=this.autoCookTimer=this.newsTimer=this.marketerTimer=this.headChefTimer=null;
  const m = document.getElementById('mixi-audio'); if(m) m.remove();
},

// ══ AUTO COOK ══
toggleAutoCook(){
  if(!this.S||this.S.phase!=='day'){toast('Chỉ bật được khi đang bán hàng!','bad');return;}
  this.S.autoCookEnabled=!this.S.autoCookEnabled;
  this.renderAutoCookUI();
  if(this.S.autoCookEnabled){
    toast('🤖 Chế độ tự động nấu: BẬT','good');
    addLog('🤖 Tự động nấu đã bật (Chỉ nấu theo yêu cầu khách)!','good');
  }else{
    toast('✋ Chế độ tự động nấu: TẮT','info');
    addLog('✋ Tự động nấu đã tắt.','');
  }
},

setAutoCookRecipe(recipeId){
  this.S.autoCookRecipe=recipeId;
  document.querySelectorAll('.auto-recipe-btn').forEach(b=>b.classList.remove('active'));
  const btn=document.getElementById('auto-r-'+recipeId);
  if(btn)btn.classList.add('active');
  toast(`🔄 Tự động sẽ nấu: ${RECIPES[recipeId]?.name||recipeId}`,'info');
},

autoCookLoop(){
  if(!this.S||this.S.phase!=='day')return;
  if(!this.S.autoCookEnabled)return;
  // Tìm nồi trống
  const pots=this.S.pots||1;
  let potIdx=-1;
  for(let i=0;i<pots;i++){if(!this.S.cooking[i]){potIdx=i;break;}}
  if(potIdx<0)return; // Tất cả nồi đang bận

  // ── Chọn công thức thông minh theo yêu cầu khách ──
  // Đếm số khách đang chờ mỗi món (chưa có tô tương ứng trong readyBowls)
  const pendingOrders={};
  this.S.customers.forEach(c=>{
    const alreadyCovered=this.S.readyBowls.filter(b=>b.recipeId===c.order).length;
    const alreadyCooking=this.S.cooking.filter(rid=>rid===c.order).length;
    // Số khách gọi món này trừ đi số tô đã có + đang nấu
    const deficit=(pendingOrders[c.order]||0)+1-alreadyCovered-alreadyCooking;
    if(deficit>0)pendingOrders[c.order]=(pendingOrders[c.order]||0)+1;
    else pendingOrders[c.order]=pendingOrders[c.order]||0;
  });

  // Sắp xếp theo: (a) số khách chờ giảm dần, (b) timer thấp nhất (khách sắp bỏ về)
  const urgentOrder=this.S.customers
    .slice()
    .sort((a,b)=>a.timer-b.timer) // khách sắp bỏ về lên đầu
    .find(c=>{
      const r=RECIPES[c.order];
      if(!r||!r.unlocked)return false;
      // Chưa có tô tương ứng và chưa đang nấu
      const covered=this.S.readyBowls.filter(b=>b.recipeId===c.order).length;
      const cooking=this.S.cooking.filter(rid=>rid===c.order).length;
      return covered+cooking<1;
    });

  let recipeId=null;
  if(urgentOrder){
    recipeId=urgentOrder.order;
  } else {
    // Không có khách hoặc tất cả khách đã có tô: không nấu gì cả
    return;
  }

  const r=RECIPES[recipeId];
  if(!r||!r.unlocked)return;

  // Kiểm tra nguyên liệu
  const ing=this.S.ingredients;
  for(const[k,v]of Object.entries(r.needs)){
    if((ing[k]||0)<v){
      addLog(`🤖 Thiếu nguyên liệu để nấu ${r.name}: ${INGREDIENTS[k].name}`,'bad');
      return;
    }
  }
  // Nấu
  const isUrgent=urgentOrder!=null;
  for(const[k,v]of Object.entries(r.needs))ing[k]-=v;
  this.S.cooking[potIdx]=recipeId;
  this.updateIngredients();playCook();
  addLog(`🤖 [Tự Động${isUrgent?' – Theo Yêu Cầu':''}] Nấu ${r.name}${isUrgent?` cho ${urgentOrder.name}`:''}...`,'');
  const lv=this.S.potLevel||1;
  const speedMult=lv===3?0.5:lv===2?0.75:1;
  const actualTime=Math.floor(r.cookTime*speedMult);
  this.animatePot(potIdx,r,actualTime,()=>{
    this.S.cooking[potIdx]=false;
    const q=this.S.ingQuality;
    const price=Math.floor(r.base*(q==='premium'?r.premMult:1)*(DIFFICULTY[this.S.difficulty]||DIFFICULTY.normal).moneyMult);
    this.S.readyBowls.push({recipeId,name:r.name,emoji:r.emoji,price,premium:q==='premium'});
    this.S.totalBowls++;
    addLog(`🤖 ✅ ${r.emoji} ${r.name} sẵn sàng!`,'good');
    this.renderAll();this.checkAchievements();
    this.tryAutoServe();
  });
},

// ══ COMBO UI ══
renderComboUI(){
  const el=document.getElementById('combo-display');
  if(!el||!this.S)return;
  const c=this.S.combo||0;
  if(c>=2){
    el.style.display='flex';
    el.innerHTML=`<span class="combo-fire">🔗</span> COMBO <span class="combo-num">x${c}</span>${c>=5?'<span class="combo-hot">🔥</span>':''}`;
    el.className='combo-display combo-active'+(c>=7?' combo-legendary':'');
  } else {
    el.style.display='none';
  }
},

// ══ DAILY CHALLENGE ══
pickDailyChallenge(){
  if(!this.S)return;
  const idx=(this.S.day-1)%DAILY_CHALLENGES.length;
  this.S.dailyChallenge=DAILY_CHALLENGES[idx];
  this.S.challengeProgress=0;
  this.S.challengeDone=false;
},
renderChallengeUI(){
  const el=document.getElementById('challenge-panel');
  if(!el||!this.S||!this.S.dailyChallenge)return;
  const ch=this.S.dailyChallenge;
  const prog=this.S.challengeProgress||0;
  const done=this.S.challengeDone;
  let pct=0;
  if(ch.type==='nolose'){pct=done?100:(this.S.dailyStats.lost===0?50:0);}
  else{pct=Math.min(100,Math.round((prog/ch.goal)*100));}
  el.innerHTML=`<div class="challenge-header"><span>${ch.icon} Thử thách ngày ${this.S.day}</span>${done?'<span class="ch-done">✅ Hoàn thành!</span>':''}</div>
    <div class="challenge-text">${ch.text}</div>
    <div class="challenge-progress-wrap"><div class="challenge-progress-bar" style="width:${pct}%"></div></div>
    <div class="challenge-footer">${done?`🎁 +${fmt(ch.reward)} đã nhận!`:`Tiến độ: ${ch.type==='nolose'?(this.S.dailyStats.lost===0?'✅ Đang giữ vững':'❌ Đã thất bại'):`${prog}/${ch.goal}`} · 🎁 ${fmt(ch.reward)}`}</div>`;
},
updateChallengeProgress(){
  if(!this.S||!this.S.dailyChallenge||this.S.challengeDone)return;
  const ch=this.S.dailyChallenge;const s=this.S;
  let prog=0;
  if(ch.type==='served')prog=s.dailyStats.served;
  else if(ch.type==='earned')prog=s.dailyStats.earned;
  else if(ch.type==='vip')prog=s.dailyStats.vip;
  else if(ch.type==='bowls')prog=s.dailyStats.bowls||0;
  else if(ch.type==='streak')prog=s.combo||0;
  else if(ch.type==='nolose')prog=s.dailyStats.lost===0?1:0;
  s.challengeProgress=prog;
  const done=(ch.type==='nolose')?false:(prog>=ch.goal);
  if(done&&!s.challengeDone){
    s.challengeDone=true;s.money+=ch.reward;
    toast(`🎉 Hoàn thành thử thách! +${fmt(ch.reward)}!`,'gold',5000);
    addLog(`🏆 Thử thách hoàn thành: ${ch.text}!`,'gold');
    playSkillUp();
  }
  this.renderChallengeUI();this.updateHUD();
},

// ══ NEWS EVENT ══
pickNewsEvent(){
  if(!this.S)return;
  if(Math.random()<0.6){
    this.S.newsEvent=pick(NEWSPAPER_EVENTS);
    this.S.newsEventTimer=60;
    this.showNewsBanner();
  } else {this.S.newsEvent=null;}
},
showNewsBanner(){
  if(!this.S.newsEvent)return;
  const ev=this.S.newsEvent;
  const banner=document.getElementById('news-banner');
  if(banner){
    document.getElementById('news-title').textContent=ev.title;
    document.getElementById('news-desc').textContent=ev.desc;
    banner.style.display='flex';
    setTimeout(()=>{if(banner)banner.style.display='none';},8000);
  }
  toast(`📰 ${ev.title}`,'gold',5000);
  addLog(`📰 ${ev.title} — ${ev.desc}`,'gold');
},
tickNewsEvent(){
  if(!this.S||!this.S.newsEvent)return;
  this.S.newsEventTimer=(this.S.newsEventTimer||0)-1;
  if(this.S.newsEventTimer<=0){this.S.newsEvent=null;addLog('📰 Sự kiện đặc biệt đã kết thúc.','');}
},

// ══ OPERATING COSTS ══
applyOperatingCosts(){
  if(!this.S||this.S.operatingCostPaid)return;
  const cost=Math.floor((OPERATING_COSTS.base+(this.S.tables||4)*OPERATING_COSTS.perTable+(this.S.staff?.length||0)*OPERATING_COSTS.perStaff)*this.getInflation());
  if(this.S.money>=cost){
    this.S.money-=cost;
    addLog(`💸 Chi phí vận hành hàng ngày: -${fmt(cost)}`,'bad');
    toast(`💸 Chi phí hôm nay: -${fmt(cost)}`,'bad',3000);
  } else {
    addLog('⚠️ Không đủ tiền trả chi phí! Uy tín giảm.','bad');
    this.S.repStars=Math.max(1,this.S.repStars-0.5);
  }
  this.S.operatingCostPaid=true;
  this.updateHUD();
},

// ══ SKILL TREE ══
openSkillTree(){
  if(!this.S){toast('Hãy bắt đầu game trước!','bad');return;}
  this.renderSkillTree();
  document.getElementById('modal-skills').style.display='flex';
},
renderSkillTree(){
  const s=this.S;
  document.getElementById('skill-points-display').textContent=`⭐ ${s.skillPoints||0} điểm kỹ năng`;
  document.getElementById('skills-grid').innerHTML=Object.entries(SKILL_TREE).map(([id,sk])=>{
    const lv=s.skills?.[id]||0;const maxed=lv>=sk.maxLevel;
    const canBuy=!maxed&&(s.skillPoints||0)>=sk.costPerLevel;
    return`<div class="skill-item${maxed?' skill-maxed':''}">
      <div class="skill-icon">${sk.icon}</div>
      <div class="skill-info"><h4>${sk.name}</h4><p>${sk.desc}</p>
      <div class="skill-level">${Array.from({length:sk.maxLevel},(_,i)=>`<span class="skill-pip${i<lv?' filled':''}"></span>`).join('')}</div></div>
      <button class="skill-buy-btn${maxed?' maxed':canBuy?'':' cant'}" ${maxed||!canBuy?'disabled':''} onclick="Game.buySkill('${id}')">
        ${maxed?'✅ Max':canBuy?`🔼 Lv${lv+1} (${sk.costPerLevel}⭐)`:`🔒 (${sk.costPerLevel}⭐)`}
      </button>
    </div>`;
  }).join('');
},
buySkill(id){
  const sk=SKILL_TREE[id];if(!sk||!this.S)return;
  const lv=this.S.skills?.[id]||0;
  if(lv>=sk.maxLevel){toast('Đã đạt cấp tối đa!','bad');return;}
  if((this.S.skillPoints||0)<sk.costPerLevel){toast(`Cần ${sk.costPerLevel} điểm kỹ năng!`,'bad');return;}
  this.S.skillPoints-=sk.costPerLevel;this.S.skills[id]=(lv+1);
  toast(`${sk.icon} ${sk.name} Lv.${lv+1}!`,'gold',4000);
  addLog(`\u2b06\ufe0f K\u1ef9 n\u0103ng ${sk.name} l\u00ean c\u1ea5p ${lv+1}!`,'gold');
  playSkillUp();this.renderSkillTree();this.save();
},

// ══ TITLES ══
checkTitles(){
  if(!this.S)return;
  TITLES.forEach(t=>{
    if(!this.S.earnedTitles.includes(t.id)&&t.cond(this.S)){
      this.S.earnedTitles.push(t.id);
      this.S.currentTitle=t.id;
      toast(`🏅 Danh hiệu mới: ${t.icon} ${t.name}!`,'gold',5000);
      addLog(`🏅 Danh hiệu: ${t.icon} ${t.name}!`,'gold');
    }
  });
  this.updateHUD();
},

// ══ LOTTERY ══
openLottery(){
  if(!this.S){toast('Hãy bắt đầu game trước!','bad');return;}
  if(this.S.lotteryUsedToday){toast('Đã chơi xổ số hôm nay rồi!','bad');return;}
  document.getElementById('modal-lottery').style.display='flex';
  document.getElementById('lottery-result').textContent='';
  document.getElementById('lottery-result').className='lottery-result';
  document.getElementById('lottery-btn').disabled=false;
},
rollLottery(){
  if(!this.S||this.S.lotteryUsedToday)return;
  const cost=Math.floor(10000*this.getInflation());
  if(this.S.money<cost){toast(`Cần ${fmt(cost)} mua vé!`,'bad');return;}
  this.S.money-=cost;this.S.lotteryUsedToday=true;
  document.getElementById('lottery-btn').disabled=true;
  const prizes=[
    {chance:0.01,label:'🎆 JACKPOT!',reward:500000,msg:'Trúng độc đắc! Thần may mắn mỉm cười!'},
    {chance:0.05,label:'🥇 Giải Nhất!',reward:100000,msg:'Tuyệt vời! Trúng giải lớn!'},
    {chance:0.15,label:'🥈 Giải Nhì!',reward:30000,msg:'Không tệ! Một tin vui!'},
    {chance:0.30,label:'🥉 Giải Ba!',reward:10000,msg:'Hòa vốn! Thử lại ngày mai!'},
    {chance:0.49,label:'😭 Mất Trắng',reward:0,msg:'Chúc may mắn lần sau!'},
  ];
  let roll=Math.random(),cumulative=0,prize=prizes[prizes.length-1];
  for(const p of prizes){cumulative+=p.chance;if(roll<cumulative){prize=p;break;}}
  const el=document.getElementById('lottery-result');
  // animate
  let i=0;const spins=['🎰','💫','✨','🍀','🎲','🎊','🎆'];
  const anim=setInterval(()=>{el.textContent=spins[i%spins.length];i++;},80);
  setTimeout(()=>{
    clearInterval(anim);
    el.textContent=prize.label;
    el.className='lottery-result '+(prize.reward>0?'win':'lose');
    if(prize.reward>0){
      this.S.money+=prize.reward;this.S.lotteryWins=(this.S.lotteryWins||0)+1;
      toast(`${prize.label} +${fmt(prize.reward)}!`,'gold',5000);
      addLog(`🎰 Xổ số: ${prize.label} +${fmt(prize.reward)}!`,'gold');
      playLottery();
    } else {addLog('🎰 Xổ số: Mất trắng. Thử lại ngày mai!','bad');}
    document.getElementById('lottery-msg').textContent=prize.msg;
    this.updateHUD();this.checkTitles();this.save();
  },1500);
},

// ══ LOAN SYSTEM ══
openLoan(){
  if(!this.S){toast('Hãy bắt đầu game trước!','bad');return;}
  document.getElementById('loan-current').textContent=this.S.loanAmount>0?`Đang nợ: ${fmt(this.S.loanAmount)}`:'Chưa có khoản vay';
  document.getElementById('modal-loan').style.display='flex';
},
takeLoan(amount){
  if(!this.S)return;
  if(this.S.loanAmount>0){toast('Hãy trả nợ cũ trước!','bad');return;}
  const interest=Math.floor(amount*0.15);
  this.S.loanAmount=amount+interest;
  this.S.loanOrigin=amount;this.S.loanDays=0;
  this.S.money+=amount;
  toast(`💸 Vay ${fmt(amount)}! Nợ: ${fmt(this.S.loanAmount)} (15% lãi)`,'gold');
  addLog(`🏦 Vay ngân hàng: +${fmt(amount)} — nợ ${fmt(this.S.loanAmount)}`,'gold');
  document.getElementById('loan-current').textContent=`Đang nợ: ${fmt(this.S.loanAmount)}`;
  this.updateHUD();this.save();
},
repayLoan(){
  if(!this.S||this.S.loanAmount<=0){toast('Không có khoản vay!','bad');return;}
  if(this.S.money<this.S.loanAmount){toast(`Cần ${fmt(this.S.loanAmount)} để trả hết!`,'bad');return;}
  this.S.money-=this.S.loanAmount;
  toast(`✅ Đã trả hết nợ ${fmt(this.S.loanAmount)}!`,'good');
  addLog(`🏦 Đã trả toàn bộ nợ ngân hàng!`,'good');
  this.S.loanAmount=0;
  this.S.loanDays=0;
  this.S.loanOrigin=0;
  document.getElementById('loan-current').textContent='Chưa có khoản vay';
  this.updateHUD();this.save();
},

// ══ HEALTH INSPECTOR ══
triggerHealthInspector(){
  if(!this.S||this.S.phase!=='day')return;
  const fine=rand(20000,50000);
  const pass=this.S.repStars>=3&&(this.S.ingredients.herb||0)>=3;
  const modal=document.getElementById('modal-inspector');
  document.getElementById('inspector-result').textContent=pass
    ?'✅ Đạt tiêu chuẩn vệ sinh! Tiếp tục hoạt động tốt!'
    :`❌ Vi phạm vệ sinh! Phạt -${fmt(fine)}!`;
  document.getElementById('inspector-result').className=pass?'inspector-pass':'inspector-fail';
  if(!pass){this.S.money=Math.max(0,this.S.money-fine);addLog(`👮 Thanh tra phạt ${fmt(fine)}!`,'bad');this.S.inspectorWarnings=(this.S.inspectorWarnings||0)+1;}
  else{addLog('👮 Thanh tra: Quán đạt tiêu chuẩn vệ sinh!','good');}
  modal.style.display='flex';
  this.updateHUD();this.save();
},

// ══ PHOTO ALBUM ══
addPhoto(icon,caption){
  if(!this.S)return;
  this.S.albumPhotos.push({icon,caption,day:this.S.day,ts:Date.now()});
},
openAlbum(){
  if(!this.S){toast('Hãy bắt đầu game trước!','bad');return;}
  const grid=document.getElementById('album-grid');
  if(!this.S.albumPhotos||this.S.albumPhotos.length===0){
    grid.innerHTML='<p style="text-align:center;color:var(--dim);padding:2rem">📷 Chưa có ảnh nào. Chơi game để tạo kỷ niệm!</p>';
  } else {
    grid.innerHTML=this.S.albumPhotos.map(p=>`<div class="album-photo"><div class="album-photo-icon">${p.icon}</div><div class="album-photo-caption">${p.caption}</div><div class="album-photo-day">Ngày ${p.day}</div></div>`).join('');
  }
  document.getElementById('modal-album').style.display='flex';
},

// ══ BOSS QUIZ (Ngày 7) ══
openBossQuiz(){
  const quiz=BOSS_QUIZ;
  document.getElementById('boss-quiz-title').textContent=quiz.title;
  document.getElementById('boss-quiz-intro').textContent=quiz.intro;
  this._bossScore=0;this._bossQIdx=0;
  document.getElementById('modal-boss-quiz').style.display='flex';
  this.renderBossQuestion();
},
renderBossQuestion(){
  const quiz=BOSS_QUIZ;const idx=this._bossQIdx||0;
  if(idx>=quiz.questions.length){this.finishBossQuiz();return;}
  const q=quiz.questions[idx];
  document.getElementById('boss-question-num').textContent=`Câu ${idx+1}/${quiz.questions.length}`;
  document.getElementById('boss-question-icon').textContent=q.icon;
  document.getElementById('boss-question-text').textContent=q.q;
  document.getElementById('boss-answers').innerHTML=q.answers.map((a,i)=>`<button class="boss-answer-btn" onclick="Game.answerBoss(${i})">${a}</button>`).join('');
},
answerBoss(idx){
  const q=BOSS_QUIZ.questions[this._bossQIdx];
  const correct=idx===q.correct;
  if(correct){this._bossScore++;this.S.money+=BOSS_QUIZ.reward.correct;toast(`✅ Đúng! +${fmt(BOSS_QUIZ.reward.correct)}`,'good');}
  else{toast('❌ Sai rồi!','bad');}
  document.querySelectorAll('.boss-answer-btn').forEach((b,i)=>{b.disabled=true;b.classList.add(i===q.correct?'correct':i===idx?'wrong':'');});
  setTimeout(()=>{this._bossQIdx++;this.renderBossQuestion();},1200);
},
finishBossQuiz(){
  const score=this._bossScore;const total=BOSS_QUIZ.questions.length;
  let msg=``;
  if(score===total){
    this.S.money+=BOSS_QUIZ.reward.all;
    msg=`🏆 Hoàn hảo ${score}/${total}! Nhận thưởng ${fmt(BOSS_QUIZ.reward.all)}!`;
    this.addPhoto('👑','Trả lời đúng mọi câu hỏi của Ông Sáu!');
  } else {
    msg=`Kết quả: ${score}/${total} câu đúng.`;
  }
  document.getElementById('boss-answers').innerHTML=`<div style="text-align:center;padding:1rem;font-size:1.1rem">${msg}</div><button class="btn-primary" onclick="closeModal('modal-boss-quiz')">Tiếp Tục</button>`;
  document.getElementById('boss-question-text').textContent='Xong!';
  this.updateHUD();this.save();
},

// ══ NEW GAME+ ══
startNGP(){
  const old=this.S;
  this.S=this.initState(old.playerName);
  this.S.ngp=true;this.S.ngpBonus=1;
  this.S.skillPoints=(old.skillPoints||0)+10;
  this.S.skills=old.skills||{knife:0,fire:0,smile:0,herbs:0,economy:0,charm:0};
  this.S.earnedTitles=old.earnedTitles||[];
  this.S.achievements=old.achievements||[];
  this.S.totalBowls=old.totalBowls;this.S.totalServed=old.totalServed;
  toast('🔥 NEW GAME+ MỞ KHÓA! Giữ kỹ năng & thành tích!','gold',6000);
  addLog('⚡ New Game+ — Độ khó tăng, kỹ năng giữ lại!','gold');
  this.startDay();
},

// ══ Customer Patience with Skills ══
getCustomerPatience(){
  const d=DIFFICULTY[this.S.difficulty]||DIFFICULTY.normal;
  let smileBonus=1+(this.S.skills?.smile||0)*0.2;
  if(this.S.acOwned) smileBonus+=0.2;
  if(this.S.cleanerOwned) smileBonus+=0.15;
  return d.customerTime*smileBonus;
},

// ══ BẾP TRƯỞNG KHẢI ══
headChefCook(){
  if(!this.S||this.S.phase!=='day')return;
  const chef=this.S.staff&&this.S.staff.find(s=>s.isHeadChef&&!s.busy);
  if(!chef)return;
  // Nấu 2 nồi cùng lúc nếu có
  const pots=this.S.pots||1;
  let cooked=0;
  for(let i=0;i<pots&&cooked<2;i++){
    if(this.S.cooking[i])continue;
    const recipe=pick(Object.keys(RECIPES).filter(k=>RECIPES[k].unlocked));
    const r=RECIPES[recipe];const ing=this.S.ingredients;
    let ok=true;for(const[k,v]of Object.entries(r.needs))if((ing[k]||0)<v){ok=false;break;}
    if(!ok)continue;
    for(const[k,v]of Object.entries(r.needs))ing[k]-=v;
    chef.busy=true;this.S.cooking[i]=recipe;
    addLog(`👨‍🍳 Bếp Trưởng Khải nấu ${r.name}!`,'good');
    const speedMult=0.6; // 40% nhanh hơn
    this.animatePot(i,r,Math.floor(r.cookTime*speedMult),()=>{
      this.S.cooking[i]=false;chef.busy=false;
      const price=Math.floor(r.base*(this.S.ingQuality==='premium'?r.premMult:1)*(DIFFICULTY[this.S.difficulty]||DIFFICULTY.normal).moneyMult);
      this.S.readyBowls.push({recipeId:recipe,name:r.name,emoji:r.emoji,price,premium:this.S.ingQuality==='premium'});
      this.S.totalBowls++;
      addLog(`✅ Khải nấu xong ${r.emoji} ${r.name}!`,'good');
      this.renderAll();this.tryAutoServe();
    });
    cooked++;
  }
  if(cooked>0){this.updateIngredients();playCook();this.renderStaff();}
},

// ══ MARKETING HÙNG ══
marketerBoost(){
  if(!this.S||this.S.phase!=='day')return;
  const marketer=this.S.staff&&this.S.staff.find(s=>s.isMarketer);
  if(!marketer)return;
  this.S.marketerActive=true;
  toast('📱 Hùng đang chạy quảng cáo! x2 khách trong 15 giây!','gold',4000);
  addLog('📱 Marketing Hùng kích hoạt — khách đổ đến!','gold');
  // Tạm thời x2 spawn rate trong 15 giây
  const oldTimer=this.custTimer;
  if(oldTimer)clearInterval(oldTimer);
  this.custTimer=setInterval(()=>this.tryAddCustomer(),1500); // x2 freq
  setTimeout(()=>{
    this.S.marketerActive=false;
    if(this.custTimer)clearInterval(this.custTimer);
    this.custTimer=setInterval(()=>this.tryAddCustomer(),3000);
    addLog('📱 Hiệu ứng quảng cáo kết thúc.','');
  },15000);
},

// ══ FLOOR UI ══
renderFloorUI(){
  if(!this.S)return;
  const el=document.getElementById('floor-indicator');
  if(!el)return;
  const fl=this.S.floorLevel||1;
  const floorInfos=[
    {label:'Tầng 1',icon:'🏠',cls:'floor1',desc:'Quán cơ bản'},
    {label:'Tầng 2',icon:'🏗️',cls:'floor2',desc:'Phòng VIP'},
    {label:'Tầng 3',icon:'👑',cls:'floor3',desc:'Thượng Lưu'},
    {label:'Tầng 4',icon:'⛩️',cls:'floor4',desc:'Michelin'},
    {label:'Tầng 5',icon:'🚀',cls:'floor5',desc:'Vũ Trụ'},
  ];
  el.innerHTML=floorInfos.slice(0,fl).map((f,i)=>`
    <div class="floor-pip ${f.cls} ${i===fl-1?'active':''}">
      <span class="floor-pip-icon">${f.icon}</span>
      <span class="floor-pip-label">${f.label}</span>
      ${i===fl-1?`<span class="floor-pip-desc">${f.desc}</span>`:''}
    </div>
  `).join('');
  // Cập nhật restaurant-scene class
  const scene=document.getElementById('restaurant-scene');
  if(scene){
    scene.className='';
    scene.classList.add('floor-scene','floor-scene-'+fl);
  }
},

openExpansion(){
  if(!this.S){toast('Hãy bắt đầu game trước!','bad');return;}
  const fl=this.S.floorLevel||1;
  const el=document.getElementById('expansion-modal-content');
  if(!el){this.openShop();this.showShopTab('upgrade');return;}
  el.innerHTML=`
    <div class="expansion-status">
      <h3>🏢 Quán Phở Anh Vũ</h3>
      <div class="floor-status-grid5">
        ${[1,2,3,4,5].map(f=>{
          const built=fl>=f;
          const data=[
            {icon:'🏠',name:'Tầng 1 — Cơ Bản',desc:'4 bàn, khách thường. Mặc định.'},
            {icon:'🏗️',name:'Tầng 2 — Phòng VIP',desc:'+6 bàn, VIP x2 doanh thu, +30% VIP. Giá: 400K'},
            {icon:'👑',name:'Tầng 3 — Thượng Lưu',desc:'+6 bàn VVIP, +50% doanh thu. Giá: 800K'},
            {icon:'⛩️',name:'Tầng 4 — Michelin',desc:'+6 bàn Hoàng Kim, doanh thu x2.5. Giá: 2M'},
            {icon:'🚀',name:'Tầng 5 — Vũ Trụ',desc:'+4 bàn Vô Trọng Lực, x10 Tip. Giá: 5M'},
          ][f-1];
          return`<div class="floor-status-card ${built?'built':''} ${fl===f?'current':''}">
            <div class="floor-card-icon">${data.icon}</div>
            <div class="floor-card-info">
              <div class="floor-card-name">${data.name}</div>
              <div class="floor-card-desc">${data.desc}</div>
              ${built?'<div class="floor-card-built">✅ Đã xây</div>':
                f===fl+1?`<button class="btn-primary" style="margin-top:.5rem;font-size:.8rem;padding:.4rem .8rem" onclick="Game.buyShopItem('floor${f}');closeModal('modal-expansion')">🏗️ Xây Ngay</button>`
                :'<div class="floor-card-locked">🔒 Chưa mở</div>'}
            </div>
          </div>`;
        }).join('')}
      </div>
      <div class="expansion-bonuses compact-bonus">
        <h4>📊 Lợi Ích Hiện Tại:</h4>
        <div class="bonus-list wrap-list">
          ${fl>=2?'<div class="bonus-item"><span>🏗️ Tầng 2</span><span>+6 bàn VIP &amp; doanh thu VIP x2</span></div>':''}
          ${fl>=3?'<div class="bonus-item"><span>👑 Tầng 3</span><span>+6 bàn VVIP &amp; +50% tổng doanh thu</span></div>':''}
          ${fl>=4?'<div class="bonus-item"><span>⛩️ Tầng 4</span><span>+6 bàn Hoàng Kim &amp; doanh thu x2.5</span></div>':''}
          ${fl>=5?'<div class="bonus-item"><span>🚀 Tầng 5</span><span>+4 bàn Tương Lai &amp; Khách Vũ Trụ x10 Tip</span></div>':''}
          ${this.S.cashierBonus?`<div class="bonus-item"><span>💼 Thu Ngân</span><span>+${Math.round(this.S.cashierBonus*100)}% doanh thu</span></div>`:''}
          ${this.S.decoratorOwned?'<div class="bonus-item"><span>🎨 Trang Trí</span><span>+0.15 uy tín/ngày</span></div>':''}
          ${this.S.vipServerOwned?'<div class="bonus-item"><span>👸 Phục Vụ VIP</span><span>Khách VIP nhận x3 tip</span></div>':''}
        </div>
      </div>
    </div>
  `;
  document.getElementById('modal-expansion').style.display='flex';
},

// ══ RENDER AUTO COOK UI ══
renderAutoCookUI(){
  if(!this.S)return;
  const panel=document.getElementById('auto-cook-panel');
  if(!panel)return;
  const enabled=this.S.autoCookEnabled;
  const unlockedRecipes=Object.entries(RECIPES).filter(([id,r])=>r.unlocked);

  let statusHtml='';
  if(enabled){
    const pendingCount=this.S.customers?this.S.customers.filter(c=>{
      const covered=this.S.readyBowls.filter(b=>b.recipeId===c.order).length;
      const cooking=this.S.cooking.filter(rid=>rid===c.order).length;
      return covered+cooking<1;
    }).length:0;
    statusHtml=`<div class="auto-status">
      🤖 Đang theo dõi <b>${this.S.customers?.length||0}</b> khách
      ${pendingCount>0?`· <span style="color:#ffd60a">${pendingCount} món chưa nấu</span>`:'· ✅ Đủ tô'}
      <span class="auto-blink">●</span>
    </div>`;
  } else {
    statusHtml=`<div class="auto-status off">Bật để tự động nấu theo yêu cầu khách.</div>`;
  }

  panel.innerHTML=`
    <div class="auto-cook-header">
      <div>
        <span class="panel-label">🤖 Tự Động Nấu</span>
        <div style="font-size:.62rem;color:var(--dim);margin-top:.08rem">Nấu theo yêu cầu khách</div>
      </div>
      <button id="auto-cook-toggle" class="auto-toggle-btn${enabled?' active':''}" onclick="Game.toggleAutoCook()">
        ${enabled?'🟢 BẬT':'⚫ TẮT'}
      </button>
    </div>
    ${statusHtml}
  `;
},

}; // end Game object

// ══ LEADERBOARD SCREEN ══
function renderLeaderboard(){
  const lb=JSON.parse(localStorage.getItem('pav_lb')||'[]');
  const medals=['🥇','🥈','🥉','4️⃣','5️⃣'];
  const cls=['gold','silver','bronze','',''];
  document.getElementById('lb-list').innerHTML=lb.length===0
    ?'<p style="text-align:center;color:var(--dim);padding:2rem">Chưa có điểm nào. Hãy chơi game trước!</p>'
    :lb.map((e,i)=>`<div class="lb-item"><div class="lb-rank ${cls[i]}">${medals[i]}</div><div class="lb-name">${e.name}</div><div style="font-size:.75rem;color:var(--dim)">${DIFFICULTY[e.diff]?.label||''} · Ngày ${e.day}</div><div class="lb-score">${e.score} điểm</div></div>`).join('');
}

// ══ INIT ══
window.addEventListener('DOMContentLoaded',()=>{
  generateStars();
  const sv=localStorage.getItem('pav_save');
  if(sv){
    try{
      const d=JSON.parse(sv);
      if(d.version===2)document.getElementById('btn-continue').style.display='block';
      else localStorage.removeItem('pav_save');
    }catch(e){localStorage.removeItem('pav_save');}
  }
  const origShow=window.showScreen;
  window.showScreen=function(id){origShow(id);if(id==='screen-leaderboard')renderLeaderboard();};
  showScreen('screen-title');
});
