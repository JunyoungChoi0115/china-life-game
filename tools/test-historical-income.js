const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const source = fs.readFileSync('public/game/js/expansions/economy_ops.js', 'utf8');
const start = source.indexOf('function histPeriodSettle(s,fx)');
const end = source.indexOf('/* ───── 월간 거래 */', start);
assert(start >= 0 && end > start, '시대극 정산 함수를 찾을 수 없습니다.');

const sandbox = {
  BIZ_PROFIT: {},
  econRand: (a) => a,
  syncDebt: () => {}
};
vm.createContext(sandbox);
vm.runInContext(source.slice(start, end), sandbox);

let passed = 0;
let failed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('PASS', name); }
  catch (error) { failed++; console.log('FAIL', name, '-', error.message); }
}
function makeState(era, origin, year) {
  return {
    g: 'hist', i: 0, D: { scenes: [{ y: String(year) }] },
    economy: {
      era, origin, settledI: undefined,
      currency: { amount: 0 },
      goods: { grain: 0, silk: 0, livestock: 0 },
      assets: { shop: 0, workshop: 0, caravan: 0 },
      debt: { principal: 0 }
    }
  };
}

test('당나라 한문 서생 가문은 자산 없이도 정기 수입을 얻는다', () => {
  const s = makeState('tang', 'hm', 725), fx = [];
  sandbox.histPeriodSettle(s, fx);
  assert.strictEqual(s.economy.currency.amount, 100);
  assert.ok(fx.some(x => x.includes('가문 정기 수입')));
});
test('당나라 소그드 상인 가문은 더 높은 상단 몫을 얻는다', () => {
  const s = makeState('tang', 'sog', 725);
  sandbox.histPeriodSettle(s, []);
  assert.strictEqual(s.economy.currency.amount, 240);
});
test('안사의 난 이후 정기 수입은 감소한다', () => {
  const s = makeState('tang', 'hm', 755);
  sandbox.histPeriodSettle(s, []);
  assert.strictEqual(s.economy.currency.amount, 60);
});
test('북위 한족 문관 가문은 곡물과 비단 현물 수입을 얻는다', () => {
  const s = makeState('northern_wei', 'han', 436);
  sandbox.histPeriodSettle(s, []);
  assert.strictEqual(s.economy.goods.grain, 1);
  assert.strictEqual(s.economy.goods.silk, 1);
  assert.strictEqual(s.economy.currency.amount, 0);
});
test('북위 정육점 가문은 곡물 품삯을 얻는다', () => {
  const s = makeState('northern_wei', 'tu', 436);
  sandbox.histPeriodSettle(s, []);
  assert.strictEqual(s.economy.goods.grain, 2);
});
test('같은 장면의 정산은 중복 지급하지 않는다', () => {
  const s = makeState('tang', 'hm', 725);
  sandbox.histPeriodSettle(s, []);
  sandbox.histPeriodSettle(s, []);
  assert.strictEqual(s.economy.currency.amount, 100);
});

console.log('\n결과:', passed, '통과 /', failed, '실패');
process.exitCode = failed ? 1 : 0;
