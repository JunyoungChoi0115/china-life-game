/* ═══ expansions/ex2_9_study.js · 학습 용어 팝업(역사 해설 h) + 연표/관계 수첩 ═══
   용어: STUDY.GLOSS 에 {k:[한국어 표기들], z:[中文 표기들], d:[뜻 한, 뜻 中]} 를 더하면 된다.
   수첩: 헤더 '手帐 · 수첩' 버튼 → STUDY.openNote() */
(()=>{
const GLOSS=[
 {k:["상친자오"],z:["相亲角"],d:["공원에서 부모들이 자녀의 학력·연봉·키 등을 적은 종이를 붙여 놓고 맞선 상대를 찾는 코너.","父母在公园里张贴子女的学历、收入、身高等条件，替孩子物色对象的角落。"]},
 {k:["잉여 여성"],z:["剩女"],d:["결혼 적령기를 넘긴 미혼 여성을 가리키는 말(성뉘, shèngnǚ).","指过了适婚年龄仍未婚的女性（shèngnǚ）。"]},
 {k:["차이리"],z:["彩礼"],d:["신랑 측이 신부 측에 건네는 결혼 예물금(cǎilǐ).","男方送给女方家的聘礼金（cǎilǐ）。"]},
 {k:["후커우"],z:["户口"],d:["거주지를 등록하는 호적 제도로, 대도시의 교육·주택·복지와 얽혀 있다(hùkǒu).","户籍登记制度，与大城市的教育、住房和福利紧密相关（hùkǒu）。"]},
 {k:["춘절"],z:["春节"],d:["음력 설. 고향에서 가족과 함께 보내는 가장 큰 명절(Chūnjié).","农历新年，是最重要的团圆节日（Chūnjié）。"]},
 {k:["춘윈"],z:["春运"],d:["춘절 전후로 수억 명이 이동하는 귀성 수송 기간(chūnyùn).","春节前后数亿人出行的运输高峰期（chūnyùn）。"]},
 {k:["싼리툰"],z:["三里屯"],d:["베이징 차오양구의 번화가·유흥 지구(Sānlǐtún).","北京朝阳区的繁华商圈与夜生活街区（Sānlǐtún）。"]},
 {k:["중관춘"],z:["中关村"],d:["베이징의 IT·스타트업 밀집 지구(Zhōngguāncūn).","北京的科技与创业企业聚集区（Zhōngguāncūn）。"]},
 {k:["후퉁"],z:["胡同"],d:["베이징의 전통 골목(hútòng).","北京的传统小巷（hútòng）。"]},
 {k:["사합원"],z:["四合院"],d:["안뜰을 둘러싸고 네 채가 마주 선 베이징 전통 가옥(sìhéyuàn).","四面房屋围合庭院的北京传统民居（sìhéyuàn）。"]},
 {k:["홍바오"],z:["红包"],d:["돈을 넣어 주고받는 붉은 봉투(hóngbāo). 요즘은 위챗으로도 주고받는다.","装钱赠送的红色封包（hóngbāo），如今也常用微信收发。"]},
 {k:["모멘트"],z:["朋友圈"],d:["위챗의 친구 공개 피드(péngyǒuquān).","微信里面向好友的动态页（péngyǒuquān）。"]},
 {k:["바이주"],z:["白酒"],d:["수수 등 곡물을 증류한 독한 중국 술(báijiǔ).","用高粱等谷物蒸馏的烈性白酒（báijiǔ）。"]},
 {k:["주탁 문화"],z:["酒桌文化"],d:["술자리에서 건배로 신뢰를 확인하는 접대 문화(jiǔzhuō wénhuà).","在酒桌上通过敬酒确认信任的应酬文化（jiǔzhuō wénhuà）。"]},
 {k:["4-2-1"],z:["4-2-1"],d:["외동 한 명이 부모 2명과 조부모 4명을 돌보는 가족 구조.","独生子女一人要照顾双亲与四位老人的家庭结构。"]},
 {k:["매파"],z:["媒婆"],d:["혼담을 중개하던 사람(méipó).","旧时说合婚事的中间人（méipó）。"]},
 {k:["문벌", "사족"],z:["门阀", "士族"],d:["대대로 고위 관직을 이어 온 명문 가문 집단(ménfá, shìzú).","世代为官、门第显赫的家族群体（ménfá、shìzú）。"]},
 {k:["한문"],z:["寒门"],d:["세력이 약한 한미한 가문(hánmén).","门第低微的家族（hánmén）。"]},
 {k:["별업"],z:["别业"],d:["본가 밖에 둔 별장(biéyè). 왕유의 망천 별장이 유명하다.","主宅之外的别墅（biéyè），王维的辋川别业最负盛名。"]},
 {k:["온권"],z:["温卷"],d:["과거 시험 전에 고관에게 시문집을 바쳐 재능을 알리던 풍습(wēnjuàn).","科举前向权贵呈献诗文集以显才华的风气（wēnjuàn）。"]},
 {k:["호선무"],z:["胡旋舞"],d:["서역에서 전래된, 팽이처럼 빠르게 도는 춤(húxuánwǔ).","自西域传入、旋转如陀螺的舞蹈（húxuánwǔ）。"]},
 {k:["소그드"],z:["粟特"],d:["중앙아시아의 상인 민족(Sùtè). 실크로드 교역을 이끌었다.","中亚的商业民族（Sùtè），主导丝绸之路贸易。"]},
 {k:["어사대"],z:["御史台"],d:["관료를 감찰하고 탄핵하던 당나라 관청(Yùshǐtái).","负责监察、弹劾官员的唐代机构（Yùshǐtái）。"]},
 {k:["의관남도"],z:["衣冠南渡"],d:["북방 사족이 전란을 피해 남쪽으로 대거 이주한 일(yīguān nándù).","北方士族因战乱大批南迁（yīguān nándù）。"]},
 {k:["안사의 난"],z:["安史之乱"],d:["755~763년 안록산·사사명이 일으킨 반란. 당나라가 기울기 시작했다(Ān-Shǐ zhī luàn).","755—763年安禄山、史思明发动的叛乱，唐朝由盛转衰。"]},
 {k:["절도사"],z:["节度使"],d:["변경 군사·행정을 맡은 당나라 지방 장관(jiédùshǐ).","掌管边镇军政的唐代地方长官（jiédùshǐ）。"]},
 {k:["곡강지"],z:["曲江池"],d:["장안 남동쪽의 연못. 진사 급제자 연회 등 풍류의 명소(Qūjiāngchí).","长安东南的池苑，是进士宴集等风流胜地（Qūjiāngchí）。"]},
 {k:["평강방"],z:["平康坊"],d:["장안의 유흥가(Píngkāngfāng).","长安的风月之地（Píngkāngfāng）。"]},
 {k:["향낭"],z:["香囊"],d:["향을 담아 차는 주머니. 정표로 주고받았다(xiāngnáng).","盛香料佩戴的小囊，也用作定情信物（xiāngnáng）。"]},
 {k:["금오위"],z:["金吾卫"],d:["장안의 치안·순찰을 맡은 금위군(Jīnwúwèi).","负责长安治安巡逻的禁卫军（Jīnwúwèi）。"]},
 {k:["한림공봉"],z:["翰林供奉"],d:["황제 곁에서 시문을 짓던 직책(hànlín gòngfèng).","在皇帝身边供职、撰写诗文的职位（hànlín gòngfèng）。"]},
 {k:["진사"],z:["进士"],d:["과거의 최상위 시험 합격자(jìnshì).","科举中最高一级考试的及第者（jìnshì）。"]},
 {k:["개원"],z:["开元"],d:["당 현종의 연호(713~741). 성세의 시기(Kāiyuán).","唐玄宗的年号（713—741），盛世时期（Kāiyuán）。"]},
 {k:["천보"],z:["天宝"],d:["당 현종의 연호(742~756)(Tiānbǎo).","唐玄宗的年号（742—756）（Tiānbǎo）。"]},
 {k:["평성"],z:["平城"],d:["북위의 도읍(지금의 산시성 다퉁)(Píngchéng).","北魏都城，今山西大同（Píngchéng）。"]},
 {k:["북위"],z:["北魏"],d:["선비족 탁발씨가 세운 북조의 왕조(386~534)(Běi Wèi).","鲜卑拓跋氏建立的北朝王朝（386—534）（Běi Wèi）。"]},
 {k:["선비족"],z:["鲜卑"],d:["북방 유목 민족(Xiānbēi). 북위를 세웠다.","北方游牧民族（Xiānbēi），建立了北魏。"]},
 {k:["탁발"],z:["拓跋"],d:["북위 황실의 성씨(Tuòbá).","北魏皇室的姓氏（Tuòbá）。"]},
 {k:["환관"],z:["宦官"],d:["궁중에서 황제와 후궁을 모시던 거세된 관리(huànguān).","在宫中侍奉帝后的阉割官员（huànguān）。"]},
 {k:["귀비"],z:["贵妃"],d:["황후 다음가는 높은 후궁 등급(guìfēi).","仅次于皇后的高位嫔妃（guìfēi）。"]},
 {k:["상궁"],z:["尚宫"],d:["궁녀를 관리하던 여관 직위(shànggōng).","管理宫女的女官职位（shànggōng）。"]},
 {k:["액정국"],z:["掖庭局"],d:["궁녀와 죄인의 가족 등을 수용·관리하던 궁중 관청(Yètíngjú).","收容、管理宫女与罪臣家属的宫廷机构（Yètíngjú）。"]},
 {k:["운강"],z:["云冈"],d:["다퉁 근처 북위 시대의 대규모 석굴 사원(Yúngāng).","大同附近的北魏大型石窟寺（Yúngāng）。"]},
 {k:["하서회랑"],z:["河西走廊"],d:["황허 서쪽의 좁고 긴 교통로. 실크로드의 요충(Héxī zǒuláng).","黄河以西的狭长通道，丝绸之路要冲（Héxī zǒuláng）。"]},
 {k:["북량"],z:["北凉"],d:["하서 지방의 왕조. 439년 북위에 멸망(Běi Liáng).","河西地区的政权，439年被北魏所灭（Běi Liáng）。"]}
];
const esc2=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pr=p=>`<span class="zh pr i" lang="zh">${esc2(p[1])}</span><span class="ko pr i" lang="ko">${esc2(p[0])}</span>`;
const $=id=>document.getElementById(id);
const on=()=>{try{return JSON.parse(localStorage.getItem('cnlife_prefs')||'{}').gloss!=='0'}catch(e){return true}};
/* ── 용어 표시: .hist 안의 한/中 텍스트에서 용어를 찾아 감싼다 ── */
const build=lang=>{const m=new Map();GLOSS.forEach((g,i)=>(lang==='zh'?g.z:g.k).forEach(w=>{if(w.length>=2)m.set(w,i)}));
 const ws=[...m.keys()].sort((a,b)=>b.length-a.length).map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
 return{m,re:ws.length?new RegExp(ws.join('|'),'g'):null}};
const RX={ko:build('ko'),zh:build('zh')};
const mark=root=>{
 root.querySelectorAll('.hist span.pr:not([data-gl])').forEach(sp=>{sp.dataset.gl='1';
  const R=RX[sp.getAttribute('lang')==='zh'?'zh':'ko'];if(!R.re)return;
  const w=document.createTreeWalker(sp,NodeFilter.SHOW_TEXT),nodes=[];while(w.nextNode())nodes.push(w.currentNode);
  nodes.forEach(n=>{const s=n.nodeValue;R.re.lastIndex=0;if(!R.re.test(s))return;R.re.lastIndex=0;
   const f=document.createDocumentFragment();let last=0,m;
   while((m=R.re.exec(s))){f.append(s.slice(last,m.index));const e=document.createElement('span');e.className='gl';e.dataset.i=R.m.get(m[0]);e.textContent=m[0];f.append(e);last=m.index+m[0].length}
   f.append(s.slice(last));n.replaceWith(f)})})};
const pop=()=>$('glpop');
const showPop=el=>{const g=GLOSS[el.dataset.i],p=pop();if(!g||!p)return;
 p.innerHTML=`<b>${pr([g.k[0],g.z[0]])}</b><div>${pr(g.d)}</div>`;p.classList.add('on');
 const r=el.getBoundingClientRect(),W=p.offsetWidth,H=p.offsetHeight;
 p.style.left=Math.max(8,Math.min(innerWidth-W-8,r.left))+'px';p.style.top=(r.bottom+H+12>innerHeight?Math.max(8,r.top-H-8):r.bottom+6)+'px'};
/* ── 수첩 ── */
const stat=(s,k)=>s.v[k];
const note=()=>{const s=typeof S!=='undefined'?S:null;
 if(!s||!s.D)return '<p>'+pr(['게임을 시작하면 열 수 있어요.','开始游戏后即可查看。'])+'</p>';
 const sc=s.D.scenes[Math.max(0,s.i)],y=sc?sc.y:'',cp=curP(s);let sus=0;try{susSync(s);sus=s.susT||0}catch(e){}
 const head=`<div class="nbh"><b>${pr(s.D.title)}</b><span>${esc2(y)}${s.loc?' · 📍 '+pr(s.loc):''}</span></div>`;
 const st=`<div class="nbs">${s.D.stats.map(([k,ko,zh])=>`<span>${pr([ko,zh])} <b>${stat(s,k)}</b></span>`).join('')}</div>`;
 const flags=[cp?['연인 있음','有恋人']:['연인 없음','暂无恋人'],['의심 '+sus+'/10','怀疑 '+sus+'/10']];
 if(s.cheat>0)flags.push(['바람 '+s.cheat+'회','出轨 '+s.cheat+'次']);
 if(s.jeal>=2)flags.push(['질투·냉기류','醋意·冷淡']);
 const sum=`<div class="nbf">${flags.map(f=>`<em>${pr(f)}</em>`).join('')}</div>`;
 const rows=s.D.people.filter(p=>s.rel[p.id]&&(s.rel[p.id].met||s.rel[p.id].gone)).map(p=>{
  const R=s.rel[p.id],n=NM(s,p.id),tg=[];
  if(cp===p.id){tg.push(['연인','恋人']);if(R.v<=0||s.jeal>=2)tg.push(['냉전','冷战'])}
  if(s.cheatWith===p.id&&s.cheat>0)tg.push(['바람 상대','出轨对象']);
  if(R.gone||(s.ex&&s.ex[p.id]))tg.push(['이별','分手']);
  return `<div class="nbr"><span>${pr(n)}</span><b>${R.v}</b>${tg.map(t=>`<em>${pr(t)}</em>`).join('')}</div>`}).join('');
 const tl=(s.log||[]).slice(-5).reverse().map(l=>`<li>${esc2(l.y)} · ${pr(l.t)}</li>`).join('');
 return head+st+sum+`<h4>${pr(['관계','关系'])}</h4>${rows||'—'}<h4>${pr(['최근 연표','近期年表'])}</h4><ol class="nbt">${tl||'<li>—</li>'}</ol>`};
const openNote=()=>{$('nb_body').innerHTML=note();$('nbmask').classList.add('on')};
const closeNote=()=>$('nbmask').classList.remove('on');
const bind=()=>{
 const a=$('app');if(a){new MutationObserver(()=>{if(on())mark(a)}).observe(a,{childList:true,subtree:true});if(on())mark(a)}
 document.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('.gl');
  if(g&&on()){showPop(g);e.stopPropagation();return}if(pop())pop().classList.remove('on')},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(pop())pop().classList.remove('on');closeNote()}});
 if($('nbbtn')){$('nbbtn').onclick=openNote;$('nb_close').onclick=closeNote;$('nbmask').addEventListener('click',e=>{if(e.target.id==='nbmask')closeNote()})}
 document.body.classList.toggle('nogl',!on())};
window.STUDY={GLOSS,bind,openNote,closeNote,refresh:()=>{document.body.classList.toggle('nogl',!on());if(on()&&$('app'))mark($('app'))}};
})();
