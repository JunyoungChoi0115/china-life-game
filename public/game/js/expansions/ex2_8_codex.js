/* ═══ expansions/ex2_8_codex.js · 인물 도감 ═══
   추가:  DEX.add({id:'EX_foo', n:['이름','名'], era:'modern', role:['역할','角色'], from:['출신','出身'], tags:['태그'], img:'foo', game:true})
          game:true 면 해당 시대 people 에도 넣는다(g 기본 'opp'). id 는 NS 접두사(EX_ 등) 사용.
   관리자 전용: ?admin=1 (끄기 ?admin=0) 또는 DEX.admin(true/false). 일반 플레이어는 버튼·패널·list/get/filter/open 모두 동작 안 함.
   조회:  DEX.list() · DEX.get(id) · DEX.filter({era, q, tag}) */
(()=>{
const ERAS={modern:['현대 · 북표','现代 · 北漂'],palace:['평성궁','平城宫'],tang:['장안','长安'],campus:['교정','校园']};
const custom=[],dups=[];
const isPair=v=>Array.isArray(v)&&v.length===2&&v.every(x=>typeof x==='string');
const nameOf=(f,i)=>{try{const v=typeof f==='function'?f({p:{g:'f'},f:new Set()}):f;return isPair(v)?v:[String(v&&v[0]||i),String(v&&v[1]||i)]}catch(e){return[i,i]}};
const add=o=>{
 if(!o||!o.id||custom.some(x=>x.id===o.id)){dups.push(o&&o.id);return false}
 const e={tags:[],from:null,img:'',...o};custom.push(e);
 if(e.game&&G[e.era]){const L=e.era==='tang'?[G.tang,G.hist]:[G[e.era]];
  L.filter(Boolean).forEach(D=>{if(!D.people.some(p=>p.id===e.id))D.people.push({id:e.id,img:e.img,n:e.n,g:e.g||'opp',role:e.role})})}
 return true};
const imgOf=v=>{try{const r=typeof v==='function'?v(typeof S!=='undefined'&&S?S:{p:{g:'f'},f:new Set(),v:{},rel:{}}):v;return typeof r==='string'?r:''}catch(e){return''}};
const derived=()=>{const seen=new Set(custom.map(x=>x.id)),out=[];
 ['modern','palace','tang','campus'].forEach(k=>{const D=G[k];if(!D)return;D.people.forEach(p=>{if(seen.has(p.id))return;seen.add(p.id);
  out.push({id:p.id,n:nameOf(p.n,p.id),era:k,role:nameOf(p.role,''),from:null,tags:[],img:imgOf(p.img),derived:true})})});return out};
const AK='cnlife_admin';
const isAdmin=()=>{try{return localStorage.getItem(AK)==='1'}catch(e){return false}};
const setAdmin=on=>{try{on?localStorage.setItem(AK,'1'):localStorage.removeItem(AK)}catch(e){}const b=document.getElementById('dexbtn');if(b)b.hidden=!isAdmin();if(!isAdmin())close();return isAdmin()};
const all=()=>[...custom,...derived()];
const list=()=>isAdmin()?all():[];
const get=id=>isAdmin()?(all().find(x=>x.id===id)||null):null;
const filter=(f={})=>{const q=(f.q||'').trim().toLowerCase();
 return list().filter(x=>(!f.era||x.era===f.era)&&(!f.tag||x.tags.includes(f.tag))&&
  (!q||[...x.n,...x.role,...(x.from||[]),...x.tags].join(' ').toLowerCase().includes(q)))};
const pr=p=>`<span class="zh pr i" lang="zh">${esc(p[1])}</span><span class="ko pr i" lang="ko">${esc(p[0])}</span>`;
const miss=x=>!x.img?'img 없음':!HAS.has(x.img)?`IMGS 미등록: ${x.img}`:'';
const row=x=>`<div class="dxr">${x.img&&HAS.has(x.img)?`<img src="${IMGDIR}/${x.img}.jpg" alt="${esc(x.n[0])}" loading="lazy">`:`<img class="ph${isAdmin()?' adm':''}" data-ph="1" src="${window.IMG_PH||''}" alt="">`}<div><b>${pr(x.n)}</b><small>${ERAS[x.era]?pr(ERAS[x.era]):esc(x.era)}${x.role[0]?' · '+pr(x.role):''}${x.from?' · '+pr(x.from):''}</small>${isAdmin()&&miss(x)?`<small class="imgwarn">⚠ ${esc(miss(x))}</small>`:''}</div></div>`;
const $=id=>document.getElementById(id);
const paint=()=>{const L=filter({era:$('dx_era').value,q:$('dx_q').value});$('dx_list').innerHTML=L.length?L.map(row).join(''):'—'};
const open=()=>{if(!isAdmin())return;$('dexmask').classList.add('on');paint()},close=()=>$('dexmask').classList.remove('on');
const bind=()=>{const b=$('dexbtn');if(!b)return;
 try{const a=new URLSearchParams(location.search).get('admin');if(a==='1'||a==='0')setAdmin(a==='1')}catch(e){}
 b.hidden=!isAdmin();
 $('dx_era').innerHTML='<option value="">전체 全部</option>'+Object.entries(ERAS).map(([k,v])=>`<option value="${k}">${v[0]} ${v[1]}</option>`).join('');
 b.onclick=open;$('dx_close').onclick=close;$('dx_era').onchange=$('dx_q').oninput=paint;
 $('dexmask').addEventListener('click',e=>{if(e.target.id==='dexmask')close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close()})};
window.DEX={ERAS,add,list,get,filter,open,close,bind,isAdmin,admin:setAdmin,custom:()=>custom.slice(),dups};
})();
