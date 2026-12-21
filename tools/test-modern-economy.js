#!/usr/bin/env node
/* 현대극 경제 회귀 테스트: 연도·지역·성별·나이·직업·가구 구성 조합 */
'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const path=require('node:path');
const root=path.join(__dirname,'..');
const priceSrc=fs.readFileSync(path.join(root,'public/game/js/expansions/modern_prices.js'),'utf8');
const economySrc=fs.readFileSync(path.join(root,'public/game/js/expansions/economy_ops.js'),'utf8');
const lifeSrc=fs.readFileSync(path.join(root,'public/game/js/expansions/modern_life.js'),'utf8');
function topLevelFunction(src,name){
  const start=src.indexOf('function '+name+'(');
  if(start<0)throw new Error('함수를 찾을 수 없습니다: '+name);
  const end=src.indexOf('\n}\n',start);
  if(end<0)throw new Error('함수 끝을 찾을 수 없습니다: '+name);
  return src.slice(start,end+2);
}
function topLevelConst(src,name){
  const lines=src.split(String.fromCharCode(10)),start=lines.findIndex(x=>x.startsWith('const '+name+'='));
  if(start<0)throw new Error('상수를 찾을 수 없습니다: '+name);
  let end=start;
  while(end<lines.length&&!lines[end].trimEnd().endsWith('};'))end++;
  if(end===lines.length)throw new Error('상수 끝을 찾을 수 없습니다: '+name);
  return lines.slice(start,end+1).join(String.fromCharCode(10));
}
const context={
  console,Math,JSON,Date,Set,Map,Object,Array,String,Number,RegExp,Promise,Error,
  STAGE:()=> 'ad',
  econRand:a=>a,
  bizRevenueRange:()=>[9000,9000],
  bizEra:()=>({note:'',total:1}),
  settlePartnerHousehold:()=>null,
  payStage:s=>+((s.D.scenes[s.i]||{}).y||0)>=2016?1:0,
  round100:n=>Math.round(n/100)*100,
  debtWatch:()=>{},
  LOCAL_HOME:['bj','sh','gd'],
  RENT_RATE:{shared:.4,solo:.5,outer:.3},
  HUTONG_RENT:[1500,4500]
};
vm.createContext(context);
vm.runInContext(priceSrc,context,{filename:'modern_prices.js'});
const price=vm.runInContext('modernPrice',context);
vm.runInContext(topLevelConst(economySrc,'PAY'),context,{filename:'economy_ops.js:PAY'});
vm.runInContext(topLevelConst(economySrc,'BIZ_PAY'),context,{filename:'economy_ops.js:BIZ_PAY'});
vm.runInContext(topLevelConst(economySrc,'TRACK'),context,{filename:'economy_ops.js:TRACK'});
vm.runInContext(topLevelFunction(economySrc,'applyPay'),context,{filename:'economy_ops.js:applyPay'});
vm.runInContext(topLevelConst(economySrc,'livesWithParents'),context,{filename:'economy_ops.js:livesWithParents'});
vm.runInContext(topLevelConst(economySrc,'SHOP_COST'),context,{filename:'economy_ops.js:SHOP_COST'});
vm.runInContext(topLevelConst(economySrc,'shopCosts'),context,{filename:'economy_ops.js:shopCosts'});
vm.runInContext(topLevelFunction(economySrc,'modernFixedCosts'),context,{filename:'economy_ops.js:modernFixedCosts'});
vm.runInContext(topLevelFunction(lifeSrc,'modernLifePeriodEnd'),context,{filename:'modern_life.js:modernLifePeriodEnd'});
const regions=[
  {key:'bj',city:'北京',origin:'bj'},
  {key:'sh',city:'上海',origin:'sh'},
  {key:'sd',city:'武汉',origin:'sd'},
  {key:'west',city:'西安',origin:'west'}
];
const years=[2004,2015,2024];
const genders=['m','f'];
const ages=[20,35];
const jobs=['employed','unemployed','business'];
const households=['solo','couple','child'];
function state({year,region,gender,age,job,household,cash=1500,savings=500,benefitMonths=0}){
  const l={
    version:1,started:true,jobStatus:job,storyJob:'bank',salary:job==='employed'?6500:0,payPos:.5,
    lastWage:job==='unemployed'?7000:0,benefitMonths,months:0,savings,stress:0,debt:0,
    housing:household==='couple'?'couple':'solo',rent:household==='couple'?1900:1500,
    children:household==='child'?1:0,childcare:household==='child'?'daycare':null,
    parentSupport:household==='child',costPlans:[]
  };
  if(job==='business'){l.bizRange=[9000,9000];l.businessType='service';l.businessCost=0;}
  return {
    g:'modern',i:0,anc:1,cash,modernLife:l,
    p:{o:region.origin,g:gender,age},
    loc:['거주',region.city],
    D:{scenes:[{y:year}],origins:[]},
    f:new Set(),fired:new Set(),v:{hp:7},log:[]
  };
}
let scenarios=0;
for(const region of regions)for(const year of years)for(const gender of genders)for(const age of ages)for(const job of jobs)for(const household of households){
  const s=state({year,region,gender,age,job,household});
  context.modernLifePeriodEnd(s,'regression',[]);
  const l=s.modernLife;
  for(const [name,value] of Object.entries({
    cash:s.cash,savings:l.savings,debt:l.debt,rentArrears:l.rentArrears||0,
    mortgageArrears:l.mortgageArrears||0,lastIncome:l.lastIncome,lastExpense:l.lastExpense
  }))assert.ok(Number.isFinite(Number(value)),name+'가 유한한 숫자여야 함: '+JSON.stringify({region,year,gender,age,job,household,value}));
  assert.ok(s.cash>=0,'현금 음수 방지');
  assert.ok(l.savings>=0,'저축 음수 방지');
  assert.ok(l.debt>=0,'부채 음수 방지');
  assert.ok((l.rentArrears||0)>=0&& (l.mortgageArrears||0)>=0,'연체액 음수 방지');
  assert.equal(l.months,1,'정산은 한 번만 실행');
  const settledCash=s.cash,settledDebt=l.debt;
  context.modernLifePeriodEnd(s,'duplicate-settlement',[]);
  assert.equal(l.months,1,'같은 시기 중복 정산 방지');
  assert.equal(s.cash,settledCash,'중복 정산 시 현금 변화 방지');
  assert.equal(l.debt,settledDebt,'중복 정산 시 부채 변화 방지');
  if(job==='unemployed')assert.equal(l.lastIncome,2100,'실업급여가 당월 수입에 포함되어야 함');
  if(job==='employed')assert.equal(l.lastIncome,l.salary,'지역별 급여 계산 결과가 당월 수입에 반영되어야 함');
  if(job==='business')assert.equal(l.lastIncome,9000,'사업 매출이 수입으로 반영되어야 함');
  scenarios++;
}
/* 연도 CPI와 거주 지역 비용 계수가 실제 가격에 반영되고, 지원 범위 밖 연도는 경계값으로 제한된다. */
{
  const bj04=state({year:2004,region:regions[0],gender:'m',age:20,job:'employed',household:'solo'});
  const bj24=state({year:2024,region:regions[0],gender:'m',age:35,job:'employed',household:'solo'});
  const west24=state({year:2024,region:regions[3],gender:'m',age:35,job:'employed',household:'solo'});
  assert.notEqual(price(bj04,-700,'food'),price(bj24,-700,'food'));
  assert.notEqual(price(bj24,-700,'food'),price(west24,-700,'food'));
  const before=state({year:2000,region:regions[0],gender:'m',age:20,job:'employed',household:'solo'});
  const after=state({year:2030,region:regions[0],gender:'m',age:35,job:'employed',household:'solo'});
  assert.equal(price(before,-700),price(bj04,-700));
  assert.equal(price(after,-700),price(bj24,-700));
}
/* 지역 임금 계수가 실제 성인 급여에 반영되고, 거주 도시 변경 시 급여 기준이 갱신된다. */
{
  const pay=regions.map(region=>{
    const s=state({year:2024,region,gender:'m',age:35,job:'employed',household:'solo'});
    context.applyPay(s);
    return {region,salary:s.modernLife.salary,payKey:s.modernLife.payKey};
  });
  assert.ok(pay[0].salary>pay[2].salary&&pay[2].salary>pay[3].salary,'베이징·우한·서부 임금 계수 순서');
  const moved=state({year:2024,region:regions[0],gender:'m',age:35,job:'employed',household:'solo'});
  context.applyPay(moved);const oldKey=moved.modernLife.payKey,oldSalary=moved.modernLife.salary;
  moved.loc=['거주','武汉'];moved.p.o='sd';context.applyPay(moved);
  assert.notEqual(moved.modernLife.payKey,oldKey,'거주 지역 변경 시 급여 키 갱신');
  assert.ok(moved.modernLife.salary<oldSalary,'거주 지역 변경 시 급여 재산정');
}
/* 같은 도시·연도의 시장 가격은 성별·나이와 무관해야 한다. */
for(const region of regions)for(const year of years){
  const a=state({year,region,gender:'m',age:20,job:'employed',household:'solo'});
  const b=state({year,region,gender:'f',age:35,job:'employed',household:'solo'});
  assert.equal(price(a,-700,'food'),price(b,-700,'food'));
  assert.equal(context.modernFixedCosts(a.modernLife,a).reduce((n,x)=>n+x[1],0),
               context.modernFixedCosts(b.modernLife,b).reduce((n,x)=>n+x[1],0));
}
/* 실업급여는 최대 6개월까지만 당월 소득으로 들어간다. */
{
  const s=state({year:2024,region:regions[0],gender:'f',age:35,job:'unemployed',household:'solo',cash:10000,savings:0,benefitMonths:6});
  context.modernLifePeriodEnd(s,'benefit-cap',[]);
  assert.equal(s.modernLife.lastIncome,0);
  assert.equal(s.modernLife.lastBenefit,0);
}
/* 현금·저축이 모두 부족하면 월세 연체가 누적되고 두 달째 주거 위험이 켜진다. */
{
  const s=state({year:2024,region:regions[3],gender:'m',age:35,job:'unemployed',household:'child',cash:0,savings:0,benefitMonths:6});
  s.modernLife.lastWage=0;
  context.modernLifePeriodEnd(s,'arrears-1',[]);
  assert.ok(s.modernLife.rentArrears>0);
  assert.equal(s.modernLife.housingRisk,undefined);
  s.anc=2;s.i=1;s.D.scenes.push({y:2024});
  context.modernLifePeriodEnd(s,'arrears-2',[]);
  assert.ok(s.modernLife.rentArrears>0);
  assert.equal(s.modernLife.housingRisk,true);
  assert.ok(s.modernLife.debt>0);
}
/* 주택담보대출도 두 달 연속 미납이면 원금 연체와 담보 위험이 누적된다. */
{
  const s=state({year:2024,region:regions[3],gender:'f',age:35,job:'unemployed',household:'solo',cash:0,savings:0,benefitMonths:6});
  Object.assign(s.modernLife,{lastWage:0,homeOwned:true,homeValue:360000,mortgage:2500,mortgageMonths:240,mortgageBalance:240000,mortgagePrincipalMonthly:1000,rent:0});
  context.modernLifePeriodEnd(s,'mortgage-arrears-1',[]);
  assert.ok(s.modernLife.mortgageArrears>0);
  assert.equal(s.modernLife.mortgageRisk,undefined);
  s.anc=2;s.i=1;s.D.scenes.push({y:2024});
  context.modernLifePeriodEnd(s,'mortgage-arrears-2',[]);
  assert.ok(s.modernLife.mortgageArrears>0);
  assert.equal(s.modernLife.mortgageRisk,true);
  assert.ok(s.modernLife.mortgageBalance>0,'미납 월의 대출 원금은 줄어들지 않아야 함');
}
/* 저축은 부족한 달에 먼저 인출되고 잔액이 0 아래로 내려가지 않는다. */
{
  const s=state({year:2024,region:regions[3],gender:'f',age:35,job:'unemployed',household:'child',cash:0,savings:1000,benefitMonths:6});
  s.modernLife.lastWage=0;
  context.modernLifePeriodEnd(s,'savings-draw',[]);
  assert.equal(s.modernLife.lastDraw,1000);
  assert.equal(s.modernLife.savings,0);
}
/* 실업급여 지급 달에는 급여액이 정산 수입으로 한 번만 반영된다. */
{
  const s=state({year:2024,region:regions[0],gender:'f',age:35,job:'unemployed',household:'solo',cash:0,savings:0});
  s.modernLife.housing='family';s.modernLife.rent=0;s.modernLife.lastWage=7000;
  context.modernLifePeriodEnd(s,'benefit-payment',[]);
  assert.equal(s.modernLife.lastIncome,2100);
  assert.equal(s.modernLife.lastBenefit,2100);
  assert.equal(s.modernLife.benefitMonths,1);
}
console.log('현대극 경제 회귀 테스트 PASS: '+scenarios+'개 조합 + 가격 독립성·실업급여·저축 인출·주거 연체 시나리오');
