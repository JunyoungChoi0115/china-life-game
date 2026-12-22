/* 결혼 → 혼인신고 → 가족 계획 → 임신 → 출산 흐름을 남녀 주인공으로 실제 실행해 본다.
 * 글자가 있는지가 아니라, 조건(cond)·본문·선택지·결과가 끝까지 이어지는지를 확인한다. 사용법: node tools/test-family-flow.js */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const GAME=path.join(__dirname,'..','public','game'),html=fs.readFileSync(path.join(GAME,'index.html'),'utf8');
const stub=()=>{const fn=function(){return P};const P=new Proxy(fn,{get:(t,k)=>k===Symbol.toPrimitive?()=>'':k===Symbol.iterator?function*(){}:k==='length'?0:P,set:()=>true,apply:()=>P,construct:()=>P,has:()=>true});return P};
const store=new Map(),errors=[];
const ctx={console:{...console,warn(){},error:(...a)=>errors.push(a.join(' '))},Math,JSON,Date,Set,Map,Object,Array,String,Number,RegExp,Promise,URL,URLSearchParams,Symbol,Error,isNaN,parseInt,parseFloat,setTimeout:()=>0,clearTimeout(){},requestAnimationFrame:()=>0,fetch:()=>new Promise(()=>{}),innerHeight:900,innerWidth:1300,scrollY:0,crypto:require("crypto").webcrypto,sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},alert(){},getComputedStyle:()=>stub(),
  document:stub(),navigator:{userAgent:'node'},matchMedia:()=>({matches:false,addEventListener(){}}),location:{search:'',hash:'',href:'http://localhost/',pathname:'/'},scrollTo(){},addEventListener(){},
  localStorage:{getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)}};
ctx.window=ctx;vm.createContext(ctx);
for(const[,f]of html.matchAll(/<script src="([^"]+)"><\/script>/g)){if(['js/main.js','js/settings.js','js/home.js'].includes(f))continue;vm.runInContext(fs.readFileSync(path.join(GAME,f),'utf8'),ctx,{filename:f})}

vm.runInContext(`
const __F={
 setup(g,p,y){start('modern',g,2,'t');const s=S;s.i=s.D.scenes.findIndex(x=>+x.y===y);s.cal={y,m:1};s.log.push({y:'2011',t:['졸업, 그리고 첫 직장','x'],h:['',''],c:['',''],r:['','']});
  s.rel[p].met=true;s.rel[p].v=3;choosePartner(p)(s);s.susT=0;s.susM=0;s.f.add('adco');s.cash=200000;s.v.hp=8;
  s.modernLife={version:1,started:true,savings:1000,debt:0,housing:'solo',rent:1000,jobStatus:'employed',salary:6500,skill:2,experience:2,stress:1,months:9,career:'x'}},
 find(id){return [...S.D.inter,...S.D.daily].find(e=>e.id===id)},
 on(id){const e=this.find(id),y=+S.D.scenes[S.i].y;return !!e&&y>=e.y0&&y<=e.y1&&!S.fired.has(id)&&!!e.cond(S)},
 play(id,k){const e=this.find(id);S.fired.add(id);const c=e.make(S);c.y=S.D.scenes[S.i].y;const list=typeof c.c==='function'?c.c(S):c.c,o=list[k];
  const body=(typeof c.x==='function'?c.x(S):c.x)||[];show(c);choose({...c,c:list},o);const last=S.log[S.log.length-1];syncMarriage(S);
  return{n:list.length,body:JSON.stringify(body.map(b=>typeof b==='function'?b(S):b)),r:last.r}},
 to(y,m){S.i=S.D.scenes.findIndex(x=>+x.y===y);S.cal={y,m:m||6}},
 st(){const l=S.modernLife;return{fiance:!!S.fiance,spouse:!!S.spouse,held:!!l.weddingHeld,reg:!!l.marriageRegistered,child:l.childDecision||'',preg:!!l.pregnancyConfirmed,born:!!l.childBorn}}
};
const __who=g=>S.D.people.filter(p=>p.love&&(ROM.modern||[]).includes(p.id)&&(p.g==='opp'||p.g===(g==='m'?'f':'m'))).map(p=>p.id);`,ctx);
const run=code=>vm.runInContext(code,ctx);
const play=(id,k,tag)=>{assert.ok(run(`__F.on('${id}')`),`${tag}: ${id} 조건이 열리지 않음 ${JSON.stringify(run('__F.st()'))}`);const r=run(`__F.play('${id}',${k})`);
  assert.ok(r.body.length>10,`${tag}: ${id} 본문 없음`);assert.ok(r.r&&r.r[0]&&r.r[1],`${tag}: ${id}#${k} 결과 문장 없음`);assert.ok(!/undefined|NaN|\[object/.test(r.body+r.r),`${tag}: ${id} 문장에 빈 값`);return r};
const FEMALE_ONLY=/你去做了检查/;
let cases=0;const traces={m:[],f:[]};
for(const g of['m','f']){
  run(`start('modern','${g}',2,'t')`);const partners=run(`__who('${g}')`);assert.ok(partners.length>3);
  for(const p of partners)for(const pre of['BJ_child_pregnancy','BJ_pregnancy_confirmation'])for(let k=0;k<3;k++){
    const tag=`${g}/${p}/${pre}/${k}`,T=[];const mark=()=>T.push(JSON.stringify(run('__F.st()')));
    run(`__F.setup('${g}','${p}',2016)`);
    play('ml_marriage_proposal',0,tag);mark();play('ml_family_wedding',k%2,tag);mark();play('BJ_wedding_ceremony',k,tag);mark();
    play('BJ_marriage_registration',k%2,tag);mark();run('__F.to(2022,2)');play('BJ_child_plan',0,tag);mark();
    run('__F.to(2023,3)');const r=play(pre,pre==='BJ_child_pregnancy'?k%2:k,tag);mark();
    assert.equal(FEMALE_ONLY.test(r.body),g==='f'&&pre==='BJ_pregnancy_confirmation',`${tag}: 임신 주체가 주인공 성별과 다름`);
    assert.ok(!run(`__F.on('BJ_child_birth')`),`${tag}: 임신 확인 직후 바로 출산`);
    run('__F.to(2024,1)');play('BJ_child_birth',k,tag);mark();assert.equal(run('S.modernLife.children'),1);
    assert.ok(!run(`__F.on('BJ_child_birth')||__F.on('BJ_child_pregnancy')||__F.on('BJ_pregnancy_confirmation')||__F.on('BJ_marriage_registration')||__F.on('ml_marriage_registration')||__F.on('BJ_wedding_ceremony')`),`${tag}: 끝난 사건이 다시 열림`);
    traces[g].push(`${pre}/${k}:${T.join('>')}`);cases++;
  }
  /* 상견례·인물 루트처럼 곧바로 부부가 되는 경로도 막히지 않는다 */
  const p=partners[0],tag=`${g}/바로 결혼`;run(`__F.setup('${g}','${p}',2017)`);run(`S.f.add('married_ok');S.spouse='${p}';syncMarriage(S)`);
  play('ml_family_wedding',0,tag);play('BJ_wedding_ceremony',0,tag);run('__F.to(2022,2)');play('BJ_child_plan',0,tag);run('__F.to(2023,3)');play('BJ_child_pregnancy',0,tag);run('__F.to(2024,1)');play('BJ_child_birth',0,tag);cases++;
  /* 이미 결혼한 사람이 다시 약혼 상태가 되지 않는다 */
  assert.equal(run(`S.f.add('tog_gu');S.D.scenes.find(x=>x.t[0]==='10년 만의 동창회').c.some(o=>(o.set||[]).includes('engaged')&&o.if(S))||!!S.fiance`),false,`${g}: 기혼인데 청혼 선택지`);
  /* 혼인신고 미루기 → 1년 안에는 닫히고 1년 뒤 다시 열린다. 결혼 비용은 다시 묻지 않는다 */
  const wed=t=>{run(`__F.setup('${g}','${p}',2016)`);play('ml_marriage_proposal',0,t);play('ml_family_wedding',0,t);play('BJ_wedding_ceremony',0,t)};
  wed(tag+' 미루기');play('BJ_marriage_registration',2,tag);assert.ok(!run(`!!S.spouse||__F.on('BJ_marriage_registration')||__F.on('ml_marriage_registration')||__F.on('ml_family_wedding')||__F.on('ml_child_planning')`),`${g}: 미룬 직후 다시 열림`);
  run('__F.to(2017,3)');play('BJ_marriage_registration',0,tag);assert.ok(run('!!S.spouse&&S.modernLife.marriageRegistered'));
  wed(tag+' 식만');play('BJ_marriage_registration',3,tag);run('__F.to(2018,3)');assert.ok(!run(`__F.on('BJ_marriage_registration')||__F.on('BJ_pregnancy_confirmation')`));play('ml_marriage_registration',0,tag);assert.ok(run('!!S.spouse'),`${g}: 식만 올린 뒤 등록`);
  /* '아이는 나중에' → 2년 뒤 한 번만 다시 묻는다 */
  for(const first of['ml_child_planning','BJ_child_plan']){const[y1,y2]=first==='BJ_child_plan'?[2022,2024]:[2018,2020];wed(tag+' 나중에');play('BJ_marriage_registration',0,tag);run(`__F.to(${y1},2)`);play(first,1,tag);
    assert.ok(!run(`__F.on('ml_child_planning')||__F.on('BJ_child_plan')`),`${g}: 바로 다시 물음`);run(`__F.to(${y2},3)`);const q=play('ml_child_planning',1,tag);assert.ok(/나중에 다시/.test(q.body));
    run('__F.to(2024,12)');assert.ok(!run(`__F.on('ml_child_planning')||__F.on('BJ_child_plan')`),`${g}: 두 번 넘게 물음`)}
  /* 결정한 뒤의 다음 단계는 일정 선택지에 반드시 오른다 */
  for(let i=0;i<40;i++){run(`__F.setup('${g}','${p}',2016)`);play('ml_marriage_proposal',0,tag);run(`(()=>{S.plan=null;S.dN=0;S.ap={};const j=S.i+1;dailyNext(j)})()`);assert.ok(run(`S.plan&&S.plan.ids.includes('ml_family_wedding')`),`${g}: 약혼 뒤 결혼 준비가 선택지에 없음`)}
  /* 아이가 없으면 아이 사건이 나오지 않는다 */
  run(`__F.setup('${g}','${p}',2022)`);assert.ok(!run(`__F.on('BJ_double_reduction_education')`),`${g}: 아이가 없는데 방과 후 사건`);
  /* 아이가 자란 뒤: 유치원 · 둘째 · 학군집 */
  const child=(y,b,extra='')=>run(`__F.setup('${g}','${p}',${y});S.spouse='${p}';S.fiance=null;Object.assign(S.modernLife,{childDecision:'yes',childBorn:true,childBirthYear:${b},children:1,marriageRegistered:true,weddingHeld:true,weddingBudgetResolved:true,coupleHousingResolved:true});syncStoryJob(S);S.cash=900000;${extra}`);
  const cost=n=>run(`(modernFixedCosts(S.modernLife,S).find(x=>x[0]==='${n}')||[0,0])[1]`);
  for(let k=0;k<3;k++)for(let i=0;i<8;i++){child(2021,2018);const t=`${tag} 유치원#${k}`;play('EX_kindergarten',k,t);assert.equal(cost('유치원')>0,k<2,t);if(k===1)assert.ok(cost('유치원')>1500);assert.ok(!run(`__F.on('EX_kindergarten')`))}
  for(let k=0;k<3;k++){child(2021,2018);const t=`${tag} 둘째#${k}`,one=cost('자녀 양육');play('EX_second_child_talk',k,t);assert.ok(!run(`__F.on('EX_second_child_birth')`),t);run('__F.to(2023,2)');
    if(k===0){for(let q=0;q<3;q++){if(q){child(2021,2018);play('EX_second_child_talk',0,t);run('__F.to(2023,2)')}play('EX_second_child_birth',q,t);assert.equal(run('S.modernLife.children'),2);assert.ok(cost('자녀 양육')>=one*1.9,t);assert.ok(!run(`__F.on('EX_second_child_birth')||__F.on('EX_second_child_talk')`))}}
    else assert.ok(!run(`__F.on('EX_second_child_birth')`),t)}
  for(const own of[0,1])for(const[y,m,kind]of[[2020,3,'early'],[2021,3,'late']])for(let k=0;k<3;k++){const t=`${tag} 학군집 ${own}/${kind}/${k}`;child(y,2018,`S.cal.m=${m};${own?"mlBuyHome(S,360000,'기본형');":''}`);
    const before=run('S.cash');play('EX_school_district_home',0,t);assert.ok(run(`S.modernLife.homeType==='학군집'&&S.modernLife.schoolHome==='${kind}'&&S.cash>=0&&S.cash<${before}&&S.modernLife.mortgage>0`),t);const v=run('S.modernLife.homeValue');
    run('__F.to(2022,8)');play('EX_school_district_result',k,t);assert.equal(run('S.modernLife.homeValue')<v,kind==='late',t);assert.ok(!run(`__F.on('EX_school_district_result')||__F.on('EX_school_district_home')`),t)}
  for(const own of[0,1])for(const k of[1,2]){child(2021,2018,own?"mlBuyHome(S,360000,'기본형');":'');const r0=run('S.modernLife.rent');play('EX_school_district_home',k,tag);assert.equal(run('S.modernLife.rent')-r0,!own&&k===2?1500:0);run('__F.to(2022,8)');assert.ok(!run(`__F.on('EX_school_district_result')`))}
  run(`__F.setup('${g}','${p}',2021);S.spouse='${p}';Object.assign(S.modernLife,{childDecision:'yes',children:1})`);assert.equal(cost('자녀 양육'),0,'태어나기 전 양육비');assert.ok(!run(`['EX_kindergarten','EX_second_child_talk','EX_school_district_home'].some(i=>__F.on(i))`));
  /* 별거 중에는 임신·출산으로 이어지지 않는다 */
  run(`__F.setup('${g}','${p}',2023);S.spouse='${p}';S.modernLife.childDecision='yes';S.modernLife.childDecisionYear=2020;S.marriageSeparated=true;S.modernLife.marriageSeparated=true;syncMarriage(S)`);
  assert.ok(!run(`!!S.modernLife.marriageRegistered||__F.on('BJ_pregnancy_confirmation')||__F.on('BJ_child_pregnancy')`),`${g}: 별거 중 임신 사건`);
  /* 확률로 갈리는 결과 문장은 실제 결과와 같아야 한다 */
  for(let i=0;i<30;i++){run(`__F.setup('${g}','${p}',2016)`);const r=run(`(()=>{const e=__F.find('BJ_year_review'),c=e.make(S);c.y='2016';show(c);choose(c,c.c[i=0]);return [S.log[S.log.length-1].r,S._rkt]})()`.replace('i=0','0'));assert.ok(r[0]&&r[0][0]&&r[0][0]===r[1][0],`${g}: 연말 평가 결과 문장 불일치`)}
}
const uniq=a=>[...new Set(a)].sort();
assert.deepEqual(uniq(traces.m),uniq(traces.f),'남녀 주인공의 단계별 상태가 다름');
assert.deepEqual(errors.filter(e=>e.includes('[장면')),[],'장면 형식 오류');
console.log(`✓ 가족 흐름: 남녀 ${cases}개 경로(결혼·혼인신고·임신·출산) 동일하게 완주, 유치원·둘째·학군집 확인`);
