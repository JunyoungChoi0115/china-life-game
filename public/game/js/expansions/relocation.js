/* ═══ expansions/relocation.js · 도시 이주 처리 ═══
 * 현대극. 도시를 옮기는 선택(연인과 함께 이주 · 장거리 연애 해소 등)이 relocQueue 로 들어오면:
 *  - 먼 곳(약 400km 이상): 자가 주택은 처분하고, 직장은 회사와 협의(BJ_reloc_company)로 바꾼다.
 *  - 가까운 곳(약 400km 미만): 자가용이 있으면 직장은 그대로 두고 통근한다 → 체력이 서서히 깎인다.
 *    자가용이 없으면 먼 곳과 같이 회사와 협의한다.
 * 거주 도시 변경은 호출한 쪽(future_plan·modern_life)이 이어서 moveCityId 로 처리한다.
 */
(()=>{
  const XY={bj:[116.4,39.9],sh:[121.5,31.2],sz:[114.1,22.5],gz:[113.3,23.1],hz:[120.2,30.3],cd:[104.1,30.7],wh:[114.3,30.6],nj:[118.8,32.1]};
  const km=(a,b)=>{if(!XY[a]||!XY[b])return 9999;const R=6371,d=Math.PI/180,[x1,y1]=XY[a],[x2,y2]=XY[b],h=Math.sin((y2-y1)*d/2)**2+Math.cos(y1*d)*Math.cos(y2*d)*Math.sin((x2-x1)*d/2)**2;return 2*R*Math.asin(Math.sqrt(h))};
  const yr=s=>+((s.D.scenes[s.i]||{}).y||0);
  const NOTE_ID='BJ_reloc_notice',HP_EVERY=4,HP_FLOOR=2;
  const life=s=>s.modernLife||(s.modernLife={});
  const hasJob=l=>['employed','contract'].includes(l.jobStatus);
  const won=n=>Math.round(Number(n)||0).toLocaleString('en-US');

  /* 자가 주택 매도(시세의 97%, 남은 대출 정산) — ml_home_sale 의 '현재 시세로 매도'와 같은 계산 */
  const sellHome=s=>{
    const l=s.modernLife;if(!l||!l.homeOwned)return null;
    const value=Number(l.homeValue||l.homePurchasePrice||360000),loan=Number(l.mortgageBalance||((l.mortgageMonths||0)*1000));
    const fee=Math.round(value*.03),net=Math.round(value*.97)-loan;
    if(net>=0)s.cash=(Number(s.cash)||0)+net;else l.debt=(l.debt||0)+Math.abs(net);
    l.lastHomeSale={value,loan,fee,proceeds:Math.max(0,net)};
    l.homeOwned=false;l.homeSaleCount=(l.homeSaleCount||0)+1;l.homeSalePrompted=true;l.housing='solo';l.rent=2200;
    l.mortgage=0;l.mortgageMonths=0;l.mortgageBalance=0;l.mortgagePrincipalMonthly=0;l.homeValue=0;l.homeType=null;
    if(typeof syncMoney==='function')syncMoney(s);
    return l.lastHomeSale;
  };

  window.relocQueue=(s,to)=>{
    const l=s&&s.modernLife;if(!l||!to||!to.id)return;
    const from=residentCity(s);if(from.id===to.id)return;
    const far=km(from.id,to.id)>=400,car=!!l.hasCar;
    const note={from:{id:from.id,n:from.n},to:{id:to.id,n:to.n},yr:yr(s),far};
    note.sale=sellHome(s);
    if(hasJob(l)){
      if(far||!car){
        l.relocPending={from:note.from,to:note.to,yr:note.yr};note.job='talk';
        if(s.fired)s.fired.delete('BJ_reloc_company');
      }else{
        l.commute={mode:'car',fromId:from.id,from:from.n,toId:to.id,to:to.n,m:0};note.job='commute';
      }
    }
    l.relocNote=note;if(s.fired)s.fired.delete(NOTE_ID);
  };

  /* 통근 중이면 몇 달에 한 번씩 체력이 조금 깎인다 */
  const baseEnd=modernLifePeriodEnd;
  modernLifePeriodEnd=(s,reason,fx)=>{
    const before=s&&s.modernLife&&s.modernLife.lastSettledAnc,result=baseEnd(s,reason,fx),l=s&&s.modernLife;
    if(l&&l.started){const cid=residentCity(s).id;if(l.housingCityId===undefined)l.housingCityId=cid;else if(l.housingCityId!==cid)cityMoved(s)}
    if(!l||!l.commute||l.lastSettledAnc===before)return result;
    if(residentCity(s).id!==l.commute.toId||!hasJob(l)){l.commute=null;return result}
    l.commute.m=(l.commute.m||0)+1;
    if(l.commute.m%HP_EVERY===0&&s.v&&'hp'in s.v&&s.v.hp>HP_FLOOR){s.v.hp=Math.max(HP_FLOOR,s.v.hp-1);l.commute.hpLost=(l.commute.hpLost||0)+1}
    return result;
  };

  /* 도시가 바뀌면 새 도시에서 집을 다시 구한다.
     월세 보증금은 돌려받고, 연인과 함께 옮기면 함께 살 집, 혼자면 독립 주거 선택이 다시 열린다. */
  const cityMoved=s=>{
    const l=s.modernLife;if(!l||!l.started)return;
    l.housingCityId=residentCity(s).id;
    if(l.homeOwned||String(l.housing||'')==='family'||(typeof livesWithParents==='function'&&livesWithParents(s)))return;
    const dep=Number(l.rentDeposit)||0;
    if(dep>0){s.cash=(Number(s.cash)||0)+dep;l.rentDeposit=0;l.lastDepositRefund=dep;if(typeof syncMoney==='function')syncMoney(s)}
    const couple=String(l.housing||'').startsWith('couple'),together=l.cohabitation==='together'&&!s.ldr&&!!(typeof curP==='function'&&curP(s));
    if(couple&&together){l.coupleHousingResolved=false;l.cohabSplit=null}
    else{
      if(couple){l.housing='solo';l.coupleHousingResolved=false;if(l.cohabitation==='together')l.cohabitation='separate';l.cohabSplit=null}
      l.housingChoiceResolved=false;
    }
    l.housingMoveYr=yr(s);
  };

  const notice=EV(NOTE_ID,2010,2024,s=>{const l=s.modernLife;return s.g==='modern'&&!!l&&!!l.relocNote&&yr(s)-l.relocNote.yr<=1},s=>{
    const l=s.modernLife,n=l.relocNote,sale=n.sale;
    const ko=[`${n.from.n[0]}에서 ${n.to.n[0]}${josa(n.to.n[0],'로')} 생활 기반을 옮기게 됐다.`],zh=[`生活要从${n.from.n[1]}搬到${n.to.n[1]}了。`];
    if(sale){ko.push(`${n.far?'먼 도시라 ':''}살던 집은 처분했다. 시세 ${won(sale.value)}위안에서 거래 비용 ${won(sale.fee)}위안과 남은 대출 ${won(sale.loan)}위안을 정산하고 ${won(sale.proceeds)}위안을 현금으로 확보했다.`);zh.push(`原来的房子已出售。按市价${won(sale.value)}元，扣除交易费${won(sale.fee)}元和剩余房贷${won(sale.loan)}元后，${won(sale.proceeds)}元转为现金。`)}
    if(n.job==='talk'){ko.push(n.far?'거리가 멀어 지금 회사를 그대로 다닐 수는 없다. 팀장과 직장 문제를 먼저 협의해야 한다.':'가까운 도시지만 타고 다닐 자가용이 없어 통근이 어렵다. 팀장과 직장 문제를 먼저 협의해야 한다.');zh.push(n.far?'距离太远，没法继续在现在的公司上班，需要先和组长谈工作的事。':'虽是邻近城市，但没有自驾车，通勤很困难，需要先和组长谈工作的事。')}
    else if(n.job==='commute'){ko.push('가까운 도시라 직장은 그대로 두고 자가용으로 출퇴근하기로 했다. 매일 오가는 길이 쌓이면 체력이 서서히 줄어든다.');zh.push('距离不远，工作保持不变，你决定开车通勤。日复一日的奔波，会让体力慢慢下降。')}
    else{ko.push('앞으로 이 도시에서 새 생활을 꾸려 간다.');zh.push('今后，你将在这座城市重新安排生活。')}
    return{k:'event',kl:['搬家 · 이주','이주 · 달라지는 생활'],t:['새 도시로 옮긴다','搬到新的城市'],
      h:['중국에서는 도시가 바뀌면 집, 직장, 호구(户口)와 사회보험이 한꺼번에 영향을 받는다. 거리가 멀면 통근이 불가능하고, 가까워도 매일 오가는 피로가 쌓인다.','在中国，换城市意味着住房、工作、户口和社保都会受到影响。距离远就无法通勤，距离近也会积累每日奔波的疲劳。'],
      x:[[ko.join(' '),zh.join('')]],
      c:[{t:['짐을 꾸려 새 도시로 떠난다','收拾行李，前往新的城市'],run:x=>{x.modernLife.relocNote=null},r:['이삿짐 차가 떠나는 것을 한참 바라보았다. 익숙한 풍경은 이제 기억 속으로 들어갔다.','你望着搬家车远去，看了很久。熟悉的街景，从此只留在记忆里。']}]};
  });
  if(typeof G!=='undefined'&&G.modern&&G.modern.inter)G.modern.inter.unshift(notice);

  /* ───── 동거 중 돈 문제 ───── */
  const T=(a,b)=>[a,b];
  const together=s=>{const l=s.modernLife;return s.g==='modern'&&STAGE(s)==='ad'&&!!l&&l.started&&l.cohabitation==='together'&&String(l.housing||'').startsWith('couple')&&!s.ldr&&!!curP(s)};
  const rel=(x,n)=>{const P=curP(x);if(P&&typeof addRelPts==='function')addRelPts(x,P,n)};
  const split=DE('EX_cohab_split',2014,2024,s=>together(s)&&!s.modernLife.cohabSplit,{
    tz:['함께 살면서 월세와 생활비를 어떻게 나눌지 이야기했다','同居后，你们谈起房租和生活费怎么分'],
    t:['동거 · 생활비 분담','同居 · 生活费分摊'],
    h:['중국의 동거 커플은 월세(房租)와 공과금, 장보기 비용을 앱으로 정산하거나 공동 통장을 만들어 쓰는 경우가 많다. 처음에 기준을 정해 두지 않으면 사소한 지출이 다툼으로 번지기 쉽다. 금액 변화는 게임용 단순화 수치다.','在中国，同居情侣常用手机软件记账AA，或开共同账户付房租、水电和买菜钱。一开始不定好规则，小额开销很容易变成争执。金额变化为游戏简化数值。'],
    x:[['한 달이 지나자 월세 이체, 관리비, 배달비, 장보기 영수증이 쌓이기 시작했다. 누가 얼마를 냈는지 모호해지기 전에 기준을 정하기로 했다.','一个月下来，房租、物业费、外卖和买菜小票越积越多。你们决定在账目变模糊之前，先定下规矩。']],
    c:[
      {t:T('월세·공과금·생활비를 반반 나눈다','房租、水电和生活费对半分'),fx:{bond:1},run:x=>{life(x).cohabSplit='equal';rel(x,1)},r:T('계산은 가장 단순하고 공평했다. 영수증 정산 앱에 둘의 이름이 나란히 올라갔다.','算法最简单，也最公平。记账软件上，两个人的名字并排出现。')},
      {t:T('소득 차이를 고려해 비율로 나눈다','按收入比例分摊'),fx:{bond:1,money:1},run:x=>{life(x).cohabSplit='ratio';rel(x,1)},r:T('수입이 적은 쪽의 부담이 줄었다. 대신 매달 비율을 다시 계산하는 일이 생겼다.','收入较少的一方压力小了些，但每个月都要重新算一次比例。')},
      {t:T('내가 월세를 더 내고, 상대는 생활비를 맡는다 · 월세 +500위안','我多出房租，对方负责日常开销 · 房租+500元'),fx:{bond:2},run:x=>{const l=life(x);l.cohabSplit='me_more';l.rent=(Number(l.rent)||0)+500;rel(x,2)},r:T('상대는 고마워했지만, 매달 내 몫의 월세가 조금 늘어났다.','对方很感激，不过我每月的房租份额多了一点。')},
      {t:T('돈은 각자 알아서 쓰고 따로 정산하지 않는다','各花各的，不另外结算'),fx:{bond:-1},run:x=>{life(x).cohabSplit='loose'},r:T('편해 보였지만 누가 무엇을 샀는지 불분명한 일이 하나둘 생겼다.','看似省事，但谁买了什么渐渐说不清了。')}
    ]
  });
  split.side=true;
  const crunch=DE('EX_cohab_money_talk',2014,2024,s=>together(s)&&!!s.modernLife.cohabSplit&&((Number(s.cash)||0)<6000||(Number(s.modernLife.debt)||0)>0)&&(s.modernLife.cohabMoneyYr||0)<yr(s),{
    tz:['생활비가 빠듯해 연인과 돈 이야기를 하게 됐다','手头紧，你和伴侣谈起了钱的事'],
    t:['동거 · 돈 문제','同居 · 钱的问题'],
    h:['동거는 마음의 거리만 좁히는 것이 아니라 지출을 한 집에서 함께 감당하는 일이다. 어느 한쪽의 수입이 줄거나 예상치 못한 지출이 생기면 이전에 정한 분담 방식이 시험대에 오른다.','同居不只是拉近感情，也是在一个屋檐下共同承担开销。一方收入减少或出现意外支出时，先前约定的分摊方式就会受到考验。'],
    x:[['이번 달은 월세와 생활비를 내고 나니 통장에 남은 돈이 거의 없다. 연인도 눈치를 채고 있었다.','这个月交完房租和生活费，账户几乎见底。伴侣也察觉到了。']],
    c:[
      {t:T('솔직하게 사정을 말하고 이번 달 생활비를 조금 더 내달라고 부탁한다 · +2,000위안','坦白情况，请对方这个月多承担一点 · +2000元'),fx:{cash:2000,bond:-1},run:x=>{life(x).cohabMoneyYr=yr(x);rel(x,-1)},r:T('연인은 말없이 이체해 주었다. 고마웠지만 자존심이 조금 상했다. 다음 달에 갚겠다고 약속했다.','对方默默转了账。你很感激，也有点伤自尊，并约定下个月还。')},
      {t:T('지출 내역을 함께 펼쳐 놓고 줄일 것부터 정한다','把开销摊开来，一起决定先省哪些'),fx:{cash:400,bond:1},run:x=>{life(x).cohabMoneyYr=yr(x);rel(x,1)},r:T('배달과 구독 서비스를 줄이기로 했다. 불편했지만 같은 목표가 생겼다는 느낌이 들었다.','你们决定少点外卖、退掉几项订阅。有点不方便，却也多了一个共同目标。')},
      {t:T('말을 아끼고 혼자 해결하려 한다','什么也不说，自己想办法'),fx:{hp:-1,bond:-1},run:x=>{life(x).cohabMoneyYr=yr(x);const l=life(x);l.stress=(Number(l.stress)||0)+1},r:T('티를 내지 않으려 했지만 식탁 위의 분위기는 조금씩 가라앉았다.','你努力不表现出来，但餐桌上的气氛还是一点点沉了下去。')}
    ]
  });
  crunch.repeat=true;crunch.side=true;
  MODERN.daily.push(split,crunch);
})();
