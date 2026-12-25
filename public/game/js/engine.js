const SUPABASE_URL = 'https://vyiqgjambsvgxjswtamk.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_qpbAmAZpjIGm8FU7NnvSrg_KdTpwluJ';
function getSessionId() {
  let sid = localStorage.getItem('china_life_sid');
  if (!sid) {
    sid = crypto.randomUUID();
    localStorage.setItem('china_life_sid', sid);
  }
  return sid;
}

/**
 * 엔딩 도달을 기록하고 해당 엔딩의 실시간 도달률(%)을 반환합니다.
 * @param {string} era - 현재 시대 (예: 'beijing', 'changan')
 * @param {string} endingId - 엔딩 고유 ID
 * @param {string} endingTitle - 엔딩 제목
 * @returns {Promise<number|null>} 도달 비율(%) 또는 실패 시 null
 */
async function recordAndGetEndingRate(era, endingId, endingTitle) {
  const headers = {
    'apikey': SUPABASE_ANON_KEY,
    'Content-Type': 'application/json'
  };

  try {
    await fetch(`${SUPABASE_URL}/rest/v1/game_analytics`, {
      method: 'POST',
      signal: AbortSignal.timeout(6000),
      headers: { ...headers, 'Prefer': 'return=minimal' },
      body: JSON.stringify({
        session_id: getSessionId(),
        era: String(era),
        event_type: 'ending',
        target_id: String(endingId),
        choice_value: String(endingTitle)
      })
    });

    const query = `era=eq.${encodeURIComponent(era)}&ending_id=eq.${encodeURIComponent(endingId)}&select=percentage`;
    const res = await fetch(`${SUPABASE_URL}/rest/v1/ending_rates?${query}`, {
      method: 'GET',
      signal: AbortSignal.timeout(6000),
      headers
    });

    if (!res.ok) return null;
    const data = await res.json();

    return data.length > 0 ? data[0].percentage : null;
  } catch (err) {
    console.error('엔딩 통계 연동 실패:', err);
    return null;
  }
}

function recordChoiceAnalytics(era, sceneId, choiceIdx) {
  try { LIVES.trackAnalytics('choice', era, sceneId, choiceIdx); } catch (e) { console.warn(e); }
  fetch(`${SUPABASE_URL}/rest/v1/game_analytics`, {
    method: 'POST',
    headers: {
      'apikey': SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
      'Prefer': 'return=minimal'
    },
    body: JSON.stringify({
      session_id: getSessionId(),
      era: String(era),
      event_type: 'choice',
      target_id: String(sceneId),
      choice_value: String(choiceIdx)
    })
  }).catch(() => {});
}

async function fetchChoiceRates(era) {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/choice_rates?era=eq.${encodeURIComponent(era)}&select=scene_id,choice_idx,percentage`, {
      method: 'GET',
      headers: { 'apikey': SUPABASE_ANON_KEY }
    });
    if (!res.ok) return {};
    const rows = await res.json();
    const map = {};
    rows.forEach(r => { map[`${r.scene_id}#${r.choice_idx}`] = r.percentage; });
    return map;
  } catch (e) {
    return {};
  }
}

/* ═══ engine.js · 게임 엔진·화면 ═══
 * 이벤트 생성기(EV·DE·STEV …), 진행(next/show/choose), 화면 그리기, 저장·불러오기, 결말 화면.
 * 시대별 데이터에 의존하지 않는다. 시대 파일들이 여기 있는 생성기를 불러 쓴다. */
/* ───────── 工具 ───────── */
// 현대극 나이 단계: hs 고교(고3의 여름 전) → uni 대학·20대 초반(첫 직장 전) → ad 성인
const STAGE=s=>{const L=s.log||[],y=+((s.D.scenes[s.i]||{}).y||0),did=t=>L.some(l=>l.t&&l.t[0]===t);if(did('졸업, 그리고 첫 직장')||y>=2011)return 'ad';if(did('고3의 여름')||y>2007)return 'uni';return 'hs'};
const AGI=(s,sch,adl,uni)=>{uni=uni||adl+'_uni';const st=STAGE(s),o=st==='hs'?[sch,uni,adl]:st==='uni'?[uni,adl,sch]:[adl,uni,sch];return o.find(n=>n&&HAS.has(n))||(st==='ad'?adl:sch)};
/* 위톈톈(여주 단짝) 전용 그림: 실사·2D 가 서로 다른 파일을 쓴다. 세 장이 모두 등록돼 있을 때만 쓰고, 아니면 예전 cp_best_f·best_f_uni·best_f 로 돌아간다. */
const YTT=s=>{const t=STYLE,h=`cp_best_f_${t}_hs`,u=`best_f_uni_${t}`,a=`best_f_${t}_adult`;if(!(HAS.has(h)&&HAS.has(u)&&HAS.has(a)))return AGI(s,'cp_best_f','best_f');return s&&s.D&&s.D.scenes?AGI(s,h,a,u):h};
const GV=(f,m)=>s=>s.p.g==='m'?m:f;          // 按主角性别取文本
const has=k=>s=>s.f.has(k);
const R=(id,n)=>s=>s.rel[id]&&s.rel[id].met&&s.rel[id].v>=n;  // 关系达到某值
const cands=s=>{const opp=s.p.g==='f'?'m':'f';return (ROM[GK(s)]||[]).filter(id=>{const r=s.rel[id];if(!r||!r.met||r.gone||!ageOK(id)||(s.links||[]).some(l=>l[0]===id||l[1]===id))return false;return sexOf(s.D.people.find(x=>x.id===id))[0]===opp}).sort((a,b)=>s.rel[b].v-s.rel[a].v)};
/* 연애 사건 후보: '친구로 남은' 상대는 뺀다(현재 연인은 유지) */
const romCands=s=>{const P=curP(s);return cands(s).filter(id=>id===P||!(s.friendOnly||[]).includes(id))};
/* 지금 가까운 인연: 연인이거나 호감 2단계 이상 (헤어진 사람 제외) */
/* 헤어진 지 반년이 지났는지 */
const exLong=(s,id)=>!s.cal||!s.exAt||s.exAt[id]==null||s.cal.y*12+s.cal.m-s.exAt[id]>=6;
const closeOnes=s=>{const P=curP(s),cw=typeof COWORK!=='undefined'?COWORK:[];return romCands(s).filter(id=>id===P||(s.rel[id].v>=2&&!(s.ex&&s.ex[id])&&!(cw.includes(id)&&!(s.privCow&&s.privCow[id]))))};  /* 직장 동료는 업무 밖(사적) 접촉이 있어야 질투 계산에 포함 */
const pair=(s,m)=>{const c=romCands(s).filter(id=>s.rel[id].v>=m&&!(s.ex&&s.ex[id]));if(c.length<2)return null;if(c.length===2)return[c[0],c[1]];
  // 호감도 상위 4명 중에서 고른다. 현재 연인이 있으면 반드시 포함하고, 나머지는 판 시드+턴 번호로 정한 결정적 무작위(같은 턴에는 항상 같은 결과)
  const P=curP(s),pool=c.slice(0,4),seed=s.pseed==null?(s.pseed=1+Math.floor(Math.random()*1e9)):s.pseed;
  const h=id=>{let x=(seed+(s.i+2)*7919)%2147483647;for(const ch of id)x=(x*31+ch.charCodeAt(0))%2147483647;return (x*48271)%2147483647};
  const rest=pool.filter(id=>id!==P).sort((a,b)=>h(a)-h(b)),pick=P&&c.includes(P)?[P,rest[0]]:[rest[0],rest[1]];
  return pick.sort((a,b)=>c.indexOf(a)-c.indexOf(b))};
const NM=(s,id)=>{const p=s?.D?.people?.find(x=>x.id===id);return p&&p.n?val(p.n,s):['알 수 없는 인물','未知人物']};
const cheatTarget=(o,s,cw)=>Object.keys(o.rel||{}).find(k=>k!==cw&&(ROM[GK(s)]||[]).includes(k)&&ageOK(k)&&val(o.rel[k],s)>0);
const recordRelationshipExit=(s,id)=>{if(!id)return;const y=+((s.D.scenes[s.i]||{}).y||2024);if(s.fiance===id){s.fiance=null;s.engagementEnded=true;if(s.modernLife){s.modernLife.engagementEnded=true;s.modernLife.engagementEndYear=y;s.modernLife.weddingBudgetResolved=false}}if(s.spouse===id){s.marriageSeparated=true;const l=s.modernLife||(s.modernLife={});l.marriageSeparated=true;l.marriageSeparationYear=y;l.marriageSeparationResolved=false}};
const choosePartner=id=>s=>{const old=curP(s);s.viaAffair=(old!==id&&s.cheat>0&&s.cheatWith===id)?id:(old===id?s.viaAffair:null);if(!isHistG(s)){if(s._cw&&old===s._cw&&id!==s._cw)return;if(old!==id)s.jeal=0}if(old&&old!==id){recordRelationshipExit(s,old);markEx(s,old)}if(s.ex)delete s.ex[id];s.exKind=null;s.cheat=0;s.betrayed=null;s.cheatWith=null;s.D.people.forEach(p=>{if(p.love)s.f.delete(p.love)});const p=s.D.people.find(x=>x.id===id);if(p.love)s.f.add(p.love);s.partner=id;s.f.delete('limbo')};
const dropAll=s=>{const P=curP(s);if(s.ldr===P)s.ldr=null;s.D.people.forEach(p=>{if(p.love)s.f.delete(p.love)});s.partner=null;if(P){recordRelationshipExit(s,P);markEx(s,P)}s.exKind=null;s.cheat=0;s.betrayed=null;s.cheatWith=null};
const tri=(cond,y0,y1,id,build)=>({id,y0,y1,cond:s=>{const r=cond(s);if(!r)return false;if(['i_three','zq'].includes(id)&&s.ldr&&s.ldr===curP(s)&&Array.isArray(r)&&r.includes(s.ldr))return false;return true},make:s=>{const[a,b]=cond(s),A=NM(s,a),B=NM(s,b),r=build(a,b,A,B);r.c.forEach(o=>{if(!o.norom)o.rom=1});return r}});
const EV=(id,y0,y1,cond,make)=>({id,y0,y1,k:'event',cond:s=>!!cond(s),make});
const topRel=(s,min,ex=[])=>s.D.people.filter(p=>!ex.includes(p.id)&&s.rel[p.id].met&&!s.rel[p.id].gone&&s.rel[p.id].v>=min).sort((a,b)=>s.rel[b.id].v-s.rel[a.id].v).map(p=>p.id);
const names=(s,ids,l)=>ids.map(id=>NM(s,id)[l]).join(l?'、':', ');
const linkEv=(id,a,b,y0,y1,t,txt,res)=>EV(id,y0,y1,s=>s.rel[a]&&s.rel[b]&&s.rel[a].met&&s.rel[b].met&&!s.rel[a].gone&&!s.rel[b].gone&&s.partner!==a&&s.partner!==b&&s.rel[a].v>=1&&s.rel[b].v>=1,s=>{const A=NM(s,a),B=NM(s,b);return{t:[`인연을 잇다 · ${A[0]}, ${B[0]}`,`牵线 · ${A[1]}与${B[1]}`],h:t,x:[txt(A,B)],
 c:[{t:['두 사람을 서로 소개해 준다',`把${A[1]}和${B[1]}介绍给彼此`],nj:1,run:s=>s.links.push([a,b,res]),fx:!s.D.anc?{bond:1}:{power:1},rel:{[a]:1,[b]:1},r:[`두 사람은 금세 말이 통했다. 이제 당신 없이도 서로를 찾는다.`,`两人很快就聊到了一起。如今，没有你他们也会去找彼此。`]},
    {t:['둘이 연인으로 이어지도록 은근히 자리를 만든다',`悄悄给${A[1]}和${B[1]}制造机会，让两人成为恋人`],if:s=>cands(s).includes(a)&&cands(s).includes(b),nj:1,run:s=>s.links.push([a,b,['연인 사이','恋人'],'love']),rel:{[a]:-1,[b]:-1},r:[`몇 번의 자리 끝에 두 사람은 정말 손을 잡았다. 축하 인사를 건네는 당신의 마음 한구석이 조금 비어 있었다.`,`几次聚会之后，两人真的牵起了手。你笑着道了贺，心里却空了一角。`]},
    {t:['괜히 엮지 않고 지켜본다','不去牵线，静静看着'],r:['각자의 길이 그대로 흘러갔다.','各自的路，照旧向前。']}]}});
const jealRivals=s=>romCands(s).filter(id=>id!==curP(s)&&!(s.ex&&s.ex[id]));
const jealEv=(y0,y1,ns='')=>EV(ns+'jeal',y0,y1,s=>!!curP(s)&&s.jeal>=(hsSus(s)?2:3)&&jealRivals(s).length>0,s=>{const a=curP(s),b=jealRivals(s)[0],A=NM(s,a),B=NM(s,b),P=!!s.D.anc,yr=+((s.log[s.log.length-1]||{}).y||0);return{k:'culture',t:['엎질러진 식초','打翻的醋坛子'],h:P?['중국 역대 궁정에서 총애를 둘러싼 질투는 종종 독살이나 저주(巫蛊) 고발로까지 번졌다. 궁에서는 질투가 곧 목숨의 문제였다.','中国历代宫廷里，争宠引起的嫉妒常常演变成下毒或“巫蛊”告发。在宫里，醋意关乎性命。']:['중국어에서 질투를 \'식초를 마신다(吃醋)\'고 하는데, 당나라 재상 방현령(房玄龄)의 부인이 첩을 들이느니 독주(실은 식초)를 마시겠다고 했다는 이야기에서 유래했다고 전해진다.','汉语用“吃醋”形容嫉妒，相传源于唐代宰相房玄龄夫人宁饮“毒酒”（实为醋）也不许丈夫纳妾的故事。'],
 x:[P?[`회랑 끝에서 ${A[0]+josa(A[0],'가')} 굳은 얼굴로 비단 손수건 하나를 내밀었다. 당신이 늘 지니던 손수건이 ${B[0]}의 처소 앞에 떨어져 있었다고 했다. ${FV(s,a,'"이것이 왜 거기 있었어요?"','"이것이 왜 거기 있었소?"')}`,`回廊尽头，${A[1]}沉着脸递来一方丝帕。那是你随身带的帕子，却落在了${B[1]}的住处门口：“它怎么会在那里？”`]:yr&&yr<2012?[`굳은 얼굴의 ${A[0]}. 내민 노트북 화면에는 ${B[0]}의 QQ 공간(QQ空间)에 올라온 사진, 그 곁에서 웃고 있는 당신이 있었다. "설명해 봐."`,`${A[1]}沉着脸把笔记本推过来，屏幕上是${B[1]}QQ空间里的照片，你就站在旁边笑着：“解释一下吧。”`]:[`굳은 얼굴의 ${A[0]}. 내민 휴대폰에는 ${B[0]+josa(B[0],'가')} 위챗 모멘트(朋友圈)에 올린 사진, 그 곁에서 웃고 있는 당신이 있었다. "설명해 봐."`,`${A[1]}沉着脸把手机递过来，${B[1]}发的朋友圈里，你就在旁边笑着：“解释一下吧。”`]],
 c:[{t:[`"오해야." ${A[0]}의 마음을 달랜다`,`“是误会。”安抚${A[1]}`],run:s=>{s.jeal=0},soft:1,rel:{[a]:1,[b]:-1},r:['말은 통했지만, 마음 한구석에 작은 금이 남았다.','话是说通了，可心里还是留下了一道小小的裂痕。']},
    P?{t:['"그대가 상관할 일이 아니오." 차갑게 돌아선다','“这不是你该管的事。”冷冷转身'],run:s=>{s.jeal=0},fx:{life:-1},set:['rumor'],rel:{[a]:-2},r:['주렴이 거칠게 흔들렸다. 다음 날, 그 손수건 이야기가 귀비전에서 흘러나왔다.','珠帘被狠狠甩开。第二天，那方丝帕的事从贵妃殿里传了出来。']}:{soft:1,t:['"내 사생활이야!" 화를 낸다','“这是我的私事！”发了火'],run:s=>{s.jeal=0},fx:{hp:-1},rel:{[a]:-2},r:['문이 쾅 닫혔다.','门“砰”地一声关上了。']},
    {t:[`이참에 ${A[0]}에게 마음을 정했다고 말한다`,`趁这个机会，告诉${A[1]}你已经想清楚了`],rom:1,cr:5,run:s=>{s.jeal=0;choosePartner(a)(s)},rel:{[a]:2,[b]:-2},r:['식초 냄새가 사라지고, 오래 참았던 웃음이 터졌다.','醋味散了，憋了很久的笑终于绷不住了。']},
    {t:[`솔직히 말한다. 마음은 ${B[0]}에게 있다고`,`坦白说，你心里的人是${B[1]}`],honest:1,cr:5,run:s=>{s.jeal=0;choosePartner(b)(s)},rel:{[b]:2,[a]:-3},r:['돌아서는 뒷모습에, 미안하다는 말밖에 할 수 없었다.','望着那转身离去的背影，你只说得出一句“对不起”。']}]}});
/* 정식 연인이 없는 삼각관계: 질투 3·6·9 단계 이벤트 */
const singleJealEvent=s=>{
  if(curP(s)||(s.jeal||0)<1)return null;
  const stage=Math.min(3,(s.jealStage||0)+1),need=[3,6,9][stage-1];
  if((s.jeal||0)<need)return null;
  const ids=closeOnes(s).sort((a,b)=>{const A=s.rel[a],B=s.rel[b];return (B.pt??B.v*10)-(A.pt??A.v*10)}).slice(0,2);
  if(ids.length<2)return null;
  const [a,b]=ids,A=NM(s,a),B=NM(s,b),hist=s.g==='hist';
  const id='single_jeal_'+stage;
  if(s.fired&&s.fired.has(id))return null;
  const x=stage===1
    ?[hist?`${A[0]}의 말수가 눈에 띄게 줄었다. 마주쳐도 예전처럼 먼저 다가오지 않는다. ${B[0]+josa(B[0],'와')} 함께 있는 모습을 본 뒤부터다.`:`${A[0]}의 답장이 갑자기 짧아졌다. 예전엔 먼저 보내던 메시지도 이제는 한참 뒤에야 온다. ${B[0]+josa(B[0],'와')} 함께 찍힌 사진을 본 뒤부터다.`,
      hist?`${A[1]}的话明显少了。即使见面，也不像从前那样主动靠近。自从看见你和${B[1]}在一起之后，便是如此。`:`${A[1]}的回复突然变短了。以前总会主动发来的消息，如今也要等很久。自从看见你和${B[1]}的合照之后，便是如此。`]
    :stage===2
    ?[hist?`${A[0]+josa(A[0],'는')} 일부러 당신을 피하는 듯했다. ${B[0]+josa(B[0],'와')} 가까워지는 모습을 더는 모른 척할 수 없다는 기색이었다.`:`${A[0]+josa(A[0],'는')} 일부러 아무렇지 않은 척했다. 단체 대화방에서는 평소처럼 웃었지만, 당신에게만 먼저 말을 걸지 않았다. ${B[0]+josa(B[0],'와')} 가까워지는 모습을 의식하고 있는 게 분명했다.`,
      hist?`${A[1]}似乎刻意避开你。看着你与${B[1]}越来越亲近，已经无法继续装作毫不在意。`:`${A[1]}故意装作若无其事。在群聊里照常说笑，却唯独不再主动找你。显然，${sexOf(s.D.people.find(p=>p.id===a))[0]==='f'?'她':'他'}很在意你和${B[1]}越来越亲近。`]
    :[hist?`두 사람이 마침내 같은 말을 꺼냈다. 더는 애매한 관계로 기다릴 수 없다고 한다. 오늘, 당신의 대답을 듣고 싶어 한다.`:`두 사람에게서 거의 동시에 연락이 왔다. 더는 애매한 관계로 기다릴 수 없다고 한다. 오늘, 당신의 대답을 듣고 싶어 한다.`,
      hist?`两人终于说出了同样的话：不想再这样不明不白地等下去。今天，他们要听你的答复。`:`几乎同时收到了两人的消息。他们都说不想再维持暧昧关系，今天就要听到你的答复。`];
  const choice=(who,other,idx)=>({
    t:stage===3
      ?[`${who[0]+josa(who[0],'를')} 선택하고 마음을 전한다`,`选择${who[1]}，向对方表明心意`]
      :stage===1
      ?[`${who[0]}에게 먼저 연락한다`,`先主动联系${who[1]}`]
      :[`${who[0]+josa(who[0],'와')} 단둘이 만나 솔직히 이야기한다`,`和${who[1]}单独见面，坦诚谈一谈`],
    ...(stage===3?{rom:1,cr:5,run:s=>{choosePartner(idx)(s);s.jeal=0;s.jealStage=3}}:{run:s=>{s.jealStage=stage}}),
    rel:{[idx]:stage===3?2:1,[other]:stage===3?-3:stage===2?-2:-1},
    r:stage===3
      ?[`${who[0]}와의 관계를 선택했다. 다른 한 사람에게도 더는 애매한 희망을 남기지 않기로 했다.`,`${who[1]}와의 관계를 선택했다. 다른 한 사람에게도 더는 애매한 희망을 남기지 않기로 했다.`]
      :stage===1
      ?[`당신이 먼저 손을 내밀자 ${who[0]}의 표정이 조금 풀렸다. 하지만 다른 한 사람의 시선도 여전히 느껴졌다.`,`你先伸出了手，${who[1]}的神情稍稍缓和。但另一人的目光依然落在你身上。`]
      :[`${who[0]+josa(who[0],'는')} 당신의 말을 들었지만, 이제 기다림이 길어지고 있다는 사실을 분명히 했다.`,`${who[1]}听完了你的话，却明确表示，等待已经太久了。`]
  });
  return {
    id,y0:0,y1:9999,k:'event',fixedChoices:stage===3,
    t:stage===1?['갑자기 짧아진 답장','突然变短的回复']:stage===2?['일부러 무심한 척','故意装作若无其事']:['더는 기다릴 수 없어','不能再等下去了'],
    h:stage===3?['애매한 관계가 길어질수록 누군가는 상처를 입는다. 이번에는 누구도 대답을 미루려 하지 않는다.','暧昧拖得越久，就越有人受伤。这一次，谁也不愿再等一个模糊的答案。']:['서로에게 마음을 열어 둔 사람이 둘이다. 질투는 말하지 않은 마음까지 드러내기 시작했다.','你同时向两个人敞开了心扉。醋意开始揭开那些一直没有说出口的心事。'],
    x:[[x[0],x[1]]],
    c:stage===3?[choice(A,b,a),choice(B,a,b)]:[choice(A,b,a),choice(B,a,b)]
  };
};
const docOf=s=>['xianyu','gao'].find(id=>s.rel[id]&&s.rel[id].met&&(id!=='gao'||s.p.g==='m')&&(s.rel[id].v>=2||s.f.has('warnp')));
const FOE=(id,y0,y1,ex)=>EV(id,y0,y1,s=>foeOf(s,ex).length,s=>{const e=foeOf(s,ex)[0],E=NM(s,e);const M=!s.D.anc;const out={k:'culture',t:['원수는 외나무다리에서','冤家路窄'],h:['\'원가로착(冤家路窄)\'은 원수는 좁은 길에서 만난다는 뜻의 성어로, 피하고 싶은 사람일수록 꼭 마주치게 됨을 이른다.','“冤家路窄”是说仇人总在狭路相逢，越想躲的人，越躲不开。'],
  x:[M?[`${E[0]}의 이름이 다시 들려왔다. 당신에 대한 나쁜 소문이 단체방과 업계에 돌고 있고, 소문을 거슬러 올라가 보니 ${E[0]}에게서 시작된 것이었다.`,`又听到了${E[1]}的名字。关于你的坏话正在群里和圈子里传，源头就是${E[1]}。`]:[`${E[0]}의 원한이 마침내 칼이 되어 돌아왔다. 당신의 비밀 하나가 귀비전에 흘러 들어갔다는 소식이다.`,`${E[1]}的怨恨终于化成了刀。听说，你的一桩秘密已经传进了贵妃殿。`]],
  c:[{t:[`${E[0]}에게 정면으로 따진다`,`当面去找${E[1]}对质`],fx:M?{hp:-1,dream:1}:{life:-1,wit:1},rel:{[e]:-1},r:['목소리가 높아졌다. 그날 이후 둘은 같은 공간에 있을 수 없었다.','声音越吵越大。从那天起，你们再也不能待在同一个地方。']},
     {t:['증거를 모아 두고 때를 기다린다','先收集证据，等待时机'],set:['foeproof'],fx:M?{dream:1}:{wit:1},r:['메모, 날짜, 사람. 하나씩 적어 내려갔다.','记事、日期、人名，你一条条记了下来。']},
     {t:['먼저 화해를 청한다','主动求和'],rel:{[e]:3},fx:M?{bond:1}:{power:-1},r:['긴 침묵 끝에 돌아온 대답. "…나도 지쳤어."','沉默良久，对方才回了一句：“……我也累了。”']},
     {t:['무시하고 내 일에 집중한다','不去理会，专心做自己的事'],fx:M?{money:1,bond:-1}:{favor:1,power:-1},r:['소문은 저절로 사그라들지 않았다. 다만 당신이 더 단단해졌다.','流言没有自己消停，可你自己变得更坚韧了。']}]};
  /* 내 바람 때문에 헤어진 전 연인이면: 소문 대신 '복수'로 나올 수도 있고, 맞받아치는 복수 선택지도 생긴다 */
  const cx=M&&((s.betrayLog||[]).some(b=>b.id===e&&b.by==='player')||(s.f.has('cheater')&&s.exKind==='mine'));
  if(!cx)return out;
  const revenge={t:[`${E[0]+josa(E[0],'가')} 한 것과 똑같이 되갚아 준다`,`以牙还牙，照${E[1]}的做法还回去`],fx:{bond:-2,hp:-1},rel:{[e]:-3},set:['revenge_war'],r:['후련함은 하루였다. 소문은 이제 양쪽에서 돌았고, 서로의 친구들이 하나둘 입을 다물었다.','痛快只有一天。流言变成两边在传，双方的朋友一个个闭了嘴。']};
  if(Math.random()>=.5)return{...out,c:[...out.c,revenge]};
  return{...out,t:['복수의 시작','报复开始了'],
    x:[[`${E[0]+josa(E[0],'는')} 소문만 퍼뜨리지 않았다. 당신이 바람을 피웠다는 캡처와 실명이 거래처·직장 단체방, SNS에 한꺼번에 올라왔다. 이건 소문이 아니라 계획된 복수다.`,`${E[1]}没有只停留在传闲话。你出轨的聊天截图和真名，同时出现在客户群、同事群和朋友圈里。这不是流言，是有预谋的报复。`]],
    c:[{t:['공개 사과문을 올리고 책임을 인정한다','发公开道歉信，承认责任'],fx:{hp:-1,bond:1},rel:{[e]:2},r:['댓글은 차가웠지만 사과문은 더 번지지 않았다. 며칠 뒤 게시물이 내려갔다.','评论很冷，但道歉信没有被继续扩散。几天后，帖子被撤了。']},
       {t:['변호사를 통해 명예훼손으로 대응한다','请律师，以名誉侵权应对'],fx:{money:-1,dream:1},rel:{[e]:-2},r:['내용증명이 오가고 게시물은 삭제됐다. 변호사 비용이 적지 않았다.','律师函发出去，帖子被删了。律师费不是小数目。']},
       {t:['합의금을 내고 조용히 끝낸다','赔一笔钱，私下了结'],fx:{money:-2},rel:{[e]:1},r:['"여기까지만 해." 합의서에 서명하고 나서야 게시물이 사라졌다.','“到此为止。”签完和解协议，帖子才消失。']},
       revenge,
       {t:['대응하지 않고 시간이 지나길 기다린다','不回应，等风头过去'],fx:{hp:-1,dream:-1},r:['일은 계속 들어왔지만 눈치가 달라졌다. 한동안은 아무도 먼저 연락하지 않았다.','活儿还在接，可眼神不一样了。有一阵子没人主动联系你。']}]}});
const FOE2=(y0,y1,ns='')=>EV(ns+'foe2',y0,y1,s=>s.f.has('foeproof')&&foeOf(s).length,s=>{const e=foeOf(s)[0],E=NM(s,e);return{t:['결정적 증거','关键证据'],h:['모아 둔 기록이 마침내 한 장의 그림이 되었다.','攒下的记录，终于拼成了一张完整的图。'],
  x:[[`${E[0]}의 거짓을 뒤집을 증거가 손에 있다. 어떻게 쓸 것인가.`,`能推翻${E[1]}谎言的证据，就在你手里。要怎么用？`]],
  c:[{t:['모두 앞에서 공개한다','当众公开'],set:['foewin'],rel:{[e]:-1},r:['판이 뒤집혔다. 박수와 함께 몇 명은 등을 돌렸다.','局面一下子翻了过来。有人鼓掌，也有人转过身去。']},
     {t:['조용히 보여 주고 사과를 받는다','私下给对方看，换一句道歉'],rel:{[e]:3},r:['"미안해." 그 한마디에 몇 년의 앙금이 풀렸다.','一句“对不起”，解开了几年的心结。']},
     {t:['묻어 둔다. 언젠가 필요할 때까지','先压着，等哪天用得上'],set:['foeproof'],r:['증거는 서랍 깊숙이 들어갔다.','证据被锁进了抽屉最深处。']}]}});
const AID=(y0,y1,stat,low,ns='')=>EV(ns+'aid',y0,y1,s=>s.v[stat]<=low&&topRel(s,3,['family']).length,s=>{const g=topRel(s,3,['family'])[0],G0=NM(s,g);const M=!s.D.anc;const P=curP(s),other=!!P&&P!==g,hurt=d=>other?x=>addRelPts(x,P,d):undefined;return{k:'culture',t:['귀인의 손','贵人相助'],h:['중국에서는 인생의 고비에서 손을 내밀어 주는 사람을 \'귀인(贵人)\'이라 부르며, \'귀인상조(贵人相助)\'를 큰 복으로 여긴다.','在中国，人们把关键时刻伸出援手的人称为“贵人”，“贵人相助”被视为莫大的福气。'],
  x:[M?[`통장이 바닥났다. 그때 ${G0[0]}에게서 연락이 왔다. "필요한 만큼 말해. 갚는 건 나중에."`,`账户见底了。这时${G0[1]}发来消息：“要多少你说。还的事以后再说。”`]:[`목숨이 경각에 달렸다. 그때 ${G0[0]}의 전갈이 몰래 닿았다. ${FV(s,g,'"버티세요. 길은 제가 열어 두었어요."','"버티시오. 길을 열어 두었소."')}`,`性命危在旦夕。这时${G0[1]}悄悄派人传话：“撑住，路我已经给你打通了。”`]],
  c:[{t:['고맙게 받는다','感激地接受'],sus:other?3:0,run:hurt(-9),fx:M?{money:3}:{life:3},rel:{[g]:1},r:['이 빚은 돈으로 갚을 수 있는 게 아니었다.','这份情，不是钱能还得清的。']},
     {t:['차용증을 쓰고 빌린다','写下借条再借'],sus:other?1:0,run:hurt(-4),if:s=>M,fx:{money:2,dream:1},rel:{[g]:1},r:['"이런 건 필요 없다니까." 그래도 차용증을 받아 주었다.','“都说不用这个了。”对方还是收下了借条。']},
     {t:['폐를 끼칠 수 없다며 거절한다','不想拖累对方，婉拒'],nosus:other?1:0,trust:other?1:0,run:hurt(6),fx:M?{dream:1}:{wit:1},rel:{[g]:-1},r:['자존심은 지켰다. 대신 혼자 버텨야 했다.','面子保住了，可接下来只能一个人扛。']}]}});
/* ───────── 일상 이벤트（역사 사건 사이 · 선택지 후보 풀 · 상태별 말투 · 중국 문화 문항） ───────── */
const RV=(id,arr)=>s=>{const v=s.rel[id]?s.rel[id].v:0;for(const[m,t]of arr)if(v>=m)return t;return arr[arr.length-1][1]};
const DE=(id,y0,y1,cond,o)=>({id,y0,y1,k:'daily',q:!!o.q,who:o.who||[],tz:o.tz,cond:s=>!!cond(s),make:s=>(o.q&&(s.cuA=s.anc),{id,k:'daily',whoF:o.who,kl:o.q?['日常 · 文化','일상 · 중국 문화']:['日常 · 일상','이번 시기의 하루'],pool:o.q?4:(o.pool??3),meet:o.meet||[],t:o.t,h:o.h,video:o.video,voice:o.voice,x:val(o.x,s),c:o.q?[...val(o.c,s),...ctxOpts(s,o.t,id)]:val(o.c,s)})});
const isM=(s,id)=>s.rel[id]&&s.rel[id].met&&!s.rel[id].gone;
const uni=s=>!s.f.has('nouni');
const after=(s,t)=>s.log.some(l=>l.t&&l.t[0]===t);
const lvOf=pt=>pt>=0?Math.min(3,Math.floor(pt/10)):Math.max(-3,-Math.ceil(-pt/10));
const syncOne=R=>{if(R.pt==null||lvOf(R.pt)!==R.v)R.pt=R.v*10};
function addRelPts(s,id,g){const R=s.rel[id];if(!R||!g)return;if(!s.D.slow){R.v=Math.max(-3,Math.min(3,R.v+Math.sign(g)));R.met=true;return}
  if(s._chg){const u=s._chg[id]||0,nu=Math.max(-20,Math.min(12,u+g));g=nu-u;if(!g)return;s._chg[id]=nu}
  syncOne(R);R.pt=Math.max(-30,Math.min(39,R.pt+g));R.v=lvOf(R.pt);R.met=true;s.touch[id]=s.anc;s.lastRel[id]=(s.lastRel[id]||0)+g;s.peak[id]=Math.max(s.peak[id]||0,R.v)}
// 현대극에서 비중이 적은 상대(직장 상하관계 제외): 호감이 더 빨리 오르고, 고백 장면이 한 단계 일찍 열린다
const MINOR_ROM=new Set(['anxi','chuhang','zhou','xuan','fang','gul','han','zhao','lu','zheng','shen','tang']);
const MINOR_GAIN=1.5;
function relApply(c,o,k,d){const R=S.rel[k];
  if(!S.D.slow){R.v=Math.max(-3,Math.min(3,R.v+d));return d}
  syncOne(R);let g;
  /* o.pts: 원고의 호감 점수를 배율 없이 그대로 더한다(10점 = 한 단계) */
  if(o.pts&&k in o.pts){const b=R.pt;addRelPts(S,k,o.pts[k]);return R.pt-b}
  const HG=isHistG(S);
  if(d<0)g=d*(o.soft?[8,8,6,4][Math.max(0,R.v)]:HG?6:8);  // soft: 인연 단계가 오를수록 감점 완화
  else{const big=!!(o.run||o.rom);g=d*(big?(HG?10:7):c.k?(HG?4:3):(HG?6:5));  // 현대극 연애 선택지 배율 10→7
    if(c.k&&!big){const used=S.gain[k]||0,cap=HG?14:8;g=Math.max(0,Math.min(g,cap-used));S.gain[k]=used+g}
    else if(c.k&&big&&!HG){const used=S.gain[k]||0,cap=14;g=Math.max(0,Math.min(g,cap-used));S.gain[k]=used+g}  // 연애 선택지도 장면 사이 누적 상한 14점
    if(o.tag&&S.lastTag[k]===o.tag)g=Math.ceil(g/2)}
  if(o.tag)S.lastTag[k]=o.tag;
  if(d>0&&S.g==='modern'&&MINOR_ROM.has(k))g=Math.ceil(g*MINOR_GAIN);
  if(d>0&&S.p.o==='sc'&&S.g==='modern'&&(ROM.modern||[]).includes(k)&&!(o.run||o.rom))g+=2;  // 쓰촨 보너스는 연애 선택지에는 겹쳐 주지 않음
  R.pt=Math.max(-30,Math.min(39,R.pt+g));R.v=lvOf(R.pt);S.touch[k]=S.anc;return g}
const progTxt=id=>{const R=S.rel[id];if(S.ex&&S.ex[id])return['헤어진 사이','已经分开了'];if(R.v>=3)return['가장 깊은 단계','已是最深的缘分'];const need=(R.v+1)*10-R.pt;return[`다음 단계까지 ${need}점`,`距离下一阶段还差${need}点`]};
function neglect(){for(const id of cands(S)){const R=S.rel[id];if(R.v>=1&&S.anc-(S.touch[id]??0)>=(isHistG(S)?6:4)){syncOne(R);R.pt-=2;R.v=lvOf(R.pt);S.touch[id]=S.anc}}}
const IMGDIR='img/'+STYLE,HAS=new Set(IMGS[STYLE]),ME_OK=HAS,imgOk=im=>im&&HAS.has(im)?im:'';
const saveSeen=()=>{try{localStorage.setItem('cnlife_seen',JSON.stringify(SEEN))}catch(e){}};
const skey=(c,j)=>S.g+':'+(c.id||c.t[0])+'#'+j;
function reqFail(o){if(o.cashLock)return o.cashLock;const q=o.req;if(!q)return null;
  for(const k in q.rel||{}){const R=S.rel[k];if(!R||!R.met||R.v<q.rel[k]){const n=NM(S,k);return[`${n[0]}${josa(n[0],'와')} 더 가까워져야 해요`,`需要和${n[1]}更亲近`]}}
  for(const k in q.st||{}){if(S.v[k]<q.st[k]){const t=STL(S,k);return[`${t[0]} ${q.st[k]} 이상이 필요해요`,`需要${t[1]}达到${q.st[k]}`]}}
  if(q.cul&&(S.cul||0)<q.cul)return[`중국 풍습을 더 알아야 해요 (문화 이해 ${q.cul})`,`需要更懂中国风俗（文化理解${q.cul}）`];
  return null}
let POOL=null; /* 방금 보여 준 선택지 번호. 새로고침해도 같은 구성이 나오도록 저장 상태에 함께 넣는다 */
function poolPick(c,av){const n=c.pool;if(!n||av.length<=n)return av;
  const keep=S.opt;S.opt=null;
  if(keep){const same=av.filter(([,j])=>keep.includes(j));if(same.length===keep.length){POOL=keep;return same}}
  const out=poolDraw(c,av);POOL=out.map(([,j])=>j);return out}
function poolDraw(c,av){const n=c.pool;
  const sl=([o])=>o.slot||'r',out=av.filter(x=>sl(x)==='f');
  const cs=av.filter(x=>sl(x)==='c'),cOk=cs.find(x=>!reqFail(x[0]));if(cOk)out.push(cOk);else if(cs.length)out.push(cs[0]);
  const rest=av.filter(x=>!out.includes(x)&&sl(x)!=='c'&&!x[0].fill);
  while(out.length<n&&rest.length){const w=rest.map(([,j])=>{const v=SEEN[skey(c,j)];return v===2?.5:v===1?1:3});let r=Math.random()*w.reduce((a,b)=>a+b,0),i=0;for(;i<w.length-1;i++){r-=w[i];if(r<=0)break}out.push(rest[i]);rest.splice(i,1)}
  for(const x of av){if(out.length>=n)break;if(x[0].fill&&!out.includes(x))out.push(x)}
  if(out.every(([o])=>reqFail(o))){const u=av.find(([o])=>!reqFail(o));if(u)out.push(u)}
  return out.sort((a,b)=>a[1]-b[1])}
const segOf=y=>{const i=(S.D.segs||[]).findIndex(([a,b])=>y>=a&&y<=b);return i<0?0:i};
function planner(j,el,si){HOLD=null;const sc=S.D.scenes[j],ap=S.ap[si]??AP_MAX;
  if(!S.plan||S.plan.j!==j||S.plan.n!==S.dN){
    const seen=e=>Object.keys(SEEN).some(k=>k.startsWith(S.g+':'+e.id+'#'));
    const rnd=a=>a.map(e=>[e,seen(e)+Math.random()]).sort((x,y)=>x[1]-y[1]).map(x=>x[0]);
    const side=S.g==='modern'?el.filter(e=>e.side):[];
    const main=S.g==='modern'?el.filter(e=>!e.side):el;
    const cu=rnd(main.filter(e=>e.q)),ot=rnd(main.filter(e=>!e.q));
    const cq=S.g==='modern'&&Math.random()<.5?0:1;
    const pool=[...cu.slice(0,cq),...ot.slice(0,2)];
    for(const e of [...ot.slice(2),...cu.slice(cq)]){if(pool.length>=3)break;pool.push(e)}
    if(S.g==='modern'){
      /* 그 한두 해에만 있는 일(봉쇄, 귀향, 재계약 등)은 후보에 밀리지 않도록 한 자리를 먼저 준다. 결혼·출산을 정하는 중인 부부는 그 일이 밀리지 않게 제외한다 */
      if(+sc.y>=2020&&!familyPending(S)){const lim=rnd(main.filter(e=>!e.repeat&&e.y1-e.y0<=1))[0];if(lim&&!pool.includes(lim)){pool.unshift(lim);pool.length=Math.min(pool.length,3)}else if(lim){pool.splice(pool.indexOf(lim),1);pool.unshift(lim)}}
      const recurring=main.filter(e=>e.repeat);
      if(recurring.length){const pick=recurring[(S.anc||0)%recurring.length];if(!pool.includes(pick)){if(pool.length>=3)pool[pool.length-1]=pick;else pool.push(pick)}}
      const due=main.find(e=>e.force&&e.force(S));
      if(due&&!pool.includes(due)){pool.length=Math.min(pool.length,2);pool.push(due)}
      /* 사업·주거는 보조 선택지: 핵심 일상·문화 선택지 두 개를 보장하고 가끔 세 번째 자리에만 노출 */
      if(!due&&side.length&&pool.length>=2&&Math.random()<.28){const pick=side[Math.floor(Math.random()*side.length)];if(pool.length>=3)pool[2]=pick;else pool.push(pick)}
    }else{
      const due=el.find(e=>e.force&&e.force(S));
      if(due&&!pool.includes(due)){pool.length=Math.min(pool.length,2);pool.push(due)}
    }
    pool.sort(()=>Math.random()-.5);S.plan={j,n:S.dN,ids:pool.map(e=>e.id)}
  }
  const cards=S.plan.ids.map(id=>el.find(e=>e.id===id)).filter(Boolean);
  /* 고른 일정과 난수를 함께 저장해 두어, 답하기 전에 새로고침해도 같은 일정이 다시 열린다 */
  const pickPlan=(id,seed)=>{S.pick={id,seed:S.rs=seed||1+Math.floor(Math.random()*2147483000)};
    dealCard(()=>{S.pick=null;const e=el.find(x=>x.id===id);if(!e.repeat)S.fired.add(e.id);else if(typeof modernLifeMarkAction==='function')modernLifeMarkAction(S,e.id);S.ap[si]=ap-1;S.dN=(S.dN||0)+1;const ec=e.make(S);ec.y=sc.y;ec._lifePeriodAction=true;show(ec)})};
  if(S.pick){const k=S.pick;S.pick=null;if(cards.some(e=>e.id===k.id))return pickPlan(k.id,k.seed)}
  const who=e=>val(e.who,S).filter(id=>S.rel[id]).map(id=>{const p=S.D.people.find(x=>x.id===id),n=val(p.n,S),im=imgOk(val(p.img,S));return `<span class="mini">${im?`<img src="${IMGDIR}/${im}.jpg" alt="">`:`<i>${n[1].slice(-2,-1)||n[1][0]}</i>`}${n[1]}</span>`}).join('');
  layout(`${statsHTML()}${typeof modernLifeHTML==='function'&&matchMedia('(max-width:680px)').matches?modernLifeHTML():''}${head({y:sc.y,t:['이번 시기, 무엇을 할까?','这段日子，做点什么？']})}
   ${fallK(S)?`<div class="hist fallnote"><b>${FL(fallK(S),'loc')[1]}<span class="ko i">${FL(fallK(S),'loc')[0]}에서</span></b>${L(FL(fallK(S),'line'))}</div>`:''}
   <div class="hist"><b>日程 · 일정</b>${L([`다음 역사 사건 「${sc.t[0]}」까지, 이 시기에 남은 행동력은 ${ap}/${AP_MAX}.${apKeep(+sc.y)?` 이 가운데 ${apKeep(+sc.y)}점은 다음 해 이후에 쓸 몫이에요.`:''} 일을 하나 고르면 1이 줄어요. 고르지 않은 일은 다른 회차에서 만날 수 있어요.`,`在下一个历史事件“${sc.t[1]}”之前，这个时期还剩${ap}/${AP_MAX}点行动力。${apKeep(+sc.y)?`其中${apKeep(+sc.y)}点要留到之后几年。`:''}做一件事减1；没选的事，换一局还能遇到。`])}</div>
   <div class="choices">${cards.map(e=>`<button class="choice plan" data-id="${e.id}" type="button">${L(e.tz)}${val(e.who,S).length?`<span class="chips"><span class="who">${who(e)}</span></span>`:''}</button>`).join('')}
   <button class="choice skip" type="button">${L(['이 시기는 조용히 보내고 다음 사건으로','这段日子平静度过，直接进入下一个事件'])}</button></div>${typeof tradePanelHTML==='function'?tradePanelHTML():''}`);
  if(typeof bindTradePanel==='function')bindTradePanel(()=>planner(j,el,si));
  app.querySelectorAll('.choice.plan').forEach(b=>b.onclick=()=>pickPlan(b.dataset.id));
  app.querySelector('.choice.skip').onclick=()=>{S.dN=9;if(typeof modernLifePeriodEnd==='function')modernLifePeriodEnd(S,'skip');next()};
  scrollTo(0,0)}
/* 월간 생활 선택지는 고른 뒤 3년(건강 관리는 1년) 동안 다시 제안하지 않는다(사업 운영은 매달 필요하므로 제외) */
const monthlyRest=(s,id)=>{const at=/^ml_monthly_/.test(id)&&s.modernLife&&(s.modernLife.monthlyAt||{})[id];return !!at&&!!s.cal&&s.cal.y*12+s.cal.m-at<(id==='ml_monthly_wellbeing'?12:36)};
/* 2020~2024년은 행동력 6을 앞쪽 두 해에 다 쓰면 뒤 세 해의 일상이 나오지 않는다. 총량은 그대로 두고 뒤에 쓸 몫을 남긴다 */
const AP_KEEP={2020:4,2021:3,2022:2,2023:1};
/* 결혼·출산을 정하는 중인 부부: 가족 일정이 늦어지지 않게 1을 앞당겨 쓴다 */
const familyPending=s=>!!(s.spouse||s.fiance)&&!(s.modernLife&&s.modernLife.childDecision);
const apKeep=y=>S.g==='modern'&&AP_KEEP[y]?AP_KEEP[y]-(familyPending(S)?1:0):0;
function dailyNext(j){if(!S.D.daily||S.i<0)return false;if(typeof syncDebt==='function'){syncDebt(S);syncStoryJob(S)}const sc=S.D.scenes,y=+sc[j].y,si=segOf(y),ap=S.ap[si]??AP_MAX;
  if((S.dN||0)>=2||ap<=apKeep(y))return false;
  const el=S.D.daily.filter(e=>!S.fired.has(e.id)&&y>=e.y0&&y<=e.y1&&e.cond(S)&&!fallSkipEv(e)&&!(e.repeat&&S.modernLife&&S.modernLife.monthActionIds&&S.modernLife.monthActionIds.includes(e.id))&&!monthlyRest(S,e.id)&&!(e.q&&S.g==='modern'&&S.cuA===S.anc));
  if(!el.length)return false;planner(j,el,si);return true}
/* ───────── 引擎 ───────── */
const app=document.getElementById('app'),htitle=document.getElementById('htitle'),home=document.getElementById('home'),kobtn=document.getElementById('kobtn');
let S=null;
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const val=(x,s)=>typeof x==='function'?x(s):x;
const clamp=n=>Math.max(0,Math.min(10,n));
const oName=id=>{const x=[...(S&&S.D&&S.D.origins||[]),...(TANG.origins||[]),...(PALACE.origins||[]),...(MODERN.origins||[])].find(z=>z.id===id);return x?x.n:null};
const obgCard=o=>{const n=oName(o.o)||['',''];return `<span class="obadge">🧭 ${n[1]} 出身<span class="ko i">${n[0]} 출신이라 열린 선택지</span></span><span class="obgt">${L(o.obg)}</span>`};
const ok=(o,s)=>(!o.if||o.if(s))&&(!o.o||o.o===s.p.o||o.o===s.p.o2);
const josa=(w,p)=>{const c=w.charCodeAt(w.length-1);if(c<0xAC00||c>0xD7A3)return p;const j=(c-0xAC00)%28;if(p==='으로'||p==='로')return j===0||j===8?'로':'으로';return JOS[p][j?0:1]};
const tp=(t,l)=>{if(!S)return t;if(l==='ko')t=t.replace(/\{(\w+)\}(이라는|라는|이었|였)|\{(\w+)\}(이랑|으로|이|가|은|는|을|를|과|와|로|랑|아|야)(?![가-힣])/g,(m,k1,p1,k2,p2)=>{const k=k1||k2,p=p1||p2,w=S.tok.ko[k];return w==null?m:'{'+k+'}'+josa(w,p)});return t.replace(/\{(\w+)\}/g,(m,k)=>S.tok[l][k]??m)};
const isKoOnly=()=>document.body.classList.contains('komode');
const L=(p,i)=>{
  p=val(p,S);
  if(!Array.isArray(p)||p.length<2){console.warn('[게임 데이터] 한/중 문장 쌍이 아닌 값이 화면에 들어옴:',p,new Error().stack.split('\n').slice(2,4).join(' | '));p=Array.isArray(p)?[p[0]||'',p[0]||'']:['','']}
  const zh=`<span class="zh pr${i?' i':''}" lang="zh">${tp(p[1],'zh')}</span>`;
  const ko=`<span class="ko pr${i?' i':''}" lang="ko">${tp(p[0],'ko')}</span>`;
  return isKoOnly()?ko+zh:zh+ko;
};
const P=p=>`<p>${L(p)}</p>`;
const ctext=o=>{if(o.tt)return o.tt(S);if(o.tv&&S){if(o.tv.tired&&S.D.slow&&S.v[S.D.death]<=2)return o.tv.tired;if(o.tv.close){const[id,n,t]=o.tv.close;if(S.rel[id]&&S.rel[id].v>=n)return t}}return val(o.t,S)};
/* 기본은 「한국어 크게」. auto=true 는 처음 열 때의 자동 적용이라 사용자가 고른 것으로 저장하지 않는다 */
function setLang(m,auto){document.body.classList.toggle('noko',m==='zh');document.body.classList.toggle('komode',m==='ko'||m==='kb');document.body.classList.toggle('kobig',m==='kb');document.documentElement.lang=m==='ko'||m==='kb'?'ko':'zh-CN';kobtn.dataset.m=m;kobtn.textContent=LANGT[m];kobtn.setAttribute('aria-pressed',m!=='zh');kobtn.title='눌러서 바꾸기: 한국어 크게 → 중·한 병기 → 한국어판 → 中文版';if(auto!==true)try{localStorage.setItem('lang',m);localStorage.setItem('lang_set','1')}catch(e){}}
function setKo(on){setLang(on?'kb':'zh')}
kobtn.onclick=()=>setLang(LANGS[(LANGS.indexOf(kobtn.dataset.m||'kb')+1)%LANGS.length]);
/* 예전에는 고르지 않아도 'bi'가 저장됐으므로, 직접 고른 표시(lang_set)가 없는 'bi'는 새 기본값으로 연다 */
try{let m=localStorage.getItem('lang')||(localStorage.getItem('ko')==='0'?'zh':'kb');if(m==='bi'&&!localStorage.getItem('lang_set'))m='kb';setLang(LANGS.includes(m)?m:'kb',true)}catch(e){setLang('kb',true)}
const setTitle=p=>{htitle.innerHTML=L(p)};
const vimg=v=>`<span class="vimg">${['f','m'].map(g=>`<img src="img/thumb/${STYLE}_${v}_${g}.jpg" alt="" loading="lazy">`).join('')}</span>`;
const HERO_TICK=[
 ['冷宫','냉궁의 겨울로 끝난 궁녀. 귀비의 다과회에서 한마디를 잘못했다.','冷宫里过冬的宫女。只因在贵妃的茶会上说错一句话。'],
 ['北漂','베이징 반지하에서 7년, 798 작업실에서 연인과 이름을 걸었다.','北京地下室七年，最后和恋人在798挂上了自己的名字。'],
 ['生死之交','아란과 금란의 맹세를 한 궁녀. 궁을 나가는 날 둘은 같이 나갔다.','和阿兰结下金兰之誓的宫女。出宫那天，两人一起走了出去。'],
 ['绿帽','단톡방에 캡처가 돌았다. 보증서를 쓰고도 끝내 前任이 되었다.','截图在群里传开了。写了保证书，最后还是成了前任。'],
 ['长安','이백과 술잔을 나눈 교방 무희. 마외역에서 운명이 갈렸다.','和李白对饮过的教坊舞姬。命运在马嵬驿分了岔。'],
 ['高考','고고 성적표를 받던 날, 옥상에서 고백을 받았다.','拿到高考成绩单那天，在天台被人表白。'],
 ['子贵母死','승은을 입은 친구의 비밀을 끝까지 지켰다.','替承恩的姐妹守住秘密，一直守到了最后。'],
 ['安史之乱','범양에서 온 비단을 받은 대가는 755년 겨울에 찾아왔다.','收下范阳锦缎的代价，在755年冬天找上了门。']];
const TASTE=[
 {tag:['시대극','冷宫'],x:['귀비의 다과회. 찻잔을 든 귀비가 웃으며 묻는다. "그 비녀, 어디서 났느냐?" 사실은 죽은 언니의 유품이다.','贵妃的茶会。她端着茶盏笑问：“这支簪子，是从哪儿来的？”其实那是你亡姐的遗物。'],
  c:[{t:['"하사받은 것입니다." 거짓을 말한다','“是赏赐的。”说个谎'],r:['귀비의 눈이 가늘어졌다. 그날 밤, 당신 처소 앞에 낯선 발자국이 찍혔다.','贵妃眯起了眼。那天夜里，你的住处门前多了一行陌生的脚印。'],g:'hist'},
     {t:['"죽은 언니의 것입니다." 사실대로 말한다','“是亡姐的遗物。”说实话'],r:['방 안이 조용해졌다. 귀비가 처음으로 당신 이름을 물었다.','屋里静了下来。贵妃第一次问起了你的名字。'],g:'hist'}]},
 {tag:['시대극','国史之狱'],x:['450년 평성. 최호의 국사 원고가 당신 손에 있다. 내일이면 금위군이 문서고를 뒤진다.','公元450年，平城。崔浩的国史原稿就在你手里。明天禁卫军就要搜查书库。'],
  c:[{t:['불태운다','烧掉'],r:['불꽃 속에서 글자들이 하나씩 사라졌다. 당신은 살았다. 그런데 정말 살아남은 걸까?','字一个个在火里消失。你活下来了。可这算是活下来吗？'],g:'hist'},
     {t:['성 밖으로 빼돌린다','偷偷送出城'],r:['원고를 품고 성문을 나서는데, 누군가 당신 이름을 불렀다.','你揣着原稿走出城门，身后有人叫了你的名字。'],g:'hist'}]},
 {tag:['현대극','春运'],x:['2008년 춘운. 꽉 찬 녹색 열차에서 옆자리 사람이 졸다가 당신 어깨에 기댄다. 그 사람 손에 당신이 떨어뜨린 학생증이 들려 있다.','2008年春运，挤满人的绿皮火车上，邻座的人睡着睡着靠在了你肩上。他手里攥着你掉的学生证。'],
  c:[{t:['깨우지 않고 어깨를 빌려준다','不叫醒，把肩膀借给他'],r:['종점에서 눈을 뜬 그 사람이 학생증을 내밀며 웃었다. "같은 학교네."','到了终点他醒过来，递还学生证笑着说：“原来是同校的。”'],g:'modern'},
     {t:['살짝 흔들어 깨운다','轻轻摇醒他'],r:['"아, 미안해요." 그 사람이 얼굴을 붉혔다. 그리고 내릴 때까지 말을 걸어 왔다.','“啊，对不起。”他红了脸，然后一路跟你聊到了下车。'],g:'modern'}]},
 {tag:['현대극','高考'],x:['고고 성적표가 나온 날 밤, 옥상. 3년 동안 짝꿍이었던 아이가 종이 한 장을 내민다. "너 지원서, 어디 쓸 거야?"','高考出分的那晚，天台上。同桌三年的人递来一张纸：“你的志愿，打算填哪儿？”'],
  c:[{t:['"베이징."','“北京。”'],r:['"그럼 나도." 그 애가 망설임 없이 같은 학교 이름을 적었다.','“那我也是。”对方毫不犹豫地写下了同一所学校。'],g:'modern'},
     {t:['"아직 몰라. 너는?"','“还不知道。你呢？”'],r:['그 애는 대답 대신 하늘을 봤다. 그날 밤 별이 유난히 많았다.','对方没回答，抬头看天。那晚的星星特别多。'],g:'modern'}]}];
function endsSeen(){let E={};try{E=JSON.parse(localStorage.getItem('cnlife_ends')||'{}')}catch(e){}const all=new Set();[MODERN,HIST].forEach(D=>{const K=D.kinds;if(K)[...K.bad,...K.mid,...K.happy].forEach(t=>all.add(t))});const seen=new Set(Object.values(E).flat().filter(t=>all.has(t)));return{n:seen.size,tot:all.size}}
function heroNums(){
  const ends=endsSeen().tot;
  const ppl=[...MODERN.people,...HIST.people],ids=new Set(ppl.map(p=>p.id));
  const real=ppl.filter(p=>{try{return/실존/.test(JSON.stringify(typeof p.role==='function'?'':p.role))}catch(e){return false}}).length;
  const evs=[MODERN,HIST].reduce((n,D)=>n+(D.scenes||[]).length+(D.inter||[]).length+(D.daily||[]).length,0);
  return[[ends,'种结局','결말'],[ids.size,'个人物','인물'],[real,'位真实人物','실존 인물'],[evs+'+','个事件','사건·장면']]}

function heroMapSVG(){
  const toXY=([x,y])=>`${((x-72)*8.2).toFixed(1)},${((54-y)*10).toFixed(1)}`;
  const pth=a=>a.map((pt,i)=>`${i?'L':'M'}${toXY(pt)}`).join('')+'Z';
  const linePth=a=>a.map((pt,i)=>`${i?'L':'M'}${toXY(pt)}`).join('');
  const dots=[
    ['北京 · 베이징',[116.4,39.9]],
    ['长安 · 장안',[108.94,34.26]],
    ['平城 · 평성',[113.3,40.1]],
    ['上海 · 상하이',[121.5,31.2]],
    ['成都 · 청두',[104.07,30.67]]
  ].map(([lb,ll])=>{
    const [cx,cy]=[(ll[0]-72)*8.2,(54-ll[1])*10];
    return `<g class="hmap-pt"><circle cx="${cx}" cy="${cy}" r="3.8"/><circle cx="${cx}" cy="${cy}" r="8.5" class="pulse"/><text x="${cx+8}" y="${cy+3.5}">${lb}</text></g>`;
  }).join('');
  return `<svg class="hero-map" viewBox="0 -10 545 385" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <path class="land" d="${pth(CN_OUT)}${CN_ISL.map(pth).join('')}"/>
    ${CN_RIVERS.map(r=>`<path class="river" d="${linePth(r)}"/>`).join('')}
    ${dots}
  </svg>`;
}

function pick(){
  app.classList.remove('wide','mid');app.classList.add('home-launcher');S=null;document.body.classList.remove('modern','palace','tang');setTitle(STYLE==='real'?['중국 인생 게임 · 실사판','中国人生游戏 · 实拍版']:['중국 인생 게임 · 2D판','中国人生游戏 · 2D版']);home.hidden=true;
  const NUM=heroNums();
  const TS=TASTE[Math.floor(Math.random()*TASTE.length)],ENDS=endsSeen();

  const ERA_CARDS=[
    {
      g:'modern',
      eraTag:'现代 · 2005–2024',
      img:`img/thumb/${STYLE}_modern_f.jpg`,
      zh:'北京北漂篇',
      ko:'베이징 현대극',
      desc:['귀성 열차와 반지하 셋방, 야근과 집값, 어른이 되어가는 서울·베이징 청춘 정착기.','春运列车、地下室合租、加班与房价——在京城扎根的青春与成长。']
    },
    {
      g:'hist',
      eraTag:'北魏 · 436–452',
      img:`img/thumb/${STYLE}_hist_f.jpg`,
      zh:'平城宫风云',
      ko:'북위 역사극',
      desc:['죄인의 자식으로 입궁해 금비녀 누명과 국사지옥의 소용돌이 속에서 살아남기.','以罪臣之后入宫，在金簪冤案与国史之狱的漩涡中步步求生。']
    },
    {
      g:'hist',
      eraTag:'盛唐 · 725–756',
      img:`img/thumb/${STYLE}_hist_m.jpg`,
      zh:'长安盛世录',
      ko:'당나라 역사극',
      desc:['선대의 유품을 안고 들어선 장안, 이백의 술잔과 실크로드, 마외역의 운명까지.','带着先祖遗物走进长安，李白的酒杯、丝路商队，直到马嵬坡之变。']
    }
  ];

  app.innerHTML=`
  <div class="launcher-wrap">
    <!-- 1. 메인 히어로 (좌측 타이틀·시작·이어하기 / 우측 지도 + 10초 체험 + 엔딩 티커) -->
    <section class="hero0 orient launcher-hero">
      <div class="orient-frame" aria-hidden="true"></div>
      <div class="launcher-hero-grid">
        <div class="launcher-hero-left">
          <div class="orient-top">
            <span class="seal">人生卷</span>
            <span class="orient-kicker">华夏岁月 · 중국 인생 연대기</span>
            <div class="stsw" role="group" aria-label="화풍">
              ${[['real','실사판','实拍版'],['2d','2D판','插画版']].map(([k,ko,zh])=>`<a href="?style=${k}" class="${STYLE===k?'on':''}"${STYLE===k?' aria-current="true"':''}><img src="img/thumb/style_${k}.jpg" alt=""><span>${zh}<span class="ko i">${ko}</span></span></a>`).join('')}
            </div>
          </div>

          <h1 class="q">如果你生在中国，你会活成什么样？<span class="ko">중국에서 태어났다면, 당신은 어떤 인생을 살았을까?</span></h1>
          <p class="sub">${L(['북위 평성궁과 당나라 장안, 그리고 2000년대 교정과 베이징까지. 역사와 일상 속에서 당신만의 생애를 선택하세요.','从北魏平城宫与唐代长安，到2000年代的校园与北京。在历史与日常之间，抉择属于你的一生。'])}</p>

          <div class="launcher-actions">
            <button class="cta orient-cta" id="cta" type="button"><span class="seal-sm">始</span><span>开始我的人生 <span class="ko">새 인생 시작하기</span></span></button>
          </div>

          ${contHTML()}
        </div>

        <div class="launcher-hero-right">
          <div class="hero-map-deco" aria-hidden="true">
            ${heroMapSVG()}
            <span class="map-caption">神州大地 · 历史与现代舞台</span>
          </div>

          <div class="hero-right-extra">
            <details class="launcher-taste-fold" id="taste" open>
              <summary>
                <span class="badge-red">一幕试读 · 10초 체험 이벤트</span>
                <span class="fold-preview">${TS.tag[1]} (${TS.tag[0]}) — 가볍게 선택지 미리보기</span>
                <span class="fold-arrow">▾</span>
              </summary>
              <div class="taste orient-taste fold-inner">
                <p>${L(TS.x)}</p>
                <div class="tb">${TS.c.map((o,j)=>`<button type="button" data-j="${j}">${L(o.t)}</button>`).join('')}</div>
                <p class="tr" id="tasteR" hidden></p>
              </div>
            </details>

            <div class="tick orient-tick launcher-tick" aria-hidden="true"><ul>${HERO_TICK.concat([HERO_TICK[0]]).map(([tag,ko,zh])=>`<li><i>${tag}</i><span>${zh}<span class="ko">${ko}</span></span></li>`).join('')}</ul></div>
          </div>
        </div>
      </div>

      <!-- 2. 슬림 통계 & 수집 현황 바 -->
      <div class="launcher-statbar">
        <div class="lstat-nums">
          ${NUM.map(([n,zh,ko])=>`<span class="lstat-item"><b>${n}</b><em>${zh} <small class="ko">${ko}</small></em></span>`).join('')}
        </div>
        <div class="lstat-coll">
          <span>结局图鉴 · 엔딩 도감 <b>${ENDS.n}/${ENDS.tot}</b></span>
          <div class="cbar"><span style="width:${Math.round(ENDS.n/Math.max(1,ENDS.tot)*100)}%"></span></div>
        </div>
      </div>
    </section>

    <!-- 3. 핵심 콘텐츠: 4대 시대 선택 카드 그리드 -->
    <section class="launcher-eras" id="pickh" aria-label="시대 선택">
      <div class="launcher-sec-hd">
        <b>选择时代 · 어느 시대에서 태어날까요?</b>
        <span class="ko">원하는 시대를 선택하면 주인공 설정으로 이동합니다</span>
      </div>
      <div class="era-grid-4">
        ${ERA_CARDS.map(c=>`
          <button class="ver era-card ${c.g==='modern'?'m':'p'}" data-g="${c.g}" type="button">
            <div class="era-card-top">
              <span class="ver-stamp">${c.eraTag}</span>
              <span class="era-tag-sub">${c.g==='modern'?'现代剧 · 현대':'时代剧 · 역사'}</span>
            </div>
            <div class="era-card-body">
              <img class="era-portrait" src="${c.img}" alt="${c.ko}" loading="lazy">
              <div class="era-info">
                <strong>${c.zh}</strong>
                <span class="era-ko">${c.ko}</span>
                <p class="era-desc">${L(c.desc)}</p>
              </div>
            </div>
            <div class="era-card-ft">
              <span>选择此时代 · 이 시대 선택 →</span>
            </div>
          </button>
        `).join('')}
      </div>
    </section>

    <p class="note launcher-note">${L(STYLE==='real'?['실사판입니다. 실사 그림이 아직 없는 인물은 이름 글자로 표시됩니다.','这是实拍风版本；暂时没有实拍图的角色以名字代替。']:['2D 일러스트판입니다. 그림이 아직 없는 인물은 이름 글자로 표시됩니다.','这是2D插画版；暂时没有插画的角色以名字代替。'])} <a href="?style=${STYLE==='real'?'2d':'real'}">${L(STYLE==='real'?['2D판으로 바꾸기','切换到插画版']:['실사판으로 바꾸기','切换到实拍版'])}</a> · ${L(['인물과 줄거리는 창작이며, \'실제 사건\' 상자와 \'실존 인물\'만 실제 기록을 바탕으로 했습니다.','人物与情节均为虚构；仅“历史事件”与标注为“真实人物”的角色依据史实。'])}</p>
  </div>`;

  app.querySelectorAll('.era-card').forEach(b=>b.onclick=()=>{app.classList.remove('home-launcher');setup(b.dataset.g)});
  app.querySelectorAll('#taste .tb button').forEach(b=>b.onclick=()=>{const o=TS.c[+b.dataset.j],R=document.getElementById('tasteR');app.querySelectorAll('#taste .tb button').forEach(x=>x.disabled=true);b.classList.add('on');R.innerHTML=L(o.r)+`<b>${L(['이 인생, 이어서 살아 볼까요? →','这段人生，要继续活下去吗？→'],1)}</b>`;R.hidden=false;R.onclick=()=>{app.classList.remove('home-launcher');setup(o.g)};setTimeout(()=>{if(document.getElementById('tasteR')){app.classList.remove('home-launcher');setup(o.g)}},2600)});
  document.getElementById('cta').onclick=()=>{const h=document.getElementById('pickh');h.scrollIntoView({behavior:'smooth',block:'nearest'});const v=app.querySelector('.era-card');if(v)v.focus({preventScroll:true})};
  const cb=document.getElementById('cont');if(cb)cb.onclick=()=>{app.classList.remove('home-launcher');loadGame()};const db=document.getElementById('contdel');if(db)db.onclick=()=>{clearSave();pick()};
  scrollTo(0,0);
}

const NPk=g=>G[g]&&G[g].anc?'palace':'modern';
const poolName=(g,zh)=>{for(const gd of ['f','m'])for(const e of NAMEPOOL[NPk(g)][gd])if(e[1]===zh)return e;return null};
/* 출신 카드용 한 줄 요약(화면 표시 전용). 핵심 태그는 설명 맨 앞 [a·b] / 【a·b】 에서 읽는다 */
const OSUM={modern:{zj:['장사 감각과 초기 자금','生意头脑与启动资金'],ne:['정과 뚝심의 동북 가정','重情义、有韧劲'],west:['공부로 운명을 바꾸기','靠读书改变命运'],sh:['넉넉하게 자란 도시 외동','优渥的都市独生子女'],bj:['후커우와 집 걱정 없는 토박이','户口安居无忧'],gd:['IT에 밝은 실용파','懂科技的务实派'],sc:['감수성 풍부한 로맨티스트','共情力强的文艺派'],sd:['규율 속의 안정된 진로','家教严、路子稳']},hist:{han:['글과 역사로 판을 읽기','以诗文史识破局'],xb:['전란에도 살아남는 무예','乱世求生的武艺'],tu:['눈에 띄지 않는 서민의 삶','不惹眼的市井生活'],mer:['재력과 상단 정보망','财力与商队消息'],med:['약과 독을 아는 의술','识药辨毒的医术'],art:['가무로 얻는 총애','以歌舞得恩宠'],temple:['난세의 은신과 비밀 통로','乱世隐遁与秘道'],palace:['궁중 법도와 파벌에 밝음','熟知宫规与派系']}};
const OTAG=/^\s*(?:\[([^\]]*)\]|【([^】]*)】)\s*/;
const oParts=d=>{const m=d.match(OTAG);return{tags:m?(m[1]||m[2]).split('·').map(t=>t.trim()):[],body:d.replace(OTAG,'')}};
const regionMe=(g,o,gd)=>{if(g!=='modern')return '';/* 2D판: 출신별 고교생 그림(_y) 8곳 전부 */if(STYLE==='2d'){const k=`me_modern_${o}_${gd}_y`;return ME_OK.has(k)?k:''}const k=`me_modern_${o}_${gd}`;return ['ne','sh','west','zj'].includes(o)&&ME_OK.has(k)?k:''};
function originImg(g,o,gd){
  const box=document.getElementById('odetail');box.querySelector('.opic')?.remove();
  const pic=document.createElement('div');pic.className='opic';box.appendChild(pic);
  const rk=regionMe(g,o.id,gd),names=[`img/origin/${g}_${o.id}_${gd}.jpg`,`img/origin/${g}_${o.id}.jpg`],img=new Image();img.alt=o.n[0]+' 주인공';
  if(rk)names.unshift(`${IMGDIR}/${rk}.jpg`);
  const next=()=>{const n=names.shift();if(n)img.src=n;else pic.innerHTML='<span>图片准备中<small class="ko">그림 준비 중</small></span>'};
  img.onload=()=>pic.replaceChildren(img);img.onerror=next;next();
}
function setup(g){
  app.classList.remove('wide','home-launcher');app.classList.add('mid');S=null;const D=G[g],ol=D.key==='palace'?['가문','家世']:['고향','家乡'],isHist=g==='hist';document.body.classList.remove('modern');document.body.classList.toggle('palace',isHist);document.body.classList.remove('tang');setTitle(D.title);home.hidden=false;
  app.innerHTML=`<h2>${L(['인물 설정','人物设定'],1)}</h2><form class="setupf setup-2col">
  <div class="setup-left">
    <fieldset><legend>${L(['이름','姓名'],1)}</legend><div class="namerow"><input id="nm" maxlength="10" required><button class="dice" type="button" id="dice" title="다른 이름">🎲</button></div><p class="hint" id="nmhint"></p><p class="hint">${L(['중국어와 한국어 설명에 같은 이름이 쓰입니다. 한자로 적으면 가장 자연스러워요.','中韩文里都会用这个名字，建议填写汉字。'])}</p></fieldset>
    <fieldset><legend>${L(ol,1)}</legend><div class="opts orig">${D.origins.map((o,i)=>`<label class="opt"><span><input type="radio" name="o" value="${i}"${i?'':' checked'}><b>${L(o.n)}</b><small>${L(o.d)}</small></span>${o.tags?`<span class="otags">${o.tags.map(t=>`<span class="chip">${L(t)}</span>`).join('')}</span>`:''}</label>`).join('')}</div><p class="hint">${L(['출신에 따라 그 출신만의 선택지가 따로 나옵니다.','不同出身会出现专属选项。'])}</p></fieldset>
  </div>
  <div class="setup-right">
    <fieldset><legend>${L(['성별','性别'],1)}</legend><div class="opts two">${[['f','여성','女'],['m','남성','男']].map(([v,ko,zh],i)=>`<label class="opt"><input type="radio" name="g" value="${v}"${i?'':' checked'}><b>${L([ko,zh])}</b></label>`).join('')}</div><p class="hint">${L(isHist?['성별에 따라 부마·궁녀 여부와 인연 인물이 바뀝니다.','性别不同，在宫中与长安的身份与有缘人各不相同。']:['성별에 따라 소꿉친구(구옌/장녠), 귀성 열차의 인연(샤베이/허샤오만), 고교 동창(왕솽/류이밍), 룸메이트(쑤칭/우하오), 상사(지예/차오안)가 각각 다른 인물로 바뀝니다.','性别不同，青梅竹马（顾言/江念）、春运偶遇的人（夏北/何小满）、高中同学（王爽/刘一鸣）、室友（苏晴/吴昊）、上司（季野/乔安）都会换成不同的人。'])}</p></fieldset>
    <fieldset class="setup-preview-box"><legend>${L(['주인공 프로필 및 출신 상세','主角形象与出身详情'],1)}</legend><div class="odetail setup-portrait-detail" id="odetail"></div></fieldset>
    <button class="btn setup-start-btn" type="submit">${L(['이 인물로 시작','以此人物开始'],1)} →</button>
  </div>
  </form>`;
  const f=app.querySelector('form'),nm=document.getElementById('nm'),nh=document.getElementById('nmhint'),od=document.getElementById('odetail');
  const getG=()=>f.querySelector('input[name="g"]:checked').value;
  const getOI=()=>+f.querySelector('input[name="o"]:checked').value;
  const nameMap=D.names||D.nm||(typeof NAMES!=='undefined'&&NAMES[g])||{f:[D.defName?['',D.defName.f[1],D.defName.f[0]]:['林清','Lín Qīng','차분하고 총명한 인물']],m:[D.defName?['',D.defName.m[1],D.defName.m[0]]:['陈默','Chén Mò','묵직하고 신중한 인물']]};
  const dice=()=>{
    const gv=getG(),list=nameMap[gv]||nameMap.f||[];
    if(!list.length)return;
    const pool=list.filter(x=>x[0]!==nm.value);
    const pickList=pool.length?pool:list;
    const p=pickList[Math.floor(Math.random()*pickList.length)];
    nm.value=p[0]||(D.defName&&D.defName[gv][1])||'';
    nh.textContent=`🎲 ${nm.value} (${p[1]||''}) — ${p[2]||''}`;
  };
  const showO=()=>{
    const gv=getG(),oi=getOI();
    const o=D.origins[oi]||D.origins[0];
    if(!o)return;
    const fxObj=o.fx||o.e||{};
    const effTxt=(typeof effLine==='function')?effLine(D,fxObj):Object.entries(fxObj).filter(([,v])=>v).map(([k,v])=>{const st=(D.stats||[]).find(s=>s[0]===k||s.k===k);const lb=st?(Array.isArray(st)?`${st[1][1]} ${st[1][0]}`:`${st.n[1]} ${st.n[0]}`):k;return `${lb} ${v>0?'+':''}${v}`}).join(' · ');
    od.innerHTML=`<div class="otext"><div><b>${L(o.n)}</b>${o.detail?`<small>${o.detail[1]}</small><small class="ko">${o.detail[0]}</small>`:`<small>${L(o.d)}</small>`}</div>${effTxt?`<span class="eff">${effTxt}</span>`:''}</div>`;
    originImg(g,o,gv);
  };
  f.querySelectorAll('input[name="g"]').forEach(r=>r.onchange=()=>{dice();showO()});
  f.querySelectorAll('input[name="o"]').forEach(r=>r.onchange=showO);
  document.getElementById('dice').onclick=dice;
  dice();showO();
  f.onsubmit=e=>{
    e.preventDefault();
    start(g,getG(),getOI(),nm.value.trim());
  };
}

/* 현대극 돈(0~10)은 유동성 지표: 현금에서 일반 대출·생활 부채만 차감한다. 저축·주택 순자산은 별도 자산으로 표시한다. */
const CASH_PER_MONEY = { hs: 50, uni: 100, ad: 1000 };
const MONEY_STEPS = {
  hs: [100,250,500,1000,2000,4000,7000,10000,15000,25000],
  uni: [300,800,1500,3000,6000,10000,18000,30000,50000,80000],
  ad: [2000,5000,10000,20000,50000,100000,200000,400000,800000,1500000]
};
const syncMoney=s=>{
  if(!s||s.g!=='modern'||!s.v||!('money' in s.v))return 0;
  const old=Number(s.v.money)||0,stage=STAGE(s),steps=MONEY_STEPS[stage]||MONEY_STEPS.ad;
  const liquid=Math.max(0,(Number(s.cash)||0)-(Number(s.modernLife?.loan?.bal)||0)-(Number(s.modernLife?.debt)||0));
  s.v.money=steps.filter(t=>liquid>=t).length;
  return s.v.money-old;
};

const CASH_START = {
  modern: {
    zj: 3000,
    ne: 300,
    west: 100,
    sh: 2000,
    bj: 1000,
    gd: 800,
    sc: 400,
    sd: 1200
  },
  palace: {
    han: 30,
    xb: 50,
    mer: 100,
    tu: 5
  },
  tang: {
    gl: 50,
    sog: 100,
    hm: 10,
    jf: 20
  }
};

function cashInfo(s) {
  const units = {
    modern: '위안',
    palace: '냥',
    tang: '관'
  };

  const table = CASH_START[s.g] || {};

  return {
    amount: table[s.p.o] ?? 0,
    unit: units[s.g] || ''
  };
}

// 역사극 전용 경제 데이터. 현대극·대학극의 money 능력치와 분리한다.
function createHistoricalEconomy(s) {
  if (!s || s.g !== 'hist') return null;

  const isTang = !!s.part2;
  const origin = isTang ? (s.p.o2 || 'hm') : (s.p.o || 'han');

  return {
    version: 1,
    era: isTang ? 'tang' : 'northern_wei',
    origin,
    currency: {
      amount: 0,
      unit: isTang ? '문' : '',
      system: isTang ? 'coin' : 'in_kind',
      circulation: isTang ? 'established' : 'limited'
    },
    goods: {
      silk: 0,
      grain: 0,
      livestock: 0,
      valuables: 0,
      medicinal: 0,
      instruments: 0
    },
    assets: {
      land: 0,
      residence: 0,
      shop: 0,
      workshop: 0,
      caravan: 0
    },
    debt: {
      principal: 0,
      unit: isTang ? '문' : '',
      dueYear: null,
      creditor: null
    },
    status: {
      socialClass: 'unassigned',
      occupation: 'unassigned',
      officialRank: null,
      reputation: 0
    },
 legacy: {
  tier: 'unassessed',
  sourceOrigin: origin,
  inherited: false,
  assets: [],
  heritage: [],
  debts: []
      }
  };
}

// 역사극 전용 경제 효과 처리. 기존 능력치 및 현금 효과와 분리한다.
function applyHistoricalEconomyEffect(k, d, s, fx) {
  if (!s || s.g !== 'hist' || !s.economy || !k.startsWith('econ_')) return false;

  const fields = {
    econ_silk: ['goods', 'silk', '丝绸', '비단'],
    econ_grain: ['goods', 'grain', '粮食', '곡물'],
    econ_livestock: ['goods', 'livestock', '牲畜', '가축'],
    econ_valuables: ['goods', 'valuables', '贵重物品', '귀중품'],
    econ_medicinal: ['goods', 'medicinal', '药材', '약재'],
    econ_instruments: ['goods', 'instruments', '乐器', '악기'],
    econ_land: ['assets', 'land', '土地', '토지'],
    econ_residence: ['assets', 'residence', '住所', '거처'],
    econ_shop: ['assets', 'shop', '商铺', '점포'],
    econ_workshop: ['assets', 'workshop', '作坊', '공방'],
    econ_caravan: ['assets', 'caravan', '商队资产', '대상 자산'],
    econ_currency: ['currency', 'amount', '铜钱', '동전'],
    econ_debt: ['debt', 'principal', '债务', '부채'],
    econ_reputation: ['status', 'reputation', '声望', '평판']
  };

  const spec = fields[k];
  if (!spec) return false;

  const [group, field, zh, ko] = spec;

  // 북위 436~452년에는 동전을 일반적인 화폐 자산으로 취급하지 않는다.
  if (k === 'econ_currency' && s.economy.era !== 'tang') {
    fx.push(`<span>铜钱不适用<span class="ko i">북위 시대에는 일반 동전 자산을 적용하지 않음</span></span>`);
    return true;
  }

  const target = s.economy[group];
  if (!target) return true;

  const change = Math.round(Number(d) || 0);
  if (!change) return true;

  const before = Number(target[field]) || 0;
  const after = field === 'reputation'
    ? Math.max(-100, Math.min(100, before + change))
    : Math.max(0, before + change);

  target[field] = after;

  const actual = after - before;
  if (!actual) return true;

  const sign = actual > 0 ? '+' : '';
  const unit = group === 'currency' ? ` ${s.economy.currency.unit || ''}` : '';

  fx.push(
    `<span class="${actual > 0 ? 'up' : 'down'}">${zh} ${sign}${actual}${unit}<span class="ko i">${ko} ${sign}${actual}${unit}</span></span>`
  );

  return true;
}


// 출신 가문의 무형 유산과 북위 초기 물품을 적용한다.
function applyHistoricalOriginLegacy(s, originId) {
  if (!s || s.g !== 'hist' || !s.economy) return;

  const heritage = {
    han: ['scribal_records', '문서·법도 전통'],
    xb: ['cavalry_network', '기병·군역 인맥'],
    mer: ['merchant_network', '대상단 교역망'],
    tu: ['butchery_skill', '도축·식량 조달 기술'],
    med: ['medical_knowledge', '의술·약재 지식'],
    art: ['music_scores', '악보·음악 전통'],
    temple: ['sanctuary_network', '사찰·도관 인맥과 은신처'],
    palace: ['court_connections', '궁중 인맥과 내궁 경험']
  };

  const item = heritage[originId];
  if (item) {
    if (!Array.isArray(s.economy.legacy.heritage)) {
      s.economy.legacy.heritage = [];
    }

    if (!s.economy.legacy.heritage.some(x => x.id === item[0])) {
      s.economy.legacy.heritage.push({
        id: item[0],
        name: item[1]
      });
    }

    s.economy.legacy.sourceOrigin = originId;
    s.economy.legacy.inherited = true;
  }

  // 시작 물자는 출신별 특색을 살리되, 첫 경제 사건에서 모두 선택지를 갖도록 최소 곡물을 보장한다.
  const profiles = {
    han: {
      goods: { grain: 1, silk: 1 }
    },
    xb: {
      goods: { grain: 2 }
    },
    mer: {
      goods: { grain: 1, silk: 3, valuables: 1 },
      assets: { caravan: 1 }
    },
    tu: {
      goods: { grain: 1 }
    },
    med: {
      goods: { grain: 1, medicinal: 3 }
    },
    art: {
      goods: { grain: 1, instruments: 2 }
    }
  };

  const profile = profiles[originId];
  if (!profile) return;

  for (const group of Object.keys(profile)) {
    for (const key of Object.keys(profile[group])) {
      // 기존 세이브에 재적용해도 이미 보유한 물자를 중복 지급하지 않는다.
      s.economy[group][key] = Math.max(
        Number(s.economy[group][key]) || 0,
        profile[group][key]
      );
    }
  }

  s.economy.legacy.originProfileVersion = 2;
}

// 북위에서 당으로 넘어갈 때 재산을 화폐로 단순 환산하지 않고 가문 유산으로 보존한다.
function transitionHistoricalEconomy(s) {
  if (!s || s.g !== 'hist' || !s.economy || s.economy.era === 'tang') return;

  const e = s.economy;
  const oldOrigin = e.origin;
  const inherited = [];

  ['silk', 'grain', 'livestock', 'valuables', 'medicinal', 'instruments'].forEach(key => {
    const amount = Number(e.goods[key]) || 0;
    if (amount > 0) inherited.push({ category: 'goods', name: key, amount });
  });

  ['land', 'residence', 'shop', 'workshop', 'caravan'].forEach(key => {
    const amount = Number(e.assets[key]) || 0;
    if (amount > 0) inherited.push({ category: 'assets', name: key, amount });
  });

  e.legacy.sourceOrigin = oldOrigin;
  e.legacy.assets = inherited;
  e.legacy.reputation = Number(e.status.reputation) || 0;

  // 북위 시대의 채무는 당나라 화폐로 환산하지 않고 가문 기록으로 보존한다.
  const oldDebt = e.debt || {};
  if (Number(oldDebt.principal) > 0) {
    if (!Array.isArray(e.legacy.debts)) {
      e.legacy.debts = [];
    }

    e.legacy.debts.push({
      principal: Number(oldDebt.principal),
      unit: oldDebt.unit || '',
      dueYear: oldDebt.dueYear ?? null,
      creditor: oldDebt.creditor ?? null,
      era: e.era
    });
  }

  e.legacy.inherited =
    inherited.length > 0 ||
    e.legacy.reputation !== 0 ||
    (Array.isArray(e.legacy.heritage) && e.legacy.heritage.length > 0) ||
    (Array.isArray(e.legacy.debts) && e.legacy.debts.length > 0);

  e.legacy.tier = 'unassessed';

  // 당나라의 경제 체계로 전환한다. 북위의 재화 수량이나 부채를 동전으로 환산하지 않는다.
  e.era = 'tang';
  e.origin = s.p.o2 || 'hm';

  e.currency = {
    amount: 0,
    unit: '문',
    system: 'coin',
    circulation: 'established'
  };

  e.goods = {
    silk: 0,
    grain: 0,
    livestock: 0,
    valuables: 0,
    medicinal: 0,
    instruments: 0
  };

  e.assets = {
    land: 0,
    residence: 0,
    shop: 0,
    workshop: 0,
    caravan: 0
  };

  e.debt = {
    principal: 0,
    unit: '문',
    dueYear: null,
    creditor: null
  };

  e.status = {
    socialClass: 'unassigned',
    occupation: 'unassigned',
    officialRank: null,
    reputation: 0
  };
}


/* 현대극: 출신별로 다른 첫 사건과 3개의 실질적 선택지를 제공한다. */
function modernOriginOpening(s){
 const data={
 zj:{t:['새벽의 이우 도매시장','义乌批发市场的清晨'],x:['새벽 네 시, 친척 가게의 셔터가 올라간다. 상자와 가격표 사이에서 당신은 학교에 갈 준비보다 먼저 장부를 읽는 법을 배웠다. 오늘은 중요한 거래를 맡아 보라는 제안을 받았다.','凌晨四点，亲戚店铺的卷帘门升起。在纸箱和价签之间，你先学会了看账本。今天，长辈提出让你试着负责一笔交易。'],c:[['거래 장부를 맡아 꼼꼼히 계산한다','接过账本，仔细核算',{money:1,dream:1},'origin_zj_trade'],['학교 공부에 집중하겠다며 거래를 사양한다','婉拒帮忙，坚持把精力放在学业上',{dream:2,bond:-1},'origin_zj_study'],['단골 손님과 대화하며 사람을 익힌다','和老客户聊天，学习如何与人打交道',{bond:2,money:1},'origin_zj_people']]},
 ne:{t:['아버지의 낡은 작업복','父亲的旧工装'],x:['하얼빈의 겨울 아침. 아버지는 국유기업에서 나온 뒤에도 낡은 작업복을 버리지 못했다. 식탁 위에는 장학금 안내문과 밀린 공과금 고지서가 나란히 놓여 있다.','哈尔滨的冬日清晨。父亲离开国企后，仍舍不得扔掉旧工装。餐桌上，奖学金通知和拖欠的账单并排放着。'],c:[['장학금 시험을 목표로 밤늦게까지 공부한다','以奖学金考试为目标，熬夜复习',{dream:2,hp:-1},'origin_ne_scholar'],['방과 후 일을 찾아 집안에 보탠다','放学后找份零工，替家里分担',{money:1,bond:1,hp:-1},'origin_ne_work'],['친구들을 불러 집에서 함께 저녁을 먹는다','邀请朋友来家里，一起吃顿晚饭',{bond:2,hp:1},'origin_ne_friends']]},
 west:{t:['산길 끝의 기숙학교','山路尽头的寄宿学校'],x:['산골 마을의 아침, 할머니가 보자기에 옥수수빵을 싸 준다. 현성의 학교까지는 산길을 오래 걸어야 한다. 이번 학기부터 기숙사에 들어갈지 결정해야 한다.','山村的清晨，奶奶用布包好了玉米饼。去县城学校要走很长的山路。这个学期，你必须决定是否住进学校宿舍。'],c:[['기숙사에 들어가 공부 시간을 확보한다','住进宿舍，保证学习时间',{dream:2,bond:-1},'origin_west_dorm'],['통학을 고집하며 가족 곁에 남는다','坚持走读，留在家人身边',{bond:2,hp:-1},'origin_west_home'],['선생님께 장학 지원과 교재를 부탁한다','向老师咨询助学金和教材援助',{dream:1,money:1},'origin_west_aid']]},
 sh:{t:['상하이의 주말 학원 버스','上海周末补习班的校车'],x:['상하이의 주말. 부모님은 영어와 피아노, 수학 학원 시간표를 식탁에 펼쳐 놓았다. 친구들은 강변에서 놀자고 메시지를 보내 왔다.','上海的周末。父母把英语、钢琴和数学补习班的时间表铺在餐桌上。朋友发来消息，约你去江边玩。'],c:[['부모님이 정한 학원 일정을 그대로 따른다','照着父母安排的课程表执行',{dream:2,hp:-1},'origin_sh_schedule'],['친구들과 약속을 지키고 하루 쉰다','赴朋友的约，给自己放一天假',{bond:2,hp:1},'origin_sh_friends'],['외국어와 컴퓨터 중 관심 있는 분야를 직접 고른다','在外语和电脑之间，自己选择感兴趣的方向',{dream:1,bond:1},'origin_sh_choice']]},
 bj:{t:['후퉁 골목의 오래된 이웃','胡同里的老邻居'],x:['베이징 후퉁의 아침. 이웃들은 대문 앞에서 안부를 묻고, 부모님은 당신이 이 동네를 떠날 이유가 없다고 말한다. 하지만 학교 친구들은 더 넓은 세상을 꿈꾼다.','北京胡同的清晨。邻居们在门口互相问候，父母说你没有理由离开这片街区。但同学们都在向往更广阔的世界。'],c:[['동네 어른들을 도우며 지역 인맥을 넓힌다','帮邻里长辈做事，熟悉街坊人情',{bond:2,money:1},'origin_bj_neighbors'],['베이징 밖의 대학과 진로를 알아본다','开始了解北京以外的大学和出路',{dream:2,bond:-1},'origin_bj_outward'],['가족과 함께 집안의 오래된 이야기를 듣는다','和家人一起听长辈讲家里的旧故事',{bond:2,hp:1},'origin_bj_roots']]},
 gd:{t:['선전 전자상가의 부품 상자','深圳电子市场的零件箱'],x:['선전의 전자상가. 친척은 고장 난 MP3 플레이어를 분해해 보라며 건넸다. 학교에서는 컴퓨터에 밝은 학생으로 통하지만, 부모님은 안정적인 진로를 원한다.','深圳的电子市场里，亲戚递给你一台坏掉的MP3播放器，让你拆开看看。你对电脑很熟悉，但父母希望你走一条稳定的路。'],c:[['부품을 분해해 작동 원리를 익힌다','拆开零件，研究工作原理',{dream:2,hp:-1},'origin_gd_tech'],['친척의 가게에서 판매와 수리를 돕는다','去亲戚店里帮忙销售和维修',{money:1,bond:1},'origin_gd_shop'],['학교 컴퓨터 동아리를 만들어 친구를 모은다','在学校组建电脑社团，邀请同学加入',{dream:1,bond:2},'origin_gd_club']]},
 sc:{t:['청두 골목의 작은 공연','成都巷子里的小演出'],x:['청두의 오래된 찻집 옆 작은 무대. 교사인 부모님은 공부를 걱정하지만, 당신은 친구들과 음악과 그림 이야기를 나누는 시간이 가장 좋다.','成都老茶馆旁的小舞台。身为教师的父母担心你的学业，而你最喜欢和朋友们聊音乐、绘画。'],c:[['학교 문예부에 들어가 공연을 준비한다','加入学校文艺部，准备演出',{bond:2,dream:1},'origin_sc_stage'],['부모님과 진로에 대해 솔직히 대화한다','和父母坦诚谈谈未来方向',{dream:1,bond:1},'origin_sc_talk'],['혼자 사진과 글을 기록하는 습관을 만든다','开始独自记录照片和文字',{dream:2,hp:1},'origin_sc_diary']]},
 sd:{t:['아버지의 서류 가방','父亲的公文包'],x:['산둥의 아침. 아버지는 공직 생활에서 지켜야 할 규칙과 체면을 강조한다. 당신은 안정된 길이 편하다는 걸 알지만, 정해진 답만 따라가고 싶지는 않다.','山东的清晨。父亲强调公职生活中的规矩和体面。你知道稳定的道路很安心，却不想只沿着别人给出的答案走。'],c:[['부모님이 권하는 모범생의 길을 따른다','遵循父母期待，做一个循规蹈矩的学生',{dream:1,hp:1},'origin_sd_rules'],['학생회와 봉사활동에서 책임을 맡는다','在学生会和志愿活动中主动承担责任',{dream:1,bond:2},'origin_sd_service'],['부모님 몰래 관심 있는 분야를 탐색한다','瞒着父母，悄悄探索自己感兴趣的领域',{dream:2,bond:-1},'origin_sd_secret']]}
 };
 const b=data[s.p.o]||data.ne;
 return {y:'2005',k:'event',t:b.t,x:[b.x],h:['2005년, 같은 교실에 앉기 전부터 출발선은 달랐다. 당신의 첫 선택은 앞으로의 삶에 작은 흔적을 남긴다.','2005年，坐进同一间教室之前，人生的起点已经不同。你的第一个选择，将在未来留下印记。'],meet:['family'],c:b.c.map(([ko,zh,fx,flag])=>({t:[ko,zh],fx,set:[flag],rel:{family:1},r:['그날의 선택은 작았지만, 당신이 어떤 사람으로 살아갈지 조금씩 방향을 만들었다.','那天的选择看似微小，却开始慢慢塑造你将成为怎样的人。']}))};
}

function modernOriginFollowups(){
 return [
  {if:s=>[...s.f].some(k=>k.startsWith('origin_zj_')),t:['친척 가게의 장부 경험을 살려 수학·회계에 집중한다','利用亲戚店铺的记账经验，专注数学与会计'],fx:{dream:1,money:1},set:['origin_zj_follow'],r:['숫자 뒤에 숨은 흐름을 읽는 법을 익혔다. 훗날 사업을 바라보는 눈도 달라졌다.','你学会了读懂数字背后的规律，也改变了未来看待生意的眼光。']},
  {if:s=>[...s.f].some(k=>k.startsWith('origin_ne_')),t:['장학반 친구들과 스터디 모임을 만든다','和奖学班同学组成学习小组'],fx:{dream:1,bond:1},set:['origin_ne_follow'],r:['서로의 문제집을 바꿔 풀며 경쟁은 함께 성장하는 일이 될 수도 있음을 알았다.','你们交换习题册一起练习，明白竞争也可以让彼此共同成长。']},
  {if:s=>[...s.f].some(k=>k.startsWith('origin_west_')),t:['기숙사와 장학 제도를 활용해 학업 계획을 세운다','利用宿舍与助学制度制定学习计划'],fx:{dream:1,hp:-1},set:['origin_west_follow'],r:['도움을 받는 일을 부끄러워하지 않기로 했다. 그 시간으로 더 멀리 갈 준비를 했다.','你不再为接受帮助感到羞愧，而是用省下的时间为走得更远做准备。']},
  {if:s=>[...s.f].some(k=>k.startsWith('origin_sh_')),t:['관심 분야의 교내 발표회에 직접 지원한다','主动报名参加感兴趣领域的校内展示'],fx:{dream:1,bond:1},set:['origin_sh_follow'],r:['부모님이 정한 일정이 아니라 스스로 고른 목표를 처음 공개했다.','你第一次公开了自己选择的目标，而不是父母安排的日程。']},
  {if:s=>[...s.f].some(k=>k.startsWith('origin_bj_')),t:['후퉁의 인맥을 통해 다른 지역 학교 정보를 알아본다','通过胡同人脉打听外地学校的信息'],fx:{dream:1,bond:1},set:['origin_bj_follow'],r:['익숙한 동네의 인연이 오히려 더 넓은 세상으로 가는 다리가 되었다.','熟悉街坊的人情，反而成了通往更广阔世界的桥梁。']},
  {if:s=>[...s.f].some(k=>k.startsWith('origin_gd_')),t:['컴퓨터 동아리에서 작은 프로그램을 만들어 발표한다','在电脑社团制作一个小程序并展示'],fx:{dream:2,hp:-1},set:['origin_gd_follow','tech'],r:['처음 만든 프로그램은 단순했지만, 친구들이 직접 써 보는 순간 자신감이 생겼다.','第一个程序虽然简单，但看到同学亲自使用时，你获得了信心。']},
  {if:s=>[...s.f].some(k=>k.startsWith('origin_sc_')),t:['학교 문예지에 글과 사진을 싣는다','把文字和照片投稿到校刊'],fx:{dream:1,bond:1},set:['origin_sc_follow'],r:['짧은 글이 교지에 실렸다. 누군가 당신의 시선을 읽고 있다는 사실이 기뻤다.','短文刊登在校刊上。想到有人正在读你的视角，你感到很开心。']},
  {if:s=>[...s.f].some(k=>k.startsWith('origin_sd_')),t:['학생회에서 학교 규칙 개선안을 제안한다','在学生会提出改善校规的建议'],fx:{dream:1,bond:1},set:['origin_sd_follow'],r:['규칙을 따르는 것과 더 나은 규칙을 만드는 것은 다르다는 걸 배웠다.','你明白了遵守规则与制定更好的规则并不是一回事。']}
 ];
}

function modernOriginIntro(s){
 const m={zj:['이우 상인 가정에서 자란 당신은 숫자와 사람 사이에서 자신만의 길을 찾으려 한다.','你在义乌商人家庭长大，正试着在数字与人情之间找到自己的路。'],ne:['구조조정의 여파가 남은 하얼빈 가정에서 가족의 책임과 자신의 꿈을 함께 짊어졌다.','在仍受国企改革影响的哈尔滨家庭里，你同时背负着家庭责任与自己的梦想。'],west:['산골 마을에서 조부모와 자란 당신에게 공부는 더 넓은 세상으로 향하는 길이었다.','在山村由祖辈抚养长大的你，把读书看作通往更广阔世界的道路。'],sh:['상하이 중산층 가정의 기대 속에서 자랐지만, 이제 자신의 선택을 해 보고 싶다.','你在上海中产家庭的期待中长大，如今也想试着作出自己的选择。'],bj:['베이징 후퉁에서 나고 자란 당신은 익숙한 동네와 바깥세상 사이에서 고민한다.','你在北京胡同长大，正在熟悉的街坊与外面的世界之间思考。'],gd:['선전의 빠른 변화 속에서 자란 당신은 기술과 실용적인 도전에 관심이 많다.','你在深圳快速变化的环境中长大，对技术与务实的挑战充满兴趣。'],sc:['청두의 예술과 교사 문화 속에서 자란 당신은 사람의 감정과 표현에 민감하다.','你在成都的艺术与教师文化中长大，对人的情感与表达格外敏锐。'],sd:['규율과 안정성을 중시하는 산둥 가정에서, 당신은 자신만의 답을 찾으려 한다.','在重视纪律与稳定的山东家庭里，你仍想寻找属于自己的答案。']};return m[s.p.o]||m.ne;
}

/* 현대극 장면 목록: 출신별 첫 장면과 출신 후속 선택지를 붙인다. 새 게임과 이어하기가 같은 목록을 써야 S.i 가 어긋나지 않는다 */
function modernLifeData(s){const D=G.modern,scenes=[modernOriginOpening(s),...D.scenes.map(sc=>({...sc,c:Array.isArray(sc.c)?[...sc.c]:sc.c}))];
  if(scenes[2])scenes[2].c.push(...modernOriginFollowups());return{...D,scenes}}
/* 예전 저장은 이어할 때마다 목록이 한 칸 밀렸다. 마지막으로 고른 본편 장면을 기준으로 위치를 다시 맞춘다 */
function fixSceneIndex(s){if(s.scv)return;const sc=s.D.scenes,last=(s.log||[]).reduce((m,l)=>Math.max(m,sc.findIndex(c=>c.t[0]===(l.t||[])[0]&&String(c.y)===String(l.y))),-1);
  if(last>=0&&Math.abs(last-s.i)<=2)s.i=last;s.scv=1}
function start(g,gd,oi,typed){
  const D=G[g],O=D.origins[oi];
  INTRO_SEEN.clear(); // 새 인생에서는 장면 소개 팝업을 다시 보여 준다
  /* 시대별 색 테마(ui-redesign.css)는 body 클래스로 고른다. 새 게임·다시 하기에도 이어하기와 같게 붙인다 */
  document.body.classList.remove('modern','palace','tang');document.body.classList.add(D.theme||(g==='hist'?'palace':'modern'));
  S={g,D,i:-1,v:{},f:new Set(),log:[],p:{g:gd,o:O.id},typed};
  const pn=typed&&poolName(g,typed);const nm=pn?[pn[0],pn[1]]:typed?[esc(typed),esc(typed)]:D.defName[gd];S.nm=nm;
  D.stats.forEach(([k,,,n])=>S.v[k]=n);
  
  const cash = cashInfo(S);
  S.cash = cash.amount;
  S.cashUnit = cash.unit;

  // 역사극에만 별도의 경제 데이터 구조를 만든다.
  S.economy = createHistoricalEconomy(S);
  applyHistoricalOriginLegacy(S, O.id);

  S.loc=D.locs?D.locs[O.id]:g==='modern'?O.n:O.id==='tu'?['평성 밖 작은 진','平城外小镇']:['평성','平城'];
  for(const k in O.fx) {
    const d = O.fx[k];
    if (applyHistoricalEconomyEffect(k, d, S, [])) continue;
    if (k in S.v) S.v[k] = clamp(S.v[k] + d);
  }
  // 현대극 시작 자금과 출신 배경 효과를 반영한 뒤 경제력 등급을 맞춘다.
  syncMoney(S);
  const t=D.tok(S);
  S.tok={ko:{...t.ko,name:nm[0],home:O.n[0],od:O.d[0]},zh:{...t.zh,name:nm[1],home:O.n[1],od:O.d[1]}};
  S.seen={};S.privCow={};S.fired=new Set();S.partner=null;S.jeal=0;S.jealStage=0;S.cheat=0;S.cheatAt=0;S.betrayed=null;S.cheatWith=null;S.peak={};S.links=[];S.rel={};D.people.forEach(p=>S.rel[p.id]={v:p.v||0,pt:(p.v||0)*10,met:!!p.met,gone:false});S.cul=0;S.notes=[];S.ap={};S.gain={};S.lastTag={};S.touch={};S.anc=0;S.dN=0;S.plan=null;
  S.relOpen=matchMedia('(min-width:900px)').matches;S.lastRel={};
  if(g==='modern'){S.D=modernLifeData(S);S.scv=1}
  app.classList.remove('wide');
  showIntro();saveGame();
}
function showIntro(){HOLD=null;const D=S.D;
  const story=[...D.intro,...(S.g==='modern'?[modernOriginIntro(S)]:[])];
  app.classList.remove('wide');app.classList.add('mid');
  app.innerHTML=`<div class="intro"><div class="intro-t">${statsHTML()}<h2>${L(D.title)}</h2><div class="story">${story.map(P).join('')}</div><button class="btn" id="go" type="button">开始故事 · 이야기 시작</button></div><div class="intro-me">${meHTML()}</div></div>`;
  document.getElementById('go').onclick=next;scrollTo(0,0);
}
function stLv(v){return v<=2?['매우 낮음','很低']:v<=4?['낮음','偏低']:v<=6?['보통','一般']:v<=8?['높음','较高']:['매우 높음','很高']}

function cashHTML() {
  if (S.g === 'hist' || !Number.isFinite(S.cash)) return ''; // 시대극은 현물·동전 경제를 따로 표시
  const amount=Math.floor(Number(S.cash)||0);
  const yuan=S.g==='modern'&&['위안','元'].includes(S.cashUnit||'위안');
  const krw=yuan?Math.round(amount*201.2):null;
  return `<div class="cashbar" style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 12px;margin-bottom:12px;border:1px solid var(--line);border-radius:10px;overflow:visible;flex:none;height:auto;min-height:max-content;box-sizing:border-box;max-width:100%">
    <span style="white-space:nowrap;flex:none">现金 <span class="ko i">현금</span></span>
    <span style="display:flex;flex-direction:column;align-items:flex-end;gap:2px;min-width:0;max-width:100%;text-align:right">
      <b style="font-variant-numeric:tabular-nums;white-space:nowrap">${amount.toLocaleString('ko-KR').replace('-','−')} ${S.cashUnit || ''}</b>
      ${yuan?`<small style="color:var(--muted);font-size:12px;line-height:1.35;max-width:100%;overflow-wrap:anywhere">약 ₩${krw.toLocaleString('ko-KR')}<br><span class="ko i">한국 원화 환산 · 1위안≈201원 참고</span></small>`:''}
    </span>
  </div>`;
}


// 역사극 전용 경제 현황 표시
function historicalEconomyHTML() {
  const e = S.economy;
  if (!e) return '';

  const fmt = n => (Number(n) || 0).toLocaleString('ko-KR');
  const goods = [
    ['绢帛', '비단', e.goods.silk],
    ['粮食', '곡물', e.goods.grain],
    ['牲畜', '가축', e.goods.livestock],
    ['贵重物品', '귀중품', e.goods.valuables],
    ['药材', '약재', e.goods.medicinal],
    ['乐器', '악기', e.goods.instruments]
  ];
  const assets = [
    ['田地', '토지', e.assets.land],
    ['宅院', '거처', e.assets.residence],
    ['商铺', '점포', e.assets.shop],
    ['作坊', '공방', e.assets.workshop],
    ['商队', '대상', e.assets.caravan]
  ];

  const currency = e.era === 'tang'
    ? `<div class="culbar">铜钱 <b>${fmt(e.currency.amount)} ${e.currency.unit || '문'}</b><span class="ko i">보유 동전</span></div>`
    : '';

  const goodsHTML = goods.map(([zh, ko, n]) =>
    `<span>${zh} <b>${fmt(n)}</b><span class="ko i">${ko}</span></span>`
  ).join(' · ');

  const assetsHTML = assets.map(([zh, ko, n]) =>
    `<span>${zh} <b>${fmt(n)}</b><span class="ko i">${ko}</span></span>`
  ).join(' · ');

  const debt = Number(e.debt.principal) > 0
    ? `<div class="culbar">债务 <b>${fmt(e.debt.principal)} ${e.debt.unit || ''}</b><span class="ko i">부채</span></div>`
    : '';

const reputation = Number(e.status.reputation) || 0;
const heritage = Array.isArray(e.legacy.heritage) ? e.legacy.heritage : [];
const legacyAssets = Array.isArray(e.legacy.assets) ? e.legacy.assets : [];

const heritageHTML = heritage.length
  ? `<div class="culbar">家族传承 <b>${heritage.map(x => x.name).join(' · ')}</b><span class="ko i">가문에서 이어진 지식과 인맥</span></div>`
  : '';

  const legacyNames = {
  silk: ['绢帛', '비단'],
  grain: ['粮食', '곡물'],
  livestock: ['牲畜', '가축'],
  valuables: ['贵重物品', '귀중품'],
  medicinal: ['药材', '약재'],
  instruments: ['乐器', '악기'],
  land: ['田地', '토지'],
  residence: ['宅院', '거처'],
  shop: ['商铺', '점포'],
  workshop: ['作坊', '공방'],
  caravan: ['商队资产', '대상 자산']
};

const legacyAssetsHTML = legacyAssets.length
  ? `<div class="culbar">
      家族资产 <b>${legacyAssets.map(x => {
        const names = legacyNames[x.name] || [x.name, x.name];
        return `${names[0]} ${fmt(x.amount)}<span class="ko i">${names[1]}</span>`;
      }).join(' · ')}</b>
      <span class="ko i">선대에서 물려받은 물적 유산</span>
    </div>`
  : '';

const legacyDebts = Array.isArray(e.legacy.debts)
  ? e.legacy.debts : [];

const legacyDebtsHTML = legacyDebts.length
  ? `<div class="culbar">
      家族旧债 <b>${legacyDebts.map(x => {
        const creditor = x.creditor
          ? ` · ${esc(String(x.creditor))}`
          : '';
        const dueYear = x.dueYear != null
          ? ` · ${x.dueYear}年`
          : '';

        return `${fmt(x.principal)} ${esc(String(x.unit || ''))}${creditor}${dueYear}`;
      }).join(' · ')}</b>
      <span class="ko i">선대에서 물려받은 과거 채무 기록 · 실제 당나라 부채와 별도</span>
    </div>`
  : '';
const legacyCount =
  legacyAssets.length + heritage.length + legacyDebts.length;

return `<details class="econ"${S.econOpen ? ' open' : ''} ontoggle="if(S)S.econOpen=this.open"><summary>历史经济 <b>${e.era === 'tang' ? '唐 · 당나라' : '北魏 · 북위'}</b><span class="ko i">경제 현황 보기</span></summary>
    ${currency}
    <div class="culbar">物资 <b>${goodsHTML}</b><span class="ko i">보유 재화</span></div>
    <div class="culbar">产业与资产 <b>${assetsHTML}</b><span class="ko i">토지 및 사업 자산</span></div>
    ${debt}
    ${legacyAssetsHTML}
    ${heritageHTML}
    ${legacyDebtsHTML}
    <div class="culbar">声望 <b>${reputation}</b><span class="ko i">평판 · 가문 유산 ${legacyCount}종</span></div></details>`;
}

/* ── 경제 결과 요약(엔딩·인생 기록 공용) ── */
/* 플레이 중 실제로 고른 생활·경제 선택을 모은다(같은 선택은 횟수로) */
function econChoices(s){
  const m=new Map();
  (s.log||[]).forEach(l=>{if(!/^(ml_|BJ_ml_|PC_econ_|CA_econ_)/.test(l.sceneId||''))return;
    const k=l.sceneId+'#'+l.choiceIdx,x=m.get(k)||{y:l.y,t:l.t,c:l.c,n:0};x.n++;m.set(k,x)});
  return [...m.values()];
}
function econChoicesHTML(s){
  const a=econChoices(s);if(!a.length)return'';
  return `<details style="margin-top:10px"><summary>主要经济选择 <span class="ko i">주요 경제 선택 ${a.length}가지</span></summary><ul style="padding-left:20px">${a.map(x=>`<li><b>${x.y}</b> ${L(x.c)}${x.n>1?` ×${x.n}`:''}</li>`).join('')}</ul></details>`;
}
function econGuan(n){n=Number(n)||0;return n>=1000?`${Math.floor(n/1000).toLocaleString('ko-KR')}贯${n%1000?` ${n%1000}文`:''}`:`${n}文`}
function histEconomySummary(s){
  const e=s.economy;if(!e)return null;
  const L2=e.legacy||{},num=n=>(Number(n)||0).toLocaleString('ko-KR');
  const unit=k=>({silk:'匹',grain:'斛'})[k]||'',owe=(n,u)=>u==='文'?econGuan(n):`${num(n)} ${u||''}`.trim();
  const owned=ECON_BAR.flatMap(([,,key,list])=>list.map(([k,,ko])=>[ko,Number(e[key][k])||0,e.era==='tang'?'':unit(k)])).filter(([,n])=>n>0);
  const old=(L2.assets||[]).map(x=>{const hit=ECON_BAR.flatMap(g=>g[3]).find(i=>i[0]===x.name);return `${hit?hit[2]:x.name} ${num(x.amount)}${unit(x.name)}`});
  const debt=Number(e.debt.principal)||0,rep=Number(e.status.reputation)||0;
  const rows=[];
  if(e.era==='tang')rows.push(['보유 동전',econGuan(e.currency.amount)]);
  rows.push(['보유 물자·자산',owned.length?owned.map(([k,n,u])=>`${k} ${num(n)}${u}`).join(' · '):'없음']);
  rows.push(['남은 부채',debt?owe(debt,e.debt.unit):'없음']);
  rows.push(['평판',num(rep)]);
  if(old.length)rows.push(['선대의 재산(기록)',old.join(' · ')]);
  if((L2.debts||[]).length)rows.push(['선대의 빚(기록)',L2.debts.map(d=>`${num(d.principal)} ${d.unit||''}`.trim()).join(' · ')]);
  const notes=[];
  if(e.assets.shop>0||e.assets.workshop>0)notes.push('점포나 공방에 투자해 산업 기반을 남겼다.');
  if(e.assets.land>0)notes.push('가문의 토지를 지켜 냈다.');
  if(debt>0)notes.push('갚지 못한 빚을 안은 채 이야기를 마쳤다.');
  if(rep>0)notes.push('거래와 일처리로 평판을 쌓았다.');else if(rep<0)notes.push('경제적 결정 때문에 평판에 흠이 남았다.');
  return{tags:[e.era==='tang'?'당 장안':'북위 평성',debt>0?'빚이 남은 살림':owned.length||e.currency.amount>0?'살림을 일군 상태':'빠듯한 살림'],rows,notes};
}
function histEconomyEndingHTML(s){
  if(!s||s.g!=='hist')return'';
  const d=histEconomySummary(s);if(!d)return'';
  return `<section class="hist" style="margin:16px 0;padding:14px;border-radius:12px"><b>家计结果 · 살림의 결과</b>
    <div style="display:flex;flex-wrap:wrap;gap:7px;margin:10px 0;font-size:13px">${d.tags.map(t=>`<span class="tag">${t}</span>`).join('')}</div>
    <div style="font-size:13px">${d.rows.map(([k,v])=>`<div>${k} <b>${esc(v)}</b></div>`).join('')}</div>
    ${d.notes.length?`<ul style="margin:10px 0 0;padding-left:20px">${d.notes.map(n=>`<li>${n}</li>`).join('')}</ul>`:''}
    ${econChoicesHTML(s)}</section>`;
}

/* 시대극 보유 자산: 연표와 떨어뜨려 왼쪽 캐릭터 패널 안에 보여 준다(휴대폰은 능력치 접기 안). 직전 화면에서 바뀐 값은 +n/-n 으로 표시 */
const ECON_BAR=[
  ['物资','물자','goods',[['silk','绢帛','비단'],['grain','粮食','곡물'],['livestock','牲畜','가축'],['valuables','贵重物品','귀중품'],['medicinal','药材','약재'],['instruments','乐器','악기']]],
  ['产业','산업','assets',[['land','田地','토지'],['residence','宅院','거처'],['shop','商铺','점포'],['workshop','作坊','공방'],['caravan','商队','대상']]]
];
function econBarHTML(){
  const e=S.economy;if(!e)return'';
  const prev=S.econPrev&&S.econPrev.era===e.era?S.econPrev.v:null,now={};
  /* 시대의 단위: 당 동전은 贯·文(1贯=1000文), 북위(동전 없음)의 비단·곡식은 匹·斛 */
  const amount=(k,n)=>k==='coin'?econGuan(n):n.toLocaleString('ko-KR')+(e.era!=='tang'&&{'goods.silk':'匹','goods.grain':'斛'}[k]||'');
  const item=(k,zh,ko,n)=>{n=Number(n)||0;now[k]=n;const d=prev&&k in prev?n-prev[k]:0;
    /* 가진 것만 보여 준다(동전·빚·평판과 방금 바뀐 값은 0이어도 표시) */
    if(!n&&!d&&k.includes('.'))return'';
    return `<span class="eb-i${n?'':' zero'}${k==='coin'?' wide':''}"><span class="eb-n"><span class="ko i">${ko}</span><span class="zh">${zh}</span></span><b>${amount(k,n)}</b>${d?`<em class="${d>0?'up':'down'}">${d>0?'+':''}${d.toLocaleString('ko-KR')}</em>`:''}</span>`};
  const [goods,assets]=ECON_BAR.map(([, ,key,list])=>list.map(([k,z,n])=>item(key+'.'+k,z,n,e[key][k])).join(''));
  const coin=e.era==='tang'?item('coin','铜钱','동전',e.currency.amount):'';
  const debt=Number(e.debt.principal)>0?item('debt','债务','부채',e.debt.principal):'';
  const rep=item('rep','声望','평판',e.status.reputation);
  S.econPrev={era:e.era,v:now};
  /* 출신 가문(2부에서는 후손의 가문)과 선대에서 이어진 것 */
  const L2=e.legacy||{},list=k=>Array.isArray(L2[k])?L2[k]:[];
  const org=oName(S.part2?S.p.o2:S.p.o),her=list('heritage').map(x=>esc(String(x.name))).join(' · ');
  const head=(z,n)=>`<strong><span class="ko i">${n}</span><span class="zh">${z}</span></strong>`;
  const names=Object.fromEntries(ECON_BAR.flatMap(([, ,,l])=>l.map(([k,z,n])=>[k,[z,n]])));
  const old=list('assets').map(x=>`${(names[x.name]||[x.name,x.name])[1]} ${(Number(x.amount)||0).toLocaleString('ko-KR')}`).join(' · ');
  const oldDebt=list('debts').map(d=>esc(`${(Number(d.principal)||0).toLocaleString('ko-KR')} ${d.unit||''}`.trim())).join(' · ');
  const none='<span class="eb-none">아직 없음</span>';
  return `<div class="econbar ec2" aria-label="보유 자산">${org?`<div class="eb-org">${head('家世','출신 가문')}<b><span class="ko i">${org[0]}</span><span class="zh">${org[1]}</span></b>${her?`<span class="ko i">가문 전승: ${her}</span>`:''}</div>`:''}<span class="eb-g eb-goods">${head('物资','물자')}${coin+goods||none}</span><span class="eb-g eb-list">${head('产业','산업·토지')}${assets||none}</span><span class="eb-g eb-list">${debt}${rep}</span>${old?`<div class="eb-old"><span class="ko i">선대 자산: ${old}</span></div>`:''}${oldDebt?`<div class="eb-old"><span class="ko i">선대의 빚(기록): ${oldDebt}</span></div>`:''}</div>`;
}
function statsHTML(noEcon){
  return `${cashHTML()}${noEcon?'':historicalEconomyHTML()}${S.D.slow?`<div class="culbar">文化理解 <b>${S.cul||0}</b>/10<span class="ko i">중국 문화 이해 · 문화 노트 ${(S.notes||[]).filter(n=>n.ok).length}개</span></div>`:''}<div class="stats">${S.D.stats.map(([k,n,z])=>{const v=S.v[k],c=STC[k]||'var(--main)',l=stLv(v);const mnote=k==='money'&&S.g==='modern'&&((Number(S.modernLife?.loan?.bal)||0)+(Number(S.modernLife?.debt)||0))>0?`<span class="ko i" style="display:block;font-size:12px;font-weight:400">대출·적자 반영</span>`:'';return `<div class="stat" style="--sc:${c}"><b>${z}<span class="ko i">${n}</span>${mnote}</b><span class="n">${v}<em class="slv">${l[1]}<span class="ko i">${l[0]}</span></em>${(S.maxRun||{})[k]>=1?(()=>{const r=S.maxRun[k],th=PEAK_N*(((S.peakTier||{})[k]||0)+1);return `<em class="pk">巅峰 ${Math.min(r,th)}/${th}<span class="ko i">정점 유지</span></em>`})():''}</span><div class="bar"><i style="width:${v*10}%"></i></div></div>`}).join('')}</div>`;
}
const isFem=(s,id)=>{const p=s.D.people.find(x=>x.id===id);if(!p)return false;return(p.g==='opp'?(s.p.g==='f'?'m':'f'):p.g==='same'?s.p.g:p.g)==='f'};
const FV=(s,id,f,m)=>isFem(s,id)?f:m;
const sexOf=p=>{const g=p.g==='opp'?(S.p.g==='f'?'m':'f'):p.g==='same'?S.p.g:p.g;
  return g==='m'?['m','男','남']:g==='f'?['f','女','여']:g==='eu'?['m','男 · 宦官','남 · 환관']:['','父 · 母','부 · 모']};
/* 썸(暧昧) 판정. 이 단계 전용 이벤트의 조건으로도 쓴다 */
const SOME_V=3;
const isSome=(s,id)=>!curP(s)&&!(s.friendOnly||[]).includes(id)&&!!s.rel[id]&&s.rel[id].v>=SOME_V&&cands(s).includes(id);
const relLabel=(p,r)=>{
  if(r.gone)return S.g==='modern'?['gone','断了联系','연락이 끊김']:['gone','已故','세상을 떠남'];
  if((p.love&&S.f.has(p.love))||S.partner===p.id){
    if(S.spouse===p.id)return isFem(S,p.id)?['love','妻子','아내']:['love','丈夫','남편'];
    if(S.fiance===p.id)return isFem(S,p.id)?['love fiance','💍 未婚妻','예비 신부']:['love fiance','💍 未婚夫','예비 신랑'];
    if(S.partner===p.id&&S.modernLife&&S.modernLife.cohabitation==='together')return['love','同居恋人','동거 중인 연인'];
    return['love','恋人','연인']}
  if(S.ex&&S.ex[p.id]){
    if(S.exSp&&S.exSp[p.id])return isFem(S,p.id)?['ex','前妻','전처']:['ex','前夫','전남편'];
    return['ex','前任','전 연인']}
  const v=r.v;
  /* 나쁜 관계 4단계: 점수제는 pt, 그 외는 단계값×10 */
  if(v<0){const q=r.pt!=null&&lvOf(r.pt)===v?r.pt:v*10;
    return q>=-8?['neg','生疏','서먹']:q>=-16?['neg','提防','경계']:q>=-24?['neg','交恶','불화']:['neg','仇敌','원수']}
  if(v===0)return['','一般','보통'];
  /* 연애 상대가 아닌 사람(동성·이성 친구, 동료, 동지)은 우정의 단계로 표시 */
  if(!['family','emperor','xuanzong'].includes(p.id)&&!cands(S).includes(p.id)){
    if(v>=2&&S.f.has('top_'+p.id))return['pos','生死之交','생사를 함께할 벗'];
    if(v===1)return['pos','朋友','친구'];if(v===2)return['pos','好友','친한 친구'];return['pos','挚友','둘도 없는 친구']}
  if(v===1)return['pos','好感','호감'];
  /* 연인 이전 단계: 연인이 없을 때 호감이 가득 찬 이성은 썸 */
  if(isSome(S,p.id))return['pos','暧昧','썸'];
  if(v===2)return['pos','亲近','가까운 사이'];return['pos','知己','깊은 인연'];
};
const isAff=id=>!!S.cheatWith&&(S.cheatWith===id||(S.affSet||[]).includes(id))&&S.cheat>0&&!!curP(S)&&curP(S)!==id&&!(S.ex&&S.ex[id])&&!(S.rel[id]&&S.rel[id].gone);
const affNote=id=>isAff(id)?`<div class="exn">🤫 外遇对象<span class="ko i">${NM(S,curP(S))[0]} 몰래 만나는 사람 · 들키면 의심이 크게 올라가요</span></div>`:'';
const exNote=id=>{const k=S.ex&&S.ex[id],g=S.green&&S.green[id],P=curP(S);if(!k&&!g)return'';
  if(k==='mine')return `<div class="exn">🟩🎩 我给TA戴了绿帽<span class="ko i">내가 바람을 피워 헤어진 전 연인 · 중국에서는 바람피운 상대에게 '녹색 모자를 씌웠다(给人戴绿帽)'고 한다</span></div>`;
  if(g)return `<div class="exn">🟩🎩 TA给我戴了绿帽<span class="ko i">${id===P?'그 사람의 바람을 알고도 곁에 남았다':'그 사람의 바람으로 끝난 사이'} · 바람맞은 쪽을 '녹색 모자를 썼다(戴绿帽子)'고 한다</span></div>`;
  return `<div class="exn ex">💔 前任<span class="ko i">헤어진 사이 · 중국에서는 전 연인을 '前任'이라 부른다</span></div>`};
const avHTML=(p,size)=>{const im=imgOk(val(p.img,S)),n=val(p.n,S),r=S.rel[p.id],tone=r.v<=-2?'neg2':r.v<0?'neg':r.v>=2?'pos2':r.v>0?'pos':'mid';
  const d=S.lastRel[p.id];
  return `<span class="avw ${tone}${r.gone?' gone':''}" style="--s:${size}px">${im?`<img class="av" src="${IMGDIR}/${im}.jpg" alt="${n[1]}" loading="lazy">`:`<span class="av ph" aria-hidden="true">${n[1].slice(-2,-1)||n[1][0]}</span>`}<span class="lv">${r.v>0?'+':''}${r.v}</span>${d?`<span class="dl ${d>0?'up':'down'}">${d>0?'▲':'▼'}${Math.abs(d)}</span>`:''}</span>`};
const loveOf=id=>((S.links||[]).filter(l=>l[3]==='love'&&(l[0]===id||l[1]===id)).map(l=>l[0]===id?l[1]:l[0]));
function relList(){
  const F=S.focus||new Set();
  return RELUI.render(S,(p,badges)=>{const r=S.rel[p.id],[c,z,k]=relLabel(p,r),w=S.D.slow?Math.min(50,Math.abs(r.pt??r.v*10)/30*50):Math.abs(r.v)/3*50,[sc,sz,sk]=sexOf(p),n=val(p.n,S);
    return `<li tabindex="0" class="rel-item${r.gone?' gone':''}${S.lastRel[p.id]?' hot sel':''}${F.has(p.id)?' focus':''}">${avHTML(p,72)}<div class="rb"><div class="top"><span class="nm"><span class="nm-ko">${n[0]}</span><span class="nm-zh">${n[1]}</span><span class="sex ${sc}" title="${sk}">${sz}</span>${S.ldr===p.id&&curP(S)===p.id?`<span class="ldr-ic" title="장거리 연애 · 長距離戀愛">✈️</span>`:''}
</span><span class="tagcol">${S.ldr===p.id&&curP(S)===p.id&&S.ldrCity&&S.ldrCity.for===p.id?`<span class="ldr-city" style="display:block;font-size:12px;font-weight:700;color:var(--mute);text-align:center;margin-bottom:3px;white-space:nowrap">✈ <span class="nm-ko">${S.ldrCity.n[0]}</span> <span class="nm-zh">${S.ldrCity.n[1]}</span></span>`:''}<span class="tag ${c}">${z}<span class="ko i">${k}</span></span>${isAff(p.id)?'<span class="aff-sm">外遇<span class="ko i">바람 상대</span></span>':''}</span></div>
    <div class="rel-detail">${badges}${loveOf(p.id).map(q=>{const Q=NM(S,q);return `<div class="charm lk-love">💞 ${Q[1]}와(과) 연인 사이<span class="ko i">${Q[0]+josa(Q[0],'와')} 연인 사이 (내가 이어 준 사람)</span></div>`}).join('')}${susLine(p.id)}${affNote(p.id)}${exNote(p.id)}<div class="role">${L(val(p.role,S))}</div>${(ROM[GK(S)]||[]).includes(p.id)&&!ageOK(p.id)?`<div class="charm" style="color:var(--mute)">🤝 年龄差大，是忘年之交<span class="ko i">나이 차가 커서 우정으로 이어지는 사이</span></div>`:''}${cands(S).includes(p.id)&&charmOf(S,p.id)?`<div class="charm">💗 ${charmOf(S,p.id)[1]}<span class="ko i">${charmOf(S,p.id)[0]}</span></div>`:''}<div class="meter"><i class="${r.v<0?'n':'p'}" style="width:${w}%"></i></div></div></div></li>`});
}
function linksHTML(){
  if(!S.links.length)return '';
  return `<div class="links"><b>人物之间<span class="ko i">인물끼리의 관계</span></b>${S.links.map(([a,b,t,kd])=>{const A=NM(S,a),B=NM(S,b);return `<div class="lk">${kd==='love'?'💞 ':''}${A[1]} ↔ ${B[1]} · ${t[1]}<span class="ko">${A[0]} ↔ ${B[0]} · ${t[0]}</span></div>`}).join('')}</div>`;
}
const inPalace=()=>GK(S)==='palace'&&S.log.some(l=>l.t&&l.t[0]==='평성궁으로');
function meSrc(){const y=+((S.D.scenes[S.i]||{}).y||0),g=GK(S),gd=S.p.g,c=[];
  if(g==='palace'){const F=S.f,o=F.has('coldpalace')?'cold':F.has('raised')||S.v.power>=8?(S.v.power>=8?'chief':'raised'):F.has('kitchen')?'kitchen':F.has('scribe')||F.has('archive')?'scribe':inPalace()?'basic':'';if(o){if(o==='chief')c.push(`me_palace_${gd}_chief`,`me_palace_${gd}_raised`);else c.push(`me_palace_${gd}_${o}`);
    /* 남성 신분 상승: 전용 관복 그림. 없으면 비단옷 그림으로 대신한다 */
    if(gd==='m'&&(o==='raised'||o==='chief'))c.push('me_palace_m_raised',S.p.o==='palace'?'me_palace_med_m':'me_palace_palace_m')}}
  if(g==='palace'&&!inPalace()){c.push(`me_palace_${S.p.o}_${gd}`);const al={med:'han',temple:'han',palace:'art'}[S.p.o];if(al)c.push(`me_palace_${al}_${gd}`)}
  const o=S.p.o,yg=S.D.meY&&(S.i<0||y&&(g==='modern'?!S.log.some(l=>l.t&&l.t[0]==='졸업, 그리고 첫 직장'):y<S.D.meY));
  const inCity=g==='modern'&&!yg&&!['home','kaogong','teacher'].some(f=>S.f.has(f));
  const ownHs=g==='modern'&&yg&&STAGE(S)==='hs'&&ME_OK.has(`me_modern_${o}_${gd}_hs`);
  /* 고교 졸업 후 청년기: 지방대(_uni_local)·대도시 대학(_uni_city)·장사(_trade)·그 밖의 비진학(_work) */
  /* 대학생 사진은 두 장을 반씩 쓴다: 1~2학년(2007~2008)은 지방대·대도시 대학 사진, 3학년부터 졸업 장면까지는 _uni 사진 */
  if(g==='modern'&&yg&&STAGE(S)!=='hs'){const u=S.f.has('nouni')?(S.f.has('trade')?'trade':'work'):S.f.has('local')?'uni_local':S.f.has('beijing')?'uni_city':'',late=`me_modern_${gd}_uni`,k=u&&(u.startsWith('uni_')&&y>=2009&&ME_OK.has(late)?late:`me_modern_${gd}_${u}`);if(k&&ME_OK.has(k))return `${IMGDIR}/${k}.jpg`}
  /* 직장인이 출신지가 아닌 다른 도시(상하이·선전·항저우·청두 등)에서 일하면, 그 도시의 그림이 있을 때 출신 그림 대신 쓴다 */
  if(g==='modern'&&!yg&&STAGE(S)==='ad'&&S.modernLife&&typeof residentCity==='function'){const cid=residentCity(S).id,ck={sh:'sh',sz:'gd',gz:'gd',hz:'zj',cd:'sc'}[cid],k=ck&&`me_modern_${ck}_${gd}`;if(k&&k!==`me_modern_${o}_${gd}`&&ME_OK.has(k))return `${IMGDIR}/${k}.jpg`}
  const rk=regionMe(g,o,gd);if(STYLE==='2d'){if(rk&&yg&&STAGE(S)==='hs')return `${IMGDIR}/${rk}.jpg`}else if(rk&&!ownHs&&!(o==='west'&&inCity))return `${IMGDIR}/${rk}.jpg`;
  if(g==='modern'&&yg){const st=STAGE(S),a=st==='hs'?'_hs':'_uni';c.push(`me_${g}_${o}_${gd}${a}`);if(a==='_uni'&&o==='sc')c.push(`me_campus_${gd}`);c.push(`me_${g}_${gd}${a}`)}
  if(yg)c.push(`me_${g}_${o}_${gd}_y`,`me_${g}_${gd}_y`,`me_${g}_${o}_${gd}`,`me_${g}_${gd}`);
  else if(g==='modern'&&!['home','kaogong','teacher'].some(f=>S.f.has(f))){
    c.push(`me_${g}_${o}_${gd}_city`);if(o!=='west')c.push(`me_${g}_${o}_${gd}`);c.push(`me_${g}_${gd}_city`,`me_${g}_${gd}`,`me_${g}_${o}_${gd}`,`me_${g}_${gd}_y`)}
  else c.push(`me_${g}_${o}_${gd}`,`me_${g}_${gd}`,`me_${g}_${o}_${gd}_y`,`me_${g}_${gd}_y`);
  const k=c.find(k=>ME_OK.has(k));return k?`${IMGDIR}/${k}.jpg`:''}
function meHTML(){
  const src=meSrc();
  return `<figure class="me">${src?`<img src="${src}" alt="${S.nm[1]}">`:`<div class="meph" aria-hidden="true"><span>${S.nm[1].slice(-1)}</span></div>`}<figcaption>${S.nm[1]}<span class="ko i">${S.nm[0]}</span></figcaption></figure>`;
}
/* 시대극은 한 판에 북위와 당을 모두 지나므로, 당의 상태 사건은 제목을 따로 쓴다 */
const TANG_STAT_T={'잊힌 사람':['아무도 찾지 않는 이름','无人问津的名字'],'깜깜한 눈':['나만 모르는 소문','唯独你不知道的传闻'],'기댈 곳 없는 몸':['하소연할 곳 없는 날','无处申诉的日子'],'벼랑 끝':['넘기기 어려운 겨울','难熬的冬天'],
 '황제의 하사품':['비단과 옥여의','绸缎与玉如意'],'총애가 부른 질투':['문지방 밑의 인형','门槛下的人偶'],'한 수 앞':['하나로 이어진 소문','连成一线的传闻'],'너무 많이 아는 자':['뒤져진 서찰함','被翻动的信匣'],'따르는 사람들':['어려우면 그분께 가라','有难处就去找那位'],'높은 나무는 바람을 맞는다':['환관들의 경계','宦官的戒心'],'역병이 지나간 자리':['역병이 도는 궁','疫病蔓延的宫中'],'위험한 임무':['한겨울의 호송길','隆冬的押送']};
const statTitle=(ns,t)=>ns==='CA_'&&TANG_STAT_T[t[0]]||t;
const STEV=(st,w,y0,y1,ns='')=>{const hi=(st==='hp'||st==='life'||st==='mood')?9:8;return[
 {id:`${ns}lo_${st}_${w}`,y0,y1,k:'stat',cond:s=>st in s.v&&s.v[st]<=2&&!(w===2&&s.fired.has(`${ns}lo_${st}_1`)),make:s=>{const sg=s.g==='modern'?mStage(s):null,e=(sg&&ST_LO_STG[sg]&&ST_LO_STG[sg][st])||(ST_LO_V[s.g]||{})[st]||ST_LO[st],n=STL(s,st);return{kl:['状态危机','상태 위기'],t:statTitle(ns,e.t),h:[`${n[0]} 수치가 '매우 낮음'이다. 이 고비를 넘길 방법을 골라야 한다.`,`${n[1]}已经“很低”了。得想办法渡过这一关。`],x:[val(e.x,s)],c:val(e.c,s)}}},
 {id:`${ns}hi_${st}_${w}`,y0,y1,k:'stat',cond:s=>st in s.v&&s.v[st]>=hi&&((s.stHi||{})[st]||[]).length<2,make:s=>{s.stHi=s.stHi||{};const sh=s.stHi[st]=s.stHi[st]||[];let good=Math.random()<.5;if(sh.includes(good?0:1))good=!good;sh.push(good?0:1);const sg=s.g==='modern'?mStage(s):null,e=((sg&&ST_HI_STG[sg]&&ST_HI_STG[sg][st])||(ST_HI_V[s.g]||{})[st]||ST_HI[st])[good?0:1],n=STL(s,st);return{kl:good?['状态事件 · 吉','상태 사건 · 행운']:['状态事件 · 凶','상태 사건 · 불운'],t:statTitle(ns,e.t),h:good?[`${n[0]} 수치가 높다. 운이 따랐다.`,`${n[1]}很高，好运找上了门。`]:[`${n[0]} 수치가 높다. 그러나 높이 오른 만큼 그림자도 짙다.`,`${n[1]}很高。可站得越高，影子也越长。`],x:[e.x],c:e.c}}}]};
/* ───────── 연애 취향 태그 · 바람의 인과응보 · 식어 가는 연인 ───────── */
const curP=s=>s.partner||(s.D.people.find(p=>p.love&&s.f.has(p.love))||{}).id||null;
const CAUGHT=(y0,y1,ns='')=>EV(ns+'caught',y0,y1,s=>{const cp=curP(s),o=s.cheatWith;if(!cp||s.betrayed!==cp||!o||o===cp||(s.ex&&s.ex[o])||!s.rel[o]||s.rel[o].gone||!s.rel[cp]||s.rel[cp].gone)return false;susSync(s);return s.cheat>0&&(s.susT>=7||(s.cheat>=2&&s.log.length>=s.cheatAt+2))},s=>{const v=s.betrayed,o=s.cheatWith,V=NM(s,v),O=NM(s,o),M=!s.D.anc,ly=(s.log[s.log.length-1]||{}).y||0,app=ly>=2012?['위챗','微信']:['QQ','QQ'],zha=s.p.g==='f'?'渣女':'渣男',yg=s.p.g==='f'?['아가씨','姑娘']:['젊은이','小伙子'],sp=ly>=2012?['모멘트','朋友圈']:['QQ 공간','QQ空间'],tang=s.D.key==='tang',wh=tang?['장안 거리','长安城']:['궁','宫里'];
  const keep=s=>s.rel[v].v>=(s.f.has('sus_hid')?1:0);
  const cn=(s.caughtBy&&s.caughtBy[v])||0,cw=c=>({...c,run:x=>{x.caughtBy=x.caughtBy||{};x.caughtBy[v]=(x.caughtBy[v]||0)+1;c.run&&c.run(x)}});
  /* 두 번째 이상: 한 번 용서받은 뒤라 보증서·자백·부모님 사과는 더 통하지 않는다. 세 번째는 이별뿐. */
  const N1={t:[`이번에는 변명하지 않고 ${V[0]}의 이별 통보를 받아들인다`,`这一次不再辩解，接受${V[1]}的分手`],fx:{bond:-1,hp:-1},rel:{[v]:-2,[o]:-2},run:x=>{x.cheat=0;x.exKind='mine';dropAll(x)},
    r:[`${V[0]+josa(V[0],'는')} 짧게 말했다. "이번엔 정말 끝이야." 붙잡을 말이 떠오르지 않았다. 변명하지 않은 것만이 마지막으로 남은 예의였다.`,`${V[1]}只说了一句：“这次是真的结束了。”你想不出任何挽留的话。不再辩解，是你剩下的最后一点体面。`]},
    N2={t:['한 달간 휴대폰과 위치를 공유하겠다고 먼저 제안한다','主动提出一个月内共享手机和定位'],fx:{bond:-1},rel:{[v]:x=>keep(x)?0:-2,[o]:-3},run:x=>{x.cheat=0;if(keep(x)){choosePartner(v)(x);susSync(x);x.susT=6;x.susM=Math.max(x.susM,2)}else{x.exKind='mine';dropAll(x)}},
    r:x=>keep(x)?[`${V[0]+josa(V[0],'는')} 한참 화면을 바라보다 말했다. "한 달이야. 한 번만 더 그러면 그땐 정말 끝이야." 이번에는 믿음이 아니라 감시 위에서 이어 가는 사이다.`,`${V[1]}盯着屏幕看了很久：“就一个月。再有一次，就是真的结束。”这一次，不是靠信任，而是靠监督把关系维持下去。`]:[`${V[0]+josa(V[0],'는')} 고개를 저었다. "공유할 게 문제가 아니야. 이제 널 믿을 수가 없어." 제안은 받아들여지지 않았다.`,`${V[1]}摇了摇头：“问题不在共享什么，是我已经没法相信你了。”这个提议没有被接受。`]},
    N3={t:['"지난번에도 그랬잖아"라는 말에 아무 대답도 하지 못한다','听到“上次你也是这么说的”，你一句也答不上来'],fx:{bond:-2},rel:{[v]:-3,[o]:-1},run:x=>{x.cheat=0;x.exKind='mine';dropAll(x)},
    r:[`${V[0]+josa(V[0],'가')} 먼저 일어섰다. 문이 닫히는 소리가 조용해서 더 크게 들렸다. 사과는 이미 한 번 써 버렸다는 걸, 그제야 알았다.`,`${V[1]}先站了起来。关门的声音很轻，反而更重。你这才明白，道歉的机会早在上一次就用掉了。`]};
  s.fired.delete(ns+'caught');s.susDone=s.susDone||{};return{k:'event',kl:['因果报应 · 疑心 '+s.susT+'/10','인과응보 · 의심이 터지다'],t:['들통난 마음','败露的心事'],
  h:M?['중국에는 \'뿌린 대로 거둔다(种瓜得瓜，种豆得豆)\'는 말이 있다. 인터넷에서는 바람피운 사람을 \'渣男·渣女(쓰레기 남자·여자)\'라 부르며, 연인 사이 잘못을 빌 때 \'보증서(保证书)\'를 써 주는 일도 흔하다.','俗话说“种瓜得瓜，种豆得豆”。网上把劈腿的人叫“渣男”“渣女”；情侣之间犯了错，写一份“保证书”认错也很常见。']:['중국에는 \'뿌린 대로 거둔다(种瓜得瓜，种豆得豆)\'는 말이 있다. 전국시대 장수 염파(廉颇)는 가시나무를 지고 찾아가 잘못을 빌었는데, 여기서 \'부형청죄(负荆请罪)\'라는 말이 생겼다.','俗话说“种瓜得瓜，种豆得豆”。战国名将廉颇背着荆条登门谢罪，留下了“负荆请罪”的典故。'],
  x:[M?[`${V[0]+josa(V[0],'가')} 말없이 휴대폰을 내밀었다. 화면에는 당신과 ${O[0]+josa(O[0],'가')} ${app[0]+josa(app[0],'로')} 주고받은 메시지가 떠 있었다. 공통 친구 단톡방에는 이미 캡처가 돌고 있었다.`,`${V[1]}一言不发地把手机递过来。屏幕上，是你和${O[1]}的${app[1]}聊天记录。共同好友的群里，截图已经传开了。`]:[`${V[0]+josa(V[0],'가')} 당신과 ${O[0]}의 밀회를 알게 되었다. 소문은 이미 ${tang?'장안 저잣거리':'귀비전'}까지 퍼졌다.`,`${V[1]}知道了你和${O[1]}私会的事。传言已经传到了${tang?'长安的街巷':'贵妃殿'}。`]],
  c:M?((L=>cn>=2?[N1,L[3],L[4]].map(cw):cn>=1?[N1,N2,N3,L[3],L[4]].map(cw):L.map(cw))([
     {t:[`${V[0]} 앞에서 ${O[0]}의 ${app[0]+josa(app[0],'를')} 삭제·차단하고, 휴대폰 비밀번호를 넘기고, 보증서를 쓴다`,`当着${V[1]}的面删除并拉黑${O[1]}的${app[1]}，交出手机密码，写下保证书`],fx:{bond:-1,hp:-1,hp:-1},rel:{[v]:-1,[o]:-3},run:s=>{s.cheat=0;choosePartner(v)(s);susSync(s);s.susT=6;s.susM=Math.max(s.susM,2)},r:[`${V[0]+josa(V[0],'는')} 보증서를 반으로 접어 서랍에 넣었다. "이번이 마지막이야." 그날 이후 당신 휴대폰에는 잠금이 없다.`,`${V[1]}把保证书对折，收进了抽屉：“这是最后一次。”从那以后，你的手机再也没设过密码。`]},
     {t:[`'坦白从宽', 처음부터 끝까지 다 털어놓고 ${V[0]}의 결정에 맡긴다`,`坦白从宽：把来龙去脉全说出来，让${V[1]}决定`],fx:{bond:-1},rel:{[v]:s=>keep(s)?1:-2,[o]:-2},run:s=>{s.cheat=0;keep(s)?(choosePartner(v)(s),susSync(s),s.susT=5):(s.exKind='mine',dropAll(s))},r:s=>keep(s)?[`${V[0]+josa(V[0],'는')} 오래 말이 없었다. "솔직하게 말해 줘서 한 번은 믿어 볼게. 두 번은 없어."`,`${V[1]}沉默了很久：“看在你说实话的份上，我再信你一次。没有第二次。”`]:[`"말해 줘서 고마워. 그런데 이제 널 못 믿겠어." ${V[0]+josa(V[0],'는')} 당신이 준 선물을 상자에 담아 문 앞에 내놓았다.`,`“谢谢你说实话。可我已经没法再相信你了。”${V[1]}把你送的东西装进纸箱，放在了门口。`]},
     {t:[`과일과 선물을 들고 ${V[0]}의 부모님을 찾아가 잘못을 빈다`,`提着水果和礼物登门，向${V[1]}的父母赔罪`],fx:{money:-2,bond:-1,hp:-1},rel:{[v]:s=>keep(s)?0:-1,[o]:-3},run:s=>{s.cheat=0;keep(s)?(choosePartner(v)(s),susSync(s),s.susT=5):(s.exKind='mine',dropAll(s))},r:s=>keep(s)?[`${V[0]}의 어머니가 한참 잔소리를 하더니 밥을 차려 주셨다. "우리 애 울리면 그땐 안 봐준다." ${V[0]+josa(V[0],'는')} 식탁 밑에서 당신 발을 세게 밟았다.`,`${V[1]}的妈妈数落了你半天，最后还是留你吃了饭：“再让我家孩子哭，可没这么便宜。”饭桌底下，${V[1]}狠狠踩了你一脚。`]:[`문은 열리지 않았다. 경비 아저씨가 들고 온 과일 봉지를 도로 쥐여 주었다. "${yg[0]}, 돌아가요."`,`门没开。小区保安把那袋水果塞回你手里：“${yg[1]}，回去吧。”`]},
     {t:[`"네가 왜 내 폰을 봐?" 오히려 큰소리친다`,`反问：“你凭什么偷看我手机？”`],fx:{bond:-5,hp:-2},rel:{[v]:-3,[o]:-2},set:['cheater'],run:s=>{s.cheat=0;(s.exKind='mine',dropAll(s))},r:[`사흘 냉전 끝에 ${V[0]+josa(V[0],'가')} 떠났다. 단톡방 캡처는 학교와 회사까지 돌았고, 사람들은 뒤에서 당신을 '${zha}'(${s.p.g==='f'?'바람피우는 쓰레기 같은 여자':'바람피우는 쓰레기 같은 남자'}를 가리키는 인터넷 비속어)라고 불렀다. 소문이 퍼진 뒤로는 새로 만나려 해도 사람들이 먼저 선을 그었다. ${O[0]}도 연락을 끊었다.`,`冷战三天后，${V[1]}走了。群里的截图一路传到了学校和单位，大家背地里叫你“${zha}”（网络用语，指劈腿、背叛感情的人）。风声传开后，想再认识新的人，别人也先和你保持了距离。${O[1]}也不再联系你。`]},
     {t:[`${V[0]+josa(V[0],'와')} 헤어지고 ${O[0]+josa(O[0],'를')} 택한다`,`和${V[1]}分手，选择${O[1]}`],fx:{bond:-2},rel:{[v]:-3,[o]:-1},set:['cheater'],run:s=>{s.cheat=0;(s.exKind='mine',dropAll(s));choosePartner(o)(s)},r:[`둘은 연애를 공개했지만, 친구 몇 명이 조용히 ${sp[0]}에서 당신을 차단했다. ${O[0]+josa(O[0],'는')} 가끔 물었다. "나한테도 그럴 거야?"`,`你们公开了恋情，${sp[1]}里却有好几个人默默屏蔽了你。${O[1]}偶尔会问：“你也会这样对我吗？”`]}]))
  :[
     {t:[`'负荆请罪', 가시나무를 지고 ${V[0]}의 문 앞에서 밤새 무릎을 꿇는다`,`效仿负荆请罪，背着荆条在${V[1]}门前跪了一夜`],fx:{life:-1,favor:-1},rel:{[v]:-1,[o]:-3},run:s=>{s.cheat=0;choosePartner(v)(s);susSync(s);s.susT=6;s.susM=Math.max(s.susM,2)},r:[`새벽에 문이 열렸다. ${V[0]+josa(V[0],'가')} 망토를 던져 주었다. "일어나. 내 문 앞에서 얼어 죽지 말고."`,`天亮时，门开了。${V[1]}扔给你一件披风：“起来吧，别冻死在我门口。”`]},
     {t:[`${O[0]+josa(O[0],'와')} 주고받은 서신을 ${V[0]} 앞에서 태우고, 하늘에 맹세한다`,`当着${V[1]}的面烧掉和${O[1]}往来的书信，对天起誓`],fx:{favor:-1},rel:{[v]:s=>keep(s)?1:-2,[o]:-3},run:s=>{s.cheat=0;keep(s)?(choosePartner(v)(s),susSync(s),s.susT=5):(s.exKind='mine',dropAll(s))},r:s=>keep(s)?[`불티가 꺼질 때까지 ${V[0]+josa(V[0],'는')} 지켜보았다. "그 맹세, 하늘이 들었어. 나도 들었고."`,`${V[1]}一直看着火星熄灭：“这誓，天听见了，我也听见了。”`]:[`${V[0]+josa(V[0],'는')} 재를 쓸어 담아 당신에게 건넸다. "맹세도 이렇게 타 버리는 거야." 그것이 마지막 말이었다.`,`${V[1]}把纸灰扫起来递给你：“誓言也是这样烧没的。”这是最后一句话。`]},
     {t:[`"${O[0]+josa(O[0],'가')} 먼저 꼬드긴 거야." 잘못을 상대에게 떠넘긴다`,`“是${O[1]}先勾引我的。”把错推到对方身上`],fx:{favor:-2,life:-1},rel:{[v]:-2,[o]:-3},set:['cheater'],run:s=>{s.cheat=0;(s.exKind='mine',dropAll(s))},r:[`${V[0]+josa(V[0],'가')} 차갑게 웃었다. "손바닥도 마주쳐야 소리가 나지(一个巴掌拍不响)." 다음 날 ${O[0]+josa(O[0],'가')} ${wh[0]}에 당신 이야기를 퍼뜨렸고, 당신의 평판은 바닥에 떨어졌다.`,`${V[1]}冷笑：“一个巴掌拍不响。”第二天，${O[1]}把你的事传遍了${wh[1]}，你的名声一落千丈。`]},
     {t:[`${V[0]+josa(V[0],'와')}의 인연을 끊고 ${O[0]+josa(O[0],'와')} 백년가약을 맺는다`,`和${V[1]}断了，与${O[1]}私定终身`],fx:{power:-1,life:-1},rel:{[v]:-3,[o]:-1},set:['cheater'],run:s=>{s.cheat=0;(s.exKind='mine',dropAll(s));choosePartner(o)(s)},r:[`${wh[0]}의 수군거림은 그치지 않았다. ${O[0]+josa(O[0],'는')} 가끔 물었다. "나한테도 그럴 건가요?"`,`${wh[1]}的闲话从没停过。${O[1]}偶尔会问：“你也会这样对我吗？”`]}]}});
/* 시기가 달라 한 판에 두 번 나올 수 있는 위기는 제목을 달리한다 */
const COLD_T={cold2:['멀어진 두 사람','渐行渐远的两个人'],CA_cold1:['말이 줄어든 사이','话越来越少的两个人'],CA_cold2:['등을 돌린 밤','背对背的夜晚']};
const COLD=(id,y0,y1)=>EV(id,y0,y1,s=>{const cp=curP(s);return cp&&s.rel[cp]&&s.rel[cp].met&&!s.rel[cp].gone&&s.rel[cp].v<=0},s=>{const cp=curP(s),P=NM(s,cp),M=!s.D.anc;return{k:'event',kl:['感情危机','관계의 위기'],t:COLD_T[id]||['식어 가는 마음','渐渐冷却的心'],
  h:['중국 연애 문화에서는 오래된 연인이 서로에게 무심해지는 시기를 \'권태기(倦怠期)\'라 부른다.','在中国的恋爱文化里，恋人之间渐渐冷淡的阶段被称为“倦怠期”。'],
  x:[M?[`요즘 ${P[0]+josa(P[0],'와')} 대화가 부쩍 줄었다. 같이 있어도 서로 휴대폰만 본다. 지난 기념일도 둘 다 잊었다.`,`最近和${P[1]}的话越来越少。待在一起也各自看手机，上次的纪念日，两个人都忘了。`]:[`${P[0]+josa(P[0],'가')} 당신을 피하기 시작했다. 회랑에서 마주쳐도 눈인사뿐이다.`,`${P[1]}开始躲着你。回廊里遇见，也只是点点头。`]],
  c:[{t:s.ldr===cp?['영상 통화를 걸어 서운했던 일을 솔직하게 이야기한다','打通视频，把委屈都说开']:['마주 앉아 서운했던 일을 솔직하게 이야기한다','面对面坐下，把委屈都说开'],fx:M?{hp:-1}:{wit:-1},trust:M?2:0,rel:{[cp]:2},r:s.ldr===cp?['새벽까지 화면을 켜 둔 채 이야기했다. 울다가 웃다가, 끊기 전에 "다음엔 꼭 직접 보자"고 약속했다.','你们开着视频聊到天亮，哭了又笑，挂断前约好“下次一定当面见”。']:['새벽까지 이야기했다. 울다가 웃다가, 다시 손을 잡았다.','你们聊到天亮，哭了又笑，又牵起了手。']},
     M?{t:s.ldr===cp?[`휴가를 내고 ${(s.ldrCity&&s.ldrCity.n[0])||'연인이 있는 도시'}에 찾아간다`,`请假去${(s.ldrCity&&s.ldrCity.n[1])||'恋人所在的城市'}看ta`]:['둘만의 짧은 여행을 떠난다','来一场只有两个人的短途旅行'],fx:{money:-2,bond:1},trust:2,rel:{[cp]:2},r:s.ldr===cp?['역 출구에서 한참 서로를 바라보다 웃음이 터졌다. 화면 속 얼굴보다 실제 얼굴이 훨씬 지쳐 있었고, 그래서 더 안아 주고 싶었다.','在出站口你们对望了很久，终于笑出声。真人比屏幕里更憔悴，所以更想抱紧ta。']:['처음 만났던 계절의 공기를 다시 마셨다.','又呼吸到了初遇那个季节的空气。']}:{t:['몰래 마음을 담은 선물을 전한다','悄悄送一份用心的礼物'],fx:{power:-1},rel:{[cp]:2},r:['선물 속 쪽지를 읽고, 그 사람이 오랜만에 웃었다.','读完礼物里的字条，那人久违地笑了。']},
     {t:s.ldr===cp?['처음 만났던 날의 사진과 메시지를 함께 보며 이야기한다','一起翻看初遇那天的照片和消息']:['처음 만난 곳을 함께 다시 찾아간다','一起回到初遇的地方'],fx:M?{bond:1}:{life:1},rel:{[cp]:1},r:s.ldr===cp?['화면을 공유해 오래된 대화를 한 줄씩 넘겨 보았다. 변한 건 거리뿐이라고, 서로 먼저 말했다.','你们共享屏幕，一条条翻着旧聊天记录。两人几乎同时说：变的只是距离。']:['그곳은 그대로였다. 변한 건 우리뿐이었고, 그래서 다시 시작할 수 있었다.','那里还是老样子。变的只是我们，所以还能重新开始。']},
     {t:['"우리, 여기까지 하자." 헤어짐을 말한다','“我们，就到这里吧。”提出分手'],fx:M?{bond:-1}:{life:0},rel:{[cp]:-1},set:['brokeup'],run:dropAll,r:['서로를 탓하지 않고 헤어졌다. 그게 마지막 배려였다.','你们没有互相指责，就这样分开了。这是最后的体贴。']}]}});
/* 장면 배경 그림(실사판): 제목 → img/scene/<이름>_<주인공 성별>.jpg */
const SCENE_BG={'야근과 퇴근 시간':'overtime','막차를 놓친 밤':'overtime','야근 끝의 택시':'overtime','싼리툰의 삼자대면':'tri_bar','들통난 마음':'caught','졸업식의 편지':'place_classroom','졸업 앨범의 마지막 장':'place_classroom','동학록의 마지막 장':'place_classroom','너만을 위한 수업':'place_classroom','논문 답변':'place_classroom','대학원 설명회':'place_classroom','학생회 선거':'place_classroom','798 예술구의 스케치':'place_art_studio','완성되지 않은 그림':'place_art_studio','첫 개인전':'place_art_studio','밤늦은 작업실':'place_art_studio','너를 그린 이유':'place_art_studio','서로 다른 세계':'place_art_studio','마지막 전시회':'place_art_studio','798에서 다시 만난 사람들':'place_art_studio','편집실의 붉은 펜':'place_publisher','독립 작업실':'place_art_studio','기숙사 야식 창업과 축제의 밤':'place_livehouse','축제 백스테이지':'place_livehouse','공연 취소 통보':'place_livehouse','마지막 공연인가':'place_livehouse','공연장의 임대료':'place_livehouse','가로채인 기획안':'place_meeting','표지에 적힌 다른 이름':'place_meeting','감사팀의 불시 조사와 핵심 증인':'place_meeting','감원과 고용 불안':'place_meeting','승진과 연봉 협상':'place_meeting','투자 계약서':'place_meeting','투자 실패의 책임':'place_meeting','투자자의 이름':'place_meeting','동업자의 이탈':'place_meeting','베이징서역의 재회':'place_station','완행열차 표 한 장':'place_station','춘절 귀향':'place_station','서로 다른 도시':'place_station','기차 출발 전의 침묵':'place_station','다시 만나는 사람들':'place_station','돌아갈 곳':'place_station','첫 유료 촬영':'place_photo_studio','사진전의 초대장':'place_photo_studio','촬영팀의 해산':'place_photo_studio','병실의 방문객':'place_hospital','응급실에서의 재회':'place_hospital','4-2-1 가족 구조의 무게: 병원 대기실과 야근':'place_hospital','루프탑 바의 치명적 유혹':'place_rooftop','새벽 옥상에서 만난 낯선 이웃':'place_rooftop','7월 21일의 폭우':'place_rain_street','비 오는 날의 약속':'place_rain_street','비 오는 날의 우산':'place_rain_street','비 오는 날의 재회 요청':'place_rain_street','상견례 식탁의 차이리(彩礼)와 공동명의':'place_restaurant','결혼 비용과 차이리(彩礼)':'place_restaurant','결혼할까, 조금 더 함께 걸어갈까?':'place_riverside','고향에 남을 것인가':'place_riverside','서로 다른 길':'place_cafe','그림을 그리지 않는 날':'place_cafe','찻잔 옆의 두 손가락':'place_cafe','함께 살 집을 구할까':'place_livingroom','동거 · 함께 살 집 정하기':'place_livingroom','링정(领证) · 혼인 등록과 결혼의 결정':'place_livingroom','흔들기 홍바오':'place_livingroom','서시에서 들은 세 번의 낙타 방울':'hidden_changan_west_market','곡강 연못 난간에 새겨진 미완성 시':'hidden_tang_qujiang','철거 안내문 아래 남은 작은 가게':'hidden_shanghai_alley','궁성 담장 너머로 건너온 등불':'hidden_wei_palace_garden','따라오는 시선':'suspicion_follow','붙여진 탐정':'suspicion_detective','위챗페이와 어러머, 문 앞의 야식':'culture_delivery','996과 워라밸 논쟁':'culture_996','인민공원 맞선 코너의 A4 용지와 비혼 선언':'culture_match','새벽 세 시의 응급실, 비어 있는 보호자 서명란':'culture_solo_er','고관대작의 대문 앞, 시문집(温卷)을 들고 선 아침':'culture_wenjuan','붉은 융단 위의 회오리, 서역 호선무(胡旋舞) 열풍':'culture_huxuan','어양에서 불어오는 불길한 바람과 장안의 취생몽사':'culture_fanzhen','졸업 시즌, 이별 시즌':'grad','하늘길 열차':'tibet','칠석의 문자 두 통':'qixi','광군절의 고백':'gg','설날, 누구를 데려갈까':'spring','5월 20일의 홍바오':'d520','중추절 밤의 월병':'zq','10년 만의 동창회':'reunion','두 개의 동심결':'txj','결발의 약속':'hair','백두의 맹세':'vow','문지기의 등불':'luli','끊어진 비파 줄':'pipa','약봉지 속 당귀':'danggui','출정 전의 버드나무 가지':'willow','평성에서 구운 유리잔':'glass','붉은 잎에 쓴 시':'leaf','서량의 노래':'xiliang','녹원의 활쏘기 내기':'archery','악삭 판 위의 내기':'wosuo','파교의 버들가지':'baqiao','호선무를 배우는 밤':'huxuan','이별 통보':'breakup','식어 가는 마음':'cooling','멀어진 두 사람':'cooling','말이 줄어든 사이':'cooling','등을 돌린 밤':'cooling','"휴대폰 좀 보여 줘"':'phonecheck','엎어 놓은 휴대폰':'phone','"그냥 친구야"':'friend','전 연인의 청첩장':'wedding','나만 못 보는 모멘트':'moments','설에 데려갈 사람':'newyear','어느 집에서 설을 쇨까':'whose','연말 회식 연회(年会)의 경품 추첨':'yearend','미디 음악제의 무대':'festival','학사모 술을 넘기는 순간':'tassel','평안야의 사과':'apple','이름 적힌 사과 두 개':'apple','두 통의 편지':'letter','KTV의 듀엣곡':'ktv','상원절의 등불':'t_lantern','장생전의 칠석':'t_qiqiao','칠석의 걸교':'qiqiao','"지금 어디야?"':'ldr_check'};
/* 연인 분위기 그림: 그 인물과 사귀거나 사귈 수 있을 때만 */
const SCENE_COUPLE={newyear:'guyan',whose:'xiabei',yearend:'boss',festival:'chuhang',tassel:'anxi'};
/* 한쪽 성별 그림만 있는 장면 */
const SCENE_ONLY={festival:'f',tassel:'m',danggui:'m',willow:'f',glass:'f',xiliang:'m',archery:'m',wosuo:'f'};
/* 문화 이벤트 공통 배경은 주인공 성별 접미사를 붙이지 않는다 */
const SCENE_SHARED=['culture_delivery','culture_996','culture_solo_er','culture_huxuan','culture_fanzhen','hidden_changan_west_market','hidden_tang_qujiang','hidden_shanghai_alley','hidden_wei_palace_garden','place_hospital','place_rooftop','place_rain_street','place_restaurant','place_riverside','place_cafe','place_livingroom','place_classroom','place_art_studio','place_publisher','place_livehouse','place_meeting','place_station','place_photo_studio'];
/* 시대극에 같은 제목이 있어 현대극에서만 쓰는 그림 */
const SCENE_MODERN=['overtime','ldr_check','tri_bar','caught','breakup','cooling','phonecheck','suspicion_follow','place_hospital','place_rooftop','place_rain_street','place_restaurant','place_riverside','place_cafe','place_livingroom','place_classroom','place_art_studio','place_publisher','place_livehouse','place_meeting','place_station','place_photo_studio'];
/* 2D 그림이 준비된 배경. 2D판에서 여기 없는 장면은 실사 배경을 그대로 쓴다 */
const SCENE_2D=['ldr_check_f','ldr_check_m','caught_m','caught_f','tri_bar_m','tri_bar_f','archery_m','baqiao_f','baqiao_m','breakup_f','breakup_m','cooling_f','cooling_m','culture_996','culture_delivery','culture_fanzhen'];
const SCENE_NOBG=new Set(['上元灯火']);  // 같은 한국어 제목을 쓰는 연인 일상 이벤트(tp_lantern)는 배경 제외
function head(c){const key=!SCENE_NOBG.has(c.t[1])&&SCENE_BG[c.t[0]],shared=key&&SCENE_SHARED.includes(key),bg=key&&(!SCENE_COUPLE[key]||canCommit(S,SCENE_COUPLE[key]))&&(!SCENE_MODERN.includes(key)||(GK(S)==='modern'&&!(key==='phonecheck'&&S.ldr&&S.ldr===curP(S))))&&(!SCENE_ONLY[key]||SCENE_ONLY[key]===S.p.g)&&!(key==='phone'&&S.ldr&&S.ldr===curP(S))&&(shared?key:key+'_'+S.p.g);return `<div class="hero play-hero${bg?' has-bg':''}">${bg?`<img class="scene-bg" data-k="${key}" src="img/scene/${STYLE==='2d'&&SCENE_2D.includes(bg)?'2d/':''}${bg}.jpg" alt="">`:''}<div class="hl"><span class="year">${c.y}</span><h2>${L(c.t)}</h2></div></div>`}
/* 진행 트랙: 연도 기준. 범위 = 그 시대·파트 장면의 첫 해~마지막 해, 중간 핀 = 데이터의 segs 시작 해 */
const PROG={modern:{k:['현대극','现代篇']},palace:{k:['1부 · 평성궁','第一部 · 平城宫'],D:()=>PALACE,end:['2부로','转入第二部']},tang:{k:['2부 · 장안','第二部 · 长安'],D:()=>TANG}};
function progressHTML(year){
  const c=PROG[GK(S)];if(!c)return'';
  const D=c.D?c.D():S.D,ys=D.scenes.map(x=>+x.y).filter(Number.isFinite);if(!ys.length)return'';
  const a=Math.min(...ys),b=Math.max(...ys),y=parseInt(year,10);if(!(b>a))return'';
  const pct=v=>Math.max(0,Math.min(100,(v-a)/(b-a)*100)),has=Number.isFinite(y),now=has?pct(y):0;
  const mids=[...new Set((D.segs||[]).map(x=>x[0]))].filter(v=>v>a&&v<b);
  const pin=(v,cls,t)=>`<span class="pg-pin ${cls}${has&&y>=v?' on':''}" style="left:${pct(v)}%"><i></i>${t||(pct(v)>14&&pct(v)<80)?`<em>${t?L(t,1)+' ':''}${v}</em>`:''}</span>`;
  return `<div class="prog${S.fut&&S.fut.wedding&&GK(S)==='modern'?' has-wed':''}" role="progressbar" aria-label="진행도 进度" aria-valuemin="${a}" aria-valuemax="${b}"${has?` aria-valuenow="${Math.max(a,Math.min(b,y))}"`:''}><div class="pg-h"><b>${L(c.k,1)}</b><span>${has?Math.max(a,Math.min(b,y)):''}</span></div><div class="pg-t"><div class="pg-f" style="width:${now}%"></div>${pin(a,'pg-first',['시작','开端'])}${mids.map(v=>pin(v,'pg-mid')).join('')}${S.fut&&S.fut.wedding&&S.fut.wedding>a&&S.fut.wedding<=b&&GK(S)==='modern'?pin(S.fut.wedding,'pg-wed',['결혼 예정','婚期']):''}${pin(b,'pg-last',c.end||['종료','终点'])}${has?`<span class="pg-now" style="left:${now}%"></span>`:''}</div></div>`;
}
function layout(inner){
  syncMoney(S);
  app.classList.remove('mid','home-launcher');app.classList.add('wide');
  const n=RELUI.people(S).length,rt=(RELUI.cfg(S)||{}).title||['관계표','关系表'];
  const isMob=matchMedia('(max-width:680px)').matches;
  /* 휴대폰에서는 캐릭터 패널이 화면에 나오지 않으므로, 자산은 이야기 카드 위쪽에 넣는다 */
  const sideShown=!isMob,econ=econBarHTML();
  const sideInner=`<div class="side-main">${meHTML()}${statsHTML(true)}</div>${sideShown?econ:''}${sideShown&&typeof modernLifeHTML==='function'?modernLifeHTML():''}${typeof sleuthHTML==='function'?sleuthHTML():''}`;
  const sideHTML=isMob
    ? `<details class="side side-fold"><summary><span>${S.nm[1]} · ${S.nm[0]}</span><small>能力与状态 · 능력치 보기 ▾</small></summary><div class="side-body">${sideInner}</div></details>`
    : `<aside class="side">${sideInner}</aside>`;
  app.innerHTML=`<div class="game${S.relOpen?'':' rel-collapsed'}">${sideHTML}<div class="col">${sideShown?'':econ}${typeof debtHTML==='function'?debtHTML():''}${inner}</div><details class="relbox" id="relbox" ${S.relOpen?'open':''}><summary>${window.DEX&&DEX.isAdmin&&DEX.isAdmin()?`<button type="button" class="adm-tg" aria-label="어드민 바 켜기/끄기" title="어드민 바 켜기/끄기">🛠</button>`:''}<span>${rt[1]} <span class="ko i">${rt[0]}</span> <span style="font-weight:400;font-size:13px;color:var(--mute)">${n}人</span>${S.jeal?` <span class="tag neg">醋意 ${S.jeal}<span class="ko i">질투</span></span>`:''}</span></summary><div class="rp-body">${relList()}${linksHTML()}</div></details></div>`;
  if(typeof redMoney==='function')document.body.classList.toggle('in-debt',redMoney(S));
  const yEl=app.querySelector('.hero .year'),last=S.log[S.log.length-1];
  app.insertAdjacentHTML('afterbegin',progressHTML(yEl?yEl.textContent:last&&last.y));
  const rb=document.getElementById('relbox'),gm=app.querySelector('.game');
  rb.ontoggle=()=>{S.relOpen=rb.open;if(gm)gm.classList.toggle('rel-collapsed',!rb.open)};
  {const t=String((yEl?yEl.textContent:'')||(last&&(last.d||last.y))||''),mm=t.match(/(\d{4})(?:\D+?(\d{1,2}))?/),d=mm?mm[1]+(mm[2]?'.'+mm[2].padStart(2,'0'):''):'';rb.dataset.d=d;const sm=rb.querySelector('summary');if(sm)sm.dataset.d=d}  // 폰 화면 상태바에 표시할 현재 연월
  fitPlay();requestAnimationFrame(fitPlay);
}
/* 넓은 화면에서 선택지가 화면 아래로 넘치면: ① 3열 ② 그래도 넘치면 본문 칸을 조금씩 축소(최저 76%) */
function fitPlay(){
  const gm=app.querySelector('.game');
  if(gm){const z=parseFloat(document.body.style.zoom)||1;gm.style.setProperty('--side-max',Math.floor((innerHeight-gm.getBoundingClientRect().top-scrollY-10)/z)+'px')}
  const col=app.querySelector('.game>.col'),ch=col&&col.querySelector('.play-choices');if(!ch)return;
  col.classList.remove('fit3');col.style.zoom='';
  if(!matchMedia('(min-width:1180px)').matches)return;
  window.scrollTo(0,0);
  const over=()=>ch.getBoundingClientRect().bottom>innerHeight-6;
  
  for(let z=96;z>=76&&over();z-=4)col.style.zoom=z+'%';
}
addEventListener('resize',()=>{if(app.classList.contains('wide'))fitPlay()});
/* 시대극: 실제로 나오는 사건 비율을 연애 1 : 암투·기타 2로 맞춘다 */
const isHistG=s=>['palace','tang'].includes(GK(s));
const ROM_RE=/^(top_|conf_|lk_|tp_|t_lantern|t_qiqiao|qiqiao|txj|jeal|caught|cold|sus)/;
const isRomEv=e=>ROM_RE.test(baseId(e.id));
/* 어떤 경로로 결혼했든(예: 상견례, 인물 루트) 배우자가 있으면 혼인 등록 기록을 맞춘다. 별거·이혼은 건드리지 않는다 */
function syncMarriage(s){const l=s&&s.g==='modern'&&s.modernLife;if(!l||!s.spouse||l.marriageSeparated||s.marriageSeparated)return;
  if(s.fiance===s.spouse)s.fiance=null;
  l.marriageRegistered=true;if(!l.marriageYear)l.marriageYear=l.marriageRegistrationYear||+((s.D.scenes[s.i]||{}).y||0)||undefined}
/* 새로고침 대비: 사건을 뽑기 직전의 상태(before)를 잡아 두고, 답하기 전까지는 그 상태를 저장한다.
 * 이어하면 같은 난수로 다시 뽑으므로 같은 사건이 나온다. 카드가 떠 있는 동안 한 일(거래·대출·부업)은 after 와의 차이로 합친다. */
let HOLD=null;
const seededRandom=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function dealCard(fn){
  const s=S,seed=s.rs||1+Math.floor(Math.random()*2147483000);s.rs=seed;
  const h=HOLD={s,before:packState(s),after:null};s.rs=0;
  const rnd=Math.random;Math.random=seededRandom(seed);POOL=null;
  try{fn()}finally{Math.random=rnd}
  if(HOLD===h){if(POOL)h.before.opt=POOL;h.after=packState(s);saveGame()}
}
function mergeHeld(b,a,v){
  const j=JSON.stringify;if(j(v)===j(a))return b;if(j(b)===j(a))return v;
  if(typeof b==='number'&&typeof a==='number'&&typeof v==='number')return b+(v-a);
  if(Array.isArray(b)&&Array.isArray(a)&&Array.isArray(v))return b.concat(v.slice(a.length));
  const o=x=>x&&typeof x==='object'&&!Array.isArray(x);
  if(o(b)&&o(a)&&o(v)){const m={};for(const k of new Set([...Object.keys(b),...Object.keys(v)])){const x=mergeHeld(b[k],a[k],v[k]);if(x!==undefined)m[k]=x}return m}
  return v;
}
/* 현대극의 일반 사건은 목록 순서가 아니라 섞어서 뽑는다. 이야기 줄거리(인연·결혼·외도·이직 등)는 원래 순서대로 먼저 나온다. */
const MIX_RE=/^(BJ_CP_(?!GRAD_RELATIONSHIP$|gradbook$|ABROAD_RESULT$)|BJ_u_|i_|BJ_some_\d|BJ_cult|lk_|(credit|foe2?|aid|bday|qixi|gg|ktv|cj|520|zq|hosp|BJ_permit_renew|BJ_year_review|BJ_dyn_audit|BJ_ev_neglect)$)/;
const EVSEEN_KEY='cnlife_evseen_v1';
const evSeen=(()=>{try{return JSON.parse(localStorage.getItem(EVSEEN_KEY)||'{}')||{}}catch(e){return{}}})();
function markEvSeen(id){if(!id)return;evSeen[id]=(evSeen[id]||0)+1;try{localStorage.setItem(EVSEEN_KEY,JSON.stringify(evSeen))}catch(e){}}
/* 이전 회차에서 덜 본 사건을 먼저 */
function pickInter(list,y){
  const first=list[0];if(!first||!MIX_RE.test(first.id))return first;
  /* 연인이 있으면 기념일·갈등이 원래 순서로 먼저 나온다(모두 섞으면 관계가 덜 쌓여 결혼이 줄어든다). 학생 때는 시기마다 두 번째 칸만 섞는다 */
  if(curP(S)&&(STAGE(S)==='ad'||!S.evN))return first;
  const due=list.find(e=>!MIX_RE.test(e.id)&&e.y1<=y);if(due)return due; /* 올해가 마지막 기회인 줄거리 사건 */
  const mix=list.filter(e=>MIX_RE.test(e.id)),low=Math.min(...mix.map(e=>evSeen[e.id]||0)),c=mix.filter(e=>(evSeen[e.id]||0)===low);
  return c[Math.floor(Math.random()*c.length)];
}
/* 이어지는 사건의 연도: 막간 사건은 다음 장면의 연도로 나오므로, 바로 앞 기록보다 이르지 않게 한다 */
function followYear(s){const sc=s.D.scenes[s.i],y=sc?sc.y:'',l=s.log[s.log.length-1],n=l?parseInt(l.y,10):NaN;
  if(!n)return y;if(s.g==='hist'&&n<600)return l.y;return n>(parseInt(y,10)||0)?l.y:y}
function next(){dealCard(drawNext)}
function drawNext(){
  if(S.pick){const sc=S.D.scenes;let j=S.i;do{j++}while(j<sc.length&&!ok(sc[j],S));if(j<sc.length&&dailyNext(j))return;S.pick=null} /* 이미 고른 일정을 다시 연다 */
  S.lastRel={};syncMarriage(S);if(typeof rakeBothCheck==='function')rakeBothCheck(S);if(typeof ldrTick==='function')ldrTick(S);
  const sc=S.D.scenes;
  if(S._follow&&!dead()){const fk=S._follow;S._follow=null;const fc=window.FOLLOW&&window.FOLLOW[fk]&&window.FOLLOW[fk](S);if(fc){fc.y=fc.y||followYear(S);return show(fc)}}
  if(typeof window.gigReset==='function')window.gigReset(S);   // 부업 상자: 새 사건마다 3번 다시 충전
  let j=S.i;do{j++}while(j<sc.length&&!ok(sc[j],S));
  /* 종애 편에 남은 선대의 이야기는 당나라로 넘어가기 전에 끝난다 */
  if(S.g==='hist'&&!S.part2&&S.f.has('stay_zong')&&sc[j]&&+sc[j].y>=600){S.f.add('over_zong');return ending()}
  const direct=!!S._jumpDirect;S._jumpDirect=false;   // 관리자 '장면으로 이동': 사이 사건 없이 그 장면을 바로 띄운다
  if(S.D.semi&&!S.semiDone&&!dead()&&sc[j]&&sc[j].t[0]===S.D.semi.at)return semiEnd();
  /* 카드에 적는 연도. 당나라로 넘어가기 직전의 사건은 아직 북위 선대의 일이므로 725년이 아니라 선대의 마지막 해로 적는다 */
  const yl=sc[j]&&(S.g==='hist'&&!S.part2&&+sc[j].y>=600&&sc[S.i]?sc[S.i].y:sc[j].y);
  if(!dead()&&sc[j]){const fw=farewellDue(S,+sc[j].y);if(fw){fw.y=yl;return show(fw)}}
  if(!dead()&&!direct&&j<sc.length){const y=+sc[j].y,H=isHistG(S);const sj=singleJealEvent(S);if(sj){S.fired.add(sj.id);sj.y=yl;return show(sj)}const elig=e=>!e.between&&!S.fired.has(e.id)&&y>=e.y0&&y<=e.y1&&e.cond(S)&&!fallSkipEv(e);
    {const py=S.i>=0?+sc[S.i].y:0,b=(S.D.inter||[]).find(e=>e.between&&!S.fired.has(e.id)&&e.y0>=py&&e.y0<y&&e.cond(S));if(b){S.fired.add(b.id);const ec=b.make(S);ec.y=String(b.y0);ec.k='event';return show(ec)}}
    if(S.evAt!==j){S.evAt=j;S.evN=0}
    const mine=e=>!H&&typeof mrSlot!=='undefined'&&mrSlot.owns(S,e);
    const e=H?null:pickInter((S.D.inter||[]).filter(e=>!e.extra&&!mine(e)&&elig(e)),y);
    {const pk=S.pkAt===j?null:(S.D.inter||[]).find(e=>e.k==='stat'&&!S.fired.has(e.id)&&e.cond(S)&&!fallSkipEv(e));if(pk){S.pkAt=j;S.fired.add(pk.id);const ec=pk.make(S);ec.y=yl;ec.k='stat';return show(ec)}}
    if(e&&S.evN<2){S.evN++;S.fired.add(e.id);S.evId=e.id;const ec=e.make(S);ec.y=yl;ec.k=e.k||'culture';return show(ec);}
    /* 이번 생의 인연: 위 2칸과 별도로 시기마다 한 번 */
    if(!H&&S.g==='modern'&&S.mrAt!==j&&typeof mrSlot!=='undefined'){const m=mrSlot.next(S,elig);if(m){S.mrAt=j;S.fired.add(m.id);const ec=m.make(S);ec.y=yl;ec.k=m.k||'culture';return show(ec)}}
    /* 추가 생활 사건(extra): 기존 사건 칸을 빼앗지 않도록 장면마다 따로 한 번 */
    if(!H&&S.g==='modern'&&S.xtAt!==j){const m=(S.D.inter||[]).find(e=>e.extra&&elig(e));if(m){S.xtAt=j;S.fired.add(m.id);const ec=m.make(S);ec.y=yl;ec.k=m.k||'event';return show(ec)}}
    if(H&&S.evN<2){const L=(S.D.inter||[]).filter(e=>e.k!=='stat'&&elig(e)),f=L.find(e=>e.k==='fall');
      const R=L.filter(isRomEv),I=L.filter(e=>!isRomEv(e)&&e.k!=='fall'),hR=S.hR||0,hI=S.hI||0,rnd=a=>a[Math.floor(Math.random()*a.length)];
      let e2=f||L.find(e=>e.k==='secret');if(!e2){if(R.length&&hR*2<=hI)e2=rnd(R);else if(I.length&&hI<2*(hR+1))e2=rnd(I);else if(R.length)e2=rnd(R)}
      if(e2){if(!f){if(isRomEv(e2))S.hR=hR+1;else S.hI=hI+1}S.evN++;S.fired.add(e2.id);const ec=e2.make(S);ec.y=yl;ec.k=e2.k||'culture';return show(ec)}}
    if(dailyNext(j))return;}
  /* 한 시기가 끝나면 다음 본편 장면 전에 요약 화면을 한 번 보여 준다(expansions/period_card.js) */
  if(!direct&&j<sc.length&&typeof window.periodCard==='function'&&window.periodCard(j)){HOLD=null;saveGame();return}
  S.i=j;
  if(S.i>=sc.length||dead())return ending();
  show(sc[S.i]);
}
/* ───────── 장소 추적（연표의 지역 이동） ───────── */
const LOC_FLAG={shenzhen:['선전','深圳'],luoyang:['낙양','洛阳'],flee_south:['강남으로 가는 길','南下途中'],follow_emperor:['촉(蜀)','蜀地'],restore:['영무','灵武'],frontier:['동관','潼关'],stay_city:['함락된 장안','陷落的长安'],flee:['피난길','逃难路上'],abroad:['해외','海外'],hs_top:['성도 명문고','省城重点高中'],dorm:['기숙 학교','寄宿学校'],bj_uni:['베이징의 대학','北京的大学'],local_uni:['성도의 대학','省城的大学'],sport_uni:['체육대학','体育大学'],factory:['광저우','广州'],trade:['이우','义乌'],local:['성도(省城)','省城'],shanghai:['상하이','上海'],beijing:['베이징','北京'],beipiao:['베이징','北京'],cavesc:['서산 석굴','西山石窟'],escape:['궁 밖','宫外'],retire:['고향','故乡'],shopback:['고향 진','家乡小镇']};
const LOC_SCENE={'봉선의 해, 장안에 들다':['장안','长安'],'구령의 파면':['장안','长安'],'짝꿍 배정':null,'평성궁으로':['평성궁','平城宫'],'서시의 유리병':['평성 서시','平城西市'],'서산의 석굴':['서산 석굴','西山石窟']};
function moveLoc(c,o){
  const home=S.D.locs?S.D.locs[S.p.o]:S.g==='modern'?S.D.origins.find(x=>x.id===S.p.o).n:null,fl=o.set||[];
  if(LOC_SCENE[c.t[0]])S.loc=LOC_SCENE[c.t[0]];
  const ot=ctext(o)[0]||'';
  if(c.t[0]==='남쪽으로 간 황제'){if(/남정에|따라간다|기병대/.test(ot))S.loc=['과보(장강 북안)','瓜步（长江北岸）'];else if(/전령/.test(ot))S.loc=['북방 군진','北疆军镇']}
  else if(GK(S)==='palace'&&+c.y>450&&/과보|북방/.test(S.loc[0]))S.loc=['평성궁','平城宫'];
  if(fl.includes('retake')||fl.includes('home')||fl.includes('kaogong'))S.loc=home;
  else for(const f of fl)if(LOC_FLAG[f]&&!(f==='restore'&&GK(S)==='palace'))S.loc=LOC_FLAG[f]; /* 평성궁의 restore(황손 복위)는 영무로 가는 일이 아니다 */
}
/* 배경 사진이 있는 장면은 선택지 전에 사진 전체와 상황을 먼저 팝업으로 보여 준다(사진이 배너에서 잘려 보이는 문제) */
const INTRO_SEEN=new Set();
function introPop(c){
  const img=app.querySelector('.play-hero .scene-bg');if(!img)return;
  const key=(S&&S.i)+'|'+c.t[0];if(INTRO_SEEN.has(key))return;INTRO_SEEN.add(key);
  const ov=document.createElement('div');ov.className='scene-intro';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
  ov.innerHTML=`<div class="si-card"><img src="${img.getAttribute('src')}" alt=""><div class="si-body"><div class="si-t"><span class="si-y">${c.y}</span>${L(c.t)}</div><div class="si-x">${c.x.map(P).join('')}</div><button type="button" class="btn si-go">${L(['선택하러 가기','进入选择'])}</button></div></div>`;
  const close=()=>{ov.remove();document.removeEventListener('keydown',esc)};
  const esc=e=>{if(e.key==='Escape'||e.key==='Enter')close()};
  ov.querySelector('.si-go').onclick=close;document.addEventListener('keydown',esc);
  document.body.appendChild(ov);ov.querySelector('.si-go').focus();
}
/* 실제 화면에 표시될 수 있는 선택지가 3개 미만이면 문맥에 맞는 대안을 보충한다.
 * 원래 선택지의 조건·효과는 보존하고, 고정 선택 사건은 제외한다. */
function ensureThreeEventChoices(c){
  if(!c||c.fixedChoices||!Array.isArray(c.c))return c;
  const available=c.c.filter(o=>ok(o,S)).length;
  if(available>=3)return c;
  const title=Array.isArray(c.t)?c.t.join(' '):String(c.t||'');
  const hist=S.g==='hist'||['palace','tang'].includes(S.D&&S.D.key);
  const third={
    '경시대회 추천':{t:['관심 있는 친구와 준비 계획을 세워 예선부터 함께 도전한다','和感兴趣的同学制定准备计划，从预赛开始一起挑战'],r:['혼자 결과를 감당하기보다 서로 약점을 나누며 준비했다. 결과와 관계없이 배운 것이 남았다.','你们不再独自承担压力，而是互相弥补弱项。无论结果如何，都有所收获。'],fx:{dream:1,bond:1}},
    '밤샘의 대가':{t:['밀린 일을 나누고 이번 주 목표를 현실적으로 줄인다','分担积压的任务，把本周目标调整得更实际'],r:['해야 할 일을 다시 나누자 밤을 새우지 않고도 중요한 과제를 끝낼 수 있었다.','重新分配任务后，你们不必熬夜也完成了重要事项。'],fx:{hp:1,dream:1}},
    '반의 중심':{t:['친구들과 역할을 나눠 모두가 참여할 수 있게 한다','和同学分工，让每个人都能参与'],r:['한 사람이 무대를 이끄는 대신 반 전체가 함께 준비했다.','不再由一个人承担舞台，而是全班一起准备。'],fx:{bond:1,dream:1}},
    '체육 특기 제안':{t:['일정 기간 훈련을 체험한 뒤 진학 계획과 함께 결정한다','先体验一段时间训练，再结合升学计划作决定'],r:['직접 경험해 보니 운동의 가능성과 공부에 필요한 시간이 모두 보였다.','亲自体验后，你看清了体育发展的可能，也看清了学习所需的时间。'],fx:{hp:1,dream:1}},
    '무리한 운동':{t:['코치에게 통증을 알리고 훈련 강도를 조정한다','把疼痛情况告诉教练，调整训练强度'],r:['무리한 훈련을 멈추고 회복 계획을 세웠다. 잠시 뒤처져도 오래 운동하려면 필요한 선택이었다.','你停止了过量训练并制定恢复计划。即使暂时落后，这也是为了走得更远。'],fx:{hp:1}},
    '캠퍼스 대출의 유혹':{t:['학교 상담 창구에 계약 조건을 보여 주고 피해 사례를 확인한다','把合同拿给学校咨询窗口，核实风险与受害案例'],r:['이자와 연체 조건을 확인한 뒤 서명하지 않았다. 급한 돈보다 더 큰 빚을 피했다.','核实利息和逾期条款后，你没有签字，避免了比眼前缺钱更大的债务。'],fx:{dream:1,bond:1}},
    '학회 발표 기회':{t:['지도교수에게 초안을 검토받고 발표 범위를 분명히 한다','请导师审阅初稿，并明确自己的报告范围'],r:['발표의 초점이 또렷해졌다. 공동 발표자와도 기여한 부분을 미리 합의했다.','报告重点变得清晰，你也提前和合作者确认了各自的贡献。'],fx:{dream:1,bond:1}},
    '동아리와 학점 사이':{t:['회장직은 유지하되 실무를 나누고 시험 기간에는 활동을 줄인다','保留社长职务，但分担事务并在考试周减少活动'],r:['모든 일을 직접 맡지 않기로 했다. 동아리도 학업도 지속할 수 있는 선을 찾았다.','你不再事事亲力亲为，找到了兼顾社团与学业的可持续方式。'],fx:{bond:1,hp:1}},
    '기숙사 축제의 주인공':{t:['무대 진행과 기록을 친구들과 나눠 맡는다','和室友分担舞台执行与活动记录'],r:['각자 잘하는 일을 맡으니 축제 준비가 한결 수월해졌다.','每个人负责擅长的部分，节庆筹备顺利了许多。'],fx:{bond:1,dream:1}},
    '너무 많은 약속':{t:['중요한 약속 하나를 지키고 나머지는 솔직히 일정을 다시 잡는다','先兑现一项重要约定，其余的坦诚改期'],r:['모두에게 맞추려다 지치는 대신, 가능한 시간을 분명히 전했다.','你没有为了满足所有人而耗尽自己，而是明确说明了能安排的时间。'],fx:{hp:1,bond:1}},
    '교내 체육대회':{t:['경기 운영과 응원을 함께 맡아 팀 전체를 돕는다','协助赛事组织与助威，支持整个队伍'],r:['직접 뛰지 않아도 팀에 기여할 방법은 있었다. 친구들은 네가 맡은 역할을 기억했다.','即使不上场，也有支持团队的方式。朋友们记住了你的付出。'],fx:{bond:1}},
    '무리한 다이어트·운동':{t:['보건 교사나 의료진에게 상담하고 건강한 목표를 다시 세운다','向校医或专业人员咨询，重新制定健康目标'],r:['체중보다 몸 상태를 먼저 살피기로 했다. 식사와 운동을 무리하지 않는 방식으로 바꿨다.','你决定先关注身体状态，而不是体重，并调整饮食与运动方式。'],fx:{hp:2}},
    '건강한 생활 리듬':{t:['주중 하루는 함께 움직이고 나머지 시간은 각자 회복에 쓴다','每周选一天一起活动，其余时间各自休息恢复'],r:['함께하는 시간과 혼자 쉬는 시간이 모두 필요하다는 데 뜻을 모았다.','你们达成共识：共同活动和独处休息都不可缺少。'],fx:{hp:1,bond:1}},
    '무리해도 괜찮다는 착각':{t:['상사에게 우선순위를 확인하고 기한을 재협상한다','向上司确认优先级，重新协商截止时间'],r:['모든 일을 동시에 끝내려 하지 않자 실수가 줄었다. 업무 범위도 현실적으로 정리됐다.','不再试图同时完成所有任务后，失误减少，工作范围也更合理。'],fx:{hp:1,dream:1}},
    '첫 목돈을 모으다':{t:['일부를 자기 교육이나 자격 취득에 투자한다','拿出一部分用于自己的学习或资格培训'],r:['당장의 소비는 줄었지만 다음 선택지를 넓힐 기술을 얻었다.','虽然减少了眼前消费，却获得了拓宽未来选择的技能。'],fx:{dream:2,money:-1}},
    '돈이 생기자 늘어나는 부탁':{t:['필요한 사정을 함께 확인하고 감당 가능한 범위만 돕는다','先了解对方的实际困难，只在自己承受得起的范围内帮忙'],r:['무조건 거절하거나 무리하게 내어 주는 대신, 가능한 도움의 범위를 분명히 했다.','你没有一味拒绝，也没有勉强自己，而是明确了能够提供的帮助。'],fx:{bond:1,money:-1}},
    '새로운 기회를 잡다':{t:['작은 과제를 먼저 맡아 적성과 조직의 지원을 확인한다','先接手一个小项目，确认是否适合自己以及团队支持是否到位'],r:['작게 시작하니 위험을 줄이면서 새 업무의 가능성을 확인할 수 있었다.','从小处着手，既降低了风险，也验证了新工作的可能性。'],fx:{dream:1,hp:1}},
    '안정에 안주하고 싶은 마음':{t:['현재 생활을 지키면서 부담 없는 도전을 하나 병행한다','在维持现有生活的同时，尝试一项负担不大的新挑战'],r:['안정을 버리지 않고도 조금씩 앞으로 나아갈 수 있다는 걸 알았다.','你发现，不必放弃稳定，也能一点点向前走。'],fx:{dream:1,hp:1}},
    '함께 버틴 동료들':{t:['힘들었던 시기를 돌아보고 서로에게 필요한 도움을 묻는다','回顾一起熬过的日子，询问彼此现在需要什么帮助'],r:['추억만 나누던 모임이 서로의 현재를 돌보는 관계로 이어졌다.','聚会不再只是回忆过去，也让你们开始关心彼此的近况。'],fx:{bond:2}},
    '관계가 넓어지며 생긴 피로':{t:['연락 빈도를 조정하되 중요한 관계에는 먼저 마음을 전한다','调整联系频率，但主动向重要的人表达心意'],r:['모든 연락에 즉시 답하지 않아도 관계가 끝나는 것은 아니었다. 소중한 사람과는 오히려 대화가 깊어졌다.','你发现不必立刻回复每条消息，关系也不会因此结束；重要的人反而聊得更深了。'],fx:{hp:1,bond:1}},
    '무대가 열리다':{t:['작은 역할부터 맡아 무대 경험을 쌓는다','先从小角色做起，积累舞台经验'],r:['주인공은 아니었지만 준비 과정에서 자신에게 맞는 역할을 발견했다.','你虽不是主角，却在准备过程中找到了适合自己的位置。'],fx:{dream:1,bond:1}},
    '모두가 모인 밤':{t:['서로의 관심사를 모아 다음에 함께할 작은 모임을 기획한다','整理大家的兴趣，策划下一次小型聚会'],r:['당장 큰일을 벌이기보다 정기적으로 만날 이유가 생겼다.','你们没有急着做大事，而是有了定期相聚的理由。'],fx:{bond:2}},
    '베이징 마라톤':{t:['급수와 응원 지점을 맡아 참가자들의 완주를 돕는다','负责补给和沿途助威，帮助参赛者完成比赛'],r:['결승선을 통과한 친구들은 네가 건넨 물과 응원을 오래 기억했다.','冲过终点的朋友们，久久记得你递来的水和鼓励。'],fx:{bond:1,hp:1}},
    '과신의 대가':{t:['의료진의 지시에 따라 회복하고 업무 복귀 시점을 조정한다','遵从医嘱恢复，并调整复工时间'],r:['회복을 서두르지 않기로 했다. 몸이 나아진 뒤에도 무리하지 않을 기준을 세웠다.','你不再急于恢复工作，并为康复后避免过劳设定了标准。'],fx:{hp:2,dream:-1}},
    '전교 1등':{t:['서로 모르는 과목을 가르쳐 주며 함께 공부한다','互相讲解不擅长的科目，一起学习'],r:['경쟁하던 사이에 협력이 생겼다. 성적뿐 아니라 서로를 이해하는 폭도 넓어졌다.','竞争关系变成了合作。你们不仅提升了成绩，也更理解彼此。'],fx:{dream:1,bond:1}},
    '1등의 무게':{t:['믿을 만한 친구나 선생님에게 부담을 털어놓는다','向信任的朋友或老师倾诉压力'],r:['혼자 버티던 부담을 나누자 숨 돌릴 틈이 생겼다.','把独自承受的压力说出来后，你终于有了喘息的空间。'],fx:{hp:1,bond:1}},
    '작은 무대':{t:['함께 준비한 친구들의 공을 먼저 소개한다','先介绍并感谢一起准备的同学'],r:['당신의 소감은 짧았지만, 무대를 함께 만든 사람들의 이름이 오래 남았다.','你的发言很简短，却让共同完成舞台的人们被记住了。'],fx:{bond:2}},
    '꿈과 현실':{t:['정해진 기간만큼 꿈을 시험해 보고 결과에 따라 다시 판단한다','给梦想设定一段试行期限，再根据结果重新判断'],r:['꿈을 포기하지도 무기한 미루지도 않았다. 확인할 기준과 다시 결정할 날짜가 생겼다.','你既没有放弃梦想，也没有无限期拖延，而是设定了检验标准和重新决定的日期。'],fx:{dream:1,hp:1}},
    '모두의 생일 파티':{t:['준비가 서툰 친구를 도와 파티를 함께 마무리한다','帮助不擅长筹备的朋友，一起完成派对'],r:['사진 한 장보다 준비 과정에서 서로 도운 일이 더 오래 기억에 남았다.','比起一张合照，筹备时互相帮助的经历更令人难忘。'],fx:{bond:1}},
    '모두의 해결사':{t:['도울 일을 정해 맡고 나머지는 당사자가 직접 해결하도록 한다','明确自己能帮的部分，其余让当事人自己处理'],r:['도움을 끊지는 않되 모든 책임을 떠안지도 않았다. 주변 사람들도 각자의 몫을 맡기 시작했다.','你没有停止帮助，却也不再承担所有责任。身边的人开始各自负责。'],fx:{bond:1,hp:1}},
    '봄날의 오후':{t:['먼저 말을 걸고 함께 쉬거나 산책할지 상대의 뜻을 묻는다','主动搭话，询问对方想一起休息还是散步'],r:['상대의 기분을 확인한 뒤 잠깐 함께 시간을 보냈다. 부담 없는 대화가 이어졌다.','确认对方的心情后，你们一起待了一会儿，聊得轻松自然。'],fx:{bond:1,hp:1}},
    '들뜬 마음':{t:['장난이 지나쳤던 이유를 설명하고 다음부터 지킬 선을 약속한다','解释玩笑为何过了火，并约定以后注意分寸'],r:['사과에 설명과 약속이 더해지자 오해가 풀렸다. 관계도 한결 편안해졌다.','道歉之外，你也解释了原因并作出承诺，误会逐渐解开，关系轻松了许多。'],fx:{bond:1,dream:1}},
    '응급실에서의 재회':{t:['진료가 끝난 뒤 서로 괜찮을 때 따로 이야기하자고 제안한다','提议等诊疗结束、双方都方便时再单独谈谈'],r:['진료 중에는 환자와 의료진의 거리를 지켰다. 다만 끝난 뒤 대화를 나눌 약속은 남았다.','诊疗期间，你们保持了病人与医护人员的界限，但约好了之后再谈。'],fx:{hp:1,bond:1}},
    '10년 전 타임캡슐':{t:['오늘의 짧은 편지를 새로 넣고 다음 약속을 남긴다','放入一封写给今天的短笺，并留下下次开启的约定'],r:['과거의 자신에게 답하는 대신 지금의 마음을 기록했다. 다음에 열 때는 또 다른 이야기가 쌓여 있을 것이다.','你没有只回答过去的自己，而是记录了此刻的心情。下次打开时，又会多一段新的故事。'],fx:{dream:1,bond:1}}
  };
  const key=Object.keys(third).find(k=>title.includes(k));
  if(!key)return c;
  const option={...third[key],fx:{...(third[key].fx||{})}};
  const validStats=new Set((S.D.stats||[]).map(x=>x[0]));
  for(const stat of Object.keys(option.fx||{}))if(!validStats.has(stat))delete option.fx[stat];
  if(!Object.keys(option.fx||{}).length){const fallback=hist?'wit':validStats.has('dream')?'dream':(S.D.stats||[])[0]?.[0];if(fallback)option.fx={[fallback]:1}}
  c.c.push({...option});
  if(c.pool)c.pool=Math.max(3,Math.min(4,Number(c.pool)||3));
  return c;
}
function show(c){
  if(c&&c.x===undefined){console.error('[장면 본문 없음] id='+(c.id||(c.t&&c.t[0])||'?'));c={...c,x:[]}} /* 본문이 빠진 장면도 멈추지 않게 한다 */
  if(c&&c.x!==undefined&&!Array.isArray(c.x)){ /* 본문이 배열이 아닌 장면도 멈추지 않게 맞추고, 어느 장면인지 오류 목록에 남긴다 */
    const bad=c.x;let fixed=[];
    try{const v=typeof bad==='function'?bad(S):bad;fixed=Array.isArray(v)?v:v==null?[]:[typeof v==='string'?[v,v]:v]}catch(e){fixed=[]}
    if(typeof bad!=='function')console.error('[장면 본문 형식 오류] id='+(c.id||'?')+' · x='+typeof bad);c={...c,x:fixed};
  }
  if(typeof c.c==='function')c={...c,c:c.c(S)}; /* 선택지가 함수인 장면(연인 이름 등을 넣는 경우)은 여기서 풀어 둔다 */
  if(curP(S)&&c.k!=='fall'){const cc=susAvoid(c.c);if(cc!==c.c)c={...c,c:cc}}
  const fk=fallK(S);if(fk&&c.k!=='fall'&&!c.c.some(o=>o.run===toPart2))c={...c,c:fallAdjust(c.c,fk),fallN:fk};
  c=ensureThreeEventChoices(c);
  RELUI.mark(S,[...(c.meet||[]),...(val(c.whoF,S)||[])]);
  for(const k in S.rel)syncOne(S.rel[k]);
  if(!c.k&&S.D.slow){if(typeof modernLifePeriodEnd==='function')modernLifePeriodEnd(S,'complete');syncMoney(S);S.anc++;S.gain={};S.dN=0;neglect();{const dk=S.D.death;if(dk in S.v&&S.v[dk]<3)S.v[dk]++}if(S.coldWar&&curP(S)){let g=3;if(!isHistG(S)){g=Math.max(0,3-(S.coldN||0));S.coldN=(S.coldN||0)+1}if(g)addRelPts(S,curP(S),-g)}else S.coldN=0}
  const opts=poolPick(c,c.c.map((o,j)=>[o,j]).filter(([o])=>ok(o,S)));
  /* 연인이 있으면 바람이 아닌, 고를 수 있는 선택지를 반드시 하나 남긴다 */
  const safe=o=>ok(o,S)&&!reqFail(o)&&!cheatWarn(o,S);
  if(curP(S)&&!opts.some(([o])=>safe(o))){
    let j=c.c.findIndex(safe);
    if(j<0){c={...c,c:[...c.c,{t:['정중히 선을 긋고 거리를 둔다','礼貌地划清界限，保持距离'],nosus:1,trust:1,r:['"만나는 사람이 있어." 짧게 말하고 돌아섰다.','“我有对象了。”你简短地说完就转身走了。']}]};j=c.c.length-1}
    opts.push([c.c[j],j]);
  }
  opts.forEach(([o,j])=>{if(!reqFail(o)&&!SEEN[skey(c,j)])SEEN[skey(c,j)]=1});saveSeen();
  S.focus=new Set([...(c.meet||[]),...opts.flatMap(([o])=>Object.keys(o.rel||{}).filter(k=>val(o.rel[k],S)))].filter(k=>S.rel[k]));
  const chips=o=>{let ps=Object.keys(o.rel||{}).filter(k=>val(o.rel[k],S)).map(k=>S.D.people.find(p=>p.id===k));if(!ps.length&&(c.meet||[]).length){const rk=new Set([...Object.values(typeof RAKE!=='undefined'?RAKE:{}).map(r=>r&&r.id),...(typeof RAKE_RIVAL!=='undefined'?Object.values(RAKE_RIVAL).flat():[])]);ps=c.meet.filter(k=>rk.has(k)).map(k=>S.D.people.find(p=>p.id===k))}ps=ps.filter(Boolean);
    const a=[];const cw=cheatWarn(o,S);if(cw){const V=NM(S,cw);a.push(`<span class="chip warn">⚠ 外遇 · ${V[1]}<span class="ko i" style="color:inherit">바람 · 연인 ${V[0]}</span></span>`);const tg=cheatTarget(o,S,cw);if(tg){const W=NM(S,tg);a.push(`<span class="chip warn">💔 外遇对象 · ${W[1]}<span class="ko i" style="color:inherit">바람 상대 ${W[0]}</span></span>`)}}{const sc=susChip(o);if(sc)a.push(sc)}if((o.set||[]).some(f=>f==='stay_zong'||f.startsWith('over_')&&f!=='over_debt'))a.push('<span class="chip warn">⚠ 不可挽回的选择<span class="ko i" style="color:inherit">돌이킬 수 없는 선택 · 인생이 끝나요</span></span>');if(o.o&&!o.obg)a.push(`<span class="chip home">${S.D.key==='palace'?'家世专属':'家乡专属'}<span class="ko i" style="color:#fff">출신 전용</span></span>`);
    if(ps.length)a.push(`<span class="who">${ps.map(p=>{const n=val(p.n,S),im=imgOk(val(p.img,S));return `<span class="mini">${im?`<img src="${IMGDIR}/${im}.jpg" alt="">`:`<i>${n[1].slice(-2,-1)||n[1][0]}</i>`}${n[1]}</span>`}).join('')}</span>`);
    return a.length?`<span class="chips">${a.join('')}</span>`:''};
  const cnt=opts.length,gridCls=cnt<=1?'n-1':cnt===2?'n-2':cnt===3?'n-3':cnt===4?'n-4':cnt<=6?'n-6':'n-many';
  const hasWarn=!!c.fallN;
  layout(`${head(c)}
   <div class="play-meta">
     ${hasWarn?`<div class="hist fallnote"><b>${FL(c.fallN,'loc')[1]}<span class="ko i">${FL(c.fallN,'loc')[0]}에서</span></b>${L(FL(c.fallN,'line'))}</div>`:''}
     <details class="hist play-hist" ${c.k==='stat'?'open':''}>
       <summary><b>${c.kl?c.kl[0]+'<span class="ko i">'+c.kl[1]+'</span>':c.k==='culture'?'文化点滴 · 중국 문화':c.k==='event'?'人际事件 · 관계 사건':'历史事件 · 실제 사건'}</b><span class="hist-toggle">배경 보기 ▾</span></summary>
       <div class="hist-body">${L(c.h)}</div>
     </details>
   </div>
   <div class="story play-story">${c.x.map(P).join('')}</div>
   ${c.video?`<div class="vid-box"><button type="button" class="btn vid-btn" id="vidBtn">▶ 원본 영상 보기·듣기 <span class="ko i">${c.video.title||''}</span></button><div id="vidSlot"></div><div class="vid-src">출처: ${c.video.credit||'Bilibili'} · 빌리빌리 공식 플레이어로 재생됩니다 (인터넷 필요)</div>${c.voice?'<button type="button" class="btn vid-btn" id="voiceBtn" style="margin-top:8px">🔊 새로 쓴 대사 음성으로 듣기 <span class="ko i">기기 내장 중국어 음성(두 사람 목소리 구분)</span></button>':''}</div>`:''}
   ${cnt===1&&c.c.length===1&&!reqFail(opts[0][0])?'<div class="unavoid">⚠ 不可避免 · 피할 수 없는 일<span class="ko i">이 사건은 선택지가 하나뿐이에요. 어쩔 수 없이 겪어야 하는 일입니다.</span></div>':''}
   <div class="choices play-choices ${gridCls}">${opts.map(([o,j])=>{const lk=reqFail(o),sk=LAST_PICK[skey(c,'')]===j;return `<button class="choice${lk?' locked':''}${o.gold?' gold':''}" data-j="${j}" type="button"${lk?' disabled aria-disabled="true"':''}>${o.gold&&!lk?'<span class="goldt">✦ 文化选项<span class="ko i">중국 문화를 알아서 열린 선택지</span></span>':''}<div class="ch-main">${L(ctext(o))}</div>${o.obg?obgCard(o):''}${lk?`<span class="lockr">🔒 ${lk[1]}<span class="ko i">${lk[0]}</span></span>`:''}${chips(o)}${sk&&!lk?'<span class="seen">✓ 上次选的<span class="ko i">직전에 고른 선택</span></span>':''}</button>`}).join('')}</div>`);
  app.querySelectorAll('.choice:not(.locked)').forEach(b=>b.onclick=()=>choose(c,c.c[+b.dataset.j]));
  {const vb=document.getElementById('vidBtn');if(vb&&c.video)vb.onclick=()=>{const sl=document.getElementById('vidSlot');if(sl.firstChild){sl.innerHTML='';vb.firstChild.textContent='▶ 원본 영상 보기·듣기 ';return}
    sl.innerHTML=`<iframe src="https://player.bilibili.com/player.html?bvid=${c.video.bvid}&page=1&autoplay=1&danmaku=0&high_quality=1" title="Bilibili" allowfullscreen scrolling="no" frameborder="0" sandbox="allow-scripts allow-same-origin allow-popups" style="width:100%;aspect-ratio:16/9;border:0;border-radius:10px;margin-top:8px"></iframe>`;vb.firstChild.textContent='■ 영상 닫기 '}}
  {const vo=document.getElementById('voiceBtn');if(vo&&c.voice)vo.onclick=()=>{const ss=window.speechSynthesis;if(!ss){alert('이 브라우저는 음성 재생을 지원하지 않아요.');return}
    if(ss.speaking){ss.cancel();return}
    const vs=ss.getVoices().filter(v=>/^zh/i.test(v.lang)),fv=vs.find(v=>/xiaoxiao|xiaoyi|female|婷|ting|mei/i.test(v.name))||vs[0],mv=vs.find(v=>/yunxi|yunyang|male|kang|yunjian/i.test(v.name)&&v!==fv)||vs.find(v=>v!==fv)||fv;
    c.voice.forEach(l=>{const u=new SpeechSynthesisUtterance(l.zh);u.lang='zh-CN';const v=l.w==='f'?fv:mv;if(v)u.voice=v;u.pitch=Math.min(2,l.p||(l.w==='f'?1.25:0.8));u.rate=Math.min(2,l.r||1);u.volume=1;ss.speak(u)})}}
  introPop(c);
  scrollTo(0,0);
}
function dead(){return S.v[S.D.death]<=0||[...S.f].some(k=>k.startsWith('over_'))}
/* 다음 단계까지 필요한 상승량: 5까지는 1, 5→6은 2, 6→7은 4, 7→8은 6, 8→9는 9, 9→10은 12. 모은 만큼은 S.soft 에 남는다.
 * 현대극 꿈·연애와 시대극 총애·지략·권세(목숨·안위 제외)에 함께 쓴다 */
const softCost=v=>v>=9?12:v>=8?9:v>=7?6:v>=6?4:v>=5?2:1;
function softGain(s,k,d){s.soft=s.soft||{};let v=s.v[k],p=(Number(s.soft[k])||0)+d,g=0;while(v<10&&p>=softCost(v)){p-=softCost(v);v++;g++}s.soft[k]=v>=10?0:p;return g}
function choose(c,o){
  HOLD=null;if(S.evId){markEvSeen(S.evId);S.evId=null}
  // 선택 효과가 관계·연인 상태를 바꾸기 전에 모든 선택지 문구를 보존한다.
  const choiceHistory=c.c.map((opt,idx)=>({idx,t:ctext(opt),o:opt.o||null}));
  S._chg={};
  const t=ctext(o),r0=cheatText(o,S),fx=[],cards=[];let r=r0||val(o.r,S);
  S.lastRel={};S.focus=new Set();S._cwNow=null;const cw=cheatWarn(o,S);
  
/* 현대극: '돈'은 현금에서 계산한다. 현금 효과가 없는 기존 money 효과만 현금으로 환산한다. */
  if(S.g==='modern'&&!(o.fx&&'cash' in o.fx)){
    const d=(val(o.fx&&o.fx.money,S)||0)*CASH_PER_MONEY[STAGE(S)];
    if(d){S.cash=(Number(S.cash)||0)+d;fx.push(`<span class="${d>0?'up':'down'}">现金 ${d>0?'+':''}${d.toLocaleString('ko-KR')} ${S.cashUnit||''}<span class="ko i">현금 ${d>0?'+':''}${d.toLocaleString('ko-KR')}</span></span>`)}
  }
for(const k in (o.fx||{})){
    let d=val(o.fx[k],S);
    if(!d)continue;

    // 별도 현금 시스템: 기존 money 능력치와 분리
    if(k==='cash'){
      S.cash=(Number(S.cash)||0)+d;
      fx.push(`<span class="${d>0?'up':'down'}">现金 ${d>0?'+':''}${d.toLocaleString('ko-KR')} ${S.cashUnit||''}<span class="ko i">현금 ${d>0?'+':''}${d.toLocaleString('ko-KR')}</span></span>`);
      continue;
    }

    // 현대극의 돈 수치는 모든 시기에서 현금으로부터 계산하므로 직접 가감하지 않는다.
    if(k==='money'&&S.g==='modern')continue;

    // 기존 능력치 처리: 원래 로직 유지
    if(applyHistoricalEconomyEffect(k,d,S,fx))continue;
    if(!(k in S.v))continue;
    /* 높을수록 천천히 오른다(softCost 참고). 체력·목숨은 바로 회복되고, 현대극의 돈은 현금에서 계산한다 */
    if(d>0&&k!==S.D.death){
      const g=softGain(S,k,d);
      if(!g){if(S.v[k]<10){const st=S.D.stats.find(x=>x[0]===k),c=softCost(S.v[k]);fx.push(`<span class="up" style="opacity:.7">${st[2]} ↗ ${S.soft[k]}/${c}<span class="ko i">${st[1]}이 조금 쌓였어요</span></span>`.replace(st[1]+'이',st[1]+josa(st[1],'이')))}continue}
      d=g;
    }
    if(!d)continue;
    S.v[k]=clamp(S.v[k]+d);
    const st=S.D.stats.find(x=>x[0]===k);
    fx.push(`<span class="${d>0?'up':'down'}">${st[2]} ${d>0?'+':''}${d}<span class="ko i">${st[1]}</span></span>`);
}
  if(typeof modernLifeCashFloor==='function')modernLifeCashFloor(S,fx);
  if(typeof debtRefresh==='function')setTimeout(debtRefresh,0);
  {const d=syncMoney(S);if(d){const st=S.D.stats.find(x=>x[0]==='money');fx.push(`<span class="${d>0?'up':'down'}">${st[2]} ${d>0?'+':''}${d}<span class="ko i">${st[1]}</span></span>`)}}

  S.maxRun=S.maxRun||{};S.peakTier=S.peakTier||{};S.runAnc=S.runAnc||{};for(const[k]of S.D.stats){if(S.v[k]>=10){if(S.runAnc[k]!==S.anc){S.runAnc[k]=S.anc;S.maxRun[k]=(S.maxRun[k]||0)+1}}else{S.maxRun[k]=0;S.peakTier[k]=0}}
  {const dk=S.D.death,part=S.g==='modern'?'m':GK(S);S.rescued=S.rescued||{};
   if(dk in S.v&&S.v[dk]<=0&&!S.rescued[part]&&![...S.f].some(f=>f.startsWith('over_'))){S.rescued[part]=1;S.v[dk]=3;S.D.stats.forEach(([k])=>{if(k!==dk&&S.v[k]>1)S.v[k]--});
    const M=S.g==='modern',st=M?mStage(S):null;
    const txt=M?(st==='hs'||st==='uni'?['쓰러져 응급실에 실려 갔다. 의사의 말에 한 학기를 쉬기로 했다. 몸을 되찾았지만, 그동안 쌓아 둔 것들이 조금씩 흩어졌다.','你晕倒被送进了急诊。听了医生的话，休学了一学期。身体养回来了，攒下的东西却散了一些。']:['회의실에서 쓰러져 응급실에 실려 갔다. "한 달은 무조건 쉬세요." 일도 사람도 한동안 손을 놓아야 했다.','你在会议室晕倒，被送进急诊。“必须休息一个月。”工作和人情，都只能放一阵了。']):['숨이 끊이질 직전, 누군가 몰래 약을 먹이고 이불을 덮어 주었다. 깨어나 보니 열흘이 지나 있었다. 목숨은 건졌지만, 그사이 많은 것이 바뀌어 있었다.','就在快断气时，有人偷偷给你喂了药、盖上了被子。醒来已过了十天。命是捡回来了，可这些日子里，很多事都变了。'];
    fx.push(`<span class="down">九死一生<span class="ko i">구사일생 · 한 번뿐인 기회</span></span>`);S.rescueTxt=txt}}
  {const j=c.c.indexOf(o);if(j>=0){SEEN[skey(c,j)]=2;saveSeen();LAST_PICK[skey(c,'')]=j;try{localStorage.setItem('cnlife_last',JSON.stringify(LAST_PICK))}catch(e){}}}
  if(o.cul&&S.D.slow){S.cul=Math.min(10,(S.cul||0)+o.cul);fx.push(`<span class="up">文化理解 +${o.cul}<span class="ko i">문화 이해</span></span>`)}
  const obgH=o.obg?`<div class="cnote obg"><b>地域背景<span class="ko i">출신 배경 · ${(oName(o.o)||['',''])[0]}</span></b>${L(o.obg)}</div>`:'';
  let noteH='';if(o.note){S.notes.push({t:c.t,n:o.note,ok:!!o.cul});noteH=`<div class="cnote ${o.cul?'ok':'ng'}"><b>${o.cul?'文化笔记':'文化提示'}<span class="ko i">${o.cul?'문화 노트 · 도감에 기록':'알아 두면 좋은 풍습'}</span></b>${L(o.note)}</div>`}
  const preL={};for(const k in (o.rel||{})){const p=S.D.people.find(x=>x.id===k);if(p&&S.rel[k])preL[k]=relLabel(p,S.rel[k])}
  const ptOf=R=>S.D.slow?(R.pt??R.v*10):R.v,prePt={},preSus=curP(S)?(susSync(S),{t:S.susT||0,m:S.susM||0}):null;
  S.D.people.forEach(p=>{const R=S.rel[p.id];if(R&&R.met&&!(o.rel&&p.id in o.rel))prePt[p.id]={pt:ptOf(R),l:relLabel(p,R)}});
  const preMet=new Set(Object.keys(S.rel).filter(k=>S.rel[k].met));
  const preP=curP(S);
  (o.set||[]).forEach(f=>S.f.add(f));if((o.set||[]).some(f=>FALL[f]))S.fallAnc=S.anc;S._cw=cw;if(o.run)o.run(S);S._cw=null;
  /* 확률로 갈리는 결과(s._rr 등)는 run 에서 정해지므로, 그 값을 읽는 결과 문장은 run 뒤에 다시 만든다 */
  if(!r0&&o.run&&typeof o.r==='function'&&/\b\w+\._\w/.test(o.r.toString()))r=val(o.r,S)||r;
  if(typeof syncStoryJob==='function')syncStoryJob(S);if(c._lifePeriodAction&&S.g==='modern'&&S.dN>=2&&typeof modernLifePeriodEnd==='function')modernLifePeriodEnd(S,'complete',fx);
  /* 약혼·결혼한 상대를 기록 (호칭 표시용) */
  if((o.set||[]).includes('engaged')&&curP(S)&&S.spouse!==curP(S))S.fiance=curP(S);
  if((o.set||[]).includes('married_ok')&&curP(S)){S.spouse=curP(S);S.fiance=null}

// 시대 전환 이후 적용할 경제 효과
for(const k in (o.postRunFx||{})){
  if(!k.startsWith('econ_'))continue;
  const d=val(o.postRunFx[k],S);
  if(!d)continue;
  applyHistoricalEconomyEffect(k,d,S,fx);
}
  if(typeof syncDebt==='function'){if(!c.k)histPeriodSettle(S,fx);syncDebt(S)}
  for(const k in (o.rel||{})){const d=val(o.rel[k],S);if(!d)continue;const R0=S.rel[k],p=S.D.people.find(x=>x.id===k);
    const before=preL[k]||relLabel(p,R0);const dd=relApply(c,o,k,d);R0.met=true;S.lastRel[k]=dd;S.peak[k]=Math.max(S.peak[k]||0,R0.v);const after=relLabel(p,R0);cards.push([p,dd,before,after,d]);
    {if(d>0&&typeof COWORK!=='undefined'&&COWORK.includes(k)&&typeof workOnly==='function'&&!workOnly(o,k,S)){S.privCow=S.privCow||{};S.privCow[k]=1}const romish=o.rom||o.flirt||o.spark;S.romT=S.romT||[];if(!o.nj&&romish&&d>0&&!curP(S)&&R0.v>=1&&closeOnes(S).some(x=>x!==k)){S.jeal++;S._ja=0;cards.push(['jeal'])}if(romish&&d>0&&!S.romT.includes(k))S.romT.push(k)}}
  /* 썸·호감이 깊은 인연이 둘 이상이면 질투 수치가 뜬다 */
  {const two=closeOnes(S).length>=2;if(two&&!S.jeal){S.jeal=1;S._ja=1;cards.push(['jeal'])}else if(!two&&S.jeal===1&&S._ja){S.jeal=0;S._ja=0}} /* 선택지로 쌓은 질투는 자동 규칙이 지우지 않는다 */
  if(cw){const ow=cheatTarget(o,S,cw);S._cwNow=ow;S.cheat=(S.cheat||0)+1;S.cheatTot=(S.cheatTot||0)+1;S.cheatAt=S.log.length;if(!(S.cheat>1))S.affSet=[];S.affSet=[...new Set([...(S.affSet||[]),ow])];S.betrayed=cw;S.cheatWith=ow;S.affairOn=typeof STAGE==='function'&&STAGE(S)==='hs'; /* 고등학생 때 시작한 바람은 대학에서도 그대로 이어진다 */if(!isHistG(S))(S.betrayLog=S.betrayLog||[]).push({id:cw,with:ow,by:'player'});S.rel[cw].v=Math.max(-3,S.rel[cw].v-1);cards.push(['cheat',cw])}
  for(const id in prePt){const R=S.rel[id],p=S.D.people.find(x=>x.id===id),pre=prePt[id];if(!R||R.gone)continue;const diff=ptOf(R)-pre.pt,l=relLabel(p,R);
    if(diff||l[1]!==pre.l[1]){S.lastRel[id]=(S.lastRel[id]||0)+diff;cards.push([p,diff,pre.l,l,Math.sign(diff)])}}
  RELUI.mark(S,[...cards.filter(x=>typeof x[0]==='object').map(x=>x[0].id),...(o.run===toPart2?[]:Object.keys(S.rel).filter(k=>S.rel[k].met&&!preMet.has(k)))]);
  (c.gone||[]).forEach(id=>S.rel[id].gone=true);
  const susH=susApply(o,c,preSus).join('');
  const sceneKey = c.id || c.t[0];
  const chosenIdx = c.c.indexOf(o);
  if (chosenIdx >= 0) {
    recordChoiceAnalytics(S.D.key || S.g, sceneKey, chosenIdx);
  }
  const le={y:c.y,t:c.t,h:c.h,c:t,r,loc:S.loc,k:c.k||'',sceneId:sceneKey,choiceIdx:chosenIdx,allChoices:choiceHistory};
  {const rc=cards.filter(x=>typeof x[0]==='object'&&x[2][1]!==x[3][1]).map(x=>[x[0].id,x[2],x[3]]);if(rc.length)le.rc=rc;if(curP(S)!==preP)le.pc=curP(S)}
  S.log.push(le);
  moveLoc(c,o);
  const card=([p,d,b,a,raw])=>{if(p==='cheat'){const V=NM(S,d);return `<div class="rc down warnc"><div><b>⚠️ 外遇 · 바람<span class="ko i">인과응보 예고</span></b><div class="chg">${L([`연인 ${V[0]} 몰래 다른 사람에게 마음을 주었다. 언젠가 대가를 치르게 된다.`,`你背着恋人${V[1]}把心给了别人。总有一天要付出代价。`])}</div></div></div>`}if(p==='jeal')return `<div class="rc down"><div><b>醋意 +1<span class="ko i">질투 +1</span></b><div class="chg">${L(['여러 사람과 동시에 가까워지고 있다. 질투 수치가 쌓이면 사건이 터진다.','你同时和好几个人走得很近。醋意攒多了，迟早会出事。'])}</div><div class="big down">${S.jeal} / 3</div></div></div>`;const n=val(p.n,S);return `<div class="rc ${d>0?'up':d<0?'down':''}">${avHTML(p,96)}<div><b>${n[1]}<span class="ko i">${n[0]}</span></b>${S._cwNow&&p.id===S._cwNow?`<span class="tag neg" style="margin-left:6px">外遇对象<span class="ko i">바람 상대</span></span>`:''}<div class="chg"><span class="tag ${b[0]}">${b[1]}</span><span class="ar">→</span><span class="tag ${a[0]}">${a[1]}<span class="ko i">${a[2]}</span></span></div>${a[0]==='ex'&&b[0]!=='ex'?exNote(p.id):''}${S.D.slow?(d===0&&b[1]!==a[1]?'':(d===0?`<div class="big">好感 +0<span class="ko i">이번 시기에는 이미 충분히 가까워졌어요 (시기당 상한 ${isHistG(S)?14:8}점)</span></div>`:`<div class="big ${d>0?'up':'down'}">好感点 ${d>0?'+':''}${d}<span class="ko i">호감 ${d>0?'+':''}${d}점</span></div>`)+`<div class="pg">${L(progTxt(p.id),1)}</div>`):`<div class="big ${d>0?'up':'down'}">${d>0?'好感 +':'好感 '}${d}<span class="ko i">${d>0?'호감 상승':'호감 하락'}</span></div>`}</div></div>`};
  layout(`${head(c)}
   <div class="picked">选择 · 선택：${L(t)}</div>
   <div class="result">${L(r)}${fx.length?`<div class="fx">${fx.join('')}</div>`:''}</div>${S.rescueTxt?(()=>{const t=S.rescueTxt;S.rescueTxt=null;return `<div class="rc susc"><div><b>九死一生<span class="ko i">구사일생 · 이번 한 번만 살아남았다</span></b><div class="chg">${L(t)}</div></div></div>`})():''}${obgH}${noteH}
   ${cards.length||susH?`<div class="rcs">${cards.map(card).join('')}${susH}</div>`:''}
   <button class="btn" id="nx" type="button">${dead()?'走向结局 · 운명의 끝으로':'下一幕 · 다음 장면'}</button>
   <details class="stfold"><summary>能力与现金<span class="ko i">능력치·현금 보기</span></summary>${statsHTML()}</details>`);
  document.getElementById('nx').onclick=next;saveGame();
}
const QUOTE={tang:['…재부팅은 이렇게. 기억하죠?','……重启要这样操作，记得吗？'],family:['밥은 잘 챙겨 먹고 다니니?','吃饭了没？'],guyan:['그 쪽지, 아직 갖고 있어.','那张纸条，我还留着。'],xiabei:['그날 컵라면, 내 인생에서 제일 맛있었어.','那天的泡面，是我这辈子吃过最好吃的。'],boss:['…나쁘지 않았어요. 당신이라서.','……还不错。因为是你。'],mentor:['네가 버틴 거야. 잊지 마.','是你自己撑下来的，别忘了。'],wang:['우리 그때 컵라면, 평생 기억할 거야.','咱们那时候的泡面，我会记一辈子。'],rm:['수박 반쪽 빚진 거, 아직 안 갚았다?','那半个西瓜，你还欠着呢。'],zhao:['다음 창업도 나랑 하는 거다.','下次创业，还得跟我一起。'],fang:['당신은 내가 놓친 가장 좋은 투자였어요.','你是我错过的最好的一笔投资。'],ma:['젊은이, 달걀 하나 더 얹었다.','年轻人，多给你加了个蛋。'],lu:['다음 앨범 첫 곡은 네 얘기야.','下张专辑第一首，写的是你。'],chen:['우선순위, 잊지 마.','记住，先排优先级。'],gul:['네 이야기, 다큐 마지막 장면에 넣었어.','你的故事，我放在了片子的最后一个镜头。'],zhou:['선배 덕분에 끝까지 버텼어요.','多亏了前辈，我才坚持到最后。'],gao2:['자네 글, 계속 쓰게.','你的文章，要一直写下去。'],xuan:['다음 그림엔 네 얼굴을 그릴래.','下一幅画，我想画你。'],sui:['월세는 칼같이, 만두는 넉넉하게. 알지?','房租按时交，饺子管够，记住没？'],liu:['천천히 걸어. 베이징은 안 도망가.','慢慢走，北京跑不了。'],zheng:['어디든 배달해 줄게. 마음도.','哪儿都给你送到，心意也是。'],shen:['계약서 맨 끝까지 읽어요. 사람도요.','合同要读到最后一行，人也一样。'],han:['숫자보다, 왜 시작했는지를 잊지 마요.','别只盯着数字，别忘了你为什么出发。'],
 murong:['…살아남았구나.','……你竟然活下来了。'],alan:['새끼손가락 약속, 우리 지켰지?','勾过的小指，我们都守住了吧？'],gao:['다음 생에도 찾으러 갈게.','下辈子，我也会去找你。'],emperor:['쓸 만한 자였다.','是个可用之人。'],kou:['도는 사람에게서 멀지 않다.','道不远人。'],prince:['궁에도 바른 사람이 있었구나.','原来宫里也有正直的人。'],zong:['똑똑한 아이였지…','是个聪明孩子啊……'],chang:['그대 덕에 황손이 살았소.','多亏了你，皇孙才活了下来。'],juqu:['하서의 바람이 그대에게 안부를 전하오.','河西的风，替我问候你。'],kang:['다음 낙타 행렬에 자리 하나 비워 두겠소.','下一支驼队，给你留个位子。'],cui:['붓은 거짓말을 못 한다. 잊지 마라.','笔不会说谎，别忘了。'],tan:['짐을 내려놓았는가.','你的担子，放下了吗？'],helian:['그대가 있어 내궁이 기울지 않았소.','有你在，内宫才没有倾覆。'],suyue:['현을 고를 때마다 그대 생각이 나요.','每次调弦，都会想起你。'],xianyu:['몸부터 아끼게. 목숨은 하나뿐이니.','先顾好身子，命只有一条。'],yuan:['등은 내가 맡는다고 했지.','说过了，你的背我来守。'],mrj:['…그대를 적으로 둔 게 실수였소.','……与你为敌，是我失算。'],anu:['샛길은 아직 열려 있어요!','那条小路还开着呢！'],dugu:['배짱 있는 전령, 북방에 오거든 술 한잔하자.','有胆量的信使，来了北疆，咱们喝一杯。'],zhun:['‘바람’도 네가 보고 싶대.','风儿说，它想你了。'],luli:['…지켜 냈다.','……守住了。']};
Object.assign(QUOTE,{tcui:['우리 둘 다 장안에 이름을 남겼네.','咱们都在长安留下名字了。'],tli:['비밀을 지켜 줘서 고마웠소.','谢谢你替我守住秘密。'],manto:['돌 때는 생각하지 마. 바람이 되는 거야.','转的时候别想，你就是风。'],kzhe:['장부에 적어 둘게. 평생 갚을 빚으로.','我记在账上了，一辈子的账。'],niannu:['그대 노래는 나 다음으로 좋았어요.','你的歌，仅次于我。'],guoying:['동관의 바람, 기억하지?','还记得潼关的风吗？'],shangguan:['무대는 또 있다.','舞台还会有。'],wangpo:['깨는 늘 듬뿍 뿌려 줄게.','芝麻永远给你多撒一把。'],xuanzong:['그 비파 소리, 잊지 못하겠구나.','那琵琶声，朕忘不了。'],yang:['고마웠어요. 이제 가요.','谢谢你。走吧。'],gaolishi:['눈치 있는 사람은 오래 살지.','有眼色的人，活得长。'],wuhui:['…궁에서 살아남는 법을 알았더구나.','……你倒懂得在宫里活下去。'],linfu:['그대는 내 사람이 되었어야 했는데.','你本该做我的人。'],libai:['오늘 술은 그대가 사시오!','今天的酒你请！'],dufu:['그 밤을 시로 남겼소.','那一夜，我写成了诗。'],
 desk:['이어폰 한쪽, 아직 갖고 있어.','那只耳机，我还留着。'],rival:['다음에도 내가 이겨.','下次还是我赢。'],best:['우리 평생 단짝이다!','咱们一辈子死党！'],wenyan:['네 원고, 아직 방송실에 있어.','你的稿子还在广播站。'],chuhang:['결승선은 늘 다음에 있어.','终点线永远在下一个。'],anxi:['너 덕분에 버텼어.','多亏有你，我才撑过来。'],czhou:['네 작문, 아직 갖고 있다.','你的作文，我还留着。'],cliu:['라면 냄새, 다 알고 있었다.','泡面味，阿姨早就闻到了。'],cwang:['고추기름 한 국자 더!','再加一勺红油！'],crm:['우리 방 불, 마지막까지 켜져 있었지.','咱们宿舍的灯，一直亮到最后。'],liang:['다음 곡은 네 얘기야.','下一首歌，写的是你。'],sujin:['이번엔 네가 이겼어.','这次是你赢了。'],gushan:['연구실 열쇠, 돌려주지 마.','实验室钥匙，不用还了。']});
function mindMap(){
  const ps=RELUI.people(S).sort((a,b)=>(b.id===S.partner)-(a.id===S.partner)||Math.abs(S.rel[b.id].v)-Math.abs(S.rel[a.id].v));
  const W=1000,H=960,cx=500,cy=470,n=ps.length,two=n>9,inN=two?Math.ceil(n*0.42):n,pos={};
  ps.forEach((p,i)=>{const ring=i<inN?0:1,cnt=ring?n-inN:inN,j=ring?i-inN:i,a=-Math.PI/2+(j+(ring?.5:0))/cnt*2*Math.PI,rx=two?(ring?430:250):390,ry=two?(ring?360:240):320;pos[p.id]=[cx+rx*Math.cos(a),cy+ry*Math.sin(a)]});
  const col=v=>v>=1?'var(--pos,#1b8a66)':v<=-1?'var(--neg,#c8402e)':'var(--line)';
  const lines=ps.map(p=>{const r=S.rel[p.id],[x,y]=pos[p.id],pt=p.id===S.partner;return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="${pt?'var(--acc)':col(r.v)}" stroke-width="${pt?7:1.5+Math.abs(r.v)*1.4}" ${r.gone?'stroke-dasharray="6 6" opacity=".45"':''} stroke-linecap="round"/>`}).join('')
   +(S.links||[]).filter(([a,b])=>pos[a]&&pos[b]).map(([a,b])=>`<line x1="${pos[a][0]}" y1="${pos[a][1]}" x2="${pos[b][0]}" y2="${pos[b][1]}" stroke="#8a5cd6" stroke-width="3" stroke-dasharray="10 6"/>`).join('');
  const nodes=ps.map(p=>{const r=S.rel[p.id],[x,y]=pos[p.id],n=val(p.n,S),[c,z,k]=relLabel(p,r);return `<div class="mm-n${p.id===S.partner?' pt':''}${r.gone?' gone':''}" style="left:${x/W*100}%;top:${y/H*100}%">${avHTML(p,58)}<b>${n[1]}${p.id===S.partner?' ♥':''}</b><span class="ko">${n[0]}</span><span class="tag ${c}">${z}<span class="ko i">${k}</span></span></div>`}).join('');
  return `<div class="mm"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>${nodes}<div class="mm-me" style="left:50%;top:50%">${meHTML()}</div></div>
  <div class="mm-lg"><span><i style="background:var(--acc)"></i>伴侣 · 연인</span><span><i style="background:#1b8a66"></i>好感 · 호감</span><span><i style="background:#c8402e"></i>敌意 · 적대</span><span><i class="dash"></i>人物之间 · 인물끼리 맺어 준 인연</span><span><i class="dash g"></i>已离开 · 떠난 사람</span></div>`;
}
function routeHTML(){
  const rt=[];[...S.log,{y:'终',loc:S.loc}].forEach(l=>{if(l.loc&&(!rt.length||rt[rt.length-1].loc[1]!==l.loc[1]))rt.push({y:l.y,loc:l.loc})});
  if(!rt.length)return '';
  return `<div class="route">${rt.map((r,i)=>`${i?'<span class="arr">→</span>':''}<span class="stop"><b>${r.loc[1]}</b><span class="ko">${r.loc[0]}</span><small>${r.y}</small></span>`).join('')}</div>`;
}
/* ───────── 엔딩 메인 지도: 주요 도시·강줄기·이동 경로 표시 ───────── */
const CN_OUT=[[135,48.4],[133,45],[131,42.8],[129.5,42.4],[128,41.5],[125,40],[124,39.8],[121.6,39],[122,40.8],[119.5,39.8],[118,39.2],[117.6,38.5],[118.8,37.8],[119.5,37.2],[122.6,37.4],[120.5,36.1],[119.2,35],[120.3,34.3],[121,32.1],[121.9,31],[121.9,30.2],[121.5,28.8],[120.4,27.2],[119.5,25.5],[118,24.4],[116,22.9],[114.2,22.3],[113.4,22.2],[111,21.4],[109.7,21.5],[108,21.5],[106.7,22.6],[105.5,23.2],[103.5,22.6],[102,21.5],[101.2,21.8],[99.3,22.1],[98.5,24.1],[97.6,23.9],[98.7,27.5],[97.4,28.3],[96,29.4],[94,27.8],[92,27.8],[89,28],[86,27.9],[83,29.4],[81,30.2],[79,32.5],[78.8,34],[76,35.6],[74.5,37.3],[73.6,39.5],[75,40.4],[77,41],[80,42.2],[80.8,45],[82.5,45.3],[83,47],[85.5,47.1],[87.3,49.1],[88.5,48.5],[90.7,46],[91,45.2],[96.4,42.7],[100,42.6],[105,41.6],[107,42.4],[111,43.7],[111.5,45],[114.5,45.3],[116.5,46.4],[118,47],[118.7,47.7],[116,49.6],[117.8,49.6],[119.5,50.5],[120.5,52.5],[122.5,53.4],[125.5,53],[127,50],[130.5,48.8],[132.5,47.7]];
const CN_ISL=[[[108.6,19.2],[109.6,20.1],[111,19.6],[110.4,18.4],[109.2,18.2]],[[120.1,23],[121,25.2],[121.9,25],[120.8,22],[120.3,22.5]]];
const CN_RIVERS=[
  [[96,35],[101,34],[104,36],[106.5,38.5],[108.5,40.8],[111.2,40.5],[110.3,35.5],[113.6,34.8],[116.8,36.6],[118.8,37.8]],
  [[94,33],[99,30],[102,28.5],[104.5,29],[106.5,29.6],[111.3,30.7],[114.3,30.6],[117,30.5],[118.8,32.1],[121.6,31.3]]
];
const CN_REGIONS=[
  [[119.5,39.8],[121,42],[123,44.5],[120,47.5]],
  [[118,35],[115,34.5],[112,33.5],[110,32.5]],
  [[110,32.5],[108,29.5],[106,26.5],[105,23.5]],
  [[108,27],[112,26],[116,25.5],[119.5,25.5]],
  [[105,41.6],[106,37],[107,34],[105,31],[102,28]]
];
const CN_CITIES=[
  ['北京','베이징',[116.4,39.9]],
  ['上海','상하이',[121.5,31.2]],
  ['西安','시안(장안)',[108.94,34.26]],
  ['成都','청두',[104.07,30.67]],
  ['广州','광저우',[113.3,23.1]],
  ['哈尔滨','하얼빈',[126.6,45.8]],
  ['大同','다퉁(평성)',[113.3,40.1]]
];
const PLACE={'저장성의 작은 도시':[120.1,29.3],'하얼빈':[126.6,45.8],'서부의 산골 마을':[104.5,28.4],'상하이':[121.5,31.2],'광저우':[113.3,23.1],'이우':[120.1,29.3],'베이징':[116.4,39.9],'선전':[114.1,22.5],
 '평성':[113.3,40.1],'평성 밖 작은 진':[112.9,40.4],'평성궁':[113.3,40.1],'평성 서시':[113.2,40.0],'서산 석굴':[113.1,40.1],'과보(장강 북안)':[118.9,32.3],'북방 군진':[111.6,41.6],'궁 밖':[113.5,39.9],
 '관롱':[107.2,34.4],'장안 서시':[108.9,34.25],'강남':[120.2,30.3],'장안 악공방':[108.95,34.27],'장안':[108.94,34.26],'낙양':[112.45,34.62],'강남으로 가는 길':[114.3,30.6],'촉(蜀)':[104.07,30.67],'영무':[106.3,38.1],'동관':[110.3,34.6],'함락된 장안':[108.94,34.26],'피난길':[107.9,34.3],
 '성도':[113.6,34.75],'현성':[113.0,34.2],'고향 시내':[113.65,34.7],'성도 명문고':[113.6,34.75],'기숙 학교':[113.4,34.5],'베이징의 대학':[116.3,40.0],'성도의 대학':[113.7,34.8],'체육대학':[116.3,39.95],'대학':[114.3,30.6],'라싸':[91.1,29.65],'해외':[133,27]};
const PROV={zj:[120.2,30.3],ne:[126.6,45.8],west:[104.1,30.7],sh:[121.5,31.2]};
function placeXY(loc){let ll=PLACE[loc[0]];
  if(!ll&&/성도\(省城\)/.test(loc[0]))ll=PROV[S.p.o];
  if(!ll&&/고향/.test(loc[0]))ll=S.D.locs?PLACE[S.D.locs[S.p.o][0]]:S.g==='modern'?PLACE[S.D.origins.find(o=>o.id===S.p.o).n[0]]:PLACE['평성'];
  if(!ll)ll=S.g==='modern'?PLACE['베이징']:GK(S)==='palace'?PLACE['평성']:GK(S)==='tang'?PLACE['장안']:PLACE['성도'];
  return [(ll[0]-72)*8.2,(54-ll[1])*10]}
function mapStops(){const st=[],idx=[];S.log.forEach((l,i)=>{if(!l.loc){idx.push(st.length-1);return}const last=st[st.length-1];if(!last||last.loc[1]!==l.loc[1])st.push({y:l.y,loc:l.loc});idx.push(st.length-1)});
  const fl=S.loc;if(fl&&(!st.length||st[st.length-1].loc[1]!==fl[1]))st.push({y:'终',loc:fl});return{st,idx}}
function mapHTML(){const{st}=mapStops();if(!st.length)return'';
  const toXY=([x,y])=>`${((x-72)*8.2).toFixed(1)},${((54-y)*10).toFixed(1)}`;
  const pth=a=>a.map((pt,i)=>`${i?'L':'M'}${toXY(pt)}`).join('')+'Z';
  const linePth=a=>a.map((pt,i)=>`${i?'L':'M'}${toXY(pt)}`).join('');
  const pts=st.map(s=>placeXY(s.loc));
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),span=Math.max((x1-x0)*380/530,y1-y0);
  let vb=[85,25,405,295],k=0.82,zoom=false;
  if(span<110){zoom=true;const H=Math.max(155,span*2.2+85),W=H*530/380,cx=(x0+x1)/2,cy=(y0+y1)/2;vb=[cx-W/2,cy-H/2,W,H];k=H/380}

  const rivers=CN_RIVERS.map(r=>`<path d="${linePth(r)}" fill="none" stroke="light-dark(#93c5fd,#1e3a5f)" stroke-width="${2.2*k}" stroke-linecap="round" opacity=".65"/>`).join('');
  const regions=CN_REGIONS.map(r=>`<path d="${linePth(r)}" fill="none" stroke="var(--line)" stroke-width="${1.1*k}" stroke-dasharray="${4*k} ${4*k}" opacity=".75"/>`).join('');
  const visitedNames=new Set(st.map(s=>s.loc[1]));
  const refCities=CN_CITIES.filter(([zh])=>!visitedNames.has(zh)).map(([zh,ko,ll])=>{
    const [cx,cy]=[(ll[0]-72)*8.2,(54-ll[1])*10];
    return `<g opacity=".55"><circle cx="${cx}" cy="${cy}" r="${3*k}" fill="var(--mute)"/><text x="${cx+5*k}" y="${cy+3*k}" font-size="${10.5*k}" fill="var(--mute)" font-weight="600">${zh} <tspan font-size="${8.5*k}">(${ko})</tspan></text></g>`;
  }).join('');

  const seg=pts.slice(1).map((p,i)=>`<line class="seg on" vector-effect="non-scaling-stroke" data-i="${i+1}" x1="${pts[i][0]}" y1="${pts[i][1]}" x2="${p[0]}" y2="${p[1]}"/>`).join('');
  const dots=pts.map((p,i)=>{
    const isLast=i===pts.length-1;
    const isFirst=i===0;
    const tag=isFirst?'출발':isLast?'도착':`${i+1}`;
    return `<g class="stp on${isLast?' cur':''}" data-i="${i}">
      <circle vector-effect="non-scaling-stroke" cx="${p[0]}" cy="${p[1]}" r="${(isLast?8.5:6.5)*k}"/>
      <text x="${p[0]}" y="${p[1]+3.2*k}" text-anchor="middle" font-size="${8.5*k}" fill="#fff" stroke="none" font-weight="900">${i+1}</text>
      <text x="${p[0]+10*k}" y="${p[1]-6*k}">${st[i].loc[1]} <tspan font-size="${10*k}" fill="var(--mute)">(${st[i].loc[0]} · ${tag})</tspan></text>
    </g>`;
  }).join('');

  return `<div class="cnmap" style="margin-bottom:20px;">
    <div class="cnmap-h" style="margin-bottom:6px;">
      <b>人生足迹地图</b><span class="ko i">인생 이동 지도 · 주요 도시 및 이동 경로</span>
      <span class="cnmap-y" id="mapy">${st[0].y} → ${st[st.length-1].y}</span>
    </div>
    ${zoom?`<div class="cnmap-z">🔍 이동 범위가 좁아 해당 지역을 확대했어요 (파란 선: 황허·창장)</div>`:`<div class="cnmap-z" style="color:var(--mute);font-weight:400;">📍 번호 순서대로 이동한 도시입니다 (파란 실선: 황허·창장, 점선: 권역 경계)</div>`}
    <svg viewBox="${vb.map(v=>v.toFixed(1)).join(' ')}" style="--k:${k.toFixed(3)};max-height:420px;background:light-dark(#f8fafc,#0b131e);border-radius:12px;" role="img" aria-label="${st.map(s=>s.loc[0]).join(' → ')}">
      <path class="land" vector-effect="non-scaling-stroke" d="${pth(CN_OUT)}${CN_ISL.map(pth).join('')}"/>
      ${regions}
      ${rivers}
      ${refCities}
      ${seg}
      ${dots}
    </svg>
    <div class="cnmap-now" id="mapnow" style="margin-top:8px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
      <span>🚩 출발: <b>${st[0].loc[1]}</b>(${st[0].loc[0]}) → 🏁 도착: <b>${st[st.length-1].loc[1]}</b>(${st[st.length-1].loc[0]})</span>
      <span style="font-size:12px;color:var(--mute);font-weight:400;">총 ${st.length}개 거점 이동</span>
    </div>
  </div>`;
}
function bindMap(){
  const box=document.querySelector('.cnmap');if(!box)return;
}
function lastWords(){
  const ps=RELUI.people(S).filter(p=>!S.rel[p.id].gone&&S.rel[p.id].v>=1).sort((a,b)=>(b.id===S.partner)-(a.id===S.partner)||S.rel[b.id].v-S.rel[a.id].v);
  if(!ps.length)return `<div class="last"><div>${L(['마지막까지 곁에 남은 사람은 없었다. 그래도 당신은 끝까지 걸어왔다.','走到最后，身边没有谁。可你还是一路走了过来。'])}</div></div>`;
  const p=ps[0],n=val(p.n,S),q=QUOTE[p.id]||['고마웠어. 너를 만나서 다행이야.','谢谢你。能遇见你，真好。'];
  return `<h3>${L(['마지막 한마디','最后一句话'],1)}</h3><div class="last">${avHTML(p,80)}<div><b>${n[1]}<span class="ko i">${n[0]}</span></b><q class="zh">${q[1]}</q><span class="ko">"${q[0]}"</span></div></div>`;
}
const endKind=k=>{const K=S.D.kinds||{};const n=K.bad&&K.bad.includes(k)?['坏结局','배드 엔딩']:K.mid&&K.mid.includes(k)?['普通结局','중도 엔딩']:K.happy&&K.happy.includes(k)?['好结局','해피 엔딩']:null;const tot=K.bad?K.bad.length+K.mid.length+K.happy.length:0;return n?`结局 · ${n[0]} <span class="ko i">${n[1]} · 전체 ${tot}종</span>`:'结局 · 엔딩'};
function ending(){HOLD=null;clearSave();
  const [t,d]=S.D.end(S);try{const E=JSON.parse(localStorage.getItem('cnlife_ends')||'{}'),k=S.D.key||'x';E[k]=[...new Set([...(E[k]||[]),t[0]])];localStorage.setItem('cnlife_ends',JSON.stringify(E))}catch(e){}
  let lifeId=null;try{lifeId=LIVES.record(t)}catch(e){console.warn(e)}
  const O=S.D.origins.find(o=>o.id===S.p.o);S.focus=new Set();S.lastRel={};
  app.classList.add('wide');
  
  app.innerHTML=`<div class="ending"><em>${endKind(t[0])}</em><h2>${L(t.show||t)}</h2><p>${L(d)}</p><div class="who">${S.nm[1]} · ${S.p.g==='m'?'男':'女'} · ${O.n[1]}<span class="ko i">${S.nm[0]} · ${S.p.g==='m'?'남성':'여성'} · ${O.n[0]}</span></div><p id="ending-reach-rate" style="margin-top:12px;font-weight:bold;opacity:0.85;"></p></div>
   ${typeof modernLifeEndingHTML==='function'?modernLifeEndingHTML(S):''}${histEconomyEndingHTML(S)}
   ${lastWords()}
   ${typeof lifeCardHTML==='function'?lifeCardHTML(t):''}
   <h3>${L(['최종 능력치','最终属性'],1)}</h3>${statsHTML()}
   ${S.D.slow&&S.notes.length?`<h3>${L(['배운 중국 문화','学到的中国文化'],1)}</h3><ul class="notes">${[...new Map(S.notes.map(n=>[n.n[0],n])).values()].map(n=>`<li class="${n.ok?'ok':'ng'}"><b>${n.t[1]}<span class="ko i">${n.t[0]}</span></b>${L(n.n)}</li>`).join('')}</ul>`:''}
   <h3>${L(['최종 관계도','最终关系图'],1)}</h3>${mindMap()}
   <h3>${S.nm[1]}的人生足迹<span class="ko i">${S.nm[0]}의 인생 경로와 지도</span></h3>${routeHTML()}${mapHTML()}${flowchartHTML(t)}
   <h3>${S.nm[1]}的各阶段场景<span class="ko i">${S.nm[0]}의 시기별 장면</span></h3>${lifeSum(t)}
   <details class="tlall"><summary>${L(['전체 연표 펼치기','展开完整年表'],1)}</summary><ol class="tl">${S.log.map(l=>`<li><div class="y">${l.y}${l.loc?`<span class="locc">📍 ${l.loc[1]}<span class="ko i">${l.loc[0]}</span></span>`:''}</div><div class="t">${L(l.t)}</div><div class="h">${L(l.h)}</div><div class="c"><b>选择 · 선택</b> ${L(l.c)}${L(l.r)}</div></li>`).join('')}
    <li><div class="y">终 · 끝</div><div class="t">${L(t.show||t)}</div></li></ol></details>
   <button class="btn" id="re" type="button">同一人物重来 · 다시 하기</button><button class="btn ghost" id="ns" type="button">重新设定 · 인물 재설정</button><button class="btn ghost" id="ot" type="button">选择版本 · 버전 고르기</button>${lifeId?'<button class="btn ghost" id="lvopen" type="button">人生档案 · 이 인생 기록 보기</button>':''}`;
  if(lifeId)document.getElementById('lvopen').onclick=()=>LIVES.open(lifeId);
  bindMap();if(typeof bindLifeCard==='function')bindLifeCard(t);
  const k={g:S.g,gd:S.p.g,oi:S.D.origins.indexOf(O),nm:S.typed};
  document.getElementById('re').onclick=()=>start(k.g,k.gd,k.oi,k.nm);
  document.getElementById('ns').onclick=()=>setup(k.g);
  document.getElementById('ot').onclick=pick;

  const rateEl = document.getElementById('ending-reach-rate');
  if (rateEl && typeof recordAndGetEndingRate === 'function') {
    const eraKey = S.D.key || S.g || 'unknown';
    const endingTitle = t[0];
    try { LIVES.trackAnalytics('ending', eraKey, endingTitle, null); } catch (e) { console.warn(e); }
    rateEl.textContent = '통계 집계 중...';
    recordAndGetEndingRate(eraKey, endingTitle, endingTitle).then((rate) => {
      if (rate !== null) {
        rateEl.textContent = `전체 플레이어 중 ${rate}%가 도달한 엔딩`;
      } else {
        rateEl.style.display = 'none';
      }
    });
  }

  scrollTo(0,0);
}
/* ───────── 전반부 세미 엔딩 → 후반부 이어가기 (시대 데이터의 semi 가 있을 때만) ───────── */
function semiEnd(){
  HOLD=null;
  const M=S.D.semi,R=S.semiR=M.judge(S),{type,gr}=R,b=M.bonus[type][gr]||{},bad=gr==='bad';
  const nm=Object.fromEntries(S.D.stats.map(([k,a,z])=>[k,[a,z]]));
  S.focus=new Set();S.lastRel={};app.classList.add('wide');if(bad){clearSave();
    const t=[`${M.name[type][0]} — ${M.grade[gr][0]}`,`${M.name[type][1]} — ${M.grade[gr][1]}`];
    try{const E=JSON.parse(localStorage.getItem('cnlife_ends')||'{}'),k=S.D.key||'x';E[k]=[...new Set([...(E[k]||[]),t[0]])];localStorage.setItem('cnlife_ends',JSON.stringify(E))}catch(e){}
    try{LIVES.record(t,'bad')}catch(e){console.warn(e)}}
  else saveGame();
  const bon=Object.entries(b).map(([k,v])=>`${nm[k][1]} +${v}<span class="ko i">${nm[k][0]}</span>`).join(' · ');
  const P=curP(S),kp=M.keepP[type].filter(id=>S.rel[id]&&S.rel[id].met&&!S.rel[id].gone&&id!==P).concat(P?[P]:[]);
  const who=kp.map(id=>{const n=val(S.D.people.find(x=>x.id===id).n,S);return `${n[1]}<span class="ko i">${n[0]}</span>`}).join(' · ');
  
  app.innerHTML=`<div class="ending semi ${gr}"><em>前半生结局 · ${M.name[type][1]} · ${M.grade[gr][1]}<span class="ko i">전반부 세미 엔딩 · ${M.name[type][0]} · ${M.grade[gr][0]}</span></em><h2>${L([`${M.name[type][0]} — ${M.grade[gr][0]}`,`${M.name[type][1]} — ${M.grade[gr][1]}`])}</h2><p>${L(M.txt[type][gr])}</p><p id="semi-reach-rate" style="margin-top:12px;font-weight:bold;opacity:0.85;"></p></div>
   ${(!bad&&typeof window.semiTicket==='function'&&window.semiTicket())||`<h3>${L(['전반부 최종 능력치','前半生最终属性'],1)}</h3>${statsHTML()}`}
   ${bad?`<div class="semibox"><p>${L(['여기서 전반부가 끝났습니다. 이번 인생은 2011년으로 넘어가지 않습니다.','前半生到此结束，这一次的人生不会走进2011年。'])}</p><p>${L(['다시 도전하려면 체력을 지키면서(2 이상) 돈·꿈·연애 중 한두 가지를 키워 합계 20 이상을 노려 보세요.','想再挑战的话，保住体力（2以上），再把金钱、梦想、心动里的一两项养起来，总和争取到20以上。'])}</p></div>
   <button class="btn" id="re" type="button">同一人物重来 · 다시 도전</button><button class="btn ghost" id="ns" type="button">重新设定 · 인물 재설정</button><button class="btn ghost" id="ot" type="button">选择版本 · 버전 고르기</button>`
   :`<div class="semibox"><p>${L(M.bridge)}</p><p>${L(['전반부 능력치는 넘어가지 않습니다. 후반부는 기본 능력치에 고향 보정과 아래 보너스를 더해 시작합니다.','前半生的属性不会带过去。后半生从基础属性开始，加上家乡加成和下面的奖励。'])}</p>
    <p class="semib">🎁 ${bon}<span class="ko i"> ${M.name[type][0]} 보너스</span></p>${who?`<p class="semib">🤝 ${who}<span class="ko i"> 인연이 이어지는 사람(호감 일부)</span></p>`:''}</div>
   <button class="btn" id="go2" type="button">继续 · 이어가기 (2011 →)</button>`}`;

  const O=S.D.origins.find(o=>o.id===S.p.o),k=[S.g,S.p.g,S.D.origins.indexOf(O),S.typed];
  if(bad){document.getElementById('re').onclick=()=>start(...k);document.getElementById('ns').onclick=()=>setup(k[0]);document.getElementById('ot').onclick=pick}
  else document.getElementById('go2').onclick=toMain;

  const rateEl = document.getElementById('semi-reach-rate');
  if (rateEl && typeof recordAndGetEndingRate === 'function') {
    const eraKey = (S.D.key || S.g || 'unknown') + '_semi';
    const endingId = `${type}_${gr}`;
    const endingTitle = `${M.name[type][0]} — ${M.grade[gr][0]}`;
    try { LIVES.trackAnalytics('ending', eraKey, endingId, null); } catch (e) { console.warn(e); }
    rateEl.textContent = '통계 집계 중...';
    recordAndGetEndingRate(eraKey, endingId, endingTitle).then((rate) => {
      if (rate !== null) {
        rateEl.textContent = `전체 플레이어 중 ${rate}%가 도달한 전반부 결말`;
      } else {
        rateEl.style.display = 'none';
      }
    });
  }

  scrollTo(0,0);
}
function toMain(){
  const M=S.D.semi,{type,gr}=S.semiR,O=S.D.origins.find(o=>o.id===S.p.o),b=M.bonus[type][gr]||{},P=curP(S),K=gr==='happy'?.6:.4;
  S.D.stats.forEach(([k,,,n])=>S.v[k]=n);for(const k in O.fx)S.v[k]=clamp(S.v[k]+O.fx[k]);for(const k in b)S.v[k]=clamp(S.v[k]+b[k]);
  const kf=new Set([...M.pathF,...M.keepF[type]]),kp=new Set(M.keepP[type]);
  S.f=new Set([...S.f].filter(f=>kf.has(f)));S.f.add(NS.beijing+'semi_'+type);S.f.add(NS.beijing+'semi_'+gr);
  S.D.people.forEach(p=>{const R=S.rel[p.id];if(!R)return;
    const v=p.id===P?Math.max(1,Math.min(M.relMax,Math.round(R.v*K))):kp.has(p.id)?Math.max(-M.relMax,Math.min(M.relMax,Math.round(R.v*K))):(p.v||0);R.v=v;R.pt=v*10});
  if(P)choosePartner(P)(S);
  S.rescued={};S.peak={};S.maxRun={};S.peakTier={};S.semiDone=1;
  S.log.push({y:'2010',t:['전반부 결산','前半生结算'],h:M.bridge,c:[`${M.name[type][0]} · ${M.grade[gr][0]}`,`${M.name[type][1]} · ${M.grade[gr][1]}`],r:M.txt[type][gr],loc:S.loc,k:''});
  saveGame();next();
}
const PD=(id,y0,y1,ex,o)=>DE(id,y0,y1,s=>hasP(s)&&ex(s),{...o,who:s=>[romTarget(s)]});
const PE=(id,y0,y1,ex,o)=>EV(id,y0,y1,s=>hasP(s)&&ex(s),s=>({k:'event',kl:curP(s)?(o.q?['恋人 · 文化','연인 · 중국 문화']:['恋人','연인과의 시간']):(o.q?['心动 · 文化','설렘 · 중국 문화']:['心动','마음이 가는 사람']),pool:3,t:o.t,h:o.h,x:val(o.x,s),c:val(o.c,s)}));
/* ───────── 평성궁 추가: 마음에 둔 사람 이벤트 · 궁중 암투 ───────── */
const romTarget=s=>{const P=curP(s);if(P&&s.rel[P]&&!s.rel[P].gone)return P;const c=romCands(s).filter(id=>s.rel[id].v>=(id==='gao'&&GK(s)==='palace'?0:1)).sort((a,b)=>(b==='gao')-(a==='gao')||s.rel[b].v-s.rel[a].v);return c[0]||null};
home.onclick=pick;
function packState(s){const o={};for(const k in s){if(k==='D')continue;const v=s[k];o[k]=v instanceof Set?{__set:[...v]}:v}return JSON.parse(JSON.stringify(o))}
function saveGame(){if(!S||!S.D)return;try{let o=packState(S);if(HOLD&&HOLD.s===S)o=HOLD.after?mergeHeld(HOLD.before,HOLD.after,o):HOLD.before;
  localStorage.setItem(SAVE_KEY,JSON.stringify({v:1,t:Date.now(),s:o}))}catch(e){}}
function clearSave(){try{localStorage.removeItem(SAVE_KEY)}catch(e){}}
/* 구 교정 모드 저장 데이터는 현대극으로 변환해 이어서 플레이한다.
   변환은 idempotent하며, campus.js 없이도 과거 저장을 읽을 수 있도록 연도표를 보존한다. */
function migrateCampusSave(o){
  if(!o||o.g!=='campus')return o;
  const D=MODERN, years=[2003,2003,2003,2004,2004,2005,2005,2006,2006,2006,2006,2008,2009,2010];
  const legacyOrigin=o.p&&o.p.o;
  const originFlag={elite:'cp_hs_elite',county:'cp_hs_boarding',teach:'cp_hs_teacher_family',sport:'cp_hs_sports'};
  const idMap={desk:'guyan',crm:'rm',sujin:'BJ_debate_sujin',czhou:'czhou'};
  const mapId=id=>idMap[id]||id;
  const remapObject=(obj)=>{
    if(!obj||typeof obj!=='object'||Array.isArray(obj))return obj;
    const out={};
    for(const [k,v] of Object.entries(obj)){
      const nk=mapId(k);
      if(out[nk]===undefined)out[nk]=v;
      else if(v&&typeof v==='object'&&out[nk]&&typeof out[nk]==='object')out[nk]={...out[nk],...v};
    }
    return out;
  };
  o.g='modern';
  o.p=o.p||{g:'f',o:'sc'};
  o.p.o='sc';
  o.D=undefined;
  const oldIndex=Math.max(0,Math.min(years.length-1,Number.isInteger(o.i)?o.i:0));
  const oldYear=years[oldIndex]||2005;
  const modernScenes=D.scenes||[];
  let target=modernScenes.findIndex(sc=>Number(sc.y)>=Math.max(2005,oldYear));
  if(target<0)target=modernScenes.length;
  o.i=target-1;
  o.part2=false;
  o.v=o.v||{};
  const score=Number(o.v.score),dream=Number(o.v.dream),mood=Number(o.v.mood);
  if(Number.isFinite(score))o.v.dream=Number.isFinite(dream)?Math.round((dream+score)/2):score;
  else if(!Number.isFinite(dream))o.v.dream=3;
  if(Number.isFinite(mood))o.v.hp=mood;
  else if(!Number.isFinite(Number(o.v.hp)))o.v.hp=8;
  if(!Number.isFinite(Number(o.v.money)))o.v.money=3;
  if(!Number.isFinite(Number(o.v.bond)))o.v.bond=4;
  delete o.v.score;delete o.v.mood;
  const legacyRel=o.rel||{},relMapped={};
  for(const [id,r] of Object.entries(legacyRel)){
    const k=mapId(id),v=r&&typeof r==='object'?{...r}:{v:Number(r)||0,pt:(Number(r)||0)*10};
    if(!relMapped[k]||Number(v.pt??v.v*10)>Number(relMapped[k].pt??relMapped[k].v*10))relMapped[k]=v;
  }
  o.rel=relMapped;
  o.ex=remapObject(o.ex)||{};
  o.exAt=remapObject(o.exAt)||{};
  o.green=remapObject(o.green)||{};
  o.touch=remapObject(o.touch)||{};
  o.gain=remapObject(o.gain)||{};
  o.lastTag=remapObject(o.lastTag)||{};
  ['partner','betrayed','cheatWith','ldr','fav','rom','fiance','spouse','exPartner'].forEach(k=>{if(typeof o[k]==='string')o[k]=mapId(o[k])});
  if(Array.isArray(o.links))o.links=o.links.map(link=>Array.isArray(link)?[mapId(link[0]),mapId(link[1]),...link.slice(2)]:link);
  const flags=o.f&&o.f.__set?o.f.__set:Array.isArray(o.f)?o.f:[];
  const flagMap={hs_top:'cp_hs_elite',secret_teach:'cp_hs_teacher_family',gradschool:'grad',together:'cp_grad_together',same_uni:'cp_grad_together',breakup_grad:'cp_grad_breakup',athlete:'cp_track_team',abroad:'cp_abroad_departed',band:'cp_grad_band',beijing:'cp_legacy_beijing',tog_desk:'tog_gu',dorm_account:'cp_dorm_account',dorm_help:'cp_dorm_help',dorm_separate:'cp_dorm_separate',qqspace_suspicion:'cp_qqspace_suspicion',tutor_parttime:'cp_tutor_parttime',tutor_deferred:'cp_tutor_deferred',tutor_heavy:'cp_tutor_heavy',internship:'cp_uni_internship',internship_major:'cp_uni_internship_major',thesis_first:'cp_uni_thesis_first'};
  const migratedFlags=[...flags,...flags.map(k=>flagMap[k]).filter(Boolean),...(originFlag[legacyOrigin]?[originFlag[legacyOrigin]]:[])];
  o.f={__set:[...new Set(migratedFlags)]};
  const fired=o.fired&&o.fired.__set?o.fired.__set:Array.isArray(o.fired)?o.fired:[];
  const firedMap={cp_mp3:'BJ_CP_mp3',cp_star:'BJ_CP_star',cp_exam:'BJ_CP_exam',cp_grad:'BJ_CP_gradbook',CP_UNI_DORMCOST:'BJ_CP_UNI_DORMCOST',CP_UNI_QQSPACE:'BJ_CP_UNI_QQSPACE',CP_UNI_TUTOR:'BJ_CP_UNI_TUTOR',CP_UNI_INTERN:'BJ_CP_UNI_INTERN',c_apple:'BJ_CP_APPLE',c_letter:'BJ_CP_LETTER'};
  o.fired={__set:[...new Set(fired.map(id=>firedMap[id]||id))]};
  const gd=o.p.g==='m'?'m':'f';
  const origin=D.origins.find(x=>x.id==='sc')||D.origins[0];
  const base=D.tok({p:o.p,f:new Set(flags)});
  o.tok={ko:{...base.ko,name:(o.nm||[])[0]||'',home:origin.n[0],od:origin.d[0]},zh:{...base.zh,name:(o.nm||[])[1]||'',home:origin.n[1],od:origin.d[1]}};
  o.loc=origin.n;
  o.cash=Number.isFinite(Number(o.cash))?Number(o.cash):0;
  o.cashUnit=o.cashUnit||'위안';
  o.seen=o.seen||{};
  o.privCow=o.privCow||{};
  o.peak=o.peak||{};
  o.links=o.links||[];
  o.cul=Number(o.cul)||0;
  o.notes=o.notes||[];
  o.ap=o.ap||{};
  o.gain=o.gain||{};
  o.lastTag=o.lastTag||{};
  o.touch=o.touch||{};
  o.anc=Number(o.anc)||0;
  o.dN=Number(o.dN)||0;
  o.plan=null;o.evAt=null;o.evN=0;o.pkAt=null;o.mrAt=null;o.xtAt=null;
  const merged={};
  for(const [id,r] of Object.entries(o.rel)){
    const k=mapId(id),v=r&&typeof r==='object'?{...r}:{v:Number(r)||0,pt:(Number(r)||0)*10};
    if(!merged[k]||Number(v.pt??v.v*10)>Number(merged[k].pt??merged[k].v*10))merged[k]=v;
  }
  o.rel=merged;
  D.people.forEach(p=>{if(!o.rel[p.id])o.rel[p.id]={v:p.v||0,pt:(p.v||0)*10,met:!!p.met,gone:false}});
  return o;
}
function readSave(){try{const r=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(!r||!r.s)return null;if(r.s.g==='campus'){r.s=migrateCampusSave(r.s);try{localStorage.setItem(SAVE_KEY,JSON.stringify(r))}catch(e){}}return G[r.s.g]?r:null}catch(e){return null}}
function contHTML(){const r=readSave();if(!r)return'';const o=r.s,D=G[o.g],sc=D.scenes[o.g==='modern'&&o.i>0?o.i-1:o.i],y=sc?sc.y:(D.scenes[0]||{}).y,ti=o.part2&&D.title2?D.title2:D.title,nm=o.nm||['',''];
  const d=new Date(r.t),ds=`${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
  let pt='';try{const pid=o.partner||((D.people.find(p=>p.love&&(o.f&&o.f.__set||[]).includes(p.love))||{}).id);if(pid){const pp=D.people.find(p=>p.id===pid),n=typeof pp.n==='function'?pp.n({p:o.p,f:new Set((o.f&&o.f.__set)||[])}):pp.n;pt=`<div class="cont-p">♥ 恋人 ${n[1]}<span class="ko i">연인 ${n[0]}</span></div>`}}catch(e){}
  const im=`img/thumb/${STYLE}_${o.g==='modern'?'modern':'hist'}_${(o.p&&o.p.g)||'f'}.jpg`;
  return `<div class="cont big"><div class="cont-l"><img class="cont-i" src="${im}" alt=""><div class="cont-t"><span class="cont-k">${y?`${y}年 · 你的人生停在这里<span class="ko i">${y}년에서 멈춘 당신의 인생</span>`:'未完的人生 · 멈춘 인생'}</span><b>继续上次的人生<span class="ko i">이어하기</span></b><div class="cont-m">${ti[1]} · ${y||''} · ${nm[1]}<span class="ko i">${ti[0]} · ${nm[0]} · ${ds} 저장</span></div>${pt}</div></div><div class="cont-b"><button class="btn" id="cont" type="button">继续 · 이어하기</button><button class="btn ghost" id="contdel" type="button">删除存档 · 기록 지우기</button></div></div>`}
function loadGame(){const r=readSave();if(!r)return pick();const o=r.s,D=G[o.g];
  S={};for(const k in o){const v=o[k];S[k]=v&&typeof v==='object'&&v.__set?new Set(v.__set):v}S.D=D;HOLD=null;if(S.g==='modern'){S.D=modernLifeData(S);fixSceneIndex(S)}
                    // 기존 세이브의 경제 데이터는 유지하고 누락된 필드만 보충한다.
if (S.g === 'hist') {
  const base = createHistoricalEconomy(S);
  const saved = S.economy || {};

  S.economy = {
    ...base,
    ...saved,
    currency: { ...base.currency, ...(saved.currency || {}) },
    goods: {
      ...base.goods,
      medicinal: 0,
      instruments: 0,
      ...(saved.goods || {})
    },
    assets: { ...base.assets, ...(saved.assets || {}) },
    debt: { ...base.debt, ...(saved.debt || {}) },
    status: { ...base.status, ...(saved.status || {}) },
     legacy: {
      ...base.legacy,
      ...(saved.legacy || {}),
      assets: Array.isArray(saved.legacy?.assets)
        ? saved.legacy.assets : [],
      heritage: Array.isArray(saved.legacy?.heritage)
        ? saved.legacy.heritage : [],
      debts: Array.isArray(saved.legacy?.debts)
        ? saved.legacy.debts : []
    }
  };
  // 구버전 북위 세이브에도 출신별 최소 물자를 한 번만 보충한다.
  if (!S.part2 && S.economy.era !== 'tang' && !S.economy.legacy.originProfileVersion) {
    applyHistoricalOriginLegacy(S, S.p.o);
  }
  // 이미 당나라 2부에 진입한 구세이브의 정육점 가문도 남시 상인 계통으로 바로잡는다.
  if (S.part2 && S.p?.o === 'tu' && S.p.o2 === 'sog') {
    S.p.o2 = 'meat';
    S.economy.origin = 'meat';
    if (TANG.locs?.meat) {
      S.loc = TANG.locs.meat;
      if (S.tok?.ko) S.tok.ko.home = TANG.locs.meat[0];
      if (S.tok?.zh) S.tok.zh.home = TANG.locs.meat[1];
    }
  }
}
                    if(!Number.isFinite(S.cash)){
  const ci=cashInfo(S);
  S.cash=ci.amount;
  S.cashUnit=ci.unit;
}
  // 기존 저장 데이터도 불러오는 즉시 현금 잔액 기준으로 경제력 등급을 보정한다.
  syncMoney(S);
  ['f','fired','focus'].forEach(k=>{if(!(S[k] instanceof Set))S[k]=new Set(S[k]||[])});S.D.people.forEach(p=>{if(!S.rel[p.id])S.rel[p.id]={v:p.v||0,pt:(p.v||0)*10,met:!!p.met,gone:false}});S.lastRel={};S.focus=new Set();RELUI.ensure(S);
  document.body.classList.remove('modern','palace','tang');document.body.classList.add(S.part2?'tang':(D.theme||(S.g==='palace'?'palace':'modern')));
  setTitle(S.part2&&D.title2?D.title2:D.title);home.hidden=false;
  if(S.i<0&&!S.log.length)return showIntro();
  next();
}
const ageOf=y=>{y=+y;if(S.g==='hist')return y<600?y-BORN.palace:y-BORN.tang;return y-(BORN[S.g]??BORN.modern)};
const SC={stat:3,'':4,event:2,fall:3,culture:1,daily:0};
function lifeSum(t){const L0=S.log.filter(l=>l.y&&!isNaN(+l.y));if(!L0.length)return'';
  const parts=S.g==='hist'?[[['1부 · 평성궁의 선대','第一部 · 平城宫的先祖'],L0.filter(l=>+l.y<600)],[['2부 · 장안의 후손','第二部 · 长安的后人'],L0.filter(l=>+l.y>=600)]]:[[null,L0]];
  const block=([ttl,arr])=>{if(!arr.length)return'';const g={};arr.forEach((l,i)=>{const d=Math.max(1,Math.floor(ageOf(l.y)/10));(g[d]=g[d]||[]).push({...l,i})});
   return `${ttl?`<h4 class="lsp">${L(ttl,1)}</h4>`:''}<div class="lsum">${Object.keys(g).sort((a,b)=>a-b).map(d=>{const a=g[d],ys=a.map(l=>+l.y);
    const seenT=new Set();let pick=a.filter(l=>{const k=l.t[0];if(seenT.has(k))return false;seenT.add(k);return(SC[l.k]??1)>0});if(!pick.length)pick=a;pick=[...pick].sort((x,y)=>(SC[y.k]??1)-(SC[x.k]??1)||x.i-y.i).slice(0,4).sort((x,y)=>x.i-y.i);
    return `<section class="lsd"><div class="lsh"><b>${d}0대</b><span>${ZHDEC[d]||d*10+'多岁'} · ${Math.min(...ys)}${Math.max(...ys)>Math.min(...ys)?'–'+Math.max(...ys):''}</span></div><ul>${pick.map(l=>`<li><span class="ly">${l.y}</span><div><b>${l.t[1]}<span class="ko i">${l.t[0]}</span></b><small>${L(l.c)}</small></div></li>`).join('')}</ul><em class="lsn">${L([`이 시기 ${a.length}개 장면 중 ${pick.length}개`,`此时期共${a.length}幕，摘录${pick.length}幕`])}</em></section>`}).join('')}</div>`};
  return parts.map(block).join('')}

/* ───────── 디트로이트 스타일 분기 순서도 (Flowchart) ───────── */
function flowchartHTML(endTitle) {
  const steps = S.log.filter(l => l.sceneId && l.allChoices && l.allChoices.length);
  if (!steps.length) return '';

  const eraKey = S.D.key || S.g;
  const NODE_W = 210, NODE_H = 44, COL_GAP = 70, ROW_GAP = 22;
  const maxRows = Math.max(...steps.map(st => st.allChoices.length), 1);
  const totalW = (steps.length + 1) * (NODE_W + COL_GAP) + 80;
  const totalH = Math.max(320, maxRows * (NODE_H + ROW_GAP) + 100);
  const midY = totalH / 2;

  let nodesHTML = '';
  let linesSVG = '';
  let prevCenter = { x: 30, y: midY };

  linesSVG += `<circle cx="24" cy="${midY}" r="6" fill="#38bdf8" />`;

  steps.forEach((step, colIdx) => {
    const colX = 60 + colIdx * (NODE_W + COL_GAP);
    const choices = step.allChoices;
    const blockH = choices.length * NODE_H + (choices.length - 1) * ROW_GAP;
    const startY = midY - blockH / 2;

    let selectedCenter = null;

    choices.forEach((ch, rIdx) => {
      const nodeY = startY + rIdx * (NODE_H + ROW_GAP);
      const nodeCy = nodeY + NODE_H / 2;
      const isSelected = ch.idx === step.choiceIdx;
      const seenKey = `${S.g}:${step.sceneId}#${ch.idx}`;
      const isUnlocked = isSelected || SEEN[seenKey] === 2;
      const isOriginSpecial = !!ch.o;

      const turnX = prevCenter.x + COL_GAP * 0.45;
      const pathD = `M ${prevCenter.x} ${prevCenter.y} H ${turnX} V ${nodeCy} H ${colX}`;
      if (isSelected) {
        linesSVG += `<path d="${pathD}" fill="none" stroke="#38bdf8" stroke-width="3" />`;
        selectedCenter = { x: colX + NODE_W, y: nodeCy };
      } else {
        linesSVG += `<path d="${pathD}" fill="none" stroke="rgba(148,163,184,0.35)" stroke-width="1.5" />`;
      }

      const stateCls = isSelected ? 'fc-node active' : isUnlocked ? 'fc-node unlocked' : 'fc-node locked';
      const typeCls = isOriginSpecial ? ' origin' : '';
      const labelText = isUnlocked ? ch.t[0] : '[ ... ]';
      const rateKey = `${step.sceneId}#${ch.idx}`;

      nodesHTML += `
        <div class="${stateCls}${typeCls}" style="left:${colX}px;top:${nodeY}px;width:${NODE_W}px;height:${NODE_H}px;" title="${isUnlocked ? esc(ch.t[0]) : '미해금 선택지'}">
          <span class="fc-icon">${isUnlocked ? (isOriginSpecial ? '★' : '◆') : '🔒'}</span>
          <span class="fc-txt">${esc(labelText)}</span>
          ${isUnlocked ? `<span class="fc-pct" data-rate-key="${esc(rateKey)}">--%</span>` : ''}
        </div>`;
    });

    nodesHTML += `<div class="fc-year" style="left:${colX}px;top:16px;">${step.y || ''} · ${esc(step.t[0])}</div>`;
    if (selectedCenter) prevCenter = selectedCenter;
  });

  const endX = 60 + steps.length * (NODE_W + COL_GAP);
  const endY = midY - NODE_H / 2;
  const turnX = prevCenter.x + COL_GAP * 0.45;
  linesSVG += `<path d="M ${prevCenter.x} ${prevCenter.y} H ${turnX} V ${midY} H ${endX}" fill="none" stroke="#38bdf8" stroke-width="3" />`;
  nodesHTML += `
    <div class="fc-node ending" style="left:${endX}px;top:${endY}px;width:${NODE_W + 20}px;height:${NODE_H}px;">
      <span class="fc-icon">🏁</span>
      <span class="fc-txt">${esc((endTitle.show||endTitle)[0])}</span>
    </div>`;

  setTimeout(async () => {
    const rates = await fetchChoiceRates(eraKey);
    document.querySelectorAll('.fc-pct[data-rate-key]').forEach(el => {
      const pct = rates[el.dataset.rateKey];
      el.textContent = pct != null ? `${pct}%` : '신규';
    });
  }, 50);

  return `
    <h3>${L(['운명의 분기 순서도', '命运分支流程图'], 1)}</h3>
    <div class="fc-wrap">
      <div class="fc-toolbar">
        <span><i class="dot blue"></i>이번 회차 경로</span>
        <span><i class="dot gray"></i>과거 해금 경로</span>
        <span><i class="dot lock"></i>미해금 ([...])</span>
        <span class="fc-tip">↔ 좌우 스크롤하여 전체 분기 확인</span>
      </div>
      <div class="fc-scroll" id="fc-scroll">
        <div class="fc-canvas" style="width:${totalW}px;height:${totalH}px;">
          <svg class="fc-svg" width="${totalW}" height="${totalH}">${linesSVG}</svg>
          ${nodesHTML}
        </div>
      </div>
    </div>`;
}

/* ───────── 관리자 전용: 엔딩 / 세미엔딩 즉시 테스트 툴바 ───────── */
(()=>{
  const isAdm = () =>
  !!(window.DEX && typeof DEX.isAdmin === 'function' && DEX.isAdmin());
  /* DEX(ex2_8_codex.js)는 engine.js보다 나중에 읽히므로, 모든 스크립트가 로드된 뒤(load)에 만든다 */
  const mount = () => {
  if (!isAdm() || document.getElementById('adm-bar')) return;

  const bar = document.createElement('div');
  bar.id = 'adm-bar';
  bar.style.cssText = 'position:fixed;bottom:14px;right:14px;z-index:99999;display:flex;flex-wrap:wrap;align-items:center;gap:6px;background:rgba(17,24,39,0.95);padding:8px 10px;border-radius:8px;box-shadow:0 4px 16px rgba(0,0,0,0.45);border:1px solid #374151;max-width:94vw;font-family:sans-serif;';
  bar.innerHTML = `
    <span style="color:#fbbf24;font-size:12px;font-weight:bold;">ADMIN</span>
    <select id="adm-end-select" style="background:#1f2937;color:#f3f4f6;border:1px solid #4b5563;padding:4px 6px;border-radius:5px;font-size:12px;max-width:240px;">
      <option value="">-- 엔딩/세미엔딩 선택 --</option>
    </select>
    <button type="button" id="adm-btn-jump" style="color:#fff;background:#0d9488;border:1px solid #14b8a6;padding:4px 8px;border-radius:5px;font-size:12px;cursor:pointer;">즉시 이동</button>
    <button type="button" id="adm-btn-semi" style="color:#fff;background:#4b5563;border:1px solid #6b7280;padding:4px 8px;border-radius:5px;font-size:12px;cursor:pointer;">현재 판정 세미</button>
    <button type="button" id="adm-btn-end" style="color:#fff;background:#dc2626;border:1px solid #ef4444;padding:4px 8px;border-radius:5px;font-size:12px;cursor:pointer;font-weight:bold;">현재 판정 엔딩</button>
  `;
  document.body.appendChild(bar);
  (window.admHooks || []).forEach(f => { try { f(bar); } catch (e) { console.error('admin hook', e); } });

  const sel = document.getElementById('adm-end-select');
  let lastSig = '';
  let items = [];

  const findPairInSource = (D, koTitle) => {
    const fns = [D.end];
    if (typeof PALACE !== 'undefined') fns.push(PALACE.end);
    if (typeof TANG !== 'undefined') fns.push(TANG.end);
    const escTitle = koTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`\\[\\s*(['"\`])${escTitle}\\1\\s*,\\s*(['"\`])(.*?)\\2\\s*\\]`, 's');
    for (const fn of fns) {
      if (typeof fn !== 'function') continue;
      const m = fn.toString().match(re);
      if (m) return [[koTitle, m[3]], ['(관리자 테스트 미리보기 본문)', '（管理员测试预览正文）']];
    }
    return [[koTitle, koTitle], ['(관리자 테스트로 강제 호출된 엔딩입니다. 실제 조건 달성 시 전용 본문이 출력됩니다.)', '（管理员测试强制跳转的结局。）']];
  };

  const buildList = (D) => {
    const out = [];
    const K = D.kinds || {};
    [
      ['happy', '해피'],
      ['mid', '중도'],
      ['bad', '배드']
    ].forEach(([key, label]) => {
      (K[key] || []).forEach(koTitle => {
        out.push({ kind: 'end', label, koTitle });
      });
    });

    if (D.semi && D.semi.name && D.semi.grade) {
      Object.keys(D.semi.name).forEach(type => {
        Object.keys(D.semi.grade).forEach(gr => {
          const koTitle = `${D.semi.name[type][0]} — ${D.semi.grade[gr][0]}`;
          out.push({ kind: 'semi', label: '세미', koTitle, type, gr });
        });
      });
    }
    return out;
  };

  const sync = () => {
    const D = (typeof S !== 'undefined' && S && S.D) ? S.D : null;
    if (!D) {
      if (lastSig !== 'none') {
        lastSig = 'none';
        items = [];
        sel.innerHTML = '<option value="">-- 게임 시작 후 선택 가능 --</option>';
      }
      return;
    }
    const sig = `${D.key || S.g}_${S.part2 ? 2 : 1}`;
    if (sig === lastSig) return;
    lastSig = sig;

    items = buildList(D);
    sel.innerHTML = '<option value="">-- 엔딩/세미엔딩 선택 (' + items.length + '종) --</option>';
    items.forEach((it, idx) => {
      const opt = document.createElement('option');
      opt.value = String(idx);
      opt.textContent = `[${it.label}] ${it.koTitle}`;
      sel.appendChild(opt);
    });
  };

  setInterval(sync, 400);
  sync();

  document.getElementById('adm-btn-jump').onclick = () => {
    if (typeof S === 'undefined' || !S || !S.D) return alert('먼저 시대를 선택해 게임을 시작한 뒤 눌러주세요.');
    if (sel.value === '') return alert('이동할 엔딩을 목록에서 선택해주세요.');
    const it = items[Number(sel.value)];
    if (!it) return;

    if (it.kind === 'semi') {
      const origJudge = S.D.semi.judge;
      S.D.semi.judge = () => ({ type: it.type, gr: it.gr });
      try { semiEnd(); } finally { S.D.semi.judge = origJudge; }
      return;
    }

    const pair = findPairInSource(S.D, it.koTitle);
    const origEnd = S.D.end;
    S.D.end = () => pair;
    try { ending(); } finally { S.D.end = origEnd; }
  };

  document.getElementById('adm-btn-semi').onclick = () => {
    if (typeof S === 'undefined' || !S || !S.D) return alert('먼저 시대를 선택해 게임을 시작한 뒤 눌러주세요.');
    if (!S.D.semi) return alert('현재 시대는 전반부 세미 엔딩이 없습니다.');
    semiEnd();
  };

  document.getElementById('adm-btn-end').onclick = () => {
    if (typeof S === 'undefined' || !S || !S.D) return alert('먼저 시대를 선택해 게임을 시작한 뒤 눌러주세요.');
    ending();
  };
  };
  /* 어드민 바가 화면을 가릴 때 끄고 켠다. 관계표 폰 우측 상단의 🛠 버튼(관리자 계정에만 보임). 선택은 브라우저에 저장된다 */
  const HK='cnlife_adm_hide';
  const hidden=()=>{try{return localStorage.getItem(HK)==='1'}catch(e){return false}};
  const sync=()=>{document.body.classList.toggle('adm-hide',hidden());document.querySelectorAll('.adm-tg').forEach(b=>{b.setAttribute('aria-pressed',hidden()?'false':'true');b.title=hidden()?'어드민 바 켜기':'어드민 바 끄기'})};
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.adm-tg');if(!b)return;e.preventDefault();e.stopPropagation();try{localStorage.setItem(HK,hidden()?'0':'1')}catch(er){}sync()},true);
  if(typeof MutationObserver!=='undefined')new MutationObserver(()=>sync()).observe(document.getElementById('app')||document.body,{childList:true,subtree:true});
  sync();
  window.admMount = mount;
  window.admUnmount = () => { const b = document.getElementById('adm-bar'); if (b) b.remove(); const pn = document.getElementById('adm-panel'); if (pn) pn.remove(); };
  if (document.readyState === 'complete') mount(); else window.addEventListener('load', mount);
})();
