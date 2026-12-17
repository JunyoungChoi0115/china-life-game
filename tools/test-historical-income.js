const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const source = fs.readFileSync('public/game/js/expansions/economy_ops.js', 'utf8');
const start = source.indexOf('const WEI_FAMILY_INCOME=');
const end = source.indexOf('function tradePanelHTML()', start);
assert(start >= 0 && end > start, '시대극 정산 함수를 찾을 수 없습니다.');

const math = Object.create(Math);
math.random = () => 0.5;
const sandbox = {
  Math: math,
  BIZ_PROFIT: { shop:[[-300,900],[-600,900],[-1200,400]], workshop:[[-150,500],[-300,600],[-600,200]], caravan:[[-600,1500],[-900,1600],[-1800,700]] },
  BIZ_NAME: { shop:['商铺','점포'], workshop:['作坊','공방'], caravan:['商队','대상'] },
  syncDebt: () => {},
  econRand: (a, b) => a + Math.floor(math.random() * (b - a + 1))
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
    g: 'hist', i: 0, p: { g: 'm' }, v: { wit: 4 }, D: { scenes: [{ y: String(year) }] },
    economy: {
      era, origin, settledI: undefined,
      currency: { amount: 0 },
      goods: { grain: 0, silk: 0, livestock: 0 },
      assets: { shop: 0, workshop: 0, caravan: 0 },
      debt: { principal: 0 },
      status: { reputation: 0, officialRank: null, examStudy: 0, examPassed: false, examAttemptI: null, studyI: null, rankSinceI: null }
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


test('당나라 서생 가문은 18개 시기 동안 정기 수입을 축적한다', () => {
  const years = [725,727,729,733,734,736,737,740,742,744,745,747,748,751,752,755,756,756];
  const s = makeState('tang', 'hm', 725);
  for (let i = 0; i < years.length; i++) {
    s.i = i; s.D.scenes[i] = { y: String(years[i]) };
    sandbox.histPeriodSettle(s, []);
  }
  assert.strictEqual(s.economy.currency.amount, 1680);
});
test('당나라 소그드 상인은 서생보다 높은 정기 수입을 얻는다', () => {
  const years = [725,727,729,733,734,736,737,740,742,744,745,747,748,751,752,755,756,756];
  const s = makeState('tang', 'sog', 725);
  for (let i = 0; i < years.length; i++) {
    s.i = i; s.D.scenes[i] = { y: String(years[i]) };
    sandbox.histPeriodSettle(s, []);
  }
  assert.strictEqual(s.economy.currency.amount, 4020);
});
test('당나라에서 1,500문으로 점포를 매입할 수 있다', () => {
  const s = makeState('tang', 'hm', 725);
  s.economy.currency.amount = 1700;
  assert.strictEqual(sandbox.buyHistoricalAsset(s, 'shop'), true);
  assert.strictEqual(s.economy.currency.amount, 200);
  assert.strictEqual(s.economy.assets.shop, 1);
});
test('한 시기에 사업체를 중복 매입할 수 없다', () => {
  const s = makeState('tang', 'hm', 725);
  s.economy.currency.amount = 5000;
  assert.strictEqual(sandbox.buyHistoricalAsset(s, 'shop'), true);
  assert.strictEqual(sandbox.buyHistoricalAsset(s, 'workshop'), false);
  assert.strictEqual(s.economy.assets.workshop, 0);
});
test('북위에서는 동전으로 당나라 사업체를 매입할 수 없다', () => {
  const s = makeState('northern_wei', 'han', 436);
  s.economy.currency.amount = 5000;
  assert.strictEqual(sandbox.buyHistoricalAsset(s, 'shop'), false);
  assert.strictEqual(s.economy.assets.shop, 0);
});


test('매입한 점포는 다음 시기부터 정기 손익에 반영된다', () => {
  const s = makeState('tang', 'hm', 725);
  s.economy.currency.amount = 1700;
  assert.strictEqual(sandbox.buyHistoricalAsset(s, 'shop'), true);
  s.i = 1; s.D.scenes[1] = { y: '727' };
  sandbox.histPeriodSettle(s, []);
  assert.strictEqual(s.economy.currency.amount, 600);
});
test('안사의 난 시기 점포 손실은 부채로 남을 수 있다', () => {
  const s = makeState('tang', 'hm', 755);
  s.economy.currency.amount = 200;
  s.economy.assets.shop = 1;
  sandbox.histPeriodSettle(s, []);
  assert.strictEqual(s.economy.currency.amount, 0);
  assert.strictEqual(s.economy.debt.principal, 140);
});


test('당나라 토지는 소작료에서 유지비를 뺀 순수입을 낸다', () => {
  const s = makeState('tang', 'hm', 740);
  s.economy.assets.land = 1;
  sandbox.histPeriodSettle(s, []);
  assert.strictEqual(s.economy.currency.amount, 280);
});
test('안사의 난 이후 토지 소작료도 감소한다', () => {
  const s = makeState('tang', 'hm', 755);
  s.economy.assets.land = 1;
  sandbox.histPeriodSettle(s, []);
  assert.strictEqual(s.economy.currency.amount, 100);
});
test('토지를 매입하고 다음 시기에 매각할 수 있다', () => {
  const s = makeState('tang', 'hm', 725);
  s.economy.currency.amount = 2500;
  assert.strictEqual(sandbox.buyHistoricalAsset(s, 'land'), true);
  assert.strictEqual(s.economy.currency.amount, 500);
  s.i = 1; s.D.scenes[1] = { y: '727' };
  assert.strictEqual(sandbox.sellHistoricalAsset(s, 'land'), true);
  assert.strictEqual(s.economy.assets.land, 0);
  assert.strictEqual(s.economy.currency.amount, 1700);
});
test('과거 준비는 시기마다 한 번이며 응시 비용을 차감한다', () => {
  const s = makeState('tang', 'hm', 725);
  s.economy.currency.amount = 1000;
  for (let i = 0; i < 3; i++) {
    s.i = i; s.D.scenes[i] = { y: String(725 + i) };
    assert.strictEqual(sandbox.prepareTangExam(s), true);
    assert.strictEqual(sandbox.prepareTangExam(s), false);
  }
  assert.strictEqual(s.economy.status.examStudy, 3);
  assert.strictEqual(s.economy.currency.amount, 700);
});
test('과거 합격 시 9품 문관이 되고 관직 녹봉을 받는다', () => {
  const s = makeState('tang', 'hm', 725);
  s.economy.currency.amount = 1000;
  s.economy.status.examStudy = 3;
  s.i = 3; s.D.scenes[3] = { y: '733' };
  const oldRandom = Math.random; Math.random = () => 0;
  try { assert.strictEqual(sandbox.attemptTangExam(s), true); }
  finally { Math.random = oldRandom; }
  assert.strictEqual(s.economy.status.officialRank, 9);
  s.i = 4; s.D.scenes[4] = { y: '734' };
  sandbox.histPeriodSettle(s, []);
  assert.strictEqual(s.economy.currency.amount, 680);
});
test('평판과 근속 기간이 쌓이면 9품에서 8품으로 승진한다', () => {
  const s = makeState('tang', 'hm', 733);
  s.i = 3; s.D.scenes[3] = { y: '733' };
  s.economy.status.officialRank = 9;
  s.economy.status.rankSinceI = 0;
  s.economy.status.reputation = 2;
  sandbox.histPeriodSettle(s, []);
  assert.strictEqual(s.economy.status.officialRank, 8);
  assert.strictEqual(s.economy.currency.amount, 240);
});

console.log('\n결과:', passed, '통과 /', failed, '실패');
process.exitCode = failed ? 1 : 0;
