/* ───── 연인과의 '미래 이야기' · 이주 도시 선택 ─────
   한 번에 한 주제씩 정해 나가는 흐름: 결혼 시기(연표에 표시) → 집 → 도시 → 자산 → 양가 인사.
   다 정하면 fut_done 이 서서 같은 이야기 선택지는 다시 나오지 않는다. */
(()=>{
  window.FOLLOW=window.FOLLOW||{};
  const F=window.FOLLOW;
  const ORDER=['wedding','home','city','money','meet'];
  const fut=s=>s.fut||(s.fut={});
  const life=s=>s.modernLife||(s.modernLife={});
  const yearNow=s=>parseInt(followYear(s),10)||2022;
  const won=n=>Math.round(n).toLocaleString('ko-KR');
  const pInfo=s=>{const P=curP(s),N=P?NM(s,P):['연인','恋人'];return{P,N,NJ:(j)=>N[0]+josa(N[0],j)}};
  const futNext=s=>{const f=fut(s),k=ORDER.find(k=>f[k]==null);if(!k){s.f.add('fut_done');return null}return'fut_'+k};
  const step=(s,key)=>{s._follow=futNext(s);return key};
  const CITIES=[
    {id:'bj',n:['베이징','北京'],hint:['일자리는 가장 많지만 집값·월세가 높다','机会最多，但房价房租也高'],rent:1,fx:{dream:1,money:-1}},
    {id:'sh',n:['상하이','上海'],hint:['외국계·금융 기회가 많고 생활비가 높다','外企与金融机会多，生活成本高'],rent:1.1,fx:{dream:1,money:-1}},
    {id:'sz',n:['선전','深圳'],hint:['IT·하드웨어 일자리와 빠른 성장','科技与硬件岗位多，节奏快'],rent:1.05,fx:{dream:1,hp:-1}},
    {id:'gz',n:['광저우','广州'],hint:['상업이 활발하고 생활비는 베이징보다 낮다','商业氛围浓，生活成本低于北京'],rent:.9,fx:{bond:1}},
    {id:'hz',n:['항저우','杭州'],hint:['인터넷 기업이 많고 환경이 쾌적하다','互联网企业多，环境宜居'],rent:.9,fx:{dream:1}},
    {id:'cd',n:['청두','成都'],hint:['여유로운 생활과 낮은 물가','生活节奏悠闲，物价较低'],rent:.7,fx:{hp:1,bond:1}},
    {id:'wh',n:['우한','武汉'],hint:['대학 도시이고 집값 부담이 적다','高校云集，房价压力小'],rent:.7,fx:{hp:1}},
    {id:'nj',n:['난징','南京'],hint:['교육·연구 기반이 좋고 조용하다','教育科研资源好，安静'],rent:.8,fx:{bond:1}}];
  const cityList=s=>{const o=(s.D.origins||[]).find(x=>x.id===s.p.o);
    return[...CITIES,{id:'home',n:(o&&o.n)||['고향','老家'],hint:['부모님 곁에서 비용을 아끼며 시작한다','回到父母身边，省下开销重新开始'],rent:.5,fx:{bond:1,dream:-1},family:1}]};

  /* 0) 시작: 하나씩 정할지, 미룰지 */
  F.future_talk=s=>{
    const{P,N,NJ}=pInfo(s);if(!P||!s.rel[P])return null;
    if(s.f.has('fut_done'))return null;
    return{id:'future_talk',k:'event',kl:['心动 · 谈未来','연애 · 미래 이야기'],t:['구체적으로 말해 보기','把话说开'],
     h:['중국에서 결혼 이야기는 보통 \'见家长(양가 부모님 인사)\'과 \'차이리(彩礼, 예물·지참금)\', \'婚房(신혼집)\' 문제로 이어진다. 이 세 가지를 먼저 맞춰 보는 커플이 많다.','在中国，谈婚论嫁往往绕不开“见家长”“彩礼”和“婚房”。很多情侣会先把这三件事谈拢。'],
     x:[[`${N[0]+josa(N[0],'와')} 마주 앉았다. 막연히 "언젠가"라고만 하던 이야기를, 이번에는 날짜와 숫자를 넣어 꺼내야 한다. 결혼 시기, 집, 사는 도시, 돈 관리, 양가 인사까지 순서대로 하나씩 정해 보기로 한다.`,`和${N[1]}面对面坐下。以前只含糊说“总有一天”，这一次得把日期和数字都摆上桌。你们打算按顺序，一件一件定下来：婚期、房子、城市、钱怎么管、见父母。`]],
     c:[
      {t:['하나씩 차근차근 정해 본다','一件一件，慢慢定下来'],fx:{dream:1},run:x=>{x._follow=futNext(x)},r:['"그럼 제일 먼저 날짜부터 얘기하자." 둘은 휴대폰 메모장을 열고 이야기를 시작했다.','“那就先从日期说起吧。”两人打开手机备忘录，开始谈。']},
      {t:['아직은 이르다며 일 년 뒤에 다시 이야기하기로 한다','说现在还早，约好一年后再谈'],fx:{hp:1},run:x=>{x.futLaterAt=x.anc},r:['둘은 "일 년 뒤 오늘"을 휴대폰 일정에 넣었다. 급할 것 없다는 말이 서로에게 안도가 되었다.','两人把“一年后的今天”记进了手机日程。不必着急这句话，让彼此都松了口气。']}]}};

  /* 1) 결혼 시기 → 연표에 표시 */
  F.fut_wedding=s=>{
    const{P,N,NJ}=pInfo(s),y=yearNow(s);
    const opts=[1,2,3].map(d=>y+d).filter(v=>v<=2024);
    const mk=(yr,label,zl,r,zr,fx)=>({t:[`${label} · ${yr}년`,`${zl} · ${yr}年`],fx,run:x=>{fut(x).wedding=yr;x.f.add('fut_marry');step(x)},r:[r,zr]});
    const c=[];
    if(opts.includes(y+1))c.push(mk(y+1,'내년에 올린다','明年办',`${NJ('는')} 잠깐 놀라더니 웃으며 달력을 꺼냈다. "그럼 올해는 정신없겠다." 달력의 ${y+1}년 칸에 작게 하트가 그려졌다.`,`${N[1]}愣了一下，笑着拿出日历：“那今年可有的忙了。”日历${y+1}年那一页，被画上了一个小小的爱心。`,{dream:1,bond:2,money:-1}));
    if(opts.includes(y+2))c.push(mk(y+2,'내후년에 올린다','后年办',`"그럼 그때까지 우리 열심히 모아 보자." ${NJ('는')} 달력의 ${y+2}년을 손가락으로 짚었다.`,`“那咱们就好好攒钱，等到那时候。”${N[1]}用手指点了点日历上的${y+2}年。`,{dream:1,bond:1}));
    if(opts.includes(y+3))c.push(mk(y+3,'3년 뒤쯤으로 잡는다','定在三年后',`서두르지 않고 ${y+3}년으로 정했다. 대신 그 사이 둘이 이루고 싶은 목표를 하나씩 적어 두었다.`,`没有着急，定在了${y+3}年。作为交换，两人把这几年各自想达成的目标一条条写了下来。`,{dream:1,hp:1}));
    c.push({t:['올해 안에 혼인신고부터 하고 식은 천천히 올린다','今年先领证，婚礼慢慢办'],fx:{bond:2,money:-1},run:x=>{fut(x).wedding=y;x.f.add('fut_marry');step(x)},r:[`${NJ('는')} "신고부터 하면 마음이 놓일 것 같아"라고 했다. 둘은 서류를 챙겨 구청 일정을 잡았다.`,`${N[1]}说：“先领证的话，心里会踏实些。”两人整理好材料，约了民政局的时间。`]});
    return{id:'fut_wedding',k:'event',kl:['婚期 · 일정 정하기','미래 이야기 1 · 결혼 시기'],t:['결혼 시기 정하기','把婚期定下来'],
     h:['중국에서는 혼인신고(领证)와 결혼식(婚礼)을 따로 하는 경우가 많다. 날짜는 양가 사정과 길일, 예산을 함께 보고 정한다.','在中国，领证和办婚礼常常分开进行。日期要综合双方家庭情况、吉日和预算来定。'],
     x:[[`${NJ('와')} 먼저 결혼 시기를 정한다. 정해진 날짜는 화면 위쪽 연표에 표시된다.`,`先和${N[1]}定下婚期。定下的日期会标在页面上方的时间轴上。`]],c}};

  /* 2) 집 */
  F.fut_home=s=>{
    const{P,N,NJ}=pInfo(s),l=life(s),owned=!!l.homeOwned,together=l.cohabitation==='together',rent=l.rent||0;
    const set=(x,k,fn)=>{fut(x).home=k;if(fn)fn(life(x));step(x)};
    const c=owned?[
      {t:['지금 사는 집을 신혼집으로 꾸민다','把现在住的房子布置成婚房'],fx:{cash:-3000,bond:2},run:x=>set(x,'own_current',L=>{L.coupleHousingResolved=true}),r:[`${NJ('와')} 함께 도배와 가구를 새로 골랐다. 이미 내 이름으로 된 집이라 계약 걱정은 없었다.`,`你和${N[1]}一起挑了墙纸和家具。房子本来就在你名下，不用担心合同的事。`]},
      {t:['더 넓은 집으로 갈아타기 위해 매도와 재구매를 알아본다','为换大一点的房子，打听卖旧买新的事'],fx:{dream:1},run:x=>set(x,'own_upgrade',L=>{L.homeSalePrompted=false;L.coupleHousingResolved=true}),r:['집을 팔고 더 큰 집을 사는 데는 시간이 걸린다. 둘은 일단 시세와 대출 한도를 정리해 보기로 했다.','卖旧买新需要时间。两人先把行情和贷款额度理一理。']},
      {t:['집은 그대로 두고 신혼은 전세·월세로 따로 시작한다','房子先留着，婚后另租房子住'],fx:{cash:-2400,money:-1},run:x=>set(x,'own_rent_new',L=>{L.rent=(L.rent||0)+1200;L.coupleHousingResolved=true}),r:['내 집은 두고 둘이 살 집은 새로 구했다. 매달 나가는 돈은 늘었지만 선택지는 넓어졌다.','自己的房子留着，另外租了两人住的房子。每月开销多了，选择却更宽了。']}
    ]:[
      {t:['자가 구입을 목표로 계약금부터 모은다','以买房为目标，先攒首付'],fx:{dream:1,money:-1},run:x=>set(x,'buy_goal',L=>{L.saveRate=.3;L.coupleHousingResolved=true}),r:['저축 비율을 30%로 올렸다. 둘이 같이 보면 "5년 안에 계약금"이라는 목표가 조금 현실처럼 느껴졌다.','存款比例提到了30%。两人一起看，“五年内凑齐首付”这个目标就显得真实了些。']},
      {t:[together?'함께 사는 지금 집을 신혼집으로 계속 쓴다':'지금 사는 집을 신혼집으로 계속 임차한다',together?'把现在同住的房子继续当婚房':'继续租现在住的房子当婚房'],fx:{bond:1},run:x=>set(x,'rent_current',L=>{L.coupleHousingResolved=true}),r:[`월세 ${won(rent)}위안은 그대로다. 대신 집주인과 계약 기간부터 확인해 두었다.`,`房租${won(rent)}元不变。不过你们先去跟房东确认了合同期限。`]},
      {t:['신혼집으로 더 넓은 집을 새로 임차한다 · 월세 +1,200위안','新租一套更宽敞的房子当婚房 · 月租+1200元'],fx:{cash:-2400,bond:1,money:-1},run:x=>set(x,'rent_new',L=>{L.rent=(L.rent||0)+1200;L.coupleHousingResolved=true}),r:['넓은 거실과 작은 서재가 있는 집을 계약했다. 보증금과 이사 비용이 한꺼번에 나갔다.','签下了有宽敞客厅和小书房的房子。押金和搬家费一下子都花出去了。']},
      {t:['부모님 집에서 신혼을 시작하며 비용을 아낀다','婚后先住父母家，节省开销'],fx:{cash:0,bond:-1,money:1},run:x=>set(x,'with_parents',L=>{L.housing='family';L.rent=0;L.coupleHousingResolved=true}),r:['월세는 사라졌지만 생활 방식을 맞추는 데 시간이 걸릴 것이다. 두 사람은 서로의 사생활 기준부터 이야기해 보기로 했다.','房租没了，但磨合生活习惯需要时间。两人决定先把各自的隐私底线说清楚。']}];
    return{id:'fut_home',k:'event',kl:['婚房 · 집 정하기','미래 이야기 2 · 집'],t:['신혼집 정하기','婚房怎么定'],
     h:['중국에서는 결혼 전 집 문제가 가장 큰 이슈가 되기도 한다. 자가 구입 여부, 명의, 계약금 분담을 미리 이야기해 두는 편이 오해를 줄인다.','在中国，婚前房子往往是最大的议题。是否买房、房产证写谁的名字、首付怎么分担，提前说开可以少很多误会。'],
     x:[[owned?`내 이름으로 된 집이 이미 있다. ${NJ('와')} 그 집을 신혼집으로 쓸지, 새 집을 구할지 이야기한다.`:`${together?'지금은 함께 살고 있다. ':'각자 지내는 중이다. '}${NJ('와')} 신혼집을 어떻게 마련할지 이야기한다. 지금 월세는 ${won(rent)}위안이다.`,owned?`你名下已经有房子。和${N[1]}商量，是把它当婚房，还是另找新家。`:`${together?'你们现在住在一起。':'你们现在各住各的。'}和${N[1]}商量婚房怎么解决。现在的房租是${won(rent)}元。`]],c}};

  /* 3) 도시 — 이주 장면에서도 같은 카드를 쓴다 */
  F.fut_city=s=>{
    const{P,N,NJ}=pInfo(s),l=life(s),from=s._cityFrom||'talk',together=l.cohabitation==='together';
    /* 지금 사는 도시: 이주할 때는 목록에서 빼고, 앞날을 이야기할 때는 '계속 산다'로 바꾼다(월세·직장 그대로) */
    const here=residentCity(s).id,at=ct=>ct.family?['고향','老家']:ct.n,stay=ct=>({t:[`지금 사는 ${at(ct)[0]}에서 계속 산다`,`继续留在现在住的${at(ct)[1]}`],fx:{bond:1},
      run:x=>{fut(x).city=ct.n[0];x.f.add('fut_city');x._cityFrom=null;x._follow=futNext(x)},
      r:[`둘 다 익숙한 ${at(ct)[0]}에 남기로 했다. 일자리와 집은 그대로 두고 다음 이야기로 넘어갔다.`,`两人决定留在熟悉的${at(ct)[1]}。工作和住处都不变，接着商量下一件事。`]});
    const c=cityList(s).filter(ct=>from!=='move'||ct.id!==here).map(ct=>ct.id===here?stay(ct):({t:[`${ct.n[0]} · ${ct.hint[0]}`,`${ct.n[1]} · ${ct.hint[1]}`],fx:ct.fx,rel:ct.family&&s.rel.family?{family:1}:undefined,
      run:x=>{const L=life(x);if(typeof relocQueue==='function')relocQueue(x,ct);fut(x).city=ct.n[0];L.moveCity=ct.n[0];L.moveCityId=ct.id;x.f.add('fut_city');
        if(L.housing&&L.housing!=='owned'&&L.rent>0)L.rent=Math.max(0,Math.round(L.rent*ct.rent/100)*100);
        if(ct.family&&L.housing!=='owned'){L.housing='family';L.rent=0}
        x._cityFrom=null;x._follow=from==='talk'?futNext(x):null},
      r:[`${ct.n[0]}로 가기로 했다. ${together?'함께 사는 집부터 다시 알아봐야 한다.':'서로의 일자리와 집을 각자 알아보기로 했다.'}`,`决定去${ct.n[1]}。${together?'得先重新找一起住的房子。':'你们决定各自去找工作和住处。'}`]}));
    return{id:'fut_city',k:'event',kl:['城市 · 어디서 살까','미래 이야기 3 · 도시'],t:['어느 도시로 갈까','去哪座城市'],
     h:['중국에서는 도시 등급(一线·新一线)에 따라 월세, 연봉, 호구(户口) 조건이 크게 다르다. 연인과 함께 정할 때는 일자리와 집값, 가족과의 거리를 같이 따져야 한다.','在中国，不同级别的城市（一线、新一线）在房租、薪资和户口条件上差别很大。和恋人一起选择时，要同时考虑工作、房价以及与家人的距离。'],
     x:[[from==='move'?`${NJ('와')} 함께 이주하기로 했다. 어느 도시로 갈까. ${together?'지금 함께 살고 있어서 집과 짐부터 같이 정리해야 한다.':'지금은 따로 지내고 있다.'}`:`${NJ('와')} 앞으로 살 도시를 정한다. ${together?'지금 함께 살고 있어서 이사도 같이 해야 한다.':'지금은 따로 지내고 있다.'}`,
        from==='move'?`决定和${N[1]}一起搬走。去哪座城市呢？${together?'你们现在住在一起，房子和行李得一起收拾。':'你们现在各住各的。'}`:`和${N[1]}商量以后在哪座城市生活。${together?'你们现在住在一起，搬家也得一起。':'你们现在各住各的。'}`]],c}};

  /* 4) 돈 관리 — 동거·자산 합치기 */
  F.fut_money=s=>{
    const{P,N,NJ}=pInfo(s),l=life(s),together=l.cohabitation==='together';
    const set=(x,k)=>{fut(x).money=k;life(x).assetMerge=k;step(x)};
    return{id:'fut_money',k:'event',kl:['钱 · 돈 관리','미래 이야기 4 · 돈 관리'],t:['돈은 어떻게 관리할까','钱怎么管'],
     h:['중국의 신혼부부는 생활비를 담당하는 공동 계좌를 따로 만들거나, 한쪽이 가계를 총괄하는 경우가 많다. 집 명의와 부채 책임까지 이야기해 두면 훗날 다툼이 줄어든다.','中国的新婚夫妻常常另设一个共同账户负责家庭开销，或由一方统管。把房产名义和负债责任提前说清楚，日后能少很多争执。'],
     x:[[`${together?'이미 함께 살고 있어 생활비가 자연스럽게 섞여 있다. ':'아직 각자 쓰는 돈이 따로다. '}${NJ('와')} 결혼 뒤 돈을 어떻게 관리할지 이야기한다. 내 저축은 ${won(l.savings||0)}위안, 빚은 ${won(l.debt||0)}위안이다.`,`${together?'你们已经住在一起，开销自然混在了一起。':'你们现在各管各的钱。'}和${N[1]}商量婚后钱怎么管。你的存款是${won(l.savings||0)}元，负债${won(l.debt||0)}元。`]],
     c:[
      {t:['저축과 빚까지 모두 합쳐 하나의 가계로 관리한다','存款和负债全部合并，当一个家来管'],fx:{bond:2,money:-1},rel:{[P]:2},trust:1,run:x=>set(x,'all'),r:['통장을 하나로 합치는 날, 서로의 잔고를 처음 솔직하게 보여 주었다. 숫자보다 신뢰를 건네는 느낌이었다.','合并账户那天，两人第一次坦诚地给对方看了余额。比起数字，更像是在交付信任。']},
      {t:['생활비 공동 계좌만 만들고 나머지는 각자 관리한다','只开一个生活费共同账户，其余各自管理'],fx:{bond:1},rel:{[P]:1},run:x=>set(x,'joint'),r:['매달 같은 금액을 공동 계좌에 넣기로 했다. 서로의 자유는 지키면서 생활비 다툼은 줄일 수 있다.','约定每月往共同账户存同样的钱。既保留各自的自由，又能减少生活费上的争执。']},
      {t:['당분간은 각자 관리하고 큰 지출만 같이 의논한다','暂时各管各的，大额支出再一起商量'],fx:{hp:1},run:x=>set(x,'separate'),r:['부담은 적지만 큰 지출이 생길 때마다 대화가 필요하다. 둘은 "10,000위안이 넘는 건 꼭 상의하기"라고 정했다.','压力小一些，但每遇到大额支出都得沟通。两人约定：超过一万元的花销一定要商量。']}]}};

  /* 5) 양가 인사 */
  F.fut_meet=s=>{
    const{P,N,NJ}=pInfo(s);
    const set=(x,k)=>{fut(x).meet=k;x.f.add('fut_meet');x.f.add('fut_done');step(x)};
    return{id:'fut_meet',k:'event',kl:['见家长 · 양가 인사','미래 이야기 5 · 양가 인사'],t:['양가 부모님 인사','见家长'],
     h:['중국에서는 결혼 전 양가 부모님이 만나는 \'见家长\' 자리가 매우 중요하다. 장소와 순서, 예물(彩礼) 이야기가 이 자리에서 오가기도 한다.','在中国，婚前双方父母见面的“见家长”非常重要。地点、顺序，甚至彩礼的话题，常常会在这顿饭上提起。'],
     x:[[`마지막으로 양가 부모님께 인사드리는 방법을 정한다. ${NJ('는')} 조금 긴장한 얼굴이다.`,`最后商量怎么安排双方父母见面。${N[1]}看起来有点紧张。`]],
     c:[
      {t:['양가 부모님을 한 자리에 모셔 식사를 한다','把双方父母请到一起吃顿饭'],fx:{bond:1,money:-1},rel:{[P]:2,family:1},run:x=>set(x,'together'),r:['"우리 엄마가 제일 좋아할 거야." 첫 만남은 어색했지만, 후식이 나올 무렵 부모님끼리 고향 이야기로 웃고 있었다.','“我妈肯定最喜欢。”第一次见面有些拘谨，可到上甜点时，两边父母已经聊着家乡的事笑起来了。']},
      {t:['한쪽씩 따로 찾아뵙고 천천히 인사드린다','分别登门拜访，慢慢认识'],fx:{bond:1,hp:-1},rel:{[P]:1,family:1},run:x=>set(x,'separate'),r:['선물은 같이 골랐고, 두 번의 방문이 모두 길게 이어졌다. 힘들었지만 마음은 한결 단단해졌다.','礼物是一起挑的，两次拜访都聊了很久。虽然累，心却更踏实了。']},
      {t:['결혼 시기를 정한 뒤로 미루고 일단 전화로만 인사한다','等婚期定了再说，先电话问候'],fx:{dream:1},run:x=>set(x,'phone'),r:['전화 목소리로 먼저 인사했다. 얼굴을 보는 자리는 조금 더 준비한 뒤에 하기로 했다.','先通过电话问了好。见面的饭局，等准备得更充分些再安排。']}]}};

  /* 이주 장면: '함께 이주' → 도시 선택 */
  const ev=(typeof G!=='undefined'&&G.modern&&G.modern.inter||[]).find(e=>e.id==='BJ_partner_city_choice');
  if(ev){const mk=ev.make;ev.make=s=>{const c=mk(s);c.c=c.c.map(o=>/一起搬去新的城市/.test(o.t[1])?{...o,run:x=>{o.run(x);x._cityFrom='move';x._follow='fut_city'}}:o);return c}}
})();
