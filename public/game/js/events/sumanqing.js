/* 현대극 · 쑤만칭(苏曼青) 전용 루트. 남자 주인공 전용. 초상: img/real·img/2d/sumanqing.jpg */
(()=>{
 const ID='sumanqing', F={contact:'sm_contact',acquaintance:'sm_acquaintance',closed:'sm_closed',ended:'sm_ended',informed:'sm_partner_informed'};
 const ensure=s=>{s.rel=s.rel||{};if(!s.rel[ID])s.rel[ID]={v:0,pt:0,met:false,gone:false};return s.rel[ID]};
 /* 쑤만칭은 호텔 브랜드 행사·업계 사교 모임에서 만나는 인물이다.
  * 플레이어의 과거 외도 횟수를 만남의 입장권으로 사용하지 않는다.
  */
 const eligible=s=>GK(s)==='modern'&&s.p.g==='m'&&rakeSlot(s,ID);
 const after=(s,n)=>s.smAt==null||s.anc>=s.smAt+n;
 const mark=(s,k)=>{s.f.add(k);s.smAt=s.anc};
 const p={id:ID,img:'sumanqing',n:['쑤만칭','苏曼青'],g:'f',role:['상하이 고급 호텔 브랜드 마케팅 디렉터','上海高端酒店品牌营销总监']};
 if(!G.modern.people.some(x=>x.id===ID))G.modern.people.push(p);
 if(typeof ROM!=='undefined'&&ROM.modern&&!ROM.modern.includes(ID))ROM.modern.push(ID);
 if(typeof AGEGAP!=='undefined')AGEGAP[ID]=0;
 if(typeof CHARM!=='undefined')CHARM[ID]=['세련된 사교가','擅长社交的都市女性'];
 const add=(id,y0,y1,flag,cond,make)=>EV(id,y0,y1,s=>{
   ensure(s);return eligible(s)&&!s.f.has(F.closed)&&!s.f.has(F.ended)&&(!flag||!s.f.has(flag))&&cond(s);
 },s=>make(s,NM(s,ID),curP(s),curP(s)?NM(s,curP(s)):null));
 const E=[];
 E.push(add('meet_sumanqing',2018,2024,null,s=>!s.rel[ID].met,(s,N,P,PN)=>({
  k:'event',kl:['酒店夜色 · 初见','호텔의 밤 · 첫 만남'],meet:[ID],t:['호텔 바의 명함','酒店酒吧的名片'],
  h:['상하이의 고급 호텔은 브랜드 행사와 업계 사교 모임이 자주 열리는 장소다. 업무상 친절과 사적인 호감은 비슷해 보일 수 있지만, 관계의 경계는 직접 확인해야 한다.','上海的高端酒店经常举办品牌活动与行业社交。工作上的热情和私人好感有时很相似，但关系边界仍需当面确认。'],
  x:[[N[0]+'는 호텔 브랜드 행사 뒤 바에서 업계 사람들과 인사를 나누고 있었다. 당신을 알아본 그녀가 명함을 건넸다. “苏曼青. 다음 행사에서도 만나겠네요.”'+(P?' 휴대폰에는 '+PN[0]+'의 메시지가 와 있다.':''),N[1]+'在酒店品牌活动后的酒吧与业内人士寒暄。认出你后，她递来名片：“苏曼青。下次活动还会见面的。”'+(P?'手机上还有'+PN[1]+'发来的消息。':'')]],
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
 E.push(add('rake_sumanqing_2',2020,2024,'sm_2',s=>s.f.has('sm_1')&&after(s,1),(s,N)=>({
  k:'event',kl:['重叠的晚餐 · 选择','겹친 저녁 약속 · 선택'],meet:[ID],t:['겹친 저녁 약속','重叠的晚餐约定'],
  h:['동시에 여러 사람을 만나는 것과 약속을 어기는 것은 다르다. 중요한 것은 관계 형태를 서로 알고 동의했는지, 정한 약속을 지켰는지다.','同时认识多个人与违背约定并不是一回事。关键在于双方是否知情同意关系形式，以及是否遵守约定。'],
  x:[[N[0]+'가 같은 저녁에 당신과 다른 사람에게 약속을 잡았다는 사실이 드러났다. “아직 독점 관계라고 합의한 적은 없잖아요.” 당신은 왜 지금까지 설명하지 않았는지 궁금했다.',N[1]+'被发现把同一个晚上分别约给了你和另一个人。她说：“我们还没约定过排他关系，不是吗？”你在意的是，为什么直到现在才听她说。']],
  c:[
   {t:['독점 관계를 원한다고 분명히 말한다','明确表示自己希望建立排他关系'],rel:{[ID]:2},set:['sm_2','sm_exclusive_request'],run:x=>mark(x,'sm_2'),r:['그녀는 당장 약속하지 않고 생각할 시간을 달라고 했다.','她没有立刻答应，只请求一些时间考虑。']},
   ...(!P?[{t:['서로 동의한다면 비독점 관계도 가능하다고 말한다','表示双方知情同意的话，也可以接受非排他关系'],rel:{[ID]:2},set:['sm_2','sm_open_talk'],run:x=>mark(x,'sm_2'),r:['서로 만나는 사람과 지켜야 할 약속을 숨기지 않는다는 원칙을 정했다.','你们约定不隐瞒交往对象，并遵守共同商定的规则。']}]:[]),
   ...(P?[{t:[PN[0]+'에게 사실을 알리고 세 사람이 동의하는 관계를 제안한다','告诉'+PN[1]+'实情，提议三方知情同意的关系'],rel:{[ID]:1,[curP(s)]:1},set:['sm_2','sm_open_talk','sm_open_agreed',F.informed],run:x=>mark(x,'sm_2'),r:['현재 연인과 쑤만칭 모두에게 관계의 조건을 숨기지 않았다. 세 사람 모두 동의하지 않는다면 이 선택은 유지되지 않는다는 점도 분명히 했다.','你没有向现任伴侣或苏曼青隐瞒关系条件，也明确表示：如果三方不能共同同意，这种关系就不会继续。']}]:[]),
   {t:['약속이 겹친 이유와 사전 고지가 없었던 점을 묻는다','询问约会重叠的原因，以及为何没有提前告知'],rel:{[ID]:1},set:['sm_2','sm_clarify'],run:x=>mark(x,'sm_2'),r:['그녀는 업무 일정표를 보여 주며 설명하고, 미리 알리지 않은 점은 사과했다.','她拿出工作日程解释，也为没有提前告知而道歉。']},
   {t:['기대가 다르다면 여기서 관계를 멈춘다','既然期待不同，就在此结束关系'],rel:{[ID]:-2},set:['sm_2',F.closed],run:x=>mark(x,'sm_2'),r:['서로 다른 기준을 억지로 맞추지 않기로 했다.','你们决定不勉强彼此接受不同的标准。']}
  ]})));
 E.push(add('rake_sumanqing_3',2020,2024,'sm_3',s=>s.f.has('sm_2')&&!s.f.has(F.closed)&&after(s,1),(s,N)=>({
  k:'event',kl:['工作与边界','업무와 경계'],meet:[ID],t:['업무라는 이름','以工作为名'],
  h:['호텔 업계의 VIP 응대와 브랜드 행사는 사적인 저녁 약속처럼 보일 수 있다. 직업상 필요한 접촉인지, 합의한 관계의 경계를 넘은 일인지 구분해야 한다.','酒店业的贵宾接待与品牌活动有时看起来像私人晚餐。需要分清这是工作所需，还是越过了双方约定的关系边界。'],
  x:[[N[0]+'가 VIP 고객과 저녁을 먹었다고 말했다. “브랜드 계약을 위한 자리였어요.” 하지만 행사 사진에는 업무가 끝난 뒤에도 둘이 함께 있는 모습이 찍혀 있었다.',N[1]+'说自己和VIP客户共进了晚餐：“那是为了品牌合作。”但活动照片显示，工作结束后两人仍待在一起。']],
  c:[
   {t:['업무 일정과 사적 만남을 구분해 사전에 알려 달라고 한다','要求她提前说明工作安排与私人会面'],rel:{[ID]:2},set:['sm_3','sm_work_boundary'],run:x=>mark(x,'sm_3'),r:['그녀는 앞으로 업무상 만남의 성격과 종료 시간을 미리 공유하겠다고 했다.','她答应今后提前说明商务会面的性质与结束时间。']},
   {t:['사진만으로 단정하지 않고 직접 사실을 확인한다','不凭照片下结论，直接核实事实'],rel:{[ID]:1},set:['sm_3','sm_factcheck'],run:x=>mark(x,'sm_3'),r:['설명은 일관됐지만, 앞으로도 같은 기준으로 확인하기로 했다.','她的解释前后一致，你们决定今后也按同一标准沟通。']},
   {t:['업무라는 설명을 존중하되 관계의 합의를 다시 확인한다','尊重她的工作解释，同时重新确认关系约定'],rel:{[ID]:1},set:['sm_3','sm_reconfirm'],run:x=>mark(x,'sm_3'),r:['두 사람은 업무상 사교와 사적인 친밀함을 어디서 구분할지 정리했다.','你们重新划定了商务社交与私人亲密关系的界限。']},
   {t:['설명이 계속 모호하다면 관계를 끝낸다','如果解释仍然含糊，就结束关系'],rel:{[ID]:-2},set:['sm_3',F.closed],run:x=>mark(x,'sm_3'),r:['당신은 불분명한 약속을 계속 감당하지 않기로 했다.','你决定不再承担含糊不清的约定。']}
  ]})));
 E.push(add('rake_sumanqing_4',2021,2024,'sm_4',s=>s.f.has('sm_3')&&!s.f.has(F.closed)&&after(s,1),(s,N)=>({
  k:'event',kl:['特别的人 · 约定','특별한 사람 · 약속'],meet:[ID],t:['특별하다는 말','特别的人'],
  h:['“특별하다”는 말만으로 관계의 형태가 정해지지는 않는다. 말과 행동이 일치하는지, 서로의 기대가 같은지 확인해야 한다.','“你很特别”并不能自动定义关系。需要确认言行是否一致，以及双方期待是否相同。'],
  x:[[N[0]+'가 “당신은 다른 사람과 달라요”라고 말했다. 하지만 그녀는 여전히 업계 모임에서 여러 사람과 가까운 모습으로 보인다.',N[1]+'说：“你和别人不一样。”但她在行业聚会上仍与许多人保持亲近。']],
  c:[
   {t:['말보다 행동으로 독점 여부를 보여 달라고 한다','要求她用行动说明是否愿意专一'],rel:{[ID]:2},set:['sm_4','sm_proof'],run:x=>mark(x,'sm_4'),r:['그녀는 생각할 시간을 달라고 했다. 당신은 실제 행동을 기다리기로 했다.','她请求一些时间。你决定等待实际行动。']},
   {t:['비독점 관계라면 서로 같은 자유와 고지 의무를 갖자고 한다','若维持非排他关系，就约定双方享有同等自由与告知义务'],rel:{[ID]:2},set:['sm_4','sm_equal_open'],run:x=>mark(x,'sm_4'),r:['한쪽만 자유로운 관계는 받아들이지 않기로 했다.','你们约定不接受只有一方享有自由的关系。']},
   {t:['당신이 원하는 관계를 다시 설명하고 답을 기다린다','再次说明自己想要的关系，并等待答复'],rel:{[ID]:1},set:['sm_4','sm_wait'],run:x=>mark(x,'sm_4'),r:['그녀는 다음 만남에서 분명히 답하겠다고 했다.','她答应在下次见面时给出明确答复。']},
   {t:['말과 행동이 다르다고 느껴 관계를 끝낸다','认为她言行不一，结束关系'],rel:{[ID]:-2},set:['sm_4',F.closed],run:x=>mark(x,'sm_4'),r:['당신은 더 이상 모호한 관계에 머물지 않기로 했다.','你决定不再停留在含糊的关系里。']}
  ]})));
 E.push(add('rake_sumanqing_5',2022,2024,'sm_5',s=>s.f.has('sm_4')&&!s.f.has(F.closed)&&after(s,1),(s,N)=>({
  k:'event',kl:['公开与私密 · 失衡','공개와 사생활 · 불균형'],meet:[ID],t:['초대받지 못한 자리','没有被邀请的场合'],
  h:['업계 행사에서 연인을 소개하는 방식은 개인의 사생활과 직업적 평판이 맞물린 문제다. 공개를 강요할 수는 없지만, 한쪽만 숨겨지는 관계가 괜찮은지는 합의해야 한다.','在行业活动中如何介绍伴侣，涉及私人生活与职业声誉。不能强迫公开，但需要商量是否接受只有一方被隐藏的关系。'],
  x:[[N[0]+'가 주최한 호텔 행사에 당신은 초대받지 못했다. 그녀는 “업무 행사라 사적인 사람은 부르지 않았어요”라고 설명했다.',N[1]+'主持的酒店活动没有邀请你。她解释说：“那是工作活动，我没有邀请私人朋友。”']],
  c:[
   {t:['공개 여부보다 사전에 설명하고 서로 존중하는 방식을 합의한다','不强求公开，而是约定提前说明并互相尊重'],rel:{[ID]:2},set:['sm_5','sm_public_agree'],run:x=>mark(x,'sm_5'),r:['두 사람은 업무 행사와 사적인 자리를 구분해 서로에게 미리 알리기로 했다.','你们约定区分商务活动与私人场合，并提前告知彼此。']},
   {t:['계속 숨겨지는 관계는 받아들일 수 없다고 말한다','表示无法接受一直被隐藏的关系'],rel:{[ID]:1},set:['sm_5','sm_public_request'],run:x=>mark(x,'sm_5'),r:['그녀는 공개할 수 있는 범위와 시기를 구체적으로 이야기하기로 했다.','她答应具体讨论能够公开的范围与时机。']},
   {t:['업무상 사생활 보호가 필요하다는 점을 인정한다','承认她在工作上需要保护私人生活'],rel:{[ID]:1},set:['sm_5','sm_private_ok'],run:x=>mark(x,'sm_5'),r:['당신은 공개되지 않는다는 사실보다 서로에게 솔직한지가 중요하다고 생각했다.','你认为比起是否公开，更重要的是彼此是否坦诚。']},
   {t:['서로 원하는 관계가 다르다고 판단하고 물러난다','认为彼此想要的关系不同，选择退出'],rel:{[ID]:-2},set:['sm_5',F.closed],run:x=>mark(x,'sm_5'),r:['당신은 더 이상 자신의 기준을 낮추지 않기로 했다.','你决定不再降低自己的标准。']}
  ]})));
 E.push(add('rake_sumanqing_6',2023,2024,'sm_6',s=>s.f.has('sm_5')&&!s.f.has(F.closed)&&after(s,1),(s,N,P,PN)=>({
  k:'event',kl:['关系的条件 · 结局','관계의 조건 · 결말'],meet:[ID],t:['관계의 조건','关系的条件'],
  h:['관계는 한쪽의 매력이나 조건만으로 유지되지 않는다. 독점이든 비독점이든 당사자 모두가 알고 동의한 약속이어야 한다.','关系不能只靠一方的魅力或条件维系。无论排他还是非排他，都必须建立在双方知情同意之上。'],
  x:[[N[0]+'가 호텔 라운지 창가에서 물었다. “이제 우리 관계를 정할까요?” 더는 애매한 말로 넘길 수 없는 순간이었다.',N[1]+'在酒店休息室的窗边问：“我们现在该确定关系了吗？”已经不能再用含糊的话带过。']],
  c:[
   ...(!curP(s)||curP(s)===ID?[{t:['서로 독점 관계를 약속하고 정식으로 연인이 된다','约定彼此专一，正式成为恋人'],rel:{[ID]:3},rom:1,set:['sm_6',F.ended],run:x=>{choosePartner(ID)(x);mark(x,'sm_6')},r:['그녀는 처음으로 다음 달 일정을 당신과 함께 맞췄다. 두 사람은 서로에게 같은 약속을 했다.','她第一次与你一起安排下个月的日程。你们向彼此许下了同样的承诺。']}]:[]),
   ...((P&&P!==ID&&!s.f.has('sm_open_agreed')&&s.rel[ID].v>=2)?[{t:[PN[0]+josa(PN[0],'와')+' 정리하고 쑤만칭과 정식으로 연인이 된다','与'+PN[1]+'做个了断，和苏曼青正式成为恋人'],rel:{[ID]:3,[P]:-3},set:['sm_6',F.ended,'sm_from_affair'],run:x=>leaveFor(x,ID),aff:1,r:[PN[0]+'에게 모든 사실을 말했다. 돌아온 것은 긴 침묵과 마지막 한마디뿐이었다. 그날 저녁 '+N[0]+'는 말없이 당신의 손을 잡았다. 시작은 숨기는 만남이었지만, 이제는 숨길 것이 없는 사이다.',"你把一切都告诉了"+PN[1]+"。换来的只有漫长的沉默和最后一句话。那天傍晚，"+N[1]+"默默握住了你的手。开始是见不得光的往来，如今已没有什么需要隐瞒。"]}]:[]),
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
 E.push(EV('rake_triangle',2020,2024,s=>eligible(s)&&!s.f.has('rake_tri')&&s.f.has('sm_1')&&s.f.has('rake_linmei_1')&&!s.f.has(F.closed)&&!s.f.has('rake_linmei_left')&&liveRake(s,ID)&&liveRake(s,RID),s=>{
  const A=NM(s,ID),B=RP(s),P=curP(s),other=P&&P!==ID&&P!==RID,PN=other?NM(s,P):null;
  return{k:'event',kl:['三方对峙','삼자대면'],meet:[ID,RID],t:['두 바람둥이의 기싸움','两个情场老手的较量'],
  h:['여러 사람과 가볍게 만나는 사람들은 서로의 존재를 금방 알아챈다. 그리고 그들은 누가 더 상대를 잘 안다고 말하는 순간 숨을 고르며 서로를 살핀다.','惯于同时与多人往来的人，很快就会察觉彼此的存在。而当他们开始比较谁更了解对方时，空气就会安静下来。'],
  x:[[A[0]+josa(A[0],'와')+' '+B[0]+josa(B[0],'는')+' 같은 행사장 라운지에서 마주쳤다. 두 사람은 서로를 위아래로 훑더니 먼저 웃었다. “아, 당신이 그 사람이구나.” “소문보다 훨씬 여유롭네요.” 웃는 얼굴로 오가는 말에 칼이 들어 있었다. 시선은 곧 당신에게 모였다. “그래서, 우리 중 누구한테 먼저 말할 거야?”'+(other?' 휴대폰에서는 '+PN[0]+'의 알림이 계속 울린다.':''),A[1]+'和'+B[1]+'在同一场活动的休息室里撞见了。两人上下打量对方，先笑了出来。“哦，原来你就是那个人。”“比传闻中从容多了。”笑着说出的话里藏着刀。目光很快都落到你身上。“所以，你打算先对我们谁说？”'+(other?'手机里'+PN[1]+'的提示音还在不停响。':'')]],
  c:[{t:[A[0]+'의 손을 잡고 솔직하게 선택한다','握住'+A[1]+'的手，坦白地做出选择'],rel:{[ID]:3,[RID]:-3},set:['rake_tri','ach_rake_tri'],run:x=>leaveFor(x,ID),aff:other?1:0,r:['린메이는 한 번 웃고 잔을 내려놓았다. “솔직한 건 마음에 드네. 다음엔 내가 선택받길 기대할게.” '+A[0]+josa(A[0],'는')+' 말없이 당신 옆자리로 걸어왔다.','林媚笑了一下，放下酒杯：“坦率这点我喜欢。下次我可要期待被选中了。”'+A[1]+'无声地走到了你身边。']},
     {t:[B[0]+josa(B[0],'를')+' 따라 나가 마음을 말한다','追上'+B[1]+'，说出自己的心意'],rel:{[RID]:3,[ID]:-3},set:['rake_tri','ach_rake_tri'],run:x=>leaveFor(x,RID),aff:other?1:0,r:[A[0]+josa(A[0],'는')+' 우아하게 인사하고 돌아섰다. “다음 행사에서 만나면 업무 이야기만 해요.” 린메이는 복도 끝에서 처음으로 웃음을 멈췄다.','苏曼青优雅地点头转身：“下次活动见面，我们只聊工作。”林媚在走廊尽头第一次收起了笑。']},
     {t:['두 사람에게 솔직히 말한다. 아직 누구도 고르지 못했다고','坦白对两个人说：自己还没有选好任何人'],rel:{[ID]:-2,[RID]:-2},set:['rake_tri','ach_rake_tri'],fx:{bond:-1},sus:other?1:0,r:['잠깐의 침묵 뒤, 두 사람은 거의 동시에 말했다. “그건 솔직한 게 아니라 비겁한 거야.” 둘의 의견이 일치한 것은 처음이었다.','短暂的沉默后，两个人几乎同时开口：“这不叫坦白，这叫懦弱。”这是她们第一次意见一致。']},
     {t:['두 사람이 서로를 견제하는 모습을 말없이 지켜본다','一言不发，看着两人互相较劲'],rel:{[ID]:-1,[RID]:-1},set:['rake_tri','ach_rake_tri'],run:x=>{x.links=x.links||[];if(!x.links.some(l=>l[0]===ID&&l[1]===RID))x.links.push([ID,RID,['서로를 견제하는 사이','互相较劲的关系']])},r:['두 사람은 당신을 두고 대화하는 것이 아니라 서로의 허점을 찾고 있었다. 그날 밤 둘은 연락처를 교환했고, 당신은 그 사실을 한참 뒤에야 알았다.','两个人不是在谈论你，而是在找彼此的破绽。那晚她们互换了联系方式，你很久之后才知道。']},
     {t:['급한 일이 생긴 척 자리를 피한다','假装有急事，先行离开'],rel:{[ID]:-1,[RID]:-1},set:['rake_tri','ach_rake_tri'],fx:{hp:-1},r:['엘리베이터 문이 닫히기 직전, 두 사람이 동시에 웃는 소리가 들렸다. 피한다고 끝나는 일이 아니었다.','电梯门关上之前，你听见她们同时笑了。躲开并不能让这件事结束。']}]}}));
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
 const exTargets=s=>Object.keys(s.ex||{}).filter(id=>!isRake(id)&&s.rel&&s.rel[id]&&s.rel[id].met&&!s.rel[id].gone)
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
   if(curP(s)===id)dropAll(s);
   const r=s.rel&&s.rel[id];if(r){r.gone=true;r.met=true;r.v=-3;r.pt=-30}
   s.f.add(id==='sumanqing'?'sm_closed':'rake_linmei_left');
   s.f.add(id==='sumanqing'?'sm_ended':'rake_linmei_story_done');
   s.f.add(id==='sumanqing'?'sm_forced_bad_end':'rake_linmei_forced_bad_end');
 };
 const endAll=s=>{
   IDS.forEach(id=>endOne(s,id));
   s.f.delete('rake_in');s.f.add('rake_ruin');s.f.add('rake_affair_finalized');
   s.cheat=0;s.cheatWith=null;s.viaAffair=null;
 };
 const POST=[];
 /* 다른 인물에게도 연애를 시도하면 현재 바람둥이와 즉시 결별하고 호감도 급락 */
 POST.push(EV('rake_affair_new_romance',2018,2024,s=>{
   const id=current(s)||((s.f.has('sm_open_final')||s.f.has('sm_6'))?'sumanqing':(s.f.has('rake_linmei_open')||s.f.has('rake_linmei_committed'))?'rake_m':null);if(!id||s.f.has('rake_affair_finalized')||s.f.has('rake_affair_new_romance_declined'))return false;
   return (ROM.modern||[]).some(k=>!isRake(k)&&k!==id&&s.rel[k]&&s.rel[k].met&&!s.rel[k].gone&&s.rel[k].v>=2&&!(s.ex&&s.ex[k]));
 },s=>{
   const id=current(s)||((s.f.has('sm_open_final')||s.f.has('sm_6'))?'sumanqing':(s.f.has('rake_linmei_open')||s.f.has('rake_linmei_committed'))?'rake_m':null),N=NM(s,id),targets=(ROM.modern||[]).filter(k=>!isRake(k)&&k!==id&&s.rel[k]&&s.rel[k].met&&!s.rel[k].gone&&s.rel[k].v>=2&&!(s.ex&&s.ex[k])).slice(0,2);
   const c=targets.map(k=>{
     const T=NM(s,k);
     return {t:[T[0]+'에게도 연애 감정을 표현한다','也向'+T[1]+'表达恋爱意愿'],fx:{money:-2,dream:-2,bond:-3,hp:-1},rel:{[id]:-3,[k]:-1},set:['rake_affair_new_partner'],run:x=>{applyDamage(x,true);endOne(x,id);choosePartner(k)(x);x.affairRakeSwitched=true},r:[N[0]+'는 메시지를 읽고도 답하지 않았다. 얼마 뒤 짧은 문장만 도착했다. “나를 만나는 동안에도 다른 사람을 찾았네요. 여기까지 해요.”',N[1]+'看过消息后没有回复。过了一会儿，只发来一句：“和我交往时，你还在找别人。到此为止吧。”']};
   });
   c.push({t:['다른 사람에게 접근하지 않고 현재 관계를 유지한다','不再接近别人，维持目前的关系'],fx:{money:-1,dream:-1,hp:-1},rel:{[id]:-1},set:['rake_affair_new_romance_declined'],run:x=>applyDamage(x),r:['다른 만남을 시작하지는 않았지만, 이미 생긴 의심과 지출은 사라지지 않았다.','你没有开始新的关系，但已经产生的猜疑和开销并没有消失。']});
   c.push({t:['현재 관계도 여기서 끝낸다','就此结束目前的关系'],fx:{money:-2,dream:-2,bond:-2},set:['rake_affair_new_romance_end'],run:x=>{applyDamage(x,true);endOne(x,id)},r:['당신은 관계를 끝냈다. 하지만 기존 연인과의 신뢰도, 생활의 균형도 이미 예전으로 돌아갈 수 없었다.','你结束了这段关系。但与原伴侣的信任和生活的平衡，都已无法回到从前。']});
   return {k:'event',kl:['贪心的代价','욕심의 대가'],meet:[id],t:['아직도 다른 사람을 찾나요?','还在寻找别人吗？'],h:['외도로 시작한 관계에서 다시 다른 연애를 시도하면, 새로운 상대뿐 아니라 현재 관계에도 책임을 져야 한다. 이번 선택은 누구에게도 상처 없이 끝나지 않는다.','从出轨开始的关系里再次追求别人，就必须同时面对新对象与现有关系的责任。这次选择不会毫无伤害地结束。'],x:[[N[0]+'가 당신의 다른 사람을 향한 메시지를 보았다. “나와 있는 동안에도 다음 사람을 찾고 있었어요?”',N[1]+'看到了你发给另一个人的消息：“和我在一起时，你就已经在找下一个人了吗？”']],c};
 }));
 /* 기존 연인에게 외도 사실을 고백: 고백·다자 연애 주장은 큰 싸움 또는 이별 */
 POST.push(EV('rake_affair_confess_to_ex',2018,2024,s=>{
   if(s.f.has('rake_affair_confessed')||s.f.has('rake_affair_finalized'))return false;
   const cheating=!!(current(s)&&(s.viaAffair===current(s)||s.rakePriorPartner||exTargets(s).length>0));
   const activeCheat=!!(curP(s)&&s.cheat>0&&isRake(s.cheatWith));
   return (cheating||activeCheat)&&(!!curP(s)||exTargets(s).length>0);
 },s=>{
   const id=current(s)||s.cheatWith,targets=exTargets(s),P=curP(s)||targets[0],N=NM(s,id),PN=NM(s,P);
   const both=IDS.filter(k=>relReady(s,k));
   const tell=(x,all)=>{
     const ids=all?IDS.filter(k=>relReady(x,k)||x.cheatWith===k):[id];
     ids.forEach(k=>{if(x.rel[k]){x.rel[k].v=Math.max(-3,x.rel[k].v-2);x.rel[k].pt=Math.min(x.rel[k].pt??0,-20)}applyDamage(x,true)});
     if(curP(x)&&!isRake(curP(x)))dropAll(x);
     ids.forEach(k=>endOne(x,k));
     x.susT=10;x.f.add('rake_affair_confessed');x.f.add('rake_affair_confess_breakup');
     x.cheat=0;x.cheatWith=null;
     targets.forEach(k=>{if(x.rel[k]){x.rel[k].v=-3;x.rel[k].pt=-30;x.rel[k].gone=true}});
   };
   return {k:'event',kl:['坦白的代价','고백의 대가'],meet:[P,id],t:['나에게 다른 연인이 있어','我还有别的恋人'],h:['사실을 고백하는 것은 거짓말을 멈추는 일이지만, 상대에게 용서할 의무를 만들지는 않는다. 이미 시작된 외도와 신뢰 훼손은 되돌릴 수 없다.','坦白事实意味着停止说谎，但并不意味着对方有义务原谅。已经发生的出轨与信任破坏无法撤销。'],x:[[PN[0]+' 앞에서 더는 숨길 수 없었다. “'+N[0]+'와도 만나고 있어.” '+PN[0]+'는 한참 당신을 바라보다가 휴대전화를 내려놓았다.', '你再也无法在'+PN[1]+'面前隐瞒：“我也在和'+N[1]+'交往。”'+PN[1]+'看了你很久，随后放下手机。']],c:[
    {t:[N[0]+'와의 관계를 구체적으로 설명한다','具体说明你和'+N[1]+'的关系'],fx:{money:-2,dream:-2,bond:-4,hp:-2},run:x=>tell(x,false),r:['“그럼 우리 사이에 있었던 약속은 전부 거짓이었네.” 대화는 싸움으로 번졌고, 관계는 끝났다.','“那我们之间的承诺，全都是假的。”谈话变成争吵，关系就此结束。']},
    {t:['쑤만칭과 린메이 두 사람 모두와 관계가 있다고 밝힌다','坦白自己同时与苏曼青和林媚交往'],if:x=>both.length>1,fx:{money:-3,dream:-3,bond:-5,hp:-2},run:x=>tell(x,true),r:['“두 사람이라고? 나를 얼마나 우습게 본 거야?” 더 이상의 대화는 불가능했다. 기존 연인은 당신을 떠났다.','“两个人？你把我当成什么了？”对话再也无法继续。原伴侣离开了你。']},
    {t:['다자 연애를 받아들여 달라고 요구한다','要求对方接受多重恋爱关系'],fx:{money:-2,dream:-2,bond:-5,hp:-2},run:x=>tell(x,false),r:['“내가 동의한 적도 없는데 이제 와서 받아들이라고?” 큰 싸움 끝에 관계는 파국을 맞았다.','“我从来没有同意过，现在却要我接受？”激烈争吵后，关系彻底破裂。']},
    {t:['잘못을 인정하고 더는 변명하지 않는다','承认错误，不再辩解'],fx:{money:-1,dream:-2,bond:-4,hp:-1},run:x=>tell(x,false),r:['사과는 받아들여지지 않았다. 기존 연인은 관계를 끝내고 연락을 끊었다.','道歉没有得到原谅。原伴侣结束关系，并切断了联系。']}
   ]};
 }));
 /* 쑤만칭과 린메이 동시 공략: 어느 선택도 관계를 살리지 못한다 */
 POST.push(EV('rake_affair_both_women',2018,2024,s=>{
   if(s.f.has('rake_affair_both_resolved')||s.f.has('rake_affair_finalized'))return false;
   return IDS.every(k=>relReady(s,k)&&s.rel[k].v>=1)&&((s.f.has('sm_6')||s.f.has('sm_open_final'))&&(s.f.has('rake_linmei_story_done')||s.f.has('rake_linmei_committed')||s.f.has('rake_linmei_open'))||current(s)!==null||(s.cheat>0&&isRake(s.cheatWith)));
 },s=>{
   const A=NM(s,'sumanqing'),B=NM(s,'rake_m');
   const finish=x=>{endAll(x);applyDamage(x,true);applyDamage(x,true);x.f.add('rake_affair_both_resolved')};
   return {k:'event',kl:['两段关系的崩塌','두 관계의 붕괴'],meet:IDS,t:['우리 둘을 동시에 만났다고?','你同时和我们交往？'],h:['자유로운 연애관을 가진 사람이라도 자신이 모르는 삼각관계에 동의한 것은 아니다. 두 사람 모두에게 사실을 숨긴 선택은 동시에 무너진다.','即使持开放恋爱观，也不代表同意被蒙在鼓里的三角关系。向两人隐瞒事实的选择，会让两段关系同时崩塌。'],x:[[A[0]+'와 '+B[0]+'가 서로의 존재를 확인했다. 쑤만칭은 차갑게 물었고, 린메이는 웃음을 거뒀다. “우리 둘을 동시에 만났다고?”',A[1]+'和'+B[1]+'确认了彼此的存在。苏曼青冷冷地问，林媚也收起了笑：“你同时和我们两个人交往？”']],c:[
    {t:['두 사람 모두를 사랑한다고 주장한다','声称自己同时爱着两个人'],fx:{money:-3,dream:-3,bond:-5,hp:-2},run:finish,r:['두 사람은 당신의 말을 듣지 않았다. 쑤만칭은 연락을 차단했고, 린메이는 마지막 메시지를 남겼다. 두 관계는 끝났다.','两人都没有接受你的说法。苏曼青拉黑了你，林媚留下最后一条消息。两段关系都结束了。']},
    {t:['한 사람만 선택하겠다고 말한다','表示只选择其中一个人'],fx:{money:-2,dream:-3,bond:-4,hp:-2},run:finish,r:['선택을 받지 못한 사람만 떠난 것이 아니었다. 선택한 사람도 더는 당신을 믿지 않았다.','离开的不只是没被选中的那个人。被你选择的人也不再相信你。']},
    {t:['둘 다 포기할 수 없다고 주장한다','坚持说自己谁也不愿放弃'],fx:{money:-4,dream:-3,bond:-5,hp:-3},run:finish,r:['쑤만칭은 자리를 떠났고 린메이는 당신을 차단했다. 두 사람 모두 다시 만나지 않겠다고 했다.','苏曼青离开了，林媚拉黑了你。两人都表示不会再见你。']},
    {t:['모든 사실을 인정하고 사과한다','承认全部事实并道歉'],fx:{money:-2,dream:-3,bond:-5,hp:-2},run:finish,r:['사과는 늦었다. 두 사람은 각자의 길을 갔고, 당신은 관계뿐 아니라 생활의 기반도 잃기 시작했다.','道歉来得太迟。两人各自离开，你开始失去的不只是关系，还有生活基础。']}
   ]};
 }));
 /* 공식 관계에 진입한 뒤에는 무조건 최종 파국. 재회·해피엔딩은 차단 */
 POST.push(EV('rake_affair_forced_bad_ending',2018,2024,s=>{
   if(s.f.has('rake_affair_finalized')||s.f.has('sm_closed')||s.f.has('rake_linmei_left')||s.f.has('sm_forced_bad_end')||s.f.has('rake_linmei_forced_bad_end'))return false;
   const id=current(s);
   if(id==='sumanqing'||(!id&&(s.f.has('sm_6')||s.f.has('sm_open_final'))))return (s.f.has('sm_6')||s.f.has('sm_open_final')||s.f.has('sm_ended'))&&s.anc >= (s.smAt||0)+1;
   if(id==='rake_m'||(!id&&(s.f.has('rake_linmei_story_done')||s.f.has('rake_linmei_committed')||s.f.has('rake_linmei_open'))))return (s.f.has('rake_linmei_story_done')||s.f.has('rake_linmei_committed')||s.f.has('rake_linmei_open'))&&s.anc>=1;
   return false;
 },s=>{
   const id=current(s)||(s.f.has('sm_open_final')||s.f.has('sm_6')?'sumanqing':'rake_m'),N=NM(s,id),lin=id==='rake_m';
   return {k:'event',kl:['风流债 · 最后的代价','바람의 빚 · 마지막 대가'],meet:[id],t:[lin?'마지막 게시물':'마지막 계약',lin?'最后一条动态':'最后一份合同'],h:['외도로 시작된 관계는 기존의 신뢰와 생활을 이미 흔들었다. 이 관계는 더 이상 회복되거나 재회하는 결말로 이어지지 않는다. 오늘의 선택은 마지막 이별의 방식만 정한다.','从出轨开始的关系已经动摇了原有的信任与生活。这段关系不会再走向修复或复合。今天的选择只能决定最后如何分手。'],x:[[lin?N[0]+'의 SNS에 새로운 남자와 찍은 사진이 올라왔다. 당신이 항의하자 그녀는 휴대전화를 내려놓았다. “네가 내 생활을 통제할 수 있다고 생각했어?”':'호텔 브랜드 행사에서 쑤만칭과 다른 남자가 함께 있는 사진이 업계 단체방에 돌았다. 그녀는 담담하게 말했다. “내가 네 선택에 맞춰 살아야 할 이유는 없어요.”',lin?N[1]+'的社交账号上传了她与新男人的合照。你质问她时，她放下手机：“你真以为自己能控制我的生活？”':'酒店品牌活动上，苏曼青与另一名男子同框的照片在业内群聊里流传。她平静地说：“我没有理由按照你的选择生活。”']],c:[
    {t:['더는 붙잡지 않고 관계를 끝낸다','不再挽留，结束关系'],fx:{money:-2,dream:-2,bond:-3,hp:-2},set:['rake_affair_finalized'],run:x=>{applyDamage(x,true);endAll(x)},r:['그녀는 뒤돌아보지 않았다. 당신에게 남은 것은 끝난 관계와 줄어든 저축, 흔들린 일상이었다.','她没有回头。留给你的只有结束的关系、减少的积蓄和动荡的生活。']},
    {t:['상대의 행동을 공개적으로 폭로하며 맞선다','公开揭露对方的行为并反击'],fx:{money:-4,dream:-3,bond:-4,hp:-3},set:['rake_affair_finalized'],run:x=>{applyDamage(x,true);endAll(x);const l=x.modernLife;if(l){l.jobStatus='unemployed';l.career='퇴사·구직 중';l.reemploy=true;l.salary=0;delete l.payKey}},r:['폭로는 잠깐의 통쾌함만 남겼다. 거래처와 직장에도 이야기가 퍼졌고, 결국 일을 잃었다.','揭露只带来短暂的痛快。事情传到了客户和单位，最终你失去了工作。']},
    {t:['자신의 외도를 인정하고 조용히 떠난다','承认自己的出轨，安静离开'],fx:{money:-3,dream:-2,bond:-3,hp:-2},set:['rake_affair_finalized'],run:x=>{applyDamage(x,true);endAll(x)},r:['당신은 더는 변명하지 않았다. 관계는 끝났고, 직장과 인간관계에도 금이 남았다.','你不再辩解。关系结束了，工作与人际关系也留下了裂痕。']},
    {t:['독점 관계를 다시 요구한다','再次要求建立排他关系'],fx:{money:-3,dream:-3,bond:-4,hp:-2},set:['rake_affair_finalized'],run:x=>{applyDamage(x,true);endAll(x)},r:['그녀는 짧게 웃었다. “이제 와서요?” 그 말이 마지막이었다.','她短促地笑了：“现在才说这个？”那就是最后一句话。']}
   ]};
 }));
 const oldLove=G.modern.inter.find(e=>e.id==='rake_sumanqing_love');if(oldLove)oldLove.cond=()=>false;
 G.modern.inter.unshift(...POST);
})();
