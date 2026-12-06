/* ═══ lives.js · 나의 인생 기록 — 완료한 인생 보관 · 보고서 · 업적 · 온라인 동기화 ═══
 * 새 저장 키 cnlife_lives_v1 · cnlife_auth_v1 만 쓴다. 기존 키(cnlife_save_v1 · cnlife_ends · cnlife_seen)는 읽기만 한다.
 * CLOUD(config.js)가 비어 있으면 온라인 기능은 꺼지고 기기 보관만 동작한다. */
const LIVES=(()=>{
const K='cnlife_lives_v1',AK='cnlife_auth_v1';
const read=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const list=()=>{const a=read(K,[]);return Array.isArray(a)?a.filter(r=>r&&r.id&&r.data):[]};
const uuid=()=>crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
/* 저장은 원문 글자로, 그릴 때 esc */
const raw=s=>String(s??'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&');
const pair=p=>{p=val(p,S);return p?[raw(tp(p[0],'ko')),raw(tp(p[1],'zh'))]:['','']};
const person=id=>S.D.people.find(p=>p.id===id);
const nameOf=id=>{const p=person(id);return p?pair(p.n):[id,id]};

/* ── 결말 시점 스냅샷 ── ending() 에서만 부른다 */
function snapshot(t,endKind){
  const last=[...S.log].reverse().find(l=>l.y&&!isNaN(+l.y));
  const K0=S.D.kinds||{},kind=endKind||['bad','mid','happy'].find(k=>(K0[k]||[]).includes(t[0]))||null;
  const O=S.D.origins.find(o=>o.id===S.p.o);
  return{v:1,id:S.lifeId||(S.lifeId=uuid()),t:Date.now(),data:{
    era:S.g,part2:!!S.part2,gameVersion:GAME_VERSION,
    name:[raw(S.nm[0]),raw(S.nm[1])],gender:S.p.g,origin:O?pair(O.n):null,
    year:last?+last.y:null,age:last?ageOf(last.y):null,
    stats:S.D.stats.map(([k,ko,zh])=>({k,ko,zh,v:S.v[k]})),
    ending:{id:(S.D.key||'x')+':'+t[0],title:pair(t),kind},
    part1Ending:S.p1end?pair(S.p1end[0]):null,
    partner:curP(S)?{id:curP(S),name:nameOf(curP(S))}:null,
    relations:S.D.people.filter((p,i,a)=>a.findIndex(q=>q.id===p.id)===i&&S.rel[p.id]&&S.rel[p.id].met).map(p=>{const r=S.rel[p.id],l=relLabel(p,r);return{id:p.id,name:pair(p.n),v:r.v,label:[l[2],l[1]],gone:!!r.gone,ex:!!(S.ex&&S.ex[p.id])}}),
    log:S.log.map(l=>({y:l.y,t:pair(l.t),c:pair(l.c),k:l.k||'',loc:l.loc?pair(l.loc):null,
      rc:(l.rc||[]).map(([id,a,b])=>({name:nameOf(id),from:a,to:b})),
      pc:l.pc!==undefined?{name:l.pc?nameOf(l.pc):null}:null})),
    fired:[...S.fired],flags:[...S.f]
  }};
}
function record(t,endKind){
  const r=snapshot(t,endKind),a=list();
  if(a.some(x=>x.id===r.id))return r.id;
  a.push(r);
  if(!write(K,a)){console.warn('인생 기록 저장 실패(저장 공간)');return null}
  sync();
  return r.id;
}

/* ── 업적: 기존 cnlife_ends · cnlife_seen 과 보관 기록으로 판정 (기준은 조정 가능) ── */
function achievements(){
  const E=read('cnlife_ends',{}),seen=Object.keys(read('cnlife_seen',{})).length;
  const got=new Set(Object.values(E).flat());
  const all=k=>[MODERN,HIST].flatMap(D=>(D.kinds||{})[k]||[]);
  const n=k=>all(k).filter(t=>got.has(t)).length;
  const total=['bad','mid','happy'].reduce((s,k)=>s+all(k).length,0),have=n('bad')+n('mid')+n('happy');
  const A=(id,name,cur,max)=>({id,name,cur:Math.min(cur,max),max,done:cur>=max});
  return[A('first_end','첫 번째 결말',have,1),A('happy','해피 엔딩을 만나다',n('happy'),1),A('three_kinds','배드·중도·해피 모두 보기',['bad','mid','happy'].filter(k=>n(k)).length,3),
    A('ends10','결말 10종 수집',have,10),A('ends_all','모든 결말 수집',have,total),A('choices100','선택지 100개 만나 보기',seen,100)];
}

/* ── 온라인 (Supabase REST · 이메일 링크 로그인) ── */
const on=()=>!!(CLOUD.url&&CLOUD.key);
let status='';
const session=()=>read(AK,null);
const req=(path,opt={},token)=>fetch(CLOUD.url+path,{...opt,headers:{apikey:CLOUD.key,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{}),...(opt.headers||{})}}).then(async r=>{const x=await r.text();if(!r.ok)throw new Error(r.status+' '+x.slice(0,200));return x?JSON.parse(x):null});
async function keep(j){const u=j.user||await req('/auth/v1/user',{},j.access_token);const s={access:j.access_token,refresh:j.refresh_token,exp:Date.now()+(+j.expires_in||3600)*1000,uid:u.id,email:u.email};write(AK,s);return s}
async function fresh(){const s=session();if(!s)return null;if(s.exp-Date.now()>60000)return s;
  return keep(await req('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:s.refresh})}))}
const login=email=>req('/auth/v1/otp?redirect_to='+encodeURIComponent(location.origin+location.pathname),{method:'POST',body:JSON.stringify({email,create_user:true})});
/* 메일 속 6자리 코드로 로그인(메일 보안 검사가 링크를 먼저 열어 만료시키는 경우의 대안) */
let pendingEmail='';
const verify=(email,token)=>req('/auth/v1/verify',{method:'POST',body:JSON.stringify({type:'email',email,token})});
const logout=()=>{try{localStorage.removeItem(AK)}catch(e){}status=''};
const toRow=(r,uid)=>{const d=r.data;return{user_id:uid,life_id:r.id,era:d.era,game_version:d.gameVersion,final_age:d.age,
  final_stats:d.stats,job:null,ending_id:d.ending.id,relations:{partner:d.partner,list:d.relations},events:{log:d.log,fired:d.fired,flags:d.flags},
  snapshot:d,completed_at:new Date(r.t).toISOString()}};
let busy=null;
function sync(){
  if(!on()||!session())return Promise.resolve();
  return busy||(busy=(async()=>{try{
    const s=await fresh();
    /* 다른 계정에 이미 올라간 기록은 올리지 않는다. 같은 (user_id, life_id) 는 서버가 무시한다 */
    const mine=list().filter(r=>!r.owner||r.owner===s.uid),up=mine.filter(r=>!r.owner);
    if(up.length)await req('/rest/v1/life_records?on_conflict=user_id,life_id',{method:'POST',headers:{Prefer:'resolution=ignore-duplicates,return=minimal'},body:JSON.stringify(up.map(r=>toRow(r,s.uid)))},s.access);
    const rows=await req('/rest/v1/life_records?select=life_id,snapshot,completed_at,is_public&user_id=eq.'+s.uid+'&order=completed_at',{},s.access);
    const a=list(),by=new Map(a.map(r=>[r.id,r]));
    for(const row of rows){const r=by.get(row.life_id);
      if(r){if(!r.owner||r.owner===s.uid){r.owner=s.uid;r.pub=row.is_public}}
      else a.push({v:1,id:row.life_id,t:Date.parse(row.completed_at),owner:s.uid,pub:row.is_public,data:row.snapshot})}
    write(K,a);status='동기화됨';
  }catch(e){console.warn(e);status='동기화 실패 · 기록은 이 기기에 남아 있어요'}finally{busy=null}})());
}
async function setPublic(id,pub){const s=await fresh();
  await req('/rest/v1/life_records?user_id=eq.'+s.uid+'&life_id=eq.'+encodeURIComponent(id),{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({is_public:pub})},s.access);
  const a=list();a.forEach(r=>{if(r.id===id)r.pub=pub});write(K,a)}

/* ── 화면 ── */
const ERA={modern:'현대극',hist:'시대극',palace:'평성궁',tang:'장안',campus:'교정'};
const KIND={bad:'배드 엔딩',mid:'중도 엔딩',happy:'해피 엔딩'};
const $=id=>document.getElementById(id);
const T=p=>p?`${esc(p[1])} <small>${esc(p[0])}</small>`:'';
const day=t=>new Date(t).toLocaleDateString('ko-KR');
const show_=html=>{$('lv_body').innerHTML=html;$('lvbox').scrollTop=0;$('lvmask').classList.add('on')};
function cloudHTML(){
  if(!on())return '<p class="lvm">온라인 저장은 아직 연결되지 않았어요. 기록은 이 기기에 보관됩니다.</p>';
  const s=session();
  return s?`<p class="lvm">${esc(s.email)} · ${esc(status||'로그인됨')}</p><div class="lvr"><button type="button" data-a="sync">지금 동기화</button><button type="button" data-a="logout">로그아웃</button></div>`
    :pendingEmail?`<form class="lvr" id="lv_code"><input inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,10}" maxlength="10" required placeholder="메일의 인증 코드" aria-label="인증 코드"><button type="submit">코드로 로그인</button></form><p class="lvm" id="lv_msg">${esc(pendingEmail)}로 보냈어요. 메일에 코드가 있으면 입력하고, 링크를 열어도 됩니다.</p><div class="lvr"><button type="button" data-a="again">다른 이메일로</button></div>`
    :`<form class="lvr" id="lv_login"><input type="email" required placeholder="이메일" aria-label="이메일"><button type="submit">로그인 링크 받기</button></form><p class="lvm" id="lv_msg">${esc(status||'로그인하면 완료한 인생이 서버에도 보관됩니다.')}</p>`;
}
function home_(){
  const a=list().sort((x,y)=>y.t-x.t);
  show_(`${cloudHTML()}<h4>보관한 인생 ${a.length}</h4>${a.length?a.map(r=>{const d=r.data;return `<button type="button" class="lvi" data-id="${esc(r.id)}"><b>${esc(d.name[1])} · ${T(d.ending.title)}</b><span>${ERA[d.era]||esc(d.era)} · ${d.age??'?'}세 · ${day(r.t)}</span></button>`}).join(''):'<p class="lvm">아직 완료한 인생이 없어요. 결말까지 가면 여기에 쌓입니다.</p>'}
   <h4>업적</h4><ul class="lva">${achievements().map(x=>`<li class="${x.done?'ok':''}">${x.done?'★':'☆'} ${x.name} <small>${x.cur}/${x.max}</small></li>`).join('')}</ul>`);
}
function detail(id){
  const r=list().find(x=>x.id===id);if(!r)return home_();
  const d=r.data,s=session();
  show_(`<div class="lvr"><button type="button" data-a="back">← 목록</button></div>
   <h4>${esc(d.name[1])} <small>${esc(d.name[0])}</small></h4>
   <p><b>${T(d.ending.title)}</b> ${KIND[d.ending.kind]||''}${d.part1Ending?`<br>1부 결말: ${T(d.part1Ending)}`:''}</p>
   <p class="lvm">${ERA[d.era]||esc(d.era)}${d.origin?' · '+esc(d.origin[0]):''} · ${d.year??'?'}년 · ${d.age??'?'}세 · ${day(r.t)} 완료</p>
   <div class="lvs">${d.stats.map(x=>`<span>${esc(x.ko)} <b>${+x.v}</b></span>`).join('')}</div>
   <h4>인물 관계</h4><p class="lvm">${d.partner?'결말 때 연인: '+esc(d.partner.name[0]):'결말 때 연인 없음'}</p>
   <ul>${d.relations.map(p=>`<li>${T(p.name)} — ${esc(p.label[0])}${p.ex?' (전 연인)':''}${p.gone?' (사망)':''}</li>`).join('')}</ul>
   <h4>인생 연대기</h4><ol class="lvt">${d.log.map(l=>`<li><b>${esc(l.y)}</b> ${T(l.t)}<div>선택: ${esc(l.c[0])}</div>${l.pc?`<div class="lvc">♥ ${l.pc.name?esc(l.pc.name[0])+'와(과) 연인이 됨':'연인 관계가 끝남'}</div>`:''}${(l.rc||[]).map(c=>`<div class="lvc">${esc(c.name[0])}: ${esc(c.from[2])} → ${esc(c.to[2])}</div>`).join('')}</li>`).join('')}</ol>
   ${on()&&s&&r.owner===s.uid?`<label class="lvr"><input type="checkbox" data-pub="${esc(r.id)}" ${r.pub?'checked':''}> 이 인생 기록 공개하기</label>`:''}`);
}
function bind(){
  const m=$('lvmask'),b=$('lvbtn');if(!m||!b)return;
  b.onclick=()=>{home_();sync().then(()=>{if(m.classList.contains('on')&&$('lv_body').querySelector('.lva'))home_()})};
  $('lv_close').onclick=()=>m.classList.remove('on');
  m.addEventListener('click',e=>{if(e.target===m)return m.classList.remove('on');
    const x=e.target.closest('[data-id],[data-a]');if(!x)return;
    if(x.dataset.id)detail(x.dataset.id);else if(x.dataset.a==='back')home_();else if(x.dataset.a==='logout'){logout();home_()}else if(x.dataset.a==='again'){pendingEmail='';home_()}else if(x.dataset.a==='sync')sync().then(home_)});
  m.addEventListener('submit',e=>{e.preventDefault();const msg=$('lv_msg'),v=e.target.querySelector('input').value.trim();
    if(e.target.id==='lv_code'){msg.textContent='확인 중…';
      return verify(pendingEmail,v).then(j=>keep(j)).then(()=>{pendingEmail='';return sync()}).then(home_,()=>msg.textContent='코드가 맞지 않거나 만료됐어요. 새 코드를 받아 다시 해 주세요.')}
    msg.textContent='보내는 중…';
    login(v).then(()=>{pendingEmail=v;home_()},()=>msg.textContent='메일을 보내지 못했어요. 잠시 뒤 다시 해 주세요.')});
  m.addEventListener('change',e=>{const c=e.target,id=c.dataset.pub;if(id)setPublic(id,c.checked).catch(()=>{c.checked=!c.checked;alert('공개 설정을 바꾸지 못했어요.')})});
  /* 메일 링크로 돌아온 경우 */
  if(on()&&/access_token=/.test(location.hash)){const p=new URLSearchParams(location.hash.slice(1));history.replaceState(null,'',location.pathname+location.search);
    keep(Object.fromEntries(p)).then(sync).catch(()=>{status='로그인에 실패했어요'})}
  else if(on()&&/error_code=/.test(location.hash)){const p=new URLSearchParams(location.hash.slice(1));history.replaceState(null,'',location.pathname+location.search);
    status=p.get('error_code')==='otp_expired'?'메일 링크가 만료됐거나 이미 열렸어요(메일 보안 검사가 먼저 열었을 수 있어요). 이메일을 다시 넣고, 메일의 코드로 로그인해 보세요.':'로그인에 실패했어요. 다시 시도해 주세요.';
    $('lvmask')&&home_()}
  else sync();
}
return{record,list,achievements,sync,bind,open:detail};
})();
