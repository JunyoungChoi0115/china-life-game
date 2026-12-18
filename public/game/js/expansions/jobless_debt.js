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

/* ───── 부업: 새 사건을 고르기 전, 일상에서 가끔 들어오는 작은 일거리 ───── */
const GIGS=[
 {id:'tutor',e:'📚',n:['외국인 대상 주말 중국어 과외','外国人周末汉语家教'],p:[200,420],hp:0,
  note:['HSK(汉语水平考试)는 중국어가 모국어가 아닌 사람의 실력을 1~6급으로 재는 시험이다. 외국인 과외 수요가 꾸준하다.','HSK（汉语水平考试）把非母语者的汉语水平分为1到6级，外国人的家教需求一直很稳定。'],
  r:['“你好”와 “谢谢” 다음에는 성조가 가장 큰 벽이라는 걸 다시 느꼈다. 가르치다 보니 내 발음도 정리됐다.','教完“你好”和“谢谢”才发现，最大的难关是声调。教着教着，你自己的发音也理顺了。']},
 {id:'proof',e:'✍️',n:['학원 교재 한자·병음 교정 알바','培训班教材汉字拼音校对'],p:[160,320],hp:0,
  note:['한자의 병음(拼音)은 1950년대에 보급된 로마자 표기법으로, 지금도 중국 학교에서 글자를 배우기 전에 먼저 가르친다.','汉语拼音是上世纪50年代推广的拉丁字母注音方案，至今仍是中国学校识字前的第一课。'],
  r:['교정지에서 같은 오타를 세 번 잡아냈다. 마감 직전의 서늘한 집중력이 오랜만에 돌아왔다.','在校样上抓到同一个错字三次。久违的、临近截稿的那种集中力回来了。']},
 {id:'post',e:'📦',n:['택배 분류 단기 알바','快递分拣短工'],p:[150,300],hp:-1,
  note:['중국에서는 11월 11일 광군제(双十一)와 춘절 전에 택배가 폭증해, 분류 센터가 단기 인력을 대량으로 뽑는다.','中国每年“双十一”和春节前包裹暴增，分拣中心会大量招短工。'],
  r:['상자에 붙은 지역 코드를 외울 만큼 반복했다. 허리는 아팠지만, 손에는 그날의 일당이 쥐여졌다.','你把箱子上的区域码都背熟了。腰很酸，手里却攥着当天的日薪。']},
 {id:'xhs',e:'📝',n:['샤오홍슈 맛집 리뷰 원고 대필','小红书探店文案代写'],p:[100,260],hp:0,
  note:['샤오홍슈(小红书)에서는 사용해 본 경험을 공유해 구매 욕구를 일으키는 글을 \'种草(종차오, 씨를 뿌린다)\'라고 부른다.','在小红书上，分享体验、引发别人购买欲的内容叫“种草”。'],
  r:['“一口入魂” 같은 표현을 일곱 번 고쳐 쓴 끝에 원고가 통과됐다. 광고 문구에도 문법과 리듬이 있다는 걸 배웠다.','把“一口入魂”之类的说法改了七遍才过稿。你发现，广告文案也自有语法和节奏。']},
 {id:'expo',e:'🎤',n:['전시회 통역·안내 보조','展会翻译与引导'],p:[300,600],hp:-1,
  note:['중국의 대형 전시회에서는 \'名片(명함)\'을 두 손으로 주고받는 것이 기본 예의다.','在中国的大型展会上，用双手递接名片是基本礼节。'],
  r:['두 손으로 명함을 받으며 목례하는 순간 상대의 표정이 풀렸다. 하루 종일 서 있었지만 통역 한 마디의 값을 실감했다.','你双手接过名片、点头致意的瞬间，对方的神情松了下来。站了一整天，却真切体会到一句翻译的价值。']},
 {id:'night',e:'🏪',n:['편의점 야간 근무 대타','便利店夜班代班'],p:[130,260],hp:-1,
  note:['중국 대도시의 편의점은 도시락 데우기, 공과금 납부, 택배 수령까지 하는 생활 거점이다.','中国大城市的便利店可以热饭、缴费、取快递，是生活的据点。'],
  r:['새벽 세 시, 밤샘하는 손님들과 나눈 짧은 인사가 이상하게 위로가 됐다.','凌晨三点，与熬夜客人互相打的几句招呼，莫名让人安心。']},
 {id:'rider',e:'🛵',n:['배달 라이더 하루 체험','外卖骑手一日体验'],p:[140,300],hp:-1,
  note:['중국 배달 라이더(外卖骑手)는 앱 알고리즘이 정한 시간 안에 배달해야 해, 사회적으로 노동 환경 논의가 이어져 왔다.','中国外卖骑手要在平台算法设定的时间内送达，劳动环境一直是社会讨论的话题。'],
  r:['“超时” 알림이 뜰 때마다 심장이 철렁했다. 문 앞에서 받아 든 사람의 “谢谢” 한마디가 의외로 컸다.','每次弹出“超时”提醒，心都会一紧。可门口那句“谢谢”，意外地分量不轻。']},
 {id:'market',e:'🏮',n:['주말 야시장 점포 도우미','周末夜市摊位帮工'],p:[120,260],hp:0,
  note:['야시장(夜市)은 중국 도시의 오래된 풍경으로, 가격 흥정과 \'吆喝(요우허, 호객 소리)\'가 한 세트다.','夜市是中国城市由来已久的风景，讨价还价和“吆喝”缺一不可。'],
  r:['호객 소리를 처음 내 보는 목은 금방 갈라졌다. 그래도 손님과 오간 흥정이 오래 기억에 남았다.','第一次吆喝，嗓子很快就哑了。可和客人讨价还价的场面，却记了很久。']},
 {id:'label',e:'🏷️',n:['AI 학습용 데이터 라벨링','AI数据标注'],p:[90,220],hp:0,
  note:['중국어는 띄어쓰기가 없어 \'分词(문장을 단어로 나누는 일)\'가 자연어 처리의 첫 관문이다.','汉语没有空格，“分词”是自然语言处理的第一道关口。'],
  r:['띄어쓰기 없는 문장에 경계선을 긋다 보니, 중국어가 얼마나 문맥에 기대는 언어인지 새삼 느꼈다.','在没有空格的句子里画分词线，你才体会到汉语多么依赖语境。']},
 {id:'craft',e:'🎨',n:['전통 공예 체험 수업 보조','非遗体验课助教'],p:[180,340],hp:0,
  note:['중국의 \'非遗(비물질문화유산)\' 체험 수업은 종이 오리기(剪纸), 매듭(中国结), 서예 등을 직접 해 보는 프로그램이다.','中国的“非遗”体验课，让人亲手尝试剪纸、中国结、书法等传统技艺。'],
  r:['빨간 종이를 접어 오리는 손놀림을 따라 하다 보니, 아이들의 \'우와\' 소리에 피로가 풀렸다.','跟着折叠、剪红纸的手法，孩子们的一声“哇”，让疲惫烟消云散。']},
 {id:'math',e:'🧮',n:['중학생 수학·영어 과외','初中生数学英语家教'],p:[200,400],hp:0,
  note:['중국의 \'补课(보충 수업)\' 문화는 시험 경쟁과 맞물려 있어, 가정교사 수요가 학기마다 크게 늘어난다.','中国的“补课”文化与考试竞争紧密相连，每个学期家教需求都会大增。'],
  r:['문제를 푸는 법보다 \'왜 틀렸는지\'를 먼저 묻는 편이 더 잘 먹혔다. 학부모가 엄지를 세워 보였다.','比起教解法，先问“为什么错”更管用。家长竖起了大拇指。']},
 {id:'wedding',e:'💒',n:['결혼식 안내·방명록 도우미','婚礼迎宾与礼金登记'],p:[150,300],hp:0,
  note:['중국 결혼식에서는 축의금을 붉은 봉투(红包)에 넣고, 하객 이름과 금액을 장부에 적는 \'登记礼金\' 역할이 따로 있다.','中国婚礼上，礼金装在红包里，并有专人在簿子上登记宾客姓名与金额。'],
  r:['장부에 이름을 또박또박 적다가, 모르는 사람들의 축복이 오가는 장면을 가까이서 보았다.','在簿子上一笔一画地登记名字，近距离看着陌生人之间的祝福来来往往。']}
];
window.sideGig=s=>{
  if(!s||s.g!=='modern'||STAGE(s)!=='ad'||!s.modernLife||s.i<0)return null;
  const l=s.modernLife;if(!l.started)return null;
  if(s._gigAt!=null&&s.i-s._gigAt<2)return null;
  const debt=(l.debt||0)>0,boost=(l.gigBoost||0)>0;
  const p=boost?.7:debt?.5:l.jobStatus==='unemployed'?.42:.2;
  if(Math.random()>=p)return null;
  if(boost)l.gigBoost--;
  s._gigAt=s.i;
  const pool=GIGS.slice().sort(()=>Math.random()-.5).slice(0,3);
  const opt=g=>({t:[`${g.e} ${g.n[0]}`,`${g.e} ${g.n[1]}`],note:g.note,cul:1,
    run:x=>{const a=Math.round((g.p[0]+Math.random()*(g.p[1]-g.p[0]))/10)*10;x._gigGot=a;x.cash=(Number(x.cash)||0)+a;if(g.hp)x.v.hp=Math.max(1,Math.min(10,(Number(x.v.hp)||0)+g.hp));if(typeof syncMoney==='function')syncMoney(x)},
    r:x=>[`${g.r[0]} (+${yuan(x._gigGot||0)}위안)`,`${g.r[1]}（+${yuan(x._gigGot||0)}元）`]});
  return{id:'ml_side_gig',k:'event',kl:['日常 · 副业','일상 · 부업 제안'],t:['짬이 난 하루, 들어온 일거리','闲下来的一天，送上门的零活'],
    h:['중국에서는 본업 외에 하는 일을 \'副业(푸예)\'라 부르고, 최근에는 부업으로 수입을 늘리는 일을 \'斜杠青年(사선 청년)\'이라 부르며 자연스럽게 여긴다.','在中国，本职之外的工作叫“副业”，靠多份收入生活的年轻人也被称为“斜杠青年”。'],
    x:[['다음 일을 고르기 전, 잠깐 숨을 돌리는 사이 몇 가지 일거리 연락이 들어왔다. 큰돈은 아니지만 이번 달 생활비에는 보탬이 된다.','在选下一件事之前，趁着喘口气的空隙，收到了几条零活的消息。钱不多，但够给这个月的生活费添点底。']],
    c:[...pool.map(opt),{t:['오늘은 일하지 않고 푹 쉰다','今天不干活，好好休息'],fx:{hp:1},r:['돈은 한 푼도 벌지 못했지만, 몸이 가벼워졌다. 쉬는 것도 다음 일을 위한 준비다.','一分钱没赚，身子却轻快了。休息也是为下一件事做准备。']}]};
};
