/* 현대극·시대극의 모든 사건을 남녀 주인공으로 화면 함수(show)에 넣어 본다. 사용법: node tools/test-scene-render.js
 * 잡는 것: 화면을 멈추게 하는 본문 형식, 한/중 문장 쌍이 깨진 곳, 중국어 칸의 한글, 한국어 문장 끝의 '。', 인물 이름 뒤의 잘못된 조사.
 * 강제로 불러온 사건이라 필요한 상태가 없어 만들지 못하는 카드는 건너뛰고 개수만 알린다. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const {ctx}=require('./lib-game-vm.js')();
const res=vm.runInContext(`(()=>{
 const bad=new Set(),skip=new Set();let n=0;const KO=/[가-힣]/;
 const names=new Set();for(const D of[MODERN,PALACE,TANG])for(const p of D.people)for(const g of['m','f'])try{const v=val(p.n,{p:{g,o:'west'},rel:{},f:new Set(),D});if(/^[가-힣]{2,6}$/.test(v[0]))names.add(v[0])}catch(e){}
 const checks=[...names].map(w=>{const j=(w.charCodeAt(w.length-1)-0xAC00)%28;return[new RegExp('(?<![가-힣])'+w+'('+(j?'가|는|를|와'+(j===8?'|으로':'|로'):'이|은|을|과|으로')+')(?=[ .,?!”"’])'),w]});
 const pair=(v,id,w)=>{if(v===''||v==null)return;if(!Array.isArray(v)||v.length!==2||typeof v[0]!=='string'||typeof v[1]!=='string'){bad.add(id+' · '+w+': 한/중 문장 쌍이 아님');return}
  if(KO.test(v[1]))bad.add(id+' · '+w+': 중국어 칸에 한글 — '+v[1].slice(0,40));if(/[가-힣]。/.test(v[0]))bad.add(id+' · '+w+': 한국어 문장이 。로 끝남');if(/undefined|NaN|\\[object/.test(v[0]+v[1]))bad.add(id+' · '+w+': 빈 값');
  const t=tp(v[0],'ko');for(const[re]of checks){const m=re.exec(t);if(m)bad.add(id+' · '+w+': 조사 — '+m[0])}};
 for(const[era,part]of[['modern',0],['hist',1],['hist',2]])for(const g of['m','f']){
  const D=era==='modern'?MODERN:part===1?PALACE:TANG;
  for(const e of[...D.scenes,...D.inter,...(D.daily||[])]){const id=e.id||e.t[0];let c;
   try{start(era,g,2,'t');if(part===2)toPart2(S);const s=S,y=+(e.y0||e.y||0);const i=s.D.scenes.findIndex(x=>+x.y>=y);s.i=i<0?s.D.scenes.length-1:i;s.cal={y:+s.D.scenes[s.i].y,m:3};s.cash=300000;
    for(const p of s.D.people)if(s.rel[p.id]){s.rel[p.id].met=true;s.rel[p.id].v=2}
    const q=s.D.people.find(p=>p.love&&(p.g==='opp'||p.g===(g==='m'?'f':'m')));if(q)choosePartner(q.id)(s);
    if(era==='modern')s.modernLife={version:1,started:true,savings:5000,debt:0,housing:'solo',rent:1500,jobStatus:'employed',salary:8000,skill:3,experience:4,stress:3,months:20,career:'재직',applications:1};
    c=e.make?e.make(s):{...e};if(!c)continue;c.y=c.y||String(s.D.scenes[s.i].y);if(typeof c.c==='function')c.c=c.c(s)}catch(x){skip.add(id);continue}
   n++;if(c.x===undefined)bad.add(id+': 본문 없음');if(c.h===undefined)bad.add(id+': 배경 설명 없음');
   try{pair(val(c.t,S),id,'제목');if(c.h)pair(val(c.h,S),id,'배경');const xs=typeof c.x==='function'?c.x(S):c.x;for(const b of Array.isArray(xs)?xs:[])pair(val(b,S),id,'본문');
    (c.c||[]).forEach((o,k)=>{pair(val(o.t,S),id,'선택'+(k+1));let r;try{r=val(o.r,S)}catch(x){return}pair(r,id,'결과'+(k+1))})}catch(x){skip.add(id)}
   try{show(c)}catch(x){if(/replace is not a function|reading 'map'|reading 'replace'/.test(x.message))bad.add(id+': 화면 멈춤 — '+x.message);else skip.add(id)}
  }}
 return{n,bad:[...bad],skip:[...skip]}})()`,ctx);
/* 이어지는 사건(FOLLOW)은 위에서 부르지 않으므로, 제목의 한/중 순서가 뒤바뀌었는지 코드에서 찾는다 */
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(f=>f.isDirectory()?walk(path.join(d,f.name)):f.name.endsWith('.js')?[path.join(d,f.name)]:[]);
for(const f of walk(path.join(__dirname,'..','public','game','js')))for(const m of fs.readFileSync(f,'utf8').matchAll(/\bt:\['([^'가-힣]*[一-龥][^'가-힣]*)','([^']*[가-힣][^']*)'\]/g))res.bad.push(path.basename(f)+': 제목의 한/중 순서가 뒤바뀜 — '+m[1]);
if(res.bad.length){console.error(res.bad.map(b=>'오류 '+b).join('\n'));console.error(`\n✗ 장면 표시: ${res.bad.length}건`);process.exit(1)}
console.log(`✓ 장면 표시: 남녀 ${res.n}장 확인(상태가 필요해 일부만 본 사건 ${res.skip.length}개)`);
