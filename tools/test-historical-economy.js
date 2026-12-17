const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const source = fs.readFileSync('public/game/js/engine.js', 'utf8');
const start = source.indexOf('function createHistoricalEconomy(s)');
const end = source.indexOf('\nfunction ', source.indexOf('function transitionHistoricalEconomy(s)') + 10);

assert(start >= 0 && end > start, '경제 함수 위치를 찾을 수 없습니다.');

const sandbox = { console };
vm.createContext(sandbox);
vm.runInContext(source.slice(start, end), sandbox);

const {
  createHistoricalEconomy,
  applyHistoricalEconomyEffect,
  applyHistoricalOriginLegacy,
  transitionHistoricalEconomy
} = sandbox;

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log('PASS', name);
  } catch (error) {
    failed++;
    console.log('FAIL', name, '-', error.message);
  }
}

function makeState(part2 = false, origin = 'mer') {
  const s = {
    g: 'hist',
    part2,
    p: { o: origin, o2: 'hm' }
  };
  s.economy = createHistoricalEconomy(s);
  return s;
}

test('북위 경제 초기화', () => {
  const s = makeState();
  assert.strictEqual(s.economy.era, 'northern_wei');
  assert.strictEqual(s.economy.currency.system, 'in_kind');
  assert.strictEqual(s.economy.currency.amount, 0);
});

test('당나라 경제는 과거·관직·상속 상태를 초기화한다', () => {
  const s = makeState(true);
  assert.strictEqual(s.economy.status.examStudy, 0);
  assert.strictEqual(s.economy.status.examPassed, false);
  assert.strictEqual(s.economy.status.officialRank, null);
  assert.strictEqual(s.economy.status.inheritanceDistribution, null);
});

test('당나라 경제 초기화', () => {
  const s = makeState(true);
  assert.strictEqual(s.economy.era, 'tang');
  assert.strictEqual(s.economy.currency.unit, '문');
  assert.strictEqual(s.economy.currency.system, 'coin');
});

test('상인 출신 초기 유산', () => {
  const s = makeState(false, 'mer');
  applyHistoricalOriginLegacy(s, 'mer');
  assert.strictEqual(s.economy.goods.silk, 3);
  assert.strictEqual(s.economy.goods.valuables, 1);
  assert.strictEqual(s.economy.assets.caravan, 1);
  assert.strictEqual(s.economy.legacy.heritage.length, 1);
});

test('의관 출신 초기 약재', () => {
  const s = makeState(false, 'med');
  applyHistoricalOriginLegacy(s, 'med');
  assert.strictEqual(s.economy.goods.medicinal, 3);
});

test('예인 출신 초기 악기', () => {
  const s = makeState(false, 'art');
  applyHistoricalOriginLegacy(s, 'art');
  assert.strictEqual(s.economy.goods.instruments, 2);
});

test('사찰 출신 무형 유산', () => {
  const s = makeState(false, 'temple');
  applyHistoricalOriginLegacy(s, 'temple');
  assert.strictEqual(s.economy.legacy.heritage[0].id, 'sanctuary_network');
});

test('궁중 출신 무형 유산', () => {
  const s = makeState(false, 'palace');
  applyHistoricalOriginLegacy(s, 'palace');
  assert.strictEqual(s.economy.legacy.heritage[0].id, 'court_connections');
});

test('경제 재화 증가 및 감소', () => {
  const s = makeState();
  const fx = [];
  applyHistoricalEconomyEffect('econ_silk', 5, s, fx);
  applyHistoricalEconomyEffect('econ_silk', -2, s, fx);
  assert.strictEqual(s.economy.goods.silk, 3);
});

test('재화 하한 0 적용', () => {
  const s = makeState();
  applyHistoricalEconomyEffect('econ_grain', -10, s, []);
  assert.strictEqual(s.economy.goods.grain, 0);
});

test('북위 동전 효과 차단', () => {
  const s = makeState();
  const fx = [];
  applyHistoricalEconomyEffect('econ_currency', 100, s, fx);
  assert.strictEqual(s.economy.currency.amount, 0);
  assert.ok(fx.length > 0);
});

test('당나라 동전 효과 적용', () => {
  const s = makeState(true);
  applyHistoricalEconomyEffect('econ_currency', 100, s, []);
  assert.strictEqual(s.economy.currency.amount, 100);
});

test('자산 증가', () => {
  const s = makeState();
  applyHistoricalEconomyEffect('econ_land', 2, s, []);
  assert.strictEqual(s.economy.assets.land, 2);
});

test('부채 증가 및 하한', () => {
  const s = makeState();
  applyHistoricalEconomyEffect('econ_debt', 100, s, []);
  applyHistoricalEconomyEffect('econ_debt', -150, s, []);
  assert.strictEqual(s.economy.debt.principal, 0);
});

test('평판 상한 및 하한', () => {
  const s = makeState();
  applyHistoricalEconomyEffect('econ_reputation', 150, s, []);
  assert.strictEqual(s.economy.status.reputation, 100);
  applyHistoricalEconomyEffect('econ_reputation', -250, s, []);
  assert.strictEqual(s.economy.status.reputation, -100);
});

test('알 수 없는 경제 효과는 미처리 반환', () => {
  const s = makeState();
  assert.strictEqual(applyHistoricalEconomyEffect('econ_unknown', 1, s, []), false);
});

test('일반 게임 상태는 경제 효과 미처리', () => {
  const s = { g: 'modern' };
  assert.strictEqual(applyHistoricalEconomyEffect('econ_silk', 1, s, []), false);
});

test('북위 재산과 채무의 당나라 이월', () => {
  const s = makeState();
  s.economy.goods.silk = 3;
  s.economy.assets.caravan = 1;
  s.economy.status.reputation = 20;
  s.economy.debt = {
    principal: 100,
    unit: '곡물',
    dueYear: 450,
    creditor: '인근 상인'
  };
  transitionHistoricalEconomy(s);
  assert.strictEqual(s.economy.era, 'tang');
  assert.strictEqual(s.economy.currency.amount, 0);
  assert.strictEqual(s.economy.goods.silk, 0);
  assert.strictEqual(s.economy.assets.caravan, 0);
  assert.strictEqual(s.economy.legacy.assets.length, 2);
  assert.strictEqual(s.economy.legacy.debts[0].principal, 100);
  assert.strictEqual(s.economy.legacy.debts[0].unit, '곡물');
  assert.strictEqual(s.economy.legacy.reputation, 20);
});

test('재산과 유산이 없어도 무형 유산 보존', () => {
  const s = makeState(false, 'med');
  applyHistoricalOriginLegacy(s, 'med');
  transitionHistoricalEconomy(s);
  assert.strictEqual(s.economy.legacy.heritage[0].id, 'medical_knowledge');
  assert.strictEqual(s.economy.legacy.inherited, true);
});

test('당나라 전환 중복 실행 방지', () => {
  const s = makeState();
  s.economy.debt.principal = 50;
  transitionHistoricalEconomy(s);
  transitionHistoricalEconomy(s);
  assert.strictEqual(s.economy.legacy.debts.length, 1);
});

test('JSON 저장·복원 시 경제 데이터 보존', () => {
  const s = makeState();
  s.economy.goods.silk = 7;
  s.economy.legacy.heritage.push({ id: 'test', name: 'test' });
  const restored = JSON.parse(JSON.stringify(s));
  assert.strictEqual(restored.economy.goods.silk, 7);
  assert.strictEqual(restored.economy.legacy.heritage[0].id, 'test');
});

test('기존 세이브 누락 필드 보충 로직', () => {
  const s = makeState();
  const saved = { goods: { silk: 9 }, legacy: { heritage: [{ id: 'old' }] } };
  const base = createHistoricalEconomy(s);
  const merged = {
    ...base,
    ...saved,
    currency: { ...base.currency, ...(saved.currency || {}) },
    goods: { ...base.goods, medicinal: 0, instruments: 0, ...(saved.goods || {}) },
    assets: { ...base.assets, ...(saved.assets || {}) },
    debt: { ...base.debt, ...(saved.debt || {}) },
    status: { ...base.status, ...(saved.status || {}) },
    legacy: {
      ...base.legacy,
      ...(saved.legacy || {}),
      assets: Array.isArray(saved.legacy?.assets) ? saved.legacy.assets : [],
      heritage: Array.isArray(saved.legacy?.heritage) ? saved.legacy.heritage : [],
      debts: Array.isArray(saved.legacy?.debts) ? saved.legacy.debts : []
    }
  };
  assert.strictEqual(merged.goods.silk, 9);
  assert.strictEqual(merged.goods.grain, 0);
  assert.strictEqual(merged.legacy.heritage[0].id, 'old');
  assert.deepStrictEqual(merged.legacy.debts, []);
});

console.log('\n결과:', passed, '통과 /', failed, '실패');
process.exitCode = failed ? 1 : 0;
