/* 사건을 연 뒤 답하기 전에 새로고침해도 같은 사건이 다시 나오는지 확인한다. 사용법: node tools/test-refresh.js */
const vm=require('vm');
const {ctx}=require('./lib-game-vm.js')();
const res=vm.runInContext(`(()=>{
 const bad=[],seen=new Set();let card=null,n=0;const base=show;show=c=>{const r=base(c);card=c;return r};
 const sig=()=>JSON.stringify([card&&card.t,S.i,S.D.scenes.length,[...S.fired].sort(),S.v,S.cash,S.rel,S.economy,S.log.length]);
 const usable=c=>(typeof c.c==='function'?c.c(S):c.c).filter(o=>ok(o,S)&&!reqFail(o));
 for(const era of['modern','hist'])for(const g of['f','m'])for(let o=0;o<4;o++){
  start(era,g,o,'');card=null;next();
  for(let k=0;k<45&&card&&!dead();k++){
   const a=sig(),t=card.t[0];card=null;const first=S.i<0&&!S.log.length;loadGame();if(first)next(); /* 첫 사건 전에는 시작 화면이 먼저 뜬다 */ const b=card?sig():'(사건 없음)';n++;
   if(a!==b){bad.push(era+'/'+g+'/'+o+' · '+t+' → '+(card?card.t[0]:'사라짐'));break}
   const L=usable(card);if(!L.length)break;const c=card;card=null;choose(c,L[k%L.length]);if(dead())break;
   next();while(!card&&window.periodGo){seen.add(S.g+':'+(S.pcSeen||[]).length);loadGame();if(!window.periodGo){bad.push(era+'/'+g+'/'+o+' · 시기 요약 화면이 새로고침 뒤 사라짐');break}window.periodGo()}if(!card&&S.plan&&S.plan.ids.length){S.dN=9;next()}
  }}
 /* 카드가 떠 있는 동안 쓴 돈도 저장에 남아야 한다 */
 start('modern','f',0,'');next();S.cash-=70;saveGame();const c0=S.cash;loadGame();if(S.cash!==c0)bad.push('카드가 떠 있는 동안 쓴 돈이 되돌아감: '+c0+' → '+S.cash);
 /* 예전 저장: 장면 번호가 한 칸 밀려 있어도 마지막으로 고른 장면에 맞춘다 */
 start('modern','m',1,'');const sc=S.D.scenes;for(const off of[0,-1]){S.scv=0;S.i=6+off;S.log=[{y:sc[6].y,t:sc[6].t}];fixSceneIndex(S);if(S.i!==6)bad.push('예전 저장 위치: '+(6+off)+' → '+S.i)}
 return{bad,n,seen:[...seen]}})()`,ctx);
if(res.bad.length){console.error(res.bad.map(b=>'오류 '+b).join('\n'));console.error(`\n✗ 새로고침: ${res.bad.length}건`);process.exit(1)}
console.log(`✓ 새로고침: 남녀·두 시대 사건 ${res.n}장이 그대로 다시 나옴, 예전 저장 위치 보정·시기 요약(${res.seen.length}곳) 확인`);
