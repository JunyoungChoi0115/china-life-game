/* ───── 구직 중에는 재직 전제 장면을 빼고, 적자가 나면 경고·대출을 보여 준다 (문구는 초안) ───── */
const isJobless=s=>!!s&&s.g==='modern'&&STAGE(s)==='ad'&&s.modernLife?.jobStatus==='unemployed';
const redMoney=s=>!!s&&s.g==='modern'&&(s.modernLife?.debt||0)>0;
(()=>{
  /* 월급·직장을 전제한 장면 */
  const NEED_JOB=new Set(['ml_savings','BJ_wfh','BJ_salarycut','BJ_return','BJ_996','BJ_promotion','BJ_zs_office']);
  [...(MODERN.daily||[]),...(MODERN.inter||[])].forEach(e=>{
    if(NEED_JOB.has(e.id)){const c=e.cond;e.cond=s=>!isJobless(s)&&c(s)}
    if(e.id==='ml_monthly_budget'){const make=e.make;e.make=s=>{const card=make(s);return isJobless(s)?{...card,x:[['이번 달은 들어올 월급이 없다. 통장 잔액과 빠져나갈 돈을 하나씩 적어 보았다.','这个月没有工资进账。你把账户余额和要支出的钱一项项列了出来。']]}:card}}
  });
  /* '밀린 생활비' 위기: 구직 중이면 월급 이야기를 하지 않는다 */
  const m=typeof ST_LO_STG!=='undefined'&&ST_LO_STG.worker&&ST_LO_STG.worker.money;
  if(m){const x=m.x,c=m.c;
    Object.defineProperty(m,'x',{get:()=>isJobless(S)?['일자리를 찾는 동안 모아 둔 돈이 거의 바닥났다. 집세와 식비를 내고 나면 남는 돈이 없다.','找工作的这段时间，积蓄快花光了。交完房租和伙食费，几乎一分不剩。']:x,configurable:true});
    Object.defineProperty(m,'c',{get:()=>isJobless(S)?c.slice(1):c,configurable:true})}
})();

/* ── 대출 ── rate: 빌린 돈에 한 번 붙는 이자, 12번의 정산에 나눠 갚는다 */
const LENDERS=[
  {id:'bank',n:['은행 소비 대출','银行消费贷款'],rate:.06,ok:s=>['employed','contract','business'].includes(s.modernLife?.jobStatus)&&(s.modernLife.creditScore??100)>=40,why:['재직 중이고 신용점수 40점 이상이어야 해요','需要有工作且信用分40以上']},
  {id:'jiebei',n:['알리페이 제베이','支付宝借呗'],rate:.15,ok:s=>(s.cal?.y||0)>=2015,why:['2015년부터 이용할 수 있어요','2015年以后才能使用']},
  {id:'family',n:['부모님께 빌리기','向父母借钱'],rate:0,ok:s=>!!s.rel?.family&&(s.modernLife?.familyLoan||0)<30000,why:['지금은 더 부탁드리기 어려워요','现在不好再开口了']},
  {id:'friend',n:['친구에게 빌리기','找朋友借钱'],rate:0,ok:s=>friendOf(s)!=null&&(s.modernLife?.friendLoan||0)<10000,why:['돈을 빌려 줄 만큼 가까운 친구가 없어요','没有关系近到能借钱的朋友']},
  {id:'biz',n:['사업자 담보 대출','经营贷'],rate:.05,ok:s=>s.modernLife?.jobStatus==='business'&&(s.modernLife.creditScore??100)>=60,why:['사업 중이고 신용점수 60점 이상이어야 해요','需要正在经营且信用分60以上']},
  {id:'online',n:['인터넷 소액 대출','网贷小额贷款'],rate:.3,ok:s=>(s.cal?.y||0)>=2013,why:['2013년부터 이용할 수 있어요','2013年以后才有']}];
const friendOf=s=>{const P=typeof curP==='function'?curP(s):null;const id=(s.D?.people||[]).map(p=>p.id).find(i=>i!==P&&i!=='family'&&s.rel?.[i]&&s.rel[i].met&&!s.rel[i].gone&&s.rel[i].v>=2&&!(s.ex&&s.ex[i]));return id||null};
const INFORMAL=['family','friend'];
/* 대출 뒤 부수 효과: 부모님께 두 번째로 손을 벌리면 큰 감점과 업적 '啃老族', 인터넷 대출은 신용점수 하락 */
function afterLoan(s,id,amt){
  const l=s.modernLife;
  if(id==='family'){
    l.familyLoanN=(l.familyLoanN||0)+1;
    if(l.familyLoanN>=2){
      if(typeof addRelPts==='function')addRelPts(s,'family',-8);
      s.v.dream=Math.max(0,(Number(s.v.dream)||0)-1);
      l.creditScore=Math.max(0,(l.creditScore??100)-5);
      s.f.add('kenlao');
      return['두 번째로 부모님께 손을 벌렸다. 엄마는 말없이 이체를 하고 돌아앉았고, 아빠의 한숨이 수화기 너머로 길게 들렸다. 꿈 −1, 부모님과의 사이가 크게 멀어졌다. 업적 「啃老族」 해금.','你第二次向父母开口。妈妈默默转了账，爸爸的叹息隔着电话很久才落下。梦想-1，与父母的关系明显疏远。解锁成就「啃老族」。']}
  }
  if(id==='friend'){
    l.friendLoan=(l.friendLoan||0)+amt;const f=friendOf(s);
    if(f&&typeof addRelPts==='function')addRelPts(s,f,-2);
  }
  if(id==='online'){l.creditScore=Math.max(0,(l.creditScore??100)-10)}
  return null;
}
const yuan=n=>Math.round(n).toLocaleString('ko-KR');
function takeLoan(s,id,extra){
  const L=LENDERS.find(x=>x.id===id),l=s.modernLife;
  if(!L||!L.ok(s)||!(l?.debt>0))return;
  if(!INFORMAL.includes(id)&&(l.loan?.bal||0)>0)return;
  const amt=Math.ceil(l.debt/1000)*1000+extra,total=Math.round(amt*(1+L.rate));
  const loan=l.loan||(l.loan={bal:0,pay:0});
  loan.bal+=total;loan.pay+=Math.ceil(total/12);
  const paid=Math.min(l.debt,(Number(s.cash)||0)+amt);
  s.cash=(Number(s.cash)||0)+amt-paid;l.debt-=paid;
  if(id==='family'){l.familyLoan=(l.familyLoan||0)+amt;if(typeof addRelPts==='function')addRelPts(s,'family',-3)}
  const bad=afterLoan(s,id,amt);
  syncMoney(s);
  const left=(Number(s.cash)||0);
  l.loanNote=[`${L.n[0]}로 ${yuan(amt)}위안을 빌려 밀린 돈 ${yuan(paid)}위안을 갚았다. 남은 ${yuan(left)}위안은 현금으로 들어왔다. 다음 정산부터 ${yuan(Math.ceil(total/12))}위안씩 갚는다.${bad?' '+bad[0]:''}`,`通过${L.n[1]}借了${yuan(amt)}元，还清了欠款${yuan(paid)}元，剩下${yuan(left)}元进了现金。从下次结算起每次还${yuan(Math.ceil(total/12))}元。${bad?bad[1]:''}`];
}
function debtHTML(){
  if(!S||S.g!=='modern')return'';
  const l=S.modernLife;if(!l)return'';
  if(!(l.debt>0)){if(!l.loanNote)return'';const n=l.loanNote;return`<div class="debtbox ok" role="status">${n[1]}<span class="ko i">${n[0]}</span></div>`}
  const busy=(l.loan?.bal||0)>0,need=Math.ceil(l.debt/1000)*1000;
  const rows=LENDERS.map(L=>{
    const blocked=!L.ok(S)?L.why:(busy&&!INFORMAL.includes(L.id)?['갚는 중인 대출이 있어요','还有贷款没还清']:null);
    const btn=extra=>`<button type="button" data-loan="${L.id}" data-extra="${extra}"${blocked?' disabled':''}>${yuan(need+extra)}元</button>`;
    return`<div class="debt-row"><span>${L.n[1]} <span class="ko i">${L.n[0]} · ${L.rate?`이자 ${Math.round(L.rate*100)}%`:'무이자'}${blocked?` · ${blocked[0]}`:''}</span></span><span>${btn(0)}${btn(5000)}</span></div>`}).join('');
  return`<div class="debtbox" role="alert"><b>⚠️ 资金赤字 · 欠款 ${yuan(l.debt)}元<span class="ko i">적자 경고 · 모자란 돈 ${yuan(l.debt)}위안</span></b>
    <p>贷款可以先还上欠款，之后分12次偿还。<span class="ko i">대출로 밀린 돈을 먼저 갚고, 이후 12번의 정산에 나눠 갚습니다.</span></p>${rows}</div>`;
}
/* ── 창업 자금 대출: 빚이 없어도 사업 분야를 고를 때와 사업 중 예산 화면에서 미리 빌릴 수 있다 ── */
const ADVANCE=[5000,10000];
function advanceBlock(s,L,amt){
  const l=s.modernLife;
  if(!L.ok(s))return L.why;
  if(!INFORMAL.includes(L.id)&&(l.loan?.bal||0)>0)return['갚는 중인 대출이 있어요','还有贷款没还清'];
  if(L.id==='family'&&(l.familyLoan||0)+amt>30000)return['지금은 더 부탁드리기 어려워요','现在不好再开口了'];
  if(L.id==='friend'&&(l.friendLoan||0)+amt>10000)return['친구에게는 이 정도가 한계예요','朋友那里借这么多不合适'];
  return null;
}
function advanceLoan(s,id,amt){
  const L=LENDERS.find(x=>x.id===id),l=s.modernLife;
  if(!L||!l||l.debt>0||!ADVANCE.includes(amt)||advanceBlock(s,L,amt))return false;
  const total=Math.round(amt*(1+L.rate)),loan=l.loan||(l.loan={bal:0,pay:0});
  loan.bal+=total;loan.pay+=Math.ceil(total/12);
  s.cash=(Number(s.cash)||0)+amt;
  if(id==='family'){l.familyLoan=(l.familyLoan||0)+amt;if(typeof addRelPts==='function')addRelPts(s,'family',-3)}
  const bad=afterLoan(s,id,amt);
  syncMoney(s);
  l.loanNote=[`${L.n[0]}로 창업 자금 ${yuan(amt)}위안을 빌렸다. 다음 정산부터 ${yuan(Math.ceil(total/12))}위안씩 갚는다.${bad?' '+bad[0]:''}`,`通过${L.n[1]}借了创业资金${yuan(amt)}元。从下次结算起每次还${yuan(Math.ceil(total/12))}元。${bad?bad[1]:''}`];
  return true;
}
function advanceHTML(){
  const l=S.modernLife,owe=l.loan?.bal||0;
  const rows=LENDERS.map(L=>{
    const why=advanceBlock(S,L,ADVANCE[0]);
    const btns=ADVANCE.map(a=>`<button type="button" data-advance="${L.id}" data-amt="${a}"${advanceBlock(S,L,a)?' disabled':''}>${yuan(a)}元</button>`).join('');
    return`<div class="debt-row"><span>${L.n[1]} <span class="ko i">${L.n[0]} · ${L.rate?`이자 ${Math.round(L.rate*100)}%`:'무이자'}${why?` · ${why[0]}`:''}</span></span><span>${btns}</span></div>`}).join('');
  return`<details class="loanbox"${owe?'':' open'}><summary>💰 创业贷款<span class="ko i">창업 자금 빌리기 · 12번의 정산에 나눠 갚아요${owe?` · 남은 대출 ${yuan(owe)}위안`:''}</span></summary>${rows}</details>`;
}
(()=>{
  let card=null;
  const baseShow=show;show=c=>{card=c;return baseShow(c)};
  const baseLayout=layout;
  layout=inner=>{
    baseLayout(inner);
    const l=S?.modernLife;
    if(!l||S.g!=='modern'||STAGE(S)!=='ad'||l.jobStatus!=='business'||l.debt>0)return;
    const budget=inner.includes('class="bp"'),profile=inner.includes('play-choices')&&card?.id==='ml_business_profile';
    if(!budget&&!profile)return;
    app.querySelector(budget?'#bp-go':'.play-choices')?.insertAdjacentHTML('beforebegin',advanceHTML());
  };
  document.addEventListener('click',e=>{
    const b=e.target.closest&&e.target.closest('[data-advance]');if(!b||b.disabled)return;
    if(!advanceLoan(S,b.dataset.advance,+b.dataset.amt))return;
    saveGame();
    if(app.querySelector('#bp-body')){ /* 예산 화면: 현금과 상환액을 다시 계산한다 */
      app.querySelector('#bp-body .bp-opt.on')?.click();
      b.closest('.loanbox').outerHTML=advanceHTML();debtRefresh();
    }else if(card?.k){show(card)} /* 빌린 돈으로 고를 수 있게 된 업종을 다시 보여 준다 */
  });
})();

/* 선택·정산 뒤에도 바로 빨간 표시와 경고가 보이도록 화면을 갱신한다 */
function debtRefresh(){
  if(typeof app==='undefined')return;
  document.body.classList.toggle('in-debt',redMoney(S));
  app.querySelectorAll('.lifebox:not(.bizbox)').forEach(e=>{if(typeof modernLifeHTML!=='function')return;const t=document.createElement('div');t.innerHTML=modernLifeHTML();const n=t.querySelector('.lifebox');if(n)e.replaceWith(n)});
  app.querySelectorAll('.cashbar').forEach(e=>{const t=document.createElement('div');t.innerHTML=cashHTML();if(t.firstElementChild)e.replaceWith(t.firstElementChild)});
  const html=debtHTML(),old=app.querySelector('.debtbox');
  if(old){if(html)old.outerHTML=html;else old.remove();return}
  if(!html)return;
  const nx=app.querySelector('#nx');
  if(nx)nx.insertAdjacentHTML('beforebegin',html);
  else app.querySelector('.col')?.insertAdjacentHTML('afterbegin',html);
}
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-loan]');if(!b||b.disabled)return;
  takeLoan(S,b.dataset.loan,+b.dataset.extra);debtRefresh();
});
document.head.insertAdjacentHTML('beforeend',`<style>
.debtbox{border:2px solid #c0392b;background:#fdecea;color:#8e1f14;border-radius:12px;padding:12px 14px;margin:10px 0;font-size:14px}
.debtbox.ok{border-color:#1e8a5a;background:#e9f7ef;color:#145c3c}
.debtbox b{display:block;font-size:15px}.debtbox .ko{display:block;font-weight:400;font-size:12px}.debtbox p{margin:6px 0 8px}
.debt-row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-top:1px solid #efc3bd;flex-wrap:wrap}
.debt-row button{margin-left:6px;padding:6px 10px;border-radius:8px;border:1px solid #c0392b;background:#fff;color:#8e1f14;font-weight:700;cursor:pointer}
.debt-row button:disabled{opacity:.4;cursor:not-allowed}
body.in-debt .cashbar{border-color:#c0392b!important;background:#fdecea;color:#c0392b}
body.in-debt .fl-bal{color:#c0392b}
.loanbox{border:1.5px solid var(--line);border-radius:12px;padding:10px 14px;margin:10px 0;font-size:14px}
.loanbox summary{cursor:pointer;font-weight:700}.loanbox .ko{display:block;font-weight:400;font-size:12px;opacity:.75}
.loanbox .debt-row{border-top-color:var(--line)}
</style>`);

/* ───── 빚이 오래 쌓이면: 독촉 경고 3번 → 배드 엔딩(老赖) ─────
 * 정산 때마다 밀린 돈(debt)이 기준 이상이면 연속 횟수를 올린다. 기준 아래로 내려오면 처음부터 다시 센다. */
const DEBT_HEAVY=10000,DEBT_END=5;
function debtWatch(s,l){
  if(!s||s.g!=='modern'||STAGE(s)!=='ad')return;
  if((l.debt||0)>=DEBT_HEAVY){
    l.debtStreak=(l.debtStreak||0)+1;
    if(l.debtStreak>=DEBT_END&&!s.f.has('over_debt')){s._follow='debt_end';return}
    if(l.debtStreak>=2&&l.debtStreak<DEBT_END){l.debtWarnN=l.debtStreak-1;s._follow='debt_warn'}
  }else{l.debtStreak=0;l.debtWarnN=0}
}
window.FOLLOW=window.FOLLOW||{};
window.FOLLOW.debt_warn=s=>{
  const l=s.modernLife,n=Math.min(3,l.debtWarnN||1),left=DEBT_END-(l.debtStreak||0);
  const T=[
   {kl:['催收 · 第1次警告','독촉 · 1차 경고'],t:['연체 독촉 문자','逾期催收短信'],
    x:[`“您的账户已逾期，请尽快还款。” 같은 문자가 하루에도 여러 번 온다. 밀린 돈은 ${yuan(l.debt)}위안. 이대로 ${left}번의 정산 안에 줄이지 못하면 더 큰 일이 생긴다는 느낌이 든다.`,`“您的账户已逾期，请尽快还款。”这样的短信一天要来好几条。欠款${yuan(l.debt)}元。如果${left}次结算内还压不下来，恐怕要出更大的事。`]},
   {kl:['催收 · 第2次警告','독촉 · 2차 경고'],t:['모르는 번호의 전화','陌生号码的来电'],
    x:[`모르는 번호가 계속 울린다. 받으면 채권 회사 직원이다. 친구와 직장에 연락이 갈 수 있다는 말까지 나왔다. 밀린 돈 ${yuan(l.debt)}위안. 앞으로 ${left}번의 정산이 남았다.`,`陌生号码一直在响。接起来是催收公司的人，甚至提到可能联系你的朋友和单位。欠款${yuan(l.debt)}元，还剩${left}次结算的时间。`]},
   {kl:['催收 · 最后警告','독촉 · 최후 경고'],t:['법원 출석 통지서','法院传票'],
    h:['중국에서는 판결을 이행하지 않으면 \'失信被执行人(신용 불이행 집행 대상자)\', 속칭 \'老赖(라오라이)\' 명단에 올라 고속철·비행기 표 구매나 고급 소비가 제한될 수 있다.','在中国，拒不履行判决的人会被列入“失信被执行人”（俗称“老赖”）名单，可能被限制购买高铁票、机票和高消费。'],
    x:[`우편함에 법원 통지서가 꽂혀 있다. 밀린 돈 ${yuan(l.debt)}위안. 다음 ${left}번의 정산 안에 줄이지 못하면 \'老赖\' 명단에 오를 수 있다는 경고문이 적혀 있다.`,`信箱里塞着法院的通知。欠款${yuan(l.debt)}元。上面写着：若${left}次结算内还压不下来，可能被列入“老赖”名单。`]}
  ][n-1];
  return{id:'ml_debt_warn',k:'event',kl:T.kl,t:T.t,h:T.h||['중국에서는 연체가 길어지면 신용 기록이 나빠지고, 채권 회사의 독촉이 단계적으로 강해진다. 상환 계획을 먼저 밝히는 편이 대부분 더 낫다.','在中国，逾期拖得越久，征信记录越差，催收也会逐步升级。主动说明还款计划，通常更有利。'],x:[T.x],
   c:[
    {t:['채권사에 연락해 분할 상환 계획을 밝힌다','联系债权方，说明分期还款计划'],run:x=>{const m=x.modernLife;m.debtStreak=Math.max(0,(m.debtStreak||0)-1);m.creditScore=Math.max(0,(m.creditScore??100)-3);m.stress=Math.min(20,(m.stress||0)+1)},fx:{hp:-1},r:['상담원은 사정을 듣고 일단 한 번의 정산 기간을 더 주었다. 숨이 한 번 돌아왔지만, 약속한 날짜는 더 무겁게 느껴졌다.','客服听完情况，暂时多给了一个结算期。你喘了口气，可约定的日子反而更沉了。']},
    {t:['부업을 구해 이번 주부터 바로 뛴다','马上找份兼职，这周就开始干'],run:x=>{x.modernLife.gigBoost=3},fx:{hp:-1,dream:-1},r:['잠을 줄이고 일감을 찾았다. 앞으로 몇 번은 일상에서 부업 제안이 더 자주 들어올 것이다.','你压缩睡眠去找活。接下来一段时间，日常里会更常遇到兼职机会。']},
    {t:['알림을 끄고 외면한다','关掉通知，当作没看见'],run:x=>{const m=x.modernLife;m.creditScore=Math.max(0,(m.creditScore??100)-6);m.stress=Math.min(20,(m.stress||0)+2)},fx:{hp:-1},r:['화면이 조용해졌다. 하지만 밀린 돈은 조용하지 않았다. 신용점수가 더 내려갔다.','屏幕安静了，欠款却不会安静。信用分又掉了一截。']}
   ]};
};
window.FOLLOW.debt_end=s=>({id:'ml_debt_end',k:'event',kl:['失信 · 终局','신용 불이행 · 종착점'],t:['“老赖” 명단','“老赖”名单'],
  h:['중국의 \'失信被执行人\' 명단은 법원이 공개하며, 올라가면 고속철·비행기 표 구매, 고급 숙박, 자녀의 사립학교 진학 등이 제한될 수 있다.','中国的“失信被执行人”名单由法院公布，被列入后可能被限制购买高铁票、机票，限制高消费，甚至子女就读私立学校。'],
  x:[[`오래 밀린 빚은 끝내 정리되지 않았다. 법원의 최종 통지서가 도착했다. 휴대폰 앱에는 \'限制高消费\' 알림이 떴고, 고속철 표 예매 화면은 더 이상 열리지 않는다.`,`拖了太久的欠款终究没有清掉。法院的最终通知送到了。手机上弹出“限制高消费”的提示，高铁订票页面再也打不开了。`]],
  c:[{t:['통지서를 접고, 빚을 안은 채 다음 삶을 정리한다','把通知折好，带着债务收拾下一段人生'],set:['over_debt'],r:['더는 미룰 수 없었다. 가장 오래 외면했던 서류를 끝까지 읽었다.','再也拖不下去了。你把躲了最久的那份文件，一字一字读完。']}]});

/* ───── 부업: 새 사건을 고르기 전, 일상에서 가끔 들어오는 작은 일거리 ─────
 * 보수는 '그 해의 베이징 시급'으로 계산한다: 시급(2024년 기준 w) × 시대 지수 × 근무 시간.
 * 학생(대학) 시기에도 들어오며, 사회문화·중국어·그 해의 유행어(밈)를 함께 보여 준다. */
const WAGE_IDX=[[2005,.2],[2008,.32],[2010,.38],[2013,.55],[2015,.68],[2018,.85],[2020,.97],[2024,1]];
const MINW=[[2005,5],[2008,8],[2010,9],[2012,12],[2015,18],[2018,22],[2020,25],[2024,26]];
const interp=(T,y)=>{if(y<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(y<=T[i][0]){const a=T[i-1],b=T[i];return a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0])}return T[T.length-1][1]};
const TREND={2005:['超女','쑤퍼뉘: 오디션 프로 〈超级女声〉에서 나온 팬덤 열풍'],2006:['恶搞','어搞: 패러디·풍자 영상이 인터넷에서 퍼지던 때'],2007:['山寨','산자이: 짝퉁·모방 제품 문화를 가리키는 말'],2008:['囧','지옹: 곤란한 얼굴을 닮은 글자로 쓰던 인터넷 표현'],2009:['蜗居','워쥐: 달팽이집, 집값에 짓눌린 도시 청년의 삶'],2010:['给力','게이리: 힘이 된다, 멋지다. 그해 최고 유행어'],2011:['淡定','딴딩: 침착하라, 동요하지 마라'],2012:['屌丝','디아오쓰: 자조하는 평범한 청년을 가리키는 말'],2013:['土豪','투하오: 돈 자랑하는 부자를 놀리는 말'],2014:['任性','런씽: 마음대로, 제멋대로. “有钱，任性”으로 유행'],2015:['颜值','옌즈: 외모 점수, 얼굴 경쟁력'],2016:['蓝瘦香菇','란쇼우샹구: “难受，想哭(괴롭고 울고 싶다)”의 사투리식 발음'],2017:['佛系','포시: 욕심 없이 흘러가는 대로 사는 태도'],2018:['锦鲤','진리: 행운의 상징 비단잉어, 행운을 비는 글에 붙는 말'],2019:['柠檬精','닝멍징: 남이 부러워 속이 신(시기하는) 사람'],2020:['打工人','다공런: 일하는 사람. 자조와 연대가 섞인 말'],2021:['躺平','탕핑: 경쟁을 내려놓고 누워 버리듯 사는 방식'],2022:['city不city','시티 부 시티: “도시적이지 않냐”는 영어 섞인 유행어'],2023:['搭子','다쯔: 한 가지 활동만 함께하는 가벼운 동반자(밥 搭子, 여행 搭子)'],2024:['班味','반웨이: 퇴근 후에도 남는 출근한 사람 특유의 피곤한 기운']};
const trendOf=y=>TREND[Math.max(2005,Math.min(2024,y))];
/* y:[시작,끝] 연도, w:2024년 기준 시급(元), hr:근무 시간 범위 */
const GIGS=[
 {id:'tutor',e:'📚',y:[2005,2024],w:100,hr:[2,3],hp:0,n:['외국인 대상 주말 중국어 과외','外国人周末汉语家教'],
  note:['HSK(汉语水平考试)는 중국어가 모국어가 아닌 사람의 실력을 1~6급으로 재는 시험이다. 성조(声调) 네 개 때문에 \'妈·麻·马·骂\'를 구분하는 연습이 초급의 단골이다.','HSK（汉语水平考试）把非母语者的汉语水平分为1到6级。四个声调让“妈、麻、马、骂”的区分成了初级的必修课。'],
  r:['“你好” 다음에는 성조가 가장 큰 벽이라는 걸 다시 느꼈다. 가르치다 보니 내 발음도 정리됐다.','教完“你好”才发现，最大的难关是声调。教着教着，你自己的发音也理顺了。']},
 {id:'proof',e:'✍️',y:[2005,2024],w:40,hr:[4,6],hp:0,n:['학원 교재 한자·병음 교정 알바','培训班教材汉字拼音校对'],
  note:['汉语拼音(병음)은 1950년대에 보급된 로마자 표기법으로, 지금도 중국 학교에서 글자를 배우기 전에 먼저 가르친다.','汉语拼音是上世纪50年代推广的拉丁字母注音方案，至今仍是中国学校识字前的第一课。'],
  r:['교정지에서 같은 오타를 세 번 잡아냈다. “的·得·地” 구분이 눈에 들어오기 시작했다.','在校样上抓到同一个错字三次。“的、得、地”的用法，终于看顺眼了。']},
 {id:'post',e:'📦',y:[2007,2024],w:28,hr:[6,8],hp:-1,n:['택배 분류 단기 알바','快递分拣短工'],
  note:['중국에서는 11월 11일 광군제(双十一)와 춘절 전에 택배가 폭증해, 분류 센터가 단기 인력을 대량으로 뽑는다. 광군제는 2009년 알리바바 쇼핑 행사로 시작됐다.','中国每年“双十一”和春节前包裹暴增，分拣中心会大量招短工。双十一最早是2009年淘宝的购物节。'],
  r:['상자에 붙은 지역 코드를 외울 만큼 반복했다. 허리는 아팠지만, 손에는 그날의 일당이 쥐여졌다.','你把箱子上的区域码都背熟了。腰很酸，手里却攥着当天的日薪。']},
 {id:'xhs',e:'📝',y:[2016,2024],w:60,hr:[2,4],hp:0,n:['샤오홍슈 맛집 리뷰 원고 대필','小红书探店文案代写'],
  note:['샤오홍슈(小红书)에서는 사용 경험을 공유해 구매 욕구를 일으키는 글을 \'种草(씨를 뿌린다)\'라고 부르고, 반대로 마음을 접게 하는 건 \'拔草(풀을 뽑는다)\'다.','在小红书上，分享体验、引发购买欲叫“种草”，反过来劝退叫“拔草”。'],
  r:['“一口入魂” 같은 표현을 일곱 번 고쳐 쓴 끝에 원고가 통과됐다. 광고 문구에도 문법과 리듬이 있다.','把“一口入魂”之类的说法改了七遍才过稿。你发现，广告文案也自有语法和节奏。']},
 {id:'expo',e:'🎤',y:[2005,2024],w:60,hr:[6,8],hp:-1,n:['전시회 통역·안내 보조','展会翻译与引导'],
  note:['중국의 전시회·상담에서는 \'名片(명함)\'을 두 손으로 주고받는 것이 기본 예의다. 받자마자 주머니에 넣지 않고 잠시 읽는 것도 존중의 표시다.','在中国的展会和商谈中，用双手递接名片是基本礼节，接过后先看一看再收起，也是尊重的表示。'],
  r:['두 손으로 명함을 받으며 목례하자 상대의 표정이 풀렸다. 하루 종일 서 있었지만 통역 한 마디의 값을 실감했다.','你双手接过名片、点头致意，对方的神情松了下来。站了一整天，却真切体会到一句翻译的价值。']},
 {id:'night',e:'🏪',y:[2007,2024],w:25,hr:[6,8],hp:-1,n:['편의점 야간 근무 대타','便利店夜班代班'],
  note:['중국 대도시의 편의점은 도시락 데우기, 공과금 납부, 택배 수령까지 하는 생활 거점이다. 야간 직원을 \'夜班\'이라 하고, 손님이 \'扫码\'로 결제하는 장면이 일상이다.','中国大城市的便利店可以热饭、缴费、取快递，是生活的据点。夜班店员与“扫码”付款，是日常的一幕。'],
  r:['새벽 세 시, 밤샘하는 손님들과 나눈 짧은 인사가 이상하게 위로가 됐다.','凌晨三点，与熬夜客人互相打的几句招呼，莫名让人安心。']},
 {id:'rider',e:'🛵',y:[2014,2024],w:30,hr:[5,8],hp:-1,n:['배달 라이더 하루 체험','外卖骑手一日体验'],
  note:['중국 배달 라이더(外卖骑手)는 앱 알고리즘이 정한 시간 안에 배달해야 해, 노동 환경에 대한 사회적 논의가 이어져 왔다. 대표 앱은 美团(메이퇀)과 饿了么(어러머)다.','中国外卖骑手要在平台算法设定的时间内送达，劳动环境一直是社会讨论的话题。主要平台是美团和饿了么。'],
  r:['“超时” 알림이 뜰 때마다 심장이 철렁했다. 문 앞에서 받아 든 사람의 “谢谢” 한마디가 의외로 컸다.','每次弹出“超时”提醒，心都会一紧。可门口那句“谢谢”，意外地分量不轻。']},
 {id:'market',e:'🏮',y:[2005,2024],w:25,hr:[4,6],hp:0,n:['주말 야시장 점포 도우미','周末夜市摊位帮工'],
  note:['야시장(夜市)은 중국 도시의 오래된 풍경으로, 가격 흥정과 \'吆喝(호객 소리)\'가 한 세트다. 흥정할 때는 \'便宜点儿吧(좀 싸게 해 주세요)\'가 첫마디다.','夜市是中国城市由来已久的风景，讨价还价和“吆喝”缺一不可。砍价的第一句往往是“便宜点儿吧”。'],
  r:['호객 소리를 처음 내 보는 목은 금방 갈라졌다. “便宜点儿吧”를 수십 번 들으며 흥정의 리듬을 익혔다.','第一次吆喝，嗓子很快就哑了。听了几十遍“便宜点儿吧”，你摸到了讨价还价的节奏。']},
 {id:'label',e:'🏷️',y:[2018,2024],w:30,hr:[4,6],hp:0,n:['AI 학습용 데이터 라벨링','AI数据标注'],
  note:['중국어는 띄어쓰기가 없어 \'分词(문장을 단어로 나누는 일)\'가 자연어 처리의 첫 관문이다. 예: “南京市长江大桥”는 어디서 끊느냐에 따라 뜻이 달라진다.','汉语没有空格，“分词”是自然语言处理的第一道关口。例如“南京市长江大桥”，断在哪里意思就不同。'],
  r:['띄어쓰기 없는 문장에 경계선을 긋다 보니, 중국어가 얼마나 문맥에 기대는 언어인지 새삼 느꼈다.','在没有空格的句子里画分词线，你才体会到汉语多么依赖语境。']},
 {id:'craft',e:'🎨',y:[2012,2024],w:45,hr:[4,6],hp:0,n:['전통 공예 체험 수업 보조','非遗体验课助教'],
  note:['중국의 \'非遗(비물질문화유산)\' 체험 수업은 종이 오리기(剪纸), 매듭(中国结), 서예 등을 직접 해 보는 프로그램이다. 剪纸는 2009년 유네스코 무형유산에 올랐다.','中国的“非遗”体验课，让人亲手尝试剪纸、中国结、书法等技艺。剪纸于2009年列入联合国教科文组织非遗名录。'],
  r:['빨간 종이를 접어 오리는 손놀림을 따라 하다 보니, 아이들의 “哇” 소리에 피로가 풀렸다.','跟着折叠、剪红纸的手法，孩子们的一声“哇”，让疲惫烟消云散。']},
 {id:'math',e:'🧮',y:[2005,2024],w:80,hr:[2,3],hp:0,n:['중학생 수학·영어 과외','初中生数学英语家教'],
  note:['중국의 \'补课(보충 수업)\' 문화는 시험 경쟁과 맞물려 있어, 가정교사 수요가 학기마다 크게 늘어난다. 2021년 \'双减\' 정책으로 학원 규제가 크게 강화됐다.','中国的“补课”文化与考试竞争紧密相连，家教需求每个学期都大增。2021年“双减”政策大幅收紧了校外培训。'],
  r:['풀이법보다 “왜 틀렸는지”를 먼저 묻는 편이 더 잘 먹혔다. 학부모가 엄지를 세워 보였다.','比起教解法，先问“为什么错”更管用。家长竖起了大拇指。']},
 {id:'wedding',e:'💒',y:[2005,2024],w:40,hr:[4,6],hp:0,n:['결혼식 안내·방명록 도우미','婚礼迎宾与礼金登记'],
  note:['중국 결혼식에서는 축의금을 붉은 봉투(红包)에 넣고, 하객 이름과 금액을 장부에 적는 \'登记礼金\' 역할이 따로 있다.','中国婚礼上，礼金装在红包里，并有专人在簿子上登记宾客姓名与金额。'],
  r:['장부에 이름을 또박또박 적다가, 모르는 사람들의 축복이 오가는 장면을 가까이서 보았다.','在簿子上一笔一画地登记名字，近距离看着陌生人之间的祝福来来往往。']},
 /* 시대 한정 일거리 */
 {id:'flyer',e:'📄',y:[2005,2018],w:18,hr:[4,6],hp:-1,n:['캠퍼스 전단·홍보물 돌리기','校园发传单'],
  note:['\'发传单\'은 학생 알바의 대명사다. \'地推(현장 홍보)\'라고도 하며, 2013년 이후에는 QR코드를 스캔해 공식 계정을 팔로우하면 선물을 주는 방식이 흔해졌다.','“发传单”几乎是学生兼职的代名词，也叫“地推”。2013年后，扫码关注公众号送小礼品成了常见做法。'],
  r:['“同学，了解一下？”를 백 번쯤 외치자, 거절당하는 일에도 조금씩 무뎌졌다.','“同学，了解一下？”喊了上百遍，被拒绝这件事也渐渐麻木了。']},
 {id:'netcafe',e:'🖥️',y:[2005,2014],w:22,hr:[8,10],hp:-1,n:['PC방(网吧) 야간 관리 알바','网吧夜班网管'],
  note:['중국 \'网吧(PC방)\'는 2000년대 청년 문화의 한 축이었고, 미성년자의 출입은 법으로 금지돼 있다. 야간 직원은 \'网管\'이라고 불렀다.','“网吧”曾是2000年代青年文化的一角，法律禁止未成年人进入。负责看场的人叫“网管”。'],
  r:['라면 냄새와 키보드 소리 속에서 새벽을 보냈다. 손님이 “网管，开机！” 하고 부를 때마다 몸이 먼저 반응했다.','在泡面味和键盘声里熬过了凌晨。客人一声“网管，开机！”，身体比脑子先动了起来。']},
 {id:'olympic',e:'🏅',y:[2008,2008],w:35,hr:[6,8],hp:-1,n:['올림픽 기간 호텔·상점 임시 통역 알바','奥运期间酒店商铺临时翻译'],
  note:['2008년 베이징 올림픽 때는 \'北京欢迎你\'를 걸고 도시 전체가 외국인 응대 준비에 나섰고, 길거리 간판의 영어 표기도 정비됐다.','2008年北京奥运期间，全城以“北京欢迎你”为主题迎接外宾，路牌商铺的英文标识也被整顿。'],
  r:['“Welcome to Beijing”을 하루에 백 번 말했다. 외국 손님이 “谢谢”라고 어색하게 답하는 순간이 가장 기억에 남았다.','一天说了上百遍“Welcome to Beijing”。外国客人生硬地回一句“谢谢”，是最难忘的瞬间。']},
 {id:'campus',e:'💻',y:[2008,2013],w:22,hr:[3,5],hp:0,n:['人人网·QQ空间 캠퍼스 행사 홍보','人人网、QQ空间校园活动推广'],
  note:['2000년대 말 중국 대학생은 \'人人网(구 校内网)\'과 \'QQ空间\'에서 소통했다. 글자를 일부러 비틀어 쓰는 \'火星文(화성어)\'이 유행했고, QQ의 \'偷菜(채소 훔치기)\' 게임이 온 캠퍼스를 휩쓸었다.','2000年代末，中国大学生在“人人网”和“QQ空间”上交流，故意变形写字的“火星文”流行一时，QQ上的“偷菜”游戏席卷校园。'],
  r:['동아리 행사 글에 “顶！” 댓글이 쌓이는 걸 지켜봤다. 火星文으로 쓴 제목이 의외로 클릭을 많이 받았다.','社团活动帖下“顶！”的回复越叠越高。用火星文写的标题，点击量出乎意料地高。']},
 {id:'taobao',e:'🛍️',y:[2009,2022],w:22,hr:[6,8],hp:0,n:['타오바오 쇼핑몰 온라인 고객 응대','淘宝网店在线客服'],
  note:['타오바오 고객 응대는 손님을 \'亲(친구야)\'라고 부르는 말투로 유명하다. \'亲，包邮哦~(배송비 무료예요)\'가 대표 문장이고, 이 \'亲\'체는 인터넷 유행어로 퍼졌다.','淘宝客服以称呼顾客“亲”闻名，“亲，包邮哦~”成了代表句式，这种“亲”体后来成了网络流行语。'],
  r:['“亲，在的哦~” 인사를 하루 종일 쳤다. 손님의 불만을 달래는 법이 문장 속에 다 들어 있었다.','“亲，在的哦~”打了一整天。安抚顾客的门道，全藏在那几句话里。']},
 {id:'weishang',e:'📱',y:[2013,2019],w:30,hr:[3,5],hp:0,n:['위챗 모멘트 판매·해외구매 대행 도우미','微信朋友圈微商代购助理'],
  note:['\'微商\'은 위챗 모멘트(朋友圈)로 물건을 파는 개인 판매를 말한다. 여러 사진을 도배하듯 올려 \'刷屏\'이라는 말이 생겼고, \'代购\'(해외구매 대행)이 크게 늘었다.','“微商”指靠微信朋友圈卖货的个人销售。连续发图占满屏幕叫“刷屏”，“代购”也随之盛行。'],
  r:['사진 보정과 문구 다듬기가 일의 절반이었다. “朋友圈 屏蔽”를 당하지 않는 요령도 배웠다.','修图和润色文案占了一半工作量。你还学会了怎样不被人“屏蔽朋友圈”。']},
 {id:'bilibili',e:'📺',y:[2012,2024],w:45,hr:[3,4],hp:0,n:['B站 영상 자막·弹幕 번역 보조','B站字幕与弹幕翻译助理'],
  note:['B站(비리비리)는 영상 위로 흐르는 댓글 \'弹幕(탄막)\'으로 유명하다. \'前方高能(앞쪽 하이라이트 주의)\', \'爷青回(내 청춘이 돌아왔다)\', \'awsl\' 같은 말이 여기서 퍼졌다.','B站以飘过画面的评论“弹幕”闻名。“前方高能”“爷青回”“awsl”之类的话就是从这里传开的。'],
  r:['“前方高能”를 어떻게 옮길지 고민하다가, 번역은 뜻보다 분위기를 옮기는 일이라는 걸 알았다.','为“前方高能”该怎么译想了很久，才明白翻译传的是气氛，而不只是字面意思。']},
 {id:'short',e:'🎬',y:[2018,2024],w:45,hr:[3,5],hp:0,n:['숏폼(抖音) 영상 편집 보조','抖音短视频剪辑助理'],
  note:['抖音(더우인) 영상 편집에서는 음악 박자에 맞춰 장면을 자르는 \'卡点\'이 기본이다. 짧은 영상 속 첫 3초가 승부라는 \'黄金三秒\'라는 말도 쓴다.','抖音剪辑里，按音乐节拍切画面叫“卡点”，开头三秒定胜负又叫“黄金三秒”。'],
  r:['“卡点” 한 번 맞추려고 같은 구간을 스무 번 돌려 보았다. 영상이 끝나자 “这波可以” 하는 칭찬이 돌아왔다.','为了卡准一个“点”，同一段反复看了二十遍。成片后收到一句“这波可以”。']},
 {id:'live',e:'🎙️',y:[2019,2024],w:50,hr:[4,6],hp:-1,n:['라이브 커머스 보조 진행(助播)','直播带货助播'],
  note:['라이브 커머스에서는 시청자를 \'家人们(가족 여러분)\'이라 부르고, \'3、2、1，上链接！(셋, 둘, 하나, 링크 올립니다)\'로 판매를 시작한다.','直播带货里，主播称观众为“家人们”，并以“3、2、1，上链接！”开卖。'],
  r:['“家人们” 소리를 하루 백 번쯤 외쳤다. 재고 숫자를 외치는 순간의 긴장감이 심장을 두드렸다.','“家人们”一天喊了上百遍。报出库存数字的那一刻，心跳都跟着加速。']},
 {id:'script',e:'🕵️',y:[2018,2024],w:40,hr:[5,7],hp:0,n:['剧本杀(대본 추리 게임) 진행자 보조','剧本杀店DM助理'],
  note:['剧本杀는 각자 인물 대본을 받아 범인을 찾는 추리 게임으로, 2018년 이후 중국 청년 사이에서 유행했다. 진행자를 \'DM(Dungeon Master)\'이라 부른다.','剧本杀是各人拿人物剧本、推理找出凶手的游戏，2018年后在中国年轻人中流行。主持人叫“DM”。'],
  r:['사건 시간표를 외워 두었다가 힌트를 흘려주는 타이밍을 배웠다. 손님이 “DM，再给点提示！” 하고 졸랐다.','你把案发时间线背熟，学会了何时递出线索。客人央求：“DM，再给点提示！”']},
 {id:'citywalk',e:'🚶',y:[2022,2024],w:60,hr:[3,4],hp:0,n:['City Walk 동네 산책 가이드 보조','City Walk 胡同漫游向导助理'],
  note:['\'City Walk\'는 목적지 없이 도시 골목을 걸으며 즐기는 산책으로, 2022~2023년 중국 SNS에서 크게 유행했다. 베이징 후통(胡同), 상하이 옛 골목이 인기였다.','“City Walk”指没有目的地、边走边逛城市街巷，2022至2023年在中国社交平台火了起来，北京胡同、上海老弄堂尤受欢迎。'],
  r:['후통 담벼락 앞에서 “松弛感” 이라는 말이 왜 유행하는지 알 것 같았다. 걷는 것도 일이 되는 시대였다.','在胡同的墙根下，你有点明白“松弛感”为什么会火。走路也能成为工作的年代。']}
];
/* ── 부업 상자(상시) ──
 * 이벤트 카드 대신 왼쪽 패널에 계속 떠 있다. 새 사건이 시작되기 전까지 최대 3번 할 수 있고(next()에서 초기화),
 * 3번을 모두 하면 몸이 상해 수치 하나(돈·꿈·연애·체력)가 -1, 60% 확률로 직무 능력·실무 경험이 +1 된다. */
window.sideGig=()=>null;
const GIG_MAX=3,STAT4=[['money','金钱','돈'],['dream','梦想','꿈'],['bond','心动','연애'],['hp','体力','체력']];
const gigOn=s=>{if(!s||s.g!=='modern'||s.i<0)return false;const st=STAGE(s);if(st!=='ad'&&st!=='uni')return false;if(st==='ad'&&!(s.modernLife||{}).started)return false;return true};
const gigYear=s=>+((s.D.scenes[s.i]||{}).y||0);
const gigRoll=(s,g)=>{const y=gigYear(s),idx=interp(WAGE_IDX,y),minw=Math.round(interp(MINW,y)),r5=n=>Math.max(5,Math.round(n/5)*5);
  const rate=Math.max(minw,Math.round(g.w*idx)),hrs=g.hr[0]+Math.floor(Math.random()*(g.hr[1]-g.hr[0]+1));
  return{id:g.id,rate,hrs,pay:r5(rate*hrs*(.9+Math.random()*.25))}};
const gigState=s=>{
  if(!s.gig||s.gig.i!==s.i){const y=gigYear(s),pool=GIGS.filter(g=>y>=g.y[0]&&y<=g.y[1]).sort(()=>Math.random()-.5).slice(0,3);
    s.gig={i:s.i,left:GIG_MAX,used:0,offers:pool.map(g=>gigRoll(s,g)),msg:null}}
  return s.gig};
window.gigReset=s=>{if(s)s.gig=null};     // next()가 새 사건으로 넘어갈 때 부른다
window.gigHTML=()=>{
  if(typeof S==='undefined'||!gigOn(S))return'';
  const g=gigState(S),y=gigYear(S),tr=trendOf(y),by=id=>GIGS.find(x=>x.id===id);
  const btns=g.offers.map((o,k)=>{const d=by(o.id);if(!d)return'';
    return`<button type="button" data-gig="${k}"${g.left<=0?' disabled':''} title="${(d.note[0]||'').replace(/"/g,'&quot;')}">${d.e} ${d.n[1]}<span class="ko i">${d.n[0]}</span><small>시급 약 ${o.rate}위안 · ${o.hrs}시간 → +${o.pay}위안${d.hp<0?' · 체력 −1':''}</small></button>`}).join('');
  const m=g.msg?`<div class="gg-res"><b>${g.msg.h[1]}<span class="ko i">${g.msg.h[0]}</span></b>${L(g.msg.r)}${g.msg.warn?`<div class="gg-warn">${L(g.msg.warn)}</div>`:''}</div>`:'';
  return`<details class="gigbox gig-phone" aria-label="부업"${S.gigOpen?' open':''}><summary class="gg-h"><b>副业<span class="ko i">부업</span></b><span class="gg-m"><b>${g.left}</b>/${GIG_MAX}</span></summary>
    <p class="gg-t">${L(['下一件事开始前，最多还能做几次（共三次）。','다음 사건이 시작되기 전까지 남은 횟수입니다.'])}</p><p class="gg-t">${L([`${y}年的流行语：${tr[0]}。连做三次会累垮身体。`,`${y}년 유행어: ${tr[0]} — ${tr[1].split(':')[0]}. 세 번을 몰아서 하면 몸이 상한다.`])}</p>
    <div class="gg-b">${btns}</div>${m}</details>`};
function gigRefresh(){
  if(typeof app==='undefined')return;
  const html=window.gigHTML(),old=app.querySelector('.gigbox');
  if(old){if(html)old.outerHTML=html;else old.remove()}
  else if(html){const ul=app.querySelector('.relbox .rp-body>ul');if(ul)ul.insertAdjacentHTML('beforebegin',html)}
  const sm=app.querySelector('.side-main');if(sm&&typeof meHTML==='function'&&typeof statsHTML==='function')sm.innerHTML=meHTML()+statsHTML(true);
  if(typeof debtRefresh==='function')debtRefresh();
  if(typeof sleuthRefresh==='function')try{sleuthRefresh()}catch(e){}
}
function gigDo(k){
  const s=S;if(!gigOn(s))return;const g=gigState(s);if(g.left<=0)return;
  const o=g.offers[k],d=o&&GIGS.find(x=>x.id===o.id);if(!d)return;
  s.cash=(Number(s.cash)||0)+o.pay;
  if(d.hp&&s.v&&'hp' in s.v)s.v.hp=Math.max(1,(Number(s.v.hp)||0)+d.hp);
  g.left--;g.used++;
  g.msg={h:[d.n[0],d.n[1]],r:[`${d.r[0]} (+${o.pay}위안)`,`${d.r[1]}（+${o.pay}元）`]};
  g.offers[k]=gigRoll(s,d);
  if(g.used>=GIG_MAX){
    const st=STAT4[Math.floor(Math.random()*4)],l=s.modernLife||(s.modernLife={});
    if(s.v&&st[0] in s.v)s.v[st[0]]=Math.max(0,(Number(s.v[st[0]])||0)-1);
    let up=null;if(Math.random()<.6){if(Math.random()<.5){l.skill=(l.skill||0)+1;up=['직무 능력 +1','职务能力 +1']}else{l.experience=(l.experience||0)+1;up=['실무 경험 +1','实务经验 +1']}}
    g.msg.warn=[`세 번 연달아 뛰었더니 몸이 버티질 못했다. ${st[2]} −1${up?' · '+up[0]:''}`,`连着干了三次，身体吃不消了。${st[1]} −1${up?' · '+up[1]:''}`];
  }
  if(typeof syncMoney==='function')syncMoney(s);
  gigRefresh();
  if(typeof saveGame==='function')saveGame();
}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-gig]');if(b&&!b.disabled)gigDo(+b.dataset.gig)});
document.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('gigbox'))S.gigOpen=e.target.open},true);
