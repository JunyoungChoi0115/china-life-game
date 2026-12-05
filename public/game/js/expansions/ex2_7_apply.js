/* ═══ expansions/ex2_7_apply.js · 보강판 사건을 시대 데이터에 합친다 ═══
   같은 사건의 옛 버전(ex2_5·ex2_6)은 빼고 새 버전(BJ_/CA_ 접두사)을 넣는다.
   연도는 옛 버전 값을 그대로 쓴다: 현대극은 2019 년, 장안은 756 년에 끝나므로
   보강판 원본의 2020~2024 년 구간은 이 게임에서는 도달하지 못한다. */
(()=>{
const OLD={
 BJ_solo_1:'solo_mod_1',BJ_solo_er:'solo_mod_er',BJ_solo_2:'solo_mod_2',BJ_solo_3:'solo_mod_3',
 BJ_pb_0:'pb_mod_0',BJ_pb_1:'pb_mod_1',BJ_pb_2:'pb_mod_2',BJ_pb_3:'pb_mod_3',BJ_pb_4:'pb_mod_4',BJ_pb_5:'pb_mod_5',
 BJ_ev_caili:'ev_mod_caili',BJ_ev_neglect:'ev_mod_neglect',BJ_dyn_audit:'dyn_mod_audit',
 BJ_cult_baijiu:'cult_mod_baijiu',BJ_cult_421:'cult_mod_421',BJ_cult_996:'cult_mod_996',
 CA_solo_1:'solo_hist_1',CA_solo_2:'solo_hist_2',CA_solo_3:'solo_hist_3',CA_solo_4:'solo_hist_4',
 CA_pb_0:'pb_hist_0',CA_pb_1:'pb_hist_1',CA_pb_2:'pb_hist_2',CA_pb_3:'pb_hist_3',CA_pb_4:'pb_hist_4',CA_pb_5:'pb_hist_5',
 CA_ev_gate:'ev_hist_gate',CA_ev_neglect:'ev_hist_neglect',CA_dyn_impeach:'dyn_hist_impeach',
 CA_cult_wenjuan:'cult_hist_wenjuan',CA_cult_huxuan:'cult_hist_huxuan',CA_cult_fanzhen:'cult_hist_fanzhen'
};
const lastY=D=>{const l=(D.scenes||[]).map(x=>+x.y).filter(Boolean);return l.length?Math.max(...l):9999};
const apply=(key,Ds)=>{
 const evs=window.GameContract._new.filter(m=>m.key===key).flatMap(m=>m.events);
 Ds.filter(Boolean).forEach(D=>{
  const oldIds=new Set(evs.map(e=>OLD[e.id]).filter(Boolean));
  const oldById={};D.inter.forEach(e=>{if(oldIds.has(e.id))oldById[e.id]=e});
  D.inter=D.inter.filter(e=>!oldIds.has(e.id));
  const mx=lastY(D);
  evs.forEach(e=>{
   const o=oldById[OLD[e.id]];
   const n={...e};
   if(o&&key==='CA'){n.y0=o.y0;n.y1=o.y1}
   if(n.y0>mx)return;n.y1=Math.min(n.y1,mx);
   D.inter.push(n)})})};
apply('BJ',[G.modern]);
apply('CA',[G.hist,G.tang]);
})();

/* 장면 사이에 나오는 연도 고정 사건 (engine.js next 의 between) */
MODERN.inter.forEach(e=>{if(['BJ_tl_2021','BJ_tl_2022','BJ_tl_2022_dec','BJ_tl_2023'].includes(e.id))e.between=1});
