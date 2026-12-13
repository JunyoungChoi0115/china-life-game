/* ═══ expansions/campus_rumor.js · 현대극 캠퍼스 대나무숲 동적 소문 ═══
 * 읽기만 한다: S.v(money·dream·bond·hp, 0–10) · curP · S.ex · S.jeal · S.cheat · S.coldWar · cands · STAGE.
 * 새로 남기는 값은 S.crSeen(최근 문구 번호) 하나. 문구는 [한국어, 中文]. */
(()=>{
const lv=v=>v<=3?'lo':v>=7?'hi':'mid';
/* 실제 데이터가 있는 상태만 판정한다. 짝사랑·장기 연애는 게임에 해당 데이터가 없어 만들지 않는다 */
const state=s=>{const p=curP(s);
  if((p&&(s.coldWar||s.cheat>0||s.jeal>=2))||(!p&&s.jeal>=2))return p&&s.coldWar?'cold':'tangle';
  if(p)return'couple';
  if(cands(s).some(id=>s.rel[id].v>=2))return'some';
  return Object.keys(s.ex||{}).length?'breakup':'solo'};
/* 줄: [주제, 조건, 한국어, 中文]. u:1 은 대학 이후에만 */
const R=(g,c,ko,zh,u)=>({g,c,ko,zh,u});
const st=x=>m=>m.state===x, is=(k,l)=>m=>m[k]===l;
const LINES=[
 R('rel',st('solo'),'솔로라던데 은근히 눈여겨보는 사람이 있대. 이상형 아는 사람?','听说那位还单着，暗地里关注的人可不少。有人知道TA的理想型吗？'),
 R('rel',st('solo'),'혼자 다니는 그 애, 연애 생각은 있는 걸까? 궁금해하는 사람 나만 아니지?','总是一个人走的那位，到底想不想谈恋爱啊？好奇的不止我一个吧？'),
 R('rel',st('some'),'둘이 사귀는 건 아니라는데, 눈 마주칠 때마다 서로 먼저 피하더라.','说是没在一起，可每次对上眼都是两个人先躲开。'),
 R('rel',st('some'),'어제 그 둘이 같이 걷는 거 봤어. 사이에 딱 주먹 하나 간격. 이거 썸 맞지?','昨天看见那两个人并排走，中间就隔一个拳头。这是在暧昧吧？'),
 R('rel',st('couple'),'우산 하나 나눠 쓰고 가는 커플 봤는데, 한쪽 어깨가 다 젖었더라. 부럽다.','看见一对共撑一把伞，其中一个半边肩膀全湿了。酸了。'),
 R('rel',st('couple'),'식당에서 말없이 반찬 덜어 주던 그 커플, 오늘도 붙어 있음.','食堂里默默给对方夹菜的那一对，今天也黏在一起。'),
 R('rel',st('breakup'),'헤어졌다는 얘기 들었어. 괜찮은 척하는데 이어폰을 하루 종일 안 빼더라.','听说分手了。嘴上说没事，耳机却一整天没摘。'),
 R('rel',st('breakup'),'실연한 그 사람, 이제 새 사람 만날 생각도 있을까?','失恋的那位，现在有没有想认识新的人啊？'),
 R('rel',st('cold'),'그 커플 요즘 냉전인가 봐. 같이 있어도 한마디를 안 해.','那一对最近好像在冷战，坐在一起一句话都不说。'),
 R('rel',st('tangle'),'세 사람 분위기 묘하던데… 오해야, 아니면 진짜 삼각관계야?','那三个人气氛怪怪的……是误会，还是真的三角关系？'),
 R('rel',st('tangle'),'듣자 하니 누가 누구랑 잠깐 웃었다고 배알이 꼴려서 복도까지 티가 났다던데?','听说就因为谁跟谁笑了一下，醋味都飘到走廊上了。'),
 R('rel',st('tangle'),'고작 누구랑 누구랑 잠깐 웃었다고 질투의 화신이 돼서 복도까지 살기가 뻗쳤대.','就因为谁跟谁笑了那么一下，有人醋意大发，走廊上都是杀气。'),

 R('money',is('money','lo'),'요즘 그 사람, 식당에서 제일 싼 메뉴만 고르더라. 생활비 빠듯한가?','最近那位在食堂只挑最便宜的菜，是生活费紧张吗？'),
 R('money',is('money','lo'),'알바 자리 아는 사람 있냐고 물어보고 다니던데, 도와줄 사람?','TA到处问哪儿能打工，有没有人能帮一下？',1),
 R('money',is('money','mid'),'특별히 아끼지도 펑펑 쓰지도 않는 타입. 밀크티는 일주일에 두 잔이래.','既不抠也不乱花的类型，据说奶茶一周两杯。'),
 R('money',is('money','hi'),'신상 휴대폰 또 바꿨더라. 집이 좀 사나?','又换新手机了，家里条件不错吧？'),
 R('money',is('money','hi'),'그 사람이 한턱 쏜다고 하면 일단 따라가. 계산할 때 눈도 안 깜짝해.','TA说请客就赶紧跟上，结账时眼睛都不眨一下。'),

 R('dream',is('dream','lo'),'수업 끝나고 멍하니 앉아 있던데, 앞으로 뭘 할지 모르겠대.','下了课一个人发呆，说不知道以后要干什么。'),
 R('dream',is('dream','lo'),'요즘 뭘 해도 의욕이 없어 보여. 누가 말 좀 걸어 줘.','最近干什么都提不起劲，谁去跟TA聊聊吧。'),
 R('dream',is('dream','mid'),'진로 때문에 이것저것 알아보는 중이래. 다들 똑같지 뭐.','听说在为以后的路东打听西打听，大家不都一样嘛。'),
 R('dream',is('dream','hi'),'목표가 확실한 사람은 눈빛부터 다르더라. 계획표가 벽 한 면이래.','目标明确的人眼神都不一样，听说计划表贴了一整面墙。'),
 R('dream',m=>m.dream==='hi'&&m.hp!=='lo','도서관 폐관 시간까지 스탠드 켜고 전공 서적 파는 독종이 있다던데, 대기업 공채는 따 놓은 당상이래.','听说有个狠人，每天把台灯开到图书馆闭馆，专业书啃得滚瓜烂熟，大厂校招简直板上钉钉。',1),

 R('bond',m=>m.bond==='lo'&&m.state==='solo','고백 쪽지를 받아도 무슨 뜻인지 모른대. 연애에 관심이 아예 없나 봐.','收到表白纸条都没看懂，对恋爱是一点兴趣都没有吧。'),
 R('bond',m=>m.bond==='mid'&&['solo','some'].includes(m.state),'연애 얘기 나오면 관심 없는 척하면서 귀는 쫑긋하더라.','一聊到恋爱就装不在意，耳朵却竖得老高。'),
 R('bond',m=>m.bond==='hi'&&['solo','some'].includes(m.state),'웃기만 해도 설렌다는 사람이 한둘이 아니래. 인기 실화?','说TA一笑就心动的可不止一两个，这人气是真的吗？'),

 R('hp',is('hp','lo'),'1교시마다 엎드려 있던데 잠은 자고 다니는 거야? 건강 챙겨.','第一节课总趴着，晚上到底睡没睡啊？注意身体。'),
 R('hp',is('hp','lo'),'얼굴이 반쪽이 됐더라. 보건실 가 보라고 해 줘.','脸都瘦了一圈，谁劝TA去趟医务室吧。'),
 R('hp',is('hp','mid'),'아침엔 만터우 하나, 밤엔 소등 전에 눕는 평범한 생활이래.','早上一个馒头，熄灯前躺下，过得挺规律。'),
 R('hp',is('hp','hi'),'새벽 운동장에서 또 뛰고 있더라. 저 체력 어디서 나와?','大清早又在操场跑步，这体力哪来的？'),

 R('combo',m=>m.money==='lo'&&m.dream==='hi','형편은 빠듯해도 목표 하나는 안 놓더라. 중고 문제집이 새까매.','手头再紧也没放下目标，二手习题册都翻黑了。'),
 R('combo',m=>m.money==='lo'&&m.hp==='hi','낮엔 알바, 밤엔 공부. 그러고도 안 지치는 게 신기해.','白天打工晚上学习，居然还不累，服了。',1),
 R('combo',m=>m.dream==='hi'&&m.hp==='hi','제일 먼저 자습실에 와서 제일 늦게 나가. 취업이든 시험이든 뭐든 되겠더라.','最早到自习室最晚走，找工作也好考试也好，肯定行。',1),
 R('combo',m=>m.money==='hi'&&m.bond==='hi'&&m.state==='couple','데이트 코스가 화제야. 이번 주말엔 또 어디 갔대?','他们的约会路线成话题了，这周末又去哪儿了？',1),
 R('combo',m=>m.money==='hi'&&m.bond==='hi'&&['solo','some'].includes(m.state),'씀씀이도 시원하고 인기도 많아서, 밥 약속이 다음 달까지 찼대.','出手大方人气又高，听说饭局都约到下个月了。',1),
 R('combo',m=>m.dream==='lo'&&m.bond==='hi'&&['some','couple'].includes(m.state),'연애에 푹 빠져서 진로 설명회도 빼먹었대. 괜찮은 거야?','谈恋爱谈得连就业宣讲会都翘了，没问题吗？',1),
 R('combo',m=>m.state==='some'&&m.bond==='hi','그 둘 사귀는 거 아니라고? 온 학교가 의심 중인데?','那两个人说没在一起？全校都在怀疑好吗？')
];
window.CAMPUS_RUMOR=s=>{
 const m={state:state(s),money:lv(s.v.money),dream:lv(s.v.dream),bond:lv(s.v.bond),hp:lv(s.v.hp)};
 const school=STAGE(s)==='hs';
 const ok=LINES.map((l,i)=>[l,i]).filter(([l])=>!(l.u&&school)&&l.c(m));
 const seen=s.crSeen||[];let pool=ok.filter(([,i])=>!seen.includes(i));if(!pool.length)pool=ok;
 /* 주제를 먼저 고르고(연애 관계는 두 배) 그 안에서 한 줄 */
 const gs=[...new Set(pool.map(([l])=>l.g))],w=gs.flatMap(g=>g==='rel'?[g,g]:[g]),g=w[Math.floor(Math.random()*w.length)];
 const sub=pool.filter(([l])=>l.g===g),[l,i]=sub[Math.floor(Math.random()*sub.length)];
 s.crSeen=[...seen,i].slice(-10);
 return[`「${l.ko}」`,`「${l.zh}」`]};
window.CAMPUS_RUMOR.state=state;window.CAMPUS_RUMOR.lines=LINES;
})();
