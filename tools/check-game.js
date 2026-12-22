#!/usr/bin/env node
/* 게임 데이터 참조 검증 — `npm run check` (또는 node tools/check-game.js)
 *
 * public/game/index.html 의 <script src> 순서대로 js 파일을 읽어(브라우저 없이) 실제 데이터를 만든 뒤 점검한다.
 *   [오류]  규격 위반 · 없는 스탯 키 · 없는 인물 ID · 같은 시대 안 이벤트 ID 중복 · 파일 읽기 실패
 *   [오류]  목록(IMGS)·장면 배경·시작 화면이 부르는데 폴더에 없는 그림(404)
 *   [경고]  세워지지 않는 플래그를 읽는 곳 · 접두사 없는 새 ID · 그림 목록에 없는 인물 그림 · 결말 분류 표 이상
 * 오류가 하나라도 있으면 종료 코드 1.
 * 옵션: --write-legacy  지금 있는 ID 전부를 tools/legacy-ids.json 에 기록(접두사 규칙 이전 ID 목록)
 *       --quiet         경고 목록은 개수만 출력
 *       --images        실사·2D 중 한쪽에만 그림이 있는 인물을 모두 나열
 * 외부 패키지 없이 Node 18+ 만으로 돈다. 규칙: docs/게임 파일 구조와 데이터 규칙.md */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), GAME = path.join(ROOT, 'public/game');
const LEGACY = path.join(__dirname, 'legacy-ids.json');
const argv = new Set(process.argv.slice(2));
const errors = [], warns = [];
const E = (m) => errors.push(m), W = (m) => warns.push(m);

/* 접두사 없이 쓰기로 확정한 ID (2026-12). 저장 데이터·그림 파일 이름이 이 ID를 쓰므로 바꾸지 않는다. 새 ID는 여기 넣지 말고 접두사를 붙일 것. */
const PREFIX_EXCEPT = new Set([
  'ml_child_planning', 'ml_childcare_monthly', 'ml_family_shared_budget', 'ml_family_wedding', 'ml_first_rent',
  'ml_home_purchase', 'ml_job_change', 'ml_job_offer', 'ml_job_search', 'ml_layoff',
  'ml_medical_cost', 'ml_monthly_budget', 'ml_monthly_career', 'ml_monthly_wellbeing', 'ml_overtime',
  'ml_parent_retirement', 'ml_promotion', 'ml_retirement_planning', 'ml_savings', 'ml_skill_training',
  'ml_social_insurance', 'xuyan', 'zhoumingyuan',
  /* 12월 중순 이후 추가된 ID: 저장 데이터·동적 ID('rake_misunderstanding_'+시대 등) 호환을 위해 이름을 바꾸지 않는다 */
  'cheat_risk_modern', 'cheat_risk_palace', 'cheat_risk_tang',
  'i_pub', 'meet_sumanqing', 'ml_car_choice',
  'ml_hometown_intro', 'ml_housing_upgrade', 'ml_marriage_separation_followup',
  'ml_monthly_gift', 'ml_monthly_lifestyle', 'ml_partner_hidden_spending',
  'ml_partner_shared_arrears_crisis', 'ml_partner_shared_arrears_talk', 'ml_partner_spending_conflict',
  'rake_misunderstanding_modern', 'rake_misunderstanding_palace', 'rake_misunderstanding_tang',
  'rake_palace_heran_epilogue', 'rake_palace_heran_reject_aftermath', 'rake_palace_reapproach',
  'rake_palace_sumei_epilogue', 'rake_palace_sumei_reject_aftermath', 'rake_sumanqing_1',
  'rake_sumanqing_2', 'rake_sumanqing_3', 'rake_sumanqing_4',
  'rake_sumanqing_5', 'rake_sumanqing_5b', 'rake_sumanqing_6',
  'rake_sumanqing_love', 'rake_tang_liuruyan_epilogue', 'rake_tang_liuruyan_reject_aftermath',
  'rake_tang_pei_epilogue', 'rake_tang_pei_reject_aftermath', 'rake_tang_reapproach',
  'sumanqing',
]);

/* ── 1. 파일 순서 ── */
const html = fs.readFileSync(path.join(GAME, 'index.html'), 'utf8');
const files = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
if (!files.length) { console.error('index.html 에서 <script src> 를 찾지 못했습니다.'); process.exit(1); }
const SKIP = new Set(['js/main.js', 'js/settings.js', 'js/home.js']); // 화면을 그리는 파일은 데이터 점검에 필요 없음
const SRC = {}; files.forEach((f) => { SRC[f] = fs.readFileSync(path.join(GAME, f), 'utf8'); });

/* ── 2. 브라우저 흉내(최소) ── */
const stub = () => {
  const fn = function () { return P; };
  const P = new Proxy(fn, {
    get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? function* () {} : k === 'length' ? 0 : P,
    set: () => true, apply: () => P, construct: () => P, has: () => true,
  });
  return P;
};
const store = new Map();
const ctx = {
  console, Math, JSON, Date, Set, Map, Object, Array, String, Number, RegExp, Promise, URL, URLSearchParams, Symbol, Error,
  isNaN, parseInt, parseFloat, setTimeout: () => 0, clearTimeout: () => {}, requestAnimationFrame: () => 0,
  document: stub(), navigator: { userAgent: 'node' }, matchMedia: () => ({ matches: false, addEventListener() {} }),
  location: { search: '', hash: '', href: 'http://localhost/', pathname: '/' }, scrollTo() {}, addEventListener() {},
  localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) },
};
ctx.window = ctx; vm.createContext(ctx);
for (const f of files) {
  if (SKIP.has(f)) continue;
  try { vm.runInContext(SRC[f], ctx, { filename: f }); }
  catch (e) { E(`[읽기] ${f}: ${e.message}`); }
}
const get = (expr) => { try { return vm.runInContext(expr, ctx); } catch (e) { return undefined; } };
const G = get('G'), IMGS = get('IMGS') || {}, NS_RE = get('NS_RE') || /^(BJ|PC|CA|CP|CM|EX)_/;
if (!G) { E('G(시대 목록)를 만들지 못했습니다 — 위 [읽기] 오류부터 확인하세요.'); return report(); }

/* ── 3. 시대 데이터 규격(계약) ── */
const isPair = (v) => Array.isArray(v) && v.length === 2 && v.every((x) => typeof x === 'string');
const isText = (v) => typeof v === 'function' || isPair(v); // [한국어, 中文] 또는 상태에 따라 만드는 함수
const REQ = ['key', 'title', 'stats', 'death', 'people', 'scenes', 'end', 'inter'];
const GENDERS = new Set(['m', 'f', 'mf', 'opp', 'same', 'eu']); // eu: 환관
const allPeople = new Set(), allStats = new Set(), allIds = new Set();
for (const [gk, D] of Object.entries(G)) {
  const tag = `[${gk}]`;
  REQ.forEach((k) => { if (D[k] === undefined) E(`${tag} 필수 항목 없음: ${k}`); });
  if (!Array.isArray(D.stats)) continue;
  const stats = new Set();
  D.stats.forEach((s, i) => {
    if (!Array.isArray(s) || typeof s[0] !== 'string' || typeof s[1] !== 'string' || typeof s[2] !== 'string') E(`${tag} stats[${i}] 는 [키, 한국어, 中文] 이어야 함`);
    else { stats.add(s[0]); allStats.add(s[0]); }
  });
  if (!stats.has(D.death)) E(`${tag} death(${D.death}) 가 stats 에 없음`);
  if (D.title !== undefined && !isText(D.title)) E(`${tag} title 은 [한국어, 中文]`);
  // 인물
  const pid = new Set();
  (D.people || []).forEach((p, i) => {
    const at = `${tag} people[${i}]${p && p.id ? ' ' + p.id : ''}`;
    if (!p || typeof p.id !== 'string') return E(`${at} id 없음`);
    if (pid.has(p.id)) E(`${at} 인물 ID 중복`);
    pid.add(p.id); allPeople.add(p.id);
    if (!isText(p.n)) E(`${at} n(이름) 은 [한국어, 中文]`);
    if (p.role !== undefined && !isText(p.role)) E(`${at} role 은 [한국어, 中文]`);
    if (!GENDERS.has(p.g)) E(`${at} g(성별) 값 이상: ${p.g}`);
    if (typeof p.img === 'string' && p.img && !(IMGS.real || []).includes(p.img) && !(IMGS['2d'] || []).includes(p.img)) W(`${at} 그림 '${p.img}' 이 실사·2D 그림 목록 어디에도 없음(이름 글자로 표시됨)`);
  });
  // 고정 장면의 선택지
  const chkChoice = (o, at) => {
    if (!o || typeof o !== 'object') return;
    if (o.t !== undefined && !isText(o.t) && !(o.t === '' && o.tt)) E(`${at} t(선택지 문구) 는 [한국어, 中文] (상황별 문구면 t:'' + tt)`);
    if (o.r !== undefined && !isText(o.r)) E(`${at} r(결과 문구) 는 [한국어, 中文]`);
    for (const k of Object.keys(o.fx || {})) if (!stats.has(k) && k !== 'cash') E(`${at} fx 에 이 시대에 없는 스탯 '${k}'`);
    for (const k of Object.keys((o.req && o.req.st) || {})) if (!stats.has(k)) E(`${at} req.st 에 없는 스탯 '${k}'`);
    for (const k of Object.keys(o.rel || {})) if (!pid.has(k)) E(`${at} rel 에 이 시대에 없는 인물 '${k}'`);
    for (const k of Object.keys((o.req && o.req.rel) || {})) if (!pid.has(k)) E(`${at} req.rel 에 없는 인물 '${k}'`);
  };
  (D.scenes || []).forEach((sc, i) => {
    const at = `${tag} scenes[${i}] ${sc && sc.y}`;
    if (!sc || sc.y === undefined) return E(`${at} y(연도) 없음`);
    if (!isText(sc.t)) E(`${at} t(제목) 은 [한국어, 中文]`);
    if (Array.isArray(sc.c)) {
      sc.c.forEach((o, j) => chkChoice(o, `${at} c[${j}]`));
      const byText = {};
      sc.c.forEach((o, j) => { const k = o && isText(o.t) && o.t[0]; if (k) (byText[k] = byText[k] || []).push(j); });
      Object.keys(byText).forEach((k) => { if (byText[k].length > 1) W(`${at} 선택지 문구 중복 c[${byText[k].join('], c[')}] — 출신(o) 조건이 달라도 문구를 구분: '${k.slice(0, 24)}'`); });
    }
  });
  // 사건
  const seen = new Set();
  (D.inter || []).forEach((e, i) => {
    const at = `${tag} inter[${i}] ${e && e.id}`;
    if (!e || typeof e.id !== 'string' || !e.id) return E(`${at} id 없음`);
    if (seen.has(e.id)) E(`${at} 같은 시대 안에서 사건 ID 중복 — 한쪽이 영영 안 나올 수 있음(접두사로 구분)`);
    seen.add(e.id); allIds.add(e.id);
    if (typeof e.cond !== 'function' || typeof e.make !== 'function') E(`${at} cond·make 함수가 필요`);
    if (typeof e.y0 === 'number' && typeof e.y1 === 'number' && e.y0 > e.y1) E(`${at} y0(${e.y0}) > y1(${e.y1})`);
  });
  (D.daily || []).forEach((e) => e && e.id && allIds.add(e.id));
  // 결말 분류
  if (D.kinds) {
    const all = [...(D.kinds.bad || []), ...(D.kinds.mid || []), ...(D.kinds.happy || [])];
    const dup = all.filter((t, i) => all.indexOf(t) !== i);
    if (dup.length) W(`${tag} 결말 분류에 같은 제목이 두 번: ${[...new Set(dup)].join(', ')}`);
    const src = Object.values(SRC).join('\n');
    // 전반부 결산 제목('유형 — 등급')은 실행 중에 조합되므로 소스에 문자열로 없다.
    const M = D.semi;
    const composed = new Set(M && M.name && M.grade ? Object.values(M.name).flatMap((n) => Object.values(M.grade).map((g) => `${n[0]} — ${g[0]}`)) : []);
    all.forEach((t) => { if (!composed.has(t) && !src.includes(`'${t}'`) && !src.includes(`"${t}"`)) W(`${tag} 결말 분류의 '${t}' 와 같은 제목의 결말 문구를 찾지 못함`); });
  }
}

/* ── 3-2. 그림 파일: 코드가 부르는 그림이 실제 폴더에 있는지 (대소문자까지 구분 — 배포 서버와 같은 기준) ── */
const imgInfo = [];
let imgChecked = 0;
{
  const dirs = {};
  const ls = (d) => { // img/ 아래 폴더의 파일 이름 목록
    if (!dirs[d]) try { dirs[d] = new Set(fs.readdirSync(path.join(GAME, 'img', d), { withFileTypes: true }).filter((x) => x.isFile()).map((x) => x.name)); } catch (e) { dirs[d] = new Set(); }
    return dirs[d];
  };
  const need = (rel, why) => {
    imgChecked++;
    if (!ls(path.posix.dirname(rel)).has(path.posix.basename(rel))) E(`[그림] img/${rel} 파일이 없음 — ${why}`);
  };
  const styles = Object.keys(IMGS);
  if (!styles.length) E('[그림] config.js 의 IMGS 목록을 읽지 못함');
  // 인물 그림 목록 ↔ 폴더
  for (const st of styles) {
    const reg = new Set(IMGS[st]);
    if (reg.size !== IMGS[st].length) W(`[그림] IMGS.${st} 에 같은 이름이 두 번 있음`);
    reg.forEach((k) => need(`${st}/${k}.jpg`, `config.js IMGS.${st} 에 등록됨`));
    ls(st).forEach((f) => { if (!f.endsWith('.jpg') || !reg.has(f.slice(0, -4))) W(`[그림] img/${st}/${f} 가 IMGS.${st} 에 없어 인물 그림으로 쓰이지 않음`); });
  }
  // 한쪽 화풍에만 있는 인물(다른 화풍에서는 이름 글자로 표시). 그림이 상황별 함수인 인물은 건너뛴다
  const seenP = new Set(); // hist 는 1부·2부 인물을 합친 시대라 같은 인물이 두 번 나온다
  for (const D of Object.values(G)) (D.people || []).forEach((p) => {
    if (!p || typeof p.img !== 'string' || !p.img || seenP.has(p.id)) return;
    seenP.add(p.id);
    const lack = styles.filter((st) => !IMGS[st].includes(p.img));
    if (lack.length && lack.length < styles.length) imgInfo.push(`${isText(p.n) && Array.isArray(p.n) ? p.n[0] + ' ' : ''}${p.id} (${p.img}): ${lack.map((st) => (st === 'real' ? '실사' : '2D')).join('·')} 없음`);
  });
  // 장면 배경
  const BG = get('SCENE_BG'), SHARED = get('SCENE_SHARED'), ONLY = get('SCENE_ONLY'), BG2D = get('SCENE_2D');
  if (!BG || !SHARED || !ONLY || !BG2D) E('[그림] engine.js 의 장면 배경 표(SCENE_BG·SHARED·ONLY·2D)를 읽지 못함');
  else {
    const used = new Set();
    for (const key of new Set(Object.values(BG))) {
      const names = SHARED.includes(key) ? [key] : (ONLY[key] ? [ONLY[key]] : ['f', 'm']).map((g) => `${key}_${g}`);
      const title = Object.keys(BG).find((t) => BG[t] === key);
      names.forEach((n) => { used.add(n); need(`scene/${n}.jpg`, `장면 배경 '${title}'`); });
    }
    BG2D.forEach((n) => { need(`scene/2d/${n}.jpg`, 'engine.js SCENE_2D 에 등록됨'); if (!used.has(n)) W(`[그림] SCENE_2D 의 '${n}' 을 쓰는 장면이 없음`); });
    ls('scene/2d').forEach((f) => { if (!BG2D.includes(f.replace(/\.jpg$/, ''))) W(`[그림] img/scene/2d/${f} 가 SCENE_2D 에 없어 화면에 나오지 않음`); });
  }
  // 시작 화면·이어하기 대표 그림
  for (const st of styles) {
    need(`thumb/style_${st}.jpg`, '화풍 선택');
    for (const v of ['modern', 'hist']) for (const g of ['f', 'm']) need(`thumb/${st}_${v}_${g}.jpg`, '시대·성별 대표 그림');
  }
  // 소스에 완성된 경로로 적힌 그림
  const lit = new Map();
  for (const f of ['index.html', ...files]) {
    const src = f === 'index.html' ? html : SRC[f];
    for (const m of src.matchAll(/["'`(]img\/([\w./-]+\.(?:jpg|png|webp|svg))["'`)]/g)) if (!lit.has(m[1])) lit.set(m[1], f);
  }
  lit.forEach((f, rel) => need(rel, `${f} 에 적힘`));
}

/* ── 4. 소스 훑기: 사건 안 선택지(동적으로 만들어지는 것)의 스탯 키·인물 ID·플래그 ── */
const ERA_STATS = {}; // 파일별 허용 스탯
for (const f of files) {
  const m = /eras\/(beijing|pingcheng|changan|hist)\.js$/.exec(f);
  const key = m && { beijing: 'modern', pingcheng: 'palace', changan: 'tang', hist: 'hist' }[m[1]];
  ERA_STATS[f] = key && G[key] ? new Set(G[key].stats.map((s) => s[0])) : allStats;
}
// 시대극 경제 효과 키는 능력치가 아니라 engine.js 의 applyHistoricalEconomyEffect 가 처리한다
const ECON_KEYS = new Set([...SRC['js/engine.js'].matchAll(/^\s*(econ_\w+): \[/gm)].map((m) => m[1]));
const lineOf = (s, i) => s.slice(0, i).split('\n').length;
const setFlags = new Set(), readFlags = [];
for (const f of files) {
  const s = SRC[f];
  for (const m of s.matchAll(/\bfx:\{([^{}]*)\}/g)) for (const k of m[1].matchAll(/(?:^|,)\s*([A-Za-z_$][\w$]*)\s*:/g))
    if (!ERA_STATS[f].has(k[1]) && k[1] !== 'cash' && !(f === 'js/eras/hist.js' && ECON_KEYS.has(k[1]))) E(`[${f}:${lineOf(s, m.index)}] fx 에 없는 스탯 '${k[1]}'${ERA_STATS[f] === allStats ? '' : ' (이 시대 스탯: ' + [...ERA_STATS[f]].join('·') + ')'}`);
    for (const m of s.matchAll(/\bst:\{([^{}]*)\}/g)) for (const k of m[1].matchAll(/(?:^|,)\s*([A-Za-z_$][\w$]*)\s*:/g))
    if (!ERA_STATS[f].has(k[1])) E(`[${f}:${lineOf(s, m.index)}] req.st 에 없는 스탯 '${k[1]}'`);
  for (const m of s.matchAll(/\b(?:rel|rl):\{([^{}]*)\}/g)) for (const k of m[1].matchAll(/(?:^|,)\s*([A-Za-z_$][\w$]*)\s*:/g))
    if (!allPeople.has(k[1]) && k[1] !== 'P') E(`[${f}:${lineOf(s, m.index)}] rel 에 없는 인물 ID '${k[1]}'`);
  for (const m of s.matchAll(/\bset:\[([^\]]*)\]/g)) for (const k of m[1].matchAll(/'([^']+)'/g)) setFlags.add(k[1]);
  for (const m of s.matchAll(/\bflag:'([^']+)'/g)) setFlags.add(m[1]); // 이벤트 정의의 flag: 는 선택 시 set 으로 세워진다
  for (const m of s.matchAll(/\.f\.add\(([^()]*)\)/g)) for (const k of m[1].matchAll(/'([^']+)'/g)) setFlags.add(k[1]);
  for (const m of s.matchAll(/(?:\b[sSx]\.f\.has|(?<![.\w$])has)\('([^']+)'\)/g)) readFlags.push([m[1], f, lineOf(s, m.index)]);
}
const dynSet = Object.values(SRC).join('\n'); // 템플릿으로 만들어지는 플래그는 앞부분만 확인
const reported = new Set();
for (const [fl, f, ln] of readFlags) {
  if (setFlags.has(fl) || reported.has(fl)) continue;
  const stem = fl.replace(/[_\d]+$/, '');
  if (stem.length > 2 && (dynSet.includes(`'${stem}_'+`) || dynSet.includes('`' + stem + '_${') || dynSet.includes(`'${stem}'+`))) continue;
  reported.add(fl); W(`[${f}:${ln}] 플래그 '${fl}' 를 읽지만 세우는 곳을 찾지 못함(오타?)`);
}

/* ── 5. ID 네임스페이스 ── */
/* ── 도감 무결성: 필수 필드 · [한, 中] 형태 · id 중복 ── */
const DEX = get('window.DEX');
if (DEX) {
  const seenDex = new Set();
  DEX.dups.forEach((d) => E(`[도감] id 중복 또는 id 없음: ${d}`));
  DEX.custom().forEach((x) => {
    const t = `[도감 ${x.id}]`;
    if (seenDex.has(x.id)) E(`${t} id 중복`); seenDex.add(x.id);
    if (allPeople.has(x.id) && !x.game) E(`${t} 시대 인물 id 와 겹침`);
    if (!G[x.era]) E(`${t} era '${x.era}' 가 시대 목록에 없음`);
    if (!isPair(x.n)) E(`${t} n 은 [한국어, 中文]`);
    if (!isPair(x.role)) E(`${t} role 은 [한국어, 中文]`);
    if (x.from && !isPair(x.from)) E(`${t} from 은 [한국어, 中文]`);
    if (!Array.isArray(x.tags)) E(`${t} tags 는 배열`);
    if (!NS_RE.test(x.id)) W(`${t} 시대 접두사(BJ_/PC_/CA_/CP_/CM_/EX_)가 없음`);
  });
}
const ids = [...allIds, ...allPeople].sort();
if (argv.has('--write-legacy')) {
  fs.writeFileSync(LEGACY, JSON.stringify({ note: '접두사 규칙(BJ_/PC_/CA_/CP_/CM_/EX_) 이전부터 있던 ID. 저장 데이터 호환을 위해 이름을 바꾸지 않는다. 새 ID는 이 목록에 넣지 말고 접두사를 붙일 것.', ids }, null, 1) + '\n');
  console.log(`legacy-ids.json 에 ${ids.length}개 기록`);
} else if (fs.existsSync(LEGACY)) {
  const legacy = new Set(JSON.parse(fs.readFileSync(LEGACY, 'utf8')).ids);
  ids.filter((id) => !legacy.has(id) && !NS_RE.test(id) && !PREFIX_EXCEPT.has(id)).forEach((id) => W(`새 ID '${id}' 에 시대 접두사(BJ_/PC_/CA_/CP_/CM_/EX_)가 없음`));
}

function report() {
  const kinds = G ? Object.entries(G).filter(([, D]) => D.kinds).map(([k, D]) => `${k} 나쁨/보통/좋음 ${D.kinds.bad.length}/${D.kinds.mid.length}/${D.kinds.happy.length}`) : [];
  console.log(`파일 ${files.length}개 · 시대 ${G ? Object.keys(G).length : 0}개 · 인물 ${allPeople.size} · 사건·일상 ID ${allIds.size}`);
  if (kinds.length) console.log('결말 구성: ' + kinds.join(' · '));
  console.log(`그림 파일 확인 ${imgChecked}건 · 한쪽 화풍에만 그림이 있는 인물 ${imgInfo.length}명${imgInfo.length && !argv.has('--images') ? ' (목록: node tools/check-game.js --images)' : ''}`);
  if (argv.has('--images')) imgInfo.forEach((x) => console.log('  - ' + x));
  if (argv.has('--quiet')) console.log(`경고 ${warns.length}건`); else warns.forEach((w) => console.log('경고 ' + w));
  errors.forEach((e) => console.log('오류 ' + e));
  console.log(errors.length ? `\n✗ 오류 ${errors.length}건` : `\n✓ 오류 없음 (경고 ${warns.length}건)`);
  process.exitCode = errors.length ? 1 : 0;
}
report();
