/* ═══ settings.js · 설정 패널 ═══ */
/* ===== SETTINGS PANEL ===== */
(()=>{
const K='cnlife_prefs',R=document.documentElement;
let P={fs:'1',theme:'auto',motion:'0',gloss:'1'};
try{Object.assign(P,JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(P))}catch(e){}};
let ms=document.getElementById('cnl_motion');if(!ms){ms=document.createElement('style');ms.id='cnl_motion';document.head.appendChild(ms)}
function apply(){
 document.body.style.zoom=P.fs==='1'?'':P.fs;
 if(P.theme==='auto')R.removeAttribute('data-theme');else R.setAttribute('data-theme',P.theme);
 ms.textContent=P.motion==='1'?'*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}':'';
}
apply();
const $=id=>document.getElementById(id),mask=$('setmask');
const open=()=>{$('s_lang').value=kobtn.dataset.m||'kb';$('s_fs').value=P.fs;$('s_theme').value=P.theme;$('s_style').value=STYLE;$('s_motion').value=P.motion;$('s_gloss').value=P.gloss;{const ar=$('s_admrow'),can=!!(window.DEX&&DEX.canAdmin&&DEX.canAdmin());if(ar){ar.style.display=can?'':'none';if(can)$('s_admin').value=DEX.isAdmin()?'1':'0'}}mask.classList.add('on')};
const close=()=>mask.classList.remove('on');
$('setbtn').onclick=open;$('s_close').onclick=close;
mask.addEventListener('click',e=>{if(e.target===mask)close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
$('s_lang').onchange=e=>setLang(e.target.value);
$('s_fs').onchange=e=>{P.fs=e.target.value;save();apply()};
$('s_theme').onchange=e=>{P.theme=e.target.value;save();apply()};
$('s_gloss').onchange=e=>{P.gloss=e.target.value;save();if(window.STUDY)STUDY.refresh()};
$('s_admin').onchange=e=>{if(!(window.DEX&&DEX.canAdmin&&DEX.canAdmin())){e.target.value='0';return}DEX.admin(e.target.value==='1');if(window.DEX&&DEX.bind)DEX.bind()};
$('s_motion').onchange=e=>{P.motion=e.target.value;save();apply()};
$('s_style').onchange=e=>{try{localStorage.setItem('cnlife_style',e.target.value)}catch(_){}const u=new URL(location.href);u.searchParams.set('style',e.target.value);location.href=u.toString()};
$('s_rs').onclick=()=>{if(confirm('진행 중인 저장을 삭제할까요?')){clearSave();location.reload()}};
$('s_re').onclick=()=>{if(confirm('결말 수집 기록을 초기화하고 보관한 인생도 모두 삭제할까요? 되돌릴 수 없어요.')){try{['cnlife_ends','cnlife_seen','cnlife_last'].forEach(k=>localStorage.removeItem(k))}catch(e){}LIVES.removeAll().finally(()=>{try{localStorage.removeItem('cnlife_achievement_unlocks_v1')}catch(e){}location.reload()})}};
})();
