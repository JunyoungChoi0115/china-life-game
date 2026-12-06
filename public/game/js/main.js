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
  bar.style.cssText = 'position:fixed;bottom:14px;right:14px;z-index:9999;display:flex;flex-wrap:wrap;align-items:center;gap:6px;background:rgba(20,20,25,0.92);padding:8px 10px;border-radius:8px;box-shadow:0 4px 12px rgba(0,0,0,0.35);backdrop-filter:blur(4px);max-width:92vw;';
  bar.innerHTML = `
    <span style="color:#aaa;font-size:11px;margin-right:2px;">ADMIN</span>
    <select id="adm-end-select" style="background:#1f2937;color:#f3f4f6;border:1px solid #4b5563;padding:4px 6px;border-radius:5px;font-size:12px;max-width:190px;">
      <option value="">-- 특정 엔딩 선택 --</option>
    </select>
    <button type="button" id="adm-btn-jump" style="color:#fff;background:#0d9488;border:1px solid #14b8a6;padding:5px 8px;border-radius:5px;font-size:12px;cursor:pointer;">선택 이동</button>
    <button type="button" id="adm-btn-semi" style="color:#fff;background:#374151;border:1px solid #4b5563;padding:5px 8px;border-radius:5px;font-size:12px;cursor:pointer;">판정 세미</button>
    <button type="button" id="adm-btn-end" style="color:#fff;background:#b91c1c;border:1px solid #ef4444;padding:5px 8px;border-radius:5px;font-size:12px;cursor:pointer;font-weight:bold;">판정 엔딩</button>
  `;
  document.body.appendChild(bar);

  const sel = document.getElementById('adm-end-select');
  let lastD = null;
  let cachedList = { semi: [], end: [], trueman: null };

  // 배열이든 객체든 안전하게 엔딩 배열로 변환하는 헬퍼
  const toList = (raw) => {
    if (!raw) return [];
    if (Array.isArray(raw)) return raw;
    if (typeof raw === 'object') {
      // { endings: [...] } 또는 { list: [...] } 형태로 감싸진 경우 처리
      if (Array.isArray(raw.endings)) return raw.endings;
      if (Array.isArray(raw.list)) return raw.list;
      return Object.values(raw).filter(v => v && typeof v === 'object');
    }
    return [];
  };

  // 현재 시대(S.D)에 맞춰 엔딩 목록 자동 갱신
// 현재 시대(S.D)에 맞춰 엔딩 목록 자동 갱신
  const syncEndings = () => {
    const D = (typeof S !== 'undefined' && S && S.D) ? S.D : null;
    if (D === lastD) return;
    lastD = D;
    sel.innerHTML = '<option value="">-- 특정 엔딩 선택 --</option>';
    cachedList = { semi: [], end: [], trueman: null };
    if (!D) return;

    // 1. 전반부 세미 엔딩 추출
    const semis = toList(D.semi_endings || D.semi);

    // 2. 최종 엔딩 추출 (다양한 키 이름 대응)
    let rawEnds = D.endings || D.ends || D.final_endings || D.ending_list;
    if (!rawEnds) {
      const endKey = Object.keys(D).find(k => /end/i.test(k) && !/semi|trueman/i.test(k));
      if (endKey) rawEnds = D[endKey];
    }
    const ends = toList(rawEnds);

    // 3. 히든(트루먼) 엔딩 추출
    const truemanKey = Object.keys(D).find(k => /trueman|hidden/i.test(k));
    const trueman = D.trueman_ending || D.trueman || (truemanKey ? D[truemanKey] : null);

    cachedList = { semi: semis, end: ends, trueman };

    semis.forEach((e, i) => {
      const opt = document.createElement('option');
      opt.value = `semi:${i}`;
      opt.textContent = `[전반부] ${e.t_ko || e.t || e.title || e.id || ('세미 #' + (i + 1))}`;
      sel.appendChild(opt);
    });
    ends.forEach((e, i) => {
      const opt = document.createElement('option');
      opt.value = `end:${i}`;
      opt.textContent = `[최종] ${e.t_ko || e.t || e.title || e.id || ('엔딩 #' + (i + 1))}`;
      sel.appendChild(opt);
    });
    if (trueman && typeof trueman === 'object') {
      const opt = document.createElement('option');
      opt.value = `trueman:0`;
      opt.textContent = `[히든] ${trueman.t_ko || trueman.t || trueman.title || trueman.id || '트루먼 엔딩'}`;
      sel.appendChild(opt);
    }
  };

  setInterval(syncEndings, 800);
  syncEndings();

  // 1) 드롭다운에서 고른 특정 엔딩으로 즉시 점프
  document.getElementById('adm-btn-jump').onclick = () => {
    if (typeof S === 'undefined' || !S || !S.D) return alert('먼저 시대를 선택해 게임을 시작한 뒤 눌러주세요.');
    if (!sel.value) return alert('이동할 엔딩을 목록에서 선택해주세요.');

    const [type, idxStr] = sel.value.split(':');
    const idx = Number(idxStr);
    const D = S.D;

    if (type === 'semi') {
      const target = cachedList.semi[idx];
      if (!target) return;
      if (!D.semi && D.semi_endings) D.semi = D.semi_endings;
      if (typeof semiEnd === 'function') semiEnd(target);
      else alert('semiEnd 함수를 찾을 수 없습니다.');
    } else {
      const target = type === 'trueman' ? cachedList.trueman : cachedList.end[idx];
      if (!target) return;
      if (!D.ends && D.endings) D.ends = D.endings;
      if (typeof ending === 'function') ending(target);
      else alert('ending 함수를 찾을 수 없습니다.');
    }
  };

  // 2) 기존 스탯 판정 기반 세미엔딩 테스트
  document.getElementById('adm-btn-semi').onclick = () => {
    if (typeof S === 'undefined' || !S || !S.D) return alert('먼저 시대를 선택해 게임을 시작한 뒤 눌러주세요.');
    if (!S.D.semi && S.D.semi_endings) S.D.semi = S.D.semi_endings;
    if (!S.D.semi) return alert('현재 시대는 전반부 세미 엔딩이 없는 버전입니다.');
    if (typeof semiEnd === 'function') semiEnd();
    else alert('semiEnd 함수를 찾을 수 없습니다.');
  };

  // 3) 기존 스탯 판정 기반 최종엔딩 테스트
  document.getElementById('adm-btn-end').onclick = () => {
    if (typeof S === 'undefined' || !S || !S.D) return alert('먼저 시대를 선택해 게임을 시작한 뒤 눌러주세요.');
    if (!S.D.ends && S.D.endings) S.D.ends = S.D.endings;
    if (typeof ending === 'function') ending();
    else alert('ending 함수를 찾을 수 없습니다.');
  };
})();

  setInterval(syncEndings, 800);
  syncEndings();

  // 1) 드롭다운에서 고른 특정 엔딩으로 즉시 점프
  document.getElementById('adm-btn-jump').onclick = () => {
    if (typeof S === 'undefined' || !S || !S.D) return alert('먼저 시대를 선택해 게임을 시작한 뒤 눌러주세요.');
    if (!sel.value) return alert('이동할 엔딩을 목록에서 선택해주세요.');

    const [type, idxStr] = sel.value.split(':');
    const idx = Number(idxStr);
    const D = S.D;

    if (type === 'semi') {
      const target = cachedList.semi[idx];
      if (!target) return;
      if (!D.semi && D.semi_endings) D.semi = D.semi_endings;
      if (typeof semiEnd === 'function') semiEnd(target);
      else alert('semiEnd 함수를 찾을 수 없습니다.');
    } else {
      const target = type === 'trueman' ? cachedList.trueman : cachedList.end[idx];
      if (!target) return;
      if (!D.ends && D.endings) D.ends = D.endings;
      if (typeof ending === 'function') ending(target);
      else alert('ending 함수를 찾을 수 없습니다.');
    }
  };

  // 2) 기존 스탯 판정 기반 세미엔딩 테스트
  document.getElementById('adm-btn-semi').onclick = () => {
    if (typeof S === 'undefined' || !S || !S.D) return alert('먼저 시대를 선택해 게임을 시작한 뒤 눌러주세요.');
    if (!S.D.semi && S.D.semi_endings) S.D.semi = S.D.semi_endings;
    if (!S.D.semi) return alert('현재 시대는 전반부 세미 엔딩이 없는 버전입니다.');
    if (typeof semiEnd === 'function') semiEnd();
    else alert('semiEnd 함수를 찾을 수 없습니다.');
  };

  // 3) 기존 스탯 판정 기반 최종엔딩 테스트
  document.getElementById('adm-btn-end').onclick = () => {
    if (typeof S === 'undefined' || !S || !S.D) return alert('먼저 시대를 선택해 게임을 시작한 뒤 눌러주세요.');
    if (!S.D.ends && S.D.endings) S.D.ends = S.D.endings;
    if (typeof ending === 'function') ending();
    else alert('ending 함수를 찾을 수 없습니다.');
  };
})();
/* ───────── 로그인 / 클라우드 동기화 진입점 눈에 띄게 배치 ───────── */
