/* economy_ops.js · 경제 운영
 * 1) 점포·공방·대상·가축의 시기별 무작위 손익  2) 월간 일정 화면의 거래
 * 3) 빚 상환 시점  4) 본편 진로에 따른 월급
 * 수량·금액은 게임 밸런스용 추상 단위다. 조정은 아래 표만 바꾸면 된다.
 */
const BIZ_PROFIT={ /* 당: 보유 1개·한 시기당 동전(문) [최소,최대]. 순서: 개원(~741) · 천보(742~754) · 안사의 난(755~) */
  shop:[[-300,900],[-600,900],[-1200,400]],
  workshop:[[-150,500],[-300,600],[-600,200]],
  caravan:[[-600,1500],[-900,1600],[-1800,700]]};
const BIZ_NAME={shop:['商铺','점포'],workshop:['作坊','공방'],caravan:['商队','대상']};
const HERD_MODE={graze:['放养','방목'],breed:['喂粮繁育','곡식 먹여 번식'],hire:['出租干活','빌려주기']};
const HIST_ASSET_COST={shop:1500,workshop:2200,caravan:3000};
const HIST_ASSET_NAME={shop:['商铺','점포'],workshop:['作坊','공방'],caravan:['商队','대상']};
const HIST_LAND_COST=1200,HIST_LAND_SELL=800,HIST_LAND_LIMIT=5;
const HIST_ASSET_SELL={shop:900,workshop:1300,caravan:1800};
const HIST_OFFICE=[{name:'县丞',ko:'현승',cost:500,rep:10,pay:100},{name:'县令',ko:'현령',cost:900,rep:25,pay:180},{name:'刺史',ko:'자사',cost:1500,rep:45,pay:280}];
const HIST_LEGACY_VALUE={
  goods:{grain:80,silk:180,livestock:120,valuables:260,medicinal:150,instruments:180},
  assets:{land:350,residence:500,shop:600,workshop:700,caravan:900}
};
/* 북위 선대의 유산은 당나라 동전으로 전부 환산하지 않는다.
 * 이동 가능한 재화·가산의 일부만 후손 몫으로 배분하고, 가문 유산과 옛 채무 기록은 보존한다.
 */
function historicalInheritancePreview(s){
  const e=s&&s.g==='hist'&&s.economy,legacy=e&&e.legacy;
  if(!e||e.era!=='tang'||!legacy||legacy.distribution||!Array.isArray(legacy.assets))return null;
  const items=legacy.assets.reduce((sum,item)=>{
    const table=HIST_LEGACY_VALUE[item.category]||{},unit=table[item.name]||0;
    return sum+unit*Math.max(0,Number(item.amount)||0);
  },0);
  const heritageCount=Array.isArray(legacy.heritage)?legacy.heritage.length:0;
  return items>0||heritageCount>0?{totalValue:items,itemCount:legacy.assets.length,heritageCount,debts:Array.isArray(legacy.debts)?legacy.debts.length:0}:null;
}
function historicalInheritanceAvailable(s){
  return !!historicalInheritancePreview(s);
}
function settleHistoricalInheritance(s,mode){
  const e=s&&s.g==='hist'&&s.economy,legacy=e&&e.legacy,preview=historicalInheritancePreview(s);
  if(!preview)return false;
  const plans={
    successor:{share:0.70,reputation:0,label:'후계자 우선 상속'},
    equal:{share:0.45,reputation:2,label:'형제자매 균등 분배'},
    caregiver:{share:0.60,reputation:3,label:'부모 봉양·가문 관리 몫'},
    waive:{share:0,reputation:4,label:'상속 포기'}
  };
  const plan=plans[mode];if(!plan)return false;
  const received=Math.round(preview.totalValue*plan.share);
  e.currency.amount=Math.max(0,Number(e.currency.amount)||0)+received;
  e.status=e.status||{};
  e.status.reputation=Math.max(-100,Math.min(100,(Number(e.status.reputation)||0)+plan.reputation));
  legacy.estateValue=preview.totalValue;
  legacy.distribution={
    mode, label:plan.label, totalValue:preview.totalValue,
    received, retained:preview.totalValue-received,
    reputation:plan.reputation, year:725
  };
  legacy.inherited=true;
  return {received,totalValue:preview.totalValue,retained:preview.totalValue-received,mode};
}

const econRand=(a,b)=>a+Math.floor(Math.random()*(b-a+1));

/* 빚이 생긴 시기를 기록한다. 다음 시기부터 상환 사건이 열린다. */
function syncDebt(s){
  const e=s&&s.economy;if(!e)return;
  if(!(e.debt.principal>0))delete e.debtSince;
  else if(e.debtSince===undefined)e.debtSince=s.i;
}
const debtDue=s=>!!s.economy&&s.economy.debt.principal>0&&s.economy.debtSince!==undefined&&s.i>s.economy.debtSince&&s.economy.repayI!==s.i;

/* 가문·출신별 기본 생계 수입.
 * 북위는 동전 유통이 제한적이므로 곡물·비단 현물로 지급하고,
 * 당은 문(文)으로 지급한다. 본편 장면(시기)마다 1회 정산한다.
 */
const WEI_FAMILY_INCOME={
  han:{grain:1,silk:1}, xb:{grain:2}, mer:{grain:1,silk:1}, tu:{grain:2}
};
const TANG_FAMILY_INCOME={gl:180,sog:240,hm:100,jf:140,meat:200};

/* 본편 장면을 하나 지날 때마다 한 번 정산한다. */
function histPeriodSettle(s,fx){
  const e=s&&s.g==='hist'&&s.economy;if(!e||e.settledI===s.i)return;
  e.settledI=s.i;
  const tang=e.era==='tang',y=+((s.D.scenes[s.i]||{}).y||0),phase=y<742?0:y<755?1:2;
  const line=(n,zh,ko,unit)=>{if(!n||!fx)return;const t=(n>0?'+':'−')+Math.abs(n).toLocaleString('ko-KR')+unit;
    fx.push(`<span class="${n>0?'up':'down'}">${zh} ${t}<span class="ko i">${ko} ${t}</span></span>`)};
  if(tang){
    /* 가문 기반 생계·녹봉·상단 몫·악공 품삯: 자산 보유 여부와 무관하게 지급 */
    const base=TANG_FAMILY_INCOME[e.origin]||0;
    if(base){
      const income=Math.round(base*(phase===2?0.6:1)/10)*10;
      e.currency.amount+=income;
      line(income,'家族定期收入','가문 정기 수입','文');
    }
    /* 토지 소작료: 소유 토지마다 정기 수입. 안사의 난 이후 수입·징수 안정성 하락 */
    const land=Number(e.assets.land)||0;
    if(land){const rent=Math.round(econRand(60,90)*land*(phase===2?0.4:1)); /* 소수 금액이면 기록을 읽는 flow.js 에서 멈춘다 */e.currency.amount+=rent;line(rent,'田租收入','토지 소작료','文')}
    /* 관직 녹봉은 가문 수입과 별도로 지급하며 관직 단계에 따라 상승 */
    const rank=Number(e.status.officialRank)||0,office=HIST_OFFICE[rank-1];
    if(office){const stipend=Math.round(office.pay*(phase===2?0.6:1)/10)*10;e.currency.amount+=stipend;line(stipend,'官俸','관직 녹봉','文')}
    for(const k in BIZ_PROFIT){
      const count=e.assets[k]||0;if(!count)continue;
      const [lo,hi]=BIZ_PROFIT[k][phase],n=Math.round(econRand(lo,hi)/10)*10*count,[zh,ko]=BIZ_NAME[k];
      const after=e.currency.amount+n;
      e.currency.amount=Math.max(0,after);
      line(n,zh+(n<0?'亏损':'收益'),ko+(n<0?' 손실':' 수익'),'文');
      if(after<0){e.debt.principal+=-after;e.debt.unit='文';e.debt.creditor=e.debt.creditor||'거래처';line(-after,'欠款','모자라 진 빚','文')}
    }
  }else{
    /* 북위: 문 대신 가문별 소작료·노동 대가를 곡물과 비단으로 지급 */
    const income=WEI_FAMILY_INCOME[e.origin]||{};
    if(income.grain){
      e.goods.grain+=income.grain;
      line(income.grain,'家族粮租','가문 소작료·품삯','斛');
    }
    if(income.silk){
      e.goods.silk+=income.silk;
      line(income.silk,'家族绢帛收入','가문 비단 수입','匹');
    }
    if(e.assets.caravan>0){
      const before=e.goods.silk,n=econRand(-1,2)*e.assets.caravan;
      e.goods.silk=Math.max(0,before+n);line(e.goods.silk-before,'商队绢帛','대상 거래 비단','匹');
    }
  }
  const herd=e.goods.livestock||0;
  if(herd>0){
    let mode=e.herdMode||'graze';
    if(mode==='breed'){if(e.goods.grain>0){e.goods.grain-=1;line(-1,'饲料粮','사료 곡식','斛')}else mode='graze'}
    let born=0,grain=0,coin=0;
    for(let i=Math.min(3,Math.ceil(herd/3));i>0;i--){
      const r=Math.random();
      if(mode==='graze'){if(r<.30)born++;else if(r<.50)born--}
      else if(mode==='breed'){if(r<.45)born++;else if(r<.53)born--}
      else{if(tang)coin+=Math.round(econRand(150,400)/10)*10;else grain+=econRand(1,2);if(r<.25)born--}
    }
    const before=herd;e.goods.livestock=Math.max(0,herd+born);
    line(e.goods.livestock-before,born>0?'牲畜产仔':'牲畜病损',born>0?'가축 새끼':'가축 병·손실','');
    if(grain){e.goods.grain+=grain;line(grain,'出租所得粮','품삯 곡식','斛')}
    if(coin){e.currency.amount+=coin;line(coin,'出租所得','품삯','文')}
  }
  syncDebt(s);
}

/* ───── 월간 거래 ───── [id, 중, 한, 내는 것, 받는 것] */
const TRADES={
  northern_wei:[
    ['s2g','一匹绢换三斛粮','비단 1필 → 곡식 3',{silk:1},{grain:3}],
    ['g2s','四斛粮换一匹绢','곡식 4 → 비단 1필',{grain:4},{silk:1}],
    ['s2l','三匹绢换一头牲畜','비단 3필 → 가축 1',{silk:3},{livestock:1}],
    ['l2s','卖一头牲畜得两匹绢','가축 1 → 비단 2필',{livestock:1},{silk:2}],
    ['v2s','贵重物品换两匹绢','귀중품 1 → 비단 2필',{valuables:1},{silk:2}],
    ['m2g','药材换两斛粮','약재 1 → 곡식 2',{medicinal:1},{grain:2}]],
  tang:[
    ['bs','一千文买绢','1,000문 → 비단 1',{coin:1000},{silk:1}],
    ['ss','卖绢得八百文','비단 1 → 800문',{silk:1},{coin:800}],
    ['bg','四百文买粮','400문 → 곡식 1',{coin:400},{grain:1}],
    ['sg','卖粮得三百文','곡식 1 → 300문',{grain:1},{coin:300}],
    ['bl','一千五百文买牲畜','1,500문 → 가축 1',{coin:1500},{livestock:1}],
    ['sl','卖牲畜得一千一百文','가축 1 → 1,100문',{livestock:1},{coin:1100}],
    ['bm','五百文买药材','500문 → 약재 1',{coin:500},{medicinal:1}],
    ['sm','卖药材得三百五十文','약재 1 → 350문',{medicinal:1},{coin:350}]]};
const econHave=(e,k)=>k==='coin'?e.currency.amount:e.goods[k]||0;
function buyHistoricalAsset(s,key){
  const e=s&&s.g==='hist'&&s.economy,cost=HIST_ASSET_COST[key];
  if(!e||e.era!=='tang'||!cost||e.assetBuyI===s.i||e.currency.amount<cost)return false;
  e.currency.amount-=cost;
  e.assets[key]=(Number(e.assets[key])||0)+1;
  e.assetBuyI=s.i;
  e.lastAssetBuy=key;
  return true;
}
function sellHistoricalAsset(s,key){
  const e=s&&s.g==='hist'&&s.economy,value=HIST_ASSET_SELL[key];
  if(!e||e.era!=='tang'||!value||(Number(e.assets[key])||0)<=0)return false;
  e.assets[key]-=1;e.currency.amount+=value;return true;
}
function manageHistoricalLand(s,action){
  const e=s&&s.g==='hist'&&s.economy;if(!e||e.era!=='tang')return false;
  const count=Number(e.assets.land)||0;
  if(action==='buy'&&count<HIST_LAND_LIMIT&&e.currency.amount>=HIST_LAND_COST){e.currency.amount-=HIST_LAND_COST;e.assets.land=count+1;return true}
  if(action==='sell'&&count>0){e.assets.land=count-1;e.currency.amount+=HIST_LAND_SELL;return true}
  return false;
}
function advanceHistoricalOffice(s){
  const e=s&&s.g==='hist'&&s.economy;if(!e||e.era!=='tang')return false;
  const next=(Number(e.status.officialRank)||0)+1,office=HIST_OFFICE[next-1];
  if(!office||e.status.reputation<office.rep||e.currency.amount<office.cost)return false;
  e.currency.amount-=office.cost;e.status.officialRank=next;e.status.occupation=office.ko;return true;
}
function doTrade(s,id){
  const e=s&&s.economy;if(!e||e.tradeI===s.i)return false;
  const t=(TRADES[e.era]||[]).find(x=>x[0]===id);if(!t||Object.entries(t[3]).some(([k,n])=>econHave(e,k)<n))return false;
  const move=(o,sign)=>{for(const k in o){if(k==='coin')e.currency.amount+=sign*o[k];else e.goods[k]=(e.goods[k]||0)+sign*o[k]}};
  move(t[3],-1);move(t[4],1);
  e.tradeI=s.i;e.lastTrade=[t[1],t[2]];return true;
}
function tradePanelHTML(){
  const e=S&&S.g==='hist'&&S.economy;if(!e)return'';
  const grid='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:8px';
  const btn=(attr,zh,ko,on)=>`<button type="button" class="choice"${attr} aria-pressed="${!!on}" style="margin:0;padding:8px 10px;font-size:13px${on?';border-color:var(--acc);border-width:2px':''}">${on?'✓ ':''}${zh}<span class="ko i" style="display:block">${ko}</span></button>`;
  const can=(TRADES[e.era]||[]).filter(t=>Object.entries(t[3]).every(([k,n])=>econHave(e,k)>=n));
  const body=e.tradeI===S.i?`<div>${L([`이번 시기 거래를 마쳤어요 (${e.lastTrade[1]}).`,`这段日子的买卖已经做完（${e.lastTrade[0]}）。`])}</div>`
    :can.length?`<div style="${grid}">${can.map(t=>btn(` data-trade="${t[0]}"`,t[1],t[2])).join('')}</div>`
    :`<div>${L(['지금 가진 것으로는 할 수 있는 거래가 없어요.','手头的东西还做不成买卖。'])}</div>`;
  const herd=e.goods.livestock>0?'<b style="display:block;margin-top:10px">牲畜经营<span class="ko i">가축 운영 방식 · 시기마다 결과가 달라져요</span></b><div style="'+grid+';grid-template-columns:repeat(3,minmax(0,1fr))">'+Object.entries(HERD_MODE).map(([k,v])=>btn(' data-herd="'+k+'"',v[0],v[1],(e.herdMode||'graze')===k)).join('')+'</div>':'';
  const land=e.era==='tang'?'<b style="display:block;margin-top:12px">田地经营<span class="ko i">토지 · 보유 '+(Number(e.assets.land)||0)+' / '+HIST_LAND_LIMIT+'필지 · 필지당 1,200문, 매각 800문</span></b><div style="'+grid+'">'+btn(' data-land="buy"','买入一亩田','토지 1필지 매입 · 1,200문')+btn(' data-land="sell"','卖出一亩田','토지 1필지 매각 · 800문')+'</div>':'';
  const office=e.era==='tang'?(()=>{const rank=Number(e.status.officialRank)||0,next=HIST_OFFICE[rank];const ready=next&&e.status.reputation>=next.rep&&e.currency.amount>=next.cost;return '<b style="display:block;margin-top:12px">仕途与官俸<span class="ko i">관직 진출 · 현재 '+(rank?HIST_OFFICE[rank-1].ko:'무관')+'</span></b>'+(next?btn(' data-office="advance"',next.name+' · '+next.cost+'文',next.ko+' 임용 · 평판 '+next.rep+' 이상 · 이후 녹봉 '+next.pay+'문',false).replace('<button','<button '+(ready?'':'disabled')):'<div class="ko i">최고 관직 단계에 도달했어요.</div>')})():'';
  const business=e.era==='tang'?(()=>{
    const buttons=Object.entries(HIST_ASSET_COST).map(([k,cost])=>{
      const name=HIST_ASSET_NAME[k],count=Number(e.assets[k])||0,can=e.currency.amount>=cost&&e.assetBuyI!==S.i;
      return '<div><button type="button" class="choice" data-buy-asset="'+k+'" '+(can?'':'disabled')+' style="margin:0;padding:8px 10px;font-size:13px;width:100%">'+name[0]+' · '+cost.toLocaleString('ko-KR')+'文<span class="ko i" style="display:block">'+name[1]+' · '+cost.toLocaleString('ko-KR')+'문 · 보유 '+count+'</span></button><button type="button" class="choice" data-sell-asset="'+k+'" '+(count?'':'disabled')+' style="margin:3px 0 0;padding:5px 8px;font-size:12px;width:100%">卖出 · '+HIST_ASSET_SELL[k]+'文<span class="ko i" style="display:block">매각 · '+HIST_ASSET_SELL[k]+'문</span></button></div>';
    }).join('');
    const note=e.assetBuyI===S.i?'이번 시기 사업체 매입을 마쳤어요.':'사업체는 시기마다 하나씩 매입할 수 있어요. 매입 후 손익은 다음 정산부터 반영됩니다.';
    return '<b style="display:block;margin-top:12px">置业经营<span class="ko i">사업체 매입 · '+note+'</span></b><div style="'+grid+'">'+buttons+'</div>';
  })():'';
  const distribution=e.legacy&&e.legacy.distribution;
  const inheritance=distribution?'<div class="hist" style="margin-top:10px"><b>家产分配<span class="ko i">가문 유산 분배 기록</span></b>'+distribution.label+' · '+Number(distribution.received||0).toLocaleString('ko-KR')+'文<span class="ko i">후손이 받은 몫 · '+Number(distribution.received||0).toLocaleString('ko-KR')+'문 / 전체 평가액 '+Number(distribution.totalValue||0).toLocaleString('ko-KR')+'문 · 다른 가족 몫 '+Number(distribution.retained||0).toLocaleString('ko-KR')+'문</span></div>':'';
  return '<details class="hist tradebox" style="margin-top:12px"'+(S.tradeOpen?' open':'')+' ontoggle="if(S)S.tradeOpen=this.open"><summary><b>交易<span class="ko i">거래 · 시기마다 한 번, 행동력은 줄지 않아요</span></b></summary>'+body+herd+land+office+business+inheritance+'</details>';
}
function bindTradePanel(redraw){
  app.querySelectorAll('[data-trade]').forEach(b=>b.onclick=()=>{if(doTrade(S,b.dataset.trade)){syncDebt(S);saveGame();const y=scrollY;redraw();scrollTo(0,y)}});
  app.querySelectorAll('[data-herd]').forEach(b=>b.onclick=()=>{S.economy.herdMode=b.dataset.herd;saveGame();const y=scrollY;redraw();scrollTo(0,y)});
  app.querySelectorAll('[data-buy-asset]').forEach(b=>b.onclick=()=>{if(buyHistoricalAsset(S,b.dataset.buyAsset)){syncDebt(S);saveGame();const y=scrollY;redraw();scrollTo(0,y)}});
  app.querySelectorAll('[data-land]').forEach(b=>b.onclick=()=>{if(manageHistoricalLand(S,b.dataset.land)){saveGame();const y=scrollY;redraw();scrollTo(0,y)}});
  app.querySelectorAll('[data-sell-asset]').forEach(b=>b.onclick=()=>{if(sellHistoricalAsset(S,b.dataset.sellAsset)){saveGame();const y=scrollY;redraw();scrollTo(0,y)}});
  app.querySelectorAll('[data-office]').forEach(b=>b.onclick=()=>{if(advanceHistoricalOffice(S)){saveGame();const y=scrollY;redraw();scrollTo(0,y)}});
}

/* 당의 기존 상환 사건: 빚이 남아 있으면 시기마다 다시 찾아온다. */
(()=>{
  const ev=HIST.daily.find(e=>e.id==='CA_econ_repayment'),make=ev.make;
  ev.repeat=true;ev.force=debtDue;ev.cond=s=>!!s.part2&&debtDue(s);
  ev.make=s=>{const card=make(s);return{...card,c:card.c.map(o=>({...o,run:x=>{if(o.run)o.run(x);x.economy.repayI=x.i;x.economy.debtSince=x.i}}))}};
})();

/* ───── 현대극: 본편 진로별 월급 ───── 값이 배열이면 그 범위에서 시기마다 무작위(사업·성과급) */
function storyJobOf(s){
  const f=s.f,y=+((s.D.scenes[s.i]||{}).y||0),J=(key,career,pay,extra)=>({key,career,pay,status:Array.isArray(pay)?'business':'employed',housing:'shared',...extra});
  if(f.has('sold'))return J('sold','회사 매각 후 휴식',0,{status:'unemployed'});
  if(f.has('startup'))return J('startup','창업 · 사업 운영',[-3000,15000]);
  if(f.has('homeshop'))return J('homeshop','고향 가게 운영',[-1500,7000],{housing:'family'});
  if(f.has('home')&&!f.has('kaogong'))return J('home','고향에서 재취업',5000,{housing:'family'});
  if(f.has('quitad'))return J('quitad','퇴사 · 구직 중',0,{status:'unemployed'});
  if(f.has('bigtech'))return J('bigtech','IT 대기업 개발자',9500);
  if(f.has('big4'))return J('big4','회계법인',8000);
  if(f.has('shenzhen'))return J('shenzhen','선전 하드웨어 스타트업',7500);
  if(f.has('adco'))return J('adco','외국계 광고회사',7000);
  if(f.has('bank'))return J('bank','국유은행 창구',5500);
  if(f.has('teacher'))return J('teacher','중학교 교사',4500,{housing:'family'});
  if(f.has('soe'))return J('soe','국영기업',5500,{housing:'family'});
  if(f.has('kaogong'))return J('civil','공무원',5000,{housing:'family'});
  if(f.has('media'))return J('media','잡지사 기자',4800);
  if(f.has('sales'))return J('sales','영업직 · 성과급',[3000,12000],{status:'employed'});
  if(f.has('grad'))return y<2014?J('grad','대학원생 · 장학금',1500,{status:'student',housing:'dorm'}):J('postgrad','대학원 졸업 후 취업',8000);
  if(f.has('beipiao'))return J('beipiao','베이징 인터넷 회사',6500);
  if(f.has('nouni')&&f.has('trade'))return J('trade','이우 장사',[1000,8000]);
  if(f.has('factory')&&f.has('factory_shut')&&!f.has('factory_rehired'))return J('factory_shut','공장 폐업 · 구직 중',0,{status:'unemployed',housing:'dorm'});
  if(f.has('factory'))return J('factory','공장 노동자',3500,{housing:'dorm'});
  return null;
}
/* ───────── 현대극 월 소득표 (단위: 위안/월) · 2005~2024 배경별 자료 기준 ───────── */
/* 고등학생 용돈, 대학생 생활비(알바·장학금 포함) */
const POCKET={zj:[[800,1500],[2500,5000]],ne:[[150,300],[600,1000]],west:[[50,100],[400,800]],sh:[[600,1200],[2000,3500]],
  bj:[[400,800],[1200,2000]],gd:[[500,1000],[1500,3000]],sc:[[300,600],[1200,2200]],sd:[[250,500],[1000,1500]]};
/* 직업 계열별 [사회초년생(~2015), 경력직(2016~)] */
const PAY={tech:[[6500,11000],[14000,26000]],finance:[[7000,12000],[13000,23000]],public:[[3500,5500],[6500,11000]],
  media:[[4000,6500],[7000,13000]],factory:[[2800,4200],[4500,7500]],home:[[2500,3800],[4000,6500]],
  office:[[4000,6000],[5500,9000]],sales:[[3000,9000],[6000,16000]],postgrad:[[6500,11000],[8000,16000]]};
/* 사업: 손해도 날 수 있다. 이우 상인 집안은 표의 가업·크로스보더 규모 */
const BIZ_PAY={startup:[[-5000,12000],[-8000,28000]],homeshop:[[-1500,6000],[-2500,10000]],trade:[[1000,7000],[-3000,15000]],zj:[[-4000,12000],[-10000,30000]]};
const TRACK={bigtech:'tech',shenzhen:'tech',beipiao:'tech',big4:'finance',adco:'finance',bank:'public',soe:'public',civil:'public',teacher:'public',
  media:'media',factory:'factory',home:'home',sales:'sales',postgrad:'postgrad'};
/* 가게·사업 운영비: 2015년 기준액, 연도 CPI와 거주 지역 비용으로 환산 */
const SHOP_COST={food:[['점포 임대료',1200],['재료비',800],['인건비',600]],retail:[['점포 임대료',800],['상품 사입비',900],['배송·포장비',200]],
  it:[['서버·장비비',500],['외주 인건비',1000]],service:[['사무실 임대료',500],['영업비',300]]};
const shopCosts=(l,s)=>{const type=SHOP_COST[l.businessType]?l.businessType:l.storyJob==='startup'?'it':'retail';
  return SHOP_COST[type].map(([n,v])=>[n,modernPrice(s,v,'business')])};
const HUTONG_RENT=[1500,4500];  /* 베이징 토박이의 후퉁 임대 수입 (2016~) */
const LOCAL_HOME=['sh','bj','gd']; /* 부모 집이 있어 월세가 없는 출신 */
/* 부모 집에서 다니는 중인가: 부모 집이 있는 출신이 '공동 거주(shared)'를 골랐고 룸메이트 계약을 하지 않은 경우, 또는 가족과 거주 */
const livesWithParents=s=>{const l=s&&s.modernLife;return !!l&&!l.homeOwned&&(l.housing==='family'||(l.housing==='shared'&&!l.roommate&&LOCAL_HOME.includes(s.p.o)))};
const RENT_RATE={shared:.4,solo:.5,outer:.3}; /* 급여 대비 월세 */

const payStage=s=>+((s.D.scenes[s.i]||{}).y||0)>=2016?1:0;
const round100=n=>Math.round(n/100)*100;

/* 직업·연차에 맞는 급여를 정한다. 승진·이직으로 오른 금액은 연차가 바뀌어도 유지 */
function applyPay(s){
  const l=s&&s.modernLife;if(!l||s.g!=='modern'||STAGE(s)!=='ad')return;
  const st=payStage(s),job=l.storyJob;
  if(l.jobStatus==='unemployed'){delete l.payKey;return}
  if(l.jobStatus==='business'){
    const range=job==='sales'?PAY.sales:BIZ_PAY[s.p.o==='zj'?'zj':BIZ_PAY[job]?job:'trade'],cut=Math.min(.35,Math.max(0,Number(l.affairSalaryCut)||0));l.bizRange=range[st].map(n=>Math.round(n*(1-cut)));return;
  }
  if(l.jobStatus!=='employed'&&l.jobStatus!=='contract')return;
  const track=TRACK[job]||'office',region=typeof modernRegionKey==='function'?modernRegionKey(s):s.p.o,key=track+'|'+st+'|'+l.jobStatus+'|'+region;
  if(l.payKey===key)return;
  if(l.payPos===undefined)l.payPos=Math.random();
  const [lo,hi]=PAY[track][st],base=round100((lo+(hi-lo)*l.payPos)*(l.jobStatus==='contract'?.8:1)*modernWageFactor(s));
  const raised=l.payKey?Math.max(0,(l.salary||0)-l.payBase):0;
  l.payKey=key;l.payBase=base;l.salary=Math.round((base+raised)*(1-Math.min(.35,Math.max(0,Number(l.affairSalaryCut)||0))));
}

/* 학생 때의 용돈·생활비: 시기마다 받고 대부분 쓴다 */
function pocketSettle(s,fx){
  const stage=STAGE(s);let range=(POCKET[s.p.o]||POCKET.sd)[stage==='hs'?0:1];
  if(!s||s.pocket?.anc===s.anc)return;
  if(s.f.has('nouni')&&s.f.has('factory_shut')&&!s.f.has('factory_rehired'))range=[0,300]; /* 공장이 문을 닫아 구직 중이면 일자리 소득이 없다 */
  const income=Math.round(econRand(range[0],range[1])/10)*10;
  const expense=Math.round(income*(econRand(60,90)/100)/10)*10,net=income-expense;
  s.cash=(Number(s.cash)||0)+net;
  s.pocket={anc:s.anc,stage,income,expense};
  if(fx&&net)fx.push(`<span class="up">本期零花钱结算 +${net.toLocaleString('ko-KR')}元<span class="ko i">이번 기간 용돈 정산(용돈−지출) +${net.toLocaleString('ko-KR')}위안</span></span>`);
}

function syncStoryJob(s){
  if(!s||s.g!=='modern'||STAGE(s)!=='ad')return;
  const job=storyJobOf(s);if(!job||s.modernLife?.storyJob===job.key){applyPay(s);return}
  const l=s.modernLife||(s.modernLife={version:1,skill:0,experience:0,savings:0,stress:0,debt:0,months:0,applications:0,career:'미정'});
  l.storyJob=job.key;l.career=job.career;l.jobStatus=job.status;l.started=true;
  l.bizRange=Array.isArray(job.pay)?job.pay:null;l.salary=Array.isArray(job.pay)?0:job.pay;
  if(!l.homeOwned&&!l.coupleHousingResolved){l.housing=job.housing;l.rent={shared:900,dorm:200,family:0}[job.housing]||0}
  l.reemploy=job.status==='unemployed';
  if(l.reemploy){l.applications=0;s.fired.delete('BJ_ml_job_reoffer')}
  delete l.payKey;delete l.payPos;applyPay(s);
}

/* 고정 지출: 2015년 기준액에 연도 CPI와 거주 지역 비용 계수를 공통 적용.
 * 급여 비례 월세와 실제 대출 원리금은 이미 명목 소득/계약 금액이므로 다시 물가 보정하지 않는다. */
function modernFixedCosts(l,s){
  const family=l.housing==='family'||(!!s&&livesWithParents(s)),couple=String(l.housing||'').startsWith('couple');
  const list=[['식비',family?400:couple?1000:700,'food'],['교통',family?150:couple?260:200,'transport'],['통신',100,'telecom'],['공과금',family?50:couple?350:200,'housing'],['경조사·잡비',family?100:couple?300:200,'services']].map(([n,v,c])=>[n,modernPrice(s,v,c)]);
  let rent=l.rent||0;
  if(l.housingFixedRent!==undefined&&!l.homeOwned){rent=modernPrice(s,l.housingFixedRent,'housing')}
  else if(rent&&!l.homeOwned){rent=modernPrice(s,rent,'housing')}
  else if(s&&!l.homeOwned&&RENT_RATE[l.housing]){
    if(livesWithParents(s))rent=0; /* 부모 집에서 다님 */
    else if(['employed','contract'].includes(l.jobStatus))rent=round100((l.salary||0)*RENT_RATE[l.housing]);
    else rent=modernPrice(s,({shared:900,solo:1400,outer:600}[l.housing]||0),'housing');
  }
  const plans=new Set(l.costPlans||[]);
  if(plans.has('meal_prep'))list[0][1]=Math.round(list[0][1]*.8);
  if(plans.has('phone_plan'))list[2][1]=Math.round(list[2][1]*.6);
  if(plans.has('transit_pass'))list[1][1]=Math.round(list[1][1]*.75);
  if(rent)list.push(['월세',rent]);
  if(l.mortgage)list.push(['주택대출',l.mortgage]);
  /* 과거 미납금은 당월 주거비를 낸 뒤 소액 분할 상환한다. */
  if(l.rentArrears>0)list.push(['월세 연체 상환',Math.min(l.rentArrears,Math.max(100,Math.round((rent||400)*.25)))]);
  if(l.mortgageArrears>0)list.push(['주택대출 연체 상환',Math.min(l.mortgageArrears,Math.max(100,Math.round((l.mortgage||400)*.25)))]);
  if(l.children&&!(l.childDecision==='yes'&&!l.childBorn))list.push(['자녀 양육',modernPrice(s,1200*l.children,'education')]);
  if(l.childcare==='daycare')list.push(['보육비',modernPrice(s,450,'education')]);
  if(l.kinderCost)list.push(['유치원',modernPrice(s,l.kinderCost,'education')]);
  if(l.parentSupport)list.push(['부모 생활비',modernPrice(s,300,'health')]);
  if(l.jobStatus==='business')list.push(...shopCosts(l,s));
  return list;
}
