/* ═══ expansions/life_card.js · 엔딩의 「인생 연표 한 장」과 「놓친 갈림길」 ═══
 * 연도마다 직업·도시·연인·가족의 변화와 그해의 큰 선택을 한 줄로 모으고, 이미지로 저장한다.
 * 플레이 중에는 직업·도시가 바뀐 때(S.track)와 다른 성별·출신의 선택지 문구(log[].miss)만 적어 둔다.
 * 둘 다 없는 예전 저장 파일은 남은 기록만으로 연표를 만든다. */
(()=>{
  const HOME={zj:['이우','义乌'],ne:['하얼빈','哈尔滨'],west:['서부 산골 고향','西部山村老家'],sh:['상하이','上海'],bj:['베이징','北京'],gd:['선전','深圳'],sc:['청두','成都'],sd:['산둥','山东']};
  const JOB={sold:['회사 매각 후 휴식','卖掉公司后休整'],startup:['창업','创业'],homeshop:['고향 가게 운영','在老家开店'],home:['고향에서 재취업','回老家工作'],quitad:['퇴사 후 구직','辞职求职'],
    bigtech:['IT 대기업 개발자','互联网大厂程序员'],big4:['회계법인','会计师事务所'],shenzhen:['선전 스타트업','深圳创业公司'],adco:['외국계 광고회사','外资广告公司'],bank:['국유은행','国有银行'],
    teacher:['중학교 교사','中学教师'],soe:['국영기업','国企'],civil:['공무원','公务员'],media:['잡지사 기자','杂志社记者'],sales:['영업직','销售'],grad:['대학원생','研究生'],postgrad:['대학원 졸업 후 취업','研究生毕业就业'],
    beipiao:['베이징 인터넷 회사','北京互联网公司'],trade:['이우 장사','义乌做生意'],factory:['공장 노동자','工厂工人'],factory_shut:['공장 폐업 · 구직','工厂倒闭 · 求职']};
  const BIZ={food:['식당·카페 사업','餐饮生意'],retail:['유통·온라인 판매','零售网店'],it:['IT 사업','IT 创业'],service:['전문 서비스 사업','专业服务生意']};
  const jobNow=s=>{const l=s.modernLife;if(!l||!l.jobStatus||STAGE(s)!=='ad')return null;
    if(l.jobStatus==='unemployed')return['구직 중','求职中'];
    if(l.jobStatus==='student')return JOB.grad;
    if(l.jobStatus==='business')return BIZ[l.businessType]||JOB[l.storyJob]||['사업 운영','自己做生意'];
    const j=JOB[l.storyJob]&&!/^(sold|quitad|factory_shut|startup|homeshop|trade)$/.test(l.storyJob)?JOB[l.storyJob]:['회사원','上班族'];
    return l.jobStatus==='contract'?[j[0]+' · 계약직',j[1]+' · 合同工']:j};
  const cityNow=s=>{
    if(s.g==='modern'&&STAGE(s)==='ad'&&s.modernLife&&typeof residentCity==='function'){const c=residentCity(s);return c.id==='home'?HOME[s.p.o]||c.n:c.n}
    const o=s.D.origins.find(x=>x.id===s.p.o);if(s.g==='modern'&&(!s.loc||(o&&o.n[1]===s.loc[1])))return HOME[s.p.o]||s.loc;return s.loc};

  /* ── 플레이 중 기록 ── */
  const track=(s,y)=>{
    s.track=s.track||[];
    for(const[k,v]of[['job',s.g==='modern'?jobNow(s):null],['city',cityNow(s)]]){
      if(!v||!v[1])continue;const last=[...s.track].reverse().find(x=>x.k===k);
      if(!last||last.t[1]!==v[1])s.track.push({y:+y,k,t:[v[0],v[1]]})}
  };
  const base=choose;
  choose=(c,o)=>{
    const s=S,n=s.log.length;let miss=[];
    try{miss=c.c.filter(x=>x.o&&x.o!==s.p.o&&x.o!==s.p.o2&&(!x.if||x.if(s))).map(x=>({o:x.o,t:ctext(x)}));
      if(s.g==='modern'&&window.loveVoices)miss.push(...loveVoices.missed(c,s).filter(m=>!miss.some(x=>x.t[1]===m.t[1])))}catch(e){console.warn(e)}
    const r=base(c,o);
    if(S===s&&s.log.length>n){const le=s.log[s.log.length-1];
      if(miss.length)le.miss=miss.slice(0,4).map(m=>({...(m.g?{g:m.g}:{o:m.o}),t:[m.t[0],m.t[1]]}));
      if(!isNaN(+le.y))track(s,le.y);saveGame()}
    return r;
  };

  /* ── 연표 자료 ── */
  const un=t=>String(t??'').replace(/<[^>]+>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&');
  const pr=p=>{p=val(p,S);return Array.isArray(p)?[un(tp(p[0]||'','ko')),un(tp(p[1]||'','zh'))]:['','']};
  const rows=()=>{
    const Y={},at=y=>Y[y]=Y[y]||{y:+y,ch:[],big:null},log=S.log.filter(l=>l.y&&!isNaN(+l.y));if(!log.length)return[];
    const lo=+log[0].y,hi=+log[log.length-1].y,put=(y,i,t)=>{if(y>=lo&&y<=hi&&!at(y).ch.some(c=>c.t[1]===t[1]))at(y).ch.push({i,t})};
    let tr=S.track||[];
    if(!tr.some(x=>x.k==='city')){let last='';tr=[...tr];log.forEach(l=>{if(l.loc&&l.loc[1]!==last){last=l.loc[1];const o=S.D.origins.find(x=>x.id===S.p.o);tr.push({y:+l.y,k:'city',t:S.g==='modern'&&o&&o.n[1]===last?HOME[S.p.o]||l.loc:l.loc})}})}
    /* 한 해에 같은 종류가 여러 번 바뀌면 마지막 상태만 남긴다 */
    const lastOf={};tr.forEach(x=>lastOf[x.y+x.k]=x);
    const shown={};Object.values(lastOf).sort((a,b)=>a.y-b.y).forEach(x=>{if(shown[x.k]!==x.t[1]){shown[x.k]=x.t[1];put(x.y,x.k==='job'?'💼':'📍',x.t)}});
    let cur=null;const pcY={};log.forEach(l=>{if(l.pc!==undefined){(pcY[l.y]=pcY[l.y]||{from:cur}).to=l.pc;cur=l.pc}});
    for(const y in pcY){const{from,to}=pcY[y];if(from===to)continue;if(to){const N=NM(S,to);put(+y,'❤️',[`${N[0]+josa(N[0],'와')} 연인이 되다`,`和${N[1]}在一起`])}else if(from){const N=NM(S,from);put(+y,'🍂',[`${N[0]+josa(N[0],'와')} 헤어지다`,`和${N[1]}分手`])}}
    const m=S.g==='modern'&&S.modernLife||{};
    if(m.marriageRegistered||m.marriageYear)put(+m.marriageYear,'💍',['혼인 등록','领证结婚']);
    if(m.childBorn&&m.childBirthYear)put(+m.childBirthYear,'👶',['아이가 태어나다','孩子出生']);
    if(m.homePurchaseYear)put(+m.homePurchaseYear,'🏠',['내 집 마련','买下自己的房子']);
    if(m.divorceYear)put(+m.divorceYear,'📄',['이혼','离婚']);
    log.forEach(l=>{if(!l.k&&!at(l.y).big)at(l.y).big={t:pr(l.t),c:pr(l.c)}});
    return Object.values(Y).filter(r=>r.ch.length||r.big).sort((a,b)=>a.y-b.y);
  };
  const missList=()=>{
    const all=[];S.log.forEach(l=>(l.miss||[]).forEach(m=>all.push({...m,y:l.y,e:pr(l.t),t:pr(m.t)})));
    const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
    const out=[],g=mix(all.filter(m=>m.g))[0];if(g)out.push(g);
    for(const m of mix(all.filter(m=>m.o))){if(out.length>=3)break;if(!out.some(x=>x.o===m.o||(x.e[1]===m.e[1]&&x.y===m.y)))out.push(m)}
    return out.sort((a,b)=>a.y-b.y);
  };
  let MISS=[];

  /* ── 화면 ── */
  window.lifeCardHTML=()=>{
    const R=rows();if(!R.length)return'';MISS=missList();
    return `<h3>${L(['인생 연표 한 장','一页人生年表'],1)}</h3>
     <ol class="lcard">${R.map(r=>`<li><span class="lc-y"><b>${r.y}</b><small>${ageOf(r.y)>0?`${ageOf(r.y)}세`:''}</small></span><div>${r.ch.length?`<p class="lc-ch">${r.ch.map(c=>`<span>${c.i} ${L(c.t,1)}</span>`).join('')}</p>`:''}${r.big?`<p class="lc-t">${L(r.big.t,1)}</p><div class="lc-c">${L(r.big.c)}</div>`:''}</div></li>`).join('')}</ol>
     <button class="btn ghost" id="lcsave" type="button">${L(['연표를 이미지로 저장','把年表存成图片'],1)}</button><p class="lc-msg" id="lcmsg" role="status"></p>${window.WORDBOOK?WORDBOOK.endHTML():''}
     ${MISS.length?`<h3>${L(['놓친 갈림길','错过的岔路'],1)}</h3><p class="lc-lead">${L(['같은 순간, 다른 사람으로 태어났다면 이런 길도 있었다.','同样的时刻，如果生来是另一个人，还会有这样的路。'])}</p>
     <ul class="lmiss">${MISS.map((m,i)=>{const n=m.o?oName(m.o)||['','']:m.g==='f'?['여자 주인공','女主角']:['남자 주인공','男主角'];
       return `<li><p class="lm-h">${m.y} · ${L(m.e,1)}</p><p class="lm-w">${m.o?'🧭':'🎭'} ${L([`${n[0]}${m.o?' 출신이었다면':'이었다면'}`,m.o?`如果出身${n[1]}`:`如果是${n[1]}`],1)}</p><div class="lm-t">${L(m.t)}</div>${S.g==='modern'?`<button type="button" class="btn ghost" data-miss="${i}">${L([m.o?'이 출신으로 새로 시작':'이 성별로 새로 시작',m.o?'以这个出身重新开始':'以这个性别重新开始'],1)}</button>`:''}</li>`}).join('')}</ul>`:''}`;
  };
  window.bindLifeCard=t=>{
    const b=document.getElementById('lcsave'),msg=document.getElementById('lcmsg');
    if(b)b.onclick=async()=>{b.disabled=true;msg.textContent='이미지를 만드는 중…';
      try{msg.textContent=await save(t)}catch(e){console.warn(e);msg.textContent='이미지를 만들지 못했어요. 화면 캡처로 저장해 주세요.'}b.disabled=false};
    const w=document.getElementById('wbend');if(w)w.onclick=()=>WORDBOOK.open();
    app.querySelectorAll('[data-miss]').forEach(x=>x.onclick=()=>{const m=MISS[+x.dataset.miss],s=S,oi=s.D.origins.findIndex(o=>o.id===(m.o||s.p.o));start(s.g,m.g||s.p.g,Math.max(0,oi),m.g?'':s.typed)});
  };

  /* ── 이미지 ── */
  const FONT="'Noto Sans KR','Noto Sans SC','PingFang SC','Malgun Gothic',sans-serif";
  const wrap=(x,t,w,max)=>{const out=[];let line='';for(const part of t.match(/[\u3400-\u9fff，。！？、“”：；]|[^\s\u3400-\u9fff，。！？、“”：；]+|\s+/g)||[]){
      if(line&&x.measureText(line+part).width>w){out.push(line.trimEnd());line=part.trimStart()}else line+=part;
      while(x.measureText(line).width>w){let k=line.length;while(k>1&&x.measureText(line.slice(0,k)).width>w)k--;out.push(line.slice(0,k));line=line.slice(k)}}
    if(line.trim())out.push(line.trimEnd());
    if(out.length>max){out.length=max;let l=out[max-1];while(l&&x.measureText(l+'…').width>w)l=l.slice(0,-1);out[max-1]=l+'…'}return out};
  const load=src=>new Promise(r=>{if(!src)return r(null);const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
  window.drawLifeCard=async t=>{
    try{await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1500))])}catch(e){}
    const zhOnly=document.body.classList.contains('noko'),pick=p=>zhOnly?p[1]:p[0],sub=p=>zhOnly?'':p[1],R=rows();
    const holder=document.createElement('template');holder.innerHTML=meHTML();const im=holder.content.querySelector('img'),face=await load(im&&im.getAttribute('src'));
    const W=1080,M=64,X=230,CW=W-X-M,cv=document.createElement('canvas'),x=cv.getContext('2d');
    const f=(n,b)=>x.font=`${b?700:400} ${n}px ${FONT}`;
    const T=pr(t.show||t),O=S.D.origins.find(o=>o.id===S.p.o),nm=[un(S.nm[0]),un(S.nm[1])];
    /* 1) 높이 계산과 그리기를 같은 함수로 한다 */
    const paint=dry=>{
      const tx=(s,a,b,c)=>{if(!dry){x.fillStyle=c;x.fillText(s,a,b)}};
      const hx=face?300:M,hw=W-hx-M;let y=64;
      if(!dry){x.fillStyle='#f5f1e8';x.fillRect(0,0,W,cv.height)}
      let hy=y+34;f(26,1);tx(zhOnly?'中国人生游戏 · 人生年表':'중국 인생 게임 · 인생 연표',hx,hy,'#8a6d3b');
      f(48,1);for(const l of wrap(x,pick(T),hw,2)){hy+=62;tx(l,hx,hy,'#12424a')}
      if(sub(T)){f(26);hy+=40;tx(wrap(x,sub(T),hw,1)[0]||'',hx,hy,'#5a6b6f')}
      f(28,1);hy+=52;tx(zhOnly||nm[0]===nm[1]?nm[1]:`${nm[0]} (${nm[1]})`,hx,hy,'#152125');
      f(24);hy+=38;tx(wrap(x,O?pick(O.n):'',hw,1)[0]||'',hx,hy,'#5a6b6f');
      if(face){const w=200,h=267;if(!dry){x.save();x.beginPath();x.roundRect?x.roundRect(M,y,w,h,20):x.rect(M,y,w,h);x.clip();const k=Math.max(w/face.width,h/face.height),sw=w/k,sh=h/k;x.drawImage(face,(face.width-sw)/2,Math.max(0,(face.height-sh)*.15),sw,sh,M,y,w,h);x.restore()}hy=Math.max(hy,y+h)}
      y=hy+56;const top=y;
      R.forEach(r=>{
        const y0=y;let cy=y+30;f(34,1);tx(String(r.y),M,cy,'#12424a');f(20);if(ageOf(r.y)>0)tx(zhOnly?`${ageOf(r.y)}岁`:`${ageOf(r.y)}세`,M,cy+30,'#5a6b6f');
        if(!dry){x.fillStyle='#ff6f59';x.beginPath();x.arc(X-34,cy-11,9,0,7);x.fill()}
        let cx=X,line=cy-2,any=false;f(24,1);
        r.ch.forEach(c=>{const s=`${c.i} ${pick(c.t)}`,s1=wrap(x,s,CW-36,1)[0],w=x.measureText(s1).width+32;if(cx>X&&cx+w>W-M){cx=X;line+=52}
          if(!dry){x.fillStyle='#e0ece9';x.beginPath();x.roundRect?x.roundRect(cx,line-31,w,44,22):x.rect(cx,line-31,w,44);x.fill()}tx(s1,cx+16,line,'#12424a');cx+=w+10;any=true});
        cy=any?line+48:cy;
        if(r.big){f(27,1);for(const l of wrap(x,pick(r.big.t),CW,1)){tx(l,X,cy,'#152125');cy+=36}f(24);for(const l of wrap(x,'→ '+pick(r.big.c),CW,2)){tx(l,X,cy,'#5a6b6f');cy+=33}}
        y=Math.max(cy,y0+70)+26});
      if(!dry){x.strokeStyle='#c9d6d2';x.lineWidth=3;x.globalCompositeOperation='multiply';x.beginPath();x.moveTo(X-34,top+20);x.lineTo(X-34,y-60);x.stroke();x.globalCompositeOperation='source-over'}
      f(22);tx(location.host.startsWith('localhost')?'中国人生游戏':'中国人生游戏 · '+location.host,M,y+24,'#8a6d3b');return y+64};
    cv.width=W;cv.height=10;const H=paint(true);cv.width=W;cv.height=Math.ceil(H);x.textBaseline='alphabetic';paint(false);return cv;
  };
  const save=async t=>{
    const cv=await drawLifeCard(t),blob=await new Promise(r=>cv.toBlob(r,'image/png'));if(!blob)throw new Error('blob');
    const name=`인생연표_${un(S.nm[0]).replace(/[^\w가-힣]/g,'')||'기록'}.png`,file=new File([blob],name,{type:'image/png'});
    if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[file]})){
      try{await navigator.share({files:[file]});return'공유 창에서 저장하거나 보낼 수 있어요.'}catch(e){if(e.name==='AbortError')return''}}
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
    return'이미지를 저장했어요.'};
  window.lifeCard={rows,missList,track,cityNow,home:s=>HOME[s.p.o]||cityNow(s)};
})();
