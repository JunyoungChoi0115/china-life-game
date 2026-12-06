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
/* ───────── 로그인 / 클라우드 동기화 진입점 눈에 띄게 배치 ───────── */
(()=>{
  const lvBtn = document.getElementById('lvbtn');
  const readAuth = () => { try { return JSON.parse(localStorage.getItem('cnlife_auth_v1')); } catch(e) { return null; } };

  // 1. 상단 버튼 텍스트에 로그인 상태 직관적으로 표시
  const updateHeaderBtn = () => {
    if (!lvBtn) return;
    const s = readAuth();
    lvBtn.textContent = s && s.email ? `👤 ${s.email.split('@')[0]} · 기록` : '🔑 로그인 · 인생 기록';
  };
  updateHeaderBtn();

  // 2. 첫 화면(hero0) 아래에 로그인/기록 보관 배너 삽입
  const injectLoginBanner = () => {
    const hero = document.querySelector('#app .hero0');
    if (!hero || document.getElementById('home-auth-bar')) return;

    const s = readAuth();
    const bar = document.createElement('div');
    bar.id = 'home-auth-bar';
    bar.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;background:var(--card);border:1.5px solid var(--line);border-radius:16px;padding:12px 16px;margin:0 0 18px;';

    if (s && s.email) {
      bar.innerHTML = `
        <div style="font-size:14px;line-height:1.5;">
          <b>☁ 클라우드 동기화 연결됨</b> <span style="color:var(--mute);">(${s.email})</span>
          <div style="font-size:12.5px;color:var(--mute);">완료한 인생 연대기와 수집한 결말이 서버에 자동 보관됩니다.</div>
        </div>
        <button type="button" id="home-auth-btn" class="btn ghost" style="margin:0;min-height:38px;padding:6px 14px;font-size:13.5px;">내 인생 기록 보기</button>
      `;
    } else {
      bar.innerHTML = `
        <div style="font-size:14px;line-height:1.5;">
          <b>🔑 로그인하고 내 인생 기록 보관하기</b>
          <div style="font-size:12.5px;color:var(--mute);">비로그인으로도 플레이 가능하지만, 이메일로 로그인하면 기기가 바뀌어도 엔딩 도감과 연대기가 유지됩니다.</div>
        </div>
        <button type="button" id="home-auth-btn" class="btn" style="margin:0;min-height:38px;padding:6px 16px;font-size:13.5px;">이메일 로그인</button>
      `;
    }

    hero.insertAdjacentElement('afterend', bar);
    document.getElementById('home-auth-btn').onclick = () => {
      if (lvBtn) lvBtn.click();
    };
  };

  // 화면 전환 시 첫 화면이 그려질 때마다 배너 유지 및 상태 갱신
  const app = document.getElementById('app');
  if (app) {
    new MutationObserver(() => {
      injectLoginBanner();
      updateHeaderBtn();
    }).observe(app, { childList: true });
  }
  injectLoginBanner();
})();
