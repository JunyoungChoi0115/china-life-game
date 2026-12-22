/* ═══ expansions/partner_affair.js · 연인의 실제 외도(낮은 확률) ═══
 * 현대극 2004~2024. 매 시기·연인별 한 번만 판정하고, 발생한 외도는 저장 데이터에 지속한다.
 * 의심 장면 이후 기존 sleuth.js의 '미행 / 사설탐정'을 통해 실제 사실을 확인할 수 있다.
 */
(()=>{
  const clamp10=n=>Math.max(0,Math.min(10,Number(n)||0));
  const T=(ko,zh)=>[ko,zh];
  const N=(s,id)=>NM(s,id);
  const partner=s=>typeof curP==='function'?curP(s):null;
  const year=s=>+((s.D.scenes[s.i]||{}).y||2024);
  const getState=(s,P)=>{s.partnerAffair=s.partnerAffair||{};return s.partnerAffair[P]||null};
  const propensity=(s,P)=>{
    s.pInf=s.pInf||{};
    if(s.pInf[P]==null){const r=Math.random();s.pInf[P]=r<.55?Math.floor(Math.random()*2):r<.85?2+Math.floor(Math.random()*3):5+Math.floor(Math.random()*4)}
    return Math.max(0,Math.min(10,s.pInf[P]));
  };
  const chance=(s,P)=>{
    const R=s.rel[P]||{},pt=R.pt!=null?R.pt:(R.v||0)*10,inf=propensity(s,P);
    let p=.005+inf*.0015;
    if(pt<=5)p+=.015;
    if(s.coldWar)p+=.02;
    if((s.susT||0)>=6)p+=.005;
    return Math.min(.06,p);
  };
  const targetFor=s=>{
    const ids=(ROM[GK(s)]||[]).filter(id=>{
      if(id===partner(s))return false;
      const p=s.D.people.find(x=>x.id===id);
      return p&&sexOf(p)[0]===s.p.g&&s.rel[id]&&!s.rel[id].gone;
    });
    return ids.length?ids[Math.floor(Math.random()*ids.length)]:null;
  };
  const roll=(s,P)=>{
    s.partnerAffairRollAt=s.partnerAffairRollAt||{};
    if(s.partnerAffairRollAt[P]===s.anc)return;
    s.partnerAffairRollAt[P]=s.anc;
    const p=chance(s,P);
    if(Math.random()<p){
      s.partnerAffair=s.partnerAffair||{};
      s.partnerAffair[P]={active:true,kind:(()=>{const r=Math.random();return r<.65?'affair':r<.85?'flirt':'misunderstanding'})(),startedAt:s.anc,target:targetFor(s),signSeen:false,discovered:false,source:'annual_roll'};
    }
  };
  const event=EV('BJ_partner_affair_sign',2004,2024,s=>{
    if(s.g!=='modern'||STAGE(s)!=='ad')return false;
    const P=partner(s);
    if(!P||!s.rel[P]||s.rel[P].gone)return false;
    let st=getState(s,P);
    if(st&&st.active)return !st.signSeen;
    roll(s,P);
    st=getState(s,P);
    return !!(st&&st.active&&!st.signSeen);
  },s=>{
    const P=partner(s),st=getState(s,P),N0=N(s,P),O=st&&st.target&&s.rel[st.target]?N(s,st.target):null,y=year(s);
    const channel=y<2009?'QQ/문자':y<2013?'QQ 공간': '위챗';
    const kind=st.kind||'affair';
    st.signSeen=true;st.signAt=s.anc;
    const clue=O?(`${O[0]+josa(O[0],'와')} 함께 있는 사진과 늦은 밤 메시지가 ${channel}에 남아 있었다.`):(`직장 동료와 함께 있었다는 이야기와 늦은 밤 메시지가 ${channel}에 남아 있었다.`);
    const clueZh=O?(`${channel}里留下了和${O[1]}同行的照片，还有深夜发来的消息。`):(`${channel}里留下了和同事同行的照片，还有深夜发来的消息。`);
    return{
      k:'event',kl:['关系 · 不寻常的迹象','연애 · 수상한 흔적'],t:T(kind==='affair'?'늦은 밤의 메시지':kind==='flirt'?'선을 넘나드는 대화':'뜻밖의 오해',kind==='affair'?'深夜的消息':kind==='flirt'?'暧昧的对话':'意外的误会'),
      h:T('중국의 연애에서는 휴대전화와 메신저가 사적인 관계의 중요한 단서가 되곤 한다. QQ에서 위챗으로 소통 수단은 바뀌었지만, 온라인 흔적만으로 모든 진실을 알 수는 없다.','在中国的恋爱关系中，手机和即时通讯常成为私人关系的线索。从QQ到微信，沟通方式变了，但网络痕迹并不能说明全部真相。'),
      meet:[P],
      x:[T(kind==='misunderstanding'?`${N0[0]}의 휴대전화에 낯선 대화가 떠 있었다. 하지만 내용을 확인해 보니 당신의 생일을 준비하는 동료들과의 대화였다. 화면을 급히 끈 행동 때문에 오해가 생겼다.`:kind==='flirt'?`${N0[0]}의 휴대전화에 낯선 대화가 떠 있었다. ${clue} 대화는 친밀했지만 실제로 선을 넘었다는 증거는 없다.`:`${N0[0]}의 휴대전화에 낯선 대화가 떠 있었다. ${clue} 당신이 다가가자 ${N0[0]+josa(N0[0],'는')} 화면을 급히 껐다. 단순한 오해인지, 숨기는 관계가 있는지 아직 알 수 없다.`,kind==='misunderstanding'?`${N0[1]}的手机上出现了一段陌生对话。仔细一看，原来是同事们在准备你的生日惊喜。对方急忙关掉屏幕，才造成了误会。`:kind==='flirt'?`${N0[1]}的手机上出现了一段陌生对话。${clueZh}对话显得亲密，但没有证据证明已经越界。`:`${N0[1]}的手机上出现了一段陌生对话。${clueZh}你走近时，${N0[1]}迅速关掉了屏幕。是误会，还是另有隐瞒，现在还无法确定。` )],
      c:[
        {t:T('차분하게 누구와 연락했는지 묻는다','平静地问对方刚才在和谁联系'),nosus:1,rel:{[P]:-1},run:x=>{x.susM=clamp10((x.susM||0)+2);st.asked=true},r:T(kind==='misunderstanding'?`${N0[0]+josa(N0[0],'는')} 생일 준비를 망치고 싶지 않아 숨겼다고 설명했다. 오해였다는 걸 알았지만, 급히 화면을 감춘 행동은 마음에 남았다.`:kind==='flirt'?`${N0[0]+josa(N0[0],'는')} “그냥 친한 회사 사람이야”라고 답했다. 외도 증거는 없지만, 대화의 선이 모호했던 건 사실이다.`:`${N0[0]+josa(N0[0],'는')} “회사 사람일 뿐이야”라고 답했지만, 휴대전화를 내려놓지는 않았다. 설명은 들었지만 의심은 쉽게 가라앉지 않았다.`,kind==='misunderstanding'?`${N0[1]}解释说不想提前泄露生日惊喜。你知道这是一场误会，但对方急忙藏起手机的举动仍留在心里。`:kind==='flirt'?`${N0[1]}回答：“只是关系好的同事。”虽然没有出轨证据，但聊天的界线确实模糊。`:`${N0[1]}回答：“只是公司同事。”却没有放下手机。你听到了解释，疑心却没有轻易消散。`)},
        {t:T('모른 척하고 며칠 더 지켜본다','装作没看见，再观察几天'),nosus:1,run:x=>{x.susM=clamp10((x.susM||0)+1);st.observed=true},r:T('당장은 아무 말도 하지 않았다. 며칠 뒤에도 비슷한 알림이 반복되자 우연이라고 넘기기 어려워졌다.','你暂时没有开口。几天后，相似的通知再次出现，已经很难当作巧合。')},
        {t:T('기존의 의심 조사로 사실을 확인한다','使用已有的跟踪与私家侦探调查系统核实'),nosus:1,run:x=>{x.susM=clamp10(Math.max(5,(x.susM||0)+3));st.investigationPrompt=true},r:T('당장 따져 묻는 대신 확인할 방법을 찾기로 했다. 왼쪽 상태 패널의 “의심 · 확인해 본다”에서 몰래 뒤를 밟거나 사설탐정에게 의뢰할 수 있다. 다만 조사 과정에서 상대에게 들킬 수도 있다.','你决定先寻找核实的方法，而不是立刻质问。可以在左侧状态栏的“疑心·查一查”中选择跟踪或委托私家侦探，但调查也可能被对方发现。')}
      ]
    };
  });
  if(G.modern&&G.modern.inter)G.modern.inter.unshift(event);
})();
