/* ═══ lives.js · 인생 기록 아카이브 (Hybrid UI Redesign) ═══ */
const LIVES = (() => {
  const KEY = 'cnlife_lives';

  function loadAll() {
    try {
      const arr = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function saveAll(arr) {
    try {
      localStorage.setItem(KEY, JSON.stringify(arr.slice(0, 60)));
    } catch (e) {}
  }

  function detectKind(titleKo, forceKind) {
    if (forceKind) return forceKind;
    if (typeof S !== 'undefined' && S && S.D && S.D.kinds) {
      const K = S.D.kinds;
      if (K.happy && K.happy.includes(titleKo)) return 'happy';
      if (K.mid && K.mid.includes(titleKo)) return 'mid';
      if (K.bad && K.bad.includes(titleKo)) return 'bad';
    }
    return 'mid';
  }

  function record(endPair, forceKind) {
    if (typeof S === 'undefined' || !S || !S.D) return null;
    const id = 'life_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    const O = (S.D.origins || []).find(o => o.id === S.p.o) || { n: ['알 수 없음', '未知'] };
    const partnerObj = S.partner ? (S.D.people || []).find(p => p.id === S.partner) : null;
    const partnerName = partnerObj ? (typeof val === 'function' ? val(partnerObj.n, S) : partnerObj.n) : null;

    const entry = {
      id,
      at: Date.now(),
      g: S.g,
      eraTitle: S.D.title || ['인생', '人生'],
      nm: S.nm || ['이름 없음', '无名'],
      gender: S.p ? S.p.g : 'f',
      origin: O.n,
      endTitle: endPair || ['결말', '结局'],
      kind: detectKind(endPair ? endPair[0] : '', forceKind),
      partner: partnerName,
      stats: { ...S.v },
      log: (S.log || []).map(l => ({
        y: l.y,
        t: l.t,
        c: l.c,
        r: l.r,
        loc: l.loc
      }))
    };

    const list = loadAll();
    list.unshift(entry);
    saveAll(list);
    return id;
  }

  function open(focusId) {
    const modal = document.getElementById('modal');
    if (!modal) return;
    const list = loadAll();

    const kindBadge = {
      happy: ['好结局 · 해피 엔딩', '#16a34a'],
      mid: ['普通结局 · 중도 엔딩', '#d97706'],
      bad: ['坏结局 · 배드 엔딩', '#dc2626']
    };

    function renderList() {
      modal.hidden = false;
      modal.innerHTML = `
        <div class="mbox" role="dialog" aria-modal="true" style="max-width:860px;width:94vw;max-height:86vh;overflow-y:auto;margin:5vh auto;padding:22px;">
          <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:12px;border-bottom:1px solid var(--ui-line);gap:10px;flex-wrap:wrap;">
            <div>
              <h3 style="margin:0;font-size:20px;">人生档案 · 지나온 인생 기록 (${list.length}편)</h3>
              <small style="color:var(--ui-mute);">완주한 생애의 연표와 선택 기록을 다시 열람할 수 있습니다.</small>
            </div>
            <button type="button" id="lv-close" class="btn ghost" style="padding:6px 14px;">✕ 닫기</button>
          </div>

          ${!list.length
            ? `<div style="padding:40px 16px;text-align:center;color:var(--ui-mute);">
                <p style="font-size:15px;margin-bottom:6px;">아직 기록된 인생이 없습니다.</p>
                <small>엔딩에 도달하면 이곳에 한 권의 연대기로 자동 보관됩니다.</small>
               </div>`
            : `<div class="lv-grid">
                ${list.map(item => {
                  const [kbText, kbCol] = kindBadge[item.kind] || kindBadge.mid;
                  const dt = new Date(item.at);
                  const ds = `${dt.getFullYear()}.${String(dt.getMonth() + 1).padStart(2, '0')}.${String(dt.getDate()).padStart(2, '0')}`;
                  return `
                    <div class="lv-card ${item.kind}" data-id="${item.id}">
                      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                        <span style="font-size:11px;font-weight:700;color:${kbCol};">${kbText}</span>
                        <span style="font-size:11px;color:var(--ui-mute);">${ds}</span>
                      </div>
                      <b style="display:block;font-size:15.5px;margin-bottom:4px;">${item.endTitle[1]} <span class="ko i" style="font-size:13px;">${item.endTitle[0]}</span></b>
                      <div style="font-size:12.5px;color:var(--ui-mute);margin-bottom:6px;">
                        ${item.nm[1]} (${item.nm[0]}) · ${item.gender === 'm' ? '男' : '女'} · ${item.origin[0]}
                      </div>
                      <div style="font-size:11.5px;color:var(--ui-primary);font-weight:600;">
                        ${item.eraTitle[0]}${item.partner ? ` · ♥ ${item.partner[0]}` : ''}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>`
          }
        </div>
      `;

      document.getElementById('lv-close').onclick = () => { modal.hidden = true; modal.innerHTML = ''; };
      modal.onclick = (e) => { if (e.target === modal) { modal.hidden = true; modal.innerHTML = ''; } };
      modal.querySelectorAll('.lv-card').forEach(card => {
        card.onclick = () => {
          const found = list.find(x => x.id === card.dataset.id);
          if (found) renderDetail(found);
        };
      });
    }

    function renderDetail(item) {
      const [kbText, kbCol] = kindBadge[item.kind] || kindBadge.mid;
      modal.hidden = false;
      modal.innerHTML = `
        <div class="mbox" role="dialog" aria-modal="true" style="max-width:780px;width:94vw;max-height:86vh;overflow-y:auto;margin:5vh auto;padding:22px;">
          <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:12px;border-bottom:1px solid var(--ui-line);gap:8px;">
            <button type="button" id="lv-back" class="btn ghost" style="padding:6px 12px;">← 목록으로</button>
            <span style="font-size:12px;font-weight:700;color:${kbCol};">${kbText}</span>
            <button type="button" id="lv-close2" class="btn ghost" style="padding:6px 12px;">✕ 닫기</button>
          </div>

          <div style="margin:16px 0;padding:16px;background:var(--ui-surface-2);border-radius:14px;border:1px solid var(--ui-line);">
            <h3 style="margin:0 0 6px;font-size:20px;color:var(--ui-primary);">${item.endTitle[1]} <span class="ko i">${item.endTitle[0]}</span></h3>
            <p style="margin:0;font-size:13.5px;color:var(--ui-mute);">
              주인공: <b>${item.nm[1]} (${item.nm[0]})</b> · ${item.gender === 'm' ? '남성' : '여성'} · 출신: ${item.origin[0]}
              ${item.partner ? ` · 연인: <b>${item.partner[0]}</b>` : ''}
            </p>
          </div>

          <h4 style="margin:14px 0 10px;">생애 주요 연표 (${(item.log || []).length}장면)</h4>
          <ol class="tl">
            ${(item.log || []).map(l => `
              <li>
                <div class="y">${l.y || ''}${l.loc ? `<span class="locc">📍 ${l.loc[1]}<span class="ko i">${l.loc[0]}</span></span>` : ''}</div>
                <div class="t">${l.t ? `${l.t[1]} <span class="ko i">${l.t[0]}</span>` : ''}</div>
                <div class="c"><b>선택:</b> ${l.c ? l.c[0] : ''}</div>
              </li>
            `).join('')}
          </ol>
        </div>
      `;

      document.getElementById('lv-back').onclick = renderList;
      document.getElementById('lv-close2').onclick = () => { modal.hidden = true; modal.innerHTML = ''; };
      modal.onclick = (e) => { if (e.target === modal) { modal.hidden = true; modal.innerHTML = ''; } };
    }

    if (focusId) {
      const target = list.find(x => x.id === focusId);
      if (target) return renderDetail(target);
    }
    renderList();
  }

  const btn = document.getElementById('livesbtn');
  if (btn) btn.onclick = () => open();

  return { record, open };
})();
