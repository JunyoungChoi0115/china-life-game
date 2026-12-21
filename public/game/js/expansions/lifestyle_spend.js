/* lifestyle_spend.js · 월간 생활·소비 선택지 (일상 소비·여행·선물 / 자가용 차종 / 거주지 업그레이드)
 * 시간이 지나 현금이 쌓여도 쓸 곳이 없던 문제를 풀기 위한 돈 쓰는 선택지.
 * 소비 규모는 현재 현금에 비례하므로 후반에도 의미 있는 금액이 된다. 수치·문구는 초안.
 */
(()=>{
  const life=s=>(s.modernLife||(s.modernLife={version:1,skill:0,experience:0,savings:0,stress:0,debt:0,months:0,applications:0,career:'미정'}));
  const adult=s=>s.g==='modern'&&STAGE(s)==='ad'&&!!s.modernLife&&!!s.modernLife.started;
  const cashOf=s=>Number(s.cash)||0;
  const won=n=>Math.round(n).toLocaleString('ko-KR');
  const round100=n=>Math.max(100,Math.round(n/100)*100);
  /* 현금의 p% (최소 min) — 부자가 될수록 소비도 커진다 */
  const amt=(s,p,min,max)=>Math.min(max||1e9,Math.max(min,round100(cashOf(s)*p/100)));
  const pay=(s,n)=>{s.cash=cashOf(s)-n;if(typeof syncMoney==='function')syncMoney(s)};
  const stress=(s,n)=>{const l=life(s);l.stress=Math.max(0,Math.min(20,(l.stress||0)+n))};
  const P=s=>(typeof curP==='function'&&curP(s))||null;
  const withP=(s,g)=>{const p=P(s);if(p&&s.rel[p]&&!(typeof isAff==='function'&&isAff(p)))addRelPts(s,p,g)};
  const repeat=(...a)=>{const e=DE(...a);e.repeat=true;return e};
  const T=(ko,zh)=>[ko,zh];

  /* ───── 1) 일상 소비·여행 ───── */
  const spend=(ko,zh,p,min,max,extra)=>({t:s=>T(`${ko} · 약 ${won(amt(s,p,min,max))}위안`,`${zh} · 约${won(amt(s,p,min,max))}元`),if:s=>cashOf(s)>=amt(s,p,min,max)*1.5,...extra});
  MODERN.daily.push(
    repeat('ml_monthly_lifestyle',2011,2024,s=>adult(s),{
      tz:['이번 달은 나를 위해 얼마를 쓸까?','这个月为自己花多少钱？'],
      t:['월간 생활·소비','每月生活与消费'],
      h:['월급이 쌓일수록 중요한 것은 얼마를 모으느냐가 아니라 무엇에 쓰느냐다. 쓰지 않는 돈은 숫자일 뿐이고, 너무 쓰면 다음 달이 흔들린다. 금액은 현재 현금에 비례한 게임용 수치다.','收入累积以后，重要的不只是存多少，而是花在什么地方。不花的钱只是数字，花得太多又会动摇下个月。金额是与当前现金挂钩的游戏数值。'],
      x:[['통장 잔액을 보다가 문득 이번 달 쓰고 싶은 곳이 떠올랐다. 맛있는 밥, 짧은 여행, 아니면 오래 미뤄 둔 취미.','看着账户余额，你忽然想起这个月想花钱的地方：一顿好饭、一次短途旅行，或者拖了很久的爱好。']],
      c:[
        spend('미식 레스토랑에서 코스 요리를 먹는다','去高档餐厅吃一顿套餐',.5,300,60000,{fx:{hp:1},run:s=>{pay(s,amt(s,.5,300,60000));stress(s,-1);withP(s,1)},r:['한 접시씩 천천히 먹었다. 맛있는 것을 먹는 것만으로도 한 달의 피로가 조금 풀렸다.','你一道一道慢慢地吃。光是吃到好东西，一个月的疲惫就缓解了一些。']}),
        spend('오래 미뤄 둔 취미 장비를 구입한다','买下拖了很久的爱好装备',1,500,150000,{fx:{dream:1},run:s=>{pay(s,amt(s,1,500,150000));stress(s,-1)},r:['장비를 풀어 놓고 한참 만지작거렸다. 쓰는 시간이 곧 사는 이유가 됐다.','你把装备摊开，摆弄了很久。花在上面的时间，本身就成了生活的理由。']}),
        spend('옷장과 신발장을 새로 채운다','添置新衣服和鞋子',1,600,200000,{fx:{bond:1},run:s=>{pay(s,amt(s,1,600,200000));stress(s,-1)},r:['거울 앞에서 마음에 드는 옷을 골랐다. 사람을 만날 때 조금 더 자신 있어졌다.','你在镜子前挑了中意的衣服，见人时更有底气了。']}),
        spend('근교 온천·리조트에서 1박 여행을 한다','去近郊温泉度假村住一晚',1.5,1500,200000,{fx:{hp:1},run:s=>{pay(s,amt(s,1.5,1500,200000));stress(s,-2);withP(s,1)},r:['짐을 가볍게 챙겨 떠났다. 하루 쉬었을 뿐인데 한 주가 길게 느껴졌다.','你轻装出发。只休息了一天，却感觉像过了一整周。']}),
        spend('5성급 호텔 스위트에서 주말을 보낸다 (1박 6,800위안급)','在五星级酒店套房度过周末（每晚约6800元）',3,6800,800000,{fx:{hp:1},run:s=>{pay(s,amt(s,3,6800,800000));stress(s,-3);withP(s,1)},r:['룸서비스와 스파로 이틀을 보냈다. 체크아웃하며 청구서를 보고 잠깐 웃음이 나왔다.','你在客房服务和水疗中度过两天。退房时看到账单，忍不住笑了一下。']}),
        spend('해외여행을 다녀온다 (일본·유럽 · 며칠)','出国旅行（日本或欧洲，几天）',5,15000,1500000,{fx:{dream:1},cul:1,run:s=>{pay(s,amt(s,5,15000,1500000));stress(s,-3);withP(s,1)},r:['낯선 도시의 골목을 걸으며 평소에는 하지 않던 생각을 했다. 돌아오니 일상이 조금 다르게 보였다.','你走在陌生城市的巷子里，想了些平时不会想的事。回来后，日常也有点不一样了。']}),
        {t:T('이번 달은 쓰지 않고 지나간다','这个月不花钱，平静度过'),run:s=>stress(s,0),r:['굳이 쓰지 않아도 되는 달이었다. 잔액은 그대로 남았다.','这是个不必特意花钱的月份。余额原封不动。']}
      ]
    }),
    /* ───── 2) 선물·효도 ───── */
    repeat('ml_monthly_gift',2011,2024,s=>adult(s),{
      tz:['소중한 사람에게 마음을 표현할까?','要不要向重要的人表达心意？'],
      t:['월간 선물과 효도','每月礼物与孝心'],
      h:['선물은 가격이 아니라 상대를 얼마나 알고 있는지를 보여 준다. 다만 비용이 커질수록 부담도 함께 커진다.','礼物体现的不是价格，而是你有多了解对方。但花费越大，负担也越重。'],
      x:[['달력에 적어 둔 기념일과 오랫동안 연락하지 못한 얼굴이 떠올랐다.','日历上标着的纪念日，还有很久没联系的面孔，一起浮现在脑海里。']],
      c:[
        spend('부모님께 용돈과 건강검진 비용을 보낸다','给父母寄零花钱和体检费用',2,2000,300000,{run:s=>{pay(s,amt(s,2,2000,300000));if(s.rel.family)addRelPts(s,'family',1)},r:['전화기 너머로 “뭘 이렇게 보내”라는 말이 먼저 돌아왔다. 목소리는 오래 웃고 있었다.','电话那头先传来一句“寄这么多干什么”，声音却一直带着笑。']}),
        spend('부모님을 모시고 효도 여행을 간다','带父母出去旅行尽孝',4,8000,800000,{fx:{bond:1},run:s=>{pay(s,amt(s,4,8000,800000));stress(s,-1);if(s.rel.family)addRelPts(s,'family',2)},r:['부모님은 사진을 많이 찍었다. 그 사진은 오래 가족 단체방의 첫 화면에 남았다.','父母拍了很多照片，那些照片在家庭群里挂了很久。']}),
        {t:s=>T(`연인에게 기념일 주얼리·명품을 선물한다 · 약 ${won(amt(s,2,3000,500000))}위안`,`给恋人送纪念日首饰或名牌礼物 · 约${won(amt(s,2,3000,500000))}元`),if:s=>!!P(s)&&cashOf(s)>=amt(s,2,3000,500000)*1.5,fx:{bond:1},run:s=>{pay(s,amt(s,2,3000,500000));withP(s,2)},r:['상자를 여는 순간의 표정이 선물의 값을 대신했다. 그날 저녁은 오래 기억에 남았다.','打开盒子那一刻的表情，抵得上礼物的价格。那天晚上你记了很久。']},
        spend('친구와 동료에게 크게 한턱낸다','请朋友和同事大吃一顿',1,800,100000,{fx:{bond:1},run:s=>{pay(s,amt(s,1,800,100000));stress(s,-1)},r:['계산서를 먼저 집어 들었다. 다음 달 부탁이 있을 때 말이 한결 편해질 것이다.','你先拿起了账单。下个月有事相求时，开口会轻松不少。']}),
        {t:T('이번 달은 마음만 전한다','这个月只表达心意，不花钱'),run:s=>stress(s,0),r:['안부 메시지 한 통을 보냈다. 비용은 들지 않았지만 마음은 닿았다.','发了一条问候消息。没有花钱，心意却传到了。']}
      ]
    })
  );

  /* ───── 3) 자가용: 차종 · 월 유지비 ───── */
  const CARS=[
    {k:'used',ko:'중고 소형차',zh:'二手小型车',price:25000,maint:0,rep:0,y0:2005},
    {k:'mini_ev',ko:'초소형 전기차 (우링 미니급)',zh:'微型电动车（五菱宏光MINI级）',price:50000,maint:300,rep:0,y0:2020},
    {k:'compact',ko:'신차 소형 세단 (폭스바겐 폴로·현대 엘란트라급)',zh:'新款小型轿车（大众POLO、现代领动级）',price:90000,maint:800,rep:0,y0:2008},
    {k:'ev',ko:'중형 전기 SUV (니오·테슬라급)',zh:'中型电动SUV（蔚来、特斯拉级）',price:180000,maint:1500,rep:1,y0:2018},
    {k:'suv',ko:'중형 SUV (혼다 CR-V·도요타 RAV4급)',zh:'中型SUV（本田CR-V、丰田RAV4级）',price:220000,maint:2200,rep:1,y0:2010},
    {k:'german',ko:'독일 프리미엄 세단 (벤츠·BMW급)',zh:'德系豪华轿车（奔驰、宝马级）',price:420000,maint:4000,rep:2,y0:2008},
    {k:'super',ko:'스포츠카·슈퍼카 (포르쉐급)',zh:'跑车（保时捷级）',price:1500000,maint:15000,rep:3,y0:2008}
  ];
  const yrOf=s=>(s.cal&&Number.isFinite(s.cal.y)&&s.cal.y)||+((s.D&&s.D.scenes&&s.D.scenes[s.i]||{}).y)||2011;
  const carOf=s=>{const l=life(s);if(!l.hasCar)return null;return CARS.find(c=>c.k===(l.carTier||'used'))||CARS[0]};
  const hasLic=s=>s.f.has('license')||!!life(s).hasCar;
  const carCond=s=>adult(s)&&hasLic(s)&&['employed','contract','business'].includes(life(s).jobStatus);
  const buyCar=(s,c)=>{const l=life(s),old=carOf(s),refund=old?Math.round(old.price*(old.k==='used'?.5:.55)):0;pay(s,c.price-refund);l.hasCar=true;l.carTier=c.k;if(typeof syncMoney==='function')syncMoney(s)};
  MODERN.daily.push(
    repeat('ml_car_choice',2011,2024,s=>carCond(s),{
      tz:['자가용을 새로 사거나 바꿔 볼까?','要不要买辆新车，或者换车？'],
      t:['자가용 선택','选择自用车'],
      h:['차는 이동수단이면서 소득 수준을 드러내는 소비재이기도 하다. 차종이 올라갈수록 보험, 주차, 정비, 감가상각 같은 월 유지비가 함께 커지고, 베이징·상하이에서는 번호판 비용과 주차난도 따라온다.','车既是代步工具，也是体现收入水平的消费品。车型越高，保险、停车、保养和折旧等每月开销也越大；在北京、上海，还要面对牌照费用和停车难。'],
      x:[['출퇴근길에 지나가는 차들을 보다가 내 차를 어떻게 할지 생각했다. 지금 탈 차와 앞으로 들일 돈이 맞는지 따져 봐야 한다.','通勤路上看着往来的车，你想起了自己那辆车该怎么办。要算一算，现在的车和今后要花的钱匹不匹配。']],
      c:[...CARS.map(c=>({
        t:s=>{const cur=carOf(s),refund=cur?Math.round(cur.price*(cur.k==='used'?.5:.55)):0,net=c.price-(cur&&cur.k!==c.k?refund:0);return cur&&cur.k===c.k?T(`${c.ko} · 이미 보유 중`,`${c.zh} · 已拥有`):T(`${c.ko}${cur?'로 바꾼다':'를 산다'} · 약 ${won(net)}위안${c.maint?` · 월 유지비 ${won(c.maint)}위안`:''}`,`${cur?'换成':'购买'}${c.zh} · 约${won(net)}元${c.maint?` · 每月用车约${won(c.maint)}元`:''}`)},
        if:s=>{if(yrOf(s)<c.y0)return false;const cur=carOf(s);if(cur&&cur.k===c.k)return false;if(cur&&CARS.indexOf(c)<CARS.indexOf(cur))return false;return true},
        get cashLock(){const s=typeof S!=='undefined'?S:null;if(!s||!s.f)return null;const cur=carOf(s),refund=cur?Math.round(cur.price*(cur.k==='used'?.5:.55)):0,need=Math.round((c.price-refund)*1.2);return cashOf(s)>=need?null:[`현금이 ${won(need)}위안 이상 필요해요 (지금 ${won(cashOf(s))}위안)`,`需要至少${won(need)}元现金（现有${won(cashOf(s))}元）`]},
        run:s=>{buyCar(s,c);stress(s,c.rep>=2?-1:0)},
        r:[c.rep>=2?'주차장에 들어서자 사람들의 시선이 차에 먼저 닿았다. 편안함과 부담이 한꺼번에 따라왔다.':'새 차의 시동을 걸었다. 출퇴근길이 조금 달라졌다.',c.rep>=2?'你驶入停车场，别人的目光先落在了车上。舒适与压力一起跟了上来。':'你发动了新车，上下班的路变得有些不同。']
      })),
      /* 현금이 모자라도 계약금 30%를 내고 나머지를 36개월 할부(월 대출 상환에 합산)로 살 수 있다 */
      ...CARS.filter(c=>['compact','ev','suv','german'].includes(c.k)).map(c=>{
        const netOf=s=>{const cur=carOf(s),refund=cur?Math.round(cur.price*(cur.k==='used'?.5:.55)):0;return c.price-refund};
        return{
          t:s=>{const n=netOf(s),down=Math.round(n*.3),rest=n-down;return T(`${c.ko} · 할부로 산다 (계약금 ${won(down)}위안, 이후 36개월 월 약 ${won(Math.ceil(rest*1.06/36))}위안)`,`${c.zh} · 分期购买（首付${won(down)}元，之后36个月每月约${won(Math.ceil(rest*1.06/36))}元）`)},
          if:s=>{if(yrOf(s)<c.y0)return false;const cur=carOf(s);if(cur&&CARS.indexOf(c)<=CARS.indexOf(cur))return false;const n=netOf(s);return cashOf(s)>=n*.3*1.1&&cashOf(s)<n*1.2&&!((life(s).loan&&life(s).loan.bal)>0)},
          run:s=>{const l=life(s),n=netOf(s),down=Math.round(n*.3),rest=Math.round((n-down)*1.06);pay(s,down);l.hasCar=true;l.carTier=c.k;l.loan=l.loan||{bal:0,pay:0};l.loan.bal+=rest;l.loan.pay+=Math.ceil(rest/36);stress(s,1);if(typeof syncMoney==='function')syncMoney(s)},
          r:['계약서에 서명하고 열쇠를 받았다. 차는 생겼지만 매달 빠져나가는 할부금이 새 숫자로 달력에 붙었다.','你签完合同拿到了钥匙。车是有了，但每月扣款的分期金额也成了日历上新的数字。']
        }
      }),
      {t:s=>{const cur=carOf(s);return cur?T(`지금 타는 ${cur.ko}에 만족한다 · 바꾸지 않는다`,`对现在开的${cur.zh}很满意，不换车`):''},if:s=>!!carOf(s),run:s=>stress(s,0),r:['계산기를 두드려 보니 지금 차로도 충분했다. 새 차 생각을 접고 나니 마음이 한결 가벼워졌다.','算了一笔账，现在这辆车已经够用。不再惦记新车，心里轻松了不少。']},
      {t:s=>{const cur=carOf(s);return cur?T(`보유한 ${cur.ko}를 처분하고 대중교통으로 돌아간다`,`卖掉现有的${cur.zh}，改乘公共交通`):T('이번 달은 차를 사지 않는다','这个月不买车')},run:s=>{const l=life(s),cur=carOf(s);if(cur){const refund=Math.round(cur.price*(cur.k==='used'?.5:.55));pay(s,-refund);l.hasCar=false;l.carTier=null}},r:['차를 정리하고 나니 매달 나가던 비용이 눈에 띄게 줄었다. 대신 약속 장소는 지하철 노선이 정해 줬다.','处理掉车之后，每月的开销明显减少。不过约会地点就由地铁线路来定了。']}]
    })
  );
  /* 차종에 따른 월 유지비를 고정 지출에 더한다 */
  const baseCosts=modernFixedCosts;
  modernFixedCosts=(l,s)=>{const list=baseCosts(l,s);const c=l&&l.hasCar?CARS.find(x=>x.k===(l.carTier||'used')):null;if(c&&c.maint)list.push(['차량 유지비',c.maint]);return list};

  /* ───── 4) 거주지 업그레이드 (월세 단계) ───── */
  const HOMES=[
    {k:'shared',ko:'합숙·룸메이트',zh:'合租',rent:600},{k:'oldtown',ko:'구도심 작은 방',zh:'老城区小房间',rent:1000},
    {k:'studio',ko:'일반 원룸',zh:'普通单间',rent:1800},{k:'city_studio',ko:'도심 역세권 오피스텔',zh:'市中心地铁旁公寓',rent:2800},
    {k:'premium_solo',ko:'고급 풀옵션 임대',zh:'高档精装租赁',rent:4200},
    {k:'riverview',ko:'도심 고층 리버뷰 아파트',zh:'市中心高层江景公寓',rent:9800},
    {k:'villa',ko:'교외 단독 빌라(정원·주차장 포함)',zh:'郊区独栋别墅（含花园与车位）',rent:18000}
  ];
  const idxOf=l=>Math.max(0,HOMES.findIndex(h=>h.k===l.housing));
  const canMove=s=>adult(s)&&!life(s).homeOwned&&!String(life(s).housing||'').startsWith('couple')&&['employed','contract','business'].includes(life(s).jobStatus);
  const move=(s,h)=>{const l=life(s),dep=h.rent*2;pay(s,dep);l.housing=h.k;l.housingFixedRent=h.rent;l.rent=h.rent;l.rentDeposit=dep;l.housingStyle=h.ko;l.housingChoiceResolved=true;stress(s,h.rent>=9800?-2:-1)};
  MODERN.daily.push(
    repeat('ml_housing_upgrade',2011,2024,s=>canMove(s)&&idxOf(life(s))<HOMES.length-1,{
      tz:['지금 사는 집보다 더 좋은 집으로 옮길까?','要不要搬到比现在更好的房子？'],
      t:['거주지 업그레이드','升级居住环境'],
      h:['집은 월세뿐 아니라 통근 시간, 수면의 질, 사생활, 초대할 수 있는 사람의 범위까지 바꾼다. 보증금(월세 2개월분)을 내고 옮기면 이후 월세가 오른다. 금액은 게임용 기본 월세다.','住处改变的不只是房租，还有通勤时间、睡眠质量、隐私，以及能邀请谁来家里。交付押金（两个月租金）搬家后，月租会随之上涨。金额为游戏基础月租。'],
      x:[['계약 갱신 문자가 도착했다. 같은 집에 계속 살지, 조금 더 좋은 곳으로 옮길지 정해야 한다.','收到了续约短信。得决定继续住下去，还是搬到更好一点的地方。']],
      c:[...HOMES.map((h,i)=>({
        t:s=>T(`${h.ko}로 이사한다 · 월 ${won(h.rent)}위안 · 보증금 ${won(h.rent*2)}위안`,`搬到${h.zh} · 月租${won(h.rent)}元 · 押金${won(h.rent*2)}元`),
        if:s=>{const l=life(s);return i>idxOf(l)&&cashOf(s)>=h.rent*2*1.5&&((l.salary||0)>=h.rent*1.6||cashOf(s)>=h.rent*24)},
        run:s=>move(s,h),
        r:[h.rent>=9800?'현관문을 열자 창 가득 도시의 야경이 들어왔다. 집이 사람을 바꾼다는 말이 처음으로 실감이 났다.':'새 집의 열쇠를 받았다. 짐을 풀고 창문을 열자 동네의 공기가 달랐다.',h.rent>=9800?'推开门，整面窗外都是城市的夜景。你有一种房子在改变人的感觉。':'你拿到了新家的钥匙。放好行李、推开窗，街区的空气不一样了。']
      })),{t:T('지금 집에 그대로 산다','继续住在现在的家'),run:s=>stress(s,0),r:['익숙한 집의 불편함이 오히려 안심이 됐다. 다음 계약 때 다시 생각해 보기로 했다.','熟悉的小不便反而让人安心。你决定下次续约时再考虑。']}]
    })
  );
})();
