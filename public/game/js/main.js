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
    <select id="adm-end-select" style="background:#1f2937;color:#f3f4f6;border:1px solid #4b5563;padding:4px 6px;border-radius:5px;font-size:12px;max-width:230px;">
      <option value="">-- 특정 엔딩 선택 --</option>
    </select>
    <button type="button" id="adm-btn-jump" style="color:#fff;background:#0d9488;border:1px solid #14b8a6;padding:5px 8px;border-radius:5px;font-size:12px;cursor:pointer;">선택 이동</button>
    <button type="button" id="adm-btn-semi" style="color:#fff;background:#374151;border:1px solid #4b5563;padding:5px 8px;border-radius:5px;font-size:12px;cursor:pointer;">판정 세미</button>
    <button type="button" id="adm-btn-end" style="color:#fff;background:#b91c1c;border:1px solid #ef4444;padding:5px 8px;border-radius:5px;font-size:12px;cursor:pointer;font-weight:bold;">판정 엔딩</button>
  `;
  document.body.appendChild(bar);

  const sel = document.getElementById('adm-end-select');
  let lastSig = '';
  let cachedEndings = [];

  // 시나리오의 end(s) 함수 소스코드에서 모든 엔딩 배열([['한글제목','중문제목'],['한글본문','중문본문']])을 자동 추출
  const extractEndingsFromFn = (D) => {
    const list = [];
    const seen = new Set();

    const scanFn = (fn, tag) => {
      if (typeof fn !== 'function') return;
      const src = fn.toString();
      // [['제목ko','제목zh'], ['본문ko','본문zh']] 패턴 매칭
      const regex = /\[\s*\[\s*(['"`])(.*?)\1\s*,\s*(['"`])(.*?)\3\s*\]\s*,\s*\[\s*(['"`])(.*?)\5\s*,\s*(['"`])(.*?)\7\s*\]\s*\]/gs;
      let m;
      while ((m = regex.exec(src)) !== null) {
        const koTitle = m[2];
        const zhTitle = m[4];
        const koBody = m[6];
        const zhBody = m[8];
        const uid = `${tag}:${koTitle}`;
        if (!seen.has(uid)) {
          seen.add(uid);
          list.push({
            tag,
            pair: [[koTitle, zhTitle], [koBody, zhBody]]
          });
        }
      }
    };

    // 통합 시대극(hist)인 경우 1부(PALACE)와 2부(TANG) 엔딩도 모두 스캔
    if (D.key === 'hist') {
      if (typeof PALACE !== 'undefined') scanFn(PALACE.end, '1부');
      scanFn(D.end, '2부');
      if (typeof TANG !== 'undefined') scanFn(TANG.end, '2부');
    } else {
      scanFn(D.end, '최종');
    }

    // 배열 형태로 선언된 세미/히든 엔딩이 있을 경우 추가 수집
    ['semi', 'semi_endings', '__xEnd', '__soloEnd', 'trueman'].forEach(k => {
      if (Array.isArray(D[k])) {
        D[k].forEach(item => {
          if (item && typeof item === 'object') {
            list.push({ tag: k, raw: item });
          }
        });
      }
    });

    return list;
  };

  const syncEndings = () => {
    const D = (typeof S !== 'undefined' && S && S.D) ? S.D : null;
    if (!D) {
      if (lastSig !== '') {
        lastSig = '';
        sel.innerHTML = '<option value="">-- 특정 엔딩 선택 --</option>';
        cachedEndings = [];
      }
      return;
    }

    const sig = `${D.key || ''}_${S.part2 ? '2' : '1'}`;
    if (sig === lastSig) return;
    lastSig = sig;

    cachedEndings = extractEndingsFromFn(D);
    sel.innerHTML = '<option value="">-- 특정 엔딩 선택 --</option>';

    cachedEndings.forEach((item, i) => {
      const opt = document.createElement('option');
      opt.value = String(i);
      const title = item.pair ? item.pair[0][0] : (item.raw.t_ko || item.raw.t || item.raw.title || `엔딩 #${i + 1}`);
      opt.textContent = `[${item.tag}] ${title}`;
      sel.appendChild(opt);
    });
  };

  setInterval(syncEndings, 800);
  syncEndings();

  // 선택한 특정 엔딩으로 즉시 강제 이동
  document.getElementById('adm-btn-jump').onclick = () => {
    if (typeof S === 'undefined' || !S || !S.D) return alert('먼저 시대를 선택해 게임을 시작한 뒤 눌러주세요.');
    if (sel.value === '') return alert('이동할 엔딩을 목록에서 선택해주세요.');

    const item = cachedEndings[Number(sel.value)];
    if (!item) return;

    // 1) 객체형(세미/히든 등)인 경우
    if (item.raw) {
      if (item.tag.startsWith('semi') && typeof semiEnd === 'function') return semiEnd(item.raw);
      if (typeof ending === 'function') return ending(item.raw);
      return;
    }

    // 2) 함수형(end(s))에서 추출된 엔딩인 경우: S.D.end를 일시적으로 덮어써서 스탯 판정을 우회
    if (typeof ending === 'function') {
      const origEnd = S.D.end;
      const origPalaceEnd = (typeof PALACE !== 'undefined') ? PALACE.end : null;

      S.D.end = () => item.pair;
      if (item.tag === '1부' && typeof PALACE !== 'undefined') {
        PALACE.end = () => item.pair;
      }

      try {
        ending();
      } finally {
        S.D.end = origEnd;
        if (origPalaceEnd && typeof PALACE !== 'undefined') {
          PALACE.end = origPalaceEnd;
        }
      }
    } else {
      alert('ending 함수를 찾을 수 없습니다.');
    }
  };

  // 기존 스탯 판정 기반 세미엔딩 테스트
  document.getElementById('adm-btn-semi').onclick = () => {
    if (typeof S === 'undefined' || !S || !S.D) return alert('먼저 시대를 선택해 게임을 시작한 뒤 눌러주세요.');
    if (!S.D.semi) return alert('현재 시대는 전반부 세미 엔딩이 없는 버전입니다.');
    if (typeof semiEnd === 'function') semiEnd();
    else alert('semiEnd 함수를 찾을 수 없습니다.');
  };

  // 기존 스탯 판정 기반 최종엔딩 테스트
  document.getElementById('adm-btn-end').onclick = () => {
    if (typeof S === 'undefined' || !S || !S.D) return alert('먼저 시대를 선택해 게임을 시작한 뒤 눌러주세요.');
    if (typeof ending === 'function') ending();
    else alert('ending 함수를 찾을 수 없습니다.');
  };
})();
