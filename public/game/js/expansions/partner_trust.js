/* partner_trust.js · 연인에게 알리기 + 의심도에 따른 미행·탐정 사건
 * 연인 몰래(연인이 없는 자리에서) 연인과 친분 없는 이성과 가까워지면, 결과 화면에서 알릴지 고른다.
 * 의심이 오를 확률은 매번 새로 뽑는다. 범위는 아래 TELL_ODDS 만 바꾸면 된다.
 */
(()=>{
  const TELL_ODDS={tell:{p:[.05,.4],up:[1,2]},hide:{p:[.35,.85],up:[1,3]}};
  const HS_ODDS={tell:{p:[.2,.6],up:[1,2]},hide:{p:[.55,.95],up:[2,3]}};   // 고교 시절
  const rand=(a,b)=>a+Math.random()*(b-a);
  const randInt=(a,b)=>Math.floor(rand(a,b+1));

  /* 알릴 상대가 되는 이성: 연인이 그 자리에 없고, 소개해 준(아는) 사이도 아니다 */
  function aloneWith(c,o){
    const P=curP(S);
    if(!P||!S.rel[P]||!S.rel[P].met||S.rel[P].gone||c.k==='fall'||o.nosus||o.trust||o.nj)return null;
    if(o.rel&&P in o.rel)return null;
    if([...(c.meet||[]),...(val(c.whoF,S)||[])].includes(P))return null;
    const opposite=S.p.g==='f'?'m':'f';
    return Object.keys(o.rel||{}).find(k=>{
      if((k==='boss'||k==='mentor')&&!o.rom)return false;   // 직장 상사·멘토와의 업무 장면은 '단둘이 있었다'로 보지 않는다
      const person=S.D.people.find(x=>x.id===k);
      return k!==P&&person&&val(o.rel[k],S)>0&&(ROM[GK(S)]||[]).includes(k)&&ageOK(k)&&sexOf(person)[0]===opposite
        &&!(S.links||[]).some(l=>(l[0]===P&&l[1]===k)||(l[1]===P&&l[0]===k));
    })||null;
  }


  /* ───── 연인의 반응: 의심 단계(0~10)에 따라 말투·태도가 달라진다 ───── */
  const NJ=N=>N[0]+josa(N[0],'는');
  const TELL=[  // 알렸을 때(말해 준 직후 반응), 의심 1~10단계
    null,
    N=>[`${NJ(N)} 가볍게 웃었다. "그래? 재밌었겠네. 다음엔 나도 데려가."`,`${N[1]}笑了笑：“是吗？挺好玩的吧。下次也带上我。”`],
    N=>[`${NJ(N)} 고개를 끄덕이다 한마디 덧붙였다. "누구랑 갔다고? 아, 그 사람."`,`${N[1]}点点头，随口补了一句：“跟谁去的来着？哦，是那个人。”`],
    N=>[`${NJ(N)} "알려 줘서 고마워"라고 했지만, 휴대폰을 만지작거리는 시간이 길어졌다.`,`${N[1]}说了声“谢谢你告诉我”，摆弄手机的时间却变长了。`],
    N=>[`${NJ(N)} 캐묻지는 않았다. 하지만 다음 날 "어제 몇 시에 헤어졌어?"를 한 번 더 물었다.`,`${N[1]}没有追问，可第二天又问了一句：“昨天几点分开的？”`],
    N=>[`${NJ(N)} 웃음을 거둔 채 말했다. "…알았어. 근데 그런 건 가기 전에 말해 주면 좋겠어."`,`${N[1]}收起了笑容：“……知道了。不过这种事，最好去之前告诉我。”`],
    N=>[`${N[0]+josa(N[0],'가')} 조용히 물었다. "그 사람이랑 자주 만나? 내가 모르는 약속이 또 있어?"`,`${N[1]}轻声问：“你们常见面吗？还有我不知道的约定吗？”`],
    N=>[`${N[0]}의 표정이 굳었다. "말해 줘서 고마워. 근데 솔직히 지금 좀 힘들어. 잠깐 혼자 있을게."`,`${N[1]}脸色沉了下来：“谢谢你告诉我。但说实话，我现在有点难受，想一个人待一会儿。”`],
    N=>[`${NJ(N)} 말없이 듣다가 일어섰다. "오늘은 얘기하고 싶지 않아. 내일 다시 하자."`,`${N[1]}默默听完，站起身来：“今天不想谈，明天再说。”`],
    N=>[`${N[0]}의 목소리가 떨렸다. "내가 뭘 더 믿어야 하는 건데? 이제 네 말이 맞는지 자꾸 확인하게 돼."`,`${N[1]}的声音在发抖：“我还要再信什么？我现在总忍不住去核对你说的是不是真的。”`],
    N=>[`${NJ(N)} 한참 침묵하다 말했다. "…고맙다는 말은 지금은 못 하겠어. 더 얘기하면 서로 상처만 줄 것 같아."`,`${N[1]}沉默了很久：“……现在我说不出谢谢。再谈下去，只会互相伤害。”`]
  ];
  const HIDE=[  // 알리지 않았을 때, 의심 0~10단계
    N=>[`${NJ(N)} 아직 아무것도 모르는 것 같다.`,`${N[1]}好像还什么都不知道。`],
    N=>[`${NJ(N)} 평소처럼 저녁 메뉴를 물었다. 눈치채지 못한 것 같다.`,`${N[1]}像往常一样问晚饭吃什么，看样子没察觉。`],
    N=>[`${NJ(N)} 평소처럼 대하면서도 "오늘 뭐 했어?"를 한 번 더 물었다.`,`${N[1]}一如往常，却把“今天做什么了？”多问了一遍。`],
    N=>[`${N[0]+josa(N[0],'가')} 건성으로 "응, 그랬구나" 하고 넘겼다. 눈은 당신의 휴대폰 쪽을 스쳤다.`,`${N[1]}敷衍地应了声“嗯，这样啊”，目光却扫过你的手机。`],
    N=>[`${NJ(N)} 웃으며 말했지만 질문이 평소보다 구체적이었다. "누구랑 있었어? 몇 시까지?"`,`${N[1]}笑着开口，问题却比平时具体：“跟谁在一起？到几点？”`],
    N=>[`${N[0]+josa(N[0],'는')} 다른 사람에게서 먼저 소식을 들은 듯, 대답을 기다리는 눈빛이 조용했다.`,`${N[1]}像是先从别人那里听到了消息，静静地等着你开口。`],
    N=>[`${NJ(N)} "그렇구나"라고만 했다. 목소리가 평소보다 반 톤 낮았다.`,`${N[1]}只说了一句“这样啊”，声音比平时低了半度。`],
    N=>[`${N[0]+josa(N[0],'가')} 말했다. "나한테 말 안 한 게 이번이 처음은 아니지?" 대답하기 어려운 침묵이 흘렀다.`,`${N[1]}说：“没告诉我，这不是第一次了吧？”沉默变得很难接话。`],
    N=>[`${NJ(N)} 따지지 않았다. 대신 메시지 답장이 눈에 띄게 늦어졌다.`,`${N[1]}没有质问你，只是回消息明显变慢了。`],
    N=>[`${N[0]}의 눈이 붉어져 있었다. "다 알고 있었어. 네가 먼저 말해 주길 기다린 거야."`,`${N[1]}眼圈红了：“我早就知道了，只是在等你主动告诉我。”`],
    N=>[`${NJ(N)} 대답 없이 당신의 눈을 오래 바라봤다. 그날 밤 연락은 오지 않았다.`,`${N[1]}没有回答，只是久久地看着你。那天夜里，再没有消息。`]
  ];
  const RELIEF=[  // 알렸더니 의심이 줄었을 때
    [3,N=>[`${NJ(N)} 활짝 웃었다. "솔직하게 말해 줘서 고마워. 오히려 마음이 놓여."`,`${N[1]}笑开了：“谢谢你这么坦白，我反而安心了。”`]],
    [6,N=>[`${NJ(N)} 숨을 길게 내쉬었다. "말해 줘서 다행이야. 조금 걱정했거든."`,`${N[1]}长长地舒了口气：“你肯说就好，我刚才还有点担心。”`]],
    [10,N=>[`${N[0]}의 굳어 있던 어깨가 조금 내려왔다. "…그렇게 말해 주니까 한결 낫다. 앞으로도 그렇게 해 줘."`,`${N[1]}紧绷的肩膀松了一点：“……你这样说，我好受多了。以后也请这样。”`]]
  ];
  function reaction(kind,lvl,delta,N){
    lvl=Math.max(0,Math.min(10,lvl));
    if(kind==='tell'){
      if(delta<0){const r=RELIEF.find(x=>lvl<=x[0]);return r[1](N)}
      if(lvl===0)return[[`${NJ(N)} 고개를 끄덕였다. "그래, 잘 다녀왔어?"`,`${N[1]}点点头：“好，玩得开心吗？”`],[`${NJ(N)} 대수롭지 않게 웃었다. "다음에는 같이 가자."`,`${N[1]}不以为意地笑笑：“下次一起去。”`],[`${NJ(N)} 이야기를 끝까지 들어 주었다. "그랬구나. 재밌었겠다."`,`${N[1]}听你把话说完：“这样啊，一定很有意思。”`]][Math.floor(Math.random()*3)];
      return TELL[lvl](N);
    }
    return HIDE[lvl](N);
  }

  /* 연인이 이미 다른 사람을 통해 들었는지(숨은 판정): 의심이 높을수록, 좁은 교실일수록 소문이 먼저 닿는다.
   * 들었는데 내가 말하면 정직함으로 의심이 내려가고, 들었는데 말하지 않으면 '숨겼다'로 의심이 크게 오른다. */
  const heardOdds=before=>Math.min(.75,(hsSus(S)?.3:.18)+before*.06);
  const HEARD_TELL=N=>[`${NJ(N)} 고개를 끄덕였다. "응, 다른 사람한테 먼저 들었어. 그래도 네가 직접 말해 줘서 다행이야."`,`${N[1]}点点头：“嗯，我已经听别人说过了。不过你自己肯说，我就放心多了。”`];
  const HEARD_HIDE=N=>[`${NJ(N)} 낮게 말했다. "다른 사람한테 이미 들었어. 네가 먼저 말해 주길 기다렸는데."`,`${N[1]}低声说：“别人早就告诉我了。我一直在等你自己开口。”`];
  function answer(kind,P){
    const odds=(hsSus(S)?HS_ODDS:TELL_ODDS)[kind],N=NM(S,P),before=S.susT||0;
    const heard=Math.random()<heardOdds(before);
    let delta=0;
    if(heard)delta=kind==='tell'?(Math.random()<.8?-1:0):randInt(2,3);
    else if(Math.random()<rand(...odds.p))delta=randInt(...odds.up);
    else if(kind==='tell'&&Math.random()<.5)delta=-1;
    S.susT=Math.max(0,Math.min(10,before+delta));
    delta=S.susT-before;
    const told=kind==='tell';
    const text=heard?(told?HEARD_TELL(N):HEARD_HIDE(N)):reaction(kind,S.susT,delta,N);
    const head=delta?`疑心 ${delta>0?'+':'−'}${Math.abs(delta)}`:'疑心不变';
    return `<div class="rc ${delta>0?'susc':'up'}"><div><b>${head}<span class="ko i">${N[0]}의 의심 ${S.susT}/10</span></b><div class="chg">${L(text)}</div></div></div>`;
  }

  function ask(k){
    const next=app.querySelector('#nx'),P=curP(S);
    if(!next||!P)return;
    const N=NM(S,P),O=NM(S,k),box=document.createElement('div');
    box.className='telling';
    const btn=(kind,zh,ko)=>`<button type="button" class="choice" data-tell="${kind}">${L([ko,zh])}</button>`;
    box.innerHTML=`<div class="rc susc"><div><b>要告诉恋人吗？<span class="ko i">연인에게 알릴까?</span></b><div class="chg">${L([`${N[0]} 없이 ${O[0]+josa(O[0],'와')} 시간을 보냈다.`,`${N[1]}不在场，你和${O[1]}单独相处了。`])}</div></div></div><div class="choices">${btn('tell',`告诉${N[1]}`,`${N[0]}에게 알린다`)}${btn('hide','先不说','말하지 않는다')}</div>`;
    next.before(box);
    next.style.display='none';
    box.querySelectorAll('[data-tell]').forEach(b=>b.onclick=()=>{
      box.innerHTML=answer(b.dataset.tell,P);
      next.style.display='';
      saveGame();
    });
  }

  const baseChoose=choose;
  choose=(c,o)=>{
    const k=aloneWith(c,o),P=curP(S);
    baseChoose(c,o);
    if(k&&curP(S)===P&&!dead()){susSync(S);ask(k)}
  };

  /* ───── 의심도에 따른 미행·탐정 사건 (연인마다 한 번) ───── */
  const PREFIX={modern:'BJ_',palace:'PC_',tang:'CA_'};
  const clamp10=n=>Math.max(0,Math.min(10,n));
  const WATCH=(id,g,lvl,adultOnly,make)=>EV(id,0,9999,s=>{
    const P=curP(s);
    if(!P||GK(s)!==g||!s.rel[P]||s.rel[P].gone||(adultOnly&&STAGE(s)!=='ad'))return false;
    susSync(s);
    return s.susT>=(hsSus(s)&&lvl===5?4:lvl)&&!(s.susDone||{})[id];
  },s=>{
    s.fired.delete(id);
    const P=susSync(s),N=NM(s,P);
    s.susDone=s.susDone||{};s.susDone[id]=1;
    return{kl:['疑心 · 被盯上了','의심 · 지켜보는 눈'],meet:[P],...make(s,P,N)};
  });

  const tail=(g,h,x)=>WATCH(`${PREFIX[g]}watch_tail`,g,5,false,(s,P,N)=>({
    t:['따라오는 시선','身后的视线'],h,x:[x(N)],c:[
      {t:['걸음을 멈추고 뒤를 확인한다','停下脚步，回头查看'],nosus:1,run:v=>{v.susT=clamp10(v.susT+1)},r:[`모퉁이에서 낯익은 옷자락이 급히 사라졌다. ${N[0]}의 친구였다.`,`拐角处一片熟悉的衣角匆匆闪过。是${N[1]}的朋友。`]},
      {t:['모른 척하고 곧장 집으로 간다','装作没发现，直接回家'],nosus:1,r:['집 앞에 다다를 때까지 발소리는 일정한 거리를 지켰다.','直到家门口，那脚步声一直保持着同样的距离。']},
      {t:[`${N[0]}에게 먼저 연락해 지금 어디 있는지 알린다`,`主动联系${N[1]}，说明自己在哪儿`],nosus:1,trust:2,r:[`잠시 뒤 답이 왔다. "…알았어. 조심히 들어가." 등 뒤의 시선이 사라졌다.`,`过了一会儿对方回了：“……知道了，路上小心。”身后的视线消失了。`]}]}));

  const detective=(g,adultOnly,h,x,who)=>WATCH(`${PREFIX[g]}watch_spy`,g,8,adultOnly,(s,P,N)=>{
    const caught=s.cheat>0;
    return{t:who.t,h,x:[x(N)],c:[
      {t:[`${N[0]} 앞에 증거를 내밀고 따진다`,`把证据摆到${N[1]}面前质问`],nosus:1,rel:{[P]:-1},run:v=>{v.susM=clamp10(v.susM+2)},r:[`${N[0]+josa(N[0],'는')} 부인하지 않았다. "그렇게라도 알고 싶었어." 서로를 보는 눈이 차가워졌다.`,`${N[1]}没有否认：“我只能用这种办法弄清楚。”你们看彼此的眼神冷了下来。`]},
      {t:['숨길 것이 없다며 일정과 만난 사람을 모두 공개한다','“我没什么可瞒的”，把行程和见过的人全部公开'],nosus:1,run:v=>{v.susT=clamp10(caught?10:v.susT-4)},
        r:caught?[`기록을 맞춰 보던 ${N[0]}의 손이 멈췄다. 숨긴 날짜가 그대로 드러났다.`,`${N[1]}对着记录一条条核对，手忽然停住了。你瞒过的日子露了出来。`]:[`${N[0]+josa(N[0],'는')} 한참 들여다보다 ${who.stop[0]}. "미안해. 내가 지나쳤어."`,`${N[1]}看了很久，${who.stop[1]}：“对不起，是我过分了。”`]},
      {t:[who.dodge[0],who.dodge[1]],nosus:1,run:v=>{v.susT=clamp10(Math.random()<.5?v.susT+2:v.susT-1)},r:['따돌리는 데는 성공한 것 같았다. 그게 오히려 어떻게 보였을지는 알 수 없다.','看样子是甩掉了。只是这样一来在对方眼里成了什么样，就不好说了。']}]};
  });

  const M_H=['중국 대도시에는 "사가정탐(私家侦探)"을 내세워 미행과 뒷조사를 해 주는 업체가 있었지만, 사생활 침해라서 법으로 허용되지 않는 일이었다.','中国大城市里有打着“私家侦探”旗号跟踪、调查的人，但这类行为侵犯隐私，并不合法。'];
  const P_H=['궁중에서는 시비와 내관이 눈과 귀 노릇을 했다. 누가 어디에 갔는지는 하루가 지나기 전에 전해졌다.','宫里的侍女和内官就是耳目。谁去了哪里，不出一天就会传开。'];
  const T_H=['당 장안은 방(坊)마다 문이 있고 밤 통행이 금지되어, 누가 드나드는지 사람을 사서 살피기 어렵지 않았다.','唐长安各坊有门、夜里禁行，雇人盯着谁进出并不难。'];
  const list={
    modern:[
      tail('modern',M_H,N=>[`며칠째 뒤통수가 따갑다. 지하철에서도, 골목에서도 누군가 따라오는 것 같다. 문득 요즘 ${N[0]+josa(N[0],'가')} 당신의 일정을 자주 묻던 것이 떠올랐다.`,`这几天总觉得背后有人看着。地铁里、巷子里，好像都有人跟着。你忽然想起，${N[1]}最近老问你的行程。`]),
      detective('modern',true,M_H,N=>[`카페 유리창에 비친 남자가 당신을 향해 휴대폰을 들고 있다. 그가 떨어뜨린 명함에는 "商务调查(상무 조사)"라고 적혀 있고, 뒷면에는 ${N[0]}의 번호가 있었다.`,`咖啡馆的玻璃上，映出一个男人正举着手机对着你。他掉下的名片印着“商务调查”，背面写着${N[1]}的号码。`],
        {t:['붙여진 탐정','雇来的私家侦探'],stop:['조사 업체에 전화를 걸어 의뢰를 취소했다','打电话取消了委托'],dodge:['택시를 갈아타며 탐정을 따돌린다','换乘出租车甩掉侦探']})],
    palace:[
      tail('palace',P_H,N=>[`회랑을 돌 때마다 같은 시비의 치맛자락이 보인다. ${N[0]+josa(N[0],'가')} 곁에 두던 아이다.`,`每转过一道回廊，都能看见同一个侍女的裙角。那是常跟在${N[1]}身边的人。`]),
      detective('palace',false,P_H,N=>[`처소의 어린 내관이 울면서 털어놓았다. 당신이 드나든 곳을 적어 바치는 대가로 은을 받았고, 시킨 사람은 ${N[0]}라고 했다.`,`住处的小内官哭着招了：有人给他银子，让他记下你去过的地方。指使他的是${N[1]}。`],
        {t:['붙여 둔 밀정','安插的眼线'],stop:['내관을 불러 그 일을 그만두게 했다','叫回内官，让他别再盯了'],dodge:['옷을 바꿔 입고 샛문으로 다녀 밀정을 따돌린다','换了衣裳走角门，甩掉眼线']})],
    tang:[
      tail('tang',T_H,N=>[`서시에서부터 삿갓을 눌러쓴 사내가 같은 골목을 따라 돈다. 요즘 ${N[0]+josa(N[0],'가')} 당신의 행선지를 자주 물었다.`,`从西市起，一个压低斗笠的汉子就跟着你拐同样的巷子。最近${N[1]}总问你要去哪儿。`]),
      detective('tang',false,T_H,N=>[`방문을 지키는 노인이 귀띔했다. "돈 받고 남의 뒤를 캐는 자가 당신을 묻더이다. 품에서 꺼낸 게 ${N[0]}의 서신이었소."`,`守坊门的老人悄悄告诉你：“有个专收钱打探人家事的在问你。他怀里掏出的，是${N[1]}的书信。”`],
        {t:['돈으로 산 눈','花钱雇来的眼睛'],stop:['삯을 치러 사람을 돌려보냈다','付了工钱把人打发走了'],dodge:['통금 북소리에 맞춰 다른 방으로 빠져 뒤를 끊는다','趁着暮鼓溜进别的坊，断了尾巴']})]};
  const add=(D,keys)=>{if(D&&D.inter)D.inter.unshift(...keys.flatMap(k=>list[k]))};
  add(G.modern,['modern']);add(G.palace,['palace']);add(G.tang,['tang']);add(G.hist,['palace','tang']);
})();
