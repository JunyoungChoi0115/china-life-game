/* ═══ ui_relations.js · 인물 관계도 패널 (Hybrid UI Redesign) ═══ */
const RELUI = (() => {
  let filter = 'all';

  function cfg(s) {
    const g = (typeof GK === 'function') ? GK(s) : s.g;
    if (g === 'palace') return { title: ['평성궁 관계표', '平城宫关系表'] };
    if (g === 'tang') return { title: ['장안 인물 관계표', '长安人物关系表'] };
    if (g === 'campus') return { title: ['캠퍼스 인맥표', '校园关系表'] };
    return { title: ['인물 관계표', '人物关系表'] };
  }

  function people(s) {
    if (!s || !s.D || !s.D.people) return [];
    const g = (typeof GK === 'function') ? GK(s) : s.g;
    return s.D.people.filter(p => {
      const r = s.rel && s.rel[p.id];
      if (!r || !r.met) return false;
      if (p.part && g === 'palace' && p.part === 2) return false;
      if (p.part && g === 'tang' && p.part === 1) return false;
      return true;
    });
  }

  function mark(s, ids) {
    if (!s || !s.rel) return;
    (ids || []).forEach(id => {
      if (s.rel[id]) s.rel[id].met = true;
    });
  }

  function ensure(s) {
    if (!s || !s.D || !s.D.people) return;
    s.rel = s.rel || {};
    s.D.people.forEach(p => {
      if (!s.rel[p.id]) {
        s.rel[p.id] = { v: p.v || 0, pt: (p.v || 0) * 10, met: !!p.met, gone: false };
      }
    });
  }

  function badgesFor(s, p) {
    const out = [];
    if (s.partner === p.id) out.push('<span class="rel-bdg">♥ 恋人 · 연인</span>');
    if (s.f && s.f.has('top_' + p.id)) out.push('<span class="rel-bdg">🤝 生死之交 · 생사의 벗</span>');
    try {
      const roleStr = JSON.stringify(typeof p.role === 'function' ? '' : p.role);
      if (/실존/.test(roleStr)) out.push('<span class="rel-bdg">📜 真实人物 · 실존</span>');
    } catch (e) {}
    return out.length ? `<div>${out.join('')}</div>` : '';
  }

  function render(s, rowFn) {
    const all = people(s);
    if (!all.length) {
      return '<p style="font-size:13px;color:var(--ui-mute);padding:8px 0;">아직 만난 인물이 없습니다.<br><span class="zh" style="font-size:12px;">尚未结识任何人物。</span></p>';
    }

    const F = s.focus || new Set();
    const sorted = [...all].sort((a, b) => {
      const pa = (a.id === s.partner ? 100 : 0) + (F.has(a.id) ? 50 : 0) + (s.lastRel && s.lastRel[a.id] ? 30 : 0) + Math.abs(s.rel[a.id].v);
      const pb = (b.id === s.partner ? 100 : 0) + (F.has(b.id) ? 50 : 0) + (s.lastRel && s.lastRel[b.id] ? 30 : 0) + Math.abs(s.rel[b.id].v);
      return pb - pa;
    });

    const filtered = sorted.filter(p => {
      const r = s.rel[p.id];
      if (filter === 'pos') return r.v > 0 || s.partner === p.id;
      if (filter === 'neg') return r.v < 0;
      if (filter === 'gone') return r.gone;
      return true;
    });

    const tabs = [
      ['all', `전체 (${all.length})`],
      ['pos', '호감·인연'],
      ['neg', '경계·원수']
    ];

    setTimeout(() => {
      const box = document.getElementById('rel-filter-tabs');
      if (!box) return;
      box.querySelectorAll('button').forEach(btn => {
        btn.onclick = (e) => {
          e.preventDefault();
          filter = btn.dataset.f;
          const ul = box.parentElement.nextElementSibling;
          if (ul) {
            const boxWrap = document.getElementById('relbox');
            if (boxWrap && typeof relList === 'function') {
              const summary = boxWrap.querySelector('summary');
              boxWrap.innerHTML = '';
              if (summary) boxWrap.appendChild(summary);
              boxWrap.insertAdjacentHTML('beforeend', relList() + (typeof linksHTML === 'function' ? linksHTML() : ''));
            }
          }
        };
      });
    }, 0);

    return `
      <div class="rel-toolbar">
        <div class="rel-tabs" id="rel-filter-tabs">
          ${tabs.map(([k, lb]) => `<button type="button" data-f="${k}" class="${filter === k ? 'on' : ''}">${lb}</button>`).join('')}
        </div>
      </div>
      <ul>${filtered.map(p => rowFn(p, badgesFor(s, p))).join('')}</ul>
    `;
  }

  return { cfg, people, mark, ensure, render };
})();
