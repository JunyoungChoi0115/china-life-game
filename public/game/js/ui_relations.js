/* ═══ ui_relations.js · 인물 관계도 패널 (Hybrid UI Redesign) ═══ */
const RELUI = (() => {
  let filter = 'all';
  let query = '';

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

  /* 연인·바람 상대와 얼마나 사귀었는지: 달력이 월 단위라 '개월째 / N년 M개월째'로 보여 준다(옛 저장 파일은 처음 열어 본 시점부터 센다) */
  function nowYM(s) {
    if (s.cal && Number.isFinite(s.cal.y)) return s.cal.y * 12 + (s.cal.m || 1);
    const sc = s.D && s.D.scenes && s.D.scenes[s.i], y = +((sc || {}).y || 0);
    return y ? y * 12 + 6 : 0;
  }
  function sinceText(s, key) {
    const now = nowYM(s);
    if (!now) return '';
    s.since = s.since || {};
    if (s.since[key] == null) s.since[key] = now;
    const m = Math.max(0, now - s.since[key]), y = Math.floor(m / 12), r = m % 12;
    if (m < 1) return ['사귄 지 한 달 안 됨', '在一起不到一个月'];
    if (m < 12) return [`사귄 지 ${m}개월째`, `在一起第${m}个月`];
    return [`사귄 지 ${y}년${r ? ' ' + r + '개월' : ''}째`, `在一起${y}年${r ? r + '个月' : ''}`];
  }
  function sinceBadge(s, key) {
    const st = sinceText(s, key);
    return st ? `<span class="rel-bdg">⏳ ${st[1]} · ${st[0]}</span>` : '';
  }
  function badgesFor(s, p) {
    const out = [];
    s.since = s.since || {};
    /* 지금 연인이 아니면 그 사람의 기록은 지워서, 다시 사귈 때 처음부터 센다 */
    Object.keys(s.since).forEach(k => { if (k.startsWith('p:') && k !== 'p:' + s.partner) delete s.since[k]; if (k.startsWith('a:') && !(s.cheat > 0 && s.cheatWith === k.slice(2))) delete s.since[k]; });
    if (s.partner === p.id) { const l = typeof relLabel === 'function' ? relLabel(p, s.rel[p.id]) : null; out.push(`<span class="rel-bdg">♥ ${l && (s.spouse === p.id || s.fiance === p.id || (s.modernLife && s.modernLife.cohabitation === 'together')) ? l[1] + ' · ' + l[2] : '恋人 · 연인'}</span>`); out.push(sinceBadge(s, 'p:' + p.id)); }
    else if (s.cheat > 0 && s.cheatWith === p.id) out.push(sinceBadge(s, 'a:' + p.id).replace('사귄 지', '만난 지').replace('在一起', '暗中来往'));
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
    if (typeof window.gigTabOn === 'function' && window.gigTabOn()) tabs.push(['gig', '副业 · 부업']);
    else if (filter === 'gig') filter = 'all';

    /* 핸드폰 연락처처럼 관계 단계별로 묶는다: 연인 → 가까운·호감 → 보통 → 경계·원수 → 떠난 사람 */
    const grp = p => {
      const r = s.rel[p.id];
      if (s.lastRel && s.lastRel[p.id]) return 6;
      if (s.partner === p.id) return 0;
      if (typeof isAff === 'function' && isAff(p.id)) return 1;
      if (r.gone) return 5;
      return r.v > 0 ? 2 : r.v === 0 ? 3 : 4;
    };
    const GT = [['♥ 恋人', '연인'], ['外遇 · 暗线', '바람 상대 · 몰래 만나는 사이'], ['亲近 · 好感', '가까운 사이 · 호감'], ['一般', '보통'], ['提防 · 仇敌', '경계 · 원수'], ['远去', '떠난 사람'], ['本次选择 · 受影响', '이번 선택의 영향 · 다음 장면에서 제자리로']];
    const ord = g => g === 6 ? -1 : g;
    const grouped = filtered.map((p, i) => [p, i]).sort((a, b) => ord(grp(a[0])) - ord(grp(b[0])) || a[1] - b[1]).map(x => x[0]);
    let lastG = -1, listHTML = '';
    grouped.forEach(p => {
      const g = grp(p);
      if (g !== lastG) {
        const n = grouped.filter(q => grp(q) === g).length;
        listHTML += `<li class="rel-sec" data-g="${g}"><b>${GT[g][0]}</b><span>${GT[g][1]} · ${n}</span></li>`;
        lastG = g;
      }
      listHTML += rowFn(p, badgesFor(s, p));
    });

    setTimeout(() => {
      const box = document.getElementById('rel-filter-tabs');
      if (!box) return;
      box.querySelectorAll('button').forEach(btn => {
        btn.onclick = (e) => {
          e.preventDefault();
          filter = btn.dataset.f;
          const boxWrap = document.getElementById('relbox');
          if (boxWrap && typeof relList === 'function') {
            const summary = boxWrap.querySelector('summary');
            boxWrap.innerHTML = '';
            if (summary) boxWrap.appendChild(summary);
            boxWrap.insertAdjacentHTML('beforeend', '<div class="rp-body">' + relList() + (typeof linksHTML === 'function' ? linksHTML() : '') + '</div>');
          }
        };
      });
      /* 이름·직업 검색: 다시 그리지 않고 줄만 숨긴다(입력 중 포커스가 유지된다) */
      const inp = document.getElementById('rel-search');
      const apply = () => {
        const q = query.trim().toLowerCase();
        const ul = inp && inp.closest('.rp-body') ? inp.closest('.rp-body').querySelector('ul') : null;
        if (!ul) return;
        const secs = {};
        ul.querySelectorAll('.rel-item').forEach(li => {
          const hit = !q || li.textContent.toLowerCase().includes(q);
          li.hidden = !hit;
        });
        ul.querySelectorAll('.rel-sec').forEach(sec => {
          let n = sec.nextElementSibling, any = false;
          while (n && !n.classList.contains('rel-sec')) { if (!n.hidden) any = true; n = n.nextElementSibling; }
          sec.hidden = !any;
        });
      };
      if (inp) { inp.oninput = () => { query = inp.value; apply(); }; apply(); }
    }, 0);

    return `
      <div class="rel-toolbar">
        <input type="search" id="rel-search" class="rel-search" placeholder="🔍 搜索联系人 · 이름·직업 검색" value="${query.replace(/"/g, '&quot;')}" autocomplete="off" aria-label="인물 검색">
        <div class="rel-tabs" id="rel-filter-tabs">
          ${tabs.map(([k, lb]) => `<button type="button" data-f="${k}" class="${filter === k ? 'on' : ''}">${lb}</button>`).join('')}
        </div>
      </div>
      ${filter === 'gig' ? gigHTML() : `<ul>${listHTML}</ul>`}
    `;
  }

  return { cfg, people, mark, ensure, render };
})();

/* 인물 카드 → 상세 창. 얼굴(img.av)을 누르면 main.js 의 확대 보기가 대신 열린다.
 * 관계표는 필터를 바꿀 때 다시 그려지므로 document 에 한 번만 건다. */
(() => {
  let box = null, from = null;
  const close = () => { if (!box) return; box.remove(); box = null; if (from && from.isConnected) from.focus(); };
  function open(li) {
    close();
    from = li;
    box = document.createElement('div');
    box.id = 'relpop';
    box.innerHTML = '<div class="rp-card" role="dialog" aria-modal="true" aria-label="인물 상세"><button type="button" class="rp-x" aria-label="닫기">✕</button>' + li.innerHTML + '</div>';
    document.body.appendChild(box);
    box.querySelector('.rp-x').focus();
  }
  document.addEventListener('click', e => {
    const t = e.target;
    if (box && (t === box || t.closest('.rp-x'))) return close();
    const li = t.closest('.rel-item');
    if (li && !t.closest('button,a') && !(t.tagName === 'IMG' && t.classList.contains('av') && !t.classList.contains('ph'))) open(li);
  });
  document.addEventListener('keydown', e => {
    const z = document.getElementById('imgzoom');
    if (e.key === 'Escape' && !(z && z.classList.contains('on'))) return close();
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('rel-item')) { e.preventDefault(); open(e.target); }
  }, true);
})();
