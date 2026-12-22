/* ═══ home.js · 에디토리얼 홈 화면 ═══
 * pick()을 대체한다(옛 화면은 pickLegacy 로 남김). 스타일은 css/home.css.
 * 출신 목록은 G.modern / G.hist 의 origins 를 그대로 읽고, 게임 시작은 기존 start(g, 성별, 출신 번호, 이름)을 쓴다.
 * 사진 슬롯: img/home/{modern|hist}_{1..4}.jpg (README 참고). 없으면 자리 표시로 보인다. */
(function () {
  const pickLegacy = pick;
  window.pickLegacy = pickLegacy;

  /* 현대극 출신 id → 지도 위치(640×570.6 기준; 게임 PLACE 좌표를 알베르스 투영한 값)와 짧은 지명.
     산둥은 게임에 좌표가 없어 지난으로 잡음. west 는 게임 좌표(104.5E 28.4N)가 쓰촨성 안이라 쓰촨을 강조. */
  const MAPX = {
    zj: [539.5, 361.3, '이우'], ne: [567.5, 104.8, '하얼빈'], west: [341.6, 389.2, '서부 산간'], sh: [552.4, 330.4, '상하이'],
    bj: [474.6, 209.6, '베이징'], gd: [472.9, 470.6, '선전'], sc: [336.4, 355.3, '청두'], sd: [487.1, 257.0, '산둥']
  };
  const OV = { west: 'sc' };
  const HPIN = [[440.0, 210.0, '平城 · 1부', '평성(다퉁) 1부 무대'], [395.2, 300.6, '长安 · 2부', '장안(시안) 2부 무대']];
  const MAPH = 570.6;
  const PH = {
    modern: ['베이징 후퉁과 도시 거리', '학교와 대학 캠퍼스', '현대 중국의 주거와 상업 공간', '중국 청년들의 일상'],
    hist: ['북위 평성의 건축과 복식', '당 장안의 시장과 도시 생활', '전통 궁궐과 주거 공간', '당시 사회와 문화가 드러나는 풍경']
  };
  const state = { era: 'modern', gd: 'f', oi: 0, nm: '', hint: '', auto: true };

  const bi = (ko, zh) => L([ko, zh], 1);
  const eraG = () => G[state.era];

  function enter() {
    const g = state.era, D = G[g];
    document.body.classList.remove('home-v2', 'modern', 'tang');
    document.body.classList.toggle('palace', g === 'hist');
    app.classList.remove('home-launcher', 'wide');
    setTitle(D.title);
    home.hidden = false;
    start(g, state.gd, state.oi, state.nm.trim());
  }

  function leaveForContinue() {
    document.body.classList.remove('home-v2');
    app.classList.remove('home-launcher');
    loadGame();
  }

  function randomName() {
    const key = typeof NPk === 'function' ? NPk(state.era) : 'modern';
    const list = (NAMEPOOL[key] || NAMEPOOL.modern)[state.gd] || [];
    if (!list.length) return;
    const pool = list.filter(x => x[1] !== state.nm);
    const e = (pool.length ? pool : list)[Math.floor(Math.random() * (pool.length || list.length))];
    state.nm = e[1];
    state.auto = true;
    state.hint = `${e[1]} (${e[0]}) — ${e[2]}`;
  }

  /* 빠른 시작: 지금 고른 시대에서 성별·출신·이름을 무작위로 정해 바로 시작한다 */
  function quick() {
    if (document.getElementById('cont') && !confirm('이어 하던 인생이 있어요. 새로 시작하면 그 저장은 사라져요. 시작할까요?')) return;
    state.gd = Math.random() < .5 ? 'f' : 'm';
    state.oi = Math.floor(Math.random() * eraG().origins.length);
    randomName();
    enter();
  }

  function slots(k) {
    return PH[k].map((t, i) => `<span class="hs${i ? '' : ' big'}"><img src="img/home/${k}_${i + 1}.jpg" alt="" decoding="async"${i ? ' loading="lazy"' : ''}><span class="hs-ph">PHOTO 0${i + 1} · 사진 삽입 자리</span><span class="hs-c">${t}</span></span>`).join('');
  }

  function eraCard(k) {
    const m = k === 'modern', on = state.era === k;
    const d = m
      ? { tag: bi('현대극', '现代剧'), zh: '青春与北漂', ko: '청춘과 북표', per: '2005–2024 · 베이징과 여러 고향', desc: '베이징으로 올라온 한 사람의 20년. 출신에 따라 선택지가 달라집니다.' }
      : { tag: bi('시대극', '时代剧'), zh: '平城宫秘史 → 长安', ko: '평성궁 비사 · 장안', per: '北魏 436–452 · 唐 725–756', desc: '평성궁에서 시작해 몇 대 뒤 후손의 장안으로 이어지는 가문 2대의 이야기.' };
    return `<button type="button" class="hv2-era ${m ? 'm' : 'h'}${on ? ' on' : ''}" data-k="era-${k}" data-era="${k}" aria-pressed="${on}">
      <span class="hv2-ph">${slots(k)}</span>
      <span class="hv2-eb"><span>
        <span class="hv2-etag">${d.tag}</span>
        <span class="hv2-etit">${d.zh} <small>${d.ko}</small></span>
        <span class="hv2-eper">${d.per}</span>
        <span class="hv2-edesc">${d.desc}</span>
      </span><span class="hv2-emark">${on ? '● 선택됨' : '선택하기'}</span></span>
    </button>`;
  }

  /* 고른 출신의 설명과 시작 능력치 보정(예전 인물 설정 화면에 있던 정보) */
  function detail(D, o) {
    const fx = Object.entries(o.fx || {}).filter(([, v]) => v).map(([k, v]) => {
      const st = (D.stats || []).find(x => x[0] === k);
      return `<span class="hv2-fx ${v > 0 ? 'up' : 'dn'}">${st ? st[2] + ' ' + st[1] : k} ${v > 0 ? '+' : ''}${v}</span>`;
    }).join('');
    const d = o.d || ['', ''];
    const pk = typeof oParts === 'function' ? oParts(d[0]) : { tags: [], body: d[0] };
    const pz = typeof oParts === 'function' ? oParts(d[1]) : { tags: [], body: d[1] };
    const tags = pk.tags.length ? `<span class="hv2-tags">${pk.tags.map(t => `<i>${t}</i>`).join('')}</span>` : '';
    return `<div class="hv2-od" aria-live="polite"><b>${o.n[0]}<span>${o.n[1]}</span></b>${tags}<p>${pk.body}</p><p class="zh">${pz.body}</p>${fx ? `<div class="hv2-fxs"><span class="lb">시작 능력치</span>${fx}</div>` : ''}</div>`;
  }

  /* 고른 출신·성별에 맞는 주인공 그림 후보. 앞에서부터 시도하고 없으면 다음 것, 끝은 시대·성별 대표 그림.
     출신별 그림(me_modern_{출신}_{성별} 등)을 img/real, img/2d 에 같은 이름으로 넣으면 자동으로 연결된다. */
  function portrait(style, o) {
    const gd = state.gd, d = 'img/' + style + '/', c = [], available = new Set(IMGS[style] || []);
    if (state.era === 'modern') {
      c.push(`me_modern_${o.id}_${gd}`, `me_modern_${o.id}_${gd}_y`, `me_modern_${gd}_y`, `me_modern_${gd}`);
    } else {
      const al = { med: 'han', temple: 'han', palace: 'art' }[o.id];
      c.push(`me_palace_${o.id}_${gd}`);
      if (al) c.push(`me_palace_${al}_${gd}`);
      c.push(`me_palace_${gd}`);
    }
    return [...c.filter(k => available.has(k)).map(k => d + k + '.jpg'), `img/thumb/${style}_${state.era}_${gd}.jpg`];
  }

  /* 시대를 고르면 다음 단계(출신 선택)로 내려간다 */
  function toNext() {
    const t = app.querySelector('.hv2-bt'); if (!t) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    t.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  }

  const nmTxt = () => (state.nm.trim() || '기본 이름').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function render(focus) {
    const hist = state.era === 'hist', D = eraG(), O = D.origins;
    if (state.oi >= O.length) state.oi = 0;
    if (!state.nm.trim()) randomName(); /* 예전처럼 처음부터 무작위 이름이 들어가고, 성별·시대를 바꾸면 새로 뽑는다(직접 쓴 이름은 유지) */
    const cur = O[state.oi];
    const ac = hist ? '#9A3A2A' : '#2C5B63', tint = hist ? '#EBDDD6' : '#E1E7E4';
    const ovName = hist ? 'hist' : (OV[cur.id] || cur.id);
    const pins = hist
      ? HPIN.map((p, i) => ({ x: p[0], y: p[1], n: i + 1, lb: p[2], aria: p[3], on: true, key: 'pin-h' + i }))
      : O.map((o, i) => { const p = MAPX[o.id]; return p ? { x: p[0], y: p[1], n: i + 1, lb: p[2], aria: L(o.n), on: i === state.oi, key: 'pin-' + i, i } : null; }).filter(Boolean);
    const other = STYLE === 'real' ? '2d' : 'real';
    const eraK = hist ? 'hist' : 'modern';
    const cont = contHTML();

    app.innerHTML = `<div class="hv2" style="--ac:${ac};--tint:${tint}">
    <div class="hv2-hd">
      <div class="hv2-t">
        <h1>中国人生游戏</h1>
        <p class="hv2-q">如果你生在中国，你会活成什么样？</p>
        <p class="hv2-qk">중국에서 태어났다면, 당신은 어떤 삶을 살게 될까요?</p>
      </div>
      <nav class="hv2-nav" aria-label="메뉴">
        ${typeof DEX !== 'undefined' && DEX.isAdmin && DEX.isAdmin() ? `<button type="button" data-hdr="dexbtn">${bi('도감', '图鉴')}</button>` : ''}
        <button type="button" data-hdr="wbbtn">${bi('단어장', '生词本')}</button>
        <button type="button" data-hdr="lvbtn">${bi('인생 기록', '人生档案')}</button>
        <button type="button" data-hdr="setbtn">${bi('설정', '设置')}</button>
        <button type="button" data-hdr="kobtn">${bi('언어', '语言')}</button>
      </nav>
    </div>

    ${cont ? `<div class="hv2-cont">${cont}</div>` : ''}

    <button type="button" class="hv2-quick" id="hv2quick"><b>🎲 ${bi('빠른 시작', '快速开始')}</b><span>${hist ? '시대극' : '현대극'} · 성별·출신·이름을 무작위로 정해 바로 시작</span></button>

    <section class="hv2-sec" aria-label="시대 선택">
      <div class="hv2-sh"><i>01</i><h2>${bi('시대', '时代')}</h2></div>
      <div class="hv2-eras">${eraCard('modern')}${eraCard('hist')}</div>
    </section>

    <section class="hv2-bt">
      <div class="hv2-l">
        <div class="hv2-sh"><i>02</i><h2>${hist ? bi('출신 가문', '家世') : bi('출신 지역', '籍贯')}</h2><span>${hist ? '시대극의 출신은 지역이 아닌 가문입니다. 지도는 1부·2부의 무대입니다.' : '출신에 따라 그 출신만의 선택지가 나옵니다.'}</span></div>
        <div class="hv2-mw">
          <button type="button" class="hv2-mt" id="hv2mt" aria-expanded="${!!state.map}">🗺 ${state.map ? '지도 접기' : '지도에서 보기'}</button>
          <div class="hv2-map${state.map ? ' open' : ''}">
            <img src="img/home/map/base.svg" alt="중국 성(省) 경계 지도">
            <img src="img/home/map/ov_${ovName}.svg" alt="">
            ${pins.map(p => `<button type="button" class="hv2-pin${p.on ? ' on' : ''}${p.x > 440 ? ' fl' : ''}" data-k="${p.key}"${p.i !== undefined ? ` data-oi="${p.i}"` : ''} aria-label="${String(p.aria).replace(/<[^>]*>/g, '')}" style="left:${(p.x / 640 * 100).toFixed(2)}%;top:${(p.y / MAPH * 100).toFixed(2)}%">${p.n}<span>${p.lb}</span></button>`).join('')}
          </div>
          <div class="hv2-olw"><ul class="hv2-ol">${O.map((o, i) => `<li><button type="button" class="${i === state.oi ? 'on' : ''}" data-k="o-${i}" data-oi="${i}" aria-pressed="${i === state.oi}"><b>${i + 1}</b><em><span>${o.n[0]}</span><span class="s">${o.n[1]}</span></em></button></li>`).join('')}</ul>
          ${detail(D, cur)}</div>
        </div>
      </div>

      <div class="hv2-r">
        <div class="hv2-sec">
          <div class="hv2-sh"><i>03</i><h2>${bi('형상', '形象')}</h2></div>
          <div class="hv2-sty">
            ${[['real', '실사판', '实拍版', '드라마 스틸 같은 실사 인물'], ['2d', '2D판', '插画版', '먹선과 수채로 그린 인물']].map(([k, ko, zh, ds]) => `<a href="?style=${k}" class="${STYLE === k ? 'on' : ''}"${STYLE === k ? ' aria-current="true"' : ''}><img data-c="${portrait(k, cur).slice(1).join('|')}" src="${portrait(k, cur)[0]}" alt="${ko} 인물 · ${cur.n[0]}"><b>${ko} · ${zh}</b><span class="s">${ds}</span></a>`).join('')}
          </div>
        </div>
        <div class="hv2-sec">
          <div class="hv2-sh"><i>04</i><h2>${bi('기본 정보', '信息')}</h2></div>
          <div class="hv2-f">
            <label for="hv2nm">${bi('이름', '姓名')}</label>
            <input id="hv2nm" type="text" maxlength="10" value="${state.nm.replace(/"/g, '&quot;')}" placeholder="비워 두면 기본 이름 · 한자로 적으면 가장 자연스러워요">
            <button type="button" class="rn" id="hv2rn">🎲 ${bi('다른 이름', '换个名字')}</button>
            <span class="hint" id="hv2hint">${state.hint}</span>
          </div>
          <div class="hv2-f"><span class="lb">${bi('성별', '性别')}</span>
            <div class="hv2-seg"><button type="button" data-k="g-f" data-gd="f" class="${state.gd === 'f' ? 'on' : ''}" aria-pressed="${state.gd === 'f'}">여성 · 女</button><button type="button" data-k="g-m" data-gd="m" class="${state.gd === 'm' ? 'on' : ''}" aria-pressed="${state.gd === 'm'}">남성 · 男</button></div>
          </div>
          <button type="button" class="hv2-go" id="hv2go">开始人生 · 인생 시작 →</button>
        </div>
      </div>
    </section>

    <div class="hv2-bar"><span><b id="hv2bn">${nmTxt()}</b><small>${cur.n[0]} · ${state.gd === 'f' ? '여성' : '남성'}</small></span><button type="button" id="hv2go2">인생 시작 →</button></div>

    <div class="hv2-ft"><p class="hv2-note">${L(['인물과 줄거리는 창작이며, ‘실제 사건’ 상자와 ‘실존 인물’만 실제 기록을 바탕으로 했습니다.', '人物与情节均为虚构；仅“历史事件”与标注为“真实人物”的角色依据史实。'])}</p><span>v${GAME_VERSION}</span></div>
    </div>`;

    app.querySelectorAll('.hv2-sty img[data-c]').forEach(im => {
      const rest = im.dataset.c ? im.dataset.c.split('|') : [];
      im.onerror = () => { const n = rest.shift(); if (n) im.src = n; else im.onerror = null; };
    });
    app.querySelectorAll('.hs img').forEach(im => { im.onload = () => im.parentNode.classList.add('ok'); if (im.complete && im.naturalWidth) im.onload(); });
    app.querySelectorAll('[data-hdr]').forEach(b => b.onclick = () => { const t = document.getElementById(b.dataset.hdr); if (t) t.click(); });
    app.querySelectorAll('[data-era]').forEach(b => b.onclick = () => { state.era = b.dataset.era; state.oi = 0; state.hint = ''; if (state.auto) randomName(); render('era-' + state.era); toNext(); });
    app.querySelectorAll('[data-oi]').forEach(b => b.onclick = () => { state.oi = +b.dataset.oi; render(b.dataset.k); });
    app.querySelectorAll('[data-gd]').forEach(b => b.onclick = () => { state.gd = b.dataset.gd; if (state.auto) randomName(); render(b.dataset.k); });
    const nm = document.getElementById('hv2nm');
    nm.oninput = () => { state.nm = nm.value; state.auto = false; state.hint = ''; document.getElementById('hv2hint').textContent = ''; document.getElementById('hv2bn').textContent = state.nm.trim() || '기본 이름'; };
    nm.onkeydown = e => { if (e.key === 'Enter') enter(); };
    document.getElementById('hv2rn').onclick = () => { randomName(); render('hv2rn'); };
    document.getElementById('hv2go').onclick = enter;
    document.getElementById('hv2go2').onclick = enter;
    document.getElementById('hv2quick').onclick = quick;
    document.getElementById('hv2mt').onclick = () => { state.map = !state.map; render('hv2mt'); };
    const cb = document.getElementById('cont'); if (cb) cb.onclick = leaveForContinue;
    const db = document.getElementById('contdel'); if (db) db.onclick = () => { clearSave(); render(); };
    if (focus) { const f = app.querySelector(`[data-k="${focus}"]`) || document.getElementById(focus); if (f) f.focus({ preventScroll: true }); }
  }

  const setupLegacy = setup;
  window.setupLegacy = setupLegacy;
  /* 결말의 '인물 재설정' 등에서 부르는 setup(g)도 새 홈 화면으로 보낸다(시대만 미리 고름). 캠퍼스극은 기존 화면 유지 */
  window.setup = setup = function (g) {
    if (g !== 'modern' && g !== 'hist') return setupLegacy(g);
    if (state.era !== g) { state.era = g; state.oi = 0; }
    pick();
  };

  /* engine.js 가 읽힐 때 '처음으로(home)' 버튼에 옛 pick 을 직접 걸어 두었으므로 새 홈으로 다시 건다 */
  if (typeof home !== 'undefined' && home) home.onclick = () => pick();

  window.pick = pick = function () {
    S = null;
    document.body.classList.remove('modern', 'palace', 'tang');
    document.body.classList.add('home-v2');
    app.classList.remove('wide', 'mid', 'home-launcher');
    setTitle(STYLE === 'real' ? ['중국 인생 게임 · 실사판', '中国人生游戏 · 实拍版'] : ['중국 인생 게임 · 2D판', '中国人生游戏 · 2D版']);
    home.hidden = true;
    render();
    scrollTo(0, 0);
  };
})();
