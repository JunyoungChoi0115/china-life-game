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
const modernLifeAge = s => modernPriceYear(s) - 1989;
const modernPrice = (s, amount, category='services') => {
  const n=Number(amount)||0, year=modernPriceYear(s);
  const index=MODERN_CPI_2015[year]||100;
  const sign=n<0?-1:1;
  const result=Math.max(1,Math.round(Math.abs(n)*index/100));
  return sign*result;
};
