/* ═══ expansions/period_card.js · 시기 요약 화면 ═══
 * 한 시기가 끝날 때 지금까지의 길을 한 장으로 보여 준다. 현대극은 기차표, 시대극은 통행증 모양이다.
 * 고3이 끝날 때 · (2011년은 전반부 결산 화면 안에) · 2019년이 끝날 때 / 북위 선대가 끝날 때 · 742년이 끝날 때.
 * 본 시기는 S.pcSeen 에 적는다. 능력치·관계에는 영향이 없다. 저장 파일에 없으면 다음 시기부터 나온다. */
(()=>{
  const esc1=t=>String(t??'').replace(/<[^>]+>/g,'').replace(/&(?!\w+;|#)/g,'&amp;').replace(/</g,'&lt;');
  const pr=p=>{p=val(p,S);return Array.isArray(p)?[esc1(tp(p[0]||'','ko')),esc1(tp(p[1]||'','zh'))]:['','']};
  const two=p=>{const[k,z]=pr(p);return`<span class="pcko" lang="ko">${k}</span><span class="pczh" lang="zh">${z}</span>`};
  const T=(p,inl)=>`<span class="pctx${inl?' in':''}">${two(p)}</span>`;
  const One=p=>`<span class="pctx in pcone">${two(p)}</span>`;
  const RAIL_T=['여기까지 온 길','一路走来'];
  const ARROW=c=>`<svg aria-hidden="true" width="72" height="20" viewBox="0 0 72 20" fill="none" stroke="${c}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 10h66M60 3l8 7-8 7"/></svg>`;
  const NEXT='<svg aria-hidden="true" width="26" height="20" viewBox="0 0 26 20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M2 10h21M15 2l8 8-8 8"/></svg>';
  const yOf=c=>+((c||{}).y||0);

  /* 어느 시기가 끝났는가: 지금 장면 i 를 떠나 j 로 넘어갈 때 */
  const due=(s,j)=>{
    const sc=s.D.scenes,a=sc[s.i],b=sc[j];if(!a||!b||!s.log.length)return null;const seen=s.pcSeen||[],hit=(id,o)=>seen.includes(id)?null:{id,...o};
    if(s.g==='modern'){
      if(a.t[0]==='고3의 여름')return hit('hs',{from:2005,to:2007});
      if(yOf(a)<=2019&&yOf(a)>=2015&&yOf(b)>2019)return hit('thirty',{from:2011,to:2019});
      return null}
    if(s.g!=='hist')return null;
    if(!s.part2)return yOf(b)>=600?hit('wei',{from:0,to:599}):null;
    return yOf(a)<=742&&yOf(b)>742?hit('kaiyuan',{from:725,to:742}):null};

  /* 이 시기의 큰 선택 최대 네 개. 본편 장면을 먼저 쓰고, 해마다 하나씩 고르게 뽑는다 */
  const stops=(from,to)=>{
    const best={},met=new Set();
    S.log.forEach((l,i)=>{const y=+l.y;if(y<from&&l.pc)met.add(l.pc);if(!l.y||isNaN(y)||y<from||y>to||!l.c||!l.c[0])return;
      if(l.pc!==undefined){if(l.pc&&!met.has(l.pc)&&S.rel[l.pc]){const N=NM(S,l.pc);put(y,9,i,[`${N[0]+josa(N[0],'와')} 연인이 되었다`,`和${N[1]}在一起了`])}met.add(l.pc)}
      if(l.k)return;const[k]=pr(l.c),q=/^["“「]/.test(k);
      put(y,4+(k.length<=30?2:0)-(k.length>42?2:0)-(q?3:0)+(l.t&&/^(고3의 여름|졸업, 그리고 첫 직장|봉선의 해, 장안에 들다)$/.test(l.t[0])?6:0),i,l.c)});
    function put(y,w,i,t){if(!best[y]||w>best[y].w)best[y]={y,w,i,t}}
    let r=Object.values(best).sort((a,b)=>a.y-b.y);
    if(r.length<3)S.log.forEach((l,i)=>{const y=+l.y;if(r.length<3&&!l.k&&l.c&&y>=from&&y<=to&&!r.some(x=>x.i===i||x.t===l.c))r.push({y,w:1,i,t:l.c})});
    while(r.length>4){let k=1;for(let i=1;i<r.length-1;i++)if(r[i].w<r[k].w)k=i;r.splice(k,1)}
    return r.sort((a,b)=>a.y-b.y||a.i-b.i)};

  const face=(im,alt)=>im?`<img src="${IMGDIR}/${im}.jpg" alt="${alt}">`:`<span class="pcnoimg" aria-hidden="true">${alt.slice(0,1)}</span>`;
  const seat=()=>{
    const P=curP(S)||S.spouse||null;let id=P,lab=P?(S.spouse===P?['배우자','伴侣']:S.fiance===P?['결혼을 약속한 사람','未婚恋人']:['연인','恋人']):['가장 가까운 사람','最亲近的人'];
    if(!id)id=S.D.people.filter(p=>p.id!=='family'&&S.rel[p.id]&&S.rel[p.id].met&&!S.rel[p.id].gone&&S.rel[p.id].v>=1&&!(S.ex&&S.ex[p.id])).sort((a,b)=>(S.rel[b.id].pt||0)-(S.rel[a.id].pt||0)).map(p=>p.id)[0];
    if(!id)return'';const p=S.D.people.find(x=>x.id===id),N=pr(p.n);
    return`<div class="pcseat">${face(imgOk(val(p.img,S)),N[0])}<span><small>${T(['옆자리','邻座'],1)} · ${One(lab)}</small>${T(p.n,1)}</span></div>`};
  const short=n=>n[0]==='총애·명성'?(S.part2?['명성','名声']:['총애','恩宠']):n;
  const statCells=()=>S.D.stats.map(([k])=>[short(STL(S,k)),S.v[k]]);
  const place=t=>[t[0].replace(/ 고향$/,''),t[1].replace(/老家$/,'')];

  const city=(upto,first)=>{const tr=(S.track||[]).filter(x=>x.k==='city');const a=first?tr[0]:[...tr].reverse().find(x=>x.y<=upto)||tr[tr.length-1];return a?a.t:null};
  const cityAt=y=>{const t=[...(S.track||[])].reverse().find(x=>x.k==='city'&&x.y<=y);return t?t.t:null};
  function ticket(o){
    const from=(o.id==='hs'?lifeCard.home(S):cityAt(o.from)||city(0,1))||S.loc,to=lifeCard.cityNow(S)||S.loc,n=o.to-o.from,same=from[1]===to[1];
    return`<div class="pctk"><div class="tk-h"><div class="tk-r${same?' stay':''}">${same?`${T(place(to))}${T([`이곳에서 보낸 ${n}년`,`在这里的${n}年`])}`:`${T(place(from))}${ARROW('#c23b2c')}${T(place(to))}`}</div>
      <div class="tk-n"><b>${T(S.nm,1)}</b><span>${One([`${o.from}년 → ${o.to}년, ${ageOf(o.to)}세`,`${o.from} → ${o.to}，${ageOf(o.to)}岁`])}</span></div></div>
      <ol class="tk-s">${stops(o.from,o.to).map(s=>`<li><b>${s.y}</b><i aria-hidden="true"></i>${T(s.t)}</li>`).join('')}</ol>${seat()}
      <div class="tk-v">${statCells().map(([n,v])=>`<div><b>${v}</b>${One(n)}</div>`).join('')}</div></div>`}
  function pass(o){
    const wei=o.id==='wei',lg=S.log.filter(l=>+l.y),y0=wei?+lg[0].y:725,y1=wei?+lg[lg.length-1].y:742,src=meSrc();
    return`<div class="pcdoc"><div class="dc-h">${src?`<img src="${src}" alt="${esc1(S.nm[0])}">`:''}<div class="dc-t"><div><h2>${T(wei?['선대의 기록','先祖的记录']:['과소','过所'],!wei)}</h2>
       <div class="dc-d">${T(wei?['후손에게 전해진 이름과 유품 한 상자','传给后人的名字与一箱遗物']:['당나라 사람이 관문을 지날 때 보이던 통행증','唐代人过关津时出示的通行凭证'])}</div></div>
       <div class="dc-n"><b>${T(S.nm,1)}</b>${T(wei?[`평성에서 보낸 ${y1-y0}년`,`在平城度过了${y1-y0}年`]:[`장안에 산 지 ${y1-y0}년째`,`来长安第${y1-y0}年`])}</div></div></div>
      <ol class="dc-s">${stops(wei?y0:725,y1).map(s=>`<li><b>${s.y}</b>${T(s.t)}</li>`).join('')}</ol>
      <div class="dc-f"><div class="dc-v">${statCells().map(([n,v])=>`<span>${One(n)} <b>${v}</b></span>`).join('')}</div><div class="pcseal" aria-hidden="true" lang="zh">${wei?'家传':'勘过'}</div></div></div>`}
  const goBtn=(id,label,nx)=>`<button type="button" class="pc-go" id="${id}"><span><small>${T(label,1)}</small>${T([`${nx.y}년, ${pr(nx.t)[0]}`,`${nx.y}年，${pr(nx.t)[1]}`])}</span>${NEXT}</button>`;

  /* drawNext 가 다음 본편 장면을 띄우기 직전에 부른다. 화면을 띄웠으면 true */
  window.periodCard=j=>{
    if(dead())return false;let o=null;try{o=due(S,j)}catch(e){console.warn(e)}if(!o)return false;
    const nx=S.D.scenes[j],rail=S.g==='modern';let body;
    try{body=rail?`<h2 class="pc-title">${two(RAIL_T)}</h2>${ticket(o)}`:pass(o)}catch(e){console.warn('[시기 요약]',e);(S.pcSeen=S.pcSeen||[]).push(o.id);return false}
    app.classList.remove('wide');app.classList.add('mid');
    app.innerHTML=`<section class="pcard ${rail?'rail':'pass '+(o.id==='wei'?'wei':'tang')}" aria-label="시기 요약">${body}${goBtn('pc-go',rail?['다음 역','下一站']:o.id==='wei'?['다음 세대','下一代']:['다음 관문','下一关'],nx)}</section>`;
    document.querySelectorAll('.scene-intro').forEach(e=>e.remove());
    window.periodGo=()=>{window.periodGo=null;(S.pcSeen=S.pcSeen||[]).push(o.id);next()};
    const b=document.getElementById('pc-go');if(b)b.onclick=()=>window.periodGo&&window.periodGo();
    scrollTo(0,0);return true};
  /* 2011년: 전반부 결산 화면의 능력치 칸 자리에 기차표를 넣는다 */
  window.semiTicket=()=>{try{return`<div class="pcard rail semi-pass"><h2 class="pc-title">${two(RAIL_T)}</h2>${ticket({id:'uni',from:2007,to:2010})}</div>`}catch(e){console.warn('[시기 요약]',e);return''}};
})();
