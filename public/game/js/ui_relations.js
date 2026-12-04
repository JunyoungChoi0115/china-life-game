/* ═══ ui_relations.js · 관계·세력 UI — 렌더러는 하나, 시대별 설정(REL_CFG)만 바꾼다 ═══
 * 새 인물·관계·수치를 만들지 않는다. 있는 데이터(S.rel·S.f·S.seen)만 보여 준다. */
const RELUI=(()=>{
 const g=(k,t,ids)=>({k,t,ids:ids?ids.split(' '):[]});
 /* 세력 배정은 아직 정해지지 않았다. 정해지면 members 에 {인물id:세력키} 만 채우면 세력별로 묶인다. */
 const court=(title,desc,stances)=>({title,desc,court:1,stances,
  factions:[g('emperor',['황제파','皇帝派']),g('empress',['황후파','皇后派']),g('consort',['후궁파','后妃派']),g('crown',['태자파','太子派']),g('neutral',['중립','中立'])],
  members:{},groups:[g('court',['궁중 인물 · 세력 미상','宫中人物 · 派系未详'])]});
 const REL_CFG={
  modern:{title:['인맥 지도','人脉图'],desc:['고향에서 베이징까지 이어진 사람들','从家乡到北京的人情往来'],rivals:['rival'],
   groups:[g('home',['가족·고향','家人·同乡'],'family zhou'),g('school',['학창 시절','学生时代'],'guyan wang rm best sujin wenyan chuhang anxi gao2'),
    g('work',['직장·동료','职场·同事'],'boss mentor chen tang'),g('venture',['창업·투자','创业·投资'],'zhao fang han shen'),
    g('love',['연애·라이벌','恋爱·对手'],'rival blind rake_m shenhao'),g('etc',['생활 속 인연','生活中的缘分'])]},
  campus:{title:['교정 인연','校园缘分'],desc:['교실에서 대학까지 만난 사람들','从教室到大学遇见的人'],rivals:['rival'],
   groups:[g('home',['가족','家人'],'family'),g('love',['짝꿍·첫사랑','同桌·初恋'],'desk'),g('friend',['친구·단짝','朋友·死党'],'best anxi'),
    g('rival',['학업 라이벌','学业对手'],'rival'),g('club',['동아리·학교 활동','社团·校园活动'],'wenyan chuhang'),
    g('uni',['대학 이후','大学以后'],'crm liang sujin gushan'),g('staff',['교사·학교 관계자','老师·学校人员'],'czhou cliu'),g('etc',['학교 주변','学校周边'])]},
  palace:court(['궁중 암투','宫斗'],['평성궁에서 마주친 사람들','在平城宫遇见的人'],{mside:['귀비 편','站在贵妃一边'],juqu_ally:['저거 공주와 동맹','与沮渠公主结盟']}),
  tang:court(['궁중 암투','宫斗'],['장안에서 마주친 사람들','在长安遇见的人'],{yang_side:['양씨 편','站在杨氏一边'],linfu_side:['이임보 편','站在李林甫一边']})
 };
 const cfg=s=>REL_CFG[GK(s)];
 /* 옛 저장에는 조우 기록이 없다: 지금까지 met 인 인물을 만난 것으로 본다 */
 const ensure=s=>{if(!s.seen){s.seen={};for(const id in s.rel)if(s.rel[id].met)s.seen[id]=1}};
 const mark=(s,ids)=>{s.seen=s.seen||{};ids.forEach(id=>{if(s.rel[id]){s.seen[id]=1;s.rel[id].met=true}})};
 /* 실제 등장/조우한 인물 + 처음부터 아는 사이(적대 제외). 역사극은 지금 파트의 인물만 */
 const people=s=>{const part=cfg(s)&&cfg(s).court?G[GK(s)].people:null,ids=new Set(),out=[];
  s.D.people.forEach(p=>{const r=s.rel[p.id],q=part?part.find(x=>x.id===p.id):p;
   if(!q||!r||ids.has(p.id)||!r.met)return;
   /* 처음부터 아는 사이인지는 지금 파트의 인물 정의로 본다 */
   if(!(s.seen&&s.seen[p.id])&&!(q.met&&r.v>=0))return;
   ids.add(p.id);out.push(q)});return out};
 const groupOf=(s,c,id)=>{
  if(c.court){const f=c.factions.find(x=>x.k===c.members[id]);return f?f.k:'court'}
  if(curP(s)===id||(s.ex&&s.ex[id]))return 'love';
  const hit=c.groups.find(x=>x.ids.includes(id));return hit?hit.k:'etc'};
 const badges=(s,c,id)=>{const b=[],add=(cl,t)=>b.push(`<span class="tag ${cl}">${t[1]}<span class="ko i">${t[0]}</span></span>`);
  if(!(s.seen&&s.seen[id]))add('',['기존 지인','旧识']);
  if((c.rivals||[]).includes(id))add('',['경쟁','竞争']);
  if(!c.court&&s.rel[id].v<0)add('neg',['불신','不信任']);
  if(curP(s)===id){susSync(s);if(s.coldWar)add('neg',['냉전','冷战']);if(s.susT>=4||s.susM>=4)add('neg',['연애 의심','感情猜疑'])}
  return b.length?`<div class="relb">${b.join('')}</div>`:''};
 const render=(s,item)=>{const c=cfg(s),F=s.focus||new Set(),hot=p=>F.has(p.id)||s.lastRel[p.id]?1:0,list=people(s);
  if(!c)return `<ul class="rel">${list.map(p=>item(p,'')).join('')}</ul>`;
  const stance=Object.entries(c.stances||{}).filter(([k])=>s.f.has(k)).map(([,t])=>`<span class="tag">${t[1]}<span class="ko i">${t[0]}</span></span>`).join('');
  const order=c.court?[...c.factions,...c.groups]:c.groups;
  return `<div class="relui ${c.court?'court':''}"><div class="reld">${L(c.desc)}</div>${stance?`<div class="relb">${L(['내가 고른 편','我选的立场'],1)}${stance}</div>`:''}${order.map(gr=>{
   const m=list.filter(p=>groupOf(s,c,p.id)===gr.k).sort((a,b)=>hot(b)-hot(a));
   return m.length?`<h4 class="relg">${L(gr.t,1)} <small>${m.length}</small></h4><ul class="rel">${m.map(p=>item(p,badges(s,c,p.id))).join('')}</ul>`:''}).join('')}</div>`};
 return{cfg,ensure,mark,people,render};
})();
