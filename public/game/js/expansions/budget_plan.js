/* ───── 월 예산 화면: 시기가 넘어가기 전에 예상 지출을 보여 주고 고정 지출을 고른다 (수치·문구는 초안) ───── */
(()=>{
  /* 항목 이름은 modernFixedCosts 의 이름과 같아야 한다. [배율, 한, 중, 효과 설명] */
  const ITEMS={
    '식비':{zh:'餐饮',levels:{save:[.7,'아끼기','节省','체력 −1'],mid:[1,'보통','普通',''],comfy:[1.4,'넉넉히','宽裕','체력 +1']}},
    '교통':{zh:'交通',levels:{save:[.7,'아끼기','节省','스트레스 +1'],mid:[1,'보통','普通',''],comfy:[1.6,'택시도 타기','偶尔打车','스트레스 −1'],car:[3,'자가용 · 유류·주차·보험 포함','自驾 · 含油费停车费保险','스트레스 −1']}},
    '통신':{zh:'通讯',levels:{save:[.6,'아끼기','节省',''],mid:[1,'보통','普通','']}},
    '공과금':{zh:'水电费',levels:{save:[.8,'아끼기','节省',''],mid:[1,'보통','普通','']}},
    '경조사·잡비':{zh:'人情与杂费',levels:{save:[.5,'아끼기','节省','스트레스 +1'],mid:[1,'보통','普通',''],comfy:[1.8,'넉넉히','宽裕','스트레스 −1']}}};
  const HOUSING={shared:[900,'룸메이트와 공동 거주','合租',0],solo:[1400,'원룸 혼자 살기','独居单间',-1],outer:[600,'외곽의 싼 방','郊区便宜房间',1]};
  const EXTRA={'社保':'社保','대출 상환':'贷款还款','월세':'房租','주택대출':'房贷','자녀 양육':'子女抚养','보육비':'托育费','유치원':'幼儿园','부모 생활비':'父母生活费','월세 연체 상환':'补缴房租','주택대출 연체 상환':'补缴房贷','차량 유지비':'用车开销'};
  Object.assign(EXTRA,{'점포 임대료':'店面租金','사무실 임대료':'办公室租金','재료비':'食材费','상품 사입비':'进货款','인건비':'员工工资','외주 인건비':'外包人工费','서버·장비비':'服务器与设备','배송·포장비':'物流包装费','영업비':'业务费','사업 운영 투자':'经营投入'});
  const won=n=>Math.round(n).toLocaleString('ko-KR').replace('-','−');
  const levels=s=>(s.budget||(s.budget={}));
  const CAR_PRICE=s=>s.p.o==='bj'?32000:25000;   // 베이징은 번호판 추첨(摇号) 비용을 반영
  const carBase=s=>STAGE(s)==='ad'&&s.modernLife?.started&&['employed','contract','business'].includes(s.modernLife.jobStatus)&&+((s.D.scenes[s.i]||{}).y||0)>=2011;
  /* 자가용은 운전면허가 있어야 살 수 있다(이미 차를 가진 예전 저장은 그대로 인정) */
  const hasLic=s=>s.f.has('license')||!!s.modernLife?.hasCar;
  const carOk=s=>carBase(s)&&hasLic(s);
  const LIC_FEE=1500;
  /* 운전면허: 대학생·직장인 예산 화면에 면허를 딸 때까지 매번 나온다. 등록하면 돈을 바로 내고, 이번 시기가 끝날 때 취득한다 */
  const licRow=()=>{
    if(S.f.has('license')||!['uni','ad'].includes(STAGE(S)))return '';
    const pend=S.f.has('license_pending'),cash=Number(S.cash)||0,short=cash<LIC_FEE;
    const opts=pend?opt('disabled',true,'报名学车','면허 학원 등록 완료','이번 시기가 끝나면 취득')
      :opt('data-license="no"',true,'这次不考','이번엔 안 따기','다음에 다시 고를 수 있어요')+opt(`data-license="yes"${short?' disabled':''}`,false,'报名学车','면허 학원 등록',`${won(LIC_FEE)}元${short?' · 현금 부족':''}`);
    return`<li><div class="bp-h"><span>驾照<span class="ko i">운전면허 · 있어야 나중에 자가용을 살 수 있어요</span></span><b>${pend?'−'+won(LIC_FEE)+'元 (납부)':'—'}</b></div><div class="bp-opts">${opts}</div></li>`};
  const levelOf=(s,name)=>ITEMS[name].levels[levels(s)[name]]?levels(s)[name]:'mid';

  const baseCosts=modernFixedCosts;
  modernFixedCosts=(l,s)=>baseCosts(l,s).map(([n,v])=>[n,s&&ITEMS[n]?Math.round(v*ITEMS[n].levels[levelOf(s,n)][0]):v]);

  /* 고른 수준은 정산할 때 체력·스트레스에 반영한다 */
  /* 인턴: 시기마다 남은 기간이 줄고, 끝나면 실무 경험(과 6개월 이상이면 직무 능력)이 오른다 */
  window.startIntern=(s,months,exp)=>{if(s.intern&&s.intern.left>0)return;s.intern={total:months,left:months,exp,lastAnc:-1}};
  const periodTick=(s,fx)=>{
    if(!s||s.g!=='modern')return;
    const note=(c,zh,ko)=>{if(Array.isArray(fx))fx.push(`<span class="${c}">${zh}<span class="ko i">${ko}</span></span>`)};
    const it=s.intern;
    if(it&&it.left>0&&it.lastAnc!==s.anc){
      it.lastAnc=s.anc;it.left--;
      if(it.left<=0){
        const l=s.modernLife||(s.modernLife={version:1,skill:0,experience:0,savings:0,stress:0,debt:0,months:0,applications:0,career:'미정'});
        l.experience=(l.experience||0)+it.exp;if(it.total>=6)l.skill=(l.skill||0)+1;
        s.f.add('intern_done');
        note('up',`实习结束 · 实务经验 +${it.exp}`,`인턴 종료 · 실무 경험 +${it.exp}${it.total>=6?' · 직무 능력 +1':''}`);
      }
    }
    if(s.f.has('license_pending')){s.f.delete('license_pending');s.f.add('license');note('up','拿到驾照','운전면허 취득')}
  };
  const baseEnd=modernLifePeriodEnd;
  modernLifePeriodEnd=(s,reason,fx)=>{
    periodTick(s,fx);
    const before=s?.modernLife?.lastSettledAnc,result=baseEnd(s,reason,fx),l=s?.modernLife;
    if(!l||!l.started||l.lastSettledAnc===before||STAGE(s)!=='ad')return result;
    const lv=n=>levelOf(s,n),dir=n=>lv(n)==='save'?1:(lv(n)==='comfy'||lv(n)==='car')?-1:0;
    const hp=-dir('식비'),stress=dir('교통')+dir('경조사·잡비')+(!l.homeOwned&&HOUSING[l.housing]?HOUSING[l.housing][3]:0);
    if(hp&&'hp'in s.v)s.v.hp=Math.max(1,Math.min(10,s.v.hp+hp));
    if(stress)l.stress=Math.max(0,Math.min(20,(l.stress||0)+stress));
    return result;
  };

  const needPlan=()=>{
    if(!S||S.g!=='modern'||S.i<0||S.planAnc===S.anc||dead())return false;
    if(!S.D.scenes.slice(S.i+1).some(c=>ok(c,S)))return false;
    if(STAGE(S)!=='ad')return true;
    if(typeof syncStoryJob==='function')syncStoryJob(S);
    return !!S.modernLife?.started;
  };
  function preview(){
    const l=S.modernLife,biz=l.jobStatus==='business'&&l.bizRange;
    const joblessBenefit=l.jobStatus==='unemployed'&&(l.benefitMonths||0)<6&&(l.lastWage||0)>0?Math.round(l.lastWage*.3/10)*10:0;
    let income=biz?0:l.jobStatus==='employed'?(l.salary||6500):l.jobStatus==='contract'?(l.salary||4800):l.jobStatus==='student'?(l.salary||0):joblessBenefit;
    const year=+((S.D.scenes[S.i]||{}).y||0);
    const cut=!biz&&['employed','contract'].includes(l.jobStatus)&&['tech','finance'].includes(TRACK[l.storyJob])&&year>=2022;
    if(cut)income=round100(income*.85); /* 실제 정산과 같은 2022년 이후 감액 */
    const costs=modernFixedCosts(l,S).slice();
    const businessCost=biz?Math.round(Number(l.businessCost)||0):0;
    const businessBonus=biz?Math.round(Number(l.businessBonus)||0):0;
    if(biz&&businessCost)costs.push(['사업 운영 투자',businessCost]);
    if(l.insured&&(income>0||biz)){const d=insureDue(l,(l.months||0)+1,biz);if(d>0)costs.push(['社保',d])}
    if(l.loan?.bal>0)costs.push(['대출 상환',Math.min(l.loan.pay,l.loan.bal)]);
    const rental=S.p.o==='bj'&&year>=2016?3000:0; /* 실제 1,500~4,500위안의 중간값 */
    const total=costs.reduce((a,c)=>a+c[1],0);
    const revenueRange=biz?bizRevenueRange(l,S).map(v=>v+businessBonus):null;
    const netRange=biz?revenueRange.map(v=>v+rental-total):null;
    return{l,biz,income,costs,total,rental,revenueRange,netRange};
  }
  /* ── 고등학생·대학생: 출신 지역별 용돈(POCKET) + 알바 ── */
  /* 집안 보정(부모님의 직업·소득 안정성)과 학생이 사는 곳의 물가 보정. 수치는 초안 */
  const FAMJ={zj:1.15,sh:1.15,bj:1.1,sd:1.05,sc:1,gd:1,ne:.85,west:.7};
  const colOf=s=>modernRegionFactor(s);
  const WAGE={sh:1.3,bj:1.3,gd:1.2,zj:1.1,sd:1,sc:.9,ne:.8,west:.7}; /* 지역별 시급 차이 */
  const JOBS={hs:{none:[0,'알바 안 하기','不打工',{}],holiday:[200,'주말·방학 알바','周末兼职',{score:-1}]},
    uni:{none:[0,'알바 안 하기','不打工',{}],shop:[700,'가게·식당 알바','店里打工',{hp:-1}],tutor:[1100,'과외','做家教',{hp:-1,score:-1}]},
    /* 대학에 가지 않고 일하는 경우(공장·장사): 알바·과외 대신 야근 */
    work:{none:[0,'야근 안 하기','不加班',{}],overtime:[800,'야근·잔업','加班加点',{hp:-1}],side:[700,'쉬는 날 부업','休息日做点副业',{hp:-1}]}};
  /* 지출: 지역 평균 용돈에 대한 비율. [중, 한, 비율, 단계별 [배율, 영향]] */
  const SPEND={food:['零食·饭钱','간식·식비',.35,{save:[.6,{hp:-1}],mid:[1,{}],comfy:[1.5,{hp:1}]}],
    move:['交通·话费','교통·통신',.15,{save:[.6,{bond:-1}],mid:[1,{}],comfy:[1.6,{bond:1}]}],
    fun:['玩乐·人情','친구·취미',.15,{save:[.4,{bond:-1}],mid:[1,{}],comfy:[1.8,{bond:1}]}],
    study:['学习用品','학용품·교재',.1,{save:[.6,{dream:-1}],mid:[1,{}],comfy:[1.6,{dream:1}]}]};
  /* 대학생: 시기마다 큰 지출이 하나씩 온다. [중, 한, 아끼는 쪽[금액,중,한,영향], 제대로[...]] 수치는 초안 */
  const TUITION=['学费和住宿费','등록금·기숙사비 자부담',[700,'住六人间、申请助学金','6인실·장학금 신청',{}],[1500,'正常缴费','그대로 내기',{}]];
  /* 집에서 통학하는 경우(local): 기숙사비가 없으니 등록금·통학비만 */
  const TUITION_HOME=['学费和通勤','등록금·통학비 자부담',[500,'申请助学金，走读','장학금 신청 · 집에서 통학',{}],[1100,'正常缴费','등록금 그대로 내기',{}]];
  /* 대학에 가지 않은 경우: 등록금·노트북·학원 대신 일하는 생활의 큰 지출 */
  const WORK_BIG=[
    ['宿舍和饭补','기숙사비·식비 자부담',[200,'住厂里宿舍','공장 기숙사에 계속 살기',{}],[900,'搬出去合租','밖에서 합숙·월세로 살기',{hp:1}]],
    ['春运回家','명절 귀향',[150,'坐硬座回家','딱딱한 좌석 기차',{hp:-1}],[450,'坐卧铺回家','침대칸 기차',{hp:1}]],
    ['夜大和技能培训','야간대학·기술 교육',[100,'自学备考','독학',{}],[700,'报夜大或技能班','야간대학·기술 학원 등록',{dream:1}]],
    ['寄钱回家','고향 집에 보내는 돈',[200,'少寄一点','조금만 보내기',{}],[600,'多寄一些','넉넉히 보내기',{bond:1}]],
    ['买新手机','휴대폰 교체',[0,'继续用旧的','계속 쓰기',{}],[1200,'换新手机','새 휴대폰으로 바꾸기',{hp:1}]]];
  const BIG=[TUITION,
    ['买电脑','노트북 구입',[900,'买二手电脑','중고 노트북',{}],[2200,'买新电脑','새 노트북',{dream:1}]],
    ['春运回家','명절 귀향',[150,'坐硬座回家','딱딱한 좌석 기차',{hp:-1}],[450,'坐卧铺回家','침대칸 기차',{hp:1}]],
    ['考级和培训班','자격증 시험·학원',[100,'自学备考','독학',{}],[700,'报培训班','학원 등록',{dream:1}]],
    TUITION,
    ['毕业旅行','졸업 여행',[0,'不去了','안 가기',{}],[1000,'和同学一起去','친구들과 가기',{bond:1}]]];
  /* 대학생: 용돈은 지역 기준액의 90%, 시기별 큰 지출은 집에서 절반을 낸다. 일하는 경우(work)에는 적용하지 않는다 */
  const UNI_ALLOW=.9,UNI_BIG_SELF=.5;
  const STATKO={dream:'꿈',mood:'마음',bond:'우정·연애',hp:'체력',score:'성적'};
  const effText=e=>Object.entries(e).filter(([k])=>k in S.v).map(([k,v])=>`${STATKO[k]} ${v>0?'+':'−'}${Math.abs(v)}`).join(' · ');
  const ten=n=>Math.round(n/10)*10;
  function student(s){
    const stage=STAGE(s),work=stage==='uni'&&s.f.has('nouni'); /* 진학하지 않고 일하는 중 */
    const jobSet=work?JOBS.work:JOBS[stage],planKey=work?'work':stage;
    const range=work?(s.f.has('trade')?BIZ_PAY.trade[0]:(s.f.has('factory_shut')&&!s.f.has('factory_rehired')?[0,300]:PAY.factory[0])):(POCKET[s.p.o]||POCKET.sd)[stage==='hs'?0:1],share=work||stage==='hs'?1:.7; /* 대학생은 알바를 따로 더한다 */
    const priceFactor=modernPriceFactor(s); /* 현금흐름도 이벤트 지출과 같은 연도별 물가 기준 */
    let pl=s.pocketPlan;
    /* 한 해에 본 장면이 5개인 해도, 2개인 해도 1년 용돈은 비슷해야 한다: 한 시기의 길이(=그 해 본 장면 수)에 맞춰 금액을 나눈다 */
    if(!pl||pl.anc!==s.anc||pl.stage!==planKey||pl.year!==modernPriceYear(s)){
      const nx=(s.D.scenes.slice(Math.max(0,s.i+1)).find(c=>!c.k)||s.D.scenes[s.i]||{}),yr=nx.y;
      const n=s.D.scenes.filter(c=>!c.k&&c.y===yr).length||2.4,w=Math.max(.4,Math.min(1.5,2.4/n));
      pl=s.pocketPlan={anc:s.anc,stage:planKey,year:modernPriceYear(s),w,allow:ten(econRand(range[0],range[1])*(!work&&stage==='uni'?UNI_ALLOW:share)*w*(work?1:(FAMJ[s.p.o]||1))*priceFactor)};
    }
    const PW=pl.w||1;
    const pick=s.studentBudget||(s.studentBudget={});
    const jobKey=jobSet[pick.job]?pick.job:'none',job=jobSet[jobKey];
    const wage=ten(job[0]*(WAGE[s.p.o]||1)*PW*priceFactor),base=(range[0]+range[1])/2*share*PW*(work?1:(FAMJ[s.p.o]||1))*priceFactor;
    const rows=Object.entries(SPEND).map(([key,[zh,ko,rate,lv]])=>{
      const level=lv[pick[key]]?pick[key]:'mid';
      const[wzh,wko]=work&&key==='study'?['日用品','생필품·잡비']:[zh,ko];
      return{key,zh:wzh,ko:wko,level,lv,amount:ten(base*rate*lv[level][0]*colOf(s)),eff:lv[level][1]}});
    let big=null;
    if(stage==='uni'){
      const bigList=work?WORK_BIG:BIG;
      const item=bigList[(s.uniBig||0)%bigList.length],[zh,ko,save0,full0]=item===TUITION&&s.f.has('local')?TUITION_HOME:item,sc=a=>[ten(a[0]*PW*(work?1:UNI_BIG_SELF)),...a.slice(1)],save=sc(save0),full=sc(full0),level=pick.big==='save'?'save':'full';
      const c=level==='save'?save:full,scaled=a=>[ten(a[0]*priceFactor),...a.slice(1)],saveYear=scaled(save),fullYear=scaled(full),chosen=level==='save'?saveYear:fullYear;big={zh,ko,level,save:saveYear,full:fullYear,amount:chosen[0],eff:c[3]};
    }
    const expense=rows.reduce((a,r)=>a+r.amount,0)+(big?big.amount:0),income=pl.allow+wage;
    return{stage,work,jobSet,allow:pl.allow,jobKey,job,wage,rows,big,income,expense,net:income-expense};
  }
  pocketSettle=(s,fx)=>{
    if(!s||s.pocket?.anc===s.anc)return;
    const b=student(s),before=Number(s.cash)||0;
    s.cash=Math.max(Math.min(before,0),before+b.net); /* 모자란 만큼은 집에서 보태 준다 */
    {const L=s.modernLife,rate=L&&L.saveRate>0?L.saveRate:0;
     if(rate>0&&b.net>0&&s.cash>0){const sv=Math.min(s.cash,ten(b.net*rate));if(sv>0){s.cash-=sv;L.savings=(Number(L.savings)||0)+sv;if(fx)fx.push(`<span class="up">自动储蓄 存入 ${won(sv)}元<span class="ko i">자동 저축 ${won(sv)}위안이 통장에 들어갔어요</span></span>`)}}}
    s.pocket={anc:s.anc,stage:b.stage,income:b.income,expense:b.expense};
    if(b.big){s.uniBig=(s.uniBig||0)+1;if(s.studentBudget)delete s.studentBudget.big}
    for(const e of [...b.rows.map(r=>r.eff),b.job[3],b.big?b.big.eff:{}])for(const[k,v]of Object.entries(e))if(k in s.v)s.v[k]=Math.max(k==='hp'?1:0,Math.min(10,s.v[k]+v));
    const real=s.cash-before;
    if(fx&&real)fx.push(`<span class="${real>0?'up':'down'}">本期零花钱结算 ${real>0?'+':'−'}${won(Math.abs(real))}元<span class="ko i">이번 기간 용돈 정산(용돈−지출) ${real>0?'+':'−'}${won(Math.abs(real))}위안</span></span>`);
  };
  /* 학생도 저축 통장을 쓴다: 통장 잔액을 보여 주고 500위안씩 넣고 뺀다(잔액은 modernLife.savings 하나로 공용) */
  const pbRow=cash=>{const L=S.modernLife||{},sv=Number(L.savings)||0,sr=L.saveRate===undefined?0:L.saveRate;
    return`<li><div class="bp-h"><span>存折<span class="ko i">저축 통장 · 연 2% 이자</span></span><b>${won(sv)}元</b></div><div class="bp-opts">${opt('data-pb="in"',false,'存入500','500위안 넣기',cash<500?'현금 부족':'')}${opt('data-pb="out"',false,'取出500','500위안 빼기',sv<500?'잔액 부족':'')}<span class="bp-custom">직접 입력 <input type="number" id="bp-pb-amt" min="0" step="100" value="" placeholder="금액" inputmode="numeric"> 위안 ${opt('data-pbc="in"',false,'存入','넣기','')}${opt('data-pbc="out"',false,'取出','빼기','')}</span></div>
      <div class="bp-opts"><span class="ko i" style="padding:.3rem .2rem">자동 저축 · 용돈이 남는 시기마다 남는 돈의 일부를 통장에 넣어요</span>${[0,.1,.2,.3].map(v=>opt(`data-save="${v}"`,Math.abs(sr-v)<.001,v?Math.round(v*100)+'%':'不存',v?'남는 돈의 '+Math.round(v*100)+'%':'저축 안 함','')).join('')}</div></li>`};
  function studentBody(){
    const b=student(S),cash=Number(S.cash)||0,left=cash+b.net;
    const home=(S.D.origins||[]).find(o=>o.id===S.p.o);
    const li=(zh,ko,amount,opts)=>`<li><div class="bp-h"><span>${zh}<span class="ko i">${ko}</span></span><b>${amount}</b></div><div class="bp-opts">${opts}</div></li>`;
    const jobs=Object.entries(b.jobSet).map(([k,[pay,ko,zh,eff]])=>opt(`data-job="${k}"`,b.jobKey===k,zh,ko,[pay?`+${won(ten(pay*(WAGE[S.p.o]||1)*(S.pocketPlan?.w||1)*modernPriceFactor(S)))}元`:'',effText(eff)].filter(Boolean).join(' · '))).join('');
    const rows=b.rows.map(r=>li(r.zh,r.ko,`${won(r.amount)}元`,Object.entries(r.lv).map(([k,[,eff]])=>opt(`data-spend="${r.key}" data-level="${k}"`,r.level===k,{save:'节省',mid:'普通',comfy:'宽裕'}[k],{save:'아끼기',mid:'보통',comfy:'넉넉히'}[k],effText(eff))).join(''))).join('');
    return`${sum('现金','현재 현금',`${won(cash)}元`)}
      ${b.work?sum('工资','월급 · 일하는 중',`${won(b.allow)}元`):sum('零花钱',`용돈${home?` · 출신 ${home.n[0]} · 집안 보정 ×${FAMJ[S.p.o]||1} · 거주 지역 물가 ×${colOf(S)}`:''}`,`${won(b.allow)}元`)}
      <ul class="bp-list">${b.big?li(b.big.zh,`이번 시기 큰 지출 · ${b.big.ko}${b.work?'':' · 절반은 집에서 내 줘요'}`,`${won(b.big.amount)}元`,[['save',b.big.save],['full',b.big.full]].map(([k,[amt,zh,ko,eff]])=>opt(`data-spend="big" data-level="${k}"`,b.big.level===k,zh,ko,[`${won(amt)}元`,effText(eff)].filter(Boolean).join(' · '))).join('')):''}${li('兼职','알바',`${won(b.wage)}元`,jobs)}${rows}${licRow()}</ul>
      ${pbRow(cash)}
      ${sum('预计支出','예상 지출 합계',`−${won(b.expense)}元`)}
      ${sum('结算后余额',`정산 뒤 예상 잔액${left<0?' · 모자란 돈은 집에서 보태 줘요':''}`,`${won(Math.max(0,left))}元`,left<0?' bp-left neg':' bp-left')}`;
  }
  let moved=null; /* 화면을 열었을 때의 주거 형태 */
  const fee=()=>STAGE(S)==='ad'&&moved&&S.modernLife.housing!==moved?(typeof payStage==='function'&&payStage(S)?1000:500):0;
  const opt=(attr,on,zh,ko,sub)=>`<button type="button" class="bp-opt${on?' on':''}" ${attr} aria-pressed="${on}">${zh}<span class="ko i">${ko}${sub?` · ${sub}`:''}</span></button>`;
  const sum=(zh,ko,val,cls='')=>`<div class="bp-sum${cls}"><span>${zh}<span class="ko i">${ko}</span></span><b>${val}</b></div>`;
  function body(){
    if(STAGE(S)!=='ad')return studentBody();
    const{l,biz,income,costs,total,rental,revenueRange,netRange}=preview(),cash=Number(S.cash)||0,left=cash+income+rental-total-fee();
    const btn=opt;
    const rows=costs.map(([n,v])=>{
      const it=ITEMS[n];
      const opts=it?Object.entries(it.levels).filter(([k])=>k!=='car'||carBase(S)).map(([k,[,ko,zh,eff]])=>{
        const car=k==='car',need=car&&!l.hasCar,noLic=car&&!hasLic(S),dis=noLic||(need&&cash<CAR_PRICE(S));
        return btn(`data-item="${n}" data-level="${k}"${dis?' disabled':''}`,levelOf(S,n)===k,zh,ko,car?(noLic?'운전면허가 있어야 살 수 있어요':l.hasCar?'보유 중 · '+eff:`중고차 구입 ${won(CAR_PRICE(S))}위안${dis?' · 현금 부족':''} · ${eff}`):eff)}).join(''):'';
      return`<li><div class="bp-h"><span>${it?it.zh:EXTRA[n]||n}<span class="ko i">${n}</span></span><b>${won(v)}元</b></div>${opts?`<div class="bp-opts">${opts}</div>`:''}</li>`}).join('');
    const sr=l.saveRate===undefined?.1:l.saveRate;
    const netM=income+rental-total-fee(),put=(!biz&&netM>0&&!(l.debt>0)&&sr>0)?Math.max(0,Math.min(Math.round(netM*sr/10)*10,Math.max(0,cash+0-500))):0;
    const saveRow=`<li><div class="bp-h"><span>自动储蓄<span class="ko i">자동 저축 · 흑자인 달 남는 돈의 일부를 저축 (연 2% 이자)</span></span><b>${won(l.savings||0)}元${put?` <span class="bp-plus">+${won(put)}</span>`:''}</b></div><div class="bp-opts">${[0,.1,.2,.3].map(v=>btn(`data-save="${v}"`,Math.abs(sr-v)<.001,v?Math.round(v*100)+'%':'不存',v?'남는 돈의 '+Math.round(v*100)+'%':'저축 안 함','')).join('')}<span class="bp-custom">금액 직접 저축 <input type="number" id="bp-pb-amt" min="0" step="100" value="" placeholder="금액" inputmode="numeric"> 위안 ${btn('data-pbc="in"',false,'存入','넣기',(Number(S.cash)||0)<1?'현금 부족':'')}${btn('data-pbc="out"',false,'取出','빼기',(Number(l.savings)||0)<1?'잔액 부족':'')}</span></div></li>`;
    const insOn=l.insured?(l.insureCycle||'month'):'none',insNow=l.insured&&(income>0||biz)?insureDue(l,(l.months||0)+1,biz):0;
    const insRow=(income>0||biz)?`<li><div class="bp-h"><span>保险缴纳<span class="ko i">보험 납부 방식 · 분기납 3%·연납 8% 할인${l.insured?` · 이번 달 납부 ${won(insNow)}위안`:''}</span></span></div><div class="bp-opts">${[['none','不缴','미가입',''],['month','月缴','월납',biz?'400/월':'200/월'],['quarter','季缴','분기납','3% 할인'],['year','年缴','연납','8% 할인']].map(([k,zh,ko,sub])=>btn(`data-ins="${k}"`,insOn===k,zh,ko,sub)).join('')}</div></li>`:'';
    const canMove=!l.homeOwned&&HOUSING[l.housing];
    const local=typeof LOCAL_HOME!=='undefined'&&LOCAL_HOME.includes(S.p.o);
    const house=canMove?`<li><div class="bp-h"><span>住房<span class="ko i">주거 형태 · 바꾸면 이사 비용이 들어요</span></span></div><div class="bp-opts">${Object.entries(HOUSING).map(([k,[,ko,zh,st]])=>k==='shared'&&local
        ?btn(`data-house="${k}"`,l.housing===k&&!l.roommate,'住父母家','부모님 집에서 다니기','월세 없음'):btn(`data-house="${k}"`,l.housing===k,zh,ko,st?`스트레스 ${st>0?'+':'−'}1`:'')).join('')}</div></li>`:'';
    const inc=biz?`${revenueRange.map(won).join(' ~ ')}元`:`${won(income)}元`;
    const netText=biz?`${netRange.map(won).join(' ~ ')}元`:`${won(left)}元`;
    const projected=biz?netRange.map(v=>cash+v-fee()):[left];
    return`<div class="bp-sum"><span>现金<span class="ko i">현재 현금</span></span><b>${won(cash)}元</b></div>
      <div class="bp-sum"><span>预计收入<span class="ko i">예상 수입${biz?' · 매출 추정 범위':l.jobStatus==='unemployed'?' · 구직 중':''}</span></span><b>${inc}</b></div>
      ${biz&&rental?`<div class="bp-sum"><span>租赁收入<span class="ko i">후퉁 임대 예상 수입 · 실제 수입은 변동</span></span><b>+${won(rental)}元</b></div>`:''}
      <ul class="bp-list">${rows}${insRow}${house}${licRow()}${saveRow}</ul>
      <div class="bp-sum"><span>预计支出<span class="ko i">예상 지출 합계 · 사업 운영비 포함</span></span><b>−${won(total)}元</b></div>
      ${fee()?`<div class="bp-sum"><span>搬家费<span class="ko i">이사 비용</span></span><b>−${won(fee())}元</b></div>`:''}
      ${biz?`<div class="bp-sum"><span>预计经营结余<span class="ko i">예상 월 순수익 범위 · 매출 + 임대수입 − 전체 지출</span></span><b>${netText}</b></div>
      <div class="bp-sum bp-left${projected.some(v=>v<0)?' neg':''}"><span>结算后现金估算<span class="ko i">정산 후 예상 현금 범위 · 연체 부채 상환 전</span></span><b>${projected.map(won).join(' ~ ')}元</b></div>`:
      `${put?`<div class="bp-sum"><span>自动储蓄<span class="ko i">이번 달 저축 예정 · 비율 ${Math.round(sr*100)}%</span></span><b>−${won(put)}元</b></div>`:''}<div class="bp-sum bp-left${left<0?' neg':''}"><span>结算后余额<span class="ko i">정산 뒤 예상 잔액${put?' · 저축 '+won(put)+'위안 제외':''}${left<0?' · 모자란 금액은 빚이 돼요':''}</span></span><b>${won(left-put)}元</b></div>`}${assetBox(left)}`;
  }
  /* 자금이 모자라거나 돈 수치가 1 이하일 때: 가진 자산을 처분해 메운다 */
  const assetBox=left=>{
    if(typeof ASSET==='undefined'||!ASSET.any(S)||!(left<0||(S.v?.money??9)<=1))return '';
    const p=ASSET.plan(S),b=(k,zh,ko,sub)=>opt(`data-asset="${k}"`,false,zh,ko,sub);
    return`<div class="bp-asset"><div class="bp-h"><span>资金吃紧<span class="ko i">자금이 빠듯해요 · 가진 자산을 처분해 메울 수 있어요</span></span></div><div class="bp-opts">
      ${p.savings>=300?b('savings','取出存款','저축 인출',`+${won(p.savings)}元`):''}
      ${p.used>0?b('used','二手变卖','중고 처분 (최대 3번)','+600元'):''}
      ${p.home&&p.home.net>0?b('home','急售房产','집 급매 · 시세 95%',`+${won(p.home.net)}元`):''}</div></div>`};
  function open(go){
    moved=S.modernLife?.housing||null;
    layout(`<section class="bp"><h2>每月预算<span class="ko i">한 달 예산 · 다음 시기 동안 매달 나가는 돈</span></h2>
      <p>时间推进前，先确认开支。<span class="ko i">시기가 넘어가기 전에 지출을 확인하세요.</span></p>
      <div id="bp-body">${body()}</div>
      <button type="button" class="btn" id="bp-go">照此安排，时间推进<span class="ko i">이대로 지내고 시간 보내기</span></button></section>`);
    const box=document.getElementById('bp-body');
    box.onclick=e=>{
      const b=e.target.closest('.bp-opt');if(!b)return;
      const l=S.modernLife||(S.modernLife={version:1,skill:0,experience:0,savings:0,stress:0,debt:0,months:0,applications:0,career:'미정'});
      if(b.dataset.job)S.studentBudget.job=b.dataset.job;
      else if(b.dataset.spend)S.studentBudget[b.dataset.spend]=b.dataset.level;
      else if(b.dataset.license){
        if(b.dataset.license==='yes'&&!S.f.has('license')&&!S.f.has('license_pending')&&(Number(S.cash)||0)>=LIC_FEE){S.cash-=LIC_FEE;S.f.add('license_pending');if(typeof syncMoney==='function')syncMoney(S)}}
      else if(b.dataset.item){
        if(b.dataset.item==='교통'&&b.dataset.level==='car'&&!hasLic(S))return;
        if(b.dataset.item==='교통'&&b.dataset.level==='car'&&!l.hasCar){if((Number(S.cash)||0)<CAR_PRICE(S))return;S.cash-=CAR_PRICE(S);l.hasCar=true;if(typeof syncMoney==='function')syncMoney(S)}
        levels(S)[b.dataset.item]=b.dataset.level}
      else if(b.dataset.ins!==undefined){if(b.dataset.ins==='none')l.insured=false;else{l.insured=true;l.insureCycle=b.dataset.ins}}
      else if(b.dataset.pb){const L=S.modernLife||(S.modernLife={version:1,skill:0,experience:0,savings:0,stress:0,debt:0,months:0,applications:0,career:'미정'}),c=Number(S.cash)||0;
        if(b.dataset.pb==='in'&&c>=500){S.cash=c-500;L.savings=(Number(L.savings)||0)+500}
        else if(b.dataset.pb==='out'&&(Number(L.savings)||0)>=500){S.cash=c+500;L.savings-=500}
        if(typeof syncMoney==='function')syncMoney(S)}
      else if(b.dataset.pbc){const el=document.getElementById('bp-pb-amt'),v=Math.round(+(el&&el.value)||0),c=Number(S.cash)||0;
        if(v>0&&b.dataset.pbc==='in'&&c>=v){S.cash=c-v;l.savings=(Number(l.savings)||0)+v}
        else if(v>0&&b.dataset.pbc==='out'&&(Number(l.savings)||0)>=v){S.cash=c+v;l.savings-=v}
        if(typeof syncMoney==='function')syncMoney(S)}
      else if(b.dataset.save!==undefined)l.saveRate=+b.dataset.save;
      else if(b.dataset.savein){const el=document.getElementById('bp-save-in'),v=Math.round(+(el&&el.value)||0);l.saveRate=Math.max(0,Math.min(100,v))/100}
      else if(b.dataset.asset){ASSET.do(S,b.dataset.asset)}
      else if(b.dataset.house){l.housing=b.dataset.house;l.roommate=false;l.rent=HOUSING[l.housing][0]}
      box.innerHTML=body();saveGame();
    };
    document.getElementById('bp-go').onclick=()=>{
      const cost=fee();
      if(cost){S.cash=(Number(S.cash)||0)-cost;if(typeof modernLifeCashFloor==='function')modernLifeCashFloor(S)}
      moved=null;S.planAnc=S.anc;go();
    };
    scrollTo(0,0);
  }

  const baseNext=next;
  next=()=>needPlan()?open(baseNext):baseNext();

  document.head.insertAdjacentHTML('beforeend',`<style>
.bp{padding:4px 2px}.bp h2{margin:0 0 4px}.bp .ko{display:block;font-weight:400;font-size:12px;opacity:.75}
.bp-plus{font-size:12px;color:#1f8a5b;font-weight:700}.bp-custom{display:inline-flex;align-items:center;gap:6px;margin-left:6px;font-size:13px}.bp-custom input{width:64px;padding:6px 8px;border:1px solid var(--line);border-radius:8px;font:inherit}.bp-list{list-style:none;padding:0;margin:8px 0}.bp-list li{border-top:1px solid var(--line);padding:8px 0}
.bp-h,.bp-sum{display:flex;justify-content:space-between;align-items:center;gap:10px}
.bp-h>b,.bp-sum>b{white-space:nowrap;text-align:right}
.bp-sum{padding:6px 0;border-top:1px solid var(--line)}
.bp-opts{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.bp-opt{border:1px solid var(--line);border-radius:10px;background:var(--card);color:inherit;padding:6px 10px;cursor:pointer;font-size:13px;text-align:left}
.bp-opt.on{border:2px solid var(--acc);font-weight:700}
.bp-asset{margin-top:8px;padding:8px 10px;border:1px dashed #c0392b;border-radius:10px;background:rgba(192,57,43,.05)}.bp-left b{font-size:18px}.bp-left.neg{color:#c0392b}
#bp-go{margin-top:12px}#bp-go .ko{color:inherit;opacity:.9}
</style>`);
})();
