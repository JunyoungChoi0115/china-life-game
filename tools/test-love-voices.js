/* 연애 사건의 성별·출신 선택지가 실제 화면 후보에 나오는지, 다른 성별·출신에게 새지 않는지 확인한다. 사용법: node tools/test-love-voices.js */
const vm=require('vm');const {ctx}=require('./lib-game-vm.js')();
const res=vm.runInContext(`(()=>{
 const bad=[],KO=/[가-힣]/,V=loveVoices.V,O=['bj','sh','gd','sc','sd','ne','zj','west'];let n=0;
 const setup=(g,o,far)=>{start('modern',g,2,'t');const s=S;s.p.o=o;delete s.p.o2;s.cash=99999;for(const p of s.D.people)if(s.rel[p.id]){s.rel[p.id].met=true;s.rel[p.id].v=3}
  const q=s.D.people.find(p=>p.love&&p.g==='opp');choosePartner(q.id)(s);if(far)s.ldr=q.id;return s};
 const seen={};
 for(const id of Object.keys(V))for(const g of['m','f'])for(const o of O)for(const far of[false,true]){
  const s=setup(g,o,far),e=[...MODERN.inter,...MODERN.daily].find(x=>x.id===id)||MODERN.scenes.find(x=>x.t&&x.t[0]===id),tag=[id,g,o,far?'장거리':''].join(' ');
  if(!e){bad.push(id+': 사건 없음');continue}
  s.i=Math.max(0,s.D.scenes.findIndex(x=>+x.y>=+(e.y0||e.y)));if(far&&+(e.y0||e.y)<2008)continue;
  let c;try{c=e.make?e.make(s):e}catch(x){bad.push(tag+': '+x.message);continue}
  const oks=c.c.filter(x=>(!x.if||x.if(s))&&(!x.o||x.o===s.p.o)),shown=poolPick(c,oks.map((x,j)=>[x,j])).map(x=>x[0]);n++;
  for(const x of oks){const k=(typeof x.r==='function'?x.r(s):x.r);if(!Array.isArray(k)||k.length!==2||KO.test(k[1])||/undefined|NaN/.test(k.join('')+val(x.t,s)))bad.push(tag+': 결과 문장 — '+x.t[0]);
   if(x.o&&(!x.obg||KO.test(x.obg[1])))bad.push(tag+': 출신 설명 없음')}
  const key=shown.map(x=>val(x.t,s)[0]);
  if(V[id][o]&&!far&&!shown.some(x=>x.o===o))bad.push(tag+': 출신 선택지가 화면에 없음');
  if(c.c.some(x=>x.o&&x.o!==o&&e.make))bad.push(tag+': 다른 출신 선택지가 섞임');
  if(!far){(seen[id]=seen[id]||{})[g]=(seen[id][g]||new Set());oks.filter(x=>!x.o).forEach(x=>seen[id][g].add(val(x.t,s)[0]))}
 }
 for(const id in seen){const a=[...seen[id].m].filter(t=>!seen[id].f.has(t)),b=[...seen[id].f].filter(t=>!seen[id].m.has(t));if(!a.length||!b.length)bad.push(id+': 남녀 선택지 차이가 없음')}
 const s=setup('f','sd',false),e=MODERN.daily.find(x=>x.id==='ml_marriage_proposal');for(const x of e.make(s).c.filter(x=>x.note||x.o)){if(!(x.set||[]).includes('engaged')||!x.run)bad.push('청혼 선택지가 약혼으로 이어지지 않음: '+x.t[0])}
 return{n,bad:[...new Set(bad)]}})()`,ctx);
if(res.bad.length){console.error(res.bad.map(b=>'오류 '+b).join('\n'));process.exit(1)}
console.log(`✓ 연애 선택지: 성별·출신·장거리 조합 ${res.n}장 확인`);
