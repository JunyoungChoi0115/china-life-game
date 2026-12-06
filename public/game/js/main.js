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
/* ───────── 관리자 전용: 엔딩 / 세미엔딩 즉시 테스트 툴바 ───────── */
(()=>{
  const checkAdmin = () => !!(window.DEX && DEX.isAdmin && DEX.isAdmin()) || new URLSearchParams(location.search).get('admin') === '1';
  if (!checkAdmin()) return;

  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;bottom:14px;right:14px;z-index:9999;display:flex;gap:6px;background:rgba(20,20,25,0.88);padding:8px 10px;border-radius:8px;box-shadow:0 4px 12px rgba(0,0,0,0.3);backdrop-filter:blur(4px);';
  bar.innerHTML = `
    <span style="color:#aaa;font-size:11px;align-self:center;margin-right:4px;">ADMIN</span>
    <button type="button" id="adm-btn-semi" style="color:#fff;background:#374151;border:1px solid #4b5563;padding:5px 9px;border-radius:5px;font-size:12px;cursor:pointer;">전반부 세미엔딩</button>
    <button type="button" id="adm-btn-end" style="color:#fff;background:#b91c1c;border:1px solid #ef4444;padding:5px 9px;border-radius:5px;font-size:12px;cursor:pointer;font-weight:bold;">최종 엔딩</button>
  `;
  document.body.appendChild(bar);

  document.getElementById('adm-btn-semi').onclick = () => {
    if (typeof S === 'undefined' || !S || !S.D) return alert('먼저 시대를 선택해 게임을 시작한 뒤 눌러주세요.');
    if (!S.D.semi) return alert('현재 시대는 전반부 세미 엔딩이 없는 버전입니다.');
    if (typeof semiEnd === 'function') semiEnd();
    else alert('semiEnd 함수를 찾을 수 없습니다.');
  };

  document.getElementById('adm-btn-end').onclick = () => {
    if (typeof S === 'undefined' || !S || !S.D) return alert('먼저 시대를 선택해 게임을 시작한 뒤 눌러주세요.');
    if (typeof ending === 'function') ending();
    else alert('ending 함수를 찾을 수 없습니다.');
  };
})();
