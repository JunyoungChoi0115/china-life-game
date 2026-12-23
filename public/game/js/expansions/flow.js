/* flow.js · 월 흐름 화면
 * 뒤에는 연·월과 수입·지출 기록이 한 줄씩 쌓이고, 사건은 그 위에 뜬다.
 * 돈 계산은 바꾸지 않는다. 시기 정산 금액을 지나가는 여러 달에 나눠 보여 줄 뿐이다.
 */
(()=>{
  const MAX_TICKS=6,TICK_MS=300,KEEP=40;
  /* 제목에 계절·명절이 드러난 장면은 그 달로 맞춘다 */
  const MONTH_HINT=[[/春节|춘절|除夕|설날/,2],[/元宵|上元|원소절|정월 대보름/,2],[/清明|청명|상사일|上巳/,4],[/520/,5],[/高考|가오카오|수능|端午|단오|毕业|졸업/,6],
    [/暑|여름/,7],[/七夕|乞巧|칠석/,8],[/开学|개학|中秋|중추|추석/,9],[/国庆|국경절|重阳|중양/,10],[/双十一|11\.11|광군절/,11],[/年终|年末|연말|冬至|동지|腊/,12],[/冬|겨울/,12],[/春|봄/,3],[/秋|가을/,10]];
  const nf=n=>Math.abs(n).toLocaleString('ko-KR');
  const signed=(n,unit)=>(n>0?'+':'−')+nf(n)+(unit||'');
  const modern=()=>S.g==='modern';
  const epoch=()=>[S.g,!!S.part2,!!S.semiDone,S.economy?S.economy.era:''].join('|');

  /* 지금 상태를 한 줄에 하나씩: {키:[값,한글,중문,단위]} */
  function snapshot(){
    const o={},put=(k,n,ko,zh,u)=>{o[k]=[Number(n)||0,ko,zh,u||'']};
    put('cash',S.cash,'현금','现金',modern()?'위안':(S.cashUnit||''));
    const l=S.modernLife;
    if(modern()){const homeValue=l?.homeOwned?Number(l.homeValue||l.homePurchasePrice)||0:0;const homeEquity=homeValue-(Number(l?.mortgageBalance)||0);put('mdebt',(l?.debt||0)+(l?.loan?.bal||0),'일반 부채','一般债务','위안');put('save',l&&l.savings,'저축','储蓄','위안');put('homeEquity',homeEquity,'주택 순자산','房产净值','위안');put('netWorth',(Number(S.cash)||0)+(Number(l?.savings)||0)+homeEquity-(Number(l?.debt)||0)-(Number(l?.loan?.bal)||0),'총 순자산','净资产','위안')}
    const e=S.economy;
    if(e){
      if(e.era==='tang')put('coin',e.currency.amount,'동전','铜钱','文');
      put('debt',e.debt.principal,'부채','债务',e.era==='tang'?'文':'');
      put('rep',e.status.reputation,'평판','声望');
      if(typeof ECON_BAR!=='undefined')for(const[, ,key,list]of ECON_BAR)for(const[k,zh,ko]of list)put(key+'.'+k,e[key]&&e[key][k],ko,zh);
    }
    for(const[k,ko,zh]of S.D.stats)put('v.'+k,S.v[k],ko,zh);
    if(S.D.slow)put('cul',S.cul,'문화 이해','文化理解');
    for(const p of S.D.people){const R=S.rel[p.id];if(!R||!R.met)continue;const n=val(p.n,S);put('rel.'+p.id,S.D.slow?(R.pt??R.v*10):R.v,n[0]+' 호감',n[1]+'好感');o['rel.'+p.id][4]=(p.v||0)*(S.D.slow?10:1)}
    return o;
  }

  const sync=()=>{if(S.flowEpoch!==epoch()){S.flowEpoch=epoch();S.flowSnap=snapshot();S.flowPend=[]}};

  /* 선택·거래·사건으로 바뀐 것 */
  function changes(){
    const now=snapshot(),prev=S.flowSnap||now,out=[];
    for(const k in now){
      const[n,ko,zh,u]=now[k],was=prev[k]?prev[k][0]:(k.startsWith('rel.')&&S.flowSnap?now[k][4]:0),d=n-was;
      if(d)out.push({k,d,ko,zh,u,bad:(k==='debt'||k==='mdebt')?d>0:d<0});
    }
    S.flowSnap=now;return out;
  }

  /* 시기 정산(월급·고정 지출·사업·가축)은 따로 모아 두었다가 다음에 흐르는 달에 나눠 적는다 */
  function collect(run,describe){
    if(!S)return run();
    sync();const before=snapshot(),result=run(),after=snapshot(),items=describe(before,after);
    if(!items.length)return result;
    (S.flowPend=S.flowPend||[]).push(...items);
    for(const k in after){const d=after[k][0]-(before[k]?before[k][0]:0);if(d&&S.flowSnap&&S.flowSnap[k])S.flowSnap[k]=[S.flowSnap[k][0]+d,...S.flowSnap[k].slice(1)];else if(d&&S.flowSnap)S.flowSnap[k]=[...after[k]]}
    return result;
  }

  if(typeof modernLifePeriodEnd==='function'){
    const base=modernLifePeriodEnd;
    modernLifePeriodEnd=(s,reason,fx)=>collect(()=>base(s,reason,fx),(a,b)=>{
      const p=s.pocket;
      if(p&&p.anc===s.anc&&b.cash[0]!==a.cash[0])return[
        {d:p.income,u:'위안',bal:'cash',ko:p.stage==='hs'?'용돈':'생활비·알바·장학금',zh:p.stage==='hs'?'零花钱':'生活费·打工·奖学金'},
        {d:-p.expense,u:'위안',bal:'cash',ko:'쓴 돈',zh:'日常花销',bad:true}];
      const l=s.modernLife;if(!l||!b.cash)return[];
      const cash=b.cash[0]-a.cash[0],debt=(b.mdebt?b.mdebt[0]:0)-(a.mdebt?a.mdebt[0]:0);
      if(!cash&&!debt&&!(l.lastSettledAnc===s.anc&&l.started&&l.lastExpense))return[];
      if(!l.started)return[];
      const items=[],inc=l.lastIncome||0,exp=l.lastExpense||0,biz=l.jobStatus==='business',stu=l.jobStatus==='student';
      if(inc)items.push({d:inc,u:'위안',bal:'cash',ko:biz?'매출':stu?'장학금':'월급',zh:biz?'营业额':stu?'奖学金':'工资',bad:inc<0});
      if(l.lastRental)items.push({d:l.lastRental,u:'위안',bal:'cash',ko:'임대 수입',zh:'房租收入'});
      if(exp)items.push({d:-exp,u:'위안',bal:'cash',ko:'고정 지출',zh:'固定支出',bad:true});
      if(debt)items.push({d:debt,u:'위안',k:'mdebt',ko:debt>0?'모자란 돈(부채)':'부채 상환',zh:debt>0?'欠款':'还款',bad:debt>0});
      return items;
    });
  }
  if(typeof histPeriodSettle==='function'){
    const base=histPeriodSettle;
    histPeriodSettle=(s,fx)=>{const mine=[];
      return collect(()=>base(s,mine),()=>{
        if(fx)fx.push(...mine);
        return mine.map(html=>{
          const box=document.createElement('div');box.innerHTML=html;
          const span=box.firstElementChild,ko=span.querySelector('.ko').textContent,zh=span.firstChild.textContent.trim();
          const m=ko.match(/^(.*) ([+−])([\d,.]+)(\D*)$/),mz=zh.match(/^(.*) [+−]/);
          const d=(m[2]==='+'?1:-1)*Number(m[3].replace(/,/g,'')),u=m[4],name=m[1],z=mz?mz[1]:zh;
          const bal=u==='文'&&!/빚/.test(name)?'coin':null;
          return{d,u,bal,ko:name,zh:z,bad:span.className==='down'||/빚/.test(name),k:/빚/.test(name)?'debt':null};
        });
      });
    };
  }

  const monthHint=t=>{const h=MONTH_HINT.find(([re])=>re.test(t));return h?h[1]:0};
  /* 현재 날짜에서 목표 연도까지 지나가는 달 목록 */
  function advance(year,title){
    const hint=monthHint(title),c=S.cal;
    if(!c||year<c.y-1||year-c.y>12){
      S.cal={y:year,m:hint||1+Math.floor(Math.random()*3)};
      return{months:[{...S.cal}],jump:!!c};
    }
    let ty=Math.max(year,c.y),tm;
    if(ty>c.y)tm=hint||1+Math.floor(Math.random()*8);
    else tm=hint>c.m?hint:Math.min(12,c.m+1+(Math.random()<.35?1:0));
    const total=(ty-c.y)*12+(tm-c.m),n=Math.max(0,Math.min(MAX_TICKS,total)),months=[];
    for(let i=1;i<=n;i++){const at=c.y*12+c.m-1+Math.round(total*i/n);months.push({y:Math.floor(at/12),m:at%12+1})}
    S.cal={y:ty,m:tm};
    return{months:months.length?months:[{...S.cal}]};
  }

  /* 시기 금액을 여러 달로 나눈다. 작은 수(곡식 1 등)는 한 달에 몰아 적는다 */
  function spread(items,n){
    const by=Array.from({length:n},()=>[]);
    for(const it of items){
      const a=Math.abs(it.d),sg=Math.sign(it.d);
      if(n<2||a<n*10){by[Math.floor(Math.random()*n)].push(it);continue}
      const part=Math.floor(a/n/10)*10;
      for(let i=0;i<n;i++)by[i].push({...it,d:sg*(i===n-1?a-part*(n-1):part)});
    }
    return by;
  }

  const pair=(e)=>[e.ko+(e.d?' '+signed(e.d,e.u):''),e.zh+(e.d?' '+signed(e.d,e.u):'')];
  const entry=(e,date)=>({y:date.y,m:date.m,ko:e.ko,zh:e.zh,d:e.d||0,u:e.u||'',bal:e.bal||null,bad:!!e.bad,quiet:!!e.quiet});
  const row=e=>`<li class="${e.quiet?'quiet':e.bad?'down':'up'}"><span class="fl-d">${e.y}.${String(e.m).padStart(2,'0')}</span><span class="fl-t">${L([e.ko,e.zh],1)}</span>${e.d?`<b>${signed(e.d,e.u)}</b>`:''}</li>`;

  function balanceText(back){
    if(modern())return `现金 ${((Number(S.cash)||0)-(back.cash||0)).toLocaleString('ko-KR')}元`;
    const e=S.economy;if(!e)return'';
    if(e.era==='tang')return `铜钱 ${econGuan(Math.max(0,e.currency.amount-(back.coin||0)))}`;
    return `绢 ${e.goods.silk||0}匹 · 粮 ${e.goods.grain||0}斛`;
  }

  const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||!!(document.getElementById('cnl_motion')||{}).textContent;
  let timer=null,after=[],holding=false;
  const flowing=()=>timer!==null;
  function stop(){clearTimeout(timer);timer=null}

  if(typeof introPop==='function'){
    const base=introPop;
    introPop=c=>{if(flowing()||holding)after.push(()=>base(c));else base(c)};
  }

  const baseLayout=layout;
  layout=inner=>{
    stop();after=[];holding=false;
    baseLayout(inner);
    if(inner.includes('class="bp"'))return; /* 월 예산 화면에서는 시간이 흐르지 않는다 */
    const col=app.querySelector('.game>.col');if(!col||!S||!S.D)return;
    const isPlan=inner.includes('class="choice skip"'),isResult=inner.includes('id="nx"');
    sync();
    const yEl=col.querySelector('.hero .year'),h2=col.querySelector('.hero h2');
    const year=parseInt(yEl?yEl.textContent:'',10),title=h2?h2.textContent:'';
    S.flow=S.flow||[];
    const now=changes();
    /* 새 화면이면 시간이 흐른다. 결과 화면과 같은 화면 다시 그리기(거래·새로고침)는 흐르지 않는다 */
    const key=[epoch(),year,title,S.log.length,S.dN||0].join('~');
    let steps=[],jumped=false,pend=[];
    const here=()=>S.cal||(S.cal={y:Number.isFinite(year)?year:0,m:1});
    if(!isResult&&Number.isFinite(year)&&S.flowKey!==key){
      S.flowKey=key;
      const a=advance(year,title);jumped=a.jump;pend=S.flowPend||[];S.flowPend=[];
      /* 이전 선택의 변화는 흐르기 전 날짜에, 정산은 지나가는 달에 */
      const by=spread(pend,a.months.length);
      steps=a.months.map((d,i)=>by[i].length?by[i].map(e=>entry(e,d)):[entry({ko:'별일 없이 지나갔다',zh:'平静度过',quiet:true},d)]);
    }
    here();
    const firstDate=steps.length?steps[0][0]:S.cal;
    const lead=now.map(e=>entry(e,steps.length?{y:firstDate.y,m:firstDate.m}:S.cal));
    if(jumped)lead.unshift(entry({ko:'긴 세월이 흘렀다',zh:'时光流转',quiet:true},S.cal));
    const old=S.flow.slice(-KEEP);
    S.flow=[...old,...lead,...steps.flat()].slice(-KEEP);

    /* 화면 구성: 뒤(기록) + 위(사건) */
    const stage=document.createElement('section');stage.className='flowstage'+(isPlan?' plan':' popped');
    stage.innerHTML=`<div class="flow" aria-live="polite"><div class="fl-h"><b class="fl-date"></b><span class="fl-bal"></span></div><ul class="fl-list"></ul><div class="fl-ctl"><button type="button" class="fl-pause">${L(['일시정지','暂停'],1)}</button><button type="button" class="fl-skip">${L(['바로 넘기기','跳过'],1)}</button></div></div>`;
    const list=stage.querySelector('.fl-list'),dateEl=stage.querySelector('.fl-date'),balEl=stage.querySelector('.fl-bal'),ctl=stage.querySelector('.fl-ctl');
    const econ=[...col.children].filter(n=>n.classList.contains('econbar')||getComputedStyle(n).display==='none');
    const body=[...col.children].filter(n=>!econ.includes(n));
    if(!isPlan){const pop=document.createElement('div');pop.className='flowpop';pop.append(...body);stage.append(pop)}
    if(isPlan){ /* 선택지가 기록 바로 아래 오도록 능력치·생활 기록은 아래로 */
      const hero=body.findIndex(n=>n.classList.contains('hero'));
      col.insertBefore(stage,body[hero]||body[0]||null);
      if(hero>0)col.append(...body.slice(0,hero));
    }else col.append(stage);

    const back={};
    const reckon=rest=>{back.cash=0;back.coin=0;for(const it of rest)if(it.bal)back[it.bal]+=it.d};
    const setDate=d=>{dateEl.innerHTML=L([`${d.y}년 ${d.m}월`,`${d.y}年 ${d.m}月`],1)};
    const add=e=>list.insertAdjacentHTML('afterbegin',row(e));
    old.slice(-12).forEach(add);

    /* 새 사건은 눌러야 열린다. 닫혀 있는 동안 빈 자리에 사업·자금·경력 기록을 옮겨 놓는다. */
    let openEvent=null;
    if(!isPlan&&!isResult&&inner.includes('play-choices')&&S.log.length&&S.openedKey!==key)openEvent=hold(stage,key);
    /* 순서대로 보여 줄 줄: [줄, 날짜, 아직 안 보인 정산] */
    const queue=[...lead.map(e=>[e]),...steps.flat().map(e=>[e])];
    let left=steps.flat().filter(e=>!e.quiet);
    const show=()=>{reckon(left.concat(S.flowPend||[]));balEl.textContent=balanceText(back)};
    const finish=()=>{stop();while(queue.length){const[e]=queue.shift();add(e)}left=[];setDate(S.cal);show();
      col.classList.remove('flowing');ctl.hidden=true;if(!holding)after.splice(0).forEach(f=>f());requestAnimationFrame(fitPlay)};
    if(openEvent)stage.querySelector('.fl-open').onclick=()=>{finish();openEvent();after.splice(0).forEach(f=>f());requestAnimationFrame(fitPlay)};
    if(!queue.length||reduced()){finish();return}
    /* 결과 화면처럼 시간이 흐르지 않을 때는 사건 창을 그대로 두고 줄만 적는다 */
    if(steps.length)col.classList.add('flowing');else ctl.hidden=true;
    setDate(old.length?old[old.length-1]:S.cal);show();
    let paused=false;
    const tick=()=>{
      if(!stage.isConnected){stop();return}
      if(!queue.length){finish();return}
      const[e]=queue.shift();add(e);setDate(e);left=left.filter(x=>x!==e);show();
      timer=setTimeout(tick,steps.length?TICK_MS:180);
    };
    timer=setTimeout(tick,200);
    stage.querySelector('.fl-skip').onclick=finish;
    stage.querySelector('.fl-pause').onclick=ev=>{paused=!paused;clearTimeout(timer);if(!paused)timer=setTimeout(tick,0);ev.currentTarget.innerHTML=L(paused?['계속','继续']:['일시정지','暂停'],1)};
  };

  /* 사업 요약 칸 (사업 중일 때만) */
  function bizHTML(){
    const l=S.modernLife;if(!l||l.jobStatus!=='business')return'';
    const num=v=>Math.round(Number(v)||0).toLocaleString('ko-KR').replace('-','−');
    const cell=(zh,ko,v)=>`<div class="lb-cell"><span>${zh}<small>${ko}</small></span><b>${v}</b></div>`;
    const type={food:'요식업',it:'IT·앱 개발',retail:'유통·온라인 판매',service:'전문 서비스'}[l.businessType]||'업종 미정';
    return`<div class="lifebox bizbox"><div class="lb-title">生意管理 <span class="ko i">사업 관리</span></div>${cell('行业','업종',type)}${cell('初始投入','초기 자본',num(l.businessCapital)+'위안')}${cell('营业额','최근 매출',num(l.salary)+'위안')}${cell('追加收益','투자 효과',num(l.lastBusinessBonus)+'위안')}${cell('运营投入','운영 투자',num(l.lastBusinessCost)+'위안')}</div>`;
  }
  /* 사건 창을 닫아 두고, 왼쪽의 기록·자금 상자를 가운데로 옮긴다. 열면 제자리로 돌려놓는다. */
  function hold(stage,key){
    holding=true;
    const pop=stage.querySelector('.flowpop');if(!pop){holding=false;return null}
    const year=pop.querySelector('.hero .year'),panel=document.createElement('div');panel.className='flowhold';
    panel.innerHTML=`<button type="button" class="btn fl-open">${year?year.textContent+' · ':''}事件来了，点击查看<span class="ko i">새 사건이 있어요 · 눌러서 열기</span></button><div class="fl-records"></div>`;
    const records=panel.querySelector('.fl-records'),moved=[];
    const move=node=>{const mark=document.createComment('moved');node.before(mark);records.append(node);moved.push([node,mark])};
    /* 시대극 출신·물자 상자: 생활 기록 상자처럼, 대기 중에는 버튼 아래, 사건을 열면 왼쪽으로 */
    app.querySelectorAll('.game .econbar').forEach(move);
    const life=app.querySelector('.game>.side .lifebox');
    if(life)move(life);else if(S.g==='modern'&&typeof modernLifeHTML==='function')records.insertAdjacentHTML('beforeend',modernLifeHTML());
    records.insertAdjacentHTML('beforeend',bizHTML());
    app.querySelectorAll('.game .debtbox').forEach(move);
    pop.hidden=true;stage.classList.remove('popped');stage.classList.add('held');stage.append(panel);
    return()=>{holding=false;S.openedKey=key;moved.forEach(([node,mark])=>mark.replaceWith(node));panel.remove();pop.hidden=false;stage.classList.remove('held');stage.classList.add('popped');saveGame()};
  }

  const css=document.createElement('style');css.textContent=`
.flowpop[hidden]{display:none}
.flowstage.held .fl-list{height:118px}
.flowhold{margin-top:10px;display:flex;flex-direction:column;gap:10px}
.fl-open{width:100%;margin:0}.fl-open .ko{display:block;color:inherit;font-size:12px;opacity:.9}
.fl-records{display:flex;flex-direction:column;gap:10px}
.fl-records .lifebox{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));margin:0}
.fl-records .econbar.ec2{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));align-items:start;margin:0;gap:10px 14px}
.fl-records .econbar.ec2 .eb-org,.fl-records .econbar.ec2 .eb-old{grid-column:1/-1}
.fl-records .lb-title,.fl-records .lb-sec,.fl-records .lb-more{grid-column:1/-1}
.flowstage{margin:0 0 14px;min-width:0}
.flow{border:1px solid var(--line);border-radius:14px;background:var(--card);padding:10px 12px}
.fl-h{display:flex;justify-content:space-between;gap:10px;align-items:baseline;flex-wrap:wrap;border-bottom:1px solid var(--line);padding-bottom:6px}
.fl-h b{font-size:20px;font-weight:900}.fl-h b .ko{font-size:12px;font-weight:400}.fl-bal{font-weight:700;font-size:14px}
.fl-list{list-style:none;margin:4px 0 0;padding:0;height:148px;overflow-y:auto;font-size:13px;line-height:1.5}
.flowstage.plan .fl-list{height:118px}
.fl-list li{display:flex;gap:8px;align-items:baseline;padding:3px 0;border-bottom:1px dashed var(--line);animation:flin .35s ease-out}
.fl-list .fl-d{color:var(--mute);font-variant-numeric:tabular-nums;flex:none}.fl-list .fl-t{flex:1;min-width:0;overflow-wrap:anywhere}
.fl-list b{flex:none;font-variant-numeric:tabular-nums}
.fl-list li.up b{color:light-dark(#0e6b4f,#8fe6c2)}.fl-list li.down b{color:light-dark(#a3271a,#ffb3a6)}.fl-list li.quiet{color:var(--mute)}
.fl-ctl{display:flex;gap:8px;justify-content:flex-end;margin-top:6px}.fl-ctl[hidden]{display:none}
.fl-ctl button{font:inherit;font-size:13px;min-height:36px;padding:4px 14px;border-radius:999px;border:1px solid var(--line);background:var(--soft);color:var(--ink);cursor:pointer}
.flowpop{position:relative;z-index:2;margin:-62px 6px 0;padding:12px 14px 14px;border-radius:16px;background:var(--card);border:1.5px solid var(--line);box-shadow:0 -6px 28px rgba(0,0,0,.28);animation:flpop .28s ease-out;min-width:0}
.flowstage.popped .flow{background:color-mix(in srgb,var(--card) 88%,#000)}
.col.flowing .flowpop,.col.flowing>.flowstage.plan~.choices,.col.flowing>.flowstage.plan~.tradebox{visibility:hidden}
.col.flowing .flowpop{display:none}
@keyframes flin{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
@keyframes flpop{from{opacity:0;transform:translateY(24px) scale(.97)}to{opacity:1;transform:none}}`;
  document.head.appendChild(css);
})();
