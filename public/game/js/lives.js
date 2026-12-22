/* ═══ lives.js · 나의 인생 기록 — 완료한 인생 보관 · 보고서 · 업적 · 온라인 동기화 ═══
 * 새 저장 키 cnlife_lives_v1 · cnlife_auth_v1 · cnlife_lives_del(지운 기록 목록)만 쓴다. 기존 키(cnlife_save_v1 · cnlife_ends · cnlife_seen)는 읽기만 한다.
 * CLOUD(config.js)가 비어 있으면 온라인 기능은 꺼지고 기기 보관만 동작한다. */
const LIVES=(()=>{
const K='cnlife_lives_v1',AK='cnlife_auth_v1';
const read=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const list=()=>{const a=read(K,[]);return Array.isArray(a)?a.filter(r=>r&&r.id&&r.data):[]};
const uuid=()=>crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
/* 지운 인생의 id. 동기화나 결말 화면 새로고침으로 되살아나지 않게 남겨 둔다 */
const DK='cnlife_lives_del';
const deleted=()=>new Set(read(DK,[]));
function remove(ids){
  const gone=new Set(ids),del=deleted();gone.forEach(id=>del.add(id));
  write(DK,[...del]);write(K,list().filter(r=>!gone.has(r.id)));
  return sync();
}
const removeAll=()=>remove(list().map(r=>r.id));
/* 서버 사본 삭제. 삭제 권한(supabase/life_records.sql)이 아직 없으면 실패하고, 이 기기에서만 숨긴 채로 남는다 */
async function purge(s,ids){
  if(!ids.length)return true;
  try{const rows=await req('/rest/v1/life_records?user_id=eq.'+s.uid+'&life_id=in.('+ids.map(encodeURIComponent).join(',')+')',{method:'DELETE',headers:{Prefer:'return=representation'}},s.access);
    return Array.isArray(rows)&&rows.length>=ids.length}catch(e){console.warn(e);return false}
}
/* 저장은 원문 글자로, 그릴 때 esc */
const raw=s=>String(s??'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&');
const pair=p=>{p=val(p,S);return p?[raw(tp(p[0],'ko')),raw(tp(p[1],'zh'))]:['','']};
const person=id=>S.D.people.find(p=>p.id===id);
const nameOf=id=>{const p=person(id);return p?pair(p.n):[id,id]};

function economyRecord(){
  const d=S.g==='modern'&&typeof modernLifeSummary==='function'?modernLifeSummary(S):S.g==='hist'?histEconomySummary(S):null;
  return d?{...d,choices:econChoices(S).map(x=>({y:x.y,c:pair(x.c),n:x.n}))}:null;
}

/* ── 결말 시점 스냅샷 ── ending() 에서만 부른다 */
function snapshot(t,endKind){
  const last=[...S.log].reverse().find(l=>l.y&&!isNaN(+l.y));
  const K0=S.D.kinds||{},kind=endKind||['bad','mid','happy'].find(k=>(K0[k]||[]).includes(t[0]))||null;
  const O=S.D.origins.find(o=>o.id===S.p.o);
  return{v:1,id:S.lifeId||(S.lifeId=uuid()),t:Date.now(),data:{
    era:S.g,part2:!!S.part2,gameVersion:GAME_VERSION,
    name:[raw(S.nm[0]),raw(S.nm[1])],gender:S.p.g,origin:O?pair(O.n):null,
    year:last?+last.y:null,age:last?ageOf(last.y):null,
    stats:S.D.stats.map(([k,ko,zh])=>({k,ko,zh,v:S.v[k]})),
    ending:{id:(S.D.key||'x')+':'+t[0],title:pair(t.show||t),kind},
    part1Ending:S.p1end?pair(S.p1end[0]):null,
    partner:curP(S)?{id:curP(S),name:nameOf(curP(S))}:null,
    relations:S.D.people.filter((p,i,a)=>a.findIndex(q=>q.id===p.id)===i&&S.rel[p.id]&&S.rel[p.id].met).map(p=>{const r=S.rel[p.id],l=relLabel(p,r);return{id:p.id,name:pair(p.n),v:r.v,label:[l[2],l[1]],gone:!!r.gone,ex:!!(S.ex&&S.ex[p.id])}}),
    log:S.log.map(l=>({y:l.y,t:pair(l.t),c:pair(l.c),k:l.k||'',loc:l.loc?pair(l.loc):null,
      rc:(l.rc||[]).map(([id,a,b])=>({name:nameOf(id),from:a,to:b})),
      pc:l.pc!==undefined?{name:l.pc?nameOf(l.pc):null}:null})),
    fired:[...S.fired],flags:[...S.f],
    economy:economyRecord()
  }};
}
function record(t,endKind){
  const r=snapshot(t,endKind),a=list();
  if(deleted().has(r.id))return null;
  if(a.some(x=>x.id===r.id))return r.id;
  const s=session();if(s)r.by=s.uid; /* 로그인 중에 끝낸 인생은 그 계정에만 올린다 */
  a.push(r);
  if(!write(K,a)){console.warn('인생 기록 저장 실패(저장 공간)');return null}
  sync();
  return r.id;
}

/* ── 업적·영구 해금: 기기 저장에 누적, 새 인생을 시작해도 유지 ── */
const ACH_UNLOCK_KEY='cnlife_achievement_unlocks_v1';
const SPECIAL_REWARDS={
  linxiaoyu:{kind:'person',name:'린샤오위',zh:'林晓雨',desc:'상하이 독립서점 운영자 · 문학적이고 차분하며, 부드럽지만 자기 주관이 뚜렷해요',era:'modern',img:'hid_linxiaoyu'},
  guteacher:{kind:'person',name:'구 선생',zh:'顾老师',desc:'은퇴한 대학 교수 · 인생 경험이 풍부하고 온화해 믿음이 가는 어른',era:'modern',img:'hid_guteacher'},
  yunharin:{kind:'person',name:'윤하린',zh:'尹夏凛',desc:'한국 출신 문화 콘텐츠 기획자 · 활발하고 독립적이지만 타국 생활의 외로움도 있어요',era:'modern',img:'hid_yunharin'},
  murongqing:{kind:'person',name:'모용청',zh:'慕容清',desc:'북위 귀족 가문의 여성 · 우아하고 냉정해 보이지만 속에는 복잡한 감정이 있어요',era:'hist',img:'hid_murongqing'},
  tuobawen:{kind:'person',name:'탁발문',zh:'拓跋文',desc:'북위의 젊은 문관 · 차분하고 신중하며 학문과 원칙을 중시해요',era:'hist',img:'hid_tuobawen'},
  kimmunjeong:{kind:'person',name:'김문정',zh:'金文正',desc:'당나라에 온 신라 유학생 · 학구열이 강하고 고향을 그리워해요',era:'hist',img:'hid_kimmunjeong'},
  xiaolan:{kind:'person',name:'샤오란',zh:'小岚',desc:'여러 사람의 사연을 모아 글로 쓰는 작가 · 잘 들어 주고 호기심이 많아요',era:'common',img:'hid_xiaolan',
    looks:[['현대','샤오란','小岚','hid_xiaolan'],['시대','샤오웨','萧岳','hid_xiaolan_hist']]},
  shikumen:{kind:'background',bg:'hidden_shanghai_alley',name:'상하이 석고문 골목',zh:'上海石库门弄堂',desc:'돌문과 붉은 벽돌집이 이어지는 상하이의 옛 골목',era:'modern'},
  teahouse:{kind:'background',bg:'hidden_chengdu_teahouse',name:'청두 전통 찻집',zh:'成都传统茶馆',desc:'대나무 의자에 앉아 차를 마시는 청두의 찻집',era:'modern'},
  xihu:{kind:'background',bg:'hidden_hangzhou_west_lake',name:'항저우 서호',zh:'杭州西湖',desc:'버드나무와 물빛이 어우러진 호숫가',era:'modern'},
  pinggarden:{kind:'background',bg:'hidden_wei_palace_garden',name:'평성 궁성의 정원',zh:'平城宫苑',desc:'북위 도읍 평성의 궁 안 정원',era:'hist'},
  xishi:{kind:'background',bg:'hidden_changan_west_market',name:'장안 서시',zh:'长安西市',desc:'서역 상인이 모이던 장안의 시장',era:'hist'},
  qujiang:{kind:'background',bg:'hidden_tang_qujiang',name:'곡강지',zh:'曲江池',desc:'과거 급제자들이 잔치를 열던 장안의 연못',era:'hist'}
};
const achievementUnlocks=()=>read(ACH_UNLOCK_KEY,{achievements:{},rewards:{}});
/* 업적·분류 아이콘. 그림으로 바꿀 때는 여기만 고친다 */
const ACHV_ICON={hist_happy:'🌸',hist_wit:'🖌️',hist_changan:'🐫',first_end:'🏮',happy:'🌸',three_kinds:'🎭',ends10:'📚',ends_all:'👑',choices100:'🧭',romance_100:'💞',rake_both:'🎭',rake_tri:'⚔️',
  life_paths:'🛤️',lives5:'📔',lives10:'🗂️',modern_life:'🏙️',hist_life:'🏯',long_life:'🐢',first_love:'💌',many_partners:'💐',
  social_butterfly:'🦋',close_circle:'🫂',reunion:'🔁',jealousy:'🌶️',first_job:'👔',career_change:'🚪',promotion:'🪜',
  skill_master:'🥋',first_salary:'🧧',first_business:'🏪',home_owner:'🏡',savings_10k:'🐷',savings_100k:'💎',debt_recovery:'🌅',
  family_events:'🥟',parent_care:'🫖',parenthood:'🍼',varied_choices:'🎲',survivor:'⛰️',balanced_life:'⚖️',
  old_friend:'🪁',comeback:'🚀',many_loves:'🎐',perfect_life:'🌈',unexpected_encounter:'🗝️',kenlao:'🪹',lr_good:'🧩',lr_perf:'🙇'};
const ACHV_CONDITION={
  kenlao:'부모님께 두 번 이상 돈을 빌려 啃老族(캥거루족·부모 등골 빼먹는 청년)이 되세요. 중국에서는 성인이 되어서도 부모의 돈에 기대는 사람을 \'啃老族(컨라오주)\', 부모 마음을 아프게 하는 자식을 \'不孝子(불효자)\'라고 부릅니다.',
  lr_good:'연인의 \'뭐가 잘못인지 말해 봐\' 추가 문제에서 구체적으로 감정을 짚어 정답을 말하세요. 중국 연애 밈 \'送命题(쑹밍티)\'를 무사히 통과한 사람입니다.',
  lr_perf:'추가 문제에서 \'다 내 잘못\'이라고만 말해 보세요. 중국어로 구체적 이유 없는 사과를 \'万能认错(만능 사과)\'라고 부릅니다.',
  first_end:'인생을 한 번 끝내고 결말을 기록하세요.',
  happy:'현대극 또는 시대극에서 해피 엔딩을 달성하세요.',
  three_kinds:'배드·중도·해피 엔딩을 각각 한 번 이상 경험하세요.',
  ends10:'서로 다른 결말을 10종 수집하세요.',
  ends_all:'게임에 있는 모든 결말을 수집하세요.',
  choices100:'선택지를 100개 이상 확인하세요.',
  romance_100:'연애 영역 점수를 100점까지 올리세요.',
  life_paths:'서로 다른 출신으로 인생 기록을 3회 남기세요.',
  lives5:'인생 기록을 5개 남기세요.',
  lives10:'인생 기록을 10개 남기세요.',
  modern_life:'현대극을 결말까지 진행하세요.',
  hist_life:'시대극을 결말까지 진행하세요.',
  long_life:'50세 이상까지 살아 인생을 마무리하세요.',
  first_love:'연인을 만들고 인생 기록을 남기세요.',
  many_partners:'서로 다른 연인 5명을 만나세요.',
  social_butterfly:'서로 다른 인물 10명과 관계를 맺으세요.',
  close_circle:'한 인생에서 관계 수치가 높은 소중한 사람 5명을 만드세요.',
  reunion:'재회 또는 오래된 친구와 다시 만나는 이야기를 경험하세요.',
  jealousy:'질투 관련 이벤트를 3회 경험하세요.',
  rake_both:'쑤만칭과 린메이를 둘 다 끊지 않고 동시에 공략하세요. 달성 직후 두 관계는 파국을 향합니다.',
  rake_tri:'동시 공략이 들통나 쑤만칭과 린메이가 서로의 존재를 확인하고 두 관계가 모두 끝나는 삼자대면을 겪으세요.',
  first_job:'정규직·계약직으로 일하거나 사업을 운영하세요.',
  career_change:'이직 또는 경력 전환을 경험하세요.',
  promotion:'승진 또는 역할 조정을 경험하세요.',
  skill_master:'지혜·꿈·권력 중 한 능력치를 10 이상 달성하세요.',
  first_salary:'월급을 받는 직업을 경험하세요.',
  first_business:'사업을 운영하세요.',
  home_owner:'자가 주택을 마련하거나 보유하세요.',
  savings_10k:'현대극에서 현금 10,000 이상을 보유한 채 인생을 마무리하세요.',
  savings_100k:'현대극에서 현금 100,000 이상을 보유한 채 인생을 마무리하세요.',
  debt_recovery:'재취업·생활 재정비 또는 부채 상환으로 경제적 위기를 극복하세요.',
  family_events:'가족 관련 이벤트를 5회 경험하세요.',
  parent_care:'부모님 또는 가족의 노후·돌봄을 챙기세요.',
  parenthood:'자녀를 맞이하거나 양육·출산을 경험하세요.',
  varied_choices:'선택지를 50개 이상 확인하세요.',
  survivor:'40세 이상까지 살아 인생을 마무리하세요.',
  balanced_life:'능력치 4종 이상을 각각 7 이상으로 만들고 인생을 마무리하세요.',
  old_friend:'어린 시절 친구 또는 오래된 친구 관련 조건을 달성하세요.',
  comeback:'고용 불안·재취업을 겪은 뒤 현금 10,000 이상을 확보하세요.',
  many_loves:'서로 다른 연인 8명을 만나세요.',
  perfect_life:'능력치 4종 이상을 각각 9 이상으로 만들고 인생을 마무리하세요.',
  unexpected_encounter:'비밀·히든 이벤트를 한 번 이상 경험하세요.',
  hist_happy:'시대극에서 해피 엔딩을 달성하세요.',
  hist_wit:'시대극 인생 기록에서 지혜를 10 이상 달성하세요.',
  hist_changan:'시대극 2부인 당나라 장안까지 진출하세요.'
};
const ACHV_CATS=[['전체','🏆'],['인생','🌱'],['도전','🎯'],['연애','💗'],['관계','🤝'],['직업','💼'],['성장','📈'],['경제','💰'],['가족','🏠'],['숨겨진','🔮']];
function achievements(){
  const E=read('cnlife_ends',{}),seen=Object.keys(read('cnlife_seen',{})).length;
  const records=list(),data=records.map(r=>r.data||{});
  /* 다른 기기에서 동기화한 인생의 결말도 센다 */
  const got=new Set([...Object.values(E).flat(),...data.map(d=>String(d.ending?.id||'').replace(/^[^:]*:/,''))]);
  const all=k=>[MODERN,HIST].flatMap(D=>(D.kinds||{})[k]||[]);
  const n=k=>all(k).filter(t=>got.has(t)).length;
  const total=['bad','mid','happy'].reduce((s,k)=>s+all(k).length,0),have=n('bad')+n('mid')+n('happy');
  const stats=d=>d.stats||[],logs=d=>d.log||[],flags=d=>d.flags||[],fired=d=>d.fired||[];
  const tags=d=>(d.economy?.tags||[]).join(' ');
  const notes=d=>(d.economy?.notes||[]).join(' ');
  const relations=d=>d.relations||[];
  const partners=new Set(data.map(d=>d.partner?.id).filter(Boolean));
  const allRelations=new Set(data.flatMap(d=>relations(d).map(p=>p.id)));
  const allLogs=data.flatMap(logs),allFlags=data.flatMap(flags),allFired=data.flatMap(fired);
  const statBest=k=>Math.max(0,...data.flatMap(d=>stats(d).filter(x=>x.k===k).map(x=>+x.v||0)));
  const hasTag=(re)=>data.some(d=>re.test(tags(d)));
  const hasNote=(re)=>data.some(d=>re.test(notes(d)));
  const hasEvent=(re)=>allFired.some(x=>re.test(String(x)))||allLogs.some(x=>re.test(String(x.t?.[0]||'')+' '+String(x.c?.[0]||'')));
  const hasFlag=(re)=>allFlags.some(x=>re.test(String(x)));
  const countEvents=(re)=>allFired.filter(x=>re.test(String(x))).length;
  const modern=data.filter(d=>d.era==='modern'),hist=data.filter(d=>['hist','palace','tang'].includes(d.era));
  const modernTags=modern.map(tags).join(' ');
  const cashValues=modern.flatMap(d=>(d.economy?.rows||[]).filter(x=>/현재 현금/.test(x[0])).map(x=>parseInt(String(x[1]).replace(/[^0-9]/g,''),10)||0));
  const assetRows=modern.flatMap(d=>(d.economy?.rows||[]).filter(x=>/주택|자가/.test(x[0])).map(x=>String(x[1])));
  const maxAge=Math.max(0,...data.map(d=>+d.age||0));
  const A=(id,name,cur,max,category='인생',extra={})=>({id,name,cur:Math.max(0,Math.min(+cur||0,max)),max,done:(+cur||0)>=max,category,...extra});
  const items=[
    A('first_end','첫 번째 결말',have,1,'인생'),
    A('happy','해피 엔딩을 만나다',n('happy'),1,'인생'),
    A('three_kinds','배드·중도·해피 모두 보기',['bad','mid','happy'].filter(k=>n(k)).length,3,'인생'),
    A('ends10','결말 10종 수집',have,10,'인생'),
    A('ends_all','모든 결말 수집',have,total,'인생'),
    A('choices100','선택지 100개 만나 보기',seen,100,'도전'),
    A('romance_100','연애 영역 100점',data.some(d=>flags(d).includes('romance_100'))?1:0,1,'연애'),
    A('life_paths','서로 다른 인생 3회',new Set(data.map(d=>d.era+':'+(d.origin?.[0]||''))).size,3,'인생'),
    A('lives5','인생 기록 5개',records.length,5,'인생'),
    A('lives10','인생 기록 10개',records.length,10,'인생'),
    A('modern_life','현대극 결말 경험',modern.length?1:0,1,'인생'),
    A('hist_life','시대극 결말 경험',hist.length?1:0,1,'인생'),
    A('long_life','긴 인생의 기록',maxAge>=50?1:0,1,'인생'),
    A('first_love','첫 인연',partners.size>0?1:0,1,'연애'),
    A('many_partners','다섯 번의 인연',partners.size,5,'연애'),
    A('social_butterfly','넓은 인맥',allRelations.size,10,'관계'),
    A('close_circle','소중한 사람들',data.some(d=>relations(d).filter(p=>+p.v>=3).length>=5)?1:0,1,'관계'),
    A('reunion','다시 만난 우리',hasEvent(/재회|다시 만난|오래된 친구|reunion/i)?1:0,1,'관계'),
    A('rake_both','두 마리 토끼',data.some(d=>flags(d).includes('ach_rake_both'))?1:0,1,'연애'),
    A('rake_tri','삼자대면: 두 관계의 붕괴',data.some(d=>flags(d).includes('ach_rake_tri'))?1:0,1,'연애'),
    A('jealousy','질투의 소용돌이',countEvents(/jeal|jealous|질투/i),3,'연애'),
    A('first_job','사회 초년생',hasTag(/정규직 재직|계약직 재직|사업 운영/)?1:0,1,'직업'),
    A('career_change','새로운 길',hasNote(/이직|직장을 옮|경력의 방향/)?1:0,1,'직업'),
    A('promotion','한 단계 위로',hasNote(/승진|역할 조정/)?1:0,1,'직업'),
    A('skill_master','능력의 정점',Math.max(statBest('wit'),statBest('dream'),statBest('power')),10,'성장'),
    A('first_salary','첫 월급',modern.some(d=>(d.economy?.rows||[]).some(x=>/월급/.test(x[0])&&(parseInt(String(x[1]).replace(/[^0-9]/g,''),10)||0)>0))?1:0,1,'직업'),
    A('first_business','나만의 사업',hasTag(/사업 운영/)?1:0,1,'경제'),
    A('home_owner','내 집 마련',assetRows.some(x=>/자가|보유|마련/.test(x))||hasNote(/주택 마련에 성공/)?1:0,1,'경제'),
    A('savings_10k','비상자금 마련',cashValues.some(x=>x>=10000)?1:0,1,'경제'),
    A('savings_100k','든든한 자산',cashValues.some(x=>x>=100000)?1:0,1,'경제'),
    A('debt_recovery','다시 일어서다',hasNote(/재취업|생활 재정비|부채.*상환/)?1:0,1,'경제'),
    A('family_events','가족의 시간',countEvents(/family|parent|child|wedding|care|가족|부모|자녀|결혼/i),5,'가족'),
    A('kenlao','啃老族 · 부모 등골 빼먹는 청년',data.some(d=>flags(d).includes('kenlao'))?1:0,1,'가족',{hidden:true}),
    A('lr_good','送命题幸存者 · 송명제 생존자',data.some(d=>flags(d).includes('lr_good'))?1:0,1,'연애',{hidden:true}),
    A('lr_perf','万能认错 · 만능 사과',data.some(d=>flags(d).includes('lr_perf'))?1:0,1,'연애',{hidden:true}),
    A('parent_care','곁을 지키는 마음',hasNote(/부모님|노후|돌봄/)?1:0,1,'가족'),
    A('parenthood','새로운 가족',hasNote(/자녀를 맞이|양육|출산/)?1:0,1,'가족'),
    A('varied_choices','다양한 선택',seen,50,'도전'),
    A('survivor','끝까지 살아남기',maxAge>=40?1:0,1,'도전'),
    A('balanced_life','균형 잡힌 삶',data.some(d=>stats(d).length>=4&&stats(d).filter(x=>+x.v>=7).length>=4)?1:0,1,'도전'),
    A('old_friend','오래된 친구',hasEvent(/childhood|old_friend|소꿉친구|어린 시절 친구/i)?1:0,1,'숨겨진',{special:true,reward:['linxiaoyu','shikumen'],hidden:true}),
    A('comeback','역전의 인생',data.some(d=>/고용 불안|재취업/.test(notes(d))&&(d.economy?.rows||[]).some(x=>/현재 현금/.test(x[0])&&(parseInt(String(x[1]).replace(/[^0-9]/g,''),10)||0)>=10000))?1:0,1,'숨겨진',{special:true,reward:['yunharin','xihu'],hidden:true}),
    A('many_loves','인연의 수집가',partners.size,8,'숨겨진',{special:true,reward:['xiaolan'],hidden:true}),
    A('perfect_life','완벽한 인생?',data.some(d=>stats(d).length>=4&&stats(d).filter(x=>+x.v>=9).length>=4)?1:0,1,'숨겨진',{special:true,reward:['guteacher','teahouse'],hidden:true}),
    A('unexpected_encounter','뜻밖의 인연',hasEvent(/secret|hidden|unexpected|뜻밖|숨겨진|비밀/i)?1:0,1,'숨겨진',{hidden:true}),
    /* 시대극 히든 (해금 조건은 초안) */
    A('hist_happy','궁성에 핀 봄',hist.some(d=>d.ending?.kind==='happy')?1:0,1,'숨겨진',{special:true,reward:['murongqing','pinggarden'],hidden:true}),
    A('hist_wit','붓끝의 지략',hist.some(d=>stats(d).some(x=>x.k==='wit'&&+x.v>=10))?1:0,1,'숨겨진',{special:true,reward:['tuobawen','xishi'],hidden:true}),
    A('hist_changan','장안까지 닿은 길',hist.some(d=>d.part2||d.era==='tang')?1:0,1,'숨겨진',{special:true,reward:['kimmunjeong','qujiang'],hidden:true})
  ];
  const state=achievementUnlocks(),now=Date.now();
  for(const x of items){
    if(x.done&&!state.achievements[x.id])state.achievements[x.id]=now;
    for(const k of x.reward||[])if(state.achievements[x.id]&&!state.rewards[k])state.rewards[k]=now;
  }
  write(ACH_UNLOCK_KEY,state);
  /* 한 번 달성한 업적은 기록을 지워도 남는다(결말 초기화 때만 함께 지운다) */
  return items.map(x=>({...x,done:!!state.achievements[x.id],cur:state.achievements[x.id]?x.max:x.cur,unlocked:!!state.achievements[x.id],rewardData:(x.reward||[]).map(k=>SPECIAL_REWARDS[k])}));
}
function unlockedRewards(){
  const state=achievementUnlocks();
  return Object.entries(state.rewards||{}).filter(([id])=>SPECIAL_REWARDS[id]).map(([id,t])=>({...SPECIAL_REWARDS[id],id,unlockedAt:t}));
}
/* ── 온라인 (Supabase REST · 비밀번호 / 메일 링크 / Google 로그인) ── */
const on=()=>!!(CLOUD.url&&CLOUD.key);
let status='';
const session=()=>read(AK,null);
const req=(path,opt={},token)=>fetch(CLOUD.url+path,{...opt,headers:{apikey:CLOUD.key,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{}),...(opt.headers||{})}}).then(async r=>{const x=await r.text();if(!r.ok)throw Object.assign(new Error(r.status+' '+x.slice(0,200)),{status:r.status});return x?JSON.parse(x):null});
async function keep(j){const u=j.user||await req('/auth/v1/user',{},j.access_token);const s={access:j.access_token,refresh:j.refresh_token,exp:Date.now()+(+j.expires_in||3600)*1000,uid:u.id,email:u.email};write(AK,s);return s}
let refreshing=null; /* 동시에 여러 곳에서 불러도 갱신 요청은 한 번만 */
async function fresh(){const s=session();if(!s)return null;if(s.exp-Date.now()>60000)return s;
  return refreshing||(refreshing=(async()=>{try{
    const j=await req('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:s.refresh})});
    if(session()?.refresh!==s.refresh)return session(); /* 그사이 로그아웃·계정 전환 */
    return await keep(j);
  }catch(e){
    if(![400,401,403].includes(e.status))throw e; /* 연결 문제는 세션을 지우지 않는다 */
    if(session()?.refresh!==s.refresh)return session(); /* 다른 탭에서 이미 갱신 */
    drop();status='로그인이 만료됐어요. 다시 로그인해 주세요.';return null;
  }finally{refreshing=null}})())}
const back=()=>'redirect_to='+encodeURIComponent(location.origin+location.pathname);
const signup=(email,password)=>req('/auth/v1/signup?'+back(),{method:'POST',body:JSON.stringify({email,password})});
const signin=(email,password)=>req('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email,password})});
/* Supabase Email Provider 활성화 및 인증 URL 설정 완료 */
const EMAIL_LOGIN=false;
/* Google 은 Supabase 에서 Provider 를 켠 경우에만 보인다 */
let google=null; /* null: 확인 중 */
const googleMsg=()=>google===null?'로그인 방법을 확인하는 중…':google?'Google 계정으로 로그인하면 완료한 인생이 서버에도 보관됩니다.':'지금은 로그인할 수 없어요. 기록은 이 기기에 보관됩니다.';
const checkProviders=()=>req('/auth/v1/settings').then(j=>{google=!!j?.external?.google},()=>{google=false}).then(()=>{
  const b=$('lv_google'),m=$('lv_gmsg');if(b)b.hidden=!google;if(m)m.textContent=status||googleMsg()});
const login=email=>req('/auth/v1/otp?'+back(),{method:'POST',body:JSON.stringify({email,create_user:true})});
/* 메일 속 6자리 코드로 로그인(메일 보안 검사가 링크를 먼저 열어 만료시키는 경우의 대안) */
let pendingEmail='',authMode='in'; /* in: 로그인 · up: 회원가입 · link: 메일 링크 */
const verify=(email,token)=>req('/auth/v1/verify',{method:'POST',body:JSON.stringify({type:'email',email,token})});
const drop=()=>{try{localStorage.removeItem(AK)}catch(e){}};
async function logout(){await endVisit();consent={uid:null,on:false,ready:false};const s=session();
  if(s)await req('/auth/v1/logout?scope=local',{method:'POST',signal:AbortSignal.timeout(4000)},s.access).catch(()=>{});
  drop();status=''}
const toRow=(r,uid)=>{const d=r.data;return{user_id:uid,life_id:r.id,era:d.era,game_version:d.gameVersion,final_age:d.age,
  final_stats:d.stats,job:null,ending_id:d.ending.id,relations:{partner:d.partner,list:d.relations},events:{log:d.log,fired:d.fired,flags:d.flags},
  snapshot:d,completed_at:new Date(r.t).toISOString()}};
let busy=null;
function sync(){
  if(!on()||!session())return Promise.resolve();
  return busy||(busy=(async()=>{try{
    const s=await fresh();if(!s)return;
    /* 다른 계정에 이미 올라간 기록은 올리지 않는다. 같은 (user_id, life_id) 는 서버가 무시한다 */
    const mine=list().filter(r=>(!r.owner||r.owner===s.uid)&&(!r.by||r.by===s.uid)),up=mine.filter(r=>!r.owner);
    if(up.length)await req('/rest/v1/life_records?on_conflict=user_id,life_id',{method:'POST',headers:{Prefer:'resolution=ignore-duplicates,return=minimal'},body:JSON.stringify(up.map(r=>toRow(r,s.uid)))},s.access);
    const rows=await req('/rest/v1/life_records?select=life_id,snapshot,completed_at,is_public&user_id=eq.'+s.uid+'&order=completed_at',{},s.access);
    const a=list(),by=new Map(a.map(r=>[r.id,r])),del=deleted();
    const stale=rows.filter(row=>del.has(row.life_id)).map(row=>row.life_id),purged=await purge(s,stale);
    for(const row of rows){if(del.has(row.life_id))continue;const r=by.get(row.life_id);
      if(r){if(!r.owner||r.owner===s.uid){r.owner=s.uid;r.pub=row.is_public}}
      else a.push({v:1,id:row.life_id,t:Date.parse(row.completed_at),owner:s.uid,pub:row.is_public,data:row.snapshot})}
    write(K,a);status=purged?'동기화됨':'동기화됨 · 지운 기록이 서버에는 아직 남아 있어요';
  }catch(e){console.warn(e);status='동기화 실패 · 기록은 이 기기에 남아 있어요'}finally{busy=null}})());
}
async function setPublic(id,pub){const s=await fresh();
  await req('/rest/v1/life_records?user_id=eq.'+s.uid+'&life_id=eq.'+encodeURIComponent(id),{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({is_public:pub})},s.access);
  const a=list();a.forEach(r=>{if(r.id===id)r.pub=pub});write(K,a)}

/* ── 이용 분석 (선택 동의 · 로그인 계정에 연결) ── 선택·엔딩·이용 시간만 보낸다. 익명 game_analytics 는 engine.js 에서 따로 보낸다 */
let consent={uid:null,on:false,ready:false},loading=null,visit=null,queue=Promise.resolve();
const BEAT=30000;
function loadConsent(){
  const uid=session()?.uid;if(!on()||!uid)return Promise.resolve();
  if(consent.uid===uid&&consent.ready)return Promise.resolve();
  return loading||(loading=(async()=>{try{
    const s=await fresh();if(!s)return;
    const rows=await req('/rest/v1/player_profiles?select=analytics_consent&user_id=eq.'+s.uid,{},s.access);
    if(session()?.uid!==s.uid)return;
    consent={uid:s.uid,on:rows[0]?.analytics_consent===true,ready:true};
    startVisit();
  }catch(e){console.warn(e)}finally{loading=null}})());
}
const allowed=()=>{const s=session();return !!(s&&consent.ready&&consent.on&&consent.uid===s.uid)};
/* 순서 보장: 세션 insert 가 끝난 뒤에 이벤트를 보낸다 */
const enqueue=job=>queue=queue.then(job).catch(e=>console.warn(e));
function startVisit(){
  if(!allowed()||visit?.uid===consent.uid)return;
  const v=visit={id:uuid(),uid:consent.uid,ms:0,at:Date.now(),seen:!document.hidden,saved:false};
  enqueue(()=>insertVisit(v));
}
async function insertVisit(v){
  if(v.saved||!allowed())return;
  const s=await fresh();if(!s||s.uid!==v.uid)return;
  await req('/rest/v1/player_sessions',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({session_id:v.id,user_id:v.uid})},s.access);
  v.saved=true;
}
/* 화면이 보이는 시간만 누적. 절전 등으로 간격이 벌어지면 한 번 분량까지만 센다 */
function tick(){if(!visit)return;const now=Date.now();if(visit.seen)visit.ms+=Math.min(now-visit.at,BEAT*1.5);visit.at=now;visit.seen=!document.hidden}
const patchVisit=(v,token,end)=>{const now=new Date().toISOString();
  return req('/rest/v1/player_sessions?session_id=eq.'+v.id,{method:'PATCH',keepalive:true,headers:{Prefer:'return=minimal'},body:JSON.stringify({last_seen_at:now,duration_seconds:Math.round(v.ms/1000),...(end?{ended_at:now}:{})})},token)};
function beat(){tick();const v=visit;if(!v||!allowed())return;
  enqueue(async()=>{await insertVisit(v);const s=await fresh();if(v.saved&&s&&s.uid===v.uid&&allowed())await patchVisit(v,s.access)})}
/* 닫히는 중에는 갱신을 기다릴 수 없어 저장된 토큰으로 바로 보낸다. 실패해도 마지막 heartbeat 값이 남는다 */
function endVisit(){tick();const v=visit;visit=null;
  return v&&v.saved&&allowed()?patchVisit(v,session().access,true).catch(()=>{}):Promise.resolve()}
function trackAnalytics(type,era,targetId,choiceIdx){
  if(!on()||!session())return;
  loadConsent().then(()=>{
    if(!allowed())return;startVisit();const v=visit;
    enqueue(async()=>{await insertVisit(v);const s=await fresh();if(!v.saved||!s||s.uid!==v.uid||!allowed())return;
      await req('/rest/v1/player_events',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({session_id:v.id,user_id:v.uid,era:String(era),event_type:type,target_id:String(targetId),choice_index:choiceIdx})},s.access)});
  });
}
async function setConsent(agree){
  const uid=session()?.uid;
  if(!agree){visit=null;consent.on=false} /* 철회는 저장 성공을 기다리지 않고 바로 중단 */
  const s=await fresh();if(!s||s.uid!==uid)throw new Error('no session');
  const now=new Date().toISOString();
  await req('/rest/v1/player_profiles?on_conflict=user_id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({user_id:s.uid,analytics_consent:agree,consent_updated_at:now,updated_at:now})},s.access);
  consent={uid:s.uid,on:agree,ready:true};startVisit();
}
function consentHTML(){
  const s=session(),ready=consent.ready&&consent.uid===s.uid;
  return `<label class="lvr"><input type="checkbox" data-consent ${ready&&consent.on?'checked':''} ${ready?'':'disabled'}> (선택) 이용 분석에 동의해요</label>
   <p class="lvm">${ready?'동의하면 고른 선택지, 도달한 결말, 이용 시간이 내 계정에 연결돼 기록됩니다. 끄면 이후 기록이 중단되며, 이미 쌓인 기록은 자동으로 삭제되지 않아요. 익명 통계는 이 설정과 별개입니다.':'분석 설정을 불러오지 못했거나 아직 준비 중이에요.'}</p>`;
}
const redraw=()=>{const m=$('lvmask');if(m?.classList.contains('on')&&$('lv_body').querySelector('.lvtabs'))home_()};

/* ── 화면 ── */
const ERA={modern:'현대극',hist:'시대극',palace:'평성궁',tang:'장안',campus:'현대극(구 교정)'};
const KIND={bad:'배드 엔딩',mid:'중도 엔딩',happy:'해피 엔딩'};
const $=id=>document.getElementById(id);
const T=p=>p?`${esc(p[1])} <small>${esc(p[0])}</small>`:'';
const day=t=>new Date(t).toLocaleDateString('ko-KR');
const show_=html=>{$('lv_body').innerHTML=html;$('lvbox').scrollTop=0;$('lvmask').classList.add('on')};
function cloudHTML(){
  if(!on())return '<p class="lvm">온라인 저장은 아직 연결되지 않았어요. 기록은 이 기기에 보관됩니다.</p>';
  const s=session();
  return s?`<p class="lvm">${esc(s.email)} · ${esc(status||'로그인됨')}</p><div class="lvr"><button type="button" data-a="sync">지금 동기화</button><button type="button" data-a="logout">로그아웃</button></div>${consentHTML()}`
    :pendingEmail?`<form class="lvr" id="lv_code"><input inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,10}" maxlength="10" required placeholder="메일의 인증 코드" aria-label="인증 코드"><button type="submit">코드로 로그인</button></form><p class="lvm" id="lv_msg">${esc(pendingEmail)}로 보냈어요. 메일에 코드가 있으면 입력하고, 링크를 열어도 됩니다.</p><div class="lvr"><button type="button" data-a="again">다른 이메일로</button></div>`
    :authHTML();
}
function authHTML(){
  const gbtn=`<button type="button" id="lv_google" data-a="google" ${google?'':'hidden'}>Google로 계속하기</button>`;
  if(google===null)checkProviders(); /* 창을 연 채 세션이 만료된 경우에도 버튼이 나오게 */
  if(!EMAIL_LOGIN)return `<p class="lvm" id="lv_gmsg" role="status">${esc(status||googleMsg())}</p><div class="lvr">${gbtn}</div>`;
  const email='<input type="email" name="email" autocomplete="email" required placeholder="이메일" aria-label="이메일">';
  const msg=`<p class="lvm" id="lv_msg" role="status">${esc(status||'로그인하면 완료한 인생이 서버에도 보관됩니다.')}</p>`;
  const to=(m,label)=>`<button type="button" data-a="mode" data-m="${m}">${label}</button>`;
  if(authMode==='link')return `<form class="lvr" id="lv_login">${email}<button type="submit">로그인 링크 받기</button></form>${msg}<div class="lvr">${to('in','비밀번호로 로그인')}</div>`;
  const up=authMode==='up';
  return `<form class="lvr" id="lv_pw">${email}<input type="password" name="password" required ${up?'minlength="8" autocomplete="new-password" placeholder="비밀번호 (8자 이상)"':'autocomplete="current-password" placeholder="비밀번호"'} aria-label="비밀번호"><button type="submit">${up?'회원가입':'로그인'}</button></form>${msg}
   <div class="lvr">${up?to('in','이미 계정이 있어요'):to('up','회원가입')}${to('link','비밀번호를 잊었어요 · 메일로 로그인')}${gbtn}</div>`;
}
function submitPassword(form){
  const msg=$('lv_msg'),btn=form.querySelector('button'),email=form.elements.email.value.trim(),pw=form.elements.password.value,up=authMode==='up';
  btn.disabled=true;msg.textContent='확인 중…';
  (up?signup:signin)(email,pw).then(async j=>{
    if(!j?.access_token){authMode='in';status='인증 메일을 확인한 뒤 로그인해 주세요. 이미 가입한 이메일이면 메일이 오지 않을 수 있어요.';return home_()}
    await keep(j);status='';await Promise.all([sync(),loadConsent()]);home_();
  }).catch(e=>{btn.disabled=false;
    msg.textContent=e.status===429?'요청이 많아요. 잠시 뒤 다시 해 주세요.':up?'가입하지 못했어요. 입력을 확인하거나 로그인해 보세요.':'로그인하지 못했어요. 이메일과 비밀번호, 메일 인증 여부를 확인해 주세요.'});
}
function boardHTML(){
  const a=achievements();
  return`<h4>업적 <small>${a.filter(x=>x.done).length}/${a.length} 달성</small></h4><ul class="lva">${a.map(x=>`<li class="${x.done?'ok':''}"><i aria-hidden="true">${ACHV_ICON[x.id]||'⭐'}</i><b>${x.name}</b><span class="lvbar"><span style="width:${Math.round(x.cur/x.max*100)}%"></span></span><small>${x.done?'✓ 달성':`${x.cur}/${x.max}`}</small></li>`).join('')}</ul>`;
}
let tab='lives',cat='전체';
function boardHTML(items){
  const shown=items.filter(x=>cat==='전체'||x.category===cat);
  const chips=ACHV_CATS.map(([name,icon])=>{const g=items.filter(x=>name==='전체'||x.category===name);
    return`<button type="button" data-a="cat" data-c="${name}" class="${cat===name?'on':''}" aria-pressed="${cat===name}">${icon} ${name} <small>${g.filter(x=>x.done).length}/${g.length}</small></button>`}).join('');
  return`<div class="lvtabs lvcats">${chips}</div><ul class="lva">${shown.map(x=>{const secret=x.hidden&&!x.done,condition=secret?'숨겨진 업적이에요. 달성하기 전에는 조건이 공개되지 않아요. 여러 인생을 살며 찾아보세요.':(ACHV_CONDITION[x.id]||x.name);
    return`<li class="${x.done?'ok':''}" tabindex="0" aria-label="${esc((secret?'숨겨진 업적':x.name)+' · '+(x.done?'달성 조건: ':'획득 조건: ')+condition)}"><i aria-hidden="true">${secret?'❓':ACHV_ICON[x.id]||'⭐'}</i><b>${secret?'???':esc(x.name)}</b><span class="lvbar"><span style="width:${secret?0:Math.round(x.cur/x.max*100)}%"></span></span><small>${x.done?'✓ 달성':secret?'숨겨진 업적':x.cur+'/'+x.max}</small>${x.done&&x.rewardData.length?`<em>🎁 ${esc(x.rewardData.map(r=>r.name).join(' · '))}</em>`:''}<span class="lvtip" role="tooltip"><b>${secret?'???':esc(x.name)}</b>${esc(condition)}</span></li>`}).join('')}</ul>`;
}
function home_(){
  const a=list().sort((x,y)=>y.t-x.t),items=achievements(),rewards=unlockedRewards();
  const tabs=[['lives','📜','보관한 인생',a.length],['achv','🏆','업적',`${items.filter(x=>x.done).length}/${items.length}`],['reward','🎁','해금',rewards.length]];
  const body={
    lives:()=>`${cloudHTML()}${a.length?a.map(r=>{const d=r.data;return `<button type="button" class="lvi" data-id="${esc(r.id)}"><b>${esc(d.name[1])} · ${T(d.ending.title)}</b><span>${ERA[d.era]||esc(d.era)} · ${d.age??'?'}세 · ${day(r.t)}</span></button>`}).join(''):'<p class="lvm">아직 완료한 인생이 없어요. 결말까지 가면 여기에 쌓입니다.</p>'}
   ${a.length?'<div class="lvr"><button type="button" class="danger" data-a="delall">보관한 인생 모두 삭제</button></div>':''}`,
    achv:()=>boardHTML(items),
    reward:()=>rewards.length?rewards.map(x=>`<div class="lvi">${x.looks?`<div class="lvlooks">${x.looks.map(([era,n,z,im])=>`<figure>${imgOk(im)?`<img class="lvface" src="${IMGDIR}/${im}.jpg" alt="${esc(n)}">`:''}<figcaption>${era} · ${esc(n)} ${esc(z)}</figcaption></figure>`).join('')}</div>`:x.img&&imgOk(x.img)?`<img class="lvface" src="${IMGDIR}/${x.img}.jpg" alt="${esc(x.name)}">`:x.bg?`<img class="lvplace" src="img/scene/${x.bg}.jpg" alt="${esc(x.name)}">`:''}<b>${x.kind==='person'?'🧑':'🖼️'} ${esc(x.name)} <small>${esc(x.zh)}</small></b><span>${x.kind==='person'?'특수 인물 카드':'특별 지역 배경'} · ${esc(x.desc)}</span></div>`).join(''):'<p class="lvm">특수 업적을 달성하면 새로운 인물 또는 지역 배경이 이곳에 추가됩니다.</p>'
  };
  show_(`<div class="lvtabs">${tabs.map(([k,icon,name,n])=>`<button type="button" data-a="tab" data-t="${k}" class="${tab===k?'on':''}" aria-pressed="${tab===k}">${icon} ${name} <small>${n}</small></button>`).join('')}</div>${body[tab]()}`);
}
function detail(id){
  const r=list().find(x=>x.id===id);if(!r)return home_();
  const d=r.data,s=session();
  show_(`<div class="lvr"><button type="button" data-a="back">← 목록</button><button type="button" class="danger" data-a="del" data-life="${esc(r.id)}">이 기록 삭제</button></div>
   <h4>${esc(d.name[1])} <small>${esc(d.name[0])}</small></h4>
   <p><b>${T(d.ending.title)}</b> ${KIND[d.ending.kind]||''}${d.part1Ending?`<br>1부 결말: ${T(d.part1Ending)}`:''}</p>
   <p class="lvm">${ERA[d.era]||esc(d.era)}${d.origin?' · '+esc(d.origin[0]):''} · ${d.year??'?'}년 · ${d.age??'?'}세 · ${day(r.t)} 완료</p>
   <div class="lvs">${d.stats.map(x=>`<span>${esc(x.ko)} <b>${+x.v}</b></span>`).join('')}</div>
   <h4>인물 관계</h4><p class="lvm">${d.partner?'결말 때 연인: '+esc(d.partner.name[0]):'결말 때 연인 없음'}</p>
   <ul>${d.relations.map(p=>`<li>${T(p.name)} — ${esc(p.label[0])}${p.ex?' (전 연인)':''}${p.gone?' (사망)':''}</li>`).join('')}</ul>
   ${d.economy?`<h4>경제와 생활</h4><p class="lvm">${d.economy.tags.map(esc).join(' · ')}</p><ul>${d.economy.rows.map(([k,v])=>`<li>${esc(k)} <b>${esc(v)}</b></li>`).join('')}${d.economy.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>${d.economy.choices.length?`<p class="lvm">주요 경제 선택</p><ul>${d.economy.choices.map(x=>`<li><b>${esc(x.y)}</b> ${esc(x.c[0])}${x.n>1?` ×${+x.n}`:''}</li>`).join('')}</ul>`:''}`:''}
   <h4>인생 연대기</h4><ol class="lvt">${d.log.map(l=>`<li><b>${esc(l.y)}</b> ${T(l.t)}<div>선택: ${esc(l.c[0])}</div>${l.pc?`<div class="lvc">♥ ${l.pc.name?esc(l.pc.name[0])+'와(과) 연인이 됨':'연인 관계가 끝남'}</div>`:''}${(l.rc||[]).map(c=>`<div class="lvc">${esc(c.name[0])}: ${esc(c.from[2])} → ${esc(c.to[2])}</div>`).join('')}</li>`).join('')}</ol>
   ${on()&&s&&r.owner===s.uid?`<label class="lvr"><input type="checkbox" data-pub="${esc(r.id)}" ${r.pub?'checked':''}> 이 인생 기록 공개하기</label>`:''}`);
}
function bind(){
  const m=$('lvmask'),b=$('lvbtn');if(!m||!b)return;
  b.onclick=()=>{home_();if(on()&&!session())checkProviders();Promise.all([sync(),loadConsent()]).then(redraw)};
  $('lv_close').onclick=()=>m.classList.remove('on');
  m.addEventListener('click',e=>{if(e.target===m)return m.classList.remove('on');
    const x=e.target.closest('[data-id],[data-a]');if(!x)return;
    if(x.dataset.id)detail(x.dataset.id);else if(x.dataset.a==='back')home_();else if(x.dataset.a==='tab'){tab=x.dataset.t;home_()}else if(x.dataset.a==='cat'){cat=x.dataset.c;home_()}else if(x.dataset.a==='del'){if(confirm('이 인생 기록을 삭제할까요? 되돌릴 수 없어요.')){remove([x.dataset.life]).then(redraw);home_()}}else if(x.dataset.a==='delall'){if(confirm(`보관한 인생 ${list().length}개를 모두 삭제할까요? 되돌릴 수 없어요.`)){removeAll().then(redraw);home_()}}else if(x.dataset.a==='logout'){x.disabled=true;logout().then(()=>{authMode='in';home_();checkProviders()})}else if(x.dataset.a==='mode'){authMode=x.dataset.m;status='';home_()}else if(x.dataset.a==='google')location.href=CLOUD.url+'/auth/v1/authorize?provider=google&'+back();else if(x.dataset.a==='again'){pendingEmail='';home_()}else if(x.dataset.a==='sync')sync().then(home_)});
  m.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='lv_pw')return submitPassword(e.target);const msg=$('lv_msg'),v=e.target.querySelector('input').value.trim();
    if(e.target.id==='lv_code'){msg.textContent='확인 중…';
      return verify(pendingEmail,v).then(j=>keep(j)).then(()=>{pendingEmail='';return Promise.all([sync(),loadConsent()])}).then(home_,()=>msg.textContent='코드가 맞지 않거나 만료됐어요. 새 코드를 받아 다시 해 주세요.')}
    msg.textContent='보내는 중…';
    login(v).then(()=>{pendingEmail=v;home_()},()=>msg.textContent='메일을 보내지 못했어요. 잠시 뒤 다시 해 주세요.')});
  m.addEventListener('change',e=>{const c=e.target,id=c.dataset.pub;
    if(c.hasAttribute('data-consent')){const agree=c.checked;c.disabled=true;
      return setConsent(agree).then(redraw,()=>{c.disabled=false;c.checked=false;alert(agree?'동의를 저장하지 못했어요.':'이 화면의 기록은 중단했지만 서버에 저장하지 못했어요. 잠시 뒤 다시 동의했다가 해제해 주세요.')})}
    if(id)setPublic(id,c.checked).catch(()=>{c.checked=!c.checked;alert('공개 설정을 바꾸지 못했어요.')})});
  /* 메일 링크로 돌아온 경우 */
  if(on()&&/access_token=/.test(location.hash)){const p=new URLSearchParams(location.hash.slice(1));history.replaceState(null,'',location.pathname+location.search);
    keep(Object.fromEntries(p)).then(()=>Promise.all([sync(),loadConsent()])).catch(()=>{status='로그인에 실패했어요'})}
  else if(on()&&/error_code=/.test(location.hash)){const p=new URLSearchParams(location.hash.slice(1));history.replaceState(null,'',location.pathname+location.search);
    status=EMAIL_LOGIN&&p.get('error_code')==='otp_expired'?'메일 링크가 만료됐거나 이미 열렸어요(메일 보안 검사가 먼저 열었을 수 있어요). 이메일을 다시 넣고, 메일의 코드로 로그인해 보세요.':'로그인에 실패했어요. 다시 시도해 주세요.';
    $('lvmask')&&home_()}
  else{sync();loadConsent()}
  setInterval(beat,BEAT);
  document.addEventListener('visibilitychange',beat);
  addEventListener('pagehide',()=>endVisit());
  addEventListener('pageshow',e=>{if(e.persisted)startVisit()});
}
return{record,list,remove,removeAll,achievements,sync,bind,trackAnalytics,open:detail,email:()=>{const s=session();return s&&s.email||null}};
})();

/* 업적 카드: 마우스를 올리거나 누르면(포커스) 달성 조건 설명이 나타난다. 화면 밖으로 나가면 안쪽으로 밀어 넣는다. */
(()=>{
  const fit=e=>{const li=e.target.closest&&e.target.closest('.lva li');if(!li)return;const tip=li.querySelector('.lvtip');if(!tip)return;
    tip.style.marginLeft='0';const box=li.closest('#lvbox')||document.body,bw=box.getBoundingClientRect(),r=tip.getBoundingClientRect();
    let dx=0;if(r.left<bw.left+6)dx=bw.left+6-r.left;else if(r.right>bw.right-6)dx=bw.right-6-r.right;tip.style.marginLeft=dx+'px'};
  document.addEventListener('mouseover',fit);document.addEventListener('focusin',fit);
  document.addEventListener('click',e=>{const li=e.target.closest&&e.target.closest('.lva li');if(li&&li!==document.activeElement)li.focus()});
})();
