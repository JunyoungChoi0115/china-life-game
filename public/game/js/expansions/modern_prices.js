/* 중국 현대극 현금 가격 보정
 * 기준: 2015년 명목 위안화. 연도별 CPI(2015=100)는 OECD Main Economic Indicators를
 * FRED(CHNCPIALLAINMEI)에서 재게시한 연간 시계열. 가격을 나이로 곱하지 않는다.
 * category는 향후 세부 CPI 계열 연결을 위한 태그이며, 현재는 총 CPI를 공통 적용한다.
 */
const MODERN_CPI_2015 = Object.freeze({
  2004:73.96259,2005:75.27647,2006:76.51810,2007:80.20380,2008:84.95608,
  2009:84.33746,2010:87.01545,2011:91.84820,2012:94.25418,2013:96.72463,
  2014:98.58334,2015:100,2016:102,2017:103.625,2018:105.775,
  2019:108.8417,2020:111.475,2021:112.5686,2022:114.7902,
  2023:115.0598,2024:115.3108
});
const modernPriceYear = s => {
  const scene=s&&s.D&&s.D.scenes&&s.D.scenes[s.i];
  const y=Number(scene&&scene.y)||Number(s&&s.log&&s.log.length&&s.log[s.log.length-1].y)||2015;
  return Math.max(2004,Math.min(2024,y));
};
const modernPriceFactor = s => (MODERN_CPI_2015[modernPriceYear(s)]||100)/100;
const MODERN_REGION_FACTOR = Object.freeze({bj:1.15,sh:1.2,gd:1.1,zj:1,sc:.9,sd:.9,ne:.85,west:.75});
const modernRegionKey = s => {
  const city=String(s&&s.loc&&s.loc[1]||'');
  if(/北京/.test(city))return 'bj';
  if(/上海/.test(city))return 'sh';
  if(/广州|深圳|广东/.test(city))return 'gd';
  if(/杭州|浙江/.test(city))return 'zj';
  if(/成都|四川/.test(city))return 'sc';
  if(/东北|哈尔滨|沈阳|长春|辽宁|吉林|黑龙江/.test(city))return 'ne';
  if(/西部|兰州|西安|乌鲁木齐|甘肃|青海|宁夏|新疆|西藏/.test(city))return 'west';
  return s&&s.p&&s.p.o||'zj';
};
/* 기존 budget_plan의 COL 밸런스 계수를 실제 현재 위치 우선으로 공용화.
 * 이는 공식 지역 물가 수준 통계가 아니라 게임 밸런스용 잠정 계수다. */
const modernRegionFactor = s => MODERN_REGION_FACTOR[modernRegionKey(s)]||1;
/* 지역 임금은 기존 budget_plan의 WAGE 계수를 공용화한다.
 * 고임금 도시의 소득과 생활비를 함께 올리되, 나이를 임금 배율로 사용하지 않는다. */
const MODERN_WAGE_FACTOR = Object.freeze({bj:1.3,sh:1.3,gd:1.2,zj:1.1,sd:1,sc:.9,ne:.8,west:.7});
const modernWageFactor = s => MODERN_WAGE_FACTOR[modernRegionKey(s)]||1;
const modernPrice = (s, amount, category='services') => {
  const n=Number(amount)||0;
  if(!n)return 0;
  const year=modernPriceYear(s);
  const index=MODERN_CPI_2015[year]||100;
  const sign=n<0?-1:1;
  const result=Math.max(1,Math.round(Math.abs(n)*index/100*modernRegionFactor(s)));
  return sign*result;
};
