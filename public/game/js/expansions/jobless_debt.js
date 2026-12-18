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
