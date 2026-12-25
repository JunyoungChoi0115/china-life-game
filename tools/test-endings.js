/* 시대극 엔딩이 고른 일과 맞는지, 실직·집 구매 제안이 행동력과 상관없이 나오는지 확인한다. 사용법: node tools/test-endings.js */
const vm=require('vm');const {ctx}=require('./lib-game-vm.js')();
const bad=vm.runInContext(`(()=>{const bad=[],want=(n,got,w)=>{if(got!==w)bad.push(n+': '+got+' (기대: '+w+')')};
 const tang=(g,f,v)=>{start('hist',g,0,'t');toPart2(S);S.partner=null;Object.assign(S.v,{favor:7,wit:7,power:8,life:8},v);f.forEach(x=>S.f.add(x));return S.D.end(S)[0][0]};
 const solo=['solo_a','solo_b','solo_c'];
 want('선조만 궁문을 열어 준 판',tang('m',['restore',...solo]),'종남산의 푸른 학, 천하를 유람하는 자유인');
 want('새 황제를 도운 남자',tang('m',['restore','ca_restore',...solo]),'장안을 되찾은 사람');
 want('새 황제를 도운 여자',tang('f',['restore','ca_restore']),'장안을 되찾은 사람');
 want('인맥 7 이상인 여자',tang('f',solo,{favor:5,wit:5,power:7}),'내명부를 호령하는 상궁');
 want('인맥이 모자란 독신 여자',tang('f',solo,{power:6}),'종남산의 푸른 학, 천하를 유람하는 자유인');
 start('hist','f',0,'t');S.i=S.D.scenes.findIndex(s=>+s.y>=600)-1;S.log.push({y:'452',t:['x','x'],c:['x','x']});S.f.add('stay_zong');next();
 want('종애 편: 당나라로 넘어가지 않음',!!S.part2+'/'+S.f.has('over_zong')+'/'+S.D.end(S)[0][0],'false/true/함께 무너진 권세');
 /* 당나라로 넘어가기 직전에 끼는 선대의 사건은 북위 연도로 적힌다 */
 {let c=null;const base=show;show=x=>{c=x;return base(x)};start('hist','m',0,'t');const k=S.D.scenes.findIndex(s=>+s.y>=600)-1;S.i=k;S.log.push({y:'452',t:['x','x'],c:['x','x']});S.v.life=1;next();show=base;
  if(!c||c.k!=='stat')bad.push('선대 사건을 띄우지 못함');else want('선대 사건 연도',String(c.y),String(S.D.scenes[k].y))}
 /* 시기 요약 화면: 정해진 때에 한 번만 나온다 */
 for(const[era,g,p2,at,id]of[['modern','f',0,s=>s.t[0]==='고3의 여름','hs'],['modern','m',0,(s,i,A)=>+s.y<=2019&&+A[i+1]?.y>2019,'thirty'],['hist','f',0,(s,i,A)=>+s.y<600&&+A[i+1]?.y>=600,'wei'],['hist','m',1,(s,i,A)=>+s.y<=742&&+A[i+1]?.y>742,'kaiyuan']]){
  start(era,g,0,'t');if(p2)toPart2(S);S.semiDone=1;if(id==='thirty')S.modernLife={version:1,started:true,jobStatus:'employed',salary:8000,applications:0,savings:0,debt:0,employers:[]};const A=S.D.scenes;S.i=A.findIndex(at);S.log.push({y:A[S.i].y,t:A[S.i].t,c:['가','甲']});window.periodGo=null;
  if(!periodCard(S.i+1))bad.push('시기 요약이 안 나옴: '+id);else{if(!window.periodGo){bad.push('시기 요약에서 나갈 수 없음: '+id);continue}window.periodGo();want('본 시기 기록 '+id,(S.pcSeen||[]).join(),id)}
  S.i=A.findIndex(at);if(periodCard(S.i+1))bad.push('시기 요약이 두 번 나옴: '+id)}
 /* 안사의 난 이후 소작료가 소수로 떨어져 선택이 멈추던 오류 */
 start('hist','m',0,'t');toPart2(S);S.i=S.D.scenes.findIndex(s=>+s.y===755);for(let k=0;k<30;k++){S.economy.assets.land=3;S.economy.settledI=null;try{histPeriodSettle(S,[])}catch(e){}if(!Number.isInteger(S.economy.currency.amount)){bad.push('755년 소작료가 소수: '+S.economy.currency.amount);break}}
 const modern=l=>{start('modern','f',2,'t');S.i=S.D.scenes.findIndex(s=>+s.y===2018);S.log.push({y:'2017',t:['졸업, 그리고 첫 직장','x'],c:['x','x']});S.modernLife={version:1,started:true,jobStatus:'employed',salary:8000,applications:0,savings:0,debt:0,...l}};
 const ev=id=>MODERN.inter.find(e=>e.id===id);
 modern({jobStatus:'unemployed',salary:0,idleMonths:6});if(!ev('BJ_ml_offer_auto').cond(S))bad.push('실직 6개월: 제안이 안 나옴');else{const c=ev('BJ_ml_offer_auto').make(S);if(ev('BJ_ml_offer_auto').cond(S))bad.push('재취업 제안이 바로 되풀이됨');c.c[0].run(S);want('제안 수락',S.modernLife.jobStatus,'employed')}
 modern({});S.cash=20000;if(ev('BJ_ml_home_auto').cond(S))bad.push('돈이 없는데 집 제안');S.cash=300000;if(!ev('BJ_ml_home_auto').cond(S))bad.push('계약금이 있는데 집 제안이 없음');else{ev('BJ_ml_home_auto').make(S);if(ev('BJ_ml_home_auto').cond(S))bad.push('집 제안이 되풀이됨')}
 /* 도시 정하기: 앞 사건의 연도를 이어받고, 이미 사는 도시로 다시 이사하지 않는다 */
 modern({moveCityId:'cd',moveCity:'청두',rent:1000,housing:'rent'});S.log.push({y:'2022',t:['x','x'],c:['x','x']});want('이어지는 사건의 연도',String(followYear(S)),'2022');want('다른 도시 사건의 연도',String(FOLLOW.EX_own_city(S).y),'2022');
 S._cityFrom='move';if(FOLLOW.fut_city(S).c.some(o=>/^청두/.test(o.t[0])))bad.push('사는 도시로 또 이주할 수 있음');
 S._cityFrom=null;const stay=FOLLOW.fut_city(S).c.find(o=>/계속 산다/.test(o.t[0]));if(!stay)bad.push('지금 도시에 남는 선택지가 없음');else{stay.run(S);want('남을 때 월세',S.modernLife.rent,1000)}
 /* 도시 이름의 조사(선전으로·상하이로)와 고향 이름 */
 for(let o=0;o<S.D.origins.length;o++){start('modern','f',o,'t');S.i=S.D.scenes.findIndex(s=>+s.y===2018);S.modernLife={version:1,started:true,jobStatus:'employed',salary:8000,rent:1000,housing:'rent',moveCityId:'bj',moveCity:'베이징'};S._cityFrom='move';
  const got=FOLLOW.fut_city(S).c.map(o=>o.r[0].split(' 가기로')[0]).join();if(o===0||got!=='상하이로,선전으로,광저우로,항저우로,청두로,우한으로,난징으로,고향으로')want('도시 이름의 조사',got,'상하이로,선전으로,광저우로,항저우로,청두로,우한으로,난징으로,고향으로');
  S.modernLife.moveCityId='home';want('고향에 사는 도시 이름',residentCity(S).n.join(),'고향,老家')}
 return bad})()`,ctx);
if(bad.length){console.error(bad.map(b=>'오류 '+b).join('\n'));process.exit(1)}
console.log('✓ 엔딩·제안: 시대극 엔딩 6가지, 시기 요약 4곳, 재취업·집 제안 조건, 도시 정하기 확인');
