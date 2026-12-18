/* ───── 돈이 바닥날 때의 자산 처분: 저축 인출 · 중고 처분 · 집 급매 ─────
   월 예산 화면(자금 부족 박스)과 '돈 수치 ≤ 1' 이벤트에서 같은 함수를 쓴다. */
(()=>{
  const won=n=>Math.round(n).toLocaleString('ko-KR');
  const isAd=s=>!!s&&s.g==='modern'&&typeof STAGE==='function'&&STAGE(s)==='ad'&&!!s.modernLife?.started;
  /* 집을 서둘러 팔 때: 시세 95% − 수수료 2% − 남은 대출 */
  const homeNet=l=>{const v=Number(l.homeValue||l.homePurchasePrice||360000),loan=Number(l.mortgageBalance||((l.mortgageMonths||0)*1000));const price=Math.round(v*.95);return{price,fee:Math.round(price*.02),loan,net:price-Math.round(price*.02)-loan}};
  const plan=s=>{const l=s.modernLife||{};
    return{savings:Math.round(l.savings||0),used:(l.usedSold||0)<3?600:0,home:l.homeOwned?homeNet(l):null}};
  const any=s=>{if(!isAd(s))return false;const p=plan(s);return p.savings>=300||p.used>0||(p.home&&p.home.net>0)};
  const DO={
    savings(s){const l=s.modernLife,n=Math.round(l.savings||0);if(n<=0)return 0;l.savings=0;s.cash=(Number(s.cash)||0)+n;l.stress=Math.max(0,(l.stress||0)-1);return n},
    used(s){const l=s.modernLife;if((l.usedSold||0)>=3)return 0;l.usedSold=(l.usedSold||0)+1;s.cash=(Number(s.cash)||0)+600;return 600},
    home(s){const l=s.modernLife;if(!l.homeOwned)return 0;const h=homeNet(l);
      if(h.net>=0)s.cash=(Number(s.cash)||0)+h.net;else l.debt=(l.debt||0)+Math.abs(h.net);
      l.lastHomeSale={value:h.price,loan:h.loan,fee:h.fee,proceeds:Math.max(0,h.net),discounted:true};
      l.homeOwned=false;l.homeSaleCount=(l.homeSaleCount||0)+1;l.homeSalePrompted=true;l.housing='solo';l.rent=2200;
      l.mortgage=0;l.mortgageMonths=0;l.mortgageBalance=0;l.mortgagePrincipalMonthly=0;l.homeValue=0;l.homeType=null;
      return h.net}
  };
  window.ASSET={plan,any,do:(s,k)=>{const n=DO[k]?DO[k](s):0;if(typeof syncMoney==='function')syncMoney(s);return n},won,isAd};

  /* 돈 수치가 1 이하로 떨어졌을 때 한 번씩 뜨는 이벤트 */
  const MODERN_=typeof MODERN!=='undefined'?MODERN:null;
  if(!MODERN_)return;
  MODERN_.daily.push(DE('BJ_ml_asset_crunch',2011,2024,
    s=>isAd(s)&&(s.v?.money??9)<=1&&any(s)&&(s.modernLife.crunchAnc==null||s.anc>=s.modernLife.crunchAnc+4),{
    tz:['통장이 바닥을 보인다, 가진 것을 정리해야 할까?','账户见底了，要不要处理手头的资产？'],
    t:['바닥난 통장과 남은 자산','见底的账户与手里的资产'],
    h:['당장 쓸 현금이 부족해도 저축, 중고 거래, 부동산 같은 자산이 남아 있을 수 있다. 다만 급하게 팔면 제값을 못 받고, 저축을 헐면 나중의 안전망이 줄어든다.','手头现金不够时，往往还有存款、二手物品或房产可以动用。但急售通常卖不上好价钱，动用存款也会削弱日后的安全垫。'],
    x:s=>{const p=plan(s);return[[`잔고가 거의 바닥났다. 이번 달 고정 지출을 내고 나면 쓸 돈이 없다. 그래도 저축 ${won(p.savings)}위안${p.home?', 그리고 집이라는 자산':''}이 남아 있다.`,`账户几乎见底。付完这个月的固定开销，就没有可用的钱了。不过你还有${won(p.savings)}元存款${p.home?'，以及一套房子':''}。`]]},
    c:s=>{const p=plan(s),out=[];
      if(p.savings>=300)out.push({t:[`모아 둔 저축 ${won(p.savings)}위안을 전부 꺼낸다`,`把存下的${won(p.savings)}元全部取出来`],fx:{cash:p.savings,dream:-1},run:x=>{const l=x.modernLife;l.savings=0;l.stress=Math.max(0,(l.stress||0)-1);l.crunchAnc=x.anc},r:['쓰려고 모은 돈이 아니었지만, 당장은 숨통이 트였다. 안전망이 사라졌다는 사실은 마음 한구석에 남았다.','这笔钱本来不是用来花的，但眼下总算喘过气来。安全垫没了这件事，一直压在心里。']});
      if(p.used>0)out.push({t:['안 쓰는 물건을 중고 거래 앱에 내놓는다 · 약 600위안','把闲置物品挂到二手平台 · 约600元'],fx:{cash:600},run:x=>{const l=x.modernLife;l.usedSold=(l.usedSold||0)+1;l.crunchAnc=x.anc},r:['쓰지 않던 가전과 옷을 정리하자 방이 조금 넓어졌고 통장에는 숨 쉴 돈이 생겼다. 다만 이런 방법은 몇 번 쓰면 더 팔 것이 없다.','把用不上的电器和衣服处理掉，房间宽敞了些，账户里也多了点周转的钱。不过这招用几次就没东西可卖了。']});
      if(p.home&&p.home.net>0)out.push({t:[`집을 급매로 내놓는다 · 대출을 갚고 약 ${won(p.home.net)}위안이 남는다`,`急售房子 · 还清房贷后约剩${won(p.home.net)}元`],fx:{cash:p.home.net,dream:-1},run:x=>{const l=x.modernLife;l.lastHomeSale={value:p.home.price,loan:p.home.loan,fee:p.home.fee,proceeds:Math.max(0,p.home.net),discounted:true};l.homeOwned=false;l.homeSaleCount=(l.homeSaleCount||0)+1;l.homeSalePrompted=true;l.housing='solo';l.rent=2200;l.mortgage=0;l.mortgageMonths=0;l.mortgageBalance=0;l.mortgagePrincipalMonthly=0;l.homeValue=0;l.homeType=null;l.crunchAnc=x.anc},r:['시세보다 낮게 서둘러 판 탓에 아쉬움이 남는다. 하지만 대출 이자 부담이 사라졌고, 이제 월세 집을 구해야 한다.','急着出手，价格比市价低了些，有些不甘。但房贷压力没了，接下来得去找租的房子。']});
      out.push({t:['아무것도 처분하지 않고 허리띠를 졸라맨다','什么都不处理，勒紧裤腰带撑过去'],fx:{dream:1},run:x=>{const l=x.modernLife;l.stress=Math.min(20,(l.stress||0)+1);l.crunchAnc=x.anc},r:['자산에는 손대지 않기로 했다. 대신 한동안 모든 지출을 한 번 더 따져 봐야 한다.','你决定不动手里的资产。代价是接下来一段时间，每一笔开销都得多掂量几遍。']});
      return out}
  }));
})();
