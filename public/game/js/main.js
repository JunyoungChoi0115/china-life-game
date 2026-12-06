/* ═══ main.js · 시작 — 모든 파일을 읽은 뒤 첫 화면을 그린다 ═══ */
/* 이미지 확대 모달 · 로드 실패 대체(플레이스홀더) — 경고 문구는 관리자(DEX.isAdmin)에게만 */
(()=>{
const PH='data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#cfd4dc"/><circle cx="50" cy="38" r="17" fill="#9aa3b0"/><path d="M16 96c4-26 20-36 34-36s30 10 34 36z" fill="#9aa3b0"/></svg>');
const adm=()=>!!(window.DEX&&DEX.isAdmin&&DEX.isAdmin());
const zoom=document.getElementById('imgzoom'),zi=zoom&&zoom.querySelector('img'),zs=zoom&&zoom.querySelector('small');
document.addEventListener('click',e=>{const t=e.target;
 if(zoom&&zoom.classList.contains('on')){zoom.classList.remove('on');return}
 if(t.tagName==='IMG'&&!t.classList.contains('ph')&&(t.classList.contains('av')||t.closest('.dxr'))){zi.src=t.src;zs.textContent=t.alt||'';zoom.classList.add('on')}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&zoom)zoom.classList.remove('on')});
document.addEventListener('error',e=>{const t=e.target;
 if(!t||t.tagName!=='IMG'||t.dataset.ph||!(t.classList.contains('av')||t.closest('.dxr')))return;
 const key=(t.getAttribute('src')||'').split('/').pop().replace(/\.jpg$/,'');
 const reg=((typeof IMGS!=='undefined'?IMGS:{})[typeof STYLE!=='undefined'?STYLE:'']||[]).includes(key);
 t.dataset.ph='1';t.classList.add('ph');t.src=PH;
 if(adm()){t.classList.add('adm');const w=`⚠ ${key}.jpg — ${reg?'파일 없음(404)':'IMGS 미등록'}`;t.title=w;
  const d=t.closest('.dxr');if(d&&d.lastElementChild&&!d.querySelector('.imgwarn')){const s=document.createElement('small');s.className='imgwarn';s.textContent=w;d.lastElementChild.appendChild(s)}}
},true);
window.IMG_PH=PH;
})();
if(window.DEX)DEX.bind();
if(window.STUDY)STUDY.bind();
LIVES.bind();
pick();

