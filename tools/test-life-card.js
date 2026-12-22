/* 엔딩의 인생 연표·놓친 갈림길: 예전 저장(기록 없음)에서도 만들어지고, 연도순·한/중 쌍이 맞는지 확인한다. 사용법: node tools/test-life-card.js */
const vm=require('vm');const {ctx}=require('./lib-game-vm.js')();
const bad=vm.runInContext(`(()=>{const bad=[],KO=/[가-힣]/;
 const chk=(tag,R)=>{if(!R.length)bad.push(tag+': 연표가 비어 있음');R.forEach((r,i)=>{if(i&&R[i-1].y>=r.y)bad.push(tag+': 연도 순서');for(const c of r.ch)if(!c.t[0]||!c.t[1]||KO.test(c.t[1]))bad.push(tag+': '+c.t.join('/'))})};
 const log=(y,x)=>({y:String(y),t:['장면'+y,'场景'+y],h:['',''],c:['선택','选择'],r:['',''],loc:S.loc,k:'',...x});
 for(const g of['m','f'])for(const o of MODERN.origins){start('modern',g,MODERN.origins.indexOf(o),'');const P='guyan';
  S.log=[log(2005),log(2007,{pc:P}),log(2011),log(2014,{pc:null}),log(2018)];delete S.track;chk('예전 저장 '+g+o.id,lifeCard.rows());
  if(lifeCard.missList().length)bad.push('기록이 없는데 놓친 갈림길이 나옴');
  const s=S;s.i=s.D.scenes.findIndex(x=>+x.y>=2014);s.modernLife={jobStatus:'employed',storyJob:'adco',marriageRegistered:true,marriageYear:2018,homePurchaseYear:2018};lifeCard.track(s,2014);
  const R=lifeCard.rows();chk('새 기록 '+g+o.id,R);const t=R.flatMap(r=>r.ch.map(c=>r.y+c.i)).join();for(const k of['2007❤️','2014🍂','2014💼','2018💍','2018🏠'])if(!t.includes(k))bad.push(g+o.id+': '+k+' 없음 — '+t);
  for(const id of Object.keys(loveVoices.V)){const m=loveVoices.missed({id,t:[id,''],c:[],_who:P},s);if(!m.some(x=>x.g&&x.g!==g)&&id!=='i_996'&&id!=='ml_marriage_proposal')bad.push(id+': 반대 성별 문구 없음');if(m.some(x=>x.o===o.id||KO.test(x.t[1])||/[{}]|undefined/.test(x.t.join(''))))bad.push(id+': 문구 이상')}
 }
 return[...new Set(bad)]})()`,ctx);
if(bad.length){console.error(bad.map(b=>'오류 '+b).join('\n'));process.exit(1)}
console.log('✓ 인생 연표: 남녀 × 출신 8종, 예전 저장·새 기록 확인');
