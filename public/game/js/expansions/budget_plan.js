/* ───── 월 예산 화면: 시기가 넘어가기 전에 예상 지출을 보여 주고 고정 지출을 고른다 (수치·문구는 초안) ───── */
(()=>{
  /* 항목 이름은 modernFixedCosts 의 이름과 같아야 한다. [배율, 한, 중, 효과 설명] */
  const ITEMS={
    '식비':{zh:'餐饮',levels:{save:[.7,'아끼기','节省','체력 −1'],mid:[1,'보통','普通',''],comfy:[1.4,'넉넉히','宽裕','체력 +1']}},
    '교통':{zh:'交通',levels:{save:[.7,'아끼기','节省','스트레스 +1'],mid:[1,'보통','普通',''],comfy:[1.6,'택시도 타기','偶尔打车','스트레스 −1']}},
    '통신':{zh:'通讯',levels:{save:[.6,'아끼기','节省',''],mid:[1,'보통','普通','']}},
    '공과금':{zh:'水电费',levels:{save:[.8,'아끼기','节省',''],mid:[1,'보통','普通','']}},
    '경조사·잡비':{zh:'人情与杂费',levels:{save:[.5,'아끼기','节省','스트레스 +1'],mid:[1,'보통','普通',''],comfy:[1.8,'넉넉히','宽裕','스트레스 −1']}}};
  const HOUSING={shared:[900,'룸메이트와 공동 거주','合租',0],solo:[1400,'원룸 혼자 살기','独居单间',-1],outer:[600,'외곽의 싼 방','郊区便宜房间',1]};
  const EXTRA={'社保':'社保','대출 상환':'贷款还款','월세':'房租','주택대출':'房贷','자녀 양육':'子女抚养','보육비':'托育费','부모 생활비':'父母生活费','월세 연체 상환':'补缴房租','주택대출 연체 상환':'补缴房贷'};
  const won=n=>Math.round(n).toLocaleString('ko-KR').replace('-','−');
  const levels=s=>(s.budget||(s.budget={}));
  const levelOf=(s,name)=>ITEMS[name].levels[levels(s)[name]]?levels(s)[name]:'mid';

  const baseCosts=modernFixedCosts;
  modernFixedCosts=(l,s)=>baseCosts(l,s).map(([n,v])=>[n,s&&ITEMS[n]?Math.round(v*ITEMS[n].levels[levelOf(s,n)][0]):v]);

  /* 고른 수준은 정산할 때 체력·스트레스에 반영한다 */
  const baseEnd=modernLifePeriodEnd;
  modernLifePeriodEnd=(s,reason,fx)=>{
    const before=s?.modernLife?.lastSettledAnc,result=baseEnd(s,reason,fx),l=s?.modernLife;
    if(!l||!l.started||l.lastSettledAnc===before||STAGE(s)!=='ad')return result;
    const lv=n=>levelOf(s,n),dir=n=>lv(n)==='save'?1:lv(n)==='comfy'?-1:0;
    const hp=-dir('식비'),stress=dir('교통')+dir('경조사·잡비')+(!l.homeOwned&&HOUSING[l.housing]?HOUSING[l.housing][3]:0);
    if(hp&&'hp'in s.v)s.v.hp=Math.max(1,Math.min(10,s.v.hp+hp));
    if(stress)l.stress=Math.max(0,Math.min(20,(l.stress||0)+stress));
    return result;
  };

  const needPlan=()=>{
    if(!S||S.g!=='modern'||S.planAnc===S.anc||STAGE(S)!=='ad'||dead())return false;
    if(!S.D.scenes.slice(S.i+1).some(c=>ok(c,S)))return false;
    if(typeof syncStoryJob==='function')syncStoryJob(S);
    return !!S.modernLife?.started;
  };
  function preview(){
    const l=S.modernLife,biz=l.jobStatus==='business'&&l.bizRange;
    const income=biz?0:l.jobStatus==='employed'?(l.salary||6500):l.jobStatus==='contract'?(l.salary||4800):l.jobStatus==='student'?(l.salary||0):0;
    const costs=modernFixedCosts(l,S).slice();
    if(income>0&&l.insured&&!biz)costs.push(['社保',200]);
    if(l.loan?.bal>0)costs.push(['대출 상환',Math.min(l.loan.pay,l.loan.bal)]);
    return{l,biz,income,costs,total:costs.reduce((a,c)=>a+c[1],0)};
  }
  let moved=null; /* 화면을 열었을 때의 주거 형태 */
  const fee=()=>moved&&S.modernLife.housing!==moved?(typeof payStage==='function'&&payStage(S)?1000:500):0;
  function body(){
    const{l,biz,income,costs,total}=preview(),cash=Number(S.cash)||0,left=cash+income-total-fee();
    const btn=(attr,on,zh,ko,sub)=>`<button type="button" class="bp-opt${on?' on':''}" ${attr} aria-pressed="${on}">${zh}<span class="ko i">${ko}${sub?` · ${sub}`:''}</span></button>`;
    const rows=costs.map(([n,v])=>{
      const it=ITEMS[n];
      const opts=it?Object.entries(it.levels).map(([k,[,ko,zh,eff]])=>btn(`data-item="${n}" data-level="${k}"`,levelOf(S,n)===k,zh,ko,eff)).join(''):'';
      return`<li><div class="bp-h"><span>${it?it.zh:EXTRA[n]||n}<span class="ko i">${n}</span></span><b>${won(v)}元</b></div>${opts?`<div class="bp-opts">${opts}</div>`:''}</li>`}).join('');
    const canMove=!l.homeOwned&&HOUSING[l.housing];
    const local=typeof LOCAL_HOME!=='undefined'&&LOCAL_HOME.includes(S.p.o);
    const house=canMove?`<li><div class="bp-h"><span>住房<span class="ko i">주거 형태 · 바꾸면 이사 비용이 들어요</span></span></div><div class="bp-opts">${Object.entries(HOUSING).map(([k,[,ko,zh,st]])=>k==='shared'&&local
        ?btn(`data-house="${k}"`,l.housing===k,'住父母家','부모님 집에서 다니기','월세 없음'):btn(`data-house="${k}"`,l.housing===k,zh,ko,st?`스트레스 ${st>0?'+':'−'}1`:'')).join('')}</div></li>`:'';
    const inc=biz?`${won(l.bizRange[0])} ~ ${won(l.bizRange[1])}元`:`${won(income)}元`;
    return`<div class="bp-sum"><span>现金<span class="ko i">현재 현금</span></span><b>${won(cash)}元</b></div>
      <div class="bp-sum"><span>预计收入<span class="ko i">예상 수입${biz?' · 사업은 달마다 달라요':l.jobStatus==='unemployed'?' · 구직 중':''}</span></span><b>${inc}</b></div>
      <ul class="bp-list">${rows}${house}</ul>
      <div class="bp-sum"><span>预计支出<span class="ko i">예상 지출 합계</span></span><b>−${won(total)}元</b></div>
      ${fee()?`<div class="bp-sum"><span>搬家费<span class="ko i">이사 비용</span></span><b>−${won(fee())}元</b></div>`:''}
      ${biz?'':`<div class="bp-sum bp-left${left<0?' neg':''}"><span>结算后余额<span class="ko i">정산 뒤 예상 잔액${left<0?' · 모자란 금액은 빚이 돼요':''}</span></span><b>${won(left)}元</b></div>`}`;
  }
  function open(go){
    moved=S.modernLife.housing;
    layout(`<section class="bp"><h2>每月预算<span class="ko i">한 달 예산 · 다음 시기 동안 매달 나가는 돈</span></h2>
      <p>时间推进前，先确认开支。<span class="ko i">시기가 넘어가기 전에 지출을 확인하세요.</span></p>
      <div id="bp-body">${body()}</div>
      <button type="button" class="btn" id="bp-go">照此安排，时间推进<span class="ko i">이대로 지내고 시간 보내기</span></button></section>`);
    const box=document.getElementById('bp-body');
    box.onclick=e=>{
      const b=e.target.closest('.bp-opt');if(!b)return;
      const l=S.modernLife;
      if(b.dataset.item)levels(S)[b.dataset.item]=b.dataset.level;
      else if(b.dataset.house){l.housing=b.dataset.house;l.rent=HOUSING[l.housing][0]}
      box.innerHTML=body();saveGame();
    };
    document.getElementById('bp-go').onclick=()=>{
      const cost=fee();
      if(cost){S.cash=(Number(S.cash)||0)-cost;if(typeof modernLifeCashFloor==='function')modernLifeCashFloor(S)}
      moved=null;S.planAnc=S.anc;go();
    };
    scrollTo(0,0);
  }

  const baseNext=next;
  next=()=>needPlan()?open(baseNext):baseNext();

  document.head.insertAdjacentHTML('beforeend',`<style>
.bp{padding:4px 2px}.bp h2{margin:0 0 4px}.bp .ko{display:block;font-weight:400;font-size:12px;opacity:.75}
.bp-list{list-style:none;padding:0;margin:8px 0}.bp-list li{border-top:1px solid var(--line);padding:8px 0}
.bp-h,.bp-sum{display:flex;justify-content:space-between;align-items:center;gap:10px}
.bp-sum{padding:6px 0;border-top:1px solid var(--line)}
.bp-opts{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.bp-opt{border:1px solid var(--line);border-radius:10px;background:var(--card);color:inherit;padding:6px 10px;cursor:pointer;font-size:13px;text-align:left}
.bp-opt.on{border:2px solid var(--acc);font-weight:700}
.bp-left b{font-size:18px}.bp-left.neg{color:#c0392b}
#bp-go{margin-top:12px}
</style>`);
})();
