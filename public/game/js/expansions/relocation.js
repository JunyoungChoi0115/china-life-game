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
    if(!l||!l.commute||l.lastSettledAnc===before)return result;
    if(residentCity(s).id!==l.commute.toId||!hasJob(l)){l.commute=null;return result}
    l.commute.m=(l.commute.m||0)+1;
    if(l.commute.m%HP_EVERY===0&&s.v&&'hp'in s.v&&s.v.hp>HP_FLOOR){s.v.hp=Math.max(HP_FLOOR,s.v.hp-1);l.commute.hpLost=(l.commute.hpLost||0)+1}
    return result;
  };

  const notice=EV(NOTE_ID,2010,2024,s=>{const l=s.modernLife;return s.g==='modern'&&!!l&&!!l.relocNote&&yr(s)-l.relocNote.yr<=1},s=>{
    const l=s.modernLife,n=l.relocNote,sale=n.sale;
    const ko=[`${n.from.n[0]}에서 ${n.to.n[0]}로 생활 기반을 옮기게 됐다.`],zh=[`生活要从${n.from.n[1]}搬到${n.to.n[1]}了。`];
    if(sale){ko.push(`${n.far?'먼 도시라 ':''}살던 집은 처분했다. 시세 ${won(sale.value)}위안에서 거래 비용 ${won(sale.fee)}위안과 남은 대출 ${won(sale.loan)}위안을 정산하고 ${won(sale.proceeds)}위안을 현금으로 확보했다.`);zh.push(`原来的房子已出售。按市价${won(sale.value)}元，扣除交易费${won(sale.fee)}元和剩余房贷${won(sale.loan)}元后，${won(sale.proceeds)}元转为现金。`)}
    if(n.job==='talk'){ko.push(n.far?'거리가 멀어 지금 회사를 그대로 다닐 수는 없다. 팀장과 직장 문제를 먼저 협의해야 한다.':'가까운 도시지만 타고 다닐 자가용이 없어 통근이 어렵다. 팀장과 직장 문제를 먼저 협의해야 한다.');zh.push(n.far?'距离太远，没法继续在现在的公司上班，需要先和组长谈工作的事。':'虽是邻近城市，但没有自驾车，通勤很困难，需要先和组长谈工作的事。')}
    else if(n.job==='commute'){ko.push('가까운 도시라 직장은 그대로 두고 자가용으로 출퇴근하기로 했다. 매일 오가는 길이 쌓이면 체력이 서서히 줄어든다.');zh.push('距离不远，工作保持不变，你决定开车通勤。日复一日的奔波，会让体力慢慢下降。')}
    else{ko.push('앞으로 이 도시에서 새 생활을 꾸려 간다.');zh.push('今后，你将在这座城市重新安排生活。')}
    return{k:'event',kl:['搬家 · 이주','이주 · 달라지는 생활'],t:['搬到新的城市','새 도시로 옮긴다'],
      h:['중국에서는 도시가 바뀌면 집, 직장, 호구(户口)와 사회보험이 한꺼번에 영향을 받는다. 거리가 멀면 통근이 불가능하고, 가까워도 매일 오가는 피로가 쌓인다.','在中国，换城市意味着住房、工作、户口和社保都会受到影响。距离远就无法通勤，距离近也会积累每日奔波的疲劳。'],
      x:[[ko.join(' '),zh.join('')]],
      c:[{t:['짐을 꾸려 새 도시로 떠난다','收拾行李，前往新的城市'],run:x=>{x.modernLife.relocNote=null},r:['이삿짐 차가 떠나는 것을 한참 바라보았다. 익숙한 풍경은 이제 기억 속으로 들어갔다.','你望着搬家车远去，看了很久。熟悉的街景，从此只留在记忆里。']}]};
  });
  if(typeof G!=='undefined'&&G.modern&&G.modern.inter)G.modern.inter.unshift(notice);
})();
