/* ═══ expansions/admin_tools.js · 관리자 전용 테스트 도구 ═══
   1) 시점 점프   2) 인물 관계 설정   3) 이벤트 로그 · 조건 통과 후보 · 오류 표시
   관리자 켜기: 개발자 도구 콘솔에서 DEX.admin(true)  /  끄기: DEX.admin(false)
   일반 플레이어에게는 아무것도 만들어지지 않는다. 로그만 조용히 모은다(최대 300건). */
(()=>{
const isAdm=()=>!!(window.DEX&&typeof DEX.isAdmin==='function'&&DEX.isAdmin());
const LOG=[],ERR=[];
const MAXLOG=300;
const pair=v=>{try{const r=typeof v==='function'?v(S):v;return Array.isArray(r)?String(r[0]):String(r==null?'':r)}catch(e){return''}};
const esc2=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ── 상태 스냅샷: 이전 화면과 비교해 직전 선택의 효과(스탯·현금·호감)를 로그에 남긴다 ── */
let prev=null;
const snap=()=>{
  if(typeof S==='undefined'||!S||!S.v)return null;
  const rel={};for(const k in (S.rel||{}))rel[k]=S.rel[k].pt!=null?S.rel[k].pt:(S.rel[k].v||0)*10;
  return{v:{...S.v},cash:Number(S.cash)||0,rel,partner:S.partner||null};
};
const diff=(a,b)=>{
  if(!a||!b)return'';
  const out=[];
  for(const k in b.v){const d=b.v[k]-(a.v[k]||0);if(d)out.push(`${k} ${d>0?'+':''}${d}`)}
  const dc=b.cash-a.cash;if(dc)out.push(`현금 ${dc>0?'+':''}${dc}`);
  for(const k in b.rel){const d=b.rel[k]-(a.rel[k]||0);if(d)out.push(`${k} 호감 ${d>0?'+':''}${d}`)}
  if(a.partner!==b.partner)out.push(`연인 ${a.partner||'없음'}→${b.partner||'없음'}`);
  return out.join(', ');
};
let lastC=null;

/* ── show() 를 감싸 화면에 뜨는 장면·이벤트를 기록 ── */
const wrapShow=()=>{
  if(typeof window.show!=='function'||window.show.__adm)return;
  const orig=window.show;
  const w=function(c){
    try{
      const now=snap();
      LOG.push({n:(LOG.length?LOG[LOG.length-1].n:0)+1,y:c&&c.y!=null?String(c.y):'',id:(c&&c.id)||'',k:c?(c.k||'scene'):'',t:pair(c&&c.t),
        anc:typeof S!=='undefined'&&S?S.anc:null,d:diff(prev,now)});
      if(LOG.length>MAXLOG)LOG.shift();
      prev=now;lastC=c;
    }catch(e){}
    return orig.apply(this,arguments);
  };
  w.__adm=true;window.show=w;
};
wrapShow();

/* ── 오류 수집(이벤트 조건·선택 처리 중 난 오류가 게임을 멈추게 할 때 원인을 보이게 한다) ── */
const pushErr=(m,src)=>{ERR.push({at:new Date().toLocaleTimeString(),m:String(m),src:src||''});if(ERR.length>100)ERR.shift();badge()};
window.addEventListener('error',e=>pushErr(e.message,(e.filename||'').split('/').pop()+':'+(e.lineno||'')+':'+(e.colno||'')));
window.addEventListener('unhandledrejection',e=>pushErr('Promise: '+(e.reason&&e.reason.message||e.reason),''));

/* ── UI ── */
let panel=null,tab='jump',errBtn=null;
const badge=()=>{if(errBtn){errBtn.textContent=ERR.length?`오류 ${ERR.length}`:'로그';errBtn.style.background=ERR.length?'#b91c1c':'#4b5563'}};
const hasGame=()=>typeof S!=='undefined'&&S&&S.D&&S.D.scenes;
const need=()=>{if(!hasGame()){alert('먼저 시대를 선택해 게임을 시작한 뒤 눌러주세요.');return false}return true};

/* 1) 시점 점프 */
/* 이벤트 분류: 아이디·제목·등장인물로 어떤 주제인지 나눈다 */
const CATS=['연애·결혼','가족','친구·인맥','학업·대학','직장·커리어','돈·주거','건강·일상','시대·사회','중국 문화','기타'];
const CAT_RX=[
 ['연애·결혼',/^(BJ_mr|BJ_mr6|BJ_some|BJ_xy|BJ_zmy|BJ_zs|BJ_pb|BJ_CP|BJ_solo|BJ_ev_|BJ_partner|BJ_child|BJ_farewell|xb\d|ex$|cold\d|520|qixi|bday|blind|i_umb|i_three|lk_|ml_partner|ml_after_marriage|ml_childcare|m_quiz_caili|ktv|gg$|cj$|zq$|meet_|ruin_)|연인|사랑|고백|바람|외도|이별|헤어|전 연인|결혼|신혼|동거|청혼|썸|데이트|질투|의심|상견례|기념일|연애|love|romance|cheat|affair|couple|wed|marry|cohab|breakup|sus|jeal|date|confess|caught|foe|crush|xiabei|guyan|nomean|slowtrain|tri_|i_back|exchange_ex/i],
 ['가족',/가족|부모|명절|춘절|설날|효도|고향|친척|family|parent|newyear|spring|shake|home/i],
 ['친구·인맥',/^(peak_bond|hi_bond|lo_bond|aid$|top_modern)|친구|룸메|동창|모임|술자리|friend|party|gather|roommate|rm\b|best|wang/i],
 ['학업·대학',/^(peak_dream|hi_dream|lo_dream|m_quiz_gk|BJ_mr_rival|BJ_mr6_rival)|시험|수능|입시|대학|학점|동아리|졸업|장학|교환|캠퍼스|공부|군사훈련|exam|uni\b|u_|study|class|campus|school|grad|gaokao/i],
 ['직장·커리어',/^(BJ_dyn|BJ_wfh|BJ_return|BJ_lockdown|BJ_supply|BJ_recovery|BJ_cult|credit$|ml_layoff|ml_skill|BJ_watch|i_duty)|취업|직장|회사|이직|퇴사|승진|야근|996|월급|창업|사업|면접|업무|job|work|career|boss|office|biz|startup|promot|salary|resume|intern/i],
 ['돈·주거',/^(ml_|BJ_renewal|BJ_permit|m_quiz_hukou)|집값|월세|대출|주식|투자|보험|세금|소비|저축|빚|house|rent|loan|stock|invest|insurance|tax|money|buy|bonus|econ/i],
 ['건강·일상',/^(peak_hp|lo_hp|hi_hp|hosp|m_smog|m_moment|m_birds|BJ_tl_|secret_)|병원|건강|응급|운동|감기|아프|health|hospital|sick|er\b/i],
 ['시대·사회',/올림픽|지진|엑스포|쌍11|쌍십일|코로나|폭우|춘윈|뉴스|olymp|expo|covid|flood|quake|double11|sars|snow/i]];
const _evInfo=new Map();
const evInfo=e=>{if(_evInfo.has(e.id))return _evInfo.get(e.id);
  let title='';const cuA=S.cuA;try{const m=e.make(S);title=pair(m&&m.t)||'';if(!title&&m&&m.tz)title=pair(m.tz)}catch(x){}S.cuA=cuA;
  if(!title&&e.tz)title=pair(e.tz);
  const who=(()=>{try{const w=typeof e.who==='function'?e.who(S):e.who;return Array.isArray(w)?w.join(' '):''}catch(x){return''}})();
  const hay=e.id+' '+title+' '+who;
  let cat=(CAT_RX.find(([c,rx])=>rx.test(hay))||[])[0];
  if(!cat&&typeof ROM!=='undefined'&&ROM){const rl=(ROM[typeof GK==='function'?GK(S):'']||[]);if(who.split(' ').some(w=>rl.includes(w)))cat='연애·결혼'}
  if(!cat&&(e.q||e.k==='culture'))cat='중국 문화';
  const r={title,cat:cat||'기타'};_evInfo.set(e.id,r);return r};
const evList=()=>{const seen=new Set(),out=[];const y=(()=>{const sc=S.D.scenes,at=sc[Math.max(0,Math.min(sc.length-1,S.i<0?0:S.i))];return at?+at.y:0})();
  [S.D.inter,S.D.daily,(typeof MODERN!=='undefined'&&MODERN&&MODERN.daily)||[]].forEach(L=>(L||[]).forEach(e=>{if(!e||!e.id||e.between||seen.has(e.id)||typeof e.make!=='function')return;seen.add(e.id);
    let st='fail';if(S.fired&&S.fired.has(e.id))st='fired';else{try{st=e.cond(S)?'pass':'fail'}catch(x){st='fail'}}
    const inf=evInfo(e);out.push({id:e.id,y0:e.y0,y1:e.y1,st,near:y>=e.y0&&y<=e.y1,title:inf.title,cat:inf.cat})}));
  return out.sort((a,b)=>(a.y0-b.y0)||String(a.id).localeCompare(String(b.id)))};
let jumpCat='전체';
const jumpOpts=cat=>{const sc=S.D.scenes,cur=S.i;
  const scenes=cat==='전체'||cat==='장면'?`<optgroup label="📜 장면 (연도별 주요 사건)">${sc.map((s,i)=>{let ok2=true;try{ok2=typeof ok==='function'?ok(s,S):true}catch(e){ok2=false}
    return`<option value="s:${i}"${i===cur?' selected':''}>${esc2(s.y)} · ${esc2(pair(s.t))}${ok2?'':' (조건 불가)'}${i===cur?' ◀현재':''}</option>`}).join('')}</optgroup>`:'';
  const evs=evList().filter(e=>cat==='전체'||e.cat===cat);
  const groups=cat==='장면'?'':CATS.map(c=>{const L=evs.filter(e=>e.cat===c);return L.length?`<optgroup label="🎭 ${c} (${L.length})">${L.map(e=>`<option value="e:${esc2(e.id)}">${e.y0===e.y1?e.y0:e.y0+'~'+e.y1} · ${esc2(e.title||e.id)}${e.st==='pass'?' ✔':e.st==='fired'?' (발생함)':' ✘'}${e.near?' ★':''}</option>`).join('')}</optgroup>`:''}).join('');
  return scenes+groups};
const jumpHTML=()=>{
  if(!hasGame())return'<p class="adm-m">게임을 시작하면 쓸 수 있어요.</p>';
  const sc=S.D.scenes,cur=S.i;
  const years=[...new Set(sc.map(s=>s.y))];
  return`<div class="adm-r"><label>연도로 이동</label><select id="adm-jy"><option value="">연도 선택</option>${years.map(y=>`<option value="${y}">${esc2(y)}</option>`).join('')}</select><button id="adm-jy-go">이동</button></div>
  <div class="adm-r"><label>분류</label><select id="adm-jc">${["전체","장면",...CATS].map(c=>`<option value="${c}"${c===jumpCat?" selected":""}>${c}</option>`).join("")}</select><span class="adm-m" style="margin:0">✔조건 통과 · ✘조건 불가(그래도 띄움) · ★현재 연도</span></div>
  <div class="adm-r"><label>장면·이벤트로 이동</label><select id="adm-js" style="max-width:340px">${jumpOpts(jumpCat)}</select><button id="adm-js-go">이동</button></div>
  <p class="adm-m">건너뛴 장면의 선택 결과·플래그는 생기지 않아요. 필요하면 아래 관계·플래그 설정으로 맞춰 주세요.<br>조건에 안 맞는 장면은 자동으로 다음 가능한 장면으로 넘어가요.<br>이벤트(🎭)는 조건을 무시하고 지금 화면에 바로 띄워요. 연인이 필요한 이벤트는 관계 탭에서 연인을 먼저 지정하세요.</p>`;
};
const jumpTo=idx=>{
  if(!need())return;
  try{
    S.i=Math.max(-1,idx-1);S.evAt=null;S.evN=0;S.dN=0;S.plan=null;S._jumpDirect=true;S.planAnc=S.anc;S._follow=null;S._gigAt=S.i;
    document.querySelectorAll('.scene-intro').forEach(e=>e.remove());
    next();
  }catch(e){pushErr('점프 실패: '+e.message,'admin_tools');}
};

/* 2) 관계 설정 */
const relHTML=()=>{
  if(!hasGame()||!S.rel)return'<p class="adm-m">게임을 시작하면 쓸 수 있어요.</p>';
  const P=S.D.people||[];
  const cp=typeof curP==='function'?curP(S):S.partner;
  return`<div class="adm-r"><label>인물</label><select id="adm-rp">${P.map(p=>{const R=S.rel[p.id]||{};return`<option value="${p.id}">${esc2(pair(p.n))} (${p.id}) · 호감 ${R.pt!=null?R.pt:(R.v||0)*10}${cp===p.id?' · 연인':''}</option>`}).join('')}</select></div>
  <div class="adm-r"><label>호감점 (-30~39)</label><input id="adm-rv" type="number" min="-30" max="39" value="0"><button id="adm-rset">적용</button>
  <button data-q="-10">-10</button><button data-q="10">+10</button><button data-q="30">30(최고단계)</button></div>
  <div class="adm-r"><label>연인</label><button id="adm-rlove">이 인물을 연인으로</button><button id="adm-rdrop">연인 해제</button></div>
  <p class="adm-m">현재 연인: ${cp?esc2(cp):'없음'} · 호감점 10마다 한 단계(보통→가까운 사이→…) 올라가요.<br>적용 뒤 "화면 갱신"을 누르면 관계표에 반영돼요.</p>
  <div class="adm-r"><button id="adm-refresh">화면 갱신(현재 시기 다시 불러오기)</button></div>`;
};
const relApplyPts=(id,pt)=>{
  const R=S.rel[id];if(!R)return;
  pt=Math.max(-30,Math.min(39,Math.round(pt)));
  R.pt=pt;R.v=typeof lvOf==='function'?lvOf(pt):Math.max(-3,Math.min(3,Math.round(pt/10)));R.met=true;
  if(S.touch)S.touch[id]=S.anc;
};

/* 3) 로그 · 후보 · 오류 */
const logHTML=()=>{
  const rows=LOG.slice(-60).reverse().map(r=>`<tr><td>${r.n}</td><td>${esc2(r.y)}</td><td>${esc2(r.k)}</td><td>${esc2(r.id)}</td><td>${esc2(r.t)}</td><td class="adm-d">${esc2(r.d)}</td></tr>`).join('');
  return`<table class="adm-t"><thead><tr><th>#</th><th>연도</th><th>종류</th><th>ID</th><th>제목</th><th>직전 선택의 변화</th></tr></thead><tbody>${rows||'<tr><td colspan="6">아직 없음</td></tr>'}</tbody></table>
  <p class="adm-m">최근 60건 · 나온 장면과 이벤트 ID, 그리고 직전 선택으로 바뀐 스탯·현금·호감을 보여 줘요.</p>`;
};
const candHTML=filter=>{
  if(!hasGame()||S.i<0&&!S.D.scenes[0])return'<p class="adm-m">게임을 시작하면 쓸 수 있어요.</p>';
  const sc=S.D.scenes,at=sc[Math.max(0,Math.min(sc.length-1,S.i<0?0:S.i))],y=at?+at.y:0;
  const rows=[];
  const seenC=new Set();[['inter',S.D.inter],['daily',S.D.daily],['daily',(typeof MODERN!=='undefined'&&MODERN&&MODERN.daily)||[]]].forEach(([kind,L])=>(L||[]).forEach(e=>{
    if(!e||e.between||seenC.has(e.id))return;seenC.add(e.id);
    let st='',err='';
    if(S.fired&&S.fired.has(e.id))st='fired';
    else if(y<e.y0||y>e.y1)st='out';
    else{try{st=e.cond(S)?'pass':'fail'}catch(x){st='error';err=x.message}}
    rows.push({kind,id:e.id,y0:e.y0,y1:e.y1,st,err});
  }));
  const shown=rows.filter(r=>filter==='all'?true:filter==='range'?r.st!=='out':r.st===filter);
  const cnt=k=>rows.filter(r=>r.st===k).length;
  const lab={pass:'✔ 조건 통과',fail:'✘ 조건 불가',fired:'이미 발생',out:'연도 밖',error:'⚠ 조건 오류'};
  const col={pass:'#86efac',fail:'#fca5a5',fired:'#9ca3af',out:'#6b7280',error:'#fbbf24'};
  return`<div class="adm-r"><label>${y}년 기준</label><select id="adm-cf">${[['range','이 연도 범위 전체'],['pass','조건 통과'],['fail','조건 불가'],['error','조건 오류'],['fired','이미 발생'],['all','모두']].map(([v,t])=>`<option value="${v}"${v===filter?' selected':''}>${t}</option>`).join('')}</select>
  <span class="adm-m">통과 ${cnt('pass')} · 불가 ${cnt('fail')} · 오류 ${cnt('error')} · 발생 ${cnt('fired')}</span></div>
  <table class="adm-t"><thead><tr><th>구분</th><th>ID</th><th>연도</th><th>상태</th></tr></thead><tbody>${shown.slice(0,250).map(r=>`<tr><td>${r.kind}</td><td>${esc2(r.id)}</td><td>${r.y0}~${r.y1}</td><td style="color:${col[r.st]}">${lab[r.st]}${r.err?' · '+esc2(r.err):''}</td></tr>`).join('')||'<tr><td colspan="4">없음</td></tr>'}</tbody></table>`;
};
const moneyHTML=()=>{
  if(!hasGame()||S.cash==null)return'<p class="adm-m">게임을 시작한 뒤(현금 시스템이 있는 장면에서) 쓸 수 있어요.</p>';
  const l=S.modernLife||{};
  return`<div class="adm-r"><label>현재 현금</label><b id="adm-cashnow">${Math.round(Number(S.cash)||0).toLocaleString('ko-KR')} ${esc2(S.cashUnit||'')}</b></div>
  <div class="adm-r"><label>빠른 추가</label>${[-10000,-1000,1000,10000,100000,1000000].map(n=>`<button type="button" data-m="${n}">${n>0?'+':''}${n.toLocaleString('ko-KR')}</button>`).join('')}</div>
  <div class="adm-r"><label>직접 입력</label><input id="adm-mv" type="number" step="100" value="5000" style="width:110px"><button type="button" id="adm-madd">더하기</button><button type="button" id="adm-mset">이 금액으로 설정</button></div>
  <div class="adm-r"><label>빚·대출</label><button type="button" id="adm-mdebt">밀린 돈(적자) 0으로</button><button type="button" id="adm-mloan">대출 잔액 0으로</button><span class="adm-m" style="margin:0">현재 밀린 돈 ${Math.round(l.debt||0).toLocaleString('ko-KR')} · 대출 ${Math.round((l.loan&&l.loan.bal)||0).toLocaleString('ko-KR')}</span></div>
  <p class="adm-m">누르면 바로 반영돼요. 왼쪽 패널의 돈·금전 능력치도 같이 갱신돼요.</p>`;
};
const moneyApply=fn=>{
  try{fn();if(typeof syncMoney==='function')syncMoney(S);
    const sm=document.querySelector('.side-main');if(sm&&typeof meHTML==='function'&&typeof statsHTML==='function')sm.innerHTML=meHTML()+statsHTML(true);
    document.querySelectorAll('.econbar').forEach(e=>{if(typeof econBarHTML==='function'){const t=document.createElement('div');t.innerHTML=econBarHTML();if(t.firstElementChild)e.replaceWith(t.firstElementChild)}});
    if(typeof debtRefresh==='function')debtRefresh();
    if(typeof saveGame==='function')saveGame();
  }catch(e){pushErr('돈 조정 실패: '+e.message,'admin_tools')}
  paint();
};
const errHTML=()=>`<table class="adm-t"><thead><tr><th>시각</th><th>오류</th><th>위치</th></tr></thead><tbody>${ERR.slice().reverse().map(r=>`<tr><td>${r.at}</td><td style="color:#fca5a5">${esc2(r.m)}</td><td>${esc2(r.src)}</td></tr>`).join('')||'<tr><td colspan="3">오류 없음</td></tr>'}</tbody></table>
  <p class="adm-m">게임이 멈추면 여기에 원인(파일:줄)이 남아요. <button id="adm-errclr">지우기</button></p>`;

let candFilter='range';
const paint=()=>{
  if(!panel)return;
  const body=panel.querySelector('.adm-body');
  panel.querySelectorAll('.adm-tabs button').forEach(b=>b.style.background=b.dataset.t===tab?'#0d9488':'#374151');
  body.innerHTML=tab==='jump'?jumpHTML():tab==='rel'?relHTML():tab==='log'?logHTML():tab==='cand'?candHTML(candFilter):tab==='money'?moneyHTML():errHTML();
  bindBody();
};
const bindBody=()=>{
  const $=id=>panel.querySelector('#'+id);
  if(tab==='jump'){
    const gy=$('adm-jy-go');
    if(gy)gy.onclick=()=>{const y=$('adm-jy').value;if(!y||!need())return;const i=S.D.scenes.findIndex(s=>String(s.y)===y);jumpTo(i)};
    const gc=$('adm-jc');if(gc)gc.onchange=()=>{jumpCat=gc.value;paint()};
    const gs=$('adm-js-go');if(gs)gs.onclick=()=>{if(!need())return;const v=$('adm-js').value||'';
      if(v.startsWith('s:'))return jumpTo(Number(v.slice(2)));
      try{const id=v.slice(2),all=[S.D.inter,S.D.daily,(typeof MODERN!=='undefined'&&MODERN&&MODERN.daily)||[]].flatMap(L=>L||[]),e=all.find(x=>x&&x.id===id);if(!e)throw new Error('이벤트를 찾지 못함: '+id);
        document.querySelectorAll('.scene-intro').forEach(x=>x.remove());show(e.make(S))}catch(x){pushErr('이벤트 띄우기 실패: '+x.message,'admin_tools');alert('이 이벤트는 특정 상태(연인·이별·직업 등)가 갖춰져야 열려요. 관계 탭에서 연인을 지정하거나 해당 상황을 만든 뒤 다시 시도하세요.\n('+x.message+')')}};
  }
  if(tab==='rel'){
    const sel=$('adm-rp');if(!sel)return;
    const setVal=()=>{const R=S.rel[sel.value]||{};$('adm-rv').value=R.pt!=null?R.pt:(R.v||0)*10};
    sel.onchange=setVal;setVal();
    $('adm-rset').onclick=()=>{relApplyPts(sel.value,Number($('adm-rv').value)||0);paint()};
    panel.querySelectorAll('button[data-q]').forEach(b=>b.onclick=()=>{const R=S.rel[sel.value]||{};const cur=R.pt!=null?R.pt:(R.v||0)*10;const q=b.dataset.q;relApplyPts(sel.value,q==='30'?30:cur+Number(q));paint()});
    $('adm-rlove').onclick=()=>{try{choosePartner(sel.value)(S);if(S.rel[sel.value]&&S.rel[sel.value].v<2)relApplyPts(sel.value,20)}catch(e){pushErr('연인 지정 실패: '+e.message,'admin_tools')}paint()};
    $('adm-rdrop').onclick=()=>{try{dropAll(S)}catch(e){pushErr('연인 해제 실패: '+e.message,'admin_tools')}paint()};
    $('adm-refresh').onclick=()=>{if(need())jumpTo(Math.max(0,S.i))};
  }
  if(tab==='money'){
    panel.querySelectorAll('button[data-m]').forEach(b=>b.onclick=()=>moneyApply(()=>{S.cash=(Number(S.cash)||0)+Number(b.dataset.m)}));
    const v=()=>Number(panel.querySelector('#adm-mv').value)||0;
    const a=$('adm-madd');if(a)a.onclick=()=>moneyApply(()=>{S.cash=(Number(S.cash)||0)+v()});
    const t=$('adm-mset');if(t)t.onclick=()=>moneyApply(()=>{S.cash=v()});
    const d=$('adm-mdebt');if(d)d.onclick=()=>moneyApply(()=>{if(S.modernLife){S.modernLife.debt=0;S.modernLife.debtStreak=0}});
    const o=$('adm-mloan');if(o)o.onclick=()=>moneyApply(()=>{if(S.modernLife&&S.modernLife.loan){S.modernLife.loan.bal=0;S.modernLife.loan.pay=0}});
  }
  if(tab==='cand'){const f=$('adm-cf');if(f)f.onchange=()=>{candFilter=f.value;paint()}}
  if(tab==='err'){const c=$('adm-errclr');if(c)c.onclick=()=>{ERR.length=0;badge();paint()}}
};
const build=bar=>{
  const css=document.createElement('style');
  css.textContent=`#adm-panel{position:fixed;bottom:64px;right:14px;z-index:99998;width:min(560px,94vw);max-height:62vh;display:none;flex-direction:column;background:rgba(17,24,39,.97);color:#f3f4f6;border:1px solid #374151;border-radius:8px;box-shadow:0 4px 16px rgba(0,0,0,.45);font-size:12px}
  #adm-panel.on{display:flex}#adm-panel .adm-tabs{display:flex;gap:4px;padding:6px;border-bottom:1px solid #374151;flex-wrap:wrap}
  #adm-panel button,#adm-panel select,#adm-panel input{background:#1f2937;color:#f3f4f6;border:1px solid #4b5563;padding:4px 7px;border-radius:5px;font-size:12px}
  #adm-panel button{cursor:pointer}#adm-panel .adm-body{padding:8px;overflow:auto}#adm-panel .adm-r{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:8px}
  #adm-panel .adm-r label{min-width:92px;color:#fbbf24}#adm-panel .adm-m{color:#9ca3af;margin:6px 0 0;line-height:1.5}
  #adm-panel .adm-t{width:100%;border-collapse:collapse}#adm-panel .adm-t th,#adm-panel .adm-t td{border-bottom:1px solid #374151;padding:3px 5px;text-align:left;vertical-align:top}#adm-panel .adm-d{color:#93c5fd}`;
  document.head.appendChild(css);
  panel=document.createElement('div');panel.id='adm-panel';
  panel.innerHTML=`<div class="adm-tabs">${[['jump','시점 점프'],['rel','관계 설정'],['money','자금'],['log','이벤트 로그'],['cand','후보 목록'],['err','오류']].map(([t,l])=>`<button type="button" data-t="${t}">${l}</button>`).join('')}<button type="button" id="adm-close" style="margin-left:auto">닫기</button></div><div class="adm-body"></div>`;
  document.body.appendChild(panel);
  panel.querySelectorAll('.adm-tabs button[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;paint()});
  panel.querySelector('#adm-close').onclick=()=>panel.classList.remove('on');
  const mk=(txt,t)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.style.cssText='color:#fff;background:#4b5563;border:1px solid #6b7280;padding:4px 8px;border-radius:5px;font-size:12px;cursor:pointer';b.onclick=()=>{tab=t;panel.classList.add('on');paint()};bar.appendChild(b);return b};
  mk('점프','jump');mk('관계','rel');mk('자금','money');errBtn=mk('로그','log');
  errBtn.onclick=()=>{tab=ERR.length?'err':'log';panel.classList.add('on');paint()};
  badge();
};
(window.admHooks=window.admHooks||[]).push(build);
window.ADMTOOLS={log:()=>LOG.slice(),errors:()=>ERR.slice(),jumpTo,isAdm};
})();
