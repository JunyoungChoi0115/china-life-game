/* ═══ expansions/ex2_7.js · 어댑터 ═══
   ux_beijing.js · ux_changan.js(호색한·비혼·연애 심화·문화 사건 보강판)가 쓰는
   window.EngineCore / window.GameContract 를 지금 구조(확장 2.5·2.6 의 사건 모양)로 이어 준다.
   실제 합치기는 ex2_7_apply.js 가 한다. */
(()=>{
const NEW=[];
const FRD=(s,min)=>{const l=s.D.people.filter(p=>p.g==='same'&&s.rel[p.id]&&s.rel[p.id].met&&!s.rel[p.id].gone&&s.rel[p.id].v>=min).sort((a,b)=>s.rel[b.id].v-s.rel[a.id].v);return l[0]?l[0].id:null};
const cvx=(s,o)=>{const c=window.XCV(s,o);if(o.rel)c.rel={...(c.rel||{}),...o.rel};return c};
window.XJOSA=(w,p)=>(p==='에게'||p==='의'||p==='에'||p==='께')?p:josa(w,p);
window.EngineCore={
 B:(...a)=>a,
 noP:s=>!curP(s),
 soloCount:s=>[...s.f].filter(k=>k.startsWith('solo_')).length,
 bestFriend:FRD,
 loveLevel:(s,id)=>window.XLV(s,id),
 makeEvent:(id,y0,y1,cond,kl,t,h,x,choices)=>({id,y0,y1,k:'event',cond:s=>!!cond(s),
  make:s=>({k:'event',kl,t,h,x:[typeof x==='function'?x(s):x],
   c:(typeof choices==='function'?choices(s):choices).filter(o=>!o.show||o.show(s)).map(o=>cvx(s,o))})})
};
window.GameContract={registerModule:(key,mod)=>{NEW.push({key,era:mod.era||null,events:mod.events||[]})},_new:NEW};
})();
