const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const source = fs.readFileSync('public/game/js/expansions/economy_ops.js', 'utf8');
const start = source.indexOf('const HIST_ASSET_COST=');
const end = source.indexOf('function tradePanelHTML()', start);
assert(start >= 0 && end > start, '시대극 정산 함수를 찾을 수 없습니다.');

const math = Object.create(Math);
math.random = () => 0.5;
const sandbox = {
  Math: math,
  BIZ_PROFIT: { shop:[[-300,900],[-600,900],[-1200,400]], workshop:[[-150,500],[-300,600],[-600,200]], caravan:[[-600,1500],[-900,1600],[-1800,700]] },
  BIZ_NAME: { shop:['商铺','점포'], workshop:['作坊','공방'], caravan:['商队','대상'] },
  syncDebt: () => {}
};
vm.createContext(sandbox);
vm.runInContext(source.slice(start, end), sandbox);

let passed = 0;
let failed = 0;
function test(name, fn) {
  try { fn(); passed++; 
test('북위에서 물려받은 재화와 가산의 평가액을 계산한다', () => {
  const s = makeState('tang', 'hm', 725);
  s.economy.legacy.assets = [
    { category: 'goods', name: 'grain', amount: 2 },
    { category: 'goods', name: 'silk', amount: 1 },
    { category: 'assets', name: 'land', amount: 1 }
  ];
  const preview = sandbox.historicalInheritancePreview(s);
  assert.strictEqual(preview.totalValue, 690);
  assert.strictEqual(preview.itemCount, 3);
});
test('유산이 없거나 북위 단계에서는 당나라 상속 분배가 열리지 않는다', () => {
  const s = makeState('tang', 'hm', 725);
  assert.strictEqual(sandbox.historicalInheritanceAvailable(s), false);
  s.economy.era = 'northern_wei';
  s.economy.legacy.assets = [{ category: 'goods', name: 'grain', amount: 2 }];
  assert.strictEqual(sandbox.historicalInheritanceAvailable(s), false);
});
test('현물 재산이 없어도 가문의 무형 유산이 있으면 계승 사건이 열린다', () => {
  const s = makeState('tang', 'hm', 725);
  s.economy.legacy.heritage = [{ id: 'scribal_records', name: '문서·법도 전통' }];
  assert.strictEqual(sandbox.historicalInheritanceAvailable(s), true);
  const result = sandbox.settleHistoricalInheritance(s, 'caregiver');
  assert.strictEqual(result.received, 0);
  assert.strictEqual(s.economy.status.reputation, 3);
});
test('후계자 우선 상속은 평가액의 70퍼센트를 지급한다', () => {
  const s = makeState('tang', 'hm', 725);
  s.economy.legacy.assets = [{ category: 'goods', name: 'silk', amount: 2 }];
  const result = sandbox.settleHistoricalInheritance(s, 'successor');
  assert.strictEqual(result.received, 252);
  assert.strictEqual(s.economy.currency.amount, 252);
  assert.strictEqual(s.economy.legacy.distribution.retained, 108);
});
test('형제자매 균등 분배는 평가액의 45퍼센트와 평판을 지급한다', () => {
  const s = makeState('tang', 'hm', 725);
  s.economy.legacy.assets = [{ category: 'goods', name: 'grain', amount: 10 }];
  const result = sandbox.settleHistoricalInheritance(s, 'equal');
  assert.strictEqual(result.received, 360);
  assert.strictEqual(s.economy.status.reputation, 2);
});
test('부모 봉양과 가문 관리를 맡으면 60퍼센트와 평판을 얻는다', () => {
  const s = makeState('tang', 'hm', 725);
  s.economy.legacy.assets = [{ category: 'assets', name: 'residence', amount: 1 }];
  const result = sandbox.settleHistoricalInheritance(s, 'caregiver');
  assert.strictEqual(result.received, 300);
  assert.strictEqual(s.economy.status.reputation, 3);
});
test('상속을 포기하면 동전은 받지 않고 평판이 오른다', () => {
  const s = makeState('tang', 'hm', 725);
  s.economy.legacy.assets = [{ category: 'goods', name: 'grain', amount: 3 }];
  const result = sandbox.settleHistoricalInheritance(s, 'waive');
  assert.strictEqual(result.received, 0);
  assert.strictEqual(s.economy.currency.amount, 0);
  assert.strictEqual(s.economy.status.reputation, 4);
});
test('상속 분배는 한 번만 가능하고 옛 채무 기록은 유지된다', () => {
  const s = makeState('tang', 'hm', 725);
  s.economy.legacy.assets = [{ category: 'goods', name: 'silk', amount: 1 }];
  s.economy.legacy.debts = [{ principal: 20, era: 'northern_wei' }];
  assert.ok(sandbox.settleHistoricalInheritance(s, 'equal'));
  assert.strictEqual(sandbox.settleHistoricalInheritance(s, 'successor'), false);
  assert.strictEqual(s.economy.legacy.debts.length, 1);
});

console.log('PASS', name); }
  catch (error) { failed++; console.log('FAIL', name, '-', error.message); }
}
function makeState(era, origin, year) {
  return {
    g: 'hist', i: 0, D: { scenes: [{ y: String(year) }] },
    economy: {
      era, origin, settledI: undefined,
      currency: { amount: 0 },
      goods: { grain: 0, silk: 0, livestock: 0 },
      assets: { land: 0, shop: 0, workshop: 0, caravan: 0 },
      status: { reputation: 0, officialRank: null, occupation: 'unassigned' },
      legacy: { inherited: true, assets: [], debts: [] },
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


test('당나라 토지 매입은 비용을 차감하고 보유량을 늘린다', () => {
  const s = makeState('tang', 'hm', 725);
  s.economy.currency.amount = 1500;
  assert.strictEqual(sandbox.manageHistoricalLand(s, 'buy'), true);
  assert.strictEqual(s.economy.currency.amount, 300);
  assert.strictEqual(s.economy.assets.land, 1);
});
test('토지 보유 한도 5필지를 넘길 수 없다', () => {
  const s = makeState('tang', 'hm', 725);
  s.economy.currency.amount = 10000;
  for (let i = 0; i < 5; i++) assert.strictEqual(sandbox.manageHistoricalLand(s, 'buy'), true);
  assert.strictEqual(sandbox.manageHistoricalLand(s, 'buy'), false);
  assert.strictEqual(s.economy.assets.land, 5);
});
test('토지는 800문에 매각되고 보유량이 감소한다', () => {
  const s = makeState('tang', 'hm', 725);
  s.economy.assets.land = 2;
  assert.strictEqual(sandbox.manageHistoricalLand(s, 'sell'), true);
  assert.strictEqual(s.economy.assets.land, 1);
  assert.strictEqual(s.economy.currency.amount, 800);
});
test('토지는 시기별 소작료를 지급한다', () => {
  const s = makeState('tang', 'hm', 725);
  s.economy.assets.land = 1;
  sandbox.histPeriodSettle(s, []);
  assert.strictEqual(s.economy.currency.amount, 175);
});
test('평판과 비용 조건을 충족해야 관직에 진출한다', () => {
  const s = makeState('tang', 'hm', 725);
  s.economy.currency.amount = 1000;
  s.economy.status.reputation = 9;
  assert.strictEqual(sandbox.advanceHistoricalOffice(s), false);
  s.economy.status.reputation = 10;
  assert.strictEqual(sandbox.advanceHistoricalOffice(s), true);
  assert.strictEqual(s.economy.status.officialRank, 1);
  assert.strictEqual(s.economy.currency.amount, 500);
});
test('관직 임용 이후 가문 수입과 별도로 녹봉이 지급된다', () => {
  const s = makeState('tang', 'hm', 725);
  s.economy.status.officialRank = 1;
  sandbox.histPeriodSettle(s, []);
  assert.strictEqual(s.economy.currency.amount, 200);
});
test('안사의 난 이후 토지 소작료와 녹봉이 함께 감소한다', () => {
  const s = makeState('tang', 'hm', 755);
  s.economy.assets.land = 1;
  s.economy.status.officialRank = 1;
  sandbox.histPeriodSettle(s, []);
  assert.strictEqual(s.economy.currency.amount, 60 + 30 + 60);
});


test('당나라 사업체를 매각하면 보유량과 동전이 갱신된다', () => {
  const s = makeState('tang', 'hm', 725);
  s.economy.assets.shop = 2;
  assert.strictEqual(sandbox.sellHistoricalAsset(s, 'shop'), true);
  assert.strictEqual(s.economy.assets.shop, 1);
  assert.strictEqual(s.economy.currency.amount, 900);
});
test('보유하지 않은 사업체는 매각할 수 없다', () => {
  const s = makeState('tang', 'hm', 725);
  assert.strictEqual(sandbox.sellHistoricalAsset(s, 'caravan'), false);
  assert.strictEqual(s.economy.currency.amount, 0);
});
test('북위 경제에서는 당나라 사업체 매각 기능을 사용할 수 없다', () => {
  const s = makeState('northern_wei', 'han', 436);
  s.economy.assets.shop = 1;
  assert.strictEqual(sandbox.sellHistoricalAsset(s, 'shop'), false);
  assert.strictEqual(s.economy.assets.shop, 1);
});

console.log('\n결과:', passed, '통과 /', failed, '실패');
process.exitCode = failed ? 1 : 0;
