/* ═══ expansions/sleuth.js · 의심 조사(미행·사설탐정) ═══
 * 내 의심(susM)이 SHOW_AT 이상이면 왼쪽 패널 아래 빈 자리에 '확인해 본다' 상자가 뜬다.
 * 결과는 불륜 / 바람 / 아무 일 없음 중 확률로 정해진다.
 * 확률 = 연인의 부정 정도(S.pInf[연인], 0~10, 숨은 값) × 나의 의심(susM) 으로 계산한다.
 *   p = 부정 정도/10, m = 의심/10
 *   불륜 ∝ p^2.2 · (.75+.5m)      바람 ∝ (1.8p(1-p)+.03) · (.75+.5m)      없음 ∝ (1-p)^1.6 + .05
 * 조사 방법마다 놓칠 확률이 있다(미행 35%, 탐정 10%): 놓치면 '아무것도 포착하지 못했다'가 나온다.
 * 한 시기(S.anc)에 한 번만 할 수 있다. 숫자는 아래 상수만 바꾸면 된다. */
(()=>{
  const SHOW_AT=5,COST_EYE=500,MISS={tail:.35,eye:.10},CAUGHT={tail:.45,eye:.12};
  const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1));
  const partner=s=>{const P=typeof curP==='function'?curP(s):null;return P&&s.rel[P]&&s.rel[P].met&&!s.rel[P].gone?P:null};
  const infOf=(s,P)=>{s.pInf=s.pInf||{};
    if(s.pInf[P]==null){const r=Math.random();s.pInf[P]=r<.55?ri(0,1):r<.85?ri(2,4):ri(5,8)}   // 대부분 성실하지만 일부는 아니다
    if(s.green&&s.green[P]&&s.pInf[P]<5)s.pInf[P]=5;                                          // 이미 한 번 들킨 적이 있으면 높게
    return s.pInf[P]};
  const effInf=(s,P)=>{const R=s.rel[P]||{},low=(R.pt!=null?R.pt:(R.v||0)*10)<=5;return Math.min(10,infOf(s,P)+(low?1:0))};
  const odds=(s,P)=>{const p=effInf(s,P)/10,m=(s.susM||0)/10,amp=.75+.5*m;
    const a=Math.pow(p,2.2)*amp,f=(1.8*p*(1-p)+.03)*amp,n=Math.pow(1-p,1.6)+.05,t=a+f+n;
    return{aff:a/t,fling:f/t,none:n/t}};
  const pct=x=>Math.round(x*100);
  const NJ=(N,j)=>N[0]+(j==='에게'||j==='에'||j==='의'?j:josa(N[0],j)); /* 에게·에·의는 받침에 따라 바뀌지 않아 josa 표에 없다 */

  const TXT={
    aff:(N,k)=>k==='eye'
      ?[`일주일 뒤 보고서가 도착했다. 같은 건물에 드나드는 두 사람의 사진과 날짜가 가지런히 정리돼 있었다. ${N[0]}의 \'출장\'은 진짜 출장이 아니었다.`,`一周后报告送到了。同一栋楼里进出的两个人，照片和日期整整齐齐。${N[1]}的“出差”，并不是真的出差。`]
      :[`퇴근길, ${N[0]+josa(N[0],'는')} 집과 반대 방향으로 갔고 낯선 아파트 현관에서 누군가와 팔짱을 꼈다. 사진을 찍는 손이 떨렸다.`,`下班路上，${N[1]}朝着和家相反的方向走去，在一栋陌生的公寓门口挽住了某个人。拍照的手在发抖。`],
    fling:(N,k)=>k==='eye'
      ?[`보고서에는 두세 번의 저녁 식사와 한 번의 영화, 연락처가 정리돼 있었다. 선을 넘은 증거는 없지만, 숨기고 있었다는 사실은 분명했다.`,`报告里列着两三次晚饭、一场电影和联系方式。没有越界的证据，但“瞒着你”这一点是确凿的。`]
      :[`카페 유리창 너머로, ${N[0]+josa(N[0],'가')} 낯선 사람과 웃으며 마주 앉아 있었다. 손을 잡지는 않았지만 눈빛이 가벼운 사이 같지 않았다.`,`隔着咖啡馆的玻璃，${N[1]}正和一个陌生人笑着对坐。没有牵手，眼神却不像普通朋友。`],
    none:(N,k)=>k==='eye'
      ?[`보고서는 한 줄이었다. "특이 사항 없음." ${N[0]}의 동선은 회사, 헬스장, 부모님 집뿐이었다. 비싼 돈으로 산 건 안도와 약간의 부끄러움이었다.`,`报告只有一行：“未见异常。”${N[1]}的行程只有公司、健身房和父母家。花大价钱买来的，是安心，和一点点惭愧。`]
      :[`한 시간을 따라다녔지만 ${N[0]+josa(N[0],'는')} 마트에 들러 장을 보고 곧장 집으로 갔다. 손에 든 건 내가 좋아하는 간식이었다.`,`跟了一个小时，${N[1]}只是去超市买了菜，径直回了家。手里拎的，是你爱吃的零食。`],
    miss:(N,k)=>k==='eye'
      ?[`탐정이 기록한 것은 "확인된 사항 없음"이었다. 정말 없는 건지, 놓친 건지는 알 수 없다. 찜찜함이 남았다.`,`侦探记录的是“暂无确认事项”。是真的没有，还是漏掉了，谁也说不准。心里仍悬着。`]
      :[`중간에 신호등과 인파에 막혀 ${N[0]+josa(N[0],'를')} 놓쳤다. 아무것도 확인하지 못한 채, 의심만 그대로 남았다.`,`中途被红灯和人群隔断，你跟丢了${N[1]}。什么也没确认到，疑心原封不动地留了下来。`],
    caught:(N)=>[` 그런데 돌아서던 순간, ${NJ(N,'가')} 당신을 알아봤다. "…지금 나 따라온 거야?"`,` 可转身的那一刻，${N[1]}认出了你：“……你在跟踪我？”`]
  };

  function run(kind){
    const s=S,P=partner(s);
    if(!P||s.sleuthAt===s.anc)return;
    if(kind==='eye'&&(Number(s.cash)||0)<COST_EYE)return;
    susSync(s);
    s.sleuthAt=s.anc;
    if(kind==='eye')s.cash=(Number(s.cash)||0)-COST_EYE;
    else if(s.v&&'hp' in s.v)s.v.hp=Math.max(1,(Number(s.v.hp)||0)-1);
    const o=odds(s,P),r=Math.random(),actual=s.partnerAffair&&s.partnerAffair[P];
    let res=actual&&actual.active?(actual.kind==='misunderstanding'?'none':actual.kind==='flirt'?'fling':'aff'):r<o.aff?'aff':r<o.aff+o.fling?'fling':'none',missed=false;
    /* 조사 결과가 실제 외도로 확인되면 영구 기록한다. 기존 확률 조사에서 발견된 경우도 동일한 상태로 통합한다. */
    if((res==='aff'||res==='fling')&&!(actual&&actual.active)){s.partnerAffair=s.partnerAffair||{};s.partnerAffair[P]={active:true,kind:res==='aff'?'affair':'flirt',startedAt:s.anc,target:null,signSeen:true,discovered:false}}
    if(res!=='none'&&Math.random()<MISS[kind]){res='none';missed=true}
    if(res==='aff'){const st=(s.partnerAffair=s.partnerAffair||{})[P]||(s.partnerAffair[P]={active:true,kind:'affair',startedAt:s.anc,target:null,signSeen:true});st.discovered=true;st.discoveredAt=s.anc;}
    if(res==='fling'){const st=s.partnerAffair&&s.partnerAffair[P];if(st){st.kind='flirt';st.discovered=true;st.discoveredAt=s.anc;}}
    const caught=Math.random()<CAUGHT[kind],N=NM(s,P);
    let text=missed?TXT.miss(N,kind):TXT[res](N,kind);
    if(res==='aff'){(s.green=s.green||{})[P]=1;s.susM=clampS(10);addRelPts(s,P,-12);s._follow='pf_aff'}
    else if(res==='fling'){(s.green=s.green||{})[P]=1;s.susM=clampS((s.susM||0)+1);addRelPts(s,P,-5);s._follow='pf_fling'}
    else{s.susM=clampS((s.susM||0)-(missed?1:4))}
    if(caught){s.susT=clampS((s.susT||0)+3);addRelPts(s,P,-5);const c=TXT.caught(N);text=[text[0]+c[0],text[1]+c[1]]}
    s.sleuthLast={P,anc:s.anc,kind,res:missed?'miss':res,text};
    if(typeof syncMoney==='function')syncMoney(s);
    refresh();
    if(typeof saveGame==='function')saveGame();
  }

  const RES={aff:['不伦','불륜 확인'],fling:['出轨苗头','바람 정황'],none:['查无异常','아무 일 없음'],miss:['未能确认','확인 못 함']};
  window.sleuthHTML=()=>{
    if(typeof S==='undefined'||!S||S.g!=='modern')return'';
    const P=partner(S);if(!P)return'';
    susSync(S);
    const last=S.sleuthLast&&S.sleuthLast.P===P&&S.sleuthLast.anc===S.anc?S.sleuthLast:null;
    if((S.susM||0)<SHOW_AT&&!last)return'';
    const used=S.sleuthAt===S.anc,cash=Number(S.cash)||0,N=NM(S,P);
    const res=last?`<div class="sl-res ${last.res}"><b>${RES[last.res][0]}<span class="ko i">${RES[last.res][1]}</span></b>${L(last.text)}</div>`:'';
    const btn=(k,zh,ko,sub,dis)=>`<button type="button" data-sleuth="${k}"${dis?' disabled':''}>${zh}<span class="ko i">${ko}</span><small>${sub}</small></button>`;
    return`<div class="sleuth" role="group" aria-label="의심 조사"><div class="sl-h"><b>疑心 · 查一查<span class="ko i">의심 · 확인해 본다</span></b><span class="sl-m">${L(['나의 의심','我的疑心'])} <b>${S.susM||0}</b>/10</span></div>
      <p class="sl-t">${L([`${NJ(N,'를')} 믿고 싶지만 마음이 자꾸 흔들린다. 직접 확인해 볼 수 있다. 확인하는 일은 흔적을 남길 수 있다.`,`想相信${N[1]}，心却总在晃。可以亲自去查一查，只是查，也会留下痕迹。`])}</p>
      <div class="sl-b">${btn('tail','悄悄跟踪','몰래 뒤를 밟는다','체력 −1 · 들킬 위험',used)}${btn('eye','请私家侦探','사설탐정에게 의뢰','비용 '+COST_EYE+'위안',used||cash<COST_EYE)}</div>
      ${used&&!last?`<p class="sl-t">${L(['이번 시기에는 이미 확인했다.','这段时间已经查过一次了。'])}</p>`:''}${res}</div>`;
  };
  function refresh(){
    if(typeof app==='undefined')return;
    const html=window.sleuthHTML(),old=app.querySelector('.sleuth');
    if(old){if(html)old.outerHTML=html;else old.remove()}
    else if(html){const side=app.querySelector('aside.side,.side-body');if(side)side.insertAdjacentHTML('beforeend',html)}
    const sm=app.querySelector('.side-main');if(sm&&typeof meHTML==='function'&&typeof statsHTML==='function')sm.innerHTML=meHTML()+statsHTML(true);
    if(typeof debtRefresh==='function')debtRefresh();
  }
  window.sleuthRefresh=refresh;
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-sleuth]');if(b&&!b.disabled)run(b.dataset.sleuth)});

  /* ───── 결과 후속: 불륜 / 바람 정황을 알게 된 뒤 ───── */
  window.FOLLOW=window.FOLLOW||{};
  const T=(ko,zh)=>[ko,zh];
  window.FOLLOW.pf_aff=s=>{const P=partner(s)||s.susP,N=NM(s,P);return{id:'pf_aff',k:'event',kl:['疑心 · 证据','의심 · 손에 쥔 증거'],t:['证据在手','손에 쥔 증거'],
    h:['중국어로 연인 몰래 다른 사람을 만나는 일을 \'出轨(외도)\', 동시에 두 사람을 만나는 것을 \'劈腿(양다리)\'라 하고, 그런 사람은 \'渣男·渣女\'라고 부른다.','在中文里，背着恋人和别人往来叫“出轨”，同时脚踏两条船叫“劈腿”，这样的人被称作“渣男”“渣女”。'],
    x:[[`휴대폰에는 사진이 저장돼 있다. ${NJ(N,'에게')} 이 이야기를 어떻게 꺼낼지, 아니면 꺼내지 않을지 생각해야 한다. 손에 쥔 건 증거인데, 마음은 오히려 비어 있다.`,`手机里存着照片。你得想想怎么向${N[1]}开口，或者要不要开口。证据在手，心里却空了一块。`]],
    c:[{t:T('증거를 내밀고 분명하게 따진다','把证据摆出来，当面问个清楚'),nosus:1,run:x=>{x.susT=clampS((x.susT||0)+2);x.coldWar=true;addRelPts(x,P,-4);if(x.pInf)x.pInf[P]=Math.max(0,(x.pInf[P]||0)-2);const st=x.partnerAffair&&x.partnerAffair[P];if(st){st.active=false;st.resolved='confronted';st.resolvedAt=x.anc}},
       r:T(`${NJ(N,'는')} 한참 말이 없다가 고개를 숙였다. "…변명하지 않을게." 사과는 짧았고, 방 안의 공기는 오래 무거웠다.`,`${N[1]}沉默了很久才低下头：“……我不找借口。”道歉很短，屋里的空气却沉了很久。`)},
      {t:T('말없이 이별을 통보한다','一句话不说，提出分手'),nosus:1,fx:{hp:-1},run:x=>{const st=x.partnerAffair&&x.partnerAffair[P];if(st){st.active=false;st.resolved='breakup';st.resolvedAt=x.anc}if(typeof breakUp==='function')breakUp(x,P);else dropAll(x)},
       r:T('메시지는 한 줄이었다. "다 알고 있어. 끝내자." 답장은 오지 않았다. 밤새 잠을 설쳤지만, 이상하게 숨은 쉬어졌다.','消息只有一行：“我都知道了，结束吧。”没有回音。一夜没睡好，呼吸却奇怪地顺畅了。')},
      {t:T('모른 척하고 조금 더 지켜본다','先装作不知道，再观察一阵'),nosus:1,fx:{hp:-1},run:x=>{x.susM=clampS(Math.max(8,x.susM||0))},
       r:T('웃으며 저녁을 먹었다. 웃음이 얼굴에 붙어 있지 않았다. 선택을 미룬 건지, 마음을 정리하는 중인지 스스로도 알 수 없었다.','笑着吃完了晚饭，笑却没贴在脸上。是在拖延选择，还是在整理心情，连你自己也说不清。')}]}};
  window.FOLLOW.pf_fling=s=>{const P=partner(s)||s.susP,N=NM(s,P);return{id:'pf_fling',k:'event',kl:['疑心 · 苗头','의심 · 바람 정황'],t:['不算证据的证据','증거라 하기엔 애매한 정황'],
    h:['선을 넘기 직전의 모호한 관계를 중국어로 \'暧昧(아이메이)\'라 한다. 확실한 증거는 없어도 신뢰에는 이미 금이 갈 수 있다.','越界之前那种说不清的关系，中文叫“暧昧”。没有确凿证据，信任也可能已经出现裂缝。'],
    x:[[`확실한 증거라고 할 수는 없다. 그래도 ${NJ(N,'가')} 무언가를 숨기고 있다는 사실만은 분명하다. 지금 짚고 넘어가면 더 커지기 전에 멈출 수 있을지도 모른다.`,`算不上确凿的证据，但${N[1]}在瞒着什么，这一点很清楚。现在点破，也许还来得及在事情变大前叫停。`]],
    c:[{t:T('본 것을 그대로 말하고 선을 긋자고 한다','把看到的如实说出来，要求划清界线'),nosus:1,trust:1,run:x=>{x.susT=clampS((x.susT||0)+1);addRelPts(x,P,2);if(x.pInf)x.pInf[P]=Math.max(0,(x.pInf[P]||0)-3);const st=x.partnerAffair&&x.partnerAffair[P];if(st){st.active=false;st.resolved='talked';st.resolvedAt=x.anc}},
       r:T(`${NJ(N,'는')} 얼굴이 붉어졌다. "앞으로는 정리할게. 오해하게 만들어서 미안해." 불편한 대화였지만, 둘 사이의 선이 분명해졌다.`,`${N[1]}涨红了脸：“以后我会处理干净，让你误会了，对不起。”对话很难堪，两人之间的界线却清楚了。`)},
      {t:T('이번에는 넘어가고, 다음에도 그러면 그때 이야기한다','这次先过去，下次再这样就谈'),nosus:1,run:x=>{x.susM=clampS((x.susM||0)-1)},
       r:T('말을 삼켰다. 한결 가벼워졌다기보다, 판단을 뒤로 미룬 느낌이었다.','你把话咽了回去。与其说轻松了，不如说是把判断往后推了。')},
      {t:T('한동안 거리를 두고 내 일에 집중한다','先拉开一点距离，专心做自己的事'),nosus:1,fx:{dream:1},run:x=>{addRelPts(x,P,-2);x.susM=clampS((x.susM||0)-2)},
       r:T('연락 횟수를 줄이고 퇴근 후 시간을 내 일에 썼다. 마음은 여전히 복잡했지만, 적어도 혼자 흔들리진 않았다.','你减少了联系，把下班后的时间留给自己的事。心里依然复杂，至少没再一个人晃。')}]}};
})();
