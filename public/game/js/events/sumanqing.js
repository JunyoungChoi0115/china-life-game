/* 현대극 · 쑤만칭(苏曼青) 전용 루트. 남자 주인공 전용. 초상: img/real·img/2d/sumanqing.jpg */
(()=>{
 const ID='sumanqing', F={contact:'sm_contact',acquaintance:'sm_acquaintance',closed:'sm_closed',ended:'sm_ended',informed:'sm_partner_informed'};
 const ensure=s=>{s.rel=s.rel||{};if(!s.rel[ID])s.rel[ID]={v:0,pt:0,met:false,gone:false};return s.rel[ID]};
 /* 쑤만칭은 남성 주인공의 현대극에서 호텔 브랜드 행사·업계 사교 모임으로 만나는 인물이다.
  * 만남 자격은 공통 rakeSlot()이 판정한다: 과거 외도 1회 이상, 1회면 후보 1명, 2회 이상이면 두 후보.
  */
 const eligible=s=>GK(s)==='modern'&&s.p.g==='m'&&rakeSlot(s,ID);
 const after=(s,n)=>s.smAt==null||s.anc>=s.smAt+n;
 const mark=(s,k)=>{s.f.add(k);s.smAt=s.anc};
 const p={id:ID,img:s=>s&&s.f&&s.f.has('sm_3')&&HAS.has('sumanqing_b')?'sumanqing_b':'sumanqing',n:['쑤만칭','苏曼青'],g:'f',role:['상하이 고급 호텔 브랜드 마케팅 디렉터','上海高端酒店品牌营销总监']};
 if(!G.modern.people.some(x=>x.id===ID))G.modern.people.push(p);
 if(typeof ROM!=='undefined'&&ROM.modern&&!ROM.modern.includes(ID))ROM.modern.push(ID);
 if(typeof AGEGAP!=='undefined')AGEGAP[ID]=0;
 if(typeof CHARM!=='undefined')CHARM[ID]=['세련된 사교가','擅长社交的都市女性'];
 const add=(id,y0,y1,flag,cond,make)=>EV(id,y0,y1,s=>{
   ensure(s);return eligible(s)&&!s.f.has(F.closed)&&!s.f.has(F.ended)&&(!flag||!s.f.has(flag))&&cond(s);
 },s=>{const P=curP(s);return P&&P!==ID&&AFF[id]&&!s.f.has('sm_open_agreed')&&!s.f.has(F.informed)?AFF[id](s,NM(s,ID),P,NM(s,P)):make(s,NM(s,ID),P,P?NM(s,P):null)});

 /* ── 현재 연인이 있는 채로 쑤만칭과 이어진 경우: '오해'가 아니라 실제 바람(外遇)의 갈등·인과응보로 전개 ── */
 const jo=(w,p)=>(typeof JOS!=='undefined'&&JOS[p])?josa(w,p):p, J=(a,p)=>a[0]+jo(a[0],p);
 const EXPOSE=(x,P,n)=>{x.susT=Math.min(10,(x.susT||0)+n)};
 const AFF={
  rake_sumanqing_2:(s,N,P,PN)=>({k:'event',kl:['外遇 · 겹친 약속','바람 · 겹친 약속'],meet:[ID],t:['겹친 저녁 약속','重叠的晚餐约定'],
   h:['연인이 있는 사람이 다른 사람과 사적으로 만나는 일은 상대가 알게 되는 순간 신뢰의 문제가 된다. 거짓말은 한 번 시작하면 다음 거짓말을 부른다.','有恋人的人私下与别人约会，一旦被对方知道，就成了信任问题。谎言一旦开了头，就会引出下一个谎言。'],
   x:[[`${J(PN,'와')}의 기념일 저녁과 ${J(N,'의')} 호텔 초대가 같은 날로 겹쳤다. ${J(N,'는')} 웃으며 말했다. "오늘은 와 주는 거죠? 연인과 약속 없다면서요."`,`你和${PN[1]}的纪念日晚餐，与${N[1]}的酒店邀约撞在了同一天。${N[1]}笑着说：“今晚你会来吧？你不是说和恋人没有安排吗？”`]],
   c:[
    {aff:1,t:[`${J(PN,'에게')} 야근이라고 둘러대고 ${J(N,'에게')} 간다`,`对${PN[1]}撒谎说要加班，去赴${N[1]}的约`],rom:1,rel:{[ID]:2,[P]:-1},set:['sm_2','sm_lied'],run:x=>{EXPOSE(x,P,1);mark(x,'sm_2')},r:[`"그래, 무리하지 마." ${J(PN,'의')} 목소리는 담담했지만 전화를 끊은 뒤 한참 화면이 켜져 있었다.`,`“好，别太累了。”${PN[1]}的声音很平静，挂断后屏幕却亮了很久。`]},
    {t:[`${J(PN,'와')}의 약속을 지키고 ${J(N,'의')} 초대를 거절한다`.replace(PN[0]+'와',J(PN,'와')),`守住和${PN[1]}的约定，谢绝${N[1]}的邀请`],rel:{[ID]:-1,[P]:2},set:['sm_2','sm_kept_partner'],run:x=>mark(x,'sm_2'),r:[`${J(N,'는')} 짧게 답했다. "알겠어요. 다음엔 순서를 정해 두세요." 메시지는 거기서 끊겼다.`,`${N[1]}简短地回：“知道了。下次先想好顺序吧。”消息到此中断。`]},
    {t:[`${J(N,'에게')} ${J(PN,'의')} 존재를 밝히고 관계를 정리한다`.replace(PN[0]+'의',PN[0]+jo(PN[0],'의')),`向${N[1]}坦白${PN[1]}的存在，并结束这段关系`],honest:1,rel:{[ID]:-2,[P]:1},set:['sm_2',F.closed],run:x=>{x.cheat=0;x.cheatWith=null;mark(x,'sm_2')},r:['그녀는 오래 침묵하다가 말했다. "처음부터 말했어야죠." 명함을 다시 지갑에 넣고 돌아섰다.','她沉默了很久：“你一开始就该说的。”把名片放回钱包，转身离开。']},
    {t:[`${J(PN,'에게')} ${J(N,'와')}의 일을 먼저 털어놓는다`.replace(N[0]+'와',J(N,'와')),`主动向${PN[1]}坦白与${N[1]}的事`],honest:1,rel:{[ID]:-1,[P]:-2},set:['sm_2',F.informed],run:x=>{x.cheat=0;x.cheatWith=null;x.susT=Math.max(x.susT||0,8);mark(x,'sm_2')},r:[`${J(PN,'는')} 한참 말이 없었다. "고마워, 말해줘서. 그런데 지금은 얼굴 보기 힘들어."`,`${PN[1]}沉默了很久：“谢谢你告诉我。不过现在，我不太想看到你。”`]}
   ]}),
  rake_sumanqing_3:(s,N,P,PN)=>({k:'event',kl:['外遇 · 서운함','바람 · 연인의 서운함'],meet:[ID],t:['출장이라는 이름','以出差为名'],
   h:['반복되는 거짓 일정은 상대에게 먼저 쌓이는 서운함으로 돌아온다. 중국 직장인에게 주말 출장은 흔한 변명이라 오히려 의심을 키우기 쉽다.','反复出现的假行程，会先变成对方心里累积的委屈。周末出差在职场里是常见借口，反而更容易引起怀疑。'],
   x:[[`${J(PN,'가')} 조용히 말했다. "요즘 주말마다 출장이네. 우리가 같이 보낸 시간이 언제였더라?" 같은 시각, ${J(N,'에게')}서 다음 주 상하이 일정이 도착했다.`,`${PN[1]}轻声说：“最近每个周末都在出差。我们上次一起过是什么时候来着？”同一时刻，${N[1]}发来了下周的上海行程。`]],
   c:[
    {aff:1,t:['출장이라고 둘러대고 상하이로 간다','说是出差，照样去上海'],rom:1,rel:{[ID]:2,[P]:-2},set:['sm_3','sm_trip'],run:x=>{EXPOSE(x,P,2);mark(x,'sm_3')},r:[`호텔 라운지에서 ${J(N,'는')} 행복해 보였지만, 휴대폰 속 ${J(PN,'의')} 마지막 메시지는 읽고도 답하지 못했다.`,`在酒店休息室里${N[1]}很开心，而你却对着手机里${PN[1]}的最后一条消息，读了也没能回复。`]},
    {t:[`이번 주말은 ${J(PN,'와')} 함께 보낸다`.replace(PN[0]+'와',J(PN,'와')).replace('이번 주말은 ','이번 주말은 '),`这个周末留给${PN[1]}`],rel:{[ID]:-1,[P]:2},set:['sm_3','sm_weekend_home'],run:x=>mark(x,'sm_3'),r:[`오랜만에 둘이 장을 보고 밥을 했다. ${J(N,'에게')}는 "바빠서 못 가요"라고만 보냈다.`,`难得两个人一起买菜、做饭。你只给${N[1]}回了一句“太忙了去不了”。`]},
    {t:['서운해하는 마음을 인정하고 솔직히 사과한다','承认对方的委屈，坦率道歉'],honest:1,rel:{[P]:1},set:['sm_3','sm_guilt'],run:x=>{x.susT=Math.max(0,(x.susT||0)-1);mark(x,'sm_3')},r:['"미안해. 요즘 내가 너한테 소홀했어." 사과는 진심이었지만 무엇이 소홀했는지는 끝내 말하지 못했다.','“对不起，最近我忽略你了。”道歉是真心的，可到底忽略在哪，你终究没说出口。']},
    {t:[`${J(N,'에게')} 더는 만나지 않겠다고 말한다`,`对${N[1]}说不会再见面了`],honest:1,rel:{[ID]:-2,[P]:1},set:['sm_3',F.closed],run:x=>{x.cheat=0;x.cheatWith=null;mark(x,'sm_3')},r:['그녀는 끝내 답하지 않았다. 한 달 뒤 업계 행사 사진에서 그녀는 다른 사람 옆에 서 있었다.','她始终没有回复。一个月后的行业活动照片里，她已站在别人身旁。']}
   ]}),
  rake_sumanqing_4:(s,N,P,PN)=>({k:'event',kl:['外遇 · 인과응보','바람 · 들켜 버린 쪽'],meet:[ID],t:['잠금 화면 속 얼굴','锁屏上的那张脸'],
   h:['"당신만 특별하다"는 말을 들은 쪽이 다른 연인의 존재를 알게 되면, 속은 사람의 분노는 상대를 향한다. 바람은 관계 전체가 흔들리는 일이다.','当听到“只有你特别”的人发现你还有另一位恋人，被欺骗者的愤怒会冲着你来。出轨动摇的是整个关系网。'],
   x:[[`테이블에 놓아 둔 휴대폰 잠금 화면에 ${J(PN,'의')} 메시지가 떴다. ${J(N,'가')} 그것을 읽고 잔을 내려놓았다. "연인이 있다고요? 나만 특별하다더니."`,`桌上手机的锁屏弹出${PN[1]}的消息，${N[1]}看完，放下了酒杯：“你有恋人？你不是说只有我特别吗？”`]],
   c:[
    {aff:1,t:['사실이라고 인정하고 사과한다','承认是真的，并向她道歉'],rel:{[ID]:-1},set:['sm_4','sm_exposed'],run:x=>{x.smRv=Math.random()<.5;if(x.smRv){EXPOSE(x,P,3);addRelPts(x,P,-1)}mark(x,'sm_4')},r:x=>x.smRv?[`${J(N,'는')} 고개를 끄덕이며 일어섰다. "그 사람, 알 권리는 있겠죠." 며칠 뒤 ${J(PN,'에게')} 익명의 메시지가 도착했다.`,`${N[1]}点点头站起身：“那个人，总有知情的权利吧。”几天后，${PN[1]}收到了一条匿名消息。`]:['그녀는 오래 당신을 바라보다 말했다. "…일단은 여기까지만 들을게요." 술값은 각자 냈다.','她看了你很久：“……我先只听到这里。”这顿酒，两人各付各的。']},
    {aff:1,t:['끝까지 부인하며 오해라고 말한다','一口咬定是误会，矢口否认'],rom:1,rel:{[ID]:-2,[P]:-1},set:['sm_4','sm_denied'],run:x=>{EXPOSE(x,P,2);mark(x,'sm_4')},r:['"거짓말이 서툴러요." 그녀는 당신의 휴대폰 속 사진 한 장을 가리켰다. 신뢰가 사라진 자리에 차가운 침묵만 남았다.','“你不太会撒谎。”她指了指你手机里的一张照片。信任消失之处，只剩冰冷的沉默。']},
    {t:[`${J(PN,'와')} 헤어지고 ${J(N,'와')} 정식으로 시작하겠다고 말한다`.replace(PN[0]+'와',J(PN,'와')).replace(N[0]+'와',J(N,'와')),`说要和${PN[1]}分手，与${N[1]}正式开始`],rom:1,rel:{[ID]:2},set:['sm_4','sm_leave_partner'],run:x=>{mark(x,'sm_4')},r:[`${J(N,'는')} 대답을 미룬 채 말했다. "말로만 하지 말고, 정리하고 오세요."`,`${N[1]}没有当场答应：“别只说说而已，先处理干净再来。”`]},
    {t:[`${J(N,'에게')} 관계를 끝내자고 하고 ${J(PN,'에게')} 돌아간다`.replace(PN[0]+'에게',PN[0]+jo(PN[0],'에게')),`对${N[1]}提出结束，回到${PN[1]}身边`],honest:1,rel:{[ID]:-2,[P]:1},set:['sm_4',F.closed],run:x=>{x.cheat=0;x.cheatWith=null;mark(x,'sm_4')},r:['그녀는 코웃음을 쳤다. "이제 와서 착한 사람 되려고요?" 하지만 더 붙잡지는 않았다.','她冷笑一声：“现在才想当好人？”但没有再挽留。']}
   ]}),
  rake_sumanqing_5:(s,N,P,PN)=>({k:'event',kl:['外遇 · 발각','바람 · 들통난 영수증'],meet:[ID],t:['지갑 속 영수증','钱包里的小票'],
   h:['중국 호텔 영수증(发票)에는 날짜와 호텔 이름이 그대로 찍힌다. 작은 종이 한 장이 오랜 거짓말의 증거가 되기도 한다.','中国酒店的发票上会清楚印着日期和酒店名称。一张小小的纸，也可能成为长久谎言的证据。'],
   x:[[`${J(PN,'가')} 세탁 전 외투 주머니에서 호텔 영수증을 꺼냈다. 날짜는 당신이 "야근이었다"고 했던 그날이다. ${J(PN,'는')} 화내지 않았다. 목소리가 오히려 더 조용했다.`,`${PN[1]}从洗衣前的外套口袋里掏出一张酒店发票。日期正是你说“加班”的那天。${PN[1]}没有发火，声音反而更轻。`]],
   c:[
    {t:['사실을 인정하고 사과한다','承认事实，并道歉'],honest:1,rel:{[P]:-2,[ID]:-1},set:['sm_5','sm_confessed'],run:x=>{x.susT=10;x.cheat=0;x.cheatWith=null;mark(x,'sm_5')},r:[`${J(PN,'는')} 한참 뒤에야 입을 열었다. "화가 나는 것보다, 지금까지 웃으며 거짓말한 게 더 아파."`,`${PN[1]}过了很久才开口：“比起生气，更让我难受的是，你一直笑着对我撒谎。”`]},
    {aff:1,t:['"고객 접대였다"고 둘러댄다','解释说是“招待客户”'],rel:{[P]:-2},set:['sm_5','sm_excuse'],run:x=>{EXPOSE(x,P,3);mark(x,'sm_5')},r:[`"그럼 그 고객 이름을 알려줘." ${J(PN,'의')} 말에 대답하지 못했다. 둘러댄 이야기는 오히려 의심을 키웠다.`,`“那就告诉我客户的名字。”你答不上来。圆谎的说辞，反而加重了怀疑。`]},
    {aff:1,t:['"왜 내 물건을 뒤져?" 되레 화를 낸다','反过来质问：“你为什么翻我的东西？”'],rel:{[P]:-3},set:['sm_5','sm_angry'],run:x=>{EXPOSE(x,P,4);mark(x,'sm_5')},r:[`${J(PN,'는')} 영수증을 식탁 위에 올려놓고 조용히 일어났다. 닫히는 문소리가 평소보다 컸다.`,`${PN[1]}把发票放在餐桌上，安静地站起身。关门声比平时重了许多。`]},
    {t:[`${J(N,'와')} 완전히 끝내고 ${J(PN,'에게')} 매달리듯 용서를 구한다`.replace(N[0]+'와',J(N,'와')).replace(PN[0]+'에게',PN[0]+jo(PN[0],'에게')),`彻底与${N[1]}断绝，恳求${PN[1]}原谅`],honest:1,rel:{[ID]:-3,[P]:-1},set:['sm_5',F.closed],run:x=>{x.cheat=0;x.cheatWith=null;x.susT=Math.max(x.susT||0,7);mark(x,'sm_5')},r:[`${J(PN,'는')} "다시 믿을 수 있을지는 모르겠어"라고 했다. 그래도 문은 완전히 닫히지 않았다.`,`${PN[1]}说：“我不知道还能不能再信你。”不过，门没有彻底关上。`]}
   ]}),
  rake_sumanqing_6:(s,N,P,PN)=>({k:'event',kl:['外遇 · 선택의 때','바람 · 선택의 때'],meet:[ID],t:['두 사람 사이에서','在两个人之间'],
   h:['두 관계를 동시에 유지하는 일은 오래갈 수 없다. 결국 한쪽을 선택하거나 둘 다 잃는 순간이 온다.','同时维持两段关系不可能长久。终究会到必须选一边、或两边都失去的时刻。'],
   x:[[`${J(N,'가')} 창가에서 물었다. "이제 정해요. 그 사람이에요, 나예요?" 같은 시각 ${J(PN,'에게')}서도 "오늘은 꼭 얘기하자"는 메시지가 왔다.`,`${N[1]}在窗边问：“现在决定吧，是那个人，还是我？”同一时刻，${PN[1]}也发来消息：“今天一定要谈谈。”`]],
   c:[
    {t:[`${J(PN,'와')} 헤어지고 ${J(N,'와')} 정식으로 연인이 된다`.replace(PN[0]+'와',J(PN,'와')).replace(N[0]+'와',J(N,'와')),`与${PN[1]}分手，和${N[1]}正式成为恋人`],rom:1,rel:{[ID]:3},set:['sm_6',F.ended],run:x=>{choosePartner(ID)(x);mark(x,'sm_6')},r:[`${J(PN,'에게')} 이별을 말하는 건 생각보다 훨씬 오래 걸렸다. 새로 시작한 관계는 처음부터 미안함 위에 놓여 있었다.`,`向${PN[1]}说分手，比想象中漫长得多。新的关系，从一开始就建立在愧疚之上。`]},
    {t:[`${J(N,'와')} 끝내고 ${J(PN,'와')} 다시 시작해 보려 한다`.replace(N[0]+'와',J(N,'와')).replace(PN[0]+'와',J(PN,'와')),`结束与${N[1]}的关系，试着和${PN[1]}重新开始`],honest:1,rel:{[ID]:-3,[P]:1},set:['sm_6',F.closed,F.ended],run:x=>{x.cheat=0;x.cheatWith=null;mark(x,'sm_6');x.rel[ID].gone=true},r:['그녀는 명함을 테이블에 올려 두고 일어났다. "후회하지 마요." 그 말이 오래 남았다.','她把名片放在桌上起身：“别后悔。”这句话在你心里留了很久。']},
    {aff:1,t:['둘 다 선택하지 못하고 시간을 끈다','两个都选不了，只好拖着'],rel:{[ID]:-1,[P]:-2},set:['sm_6','sm_stall',F.ended],run:x=>{EXPOSE(x,P,3);mark(x,'sm_6')},r:['끝내 답하지 못한 채 두 사람 모두에게서 연락이 줄어들었다. 선택을 미룬 대가는 둘 다를 잃을 위험이었다.','你始终没有给出答案，两人的联系都渐渐少了。拖延选择的代价，是可能两边都失去。']}
   ]})
 };
 const E=[];
 E.push(add('meet_sumanqing',2018,2024,null,s=>!s.rel[ID].met,(s,N,P,PN)=>({
  k:'event',kl:['酒店夜色 · 初见','호텔의 밤 · 첫 만남'],meet:[ID],t:['호텔 바의 명함','酒店酒吧的名片'],
  h:['상하이의 고급 호텔은 브랜드 행사와 업계 사교 모임이 자주 열리는 장소다. 업무상 친절과 사적인 호감은 비슷해 보일 수 있지만, 관계의 경계는 직접 확인해야 한다.','上海的高端酒店经常举办品牌活动与行业社交。工作上的热情和私人好感有时很相似，但关系边界仍需当面确认。'],
  x:[[N[0]+josa(N[0],'는')+' 호텔 브랜드 행사 뒤 바에서 업계 사람들과 인사를 나누고 있었다. 당신을 알아본 그녀가 명함을 건넸다. “苏曼青. 다음 행사에서도 만나겠네요.”'+(P?' 휴대폰에는 '+PN[0]+'의 메시지가 와 있다.':''),N[1]+'在酒店品牌活动后的酒吧与业内人士寒暄。认出你后，她递来名片：“苏曼青。下次活动还会见面的。”'+(P?'手机上还有'+PN[1]+'发来的消息。':'')]],
  c:[
   {t:['명함을 받고 다음에 따로 만나자고 제안한다','收下名片，提议下次单独见面'],rel:{[ID]:2},set:[F.contact],run:x=>{x.rel[ID].met=true;mark(x,'sm_met')},r:['그녀는 다음 주 저녁을 비워 두었다.','她把下周的一个晚上留了出来。']},
   {t:['업계 인맥으로만 지내자며 연락처를 교환한다','交换联系方式，只保持业内往来'],rel:{[ID]:1},set:[F.acquaintance],run:x=>{x.rel[ID].met=true;mark(x,'sm_met')},r:['명함 뒷면에 행사 담당자의 연락처도 적어 주었다. 사적인 약속은 잡지 않았다.','她还在名片背面写下活动负责人的联系方式，没有约私人见面。']},
   {t:['정중히 거절하고 현재 생활로 돌아간다','礼貌谢绝，回到自己的生活'],rel:{[ID]:-1},set:[F.closed],run:x=>{x.rel[ID].met=true},r:['그날의 만남은 업계 행사에서 스친 인연으로 남았다.','这次相遇只成为行业活动中的一次擦肩。']},
   ...(P?[{t:[PN[0]+'에게 먼저 알리고 명함을 정리한다','先告诉'+PN[1]+'，再收起名片'],rel:{[ID]:-1,[curP(s)]:1},set:[F.closed,F.informed],run:x=>{x.rel[ID].met=true},r:['현재 연인에게 먼저 알렸다. 쑤만칭도 더 연락하지 않겠다고 답했다.','你先告诉了现任伴侣。苏曼青也回复说不会再继续联系。']}]:[])
  ]})));
 E.push(add('rake_sumanqing_1',2019,2024,'sm_1',s=>(s.f.has(F.contact)||s.f.has(F.acquaintance))&&after(s,1),(s,N,P,PN)=>({
  k:'event',kl:['深夜邀约 · 靠近','심야의 초대 · 가까워짐'],meet:[ID],t:['새벽의 초대','深夜的邀约'],
  h:['늦은 시간의 즉흥적인 초대가 반드시 특별한 관계를 뜻하지는 않는다. 서로의 일정과 기대를 확인하는 대화가 필요하다.','深夜的临时邀约并不一定意味着特殊关系。双方需要谈清各自的时间安排与期待。'],
  x:[[N[0]+'에게서 밤 11시가 넘은 뒤 메시지가 왔다. “호텔 라운지에 잠깐 들를래요? 오늘은 아직 집에 가고 싶지 않네요.” 곧이어 다른 약속이 있다는 말도 덧붙였다.',N[1]+'在晚上十一点后发来消息：“要不要来酒店休息室坐坐？我今晚还不想回家。”随后她又提到，自己还有另一个约会。']],
  c:[
   {t:['가볍게 만나되 서로의 기대를 먼저 확인한다','可以见面，但先确认彼此的期待'],rel:{[ID]:1},set:['sm_1','sm_boundary'],run:x=>mark(x,'sm_1'),r:['서로 무엇을 원하는지 먼저 말하기로 했다.','你们约定先说清彼此想要什么。']},
   {t:['다른 약속이 있는지 솔직하게 묻는다','坦率询问她是否还有其他约会'],rel:{[ID]:1},set:['sm_1','sm_truth'],run:x=>mark(x,'sm_1'),r:['그녀는 숨기지 않겠다고 했다. 다만 사생활을 모두 설명할 의무는 없다고 덧붙였다.','她答应不隐瞒，但也说自己没有义务解释所有私人生活。']},
   {t:['오늘은 만나지 않고 다른 날을 잡는다','今晚不见，改约其他时间'],rel:{[ID]:0},set:['sm_1','sm_slow'],run:x=>mark(x,'sm_1'),r:['그녀는 흔쾌히 다음 주로 약속을 옮겼다.','她爽快地把约定改到了下周。']},
   ...(P?[{t:[PN[0]+'에게 상황을 알리고 초대를 거절한다','告诉'+PN[1]+'情况并谢绝邀约'],rel:{[ID]:-1,[curP(s)]:1},set:['sm_1',F.informed,F.closed],run:x=>mark(x,'sm_1'),r:['현재 연인에게 먼저 알렸다.','你先告诉了现任伴侣。']}]:[])
  ]})));
 E.push(add('rake_sumanqing_2',2020,2024,'sm_2',s=>s.f.has('sm_1')&&after(s,1),(s,N,P,PN)=>({
  k:'event',kl:['重叠的晚餐 · 选择','겹친 저녁 약속 · 선택'],meet:[ID],t:['겹친 저녁 약속','重叠的晚餐约定'],
  h:['동시에 여러 사람을 만나는 것과 약속을 어기는 것은 다르다. 중요한 것은 관계 형태를 서로 알고 동의했는지, 정한 약속을 지켰는지다.','同时认识多个人与违背约定并不是一回事。关键在于双方是否知情同意关系形式，以及是否遵守约定。'],
  x:[[N[0]+josa(N[0],'가')+' 같은 저녁에 당신과 다른 사람에게 약속을 잡았다는 사실이 드러났다. “아직 독점 관계라고 합의한 적은 없잖아요.” 당신은 왜 지금까지 설명하지 않았는지 궁금했다.',N[1]+'被发现把同一个晚上分别约给了你和另一个人。她说：“我们还没约定过排他关系，不是吗？”你在意的是，为什么直到现在才听她说。']],
  c:[
   {t:['독점 관계를 원한다고 분명히 말한다','明确表示自己希望建立排他关系'],rel:{[ID]:2},set:['sm_2','sm_exclusive_request'],run:x=>mark(x,'sm_2'),r:['그녀는 당장 약속하지 않고 생각할 시간을 달라고 했다.','她没有立刻答应，只请求一些时间考虑。']},
   ...(!P?[{t:['서로 동의한다면 비독점 관계도 가능하다고 말한다','表示双方知情同意的话，也可以接受非排他关系'],rel:{[ID]:2},set:['sm_2','sm_open_talk'],run:x=>mark(x,'sm_2'),r:['서로 만나는 사람과 지켜야 할 약속을 숨기지 않는다는 원칙을 정했다.','你们约定不隐瞒交往对象，并遵守共同商定的规则。']}]:[]),
   ...(P?[{t:[PN[0]+'에게 사실을 알리고 세 사람이 동의하는 관계를 제안한다','告诉'+PN[1]+'实情，提议三方知情同意的关系'],fx:{bond:-1,hp:-1},rel:{[ID]:-1,[curP(s)]:-3},set:['sm_2','sm_open_talk',F.informed],run:x=>{mark(x,'sm_2');x.coldWar=true;x.susT=Math.max(x.susT||0,6)},r:[PN[0]+josa(PN[0],'는')+' 한참 말이 없다가 컵을 내려놓았다. "지금 나한테 다른 사람과 같이 만나도 되는지 허락해 달라는 거야? 그건 동의가 아니라 통보잖아." 쑤만칭에게도, 당신에게도 돌아온 것은 차가운 침묵이었다. 이 이야기는 한동안 두 사람 사이에서 꺼낼 수 없는 말이 되었다.',''+PN[1]+'沉默了很久，放下杯子：“你是在让我同意你同时和别人交往吗？这不是征求同意，是通知。”无论是苏曼青还是你，得到的都只有冰冷的沉默。这件事，很长时间里都成了你们之间不能再提的话题。']}]:[]),
   {t:['약속이 겹친 이유와 사전 고지가 없었던 점을 묻는다','询问约会重叠的原因，以及为何没有提前告知'],rel:{[ID]:1},set:['sm_2','sm_clarify'],run:x=>mark(x,'sm_2'),r:['그녀는 업무 일정표를 보여 주며 설명하고, 미리 알리지 않은 점은 사과했다.','她拿出工作日程解释，也为没有提前告知而道歉。']},
   {t:['기대가 다르다면 여기서 관계를 멈춘다','既然期待不同，就在此结束关系'],rel:{[ID]:-2},set:['sm_2',F.closed],run:x=>mark(x,'sm_2'),r:['서로 다른 기준을 억지로 맞추지 않기로 했다.','你们决定不勉强彼此接受不同的标准。']}
  ]})));
 E.push(add('rake_sumanqing_3',2020,2024,'sm_3',s=>s.f.has('sm_2')&&!s.f.has(F.closed)&&after(s,1),(s,N,P,PN)=>({
  k:'event',kl:['工作与边界','업무와 경계'],meet:[ID],t:['업무라는 이름','以工作为名'],
  h:['호텔 업계의 VIP 응대와 브랜드 행사는 사적인 저녁 약속처럼 보일 수 있다. 직업상 필요한 접촉인지, 합의한 관계의 경계를 넘은 일인지 구분해야 한다.','酒店业的贵宾接待与品牌活动有时看起来像私人晚餐。需要分清这是工作所需，还是越过了双方约定的关系边界。'],
  x:[[N[0]+josa(N[0],'가')+' VIP 고객과 저녁을 먹었다고 말했다. “브랜드 계약을 위한 자리였어요.” 하지만 행사 사진에는 업무가 끝난 뒤에도 둘이 함께 있는 모습이 찍혀 있었다.',N[1]+'说自己和VIP客户共进了晚餐：“那是为了品牌合作。”但活动照片显示，工作结束后两人仍待在一起。']],
  c:[
   {t:['업무 일정과 사적 만남을 구분해 사전에 알려 달라고 한다','要求她提前说明工作安排与私人会面'],rel:{[ID]:2},set:['sm_3','sm_work_boundary'],run:x=>mark(x,'sm_3'),r:['그녀는 앞으로 업무상 만남의 성격과 종료 시간을 미리 공유하겠다고 했다.','她答应今后提前说明商务会面的性质与结束时间。']},
   {t:['사진만으로 단정하지 않고 직접 사실을 확인한다','不凭照片下结论，直接核实事实'],rel:{[ID]:1},set:['sm_3','sm_factcheck'],run:x=>mark(x,'sm_3'),r:['설명은 일관됐지만, 앞으로도 같은 기준으로 확인하기로 했다.','她的解释前后一致，你们决定今后也按同一标准沟通。']},
   {t:['업무라는 설명을 존중하되 관계의 합의를 다시 확인한다','尊重她的工作解释，同时重新确认关系约定'],rel:{[ID]:1},set:['sm_3','sm_reconfirm'],run:x=>mark(x,'sm_3'),r:['두 사람은 업무상 사교와 사적인 친밀함을 어디서 구분할지 정리했다.','你们重新划定了商务社交与私人亲密关系的界限。']},
   {t:['설명이 계속 모호하다면 관계를 끝낸다','如果解释仍然含糊，就结束关系'],rel:{[ID]:-2},set:['sm_3',F.closed],run:x=>mark(x,'sm_3'),r:['당신은 불분명한 약속을 계속 감당하지 않기로 했다.','你决定不再承担含糊不清的约定。']}
  ]})));
 E.push(add('rake_sumanqing_4',2021,2024,'sm_4',s=>s.f.has('sm_3')&&!s.f.has(F.closed)&&after(s,1),(s,N,P,PN)=>({
  k:'event',kl:['特别的人 · 约定','특별한 사람 · 약속'],meet:[ID],t:['특별하다는 말','特别的人'],
  h:['“특별하다”는 말만으로 관계의 형태가 정해지지는 않는다. 말과 행동이 일치하는지, 서로의 기대가 같은지 확인해야 한다.','“你很特别”并不能自动定义关系。需要确认言行是否一致，以及双方期待是否相同。'],
  x:[[N[0]+josa(N[0],'가')+' “당신은 다른 사람과 달라요”라고 말했다. 하지만 그녀는 여전히 업계 모임에서 여러 사람과 가까운 모습으로 보인다.',N[1]+'说：“你和别人不一样。”但她在行业聚会上仍与许多人保持亲近。']],
  c:[
   {t:['말보다 행동으로 독점 여부를 보여 달라고 한다','要求她用行动说明是否愿意专一'],rel:{[ID]:2},set:['sm_4','sm_proof'],run:x=>mark(x,'sm_4'),r:['그녀는 생각할 시간을 달라고 했다. 당신은 실제 행동을 기다리기로 했다.','她请求一些时间。你决定等待实际行动。']},
   {t:['비독점 관계라면 서로 같은 자유와 고지 의무를 갖자고 한다','若维持非排他关系，就约定双方享有同等自由与告知义务'],rel:{[ID]:2},set:['sm_4','sm_equal_open'],run:x=>mark(x,'sm_4'),r:['한쪽만 자유로운 관계는 받아들이지 않기로 했다.','你们约定不接受只有一方享有自由的关系。']},
   {t:['당신이 원하는 관계를 다시 설명하고 답을 기다린다','再次说明自己想要的关系，并等待答复'],rel:{[ID]:1},set:['sm_4','sm_wait'],run:x=>mark(x,'sm_4'),r:['그녀는 다음 만남에서 분명히 답하겠다고 했다.','她答应在下次见面时给出明确答复。']},
   {t:['말과 행동이 다르다고 느껴 관계를 끝낸다','认为她言行不一，结束关系'],rel:{[ID]:-2},set:['sm_4',F.closed],run:x=>mark(x,'sm_4'),r:['당신은 더 이상 모호한 관계에 머물지 않기로 했다.','你决定不再停留在含糊的关系里。']}
  ]})));
 E.push(add('rake_sumanqing_5',2022,2024,'sm_5',s=>s.f.has('sm_4')&&!s.f.has(F.closed)&&after(s,1),(s,N,P,PN)=>({
  k:'event',kl:['公开与私密 · 失衡','공개와 사생활 · 불균형'],meet:[ID],t:['초대받지 못한 자리','没有被邀请的场合'],
  h:['업계 행사에서 연인을 소개하는 방식은 개인의 사생활과 직업적 평판이 맞물린 문제다. 공개를 강요할 수는 없지만, 한쪽만 숨겨지는 관계가 괜찮은지는 합의해야 한다.','在行业活动中如何介绍伴侣，涉及私人生活与职业声誉。不能强迫公开，但需要商量是否接受只有一方被隐藏的关系。'],
  x:[[N[0]+josa(N[0],'가')+' 주최한 호텔 행사에 당신은 초대받지 못했다. 그녀는 “업무 행사라 사적인 사람은 부르지 않았어요”라고 설명했다.',N[1]+'主持的酒店活动没有邀请你。她解释说：“那是工作活动，我没有邀请私人朋友。”']],
  c:[
   {t:['공개 여부보다 사전에 설명하고 서로 존중하는 방식을 합의한다','不强求公开，而是约定提前说明并互相尊重'],rel:{[ID]:2},set:['sm_5','sm_public_agree'],run:x=>mark(x,'sm_5'),r:['두 사람은 업무 행사와 사적인 자리를 구분해 서로에게 미리 알리기로 했다.','你们约定区分商务活动与私人场合，并提前告知彼此。']},
   {t:['계속 숨겨지는 관계는 받아들일 수 없다고 말한다','表示无法接受一直被隐藏的关系'],rel:{[ID]:1},set:['sm_5','sm_public_request'],run:x=>mark(x,'sm_5'),r:['그녀는 공개할 수 있는 범위와 시기를 구체적으로 이야기하기로 했다.','她答应具体讨论能够公开的范围与时机。']},
   {t:['업무상 사생활 보호가 필요하다는 점을 인정한다','承认她在工作上需要保护私人生活'],rel:{[ID]:1},set:['sm_5','sm_private_ok'],run:x=>mark(x,'sm_5'),r:['당신은 공개되지 않는다는 사실보다 서로에게 솔직한지가 중요하다고 생각했다.','你认为比起是否公开，更重要的是彼此是否坦诚。']},
   {t:['서로 원하는 관계가 다르다고 판단하고 물러난다','认为彼此想要的关系不同，选择退出'],rel:{[ID]:-2},set:['sm_5',F.closed],run:x=>mark(x,'sm_5'),r:['당신은 더 이상 자신의 기준을 낮추지 않기로 했다.','你决定不再降低自己的标准。']}
  ]})));
 E.push(add('rake_sumanqing_5b',2022,2024,'sm_5b',s=>s.f.has('sm_5')&&!s.f.has(F.closed)&&after(s,1),(s,N,P,PN)=>({
  k:'event',kl:['关系边界 · 再确认','관계의 경계 · 다시 확인'],meet:[ID],t:['같은 자유, 같은 책임','同等的自由与责任'],
  h:['관계를 계속 이어가려면 서로가 기대하는 자유의 범위와 책임을 구체적으로 맞춰야 한다. 한쪽만 자유롭거나 한쪽만 설명해야 하는 관계는 오래가기 어렵다.','若要继续关系，就需要具体协商双方期待的自由范围与责任。只有一方享有自由、或只有一方需要解释的关系，很难长久。'],
  x:[[N[0]+josa(N[0],'는')+' 다음 행사 초대장을 내려놓으며 물었다. “우리가 서로에게 어디까지 약속한 건지, 이번에는 정확히 정해요.” 그녀는 독점이라는 말도, 자유라는 말도 피하지 않았다.',N[1]+'放下下一场活动的邀请函，问道：“这次我们把彼此的承诺范围说清楚吧。”她没有回避“排他”，也没有回避“自由”。']],
  c:[
   {t:['독점 관계를 원하며 다른 만남은 서로 정리하자고 한다','希望建立排他关系，双方都停止其他约会'],rel:{[ID]:2},set:['sm_5b','sm_exclusive_preference'],run:x=>mark(x,'sm_5b'),r:['그녀는 독점이 자신에게도 가능한지 생각해 보겠다고 했다. 다음 만남에서 최종 답을 주기로 했다.','她说会考虑自己是否也愿意专一，并约定下次见面时给出最终答复。']},
   {t:['비독점이라면 서로 같은 자유와 사전 고지 원칙을 지키자고 한다','若维持非排他关系，就遵守双方同等自由与提前告知原则'],rel:{[ID]:2},set:['sm_5b','sm_open_agreed','sm_equal_rules'],run:x=>mark(x,'sm_5b'),r:['누구에게나 같은 규칙을 적용하기로 했다. 숨기거나 약속을 어기면 관계를 계속하지 않기로 했다.','你们决定对双方适用同样的规则。若有人隐瞒或违约，关系就不再继续。']},
   {t:['아직 결정하지 않고 서로 생각할 시간을 갖는다','暂不作决定，给彼此一些考虑时间'],rel:{[ID]:1},set:['sm_5b','sm_waiting'],run:x=>mark(x,'sm_5b'),r:['그녀는 서두르지 않겠다고 했다. 다만 애매한 상태를 무기한 이어가지는 않기로 했다.','她说不必着急，但也约定不会无限期维持含糊状态。']},
   {t:['기준이 다르다고 판단하고 관계를 정리한다','认为彼此标准不同，结束这段关系'],rel:{[ID]:-3},set:['sm_5b',F.closed],run:x=>{mark(x,'sm_5b');x.rel[ID].gone=true},r:['두 사람은 서로를 설득하려 하지 않고 각자의 길로 돌아갔다.','你们没有继续说服彼此，而是回到了各自的生活。']}
  ]
 })));
 E.push(add('rake_sumanqing_6',2023,2024,'sm_6',s=>s.f.has('sm_5b')&&!s.f.has(F.closed)&&after(s,1),(s,N,P,PN)=>({
  k:'event',kl:['关系的条件 · 结局','관계의 조건 · 결말'],meet:[ID],t:['관계의 조건','关系的条件'],
  h:['관계는 한쪽의 매력이나 조건만으로 유지되지 않는다. 독점이든 비독점이든 당사자 모두가 알고 동의한 약속이어야 한다.','关系不能只靠一方的魅力或条件维系。无论排他还是非排他，都必须建立在双方知情同意之上。'],
  x:[[N[0]+josa(N[0],'가')+' 호텔 라운지 창가에서 물었다. “이제 우리 관계를 정할까요?” 더는 애매한 말로 넘길 수 없는 순간이었다.',N[1]+'在酒店休息室的窗边问：“我们现在该确定关系了吗？”已经不能再用含糊的话带过。']],
  c:[
   ...(!curP(s)||curP(s)===ID?[{t:['서로 독점 관계를 약속하고 정식으로 연인이 된다','约定彼此专一，正式成为恋人'],rel:{[ID]:3},rom:1,set:['sm_6',F.ended],run:x=>{choosePartner(ID)(x);mark(x,'sm_6')},r:['그녀는 처음으로 다음 달 일정을 당신과 함께 맞췄다. 두 사람은 서로에게 같은 약속을 했다.','她第一次与你一起安排下个月的日程。你们向彼此许下了同样的承诺。']}]:[]),
   ...((P&&P!==ID&&!s.f.has('sm_open_agreed')&&s.rel[ID].v>=2)?[{t:[PN[0]+josa(PN[0],'와')+' 정리하고 쑤만칭과 정식으로 연인이 된다','与'+PN[1]+'做个了断，和苏曼青正式成为恋人'],rel:{[ID]:3,[P]:-3},set:['sm_6',F.ended,'sm_from_affair'],run:x=>leaveFor(x,ID),aff:1,r:[PN[0]+'에게 모든 사실을 말했다. 돌아온 것은 긴 침묵과 마지막 한마디뿐이었다. 그날 저녁 '+N[0]+josa(N[0],'는')+' 말없이 당신의 손을 잡았다. 시작은 숨기는 만남이었지만, 이제는 숨길 것이 없는 사이다.',"你把一切都告诉了"+PN[1]+"。换来的只有漫长的沉默和最后一句话。那天傍晚，"+N[1]+"默默握住了你的手。开始是见不得光的往来，如今已没有什么需要隐瞒。"]}]:[]),
   ...((!P||s.f.has('sm_open_agreed'))?[{t:['서로 동의한 비독점 관계로 남고 약속을 투명하게 지킨다','维持双方同意的非排他关系，并透明遵守约定'],rel:{[ID]:2},set:['sm_6','sm_open_final',F.ended],run:x=>mark(x,'sm_6'),r:['누구를 만나는지 숨기지 않고, 서로 정한 경계를 지키기로 했다.','你们约定不隐瞒交往对象，并遵守共同商定的界限。']}]:[]),
   {t:['연애가 아닌 업계 동료로만 남는다','不再恋爱，只保持业内同事关系'],rel:{[ID]:0},set:['sm_6','sm_colleague',F.ended],run:x=>mark(x,'sm_6'),r:['두 사람은 사적인 기대를 내려놓고 행사장에서 인사하는 사이로 돌아갔다.','你们放下私人期待，回到在行业活动中见面时互相问候的关系。']},
   {t:['서로의 길을 가기로 하고 완전히 헤어진다','决定各走各的路，彻底分开'],rel:{[ID]:-3},set:['sm_6',F.closed,F.ended],run:x=>{mark(x,'sm_6');x.rel[ID].gone=true},r:['그녀는 명함을 돌려주었다. 두 사람의 관계는 여기서 끝났다.','她把名片还给了你。你们的关系到此结束。']}
  ]})));

 /* 지금 연인과 정리하고 상대와 정식으로 연인이 된다(바람 → 정식 연애). 전 연인은 '내가 바람을 피워 헤어진 사람'으로 남는다 */
 const leaveFor=(x,id)=>{const P0=curP(x);if(P0&&P0!==id){x.rakePriorPartner=P0;if(isAff(id))x.cheatWith=id;x.exKind='mine';x.green=x.green||{}}choosePartner(id)(x);mark(x,'sm_6')};
 const RID='rake_m',RP=s=>NM(s,RID);
 const liveRake=(s,id)=>s.rel[id]&&s.rel[id].met&&!s.rel[id].gone&&s.rel[id].v>=1;
 /* 연인이 된 뒤의 이야기 */
 E.push(EV('rake_sumanqing_love',2022,2024,s=>eligible(s)&&curP(s)===ID&&s.f.has('sm_6')&&s.f.has(F.ended)&&!s.f.has('sm_love')&&after(s,1),s=>{
  const N=NM(s,ID),via=s.f.has('sm_from_affair');
  return{k:'event',kl:['恋人之后','연인이 된 뒤'],meet:[ID],t:[via?'숨기지 않아도 되는 사이':'처음 맞는 기념일',via?'不必再隐瞒的关系':'第一个纪念日'],
  h:['관계가 공식적으로 바뀌어도 신뢰는 저절로 따라오지 않는다. 특히 숨기는 만남으로 시작했다면, 상대는 같은 일이 되풀이되지 않을지 오래 지켜본다.','关系公开之后，信任并不会自动到来。尤其是从隐瞒中开始的关系，对方会很久地观察同样的事会不会重演。'],
  x:[[via?N[0]+josa(N[0],'는')+' 당신의 휴대폰 화면이 켜질 때마다 아주 잠깐 시선을 돌렸다. “전에 만나던 사람한테도 이렇게 했어? 나한테 하던 것처럼.” 농담처럼 말했지만 웃음이 없었다.':N[0]+josa(N[0],'가')+' 예약한 호텔 레스토랑에서 둘은 첫 기념일을 맞았다. 그녀는 처음으로 휴대폰을 뒤집어 두지 않고 식탁 위에 올려 두었다.',
     via?N[1]+'每次看到你的手机屏幕亮起，都会极快地移开视线。“你以前对那个人，也是这样对我的吗？”她说得像玩笑，却没有笑。':N[1]+'订了酒店餐厅，你们一起过第一个纪念日。她第一次没有把手机扣在桌上，而是放在了桌面。']],
  c:[{t:['휴대폰을 서로 확인하지 않아도 되도록 먼저 일정과 연락을 투명하게 공유한다','主动公开日程和联系，让彼此不必互相查看手机'],rel:{[ID]:2},trust:1,set:['sm_love'],r:[via?'그녀는 한참 화면을 바라보다 고개를 끄덕였다. “말로만 하지 말고 계속 보여 줘.”':'그녀는 웃으며 잔을 들었다. “이제 나도 숨기지 않을게.”',via?'她看了很久屏幕，点点头：“不要只是说，要一直做给我看。”':'她笑着举起杯：“现在，我也不会再隐瞒了。”']},
     {t:[via?'“그건 끝난 일이야”라고 말하고 화제를 돌린다':'바쁜 일정 때문에 기념일을 짧게 보낸다',via?'说一句“那已经过去了”，把话题岔开':'因为行程太忙，匆匆结束纪念日'],rel:{[ID]:-1},sus:1,set:['sm_love'],r:[via?'그녀는 더 묻지 않았다. 대신 다음 약속을 잡을 때마다 한 번 더 시계를 확인했다.':'그녀는 이해한다고 했지만 디저트는 거의 남겼다.',via?'她没有再追问，只是之后每次约时间，都会多看一眼手表。':'她说理解，却几乎没动甜点。']},
     {t:['그녀의 불안을 인정하고, 믿을 수 있는 사람이 되겠다고 말한다','承认她的不安，说自己会努力成为值得信任的人'],rel:{[ID]:1},fx:{bond:1},set:['sm_love'],r:['“믿어 달라고 하지 않을게. 믿을 수 있게 행동할게.” '+N[0]+josa(N[0],'는')+' 대답 대신 당신 어깨에 잠시 기댔다.','“我不会要你相信，我会用行动让你能信。”'+N[1]+'没有回答，只是在你肩上靠了一会儿。']}]}}));
 /* 두 바람둥이를 동시에 공략하다 보면 만나게 되는 삼자대면 */
 const bothCheck=s=>{if(typeof GK==='function'&&GK(s)==='modern'&&s.p&&s.p.g==='m'&&s.f.has('sm_1')&&s.f.has('rake_linmei_1')&&!s.f.has(F.closed)&&!s.f.has('rake_linmei_left')&&liveRake(s,ID)&&liveRake(s,RID))s.f.add('ach_rake_both')};
 window.rakeBothCheck=bothCheck;
 G.modern.inter.unshift(...E);
})();

/* 현대극 여성 바람둥이 루트: 외도 인과응보 후속. 재회·해피엔딩은 허용하지 않는다. */
(()=>{
 const IDS=['sumanqing','rake_m'];
 const isRake=id=>IDS.includes(id);
 const current=s=>{const id=curP(s);return isRake(id)?id:null};
 const relReady=(s,id)=>!!(s.rel&&s.rel[id]&&s.rel[id].met&&!s.rel[id].gone);
 const routeActive=(s,id)=>relReady(s,id)&&(id==='sumanqing'?!s.f.has('sm_closed')&&(curP(s)===id||s.cheatWith===id||(s.affSet||[]).includes(id)||s.f.has('sm_6')||s.f.has('sm_open_final')):id==='rake_m'?!s.f.has('rake_linmei_left')&&(curP(s)===id||s.cheatWith===id||(s.affSet||[]).includes(id)||s.f.has('rake_linmei_story_done')||s.f.has('rake_linmei_committed')||s.f.has('rake_linmei_open')):false);
 const exTargets=s=>Object.keys(s.ex||{}).filter(id=>!isRake(id)&&s.ex[id]==='mine'&&s.rel&&s.rel[id]&&s.rel[id].met&&!s.rel[id].gone)
   .sort((a,b)=>(s.exAt&&s.exAt[b]||0)-(s.exAt&&s.exAt[a]||0));
 const applyDamage=(s,severe=false)=>{
   const d=s.affairDamage||(s.affairDamage={money:0,career:0,social:0});
   d.money+=severe?3:1;d.career+=severe?2:1;d.social+=1;
   const l=s.modernLife;
   if(l){
     l.stress=Math.max(0,(Number(l.stress)||0)+(severe?3:2));
     l.experience=Math.max(0,(Number(l.experience)||0)-(severe?2:1));
     l.affairSalaryCut=Math.min(.35,(Number(l.affairSalaryCut)||0)+(severe?.12:.07));
     if(Number(l.salary)>0)l.salary=Math.round(l.salary*(severe?.88:.93));
     if(Number(l.savings)>0)l.savings=Math.max(0,l.savings-(severe?1200:500));
   }
 };
 const endOne=(s,id)=>{
   if(!isRake(id))return;
   /* 외도 상대와의 관계가 끝나면 그 관계를 시작할 때 유지하던 기존 연인도 함께 정리한다. */
   const linkedAffair=s.cheatWith===id||s.viaAffair===id||(s.affSet||[]).includes(id);
   const oldPartnerIds=[...new Set([s.rakePriorPartner,...exTargets(s)].filter(pid=>pid&&pid!==id&&s.rel&&s.rel[pid]&&s.rel[pid].met))];
   if(curP(s)===id)dropAll(s);
   else if(curP(s)&&!isRake(curP(s))&&linkedAffair)dropAll(s);
   /* 바람둥이와 정식 연애로 갈아타기 전의 기존 연인도 재접근 불가 상태로 만든다. */
   oldPartnerIds.forEach(pid=>{
     const r=s.rel[pid];if(!r)return;
     r.gone=true;r.met=true;r.v=-3;r.pt=-30;
     if(s.ex)delete s.ex[pid];
   });
   if(s.rakePriorPartner&&oldPartnerIds.includes(s.rakePriorPartner))s.rakePriorPartner=null;
   const r=s.rel&&s.rel[id];if(r){r.gone=true;r.met=true;r.v=-3;r.pt=-30}
   s.f.add(id==='sumanqing'?'sm_closed':'rake_linmei_left');
   s.f.add(id==='sumanqing'?'sm_ended':'rake_linmei_story_done');
   s.f.add(id==='sumanqing'?'sm_forced_bad_end':'rake_linmei_forced_bad_end');
   if(linkedAffair||oldPartnerIds.length)s.f.add('rake_prior_partner_forced_breakup');
 };
 const endAll=s=>{
   IDS.forEach(id=>endOne(s,id));
   s.f.delete('rake_in');s.f.add('rake_ruin');s.f.add('rake_affair_finalized');
   s.cheat=0;s.cheatWith=null;s.viaAffair=null;
 };
 const POST=[];
 /* 초기 후속 단계에서 관계를 직접 끝낸 경우에도 기존 연인을 함께 정리한다.
  * 첫 만남에서 거절한 경우는 sm_2/rake_linmei_2 진행 플래그가 없어 대상이 되지 않는다.
  */
 POST.push(EV('CM_rake_closed_route_partner_breakup',2018,2024,s=>{
   const id=s.f.has('sm_closed')?'sumanqing':s.f.has('rake_linmei_left')?'rake_m':null;
   return !!id&&!s.f.has('rake_prior_partner_forced_breakup')&&
     s.f.has(id==='sumanqing'?'sm_2':'rake_linmei_2')&&
     (!!curP(s)||!!s.rakePriorPartner||exTargets(s).length>0);
 },s=>{
   const id=s.f.has('sm_closed')?'sumanqing':'rake_m',N=NM(s,id);
   return {k:'event',kl:['关系的连锁代价','관계의 연쇄적인 대가'],meet:[id],
     t:['끝난 관계, 남은 이별','结束的关系，留下的分手'],
     h:['쑤만칭이나 린메이와의 관계를 시작하면서 기존 연인에게 숨긴 사실이 있었다면, 이 관계를 끝낸다고 이전 관계가 원래대로 돌아오지는 않는다. 두 관계 모두 책임을 져야 한다.','如果你在与苏曼青或林媚开始关系时对原伴侣有所隐瞒，那么结束这段关系也不会让旧关系恢复如初。你必须面对两段关系的后果。'],
     x:[[N[0]+'와의 관계는 끝났다. 하지만 휴대전화에는 아직 기존 연인의 이름이 남아 있었다. 이제 그 사람에게 아무 일도 없었던 것처럼 돌아갈 수는 없었다.','你和'+N[1]+'的关系已经结束，但手机里仍留着原伴侣的名字。你已经无法若无其事地回到那个人身边。']],
     c:[{t:['현재 연인과도 관계를 끝내고 모든 연락을 정리한다','也与现任伴侣分手，结束所有联系'],fx:{bond:-4,hp:-2,dream:-2},run:x=>{
       const ids=[...new Set([x.rakePriorPartner,...exTargets(x)].filter(pid=>pid&&pid!==id&&x.rel&&x.rel[pid]))];
       if(curP(x))dropAll(x);
       ids.forEach(pid=>{const q=x.rel[pid];if(q){q.gone=true;q.met=true;q.v=-3;q.pt=-30}if(x.ex)delete x.ex[pid]});
       x.rakePriorPartner=null;x.f.add('rake_prior_partner_forced_breakup');
     },r:['쑤만칭·린메이와의 관계뿐 아니라 기존 연인과의 관계도 끝났다. 누구에게도 돌아갈 수 없었다.','你不仅结束了与苏曼青或林媚的关系，也失去了原来的伴侣。你再也无法回到任何一段关系里。']} ]};
 }));
 /* 다른 인물에게도 연애를 시도하면 현재 바람둥이와 즉시 결별하고 호감도 급락 */
 POST.push(EV('CM_rake_affair_new_romance',2018,2024,s=>{
   const id=current(s)||((s.f.has('sm_open_final')||s.f.has('sm_6'))?'sumanqing':(s.f.has('rake_linmei_open')||s.f.has('rake_linmei_committed'))?'rake_m':null);if(!id||!routeActive(s,id)||s.f.has('rake_affair_finalized')||s.f.has('rake_affair_new_romance_declined'))return false;
   return (ROM.modern||[]).some(k=>!isRake(k)&&k!==id&&s.rel[k]&&s.rel[k].met&&!s.rel[k].gone&&s.rel[k].v>=2&&!(s.ex&&s.ex[k]));
 },s=>{
   const id=current(s)||((s.f.has('sm_open_final')||s.f.has('sm_6'))?'sumanqing':(s.f.has('rake_linmei_open')||s.f.has('rake_linmei_committed'))?'rake_m':null),N=NM(s,id),targets=(ROM.modern||[]).filter(k=>!isRake(k)&&k!==id&&s.rel[k]&&s.rel[k].met&&!s.rel[k].gone&&s.rel[k].v>=2&&!(s.ex&&s.ex[k])).slice(0,2);
   const c=targets.map(k=>{
     const T=NM(s,k);
     return {t:[T[0]+'에게도 연애 감정을 표현한다','也向'+T[1]+'表达恋爱意愿'],fx:{money:-2,dream:-2,bond:-3,hp:-1},rel:{[id]:-3,[k]:-1},set:['rake_affair_new_partner'],run:x=>{applyDamage(x,true);endOne(x,id);choosePartner(k)(x);x.affairRakeSwitched=true},r:[N[0]+josa(N[0],'는')+' 메시지를 읽고도 답하지 않았다. 얼마 뒤 짧은 문장만 도착했다. “나를 만나는 동안에도 다른 사람을 찾았네요. 여기까지 해요.”',N[1]+'看过消息后没有回复。过了一会儿，只发来一句：“和我交往时，你还在找别人。到此为止吧。”']};
   });
   c.push({t:['다른 사람에게 접근하지 않고 현재 관계를 유지한다','不再接近别人，维持目前的关系'],fx:{money:-1,dream:-1,hp:-1},rel:{[id]:-1},set:['rake_affair_new_romance_declined'],run:x=>applyDamage(x),r:['다른 만남을 시작하지는 않았지만, 이미 생긴 의심과 지출은 사라지지 않았다.','你没有开始新的关系，但已经产生的猜疑和开销并没有消失。']});
   c.push({t:['현재 관계도 여기서 끝낸다','就此结束目前的关系'],fx:{money:-2,dream:-2,bond:-2},set:['rake_affair_new_romance_end'],run:x=>{applyDamage(x,true);endOne(x,id)},r:['당신은 관계를 끝냈다. 하지만 기존 연인과의 신뢰도, 생활의 균형도 이미 예전으로 돌아갈 수 없었다.','你结束了这段关系。但与原伴侣的信任和生活的平衡，都已无法回到从前。']});
   return {k:'event',kl:['贪心的代价','욕심의 대가'],meet:[id],t:['아직도 다른 사람을 찾나요?','还在寻找别人吗？'],h:['외도로 시작한 관계에서 다시 다른 연애를 시도하면, 새로운 상대뿐 아니라 현재 관계에도 책임을 져야 한다. 이번 선택은 누구에게도 상처 없이 끝나지 않는다.','从出轨开始的关系里再次追求别人，就必须同时面对新对象与现有关系的责任。这次选择不会毫无伤害地结束。'],x:[[N[0]+josa(N[0],'가')+' 당신의 다른 사람을 향한 메시지를 보았다. “나와 있는 동안에도 다음 사람을 찾고 있었어요?”',N[1]+'看到了你发给另一个人的消息：“和我在一起时，你就已经在找下一个人了吗？”']],c};
 }));
 /* 기존 연인에게 외도 사실을 고백: 고백·다자 연애 주장은 큰 싸움 또는 이별 */
 POST.push(EV('CM_rake_affair_confess_to_ex',2018,2024,s=>{
   if(s.f.has('rake_affair_confessed')||s.f.has('rake_affair_finalized')||s.f.has('rake_affair_hidden'))return false;
   /* 만남을 시작한 직후가 아니라 관계가 몇 단계 진행된 뒤에 양심의 가책으로 찾아온다 */
   if(!(s.f.has('sm_2')||s.f.has('rake_linmei_2')))return false;
   const cheating=!!(current(s)&&(s.viaAffair===current(s)||s.rakePriorPartner)&&(exTargets(s).length>0||(s.rakePriorPartner&&s.rel[s.rakePriorPartner]&&!s.rel[s.rakePriorPartner].gone)));
   const activeCheat=!!(curP(s)&&s.cheat>0&&isRake(s.cheatWith));
   return (cheating||(activeCheat&&!isRake(curP(s))))&&(!isRake(curP(s)||'')||exTargets(s).length>0||!!s.rakePriorPartner);
 },s=>{
   const id=current(s)||s.cheatWith,prior=s.rakePriorPartner&&s.rel[s.rakePriorPartner]&&!s.rel[s.rakePriorPartner].gone?s.rakePriorPartner:null,targets=curP(s)&&!isRake(curP(s))?[]:(prior?[prior]:exTargets(s).slice(0,1)),P=(curP(s)&&!isRake(curP(s)))?curP(s):targets[0],N=NM(s,id),PN=NM(s,P);
   const both=IDS.filter(k=>routeActive(s,k));
   const tell=(x,all)=>{
     const ids=all?IDS.filter(k=>relReady(x,k)||x.cheatWith===k):[id];
     ids.forEach(k=>{if(x.rel[k]){x.rel[k].v=Math.max(-3,x.rel[k].v-2);x.rel[k].pt=Math.min(x.rel[k].pt??0,-20)}applyDamage(x,true)});
     if(curP(x)&&!isRake(curP(x)))dropAll(x);
     ids.forEach(k=>endOne(x,k));
     x.susT=10;x.f.add('rake_affair_confessed');x.f.add('rake_affair_confess_breakup');
     x.cheat=0;x.cheatWith=null;
     targets.forEach(k=>{if(x.rel[k]){x.rel[k].v=-3;x.rel[k].pt=-30;x.rel[k].gone=true}});
   };
   return {k:'event',kl:['坦白的代价','고백의 대가'],meet:[P,id],t:['나에게 다른 연인이 있어','我还有别的恋人'],h:['사실을 고백하는 것은 거짓말을 멈추는 일이지만, 상대에게 용서할 의무를 만들지는 않는다. 이미 시작된 외도와 신뢰 훼손은 되돌릴 수 없다.','坦白事实意味着停止说谎，但并不意味着对方有义务原谅。已经发生的出轨与信任破坏无法撤销。'],x:[[PN[0]+' 앞에서 더는 숨길 수 없었다. “'+N[0]+josa(N[0],'와')+'도 만나고 있어.” '+PN[0]+josa(PN[0],'는')+' 한참 당신을 바라보다가 휴대전화를 내려놓았다.', '你再也无法在'+PN[1]+'面前隐瞒：“我也在和'+N[1]+'交往。”'+PN[1]+'看了你很久，随后放下手机。']],c:[
    {t:[N[0]+'와의 관계를 구체적으로 설명한다','具体说明你和'+N[1]+'的关系'],fx:{money:-2,dream:-2,bond:-4,hp:-2},run:x=>tell(x,false),r:['“그럼 우리 사이에 있었던 약속은 전부 거짓이었네.” 대화는 싸움으로 번졌고, 관계는 끝났다.','“那我们之间的承诺，全都是假的。”谈话变成争吵，关系就此结束。']},
    {t:['쑤만칭과 린메이 두 사람 모두와 관계가 있다고 밝힌다','坦白自己同时与苏曼青和林媚交往'],if:x=>both.length>1,fx:{money:-3,dream:-3,bond:-5,hp:-2},run:x=>tell(x,true),r:['“두 사람이라고? 나를 얼마나 우습게 본 거야?” 더 이상의 대화는 불가능했다. 기존 연인은 당신을 떠났다.','“两个人？你把我当成什么了？”对话再也无法继续。原伴侣离开了你。']},
    {t:['다자 연애를 받아들여 달라고 요구한다','要求对方接受多重恋爱关系'],fx:{money:-2,dream:-2,bond:-5,hp:-2},run:x=>tell(x,false),r:['“내가 동의한 적도 없는데 이제 와서 받아들이라고?” 큰 싸움 끝에 관계는 파국을 맞았다.','“我从来没有同意过，现在却要我接受？”激烈争吵后，关系彻底破裂。']},
    {t:['아직은 말하지 않고 계속 숨긴다','暂时不说，继续隐瞒'],fx:{hp:-1,bond:-1},sus:1,set:['rake_affair_hidden'],run:x=>{x.susT=Math.max(x.susT||0,4);applyDamage(x)},r:['말하지 못한 사실은 사라지지 않았다. 대신 거짓말을 덮는 비용이 하루씩 쌓였다.','没说出口的事实并不会消失，只是掩盖谎言的代价一天天累积。']},
    {t:['잘못을 인정하고 더는 변명하지 않는다','承认错误，不再辩解'],fx:{money:-1,dream:-2,bond:-4,hp:-1},run:x=>tell(x,false),r:['사과는 받아들여지지 않았다. 기존 연인은 관계를 끝내고 연락을 끊었다.','道歉没有得到原谅。原伴侣结束关系，并切断了联系。']}
   ]};
 }));
 /* 쑤만칭과 린메이 동시 공략: 어느 선택도 관계를 살리지 못한다 */
 POST.push(EV('CM_rake_affair_both_women',2018,2024,s=>{
   if(s.f.has('rake_affair_both_resolved')||s.f.has('rake_affair_finalized'))return false;
   return IDS.every(k=>routeActive(s,k)&&s.rel[k].v>=1);
 },s=>{
   const A=NM(s,'sumanqing'),B=NM(s,'rake_m');
   const finish=x=>{x.f.add('ach_rake_tri');x.f.add('ach_rake_both');endAll(x);applyDamage(x,true);applyDamage(x,true);x.f.add('rake_affair_both_resolved')};
   return {k:'event',kl:['两段关系的崩塌','두 관계의 붕괴'],meet:IDS,t:['우리 둘을 동시에 만났다고?','你同时和我们交往？'],h:['자유로운 연애관을 가진 사람이라도 자신이 모르는 삼각관계에 동의한 것은 아니다. 두 사람 모두에게 사실을 숨긴 선택은 동시에 무너진다.','即使持开放恋爱观，也不代表同意被蒙在鼓里的三角关系。向两人隐瞒事实的选择，会让两段关系同时崩塌。'],x:[[A[0]+josa(A[0],'와')+' '+B[0]+josa(B[0],'가')+' 서로의 존재를 확인했다. 쑤만칭은 차갑게 물었고, 린메이는 웃음을 거뒀다. “우리 둘을 동시에 만났다고?”',A[1]+'和'+B[1]+'确认了彼此的存在。苏曼青冷冷地问，林媚也收起了笑：“你同时和我们两个人交往？”']],c:[
    {t:['두 사람 모두를 사랑한다고 주장한다','声称自己同时爱着两个人'],fx:{money:-3,dream:-3,bond:-5,hp:-2},run:finish,r:['두 사람은 당신의 말을 듣지 않았다. 쑤만칭은 연락을 차단했고, 린메이는 마지막 메시지를 남겼다. 두 관계는 끝났다.','两人都没有接受你的说法。苏曼青拉黑了你，林媚留下最后一条消息。两段关系都结束了。']},
    {t:['한 사람만 선택하겠다고 말한다','表示只选择其中一个人'],fx:{money:-2,dream:-3,bond:-4,hp:-2},run:finish,r:['선택을 받지 못한 사람만 떠난 것이 아니었다. 선택한 사람도 더는 당신을 믿지 않았다.','离开的不只是没被选中的那个人。被你选择的人也不再相信你。']},
    {t:['둘 다 포기할 수 없다고 주장한다','坚持说自己谁也不愿放弃'],fx:{money:-4,dream:-3,bond:-5,hp:-3},run:finish,r:['쑤만칭은 자리를 떠났고 린메이는 당신을 차단했다. 두 사람 모두 다시 만나지 않겠다고 했다.','苏曼青离开了，林媚拉黑了你。两人都表示不会再见你。']},
    {t:['모든 사실을 인정하고 사과한다','承认全部事实并道歉'],fx:{money:-2,dream:-3,bond:-5,hp:-2},run:finish,r:['사과는 늦었다. 두 사람은 각자의 길을 갔고, 당신은 관계뿐 아니라 생활의 기반도 잃기 시작했다.','道歉来得太迟。两人各自离开，你开始失去的不只是关系，还有生活基础。']}
   ]};
 }));


 /* 기존 연인과의 발각 갈등을 쑤만칭·린메이 각자의 사건 체인에 직접 연결한다.
  * 공통 cheat_risk_modern의 무작위 위기와 별개로, 두 인물과의 관계가 실제 진행된 경우
  * 전화 → 사진 전달 → 같은 장소에서의 조우 → 기존 연인의 설명 요구가 순서대로 발생한다.
  */
 const exposurePrior=s=>{
   const p=curP(s);
   if(p&&!isRake(p)&&s.rel&&s.rel[p]&&!s.rel[p].gone)return p;
   if(s.rakePriorPartner&&s.rel&&s.rel[s.rakePriorPartner]&&!s.rel[s.rakePriorPartner].gone)return s.rakePriorPartner;
   return exTargets(s)[0]||null;
 };
 const exposureLinked=(s,id,p)=>s.cheatWith===id||s.viaAffair===id||(s.affSet||[]).includes(id)||
   (current(s)===id&&(s.rakePriorPartner===p||exTargets(s).includes(p)));
 const closePrior=(x,p)=>{
   if(!p||!x.rel||!x.rel[p])return;
   if(curP(x)===p){x.exKind='mine';dropAll(x)}
   const r=x.rel[p];r.gone=true;r.met=true;r.v=-3;r.pt=-30;
   if(x.ex)delete x.ex[p];
   if(x.rakePriorPartner===p)x.rakePriorPartner=null;
   x.f.add('rake_prior_partner_forced_breakup');
 };
 const exposureChoice=(who,partner,flag,kind,cash,severe=false)=>{
   const run=x=>{
     const p=exposurePrior(x)||partner;
     if(kind==='lie'){
       x.susT=clampS((x.susT||0)+2);
       if(p)addRelPts(x,p,-2);
       addRelPts(x,who,-1);
       applyDamage(x,severe);
     }else if(kind==='truth'){
       if(p){
         addRelPts(x,p,-3);
         /* 현재 연인이 발각된 외도 상대라면, 기존 연인과 결별하면서 그 상대를 현재 연인으로 전환한다.
          * choosePartner()가 cheat/cheatWith를 초기화하므로 전환 뒤 viaAffair 연결을 복원해
          * 외도 루트의 후속 이벤트가 고립되지 않도록 한다. */
         if(curP(x)===p&&(x.cheatWith===who||x.viaAffair===who||(x.affSet||[]).includes(who))){
           choosePartner(who)(x);
           x.viaAffair=who;
         }
         closePrior(x,p);
       }
       addRelPts(x,who,-1);
       applyDamage(x,true);
     }else if(kind==='face'){
       x.susT=clampS((x.susT||0)+1);
       if(p)addRelPts(x,p,-2);
       addRelPts(x,who,-2);
       applyDamage(x,severe);
     }else if(kind==='end'){
       if(p)closePrior(x,p);
       applyDamage(x,true);
       endOne(x,who);
     }
     x.rakeExposureAt=x.anc;
     x.cheatRiskAt=x.anc;
     x.f.add(flag);
   };
   return {run,fx:cash?{cash:-cash,bond:kind==='truth'?-2:0,dream:severe?-1:0}:undefined};
 };
 const addExposureChain=(who)=>{
   const sm=who==='sumanqing',prefix=sm?'sm':'lm',N=sm?'쑤만칭':'린메이';
   const stages=[
    {key:'call',title:'데이트 도중 걸려 온 전화',zh:'约会中的来电',
     x:(P,R)=>sm
       ?[R[0]+josa(R[0],'와')+' 호텔 라운지에서 늦은 저녁을 보내던 중, 기존 연인 '+P[0]+'에게서 전화가 왔다. 쑤만칭은 잔을 내려놓고 낮게 말했다. “받을 거예요? 지금 목소리만 들어도 어디 있는지 알 것 같은데.”', '你和'+R[1]+'在酒店休息室共进晚餐时，原伴侣'+P[1]+'打来了电话。苏曼卿放下酒杯，低声说：“你要接吗？光听声音，对方可能就知道你在哪儿。”']
       :[R[0]+josa(R[0],'와')+' 촬영 뒤 저녁을 먹던 중, 기존 연인 '+P[0]+'에게서 전화가 왔다. 린메이는 카메라를 가방에 넣으며 속삭였다. “오늘 촬영팀이랑 있다고 하면 되잖아.”','你和'+R[1]+'拍摄结束后正在吃晚饭，原伴侣'+P[1]+'打来了电话。林媚把相机收进包里，低声说：“就说你今天和拍摄团队在一起不就好了。”'],
     choices:(P,R)=>[
       {t:['회사 회식 중이라고 둘러댄다','谎称还在公司聚餐'],kind:'lie',cash:sm?600:400,fx:{bond:-1},r:['통화는 짧게 끝났지만, '+P[0]+josa(P[0],'는')+' “주변이 시끄럽네. 누구랑 있어?”라고 되물었다. 거짓말은 의심만 키웠다.','电话很快结束，但'+P[1]+'追问：“旁边很吵啊。你和谁在一起？”谎言只增加了疑心。']},
       {t:['지금 누구와 있는지 사실대로 말한다','如实说明现在和谁在一起'],kind:'truth',cash:0,fx:{bond:-3,dream:-1},r:['잠시 침묵이 흐른 뒤 '+P[0]+josa(P[0],'는')+' “그럼 우리 관계는 여기까지야”라고 말했다. 전화기 너머에서 이별이 먼저 도착했다.','沉默片刻后，'+P[1]+'说：“那我们就到此为止吧。”分手先一步从电话那头传来。']},
       {t:['전화를 끊고 데이트를 서둘러 마친다','挂断电话，匆忙结束约会'],kind:'face',cash:sm?300:200,fx:{bond:-2},r:['당신은 계산을 마치고 자리를 떠났다. '+P[0]+'에게서는 “나중에 제대로 설명해”라는 메시지가 왔다.','你结账后匆忙离开。'+P[1]+'发来消息：“之后给我好好解释。”']}
     ]},
    {key:'photo',title:'기존 연인에게 전달된 사진',zh:'传到原伴侣手中的照片',
     x:(P,R)=>sm
       ?['호텔 브랜드 행사 사진이 업계 지인의 위챗으로 퍼졌다. 사진에는 당신과 '+R[0]+josa(R[0],'가')+' VIP 테이블에 나란히 앉아 있었다. 얼마 뒤 '+P[0]+josa(P[0],'가')+' 같은 사진을 보내 왔다. “업무상 만남이라더니, 왜 나한테는 말하지 않았어?”','酒店品牌活动的照片在业内人士的微信里传开。照片中，你和'+R[1]+'并肩坐在贵宾席。不久后，'+P[1]+'也把照片发了过来：“你不是说是工作往来吗？为什么不告诉我？”']
       :['촬영 스태프가 올린 비하인드 사진에 당신과 '+R[0]+'의 모습이 함께 찍혔다. 팬 계정이 사진을 저장해 기존 연인 '+P[0]+'에게 전달했다. 메시지에는 짧게 적혀 있었다. “이 사람이 요즘 만나는 사람 맞아?”','工作人员发布的幕后照片里，拍到了你和'+R[1]+'。粉丝账号保存照片后，转发给了原伴侣'+P[1]+'。对方只发来一句：“这就是你最近见的人吗？”'],
     choices:(P,R)=>[
       {t:['업무 행사였고 사진은 우연히 찍힌 것이라고 둘러댄다','解释说只是工作活动，照片是偶然拍到的'],kind:'lie',cash:sm?1800:1200,fx:{dream:-1},r:[''+P[0]+josa(P[0],'는')+' 사진을 확대해 한참 바라봤다. “그럼 왜 나한테는 그 행사 얘기를 한 번도 안 했어?”',''+P[1]+'把照片放大看了很久：“那为什么你从来没跟我提过这场活动？”']},
       {t:['사진 속 만남과 숨겨 온 관계를 인정한다','承认照片中的约会和一直隐瞒的关系'],kind:'truth',cash:0,fx:{bond:-3,dream:-2},r:[''+P[0]+josa(P[0],'는')+' 사진을 저장한 뒤 대화를 끝냈다. “더는 설명 듣고 싶지 않아.” 기존 관계는 돌이킬 수 없게 됐다.',''+P[1]+'保存照片后结束了对话：“我不想再听解释了。”原来的关系再也无法挽回。']},
       {t:['사진을 올린 사람에게 삭제를 요청하고 시간을 번다','要求发布者删除照片，争取时间'],kind:'face',cash:sm?1000:1600,fx:{dream:-1,bond:-1},r:['사진은 일부 삭제됐지만 이미 캡처가 퍼진 뒤였다. '+P[0]+josa(P[0],'는')+' 답을 기다리겠다고 했다.','部分照片虽然被删除，但截图早已传开。'+P[1]+'说会等你给出答复。']}
     ]},
    {key:'collision',title:'같은 장소에 나타난 두 사람',zh:'在同一地点相遇的两个人',
     x:(P,R)=>sm
       ?['상하이 호텔 브랜드 갈라 행사장 입구에서 '+P[0]+josa(P[0],'와')+' 마주쳤다. '+R[0]+josa(R[0],'는')+' VIP 고객과 인사를 나누다 당신을 발견했다. 두 사람의 시선이 한곳에 멈췄다. '+P[0]+josa(P[0],'가')+' 물었다. “두 사람, 서로 아는 사이야?”','在上海酒店品牌晚宴入口，你遇见了'+P[1]+'。'+R[1]+'刚和贵宾客户寒暄完，也看见了你。两人的目光同时停住。'+P[1]+'问：“你们两个，认识？”']
       :['브랜드 협업 팝업 행사장에 기존 연인 '+P[0]+josa(P[0],'가')+' 찾아왔다. 무대 옆에서 촬영 중이던 '+R[0]+'도 당신을 발견했다. 플래시가 터지는 가운데 '+P[0]+josa(P[0],'가')+' 다가와 물었다. “나한테는 출장이라고 했잖아. 이 사람은 누구야?”','原伴侣'+P[1]+'来到了品牌合作快闪活动现场。正在舞台旁拍摄的'+R[1]+'也看见了你。闪光灯亮起时，'+P[1]+'走过来问：“你不是说出差吗？这个人是谁？”'],
     choices:(P,R)=>[
       {t:['두 사람을 업무상 지인이라고 소개한다','把两人都介绍成工作上的熟人'],kind:'lie',cash:sm?2500:1800,fx:{dream:-1,bond:-2},r:[R[0]+josa(R[0],'는')+' 말을 보태지 않았지만, '+P[0]+josa(P[0],'는')+' 당신의 설명을 믿지 않았다. 행사장에 있던 사람들도 대화를 지켜봤다.',R[1]+'没有接话，但'+P[1]+'并不相信你的解释。现场的人也看见了这场对话。']},
       {t:['두 사람 앞에서 관계를 인정하고 설명한다','当着两人的面承认关系并作出解释'],kind:'truth',cash:0,fx:{bond:-4,dream:-2},r:[''+P[0]+josa(P[0],'는')+' 더 듣지 않고 행사장을 떠났다. '+R[0]+'도 “이제 내게도 숨길 수 없겠네요”라고 말했다.',''+P[1]+'没有再听，转身离开活动现场。'+R[1]+'也说：“现在你也没法对我隐瞒了。”']},
       {t:['행사장을 빠져나가 두 사람의 대화를 피한다','离开活动现场，躲开两人的对话'],kind:'face',cash:sm?1200:900,fx:{bond:-3,dream:-1},r:['당신이 자리를 피한 뒤 두 사람은 서로 연락처를 교환했다. 이제 각자에게 따로 설명할 수 없게 됐다.','你离开后，两人交换了联系方式。你再也无法分别向他们解释。']}
     ]},
    {key:'confront',title:'관계에 대한 설명을 요구받다',zh:'被要求解释这段关系',
     x:(P,R)=>['카페에서 마주 앉은 '+P[0]+josa(P[0],'가')+' 휴대전화에 사진과 메시지를 차례로 띄웠다. “언제부터 만났어? 나와의 관계를 유지하면서 왜 숨겼지? 지금 여기서 전부 설명해.”','在咖啡馆坐下后，'+P[1]+'把照片和消息一条条摆在桌上：“你们从什么时候开始的？既然还和我交往，为什么要瞒着我？现在就把一切说清楚。”'],
     choices:(P,R)=>[
       {t:['처음부터 외도였다고 인정하고 책임을 받아들인다','承认从一开始就是出轨，并承担责任'],kind:'truth',cash:0,fx:{bond:-4,dream:-2},r:[''+P[0]+josa(P[0],'는')+' 더는 질문하지 않았다. “대답은 들었어. 이제 내 삶에서 나가 줘.” 기존 연인과의 관계는 끝났다.',''+P[1]+'没有再问：“我已经得到答案了。请离开我的生活。”你和原伴侣的关系结束了。']},
       {t:['서로 오해한 것이라며 관계를 부인한다','声称彼此误会，否认这段关系'],kind:'lie',cash:sm?3000:2200,fx:{dream:-2,bond:-3},r:[''+P[0]+josa(P[0],'는')+' 대화 기록을 닫았다. “계속 거짓말할 거면 더 말할 필요 없어.” 직장과 지인에게까지 이야기가 번지기 시작했다.',''+P[1]+'关掉聊天记录：“如果你还要继续撒谎，就没必要再谈了。”事情开始传到同事和熟人那里。']},
       {t:['모든 사실을 밝히고 두 관계를 모두 끝낸다','公开全部事实，结束两段关系'],kind:'end',cash:0,fx:{bond:-5,dream:-3},r:['당신은 더는 숨기지 않았다. 기존 연인과 '+R[0]+' 모두에게 이별을 통보했고, 두 관계는 다시 이어지지 않았다.','你不再隐瞒，向原伴侣和'+R[1]+'都提出分手。两段关系都不会再继续。']}
     ]}
   ];
   stages.forEach((d,index)=>{
     const flag='cm_'+prefix+'_exposure_'+d.key,prev=index?('cm_'+prefix+'_exposure_'+stages[index-1].key):null;
     const exposureEvent=EV('CM_rake_'+prefix+'_exposure_'+d.key,2018,2024,s=>{
       const p=exposurePrior(s);
       return routeActive(s,who)&&affairStart(s,who)&&p&&exposureLinked(s,who,p)&&
         !s.f.has(flag)&&(!prev||s.f.has(prev))&&!s.f.has('rake_affair_finalized')&&
         (s.rakeExposureAt==null||s.anc>=s.rakeExposureAt+1);
     },s=>{
       const p=exposurePrior(s),P=NM(s,p),R=NM(s,who),opts=d.choices(P,R);
       return {k:'event',kl:['秘密关系 · 逐渐败露','비밀 관계 · 점점 드러나다'],meet:[who,p],
         t:[d.title,d.zh],h:sm
          ?['쑤만칭과의 관계는 호텔 업계 행사와 사교망을 통해 기존 연인에게 드러나기 시작한다. 전화 한 통과 행사 사진이 업무상 만남이라는 설명을 흔든다.','你与苏曼青的关系会通过酒店行业活动和社交圈逐渐暴露。一通电话和一张活动照片，就足以动摇“只是工作往来”的说法。']
          :['린메이와의 관계는 촬영 사진, SNS 계정, 브랜드 행사에 흔적을 남긴다. 기존 연인은 직접 목격하지 않아도 캡처와 지인의 전달로 진실에 다가간다.','你与林媚的关系会在拍摄照片、社交账号和品牌活动中留下痕迹。原伴侣即使没有亲眼看见，也可能通过截图和熟人转发接近真相。'],
         x:[d.x(P,R)],
         c:opts.map(o=>{
           const eff=exposureChoice(who,p,flag,o.kind,o.cash,index>=2);
           return {t:o.t,fx:{...(eff.fx||{}),...(o.fx||{})},run:eff.run,r:o.r};
         })};
     });
     /* POST는 아래에서 G.modern.inter.unshift로 등록된다. 엔진이 첫 적격 사건을 선택하므로
      * 이 체인의 순서가 일반 후속 사건보다 먼저 검사된다. */
     POST.push(exposureEvent);
   });
 };
 addExposureChain('sumanqing');
 addExposureChain('rake_m');

 /* 두 기존 루트를 실제 12단계 구조로 마무리한다. 기존 6단계 쑤만칭/5단계 린메이 뒤에 직업·금전·평판 사건을 이어 붙인다. */
 /* 바람 상대로 만난 경우: 첫 만남 이후(1단계 이벤트를 겪은 뒤)부터 후속 단계가 시작된다 */
 const affairStart=(s,who)=>(s.cheatWith===who||(s.affSet||[]).includes(who)||s.viaAffair===who)&&s.f.has(who==='sumanqing'?'sm_2':'rake_linmei_2');
 const early=(s,who)=>who==='sumanqing'?!(s.f.has('sm_6')||s.f.has('sm_open_final')):!(s.f.has('rake_linmei_story_done')||s.f.has('rake_linmei_committed')||s.f.has('rake_linmei_open'));
 const addConsequenceSteps=(who,first,steps)=>{
   let prior=null;
   steps.forEach(d=>{
     const prev=prior;
     POST.push(EV(d.id,2018,2024,s=>routeActive(s,who)&&
       (prev?s.f.has(prev):first(s))&&!s.f.has(d.flag)&&!s.f.has('rake_affair_finalized')&&
       /* 바람으로 시작해 아직 정식 관계 이전이면 장면당 한 건씩 천천히 이어지고, 정식 관계 뒤에는 연달아 진행한다 */
       (!early(s,who)||s.cmAt==null||s.anc>=s.cmAt+1),
       s=>{
         const N=NM(s,who);
         return {k:'event',kl:d.kl,meet:[who],t:d.t,h:d.h,
           x:[[d.x[0].replace(/\{N\}/g,N[0]),d.x[1].replace(/\{N\}/g,N[1])]],
           c:d.c.map(o=>({t:o.t,fx:o.fx,rel:{[who]:o.rel??-1},set:[d.flag],run:x=>{x.cmAt=x.anc;applyDamage(x,!!o.severe)},r:o.r}))};
       }));
     prior=d.flag;
   });
 };
 addConsequenceSteps('sumanqing',s=>s.f.has('sm_6')||s.f.has('sm_open_final')||affairStart(s,'sumanqing'),[
  {id:'CM_rake_sumanqing_7',flag:'cm_sm_7',kl:['高端社交的账单','고급 사교의 청구서'],t:['호텔 VIP 만찬의 대가','VIP晚宴的代价'],h:['호텔 업계의 고급 사교는 초대받는 순간부터 비용이 따른다. 관계를 유지하려고 무리한 소비를 반복하면 생활비와 저축이 먼저 흔들린다.','酒店业的高端社交从收到邀请时就伴随着开销。为了维持关系而持续超额消费，最先受到影响的是生活费与储蓄。'],x:['쑤만칭이 VIP 고객 만찬에 당신을 불렀다. 드레스 코드와 선물, 2차 자리까지 비용이 예상보다 컸다. “이 정도 자리에는 어울리는 태도가 필요해요.”','苏曼青邀请你参加VIP晚宴。着装、礼物和第二场聚会的花费远超预期。她说：“这种场合，总得有相称的表现。”'],c:[
   {t:['비용을 감당하고 계속 그녀의 일정에 맞춘다','承担费用，继续配合她的安排'],fx:{money:-3,dream:-1,hp:-1},severe:true,r:['카드 대금이 쌓였다. 다음 달 저축 계획은 미뤄야 했다.','信用卡账单越积越多。下个月的储蓄计划只好推迟。']},
   {t:['비용을 나누자고 요구한다','要求分摊费用'],fx:{money:-1,bond:-2},r:['그녀는 잠시 웃음을 거뒀다. “당신이 이 자리를 원한 줄 알았어요.”','她收起笑容：“我还以为你也想来这种场合。”']},
   {t:['무리한 소비를 거절하고 먼저 돌아간다','拒绝过度消费，提前离席'],fx:{money:-1,bond:-1,dream:-1},r:['그날 이후 그녀는 당신을 다음 VIP 일정에 부르지 않았다. 대신 관계의 거리는 더 분명해졌다.','那之后，她不再邀请你参加VIP活动。你们之间的距离也更明显了。']}
  ]},
  {id:'CM_rake_sumanqing_8',flag:'cm_sm_8',kl:['另一个名字','또 다른 이름'],t:['다른 남자의 명함','另一个男人的名片'],h:['업계 사교망에서는 여러 사람이 같은 관계를 서로 다르게 이해하기도 한다. 특별한 사람이라는 말이 독점적인 약속을 뜻하는지는 별개의 문제다.','在行业社交圈里，不同的人可能把同一段关系理解成不同的样子。“特别”并不等于排他承诺。'],x:['행사 테이블 위에 다른 남자의 명함이 놓여 있었다. 쑤만칭은 그를 오랜 고객이라고 소개했지만, 두 사람은 이미 사적인 약속을 잡아 둔 듯했다.','桌上放着另一个男人的名片。苏曼青说他是长期客户，但两人似乎早已约好了私下见面。'],c:[
   {t:['그 남자와 어떤 관계인지 따져 묻는다','追问她和那个男人是什么关系'],fx:{bond:-2,dream:-1},severe:true,r:['“당신에게 설명할 의무가 있는 관계인지부터 생각해 보세요.” 그녀는 자리를 떠났다.','“先想想我是否有义务向你解释。”她起身离开了。']},
   {t:['질투를 숨기고 아무렇지 않은 척한다','掩饰嫉妒，装作若无其事'],fx:{hp:-1,bond:-2},r:['대화는 이어졌지만 당신은 만찬 내내 그 명함만 바라봤다.','谈话继续了下去，但整场晚宴你都在看那张名片。']},
   {t:['자신도 다른 사람을 만나겠다고 선언한다','表示自己也会和别人约会'],fx:{bond:-3,dream:-1},severe:true,r:['쑤만칭은 고개를 끄덕였다. “그럼 서로에게 더 기대하지 말아요.”','苏曼青点了点头：“那就别再对彼此抱有更多期待。”']}
  ]},
  {id:'CM_rake_sumanqing_9',flag:'cm_sm_9',kl:['关系规则','관계의 규칙'],t:['우리 관계의 조건','我们关系的条件'],h:['독점이든 비독점이든 관계의 조건은 서로 알고 동의해야 한다. 한쪽만 자유롭고 다른 쪽만 기다리는 관계는 오래 버티지 못한다.','无论排他还是非排他，关系规则都必须建立在双方知情同意之上。只有一方自由、另一方等待的关系无法长久。'],x:['쑤만칭은 자신은 업계 인맥을 위해 다른 남자들과 사적인 만남을 계속하겠다고 말했다. 당신에게도 자유가 있다고 했지만, 막상 당신이 다른 여성과 만난 흔적을 보이면 누구였는지 꼬치꼬치 물었다. “나는 업무상 필요한 관계가 많아요. 당신은 그럴 이유가 있나요?”','苏曼青说自己会为了行业人脉继续与其他男人私下见面。她口头上也允许你拥有自由，可一旦看到你与其他女性见面的痕迹，又会追问对方是谁。“我有很多工作上的必要往来。你也有这样的理由吗？”'],c:[
   {t:['그 조건을 받아들이고 관계를 이어 간다','接受这些条件，继续关系'],fx:{money:-1,bond:-2,hp:-1},r:['당신은 동의했지만, 마음 한구석의 불편함은 사라지지 않았다.','你答应了，但心里的不适并没有消失。']},
   {t:['서로 같은 규칙을 지킬 수 없다고 말한다','表示无法接受双方都遵守不了的规则'],fx:{bond:-2,dream:-1},severe:true,r:['그녀는 차갑게 웃었다. “그럼 당신이 원하는 사람을 만나세요.”','她冷冷一笑：“那就去找你想要的人吧。”']},
   {t:['독점 관계를 다시 요구한다','再次要求排他关系'],fx:{bond:-3,hp:-1},severe:true,r:['그녀는 거절했다. 그날 이후 약속은 취소되고 연락도 줄었다.','她拒绝了。此后约会被取消，联系也越来越少。']}
  ]},
  {id:'CM_rake_sumanqing_10',flag:'cm_sm_10',kl:['行业风声','업계의 소문'],t:['호텔 업계 단체방','酒店业的群聊'],h:['호텔 브랜드 업무는 신뢰와 평판에 의존한다. 사생활이 업계 모임에서 화제가 되면 개인의 선택과 별개로 협업 관계가 흔들릴 수 있다.','酒店品牌工作依赖信任与声誉。私人关系一旦成为业内谈资，合作关系也可能随之动摇。'],x:['당신과 쑤만칭을 함께 봤다는 이야기가 업계 단체방에 돌았다. 누군가는 당신이 기존 연인을 두고 관계를 시작했다는 사실까지 알고 있었다.','业内群聊里开始流传你和苏曼青私下交往的消息。有人甚至知道你是在有伴侣时开始这段关系的。'],c:[
   {t:['소문을 부인하고 업무에만 집중한다','否认传闻，只专注工作'],fx:{dream:-2,hp:-1,bond:-1},severe:true,r:['회의에서 당신에게 돌아오던 질문이 줄었다. 대신 중요한 안건은 다른 동료에게 넘어갔다.','会议上再也没人向你征求意见，重要事项也转交给了其他同事。']},
   {t:['쑤만칭에게 공개적으로 선을 그어 달라고 요구한다','要求苏曼青公开划清界限'],fx:{bond:-2,dream:-2},r:['그녀는 “내가 당신의 평판까지 책임져야 하나요?”라고 되물었다.','她反问：“我还要替你的声誉负责吗？”']},
   {t:['상황을 설명하려고 업계 지인들을 찾아다닌다','四处联系业内熟人解释情况'],fx:{money:-2,dream:-1,hp:-1},r:['해명에 쓴 시간만큼 업무가 밀렸다. 당신의 이름은 더 오래 소문에 남았다.','解释占用了工作时间。你的名字反而在传闻里停留得更久。']}
  ]},
  {id:'CM_rake_sumanqing_11',flag:'cm_sm_11',kl:['失去的机会','잃어버린 기회'],t:['승진 심사에서 빠진 이름','晋升名单上消失的名字'],h:['직장 내 평가는 성과뿐 아니라 협업 신뢰와 업무 안정성에도 영향을 받는다. 사생활 논란이 업무에 번지면 승진과 프로젝트 기회가 줄어들 수 있다.','职场评价不仅看业绩，也看协作信任与工作稳定性。私人争议影响工作后，晋升与项目机会都可能减少。'],x:['기다리던 프로젝트 책임자 발표에서 당신의 이름이 빠졌다. 상사는 “최근 업무에 집중하지 못하는 것 같더군요”라고만 말했다.','期待已久的项目负责人名单里没有你的名字。上司只说：“你最近似乎很难集中精力工作。”'],c:[
   {t:['평가 결과를 받아들이고 구직까지 준비한다','接受评价结果，同时准备求职'],fx:{money:-2,dream:-3,hp:-2},severe:true,r:['급여 인상은 보류됐다. 당신은 이직 사이트를 열어 이력서를 다시 고쳤다.','加薪被搁置。你打开招聘网站，重新修改了简历。']},
   {t:['상사에게 재평가 기회를 요청한다','向上司申请重新评估的机会'],fx:{dream:-2,hp:-1},severe:true,r:['기회는 한 번 더 주어졌지만, 이미 신뢰를 회복해야 할 일이 많았다.','你得到了一次机会，但需要重建的信任已经太多。']},
   {t:['쑤만칭과의 관계를 끝내고 일에 집중한다','结束与苏曼青的关系，专注工作'],fx:{money:-2,bond:-2,dream:-1},severe:true,r:['관계는 끝났다. 하지만 놓친 승진 기회와 프로젝트 자리는 돌아오지 않는다.','关系结束了，但错过的晋升窗口和项目席位不会回来。']}
  ]}
 ]);
 addConsequenceSteps('rake_m',s=>s.f.has('rake_linmei_story_done')||s.f.has('rake_linmei_committed')||s.f.has('rake_linmei_open')||affairStart(s,'rake_m'),[
  {id:'CM_rake_linmei_6',flag:'cm_lm_6',kl:['镜头里的另一位','화면 속 다른 사람'],t:['사진 속의 다른 남자','照片里的另一个男人'],h:['왕훙의 SNS 사진은 개인 생활과 광고 이미지가 뒤섞이는 공간이다. 사진 한 장이 관계를 모두 설명하지는 않지만, 반복되는 친밀한 장면은 플레이어의 기대를 흔든다.','网红的社交照片把私人生活与广告形象混在一起。一张照片不能说明全部关系，但反复出现的亲密画面会动摇玩家的期待。'],x:['린메이가 새 사진을 올렸다. 촬영 파트너와 어깨를 맞댄 채 “오늘도 최고의 조합”이라고 적었다. 정작 당신과 함께 있는 사진은 올리지 말라고 했던 그녀였다. 당신이 누구냐고 묻자 그녀는 웃었다. “내 계정에 누구를 올릴지는 내가 정해. 당신도 공개할 수 없는 사정이 있잖아?”','林媚上传了新照片。她和拍摄搭档肩并肩，配文“今天也是最佳搭档”。可她此前一直要求你们的合照不要公开。你问起那个人是谁，她笑着说：“我的账号发谁由我决定。你不也有不能公开的理由吗？”'],c:[
   {t:['사진을 내려 달라고 요구한다','要求她删除照片'],fx:{bond:-2,dream:-1},r:['린메이는 사진을 내리지 않았다. 오히려 당신의 메시지를 캡처해 두었다.','林媚没有删除照片，反而截下了你的消息。']},
   {t:['질투를 드러내고 관계를 확인한다','表达嫉妒，确认关系边界'],fx:{bond:-1,hp:-1},r:['그녀는 “우리가 같은 생각을 하고 있는지 모르겠네”라고 답했다.','她回答：“我不知道我们是不是在想同一件事。”']},
   {t:['아무렇지 않은 척하고 게시물을 넘긴다','装作不在意，划过这条动态'],fx:{hp:-1,bond:-1},r:['다음 사진에는 다른 남자가 등장했다. 당신은 더 이상 묻지 않았다.','下一张照片里又出现了另一个男人。你没有再问。']}
  ]},
  {id:'CM_rake_linmei_lux',flag:'cm_lm_lux',kl:['奢侈的账单','사치의 청구서'],t:['린메이의 위시리스트','林媚的心愿清单'],h:['인플루언서의 생활은 협찬과 자비 소비의 경계가 흐릿하다. 상대가 원하는 수준에 맞추려 할수록 선물, 차, 호텔, 주거 비용이 한꺼번에 불어난다.','网红的生活里，赞助和自费消费的界线很模糊。越想迎合对方的标准，礼物、车、酒店和住处的开销就越是一起膨胀。'],x:['{N}가 촬영 시즌을 앞두고 위시리스트를 보여 줬다. 새 시즌 가방, 출퇴근용 차, 이번 주말 묵을 호텔, 그리고 촬영 스튜디오와 가까운 집까지. “이 정도는 해 줄 수 있는 사람이라고 생각했는데.”','{N}在拍摄季前给你看了她的心愿清单：新季手袋、通勤用车、这个周末要住的酒店，还有离拍摄棚近的房子。“我还以为你是能给我这些的人。”'],c:[
   {t:['샤넬 클래식 플랩 백을 선물한다 (약 4만 위안)','送她一只香奈儿 Classic Flap 手袋（约4万元）'],fx:{cash:-40000,bond:1},severe:true,rel:1,r:['그녀는 가방을 들고 바로 사진을 찍었다. 게시물에는 당신이 아닌 브랜드만 태그되었다.','她拿到包就拍了照。帖子里只@了品牌，没有提到你。']},
   {t:['고급 SUV를 리스해 준다 (포르쉐 마칸급, 보증금 포함 약 8만 위안)','为她租一辆高端SUV（保时捷Macan级，含押金约8万元）'],fx:{cash:-80000,hp:-1},severe:true,rel:1,r:['월 리스료와 보험료가 매달 빠져나가기 시작했다. 그녀는 “촬영 소품으로도 좋아”라며 웃었다.','每月的租金和保险费开始自动扣款。她笑着说：“还能当拍摄道具。”']},
   {t:['중형 전기 SUV로 낮춰 리스하자고 제안한다 (보증금 포함 약 3만 위안)','提议换成中型电动SUV租赁（含押金约3万元）'],fx:{cash:-30000},rel:0,r:['“그 차로 협찬 로고가 어울릴까?” 그녀는 입술을 내밀었지만 결국 서명했다.','“那辆车配得上赞助商的标志吗？”她撇了撇嘴，最后还是签了字。']},
   {t:['5성급 호텔 스위트에서 주말을 보낸다 (1박 6,800위안 × 2박)','在五星级酒店套房度过周末（每晚6800元×2晚）'],fx:{cash:-13600,bond:1},rel:1,r:['룸서비스와 스파 비용까지 붙어 청구서는 예상보다 높았다. 그녀는 수영장 사진만 올렸다.','客房服务和水疗费用叠上去，账单比预想更高。她只发了泳池的照片。']},
   {t:['촬영 스튜디오 근처 고층 아파트에 함께 산다 (월세 2.8만 위안 절반 · 보증금 3개월분)','一起住进拍摄棚附近的高层公寓（月租2.8万元分摊一半，押三个月）'],fx:{cash:-56000,dream:-1},severe:true,rel:1,r:['보증금과 이사 비용이 한꺼번에 나갔다. 계약서에는 임차인이 린메이 한 사람으로만 적혀 있었다.','押金和搬家费用一次性付出。合同上的承租人只写了林媚一个人。']},
   {t:['예산 상한을 정하고 호텔은 비즈니스급(1박 800위안)으로 줄이자고 한다','定下预算上限，并把酒店降到商务档（每晚800元）'],fx:{cash:-1600,bond:-1},rel:-1,r:['그녀는 “그럼 사진이 안 예쁘잖아”라고 말했다. 그날 이후 위시리스트는 당신 몫으로만 남았다.','她说：“那拍出来的照片就不好看了。”从那以后，心愿清单只剩你一个人在埋单。']}
  ]},
  {id:'CM_rake_linmei_7',flag:'cm_lm_7',kl:['临时改约','갑자기 바뀐 약속'],t:['촬영이 끝난 뒤의 약속','拍摄结束后的约定'],h:['콘텐츠 촬영과 광고 일정은 예측하기 어렵지만, 사적인 약속을 반복해서 취소하면 관계의 신뢰와 시간 관리가 무너진다.','内容拍摄与广告日程难以预测，但反复取消私人约会会破坏关系信任与时间安排。'],x:['당신과의 약속을 앞두고 린메이는 다른 남자와의 저녁을 선택했다. “오늘은 이쪽이 더 중요해. 다음에 보자.”','在与你约好见面的当天，林媚选择了和另一个男人吃晚饭。“今天这边更重要，下次再见。”'],c:[
   {t:['새로운 약속을 잡기 위해 여행·교통비를 다시 쓴다','为了重新约时间，再次支付旅行与交通费用'],fx:{money:-2,hp:-1},severe:true,r:['취소된 표와 예약금은 돌아오지 않았다.','被取消的车票与订金没有退回来。']},
   {t:['이번에는 약속을 취소하고 혼자 시간을 보낸다','这次取消约会，自己安排时间'],fx:{bond:-1,hp:-1},r:['그녀는 “삐쳤어?”라는 메시지만 남겼다.','她只发来一句：“生气啦？”']},
   {t:['다른 사람과의 약속을 우선한 이유를 묻는다','询问她为何把别人的约会放在前面'],fx:{bond:-2,dream:-1},r:['“나는 내 일정을 내가 정해.” 그녀는 대화를 끝냈다.','“我的日程由我自己决定。”她结束了对话。']}
  ]},
  {id:'CM_rake_linmei_8',flag:'cm_lm_8',kl:['粉丝追踪','팬 계정의 추적'],t:['비공개 계정의 흔적','私人账号的痕迹'],h:['왕훙의 공개 이미지와 사적인 계정은 완전히 분리되지 않는다. 팬 계정과 지인들의 추적이 시작되면 사생활이 원치 않는 방식으로 확산될 수 있다.','网红的公开形象与私人账号并不能完全隔离。粉丝账号与熟人开始追踪后，私生活可能以不愿意的方式扩散。'],x:['팬 계정이 린메이의 비공개 계정에 올라온 사진을 찾아냈다. 여러 남자와 비슷한 문구가 달린 사진이 이어져 있었다.','粉丝账号找到了林媚私人账号里的照片。她和不同男人的合照配着几乎相同的文字。'],c:[
   {t:['사진을 지우고 확산을 막으려 비용을 쓴다','删除照片，花钱阻止继续传播'],fx:{money:-3,dream:-1},severe:true,r:['대행사 비용은 들었지만 이미 저장된 캡처까지 지울 수는 없었다.','虽然支付了公关费用，但已经保存的截图无法全部删除。']},
   {t:['린메이에게 공개적으로 설명하라고 요구한다','要求林媚公开解释'],fx:{bond:-2,dream:-1},r:['그녀는 “내 계정은 내 공간이야”라고 답했다.','她回答：“我的账号是我的空间。”']},
   {t:['아무 대응도 하지 않고 상황을 지켜본다','不作回应，静观其变'],fx:{dream:-2,hp:-1},r:['소문은 사라지지 않았다. 대신 더 많은 사람이 당신의 이름을 알게 됐다.','传闻没有消失，反而有更多人知道了你的名字。']}
  ]},
  {id:'CM_rake_linmei_9',flag:'cm_lm_9',kl:['广告暂停','광고 계약 보류'],t:['광고주의 연락','广告方的来电'],h:['브랜드 협업은 이미지와 계약상 위험을 함께 관리한다. 사생활 논란이 광고주에게 전달되면 촬영 보류와 계약 취소가 발생할 수 있다.','品牌合作需要同时管理形象与合同风险。私人争议传到广告方后，拍摄可能暂停，合同也可能取消。'],x:['린메이의 광고 대행사에서 연락이 왔다. 최근 사생활 논란 때문에 다음 캠페인 촬영이 보류됐다고 했다. 그녀는 당신에게 “이 일까지 네 탓이라고 생각하진 않아”라고 말했다.','林媚的广告代理公司打来电话。由于近期的私生活争议，下一支广告拍摄被暂停。她对你说：“我不觉得这件事全是你的错。”'],c:[
   {t:['광고 대행사와의 보상 협의에 동행한다','陪她与广告代理公司协商赔偿'],fx:{money:-3,dream:-2},severe:true,r:['계약 위약금 일부를 부담했다. 당신의 저축도 줄었다.','你承担了部分违约金，自己的储蓄也减少了。']},
   {t:['자신의 직장과 평판을 지키기 위해 거리를 둔다','为了保护自己的工作与声誉，暂时保持距离'],fx:{bond:-2,dream:-1},r:['린메이는 “필요할 때만 내 옆에 있는구나”라고 말했다.','林媚说：“原来你只在需要的时候才站在我这边。”']},
   {t:['그녀의 선택이라고 선을 긋는다','明确表示这是她自己的选择'],fx:{bond:-3,hp:-1},r:['그녀는 더는 당신에게 광고 문제를 이야기하지 않았다.','她不再向你提起广告问题。']}
  ]},
  {id:'CM_rake_linmei_9b',flag:'cm_lm_9b',kl:['合同之外的代价','계약 밖의 대가'],t:['보류된 광고 이후','广告暂停之后'],h:['광고 계약이 보류되면 당사자의 수입뿐 아니라 평판과 일상도 흔들린다. 연인을 돕는 일과 상대의 직업적 책임을 대신 떠안는 일은 구분해야 한다.','广告合同暂停后，受到影响的不只是收入，还有声誉与日常生活。帮助伴侣与替对方承担职业责任，是两回事。'],x:['광고 촬영이 보류된 뒤 린메이는 며칠 동안 연락이 뜸했다. 다시 만난 자리에서 그녀는 대행사와의 위약금 협의서를 보여 주며 말했다. “이번 일은 내가 책임져야 해. 그래도 네가 어디까지 함께할 수 있는지는 알고 싶어.”','广告拍摄暂停后，林媚有几天很少联系你。再次见面时，她拿出与代理公司协商违约金的文件：“这件事该由我负责，但我也想知道你愿意陪我走到哪一步。”'],c:[
    {t:['정서적으로 곁에 있되 계약과 비용은 본인이 책임지게 한다','给予情感支持，但让她自己承担合同与费用责任'],fx:{bond:1,dream:1},r:['린메이는 처음에는 서운해했지만, 결국 자신이 책임질 문제라는 점을 인정했다.','林媚起初有些失望，但最终承认这是自己应该负责的事。']},
    {t:['함께 대행사 상담에 가되 비용 분담은 별도로 합의한다','陪她与代理公司沟通，但另行协商费用分担'],fx:{money:-1,bond:1},r:['상담에는 동행했지만 비용을 무조건 대신 내겠다고 약속하지는 않았다.','你陪她参加了协商，但没有承诺无条件替她支付费用。']},
    {t:['자신의 직장과 생활을 우선하고 거리를 둔다','优先保护自己的工作与生活，暂时保持距离'],fx:{bond:-1,hp:1},r:['린메이는 실망했지만 당신도 자신의 생활을 지켜야 한다는 점은 이해했다.','林媚虽然失望，但也理解你需要保护自己的生活。']},
    {t:['계약 비용을 대신 부담하지 않겠다고 분명히 한다','明确表示不会替她承担合同费用'],fx:{bond:-2,dream:-1},rel:-2,r:['린메이는 잠시 실망했지만, 당신이 자신의 책임까지 떠안을 수는 없다는 점을 받아들였다.','林媚一时有些失望，但接受了你不可能替她承担全部责任。']}
  ]},
  {id:'CM_rake_linmei_10',flag:'cm_lm_10',kl:['单位风波','직장에 번진 소문'],t:['회사에 도착한 캡처','传到公司的截图'],h:['온라인 사생활은 직장과 분리되어 있지 않다. 동료가 캡처를 공유하거나 고객이 검색해 보면 업무 신뢰와 집중력이 흔들릴 수 있다.','网络私生活并不总能与职场隔离。截图被同事转发或客户搜索到后，工作信任与专注力都可能受到影响。'],x:['동료가 메신저로 캡처를 보내 왔다. “이거 너 맞아?” 화면에는 린메이와 당신이 함께 있는 사진, 그리고 기존 연인이 보낸 메시지 일부가 있었다.','同事通过聊天软件发来截图：“这是你吗？”画面里有你和林媚的合照，还有原伴侣发来的部分消息。'],c:[
   {t:['인사팀에 먼저 설명하고 업무에서 빠진다','先向人事部门说明，并暂时退出项目'],fx:{dream:-3,money:-1,hp:-1},severe:true,r:['당신은 중요한 프로젝트에서 빠졌다. 평가 면담도 다음 분기로 미뤄졌다.','你被移出了重要项目，绩效面谈也被推迟到下个季度。']},
   {t:['동료들에게 사실을 인정하고 사과한다','向同事承认事实并道歉'],fx:{bond:-2,dream:-2},r:['사과는 들었지만, 회식 자리에서 당신의 자리는 비어 있었다.','同事听了道歉，但聚餐时你的座位空了出来。']},
   {t:['캡처를 보낸 동료에게 화를 낸다','对发送截图的同事发火'],fx:{dream:-2,bond:-2,hp:-1},severe:true,r:['말다툼은 팀장에게까지 전해졌다. 업무 평가는 더 나빠졌다.','争吵传到了组长那里，工作评价进一步恶化。']}
  ]},
  {id:'CM_rake_linmei_11',flag:'cm_lm_11',kl:['最后的直播','마지막 라이브'],t:['마지막 라이브 방송','最后一场直播'],h:['온라인 이미지와 사생활 논란이 커지면, 해명 방송도 새로운 콘텐츠가 된다. 누군가는 떠나고 누군가는 남지만, 잃어버린 신뢰와 계약은 쉽게 돌아오지 않는다.','网络形象与私生活争议扩大后，澄清直播也会变成新的内容。有人离开，有人留下，但失去的信任与合同不会轻易回来。'],x:['린메이는 라이브 방송을 켰다. 당신과의 관계를 직접 언급하지는 않았지만 “누구에게도 내 생활을 설명할 의무는 없다”고 말했다. 채팅창에는 당신의 이름이 올라오기 시작했다.','林媚打开了直播。她没有直接提到你，却说：“我没有义务向任何人解释我的生活。”弹幕里开始出现你的名字。'],c:[
   {t:['방송에 들어가 모든 사실을 밝힌다','进入直播间，公开承认全部事实'],fx:{money:-3,dream:-3,bond:-4,hp:-2},severe:true,r:['짧은 영상이 퍼졌다. 회사는 당신에게 대기 발령을 통보했다.','短视频迅速传播。公司通知你暂时停职。']},
   {t:['방송을 보지 않고 조용히 떠난다','不看直播，安静离开'],fx:{bond:-2,dream:-2,hp:-1},severe:true,r:['린메이와의 관계는 끝을 향했다. 이미 줄어든 수입과 평판도 회복되지 않았다.','你和林媚的关系走向终点。已经减少的收入与声誉也没有恢复。']},
   {t:['그녀에게 마지막으로 사과하고 연락을 끊는다','最后向她道歉，然后断绝联系'],fx:{money:-1,bond:-3,dream:-2},r:['그녀에게서는 답이 오지 않았다. 두 사람의 이야기는 여기서 끝났다.','她没有再回复。你们的故事到此结束。']}
  ]}
 ]);
 /* 공식 관계에 진입한 뒤에는 무조건 최종 파국. 재회·해피엔딩은 차단 */
 POST.push(EV('CM_rake_affair_forced_bad_ending',2018,2024,s=>{
   if(s.f.has('rake_affair_finalized'))return false;
   const id=current(s)||(routeActive(s,'sumanqing')?'sumanqing':routeActive(s,'rake_m')?'rake_m':null);
   if(id==='sumanqing')return !s.f.has('sm_forced_bad_end')&&routeActive(s,'sumanqing')&&s.f.has('cm_sm_11')&&s.anc >= (s.smAt||0)+1;
   if(id==='rake_m')return !s.f.has('rake_linmei_forced_bad_end')&&routeActive(s,'rake_m')&&s.f.has('cm_lm_11')&&s.anc>=1;
   return false;
 },s=>{
   const id=current(s)||(routeActive(s,'sumanqing')?'sumanqing':'rake_m'),N=NM(s,id),lin=id==='rake_m';
   return {k:'event',kl:['风流债 · 最后的代价','바람의 빚 · 마지막 대가'],meet:[id],t:[lin?'마지막 게시물':'마지막 계약',lin?'最后一条动态':'最后一份合同'],h:['외도로 시작된 관계는 기존의 신뢰와 생활을 이미 흔들었다. 이 관계는 더 이상 회복되거나 재회하는 결말로 이어지지 않는다. 오늘의 선택은 마지막 이별의 방식만 정한다.','从出轨开始的关系已经动摇了原有的信任与生活。这段关系不会再走向修复或复合。今天的选择只能决定最后如何分手。'],x:[[lin?N[0]+'의 SNS에 새로운 남자와 찍은 사진이 올라왔다. 당신이 항의하자 그녀는 휴대전화를 내려놓았다. “네가 내 생활을 통제할 수 있다고 생각했어?”':'호텔 브랜드 행사에서 쑤만칭과 다른 남자가 함께 있는 사진이 업계 단체방에 돌았다. 그녀는 담담하게 말했다. “내가 네 선택에 맞춰 살아야 할 이유는 없어요.”',lin?N[1]+'的社交账号上传了她与新男人的合照。你质问她时，她放下手机：“你真以为自己能控制我的生活？”':'酒店品牌活动上，苏曼青与另一名男子同框的照片在业内群聊里流传。她平静地说：“我没有理由按照你的选择生活。”']],c:[
    {t:['더는 붙잡지 않고 관계를 끝낸다','不再挽留，结束关系'],fx:{money:-2,dream:-2,bond:-3,hp:-2},set:['rake_affair_finalized'],run:x=>{applyDamage(x,true);endOne(x,id);x.f.delete('rake_in');x.f.add('rake_ruin');x.f.add('rake_affair_finalized');x.cheat=0;x.cheatWith=null;x.viaAffair=null},r:['그녀는 뒤돌아보지 않았다. 당신에게 남은 것은 끝난 관계와 줄어든 저축, 흔들린 일상이었다.','她没有回头。留给你的只有结束的关系、减少的积蓄和动荡的生活。']},
    {t:['상대의 행동을 공개적으로 폭로하며 맞선다','公开揭露对方的行为并反击'],fx:{money:-4,dream:-3,bond:-4,hp:-3},set:['rake_affair_finalized'],run:x=>{applyDamage(x,true);endOne(x,id);x.f.delete('rake_in');x.f.add('rake_ruin');x.f.add('rake_affair_finalized');x.cheat=0;x.cheatWith=null;x.viaAffair=null;const l=x.modernLife;if(l){l.jobStatus='unemployed';l.career='퇴사·구직 중';l.reemploy=true;l.salary=0;delete l.payKey}},r:['폭로는 잠깐의 통쾌함만 남겼다. 거래처와 직장에도 이야기가 퍼졌고, 결국 일을 잃었다.','揭露只带来短暂的痛快。事情传到了客户和单位，最终你失去了工作。']},
    {t:['자신의 외도를 인정하고 조용히 떠난다','承认自己的出轨，安静离开'],fx:{money:-3,dream:-2,bond:-3,hp:-2},set:['rake_affair_finalized'],run:x=>{applyDamage(x,true);endOne(x,id);x.f.delete('rake_in');x.f.add('rake_ruin');x.f.add('rake_affair_finalized');x.cheat=0;x.cheatWith=null;x.viaAffair=null},r:['당신은 더는 변명하지 않았다. 관계는 끝났고, 직장과 인간관계에도 금이 남았다.','你不再辩解。关系结束了，工作与人际关系也留下了裂痕。']},
    {t:['독점 관계를 다시 요구한다','再次要求建立排他关系'],fx:{money:-3,dream:-3,bond:-4,hp:-2},set:['rake_affair_finalized'],run:x=>{applyDamage(x,true);endOne(x,id);x.f.delete('rake_in');x.f.add('rake_ruin');x.f.add('rake_affair_finalized');x.cheat=0;x.cheatWith=null;x.viaAffair=null},r:['그녀는 짧게 웃었다. “이제 와서요?” 그 말이 마지막이었다.','她短促地笑了：“现在才说这个？”那就是最后一句话。']}
   ]};
 }));
 const oldLove=G.modern.inter.find(e=>e.id==='rake_sumanqing_love');if(oldLove)oldLove.cond=()=>false;
 G.modern.inter.unshift(...POST);
})();
