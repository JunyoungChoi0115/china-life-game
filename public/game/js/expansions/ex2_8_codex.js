/* ═══ expansions/ex2_8_codex.js · 인물 도감 ═══
   추가:  DEX.add({id:'EX_foo', n:['이름','名'], era:'modern', role:['역할','角色'], from:['출신','出身'], tags:['태그'], img:'foo', game:true})
          game:true 면 해당 시대 people 에도 넣는다(g 기본 'opp'). id 는 NS 접두사(EX_ 등) 사용.
   관리자 전용: 개발자 도구에서 DEX.admin(true/false)로 활성화.
일반 플레이어는 버튼·패널·list/get/filter/open 모두 동작 안 함.
   조회:  DEX.list() · DEX.get(id) · DEX.filter({era, q, tag}) */
(()=>{
const ERAS={modern:['북표','北漂'],palace:['평성궁','平城宫'],tang:['장안','长安'],campus:['교정','校园']};
/* 대분류 → 소분류(시대 키). 고르는 값은 대분류 키 또는 시대 키 */
const GROUPS={g_modern:{t:['현대','现代'],eras:['modern','campus']},g_hist:{t:['시대극','时代剧'],eras:['palace','tang']}};
const custom=[],dups=[];
const isPair=v=>Array.isArray(v)&&v.length===2&&v.every(x=>typeof x==='string');
const demo=(g='f')=>({p:{g},f:new Set(),v:{},rel:{},log:[],i:-1,D:{scenes:[]}}); /* 도감은 이름·역할·그림을 같은 가상 상태(여성 주인공)로 계산해 서로 어긋나지 않게 한다 */
const nameOf=(f,i,g)=>{try{const v=typeof f==='function'?f(demo(g)):f;return isPair(v)?v:[String(v&&v[0]||i),String(v&&v[1]||i)]}catch(e){return[i,i]}};
const add=o=>{
 if(!o||!o.id||custom.some(x=>x.id===o.id)){dups.push(o&&o.id);return false}
 const e={tags:[],from:null,img:'',...o};custom.push(e);
 if(e.game&&G[e.era]){const L=e.era==='tang'?[G.tang,G.hist]:[G[e.era]];
  L.filter(Boolean).forEach(D=>{if(!D.people.some(p=>p.id===e.id))D.people.push({id:e.id,img:e.img,n:e.n,g:e.g||'opp',role:e.role})})}
 return true};
const imgOf=(v,g)=>{try{const r=typeof v==='function'?v(demo(g)):v;return typeof r==='string'?r:''}catch(e){return''}};
const derived=()=>{const out=[];
 ['modern','campus','palace','tang'].forEach(k=>{const D=G[k];if(!D)return;const seen=new Set(custom.filter(x=>x.era===k).map(x=>x.id));D.people.forEach(p=>{if(seen.has(p.id))return;seen.add(p.id);
  const f=nameOf(p.n,p.id,'f');
  out.push({id:p.id,n:f,era:k,role:nameOf(p.role,''),from:null,tags:[],img:imgOf(p.img),derived:true});
  /* 주인공 성별에 따라 이름이 바뀌는 인물(예: 청처↔바이루)은 남성 주인공 쪽 인물도 따로 올린다 */
  const m=nameOf(p.n,p.id,'m');
  if(m[1]!==f[1]&&!seen.has(p.id+'@m')){seen.add(p.id+'@m');out.push({id:p.id+'@m',n:m,era:k,role:nameOf(p.role,'','m'),from:null,tags:[],img:imgOf(p.img,'m'),derived:true})}
  })});return out};
const AK='cnlife_admin';
/* 관리자 기능은 이 계정으로 로그인했을 때만 켤 수 있다(브라우저 안의 확인이라 보안 장치는 아니고, 일반 플레이어에게 안 보이게 하는 용도) */
const ADMIN_EMAIL='sjycch@gmail.com';
const canAdmin=()=>{try{const e=typeof LIVES!=='undefined'&&LIVES.email&&LIVES.email();return !!e&&String(e).trim().toLowerCase()===ADMIN_EMAIL}catch(e){return false}};
const isAdmin=()=>{try{return localStorage.getItem(AK)==='1'&&canAdmin()}catch(e){return false}};
const setAdmin=on=>{if(on&&!canAdmin())return false;try{on?localStorage.setItem(AK,'1'):localStorage.removeItem(AK)}catch(e){}const b=document.getElementById('dexbtn');if(b)b.hidden=!isAdmin();if(!isAdmin())close();if(isAdmin()){window.admMount&&admMount()}else{window.admUnmount&&admUnmount()}return isAdmin()};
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
b.hidden=!isAdmin();
 $('dx_era').innerHTML='<option value="">전체 全部</option>'+Object.entries(GROUPS).map(([g,{t,eras}])=>`<optgroup label="${t[0]} ${t[1]}"><option value="${g}">${t[0]} 전체 ${t[1]}全部</option>${eras.map(k=>`<option value="${k}">${ERAS[k][0]} ${ERAS[k][1]}</option>`).join('')}</optgroup>`).join('');
 b.onclick=open;$('dx_close').onclick=close;$('dx_era').onchange=$('dx_q').oninput=paint;
 $('dexmask').addEventListener('click',e=>{if(e.target.id==='dexmask')close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close()})};
window.DEX={ERAS,add,list,get,filter,open,close,bind,isAdmin,canAdmin,admin:setAdmin,custom:()=>custom.slice(),dups};
})();
