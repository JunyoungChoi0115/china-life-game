/* ═══ expansions/ex2_8_codex.js · 인물 도감 ═══
   추가:  DEX.add({id:'EX_foo', n:['이름','名'], era:'modern', role:['역할','角色'], from:['출신','出身'], tags:['태그'], img:'foo', game:true})
          game:true 면 해당 시대 people 에도 넣는다(g 기본 'opp'). id 는 NS 접두사(EX_ 등) 사용.
   관리자 전용: ?admin=1 (끄기 ?admin=0) 또는 DEX.admin(true/false). 일반 플레이어는 버튼·패널·list/get/filter/open 모두 동작 안 함.
   조회:  DEX.list() · DEX.get(id) · DEX.filter({era, q, tag}) */
(()=>{
const ERAS={modern:['북표','北漂'],palace:['평성궁','平城宫'],tang:['장안','长安'],campus:['교정','校园']};
/* 대분류 → 소분류(시대 키). 고르는 값은 대분류 키 또는 시대 키 */
const GROUPS={g_modern:{t:['현대','现代'],eras:['modern','campus']},g_hist:{t:['시대극','时代剧'],eras:['palace','tang']}};
const custom=[],dups=[];
const isPair=v=>Array.isArray(v)&&v.length===2&&v.every(x=>typeof x==='string');
const demo=()=>({p:{g:'f'},f:new Set(),v:{},rel:{}}); /* 도감은 이름·역할·그림을 같은 가상 상태(여성 주인공)로 계산해 서로 어긋나지 않게 한다 */
const nameOf=(f,i)=>{try{const v=typeof f==='function'?f(demo()):f;return isPair(v)?v:[String(v&&v[0]||i),String(v&&v[1]||i)]}catch(e){return[i,i]}};
const add=o=>{
 if(!o||!o.id||custom.some(x=>x.id===o.id)){dups.push(o&&o.id);return false}
 const e={tags:[],from:null,img:'',...o};custom.push(e);
 if(e.game&&G[e.era]){const L=e.era==='tang'?[G.tang,G.hist]:[G[e.era]];
  L.filter(Boolean).forEach(D=>{if(!D.people.some(p=>p.id===e.id))D.people.push({id:e.id,img:e.img,n:e.n,g:e.g||'opp',role:e.role})})}
 return true};
const imgOf=v=>{try{const r=typeof v==='function'?v(demo()):v;return typeof r==='string'?r:''}catch(e){return''}};
const derived=()=>{const out=[];
 ['modern','campus','palace','tang'].forEach(k=>{const D=G[k];if(!D)return;const seen=new Set(custom.filter(x=>x.era===k).map(x=>x.id));D.people.forEach(p=>{if(seen.has(p.id))return;seen.add(p.id);
  out.push({id:p.id,n:nameOf(p.n,p.id),era:k,role:nameOf(p.role,''),from:null,tags:[],img:imgOf(p.img),derived:true})})});return out};
const AK='cnlife_admin';
const isAdmin=()=>{try{return localStorage.getItem(AK)==='1'}catch(e){return false}};
const setAdmin=on=>{try{on?localStorage.setItem(AK,'1'):localStorage.removeItem(AK)}catch(e){}const b=document.getElementById('dexbtn');if(b)b.hidden=!isAdmin();if(!isAdmin())close();return isAdmin()};
const all=()=>[...custom,...derived()];
const list=()=>isAdmin()?all():[];
const get=id=>isAdmin()?(all().find(x=>x.id===id)||null):null;
const filter=(f={})=>{const q=(f.q||'').trim().toLowerCase();
 const eras=GROUPS[f.era]?GROUPS[f.era].eras:f.era?[f.era]:null,once=new Set();
 return list().filter(x=>(!eras||eras.includes(x.era))&&(!f.tag||x.tags.includes(f.tag))&&
  (!q||[...x.n,...x.role,...(x.from||[]),...x.tags].join(' ').toLowerCase().includes(q)))
  /* 여러 소분류를 함께 볼 때, 이름까지 같은 인물은 한 번만 */
  .filter(x=>{const k=x.id+'|'+x.n[1];if(once.has(k))return false;once.add(k);return true})};
const pr=p=>`<span class="zh pr i" lang="zh">${esc(p[1])}</span><span class="ko pr i" lang="ko">${esc(p[0])}</span>`;
const miss=x=>!x.img?'img 없음':!HAS.has(x.img)?`IMGS 미등록: ${x.img}`:'';
const row=x=>`<div class="dxr">${x.img&&HAS.has(x.img)?`<img src="${IMGDIR}/${x.img}.jpg" alt="${esc(x.n[0])}" loading="lazy">`:`<img class="ph${isAdmin()?' adm':''}" data-ph="1" src="${window.IMG_PH||''}" alt="">`}<div><b>${pr(x.n)}</b><small>${ERAS[x.era]?pr(ERAS[x.era]):esc(x.era)}${x.role[0]?' · '+pr(x.role):''}${x.from?' · '+pr(x.from):''}</small>${isAdmin()&&miss(x)?`<small class="imgwarn">⚠ ${esc(miss(x))}</small>`:''}</div></div>`;
const $=id=>document.getElementById(id);
const paint=()=>{const L=filter({era:$('dx_era').value,q:$('dx_q').value});$('dx_list').innerHTML=L.length?L.map(row).join(''):'—'};
const open=()=>{if(!isAdmin())return;$('dexmask').classList.add('on');paint()},close=()=>$('dexmask').classList.remove('on');
const bind=()=>{const b=$('dexbtn');if(!b)return;
 try{const a=new URLSearchParams(location.search).get('admin');if(a==='1'||a==='0')setAdmin(a==='1')}catch(e){}
 b.hidden=!isAdmin();
 $('dx_era').innerHTML='<option value="">전체 全部</option>'+Object.entries(GROUPS).map(([g,{t,eras}])=>`<optgroup label="${t[0]} ${t[1]}"><option value="${g}">${t[0]} 전체 ${t[1]}全部</option>${eras.map(k=>`<option value="${k}">${ERAS[k][0]} ${ERAS[k][1]}</option>`).join('')}</optgroup>`).join('');
 b.onclick=open;$('dx_close').onclick=close;$('dx_era').onchange=$('dx_q').oninput=paint;
 $('dexmask').addEventListener('click',e=>{if(e.target.id==='dexmask')close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close()})};
window.DEX={ERAS,add,list,get,filter,open,close,bind,isAdmin,admin:setAdmin,custom:()=>custom.slice(),dups};
})();
