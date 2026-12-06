/* ═══ main.js · 도감 연결 및 게임 진입점 (Hybrid UI Redesign) ═══ */
(function () {
  const dexBtn = document.getElementById('dexbtn');
  const modal = document.getElementById('modal');

  function openFallbackDex() {
    if (!modal) return;
    let endsMap = {};
    try { endsMap = JSON.parse(localStorage.getItem('cnlife_ends') || '{}'); } catch (e) {}

    const eras = [
      { key: 'modern', name: '현대극 · 청춘과 북표', data: typeof MODERN !== 'undefined' ? MODERN : null },
      { key: 'hist', name: '시대극 · 평성궁과 장안', data: typeof HIST !== 'undefined' ? HIST : null }
    ];

    let activeTab = 'ends';

    function renderDex() {
      modal.hidden = false;
      modal.innerHTML = `
        <div class="mbox" role="dialog" aria-modal="true" style="max-width:860px;width:94vw;max-height:86vh;overflow-y:auto;margin:5vh auto;padding:22px;">
          <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:12px;border-bottom:1px solid var(--ui-line);flex-wrap:wrap;gap:8px;">
            <div>
              <h3 style="margin:0;font-size:20px;">图鉴 · 캐릭터 · 사건 · 엔딩 도감</h3>
              <small style="color:var(--ui-mute);">각 시대의 등장인물과 달성한 엔딩 컬렉션을 확인합니다.</small>
            </div>
            <button type="button" id="dex-close" class="btn ghost" style="padding:6px 14px;">✕ 닫기</button>
          </div>

          <div class="opt-seg" style="margin:14px 0;">
            <button type="button" data-tab="ends" class="${activeTab === 'ends' ? 'on' : ''}">🏁 엔딩 도감</button>
            <button type="button" data-tab="chars" class="${activeTab === 'chars' ? 'on' : ''}">👤 인물 도감</button>
          </div>

          <div id="dex-body"></div>
        </div>
      `;

      const body = document.getElementById('dex-body');
      if (activeTab === 'ends') {
        body.innerHTML = eras.map(era => {
          if (!era.data || !era.data.kinds) return '';
          const K = era.data.kinds;
          const all = [...(K.happy || []), ...(K.mid || []), ...(K.bad || [])];
          const seen = new Set(endsMap[era.key] || []);
          return `
            <div style="margin-bottom:18px;">
              <h4 style="margin:0 0 8px;color:var(--ui-primary);">${era.name} (${seen.size} / ${all.length})</h4>
              <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px;">
                ${all.map(t => {
                  const ok = seen.has(t);
                  return `<div style="padding:10px 12px;border-radius:10px;border:1px solid var(--ui-line);background:${ok ? 'var(--ui-soft)' : 'var(--ui-surface-2)'};opacity:${ok ? '1' : '0.6'};font-size:13px;">
                    <b>${ok ? '✓ ' + t : '🔒 미해금 엔딩'}</b>
                  </div>`;
                }).join('')}
              </div>
            </div>
          `;
        }).join('');
      } else {
        body.innerHTML = eras.map(era => {
          if (!era.data || !era.data.people) return '';
          return `
            <div style="margin-bottom:18px;">
              <h4 style="margin:0 0 8px;color:var(--ui-primary);">${era.name} (${era.data.people.length}명)</h4>
              <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px;">
                ${era.data.people.map(p => {
                  const n = typeof p.n === 'function' ? ['가변 인물', '可变角色'] : p.n;
                  return `<div style="padding:10px 12px;border-radius:10px;border:1px solid var(--ui-line);background:var(--ui-surface-2);font-size:13px;">
                    <b>${n[1]} <span class="ko i">${n[0]}</span></b>
                  </div>`;
                }).join('')}
              </div>
            </div>
          `;
        }).join('');
      }

      document.getElementById('dex-close').onclick = () => { modal.hidden = true; modal.innerHTML = ''; };
      modal.onclick = (e) => { if (e.target === modal) { modal.hidden = true; modal.innerHTML = ''; } };
      modal.querySelectorAll('[data-tab]').forEach(b => {
        b.onclick = () => { activeTab = b.dataset.tab; renderDex(); };
      });
    }

    renderDex();
  }

  if (dexBtn) {
    dexBtn.onclick = () => {
      if (window.DEX && typeof window.DEX.open === 'function') {
        window.DEX.open();
      } else {
        openFallbackDex();
      }
    };
  }

  if (typeof pick === 'function') {
    pick();
  }
})();
