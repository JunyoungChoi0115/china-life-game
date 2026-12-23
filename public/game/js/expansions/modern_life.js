/* modern_life.js
 * 현대극 경제·직업 생활 선택 확장
 * 기존 planner()/dailyNext()/AP 흐름을 그대로 사용한다.
 * 별도 월별 시계를 만들지 않고, 기존 시대 구간의 일상 행동 선택지로 연결한다.
 */
(()=>{
  const life=s=>(s.modernLife||(s.modernLife={
    version:1, skill:0, experience:0, savings:0, stress:0, debt:0, months:0,
    applications:0, career:'미정'
  }));
  const emgAmt=s=>{const inc=Math.max(0,Number(life(s).lastIncome)||0);return Math.min(5000,Math.max(300,Math.round(inc*.1/100)*100))};
  const mlHiCash=s=>{const l=s.modernLife||{},sal=Number(l.salary)||0;return (Number(s.cash)||0)>=Math.max(15000,sal*1.2)};
  const adult=s=>s.g==='modern'&&STAGE(s)==='ad';
  const covered=s=>s.modernLife.insured&&['employed','contract'].includes(s.modernLife.jobStatus);
  const reopenJobOffer=(s,l)=>{s.fired.delete('BJ_ml_job_reoffer');l.reemploy=true;l.applications=0};
  const repeatDE=(...args)=>{const ev=DE(...args);ev.repeat=true;return ev;};

  MODERN.daily.push(
    repeatDE('ml_monthly_career',2011,2024,s=>adult(s),{
      tz:['이번 달, 일과 경력을 위해 무엇을 할까?','这个月，为工作和职业做点什么？'],
      t:['월간 경력 관리','每月职业安排'],
      h:['취업 이후에도 경력은 저절로 쌓이지 않는다. 이력서 관리, 실무 경험, 직무 교육과 인맥 형성에 시간을 써야 한다. 구직 중이라면 작은 일거리와 지원 기회를 꾸준히 찾는 것이 중요하다.','工作之后，职业发展不会自动发生。简历维护、实践经验、职业培训和人脉都需要投入时间。求职期间，也要持续寻找零工和新的申请机会。'],
      x:[['이번 달 일정표를 펼쳤다. 업무와 구직, 공부 중 어디에 시간을 써야 할지 정해야 한다.','你摊开这个月的日程表，得决定把时间花在工作、求职还是学习上。']],
      c:[
        {t:['채용 공고를 확인하고 이력서를 보낸다','查看招聘信息并投递简历'],fx:{cash:s=>modernPrice(s,-40,'services'),dream:1},run:s=>{const l=life(s);l.applications+=1;if(!l.jobStatus||l.jobStatus==='unemployed')l.career='구직 중'},r:['지원서를 한 곳 더 보냈다. 답이 올지는 알 수 없지만 가능성은 남겨 두었다.','又投出了一份简历。虽然不知道会不会有回音，但至少留下了一个机会。']},
        {t:['단기 프로젝트나 부업을 맡아 경험과 수입을 얻는다','接短期项目或兼职，积累经验并增加收入'],fx:{cash:450,hp:-1},run:s=>{const l=life(s);l.experience+=1;l.stress+=1},r:['일은 고됐지만 포트폴리오에 넣을 결과물이 하나 생겼다.','工作很辛苦，但作品集里终于多了一项成果。']},
        {t:['직무 관련 기술을 공부한다','学习与岗位相关的技能'],fx:{cash:s=>modernPrice(s,-120,'services'),dream:1},run:s=>{const l=life(s);l.skill+=1;l.stress+=1},r:['퇴근 후 한 시간씩 공부했다. 바로 달라지진 않아도 조금씩 익숙해졌다.','你下班后每天学一个小时。虽然没有立刻见效，却渐渐熟练起来。']},
        {t:['동료나 업계 사람과 식사하며 정보를 나눈다','和同事或业内人士吃饭交流信息'],fx:{cash:s=>modernPrice(s,-100,'food'),bond:1},run:s=>{const l=life(s);l.experience+=1;l.stress=Math.max(0,l.stress-1)},r:['업계의 소식과 조언을 들었다. 다음 기회를 보는 눈이 조금 넓어졌다.','你听到了行业消息和建议，对下一次机会有了更开阔的认识。']}
      ]
    }),
    repeatDE('ml_monthly_budget',2011,2024,s=>adult(s),{
      pool:4,
      tz:['이번 달 수입과 지출을 어떻게 조정할까?','这个月如何安排收入与支出？'],
      t:['월간 가계 관리','每月家庭预算'],
      h:['월세와 공과금, 교통비, 식비처럼 반복되는 지출을 먼저 계산하고 남은 돈을 저축하거나 가족에게 보낼 수 있다. 소비를 줄이는 일과 삶의 질을 지키는 일 사이에서 균형을 찾아야 한다.','房租、水电、交通和餐饮等固定支出需要优先安排。剩下的钱可以储蓄或寄给家人，也要在节省开支和维持生活质量之间寻找平衡。'],
      x:[['급여일이 다가온다. 자동이체 내역과 카드 명세서를 확인하니 생각보다 작은 지출이 많았다.','发薪日快到了。查看自动扣款和信用卡账单后，你发现零碎开销比想象中多。']],
      c:[
        {t:s=>{const n=emgAmt(s);return[`이번 달 ${n.toLocaleString('ko-KR')}위안을 비상금으로 따로 둔다`,`这个月先存下${n}元作为应急金`]},if:s=>(Number(s.cash)||0)>=emgAmt(s)*1.5,run:s=>{const l=life(s),n=emgAmt(s);s.cash=(Number(s.cash)||0)-n;l.savings+=n;if(typeof syncMoney==='function')syncMoney(s)},r:['비상금 통장에 돈을 넣었다. 당장 쓸 수 있는 돈은 줄었지만 마음은 조금 편해졌다.','你把钱存进了应急账户。手头能花的钱少了些，心里却踏实了一点。']},
        {t:['고향의 부모님께 생활비를 보낸다','给老家的父母寄生活费'],fx:{bond:1},sendHome:1,r:['송금 화면을 열었다. 이번 달 형편에 맞춰 얼마를 보낼지 정해야 한다.','你打开了转账页面，得按这个月的情况决定寄多少。']},
        {t:['식단을 계획하고 직접 요리해 식비를 줄인다','规划饮食并自己做饭，减少餐饮开支'],if:s=>!(life(s).costPlans||[]).includes('meal_prep')&&!mlHiCash(s),run:s=>{const l=life(s);l.costPlans=l.costPlans||[];if(!l.costPlans.includes('meal_prep'))l.costPlans.push('meal_prep')},r:['장을 계획적으로 보고 직접 요리하기 시작했다. 매달 식비가 조금씩 줄어들 것이다.','你开始有计划地采购并自己做饭，每月餐饮支出会逐渐减少。']},
        {t:['통신 요금제를 저렴한 것으로 바꾼다','更换为更便宜的手机套餐'],if:s=>!(life(s).costPlans||[]).includes('phone_plan')&&!mlHiCash(s),run:s=>{const l=life(s);l.costPlans=l.costPlans||[];if(!l.costPlans.includes('phone_plan'))l.costPlans.push('phone_plan')},r:['데이터 사용량을 확인하고 요금제를 낮췄다. 통신비를 매달 아낄 수 있게 됐다.','你检查了流量使用情况并降低套餐，每个月都能省下一笔通信费。']},
        {t:['대중교통 정기권을 이용한다','使用公共交通月票'],if:s=>!(life(s).costPlans||[]).includes('transit_pass')&&!mlHiCash(s),run:s=>{const l=life(s);l.costPlans=l.costPlans||[];if(!l.costPlans.includes('transit_pass'))l.costPlans.push('transit_pass')},r:['출퇴근 경로에 맞춰 정기권을 끊었다. 매달 교통비를 아낄 수 있게 됐다.','你根据通勤路线购买了月票，每个月都能节省交通费。']},
        {t:s=>{const ph=life(s).partnerHousehold,n=Math.round(ph&&ph.sharedArrears||0);return[`연인이 밀린 공동생활비 ${n.toLocaleString('ko-KR')}위안을 일단 내가 메운다`,`先替恋人垫上拖欠的共同生活费${n}元`]},if:s=>{const ph=life(s).partnerHousehold;return !!(ph&&ph.sharedArrears>0&&(Number(s.cash)||0)>=ph.sharedArrears)},run:s=>{const ph=life(s).partnerHousehold,n=Math.round(ph.sharedArrears);s.cash=(Number(s.cash)||0)-n;ph.sharedArrears=0;if(typeof syncMoney==='function')syncMoney(s)},r:['밀린 돈을 대신 냈다. 당장 장부는 맞았지만, 이 일을 어떻게 말해야 할지 한동안 생각이 많았다.','你先把拖欠的钱垫上了。账面暂时平了，可这件事该怎么开口，你想了很久。']},
        {t:['좋아하던 옷이나 취미 용품을 큰맘 먹고 산다','咬咬牙买下一直想要的衣服或爱好用品'],if:s=>mlHiCash(s),fx:{cash:s=>modernPrice(s,-700,'goods'),hp:1},run:s=>{const l=life(s);l.stress=Math.max(0,l.stress-1)},r:['택배 상자를 뜯는 순간 한 달 치 피로가 조금 풀렸다. 통장에서 나간 돈은 아깝지만 후회는 없었다.','拆开快递盒的那一刻，一个月的疲惫散了一些。钱花出去有点心疼，但并不后悔。']},
        {t:['주말에 근교로 짧은 여행을 다녀온다','周末去近郊短途旅行'],if:s=>mlHiCash(s),fx:{cash:s=>modernPrice(s,-1200,'transport'),hp:1,bond:1},run:s=>{const l=life(s);l.stress=Math.max(0,l.stress-2)},r:['기차 창밖으로 도시가 멀어졌다. 돌아오는 길에는 다음 달도 버틸 수 있겠다는 생각이 들었다.','火车窗外，城市渐渐远去。回程路上，你觉得下个月也撑得住了。']},
        {t:['자격증 강의나 전문 서적에 돈을 투자한다','把钱投在证书课程或专业书籍上'],if:s=>mlHiCash(s),fx:{cash:s=>modernPrice(s,-500,'education'),dream:1},run:s=>{const l=life(s);l.experience+=1},r:['결제 버튼을 누르는 손이 조금 떨렸지만, 첫 강의를 듣고 나니 쓴 돈이 헛되지 않을 것 같았다.','点下付款按钮时手有点抖，但听完第一节课，你觉得这笔钱不会白花。']},
        {t:['친구들과 외식하며 한 달의 수고를 풀어낸다','和朋友聚餐，犒劳一个月的辛苦'],fx:{cash:s=>modernPrice(s,-180,'food'),hp:1,bond:1},run:s=>{const l=life(s);l.stress=Math.max(0,l.stress-1)},r:['통장 잔액은 줄었지만 오랜만에 친구들과 웃었다.','存款少了一点，但你久违地和朋友们开怀大笑。']}
      ]
    }),
    repeatDE('ml_monthly_wellbeing',2011,2024,s=>adult(s),{
      tz:['일과 생활의 균형을 위해 시간을 낸다','为工作与生活的平衡留出时间'],
      t:['월간 건강과 관계','每月健康与人际关系'],
      h:['장시간 노동과 통근은 수면, 운동, 친구와 가족을 만나는 시간에 영향을 준다. 쉬는 시간을 확보하는 것도 장기적으로는 일과 생활을 지키는 선택이다.','长时间工作和通勤会影响睡眠、运动以及与亲友相处的时间。主动留出休息时间，也是长期维持工作与生活的重要选择。'],
      x:[['이번 달도 일정이 빽빽하다. 몸과 마음을 돌볼 시간을 따로 만들지 않으면 다음 달도 똑같을 것 같다.','这个月的日程依旧排得很满。如果不专门留出时间照顾身心，下个月恐怕还是一样。']],
      c:[
        {t:['주말 하루는 아무 약속 없이 푹 쉰다','周末留出一天，不安排任何事情，好好休息'],fx:{hp:1},run:s=>{const l=life(s);l.stress=Math.max(0,l.stress-2)},r:['밀린 잠을 자고 천천히 밥을 먹었다. 아무것도 하지 않은 하루가 필요했다.','你补了觉，慢慢吃了顿饭。原来有时真的需要这样无所事事的一天。']},
        {t:['퇴근 후 걷기나 운동을 꾸준히 한다','下班后坚持散步或锻炼'],fx:{cash:s=>modernPrice(s,-50,'services'),hp:1},run:s=>{const l=life(s);l.stress=Math.max(0,l.stress-1)},r:['몸은 조금 피곤했지만 밤에는 오히려 잠이 잘 왔다.','身体有些累，但晚上反而睡得更踏实。']},
        {t:['친구를 만나 근황을 나눈다','和朋友见面，聊聊近况'],fx:{cash:s=>modernPrice(s,-120,'services'),bond:1},run:s=>{const l=life(s);l.stress=Math.max(0,l.stress-1)},r:['각자 바쁘게 살았지만 만나면 예전처럼 이야기가 이어졌다.','大家各自忙碌，但见面后仍像从前一样聊个不停。']},
        {t:['업무를 더 맡아 추가 수입과 성과를 노린다','多承担一些工作，争取额外收入和业绩'],fx:{cash:250,hp:-1},run:s=>{const l=life(s);l.experience+=1;l.stress+=2},r:['성과는 남았지만 쉬는 시간은 더 줄어들었다.','业绩留下了，休息时间却变得更少了。']}
      ]
    })
  );
  MODERN.daily.push(
    DE('ml_job_search',2011,2015,s=>adult(s)&&!s.modernLife?.storyJob,{
      tz:['첫 취업 준비, 이력서를 어디에 낼까?','第一次求职，该把简历投向哪里？'],
      t:['첫 취업 준비','第一次求职'],
      h:['대학 졸업 뒤 중국 청년들은 학교 취업박람회(校园招聘), 온라인 채용 사이트, 지인 소개 등을 통해 일자리를 찾았다. 공무원 시험(考公)이나 대학원 시험(考研)을 준비하며 취업을 미루는 경우도 있었다.','大学毕业后，中国年轻人会通过校园招聘、招聘网站和熟人介绍找工作。也有人准备公务员考试（考公）或研究生考试（考研），暂缓就业。'],
      x:[['졸업장이 손에 들어왔다. 주변 친구들은 하나둘 취업 소식을 전한다. 책상 위에는 채용 공고와 시험 안내서가 뒤섞여 있다.','毕业证拿到手了。身边的朋友陆续传来入职消息，桌上却堆着招聘信息和考试资料。']],
      c:[
        {t:['학교 취업박람회에 가서 여러 회사에 지원한다','去学校招聘会，向几家公司投简历'],fx:{cash:s=>modernPrice(s,-80,'services'),dream:1},run:s=>{const l=life(s);l.applications+=3;l.career='구직 중'},r:['이력서 세 장을 내고 면접 연락을 기다리기 시작했다.','投出了三份简历，开始等待面试通知。']},
        {t:['공무원 시험(考公)에 집중한다','专心准备考公（公务员考试）'],fx:{cash:s=>modernPrice(s,-180,'education'),dream:1,hp:-1},run:s=>{const l=life(s);l.skill+=2;l.career='공무원 시험 준비'},r:['모의고사 점수는 올랐지만, 친구들의 출근 이야기가 마음에 걸렸다.','模拟考试成绩提高了，可朋友们上班的话题还是让你有些焦虑。']},
        {t:['대학원 시험(考研)을 준비하며 전문성을 쌓는다','准备考研，继续积累专业能力'],fx:{cash:s=>modernPrice(s,-250,'education'),dream:2,hp:-1},run:s=>{const l=life(s);l.skill+=2;l.career='대학원 진학 준비'},r:['당장은 수입이 없지만, 더 깊이 공부할 시간을 얻었다.','暂时没有收入，却换来了继续深入学习的时间。']},
        {t:['우선 아르바이트나 계약직부터 시작한다','先从兼职或合同工做起'],fx:{cash:500,hp:-1},run:s=>{const l=life(s);l.experience+=1;l.career='초기 실무 경험'},r:['작은 경력 한 줄이 생겼다. 다음 지원서에는 쓸 말이 조금 늘었다.','简历上多了一段工作经历，下次求职时终于有了更多可写的内容。']}
      ]
    }),
    DE('ml_job_offer',2011,2018,s=>adult(s)&&s.modernLife&&s.modernLife.applications>=3&&(s.modernLife.career==='구직 중'||s.modernLife.jobStatus==='unemployed')&&(!s.modernLife.jobStatus||s.modernLife.jobStatus==='unemployed'),{
      tz:['면접 결과가 왔다, 첫 직장을 선택할까?','面试结果来了，要接受第一份工作吗？'],
      t:['첫 직장 제안','第一份工作邀约'],
      h:['중국의 신입 채용에서는 정규직뿐 아니라 계약직과 수습 기간을 거치는 자리도 흔했다. 첫 직장은 급여만이 아니라 근무 시간, 사회보험(社保), 통근 거리와 성장 가능성까지 따져야 했다.','中国应届生求职时，除了正式岗位，也常会遇到合同工和试用期岗位。第一份工作不只要看工资，还要考虑工时、社保、通勤距离和成长空间。'],
      x:[['며칠 전 면접을 본 회사에서 연락이 왔다. 제시한 급여는 기대보다 조금 낮지만, 당장 경력을 시작할 수 있다.','前几天面试的公司来消息了。薪资比预期略低，但你可以马上开始积累工作经验。']],
      c:[
        {t:['사회보험과 수습 조건을 확인하고 정규직 제안을 수락한다','确认社保和试用期条件，接受正式岗位'],fx:{dream:1},run:s=>{const l=life(s);l.jobStatus='employed';l.salary=6500;l.reemploy=false;l.career='첫 직장 재직';l.started=true;l.housing=l.housing||'family';l.rent=l.rent||0;l.experience+=2},r:['첫 출근 날짜가 정해졌다. 월급이 생기는 대신, 이제 매달 지켜야 할 생활비도 생겼다.','入职日期定下来了。有了工资，也意味着每个月都有必须承担的生活开支。']},
        {t:['급여는 낮지만 경력을 위해 계약직으로 시작한다','薪资较低也先从合同工做起，积累经验'],fx:{cash:300,hp:-1},run:s=>{const l=life(s);l.jobStatus='contract';l.salary=4800;l.reemploy=false;l.career='계약직 재직';l.started=true;l.housing=l.housing||'family';l.rent=l.rent||0;l.experience+=1},r:['계약 기간은 짧지만 실무를 배울 기회는 생겼다.','合同期限不长，但总算有了学习实际业务的机会。']},
        {t:['조건이 맞지 않아 제안을 거절하고 더 찾아본다','条件不合适，拒绝邀约继续寻找'],fx:{dream:1},run:s=>{const l=life(s);l.applications+=1;l.career='구직 중';if(l.reemploy)reopenJobOffer(s,l)},r:['불안하긴 해도 첫 직장이라고 무조건 붙잡을 필요는 없다고 생각했다.','虽然有些不安，但你觉得没必要因为这是第一份工作就勉强接受。']}
      ]
    }),
    DE('ml_promotion',2014,2024,s=>adult(s)&&s.modernLife&&s.modernLife.jobStatus==='employed'&&(s.modernLife.experience||0)>=3&&!s.modernLife.promoted,{
      tz:['팀장에게 승진과 역할 확대 제안을 받았다','主管提出了晋升和扩大职责的机会'],
      t:['승진과 연봉 협상','晋升与薪资协商'],
      h:['중국 기업에서도 승진은 직급뿐 아니라 업무량과 책임의 증가를 동반한다. 연봉 인상 폭, 성과 평가 기준, 야근과 관리 책임을 함께 확인해야 한다.','在中国企业，晋升不仅意味着职级提高，也常伴随工作量和责任增加。需要同时确认加薪幅度、绩效标准、加班和管理职责。'],
      x:[['최근 맡은 프로젝트가 좋은 평가를 받았다. 팀장은 다음 분기부터 작은 팀을 맡아 보지 않겠느냐고 제안했다.','最近负责的项目评价不错。主管问你，下个季度是否愿意开始带一个小团队。']],
      c:[
        {t:['승진을 받아들이고 팀을 이끈다','接受晋升，开始带领团队'],fx:{dream:1,bond:1},run:s=>{const l=life(s);l.promoted=true;l.salary=(l.salary||6500)+500;l.career='승진 · 팀 리더';l.stress+=2;l.experience+=2},r:['직함과 급여가 올랐다. 이제 팀원들의 일정과 결과까지 책임져야 한다.','职务和薪资都提高了。现在，你还要对团队成员的进度和成果负责。']},
        {t:['업무 범위를 조정하고 소폭의 연봉 인상을 협의한다','协商调整职责范围，并争取适度加薪'],fx:{dream:1},run:s=>{const l=life(s);l.promoted=true;l.salary=(l.salary||6500)+300;l.career='시니어 실무자';l.experience+=1},r:['관리 업무를 과하게 떠안지 않으면서 보상도 조금 개선했다.','你没有承担过多管理工作，待遇也得到了一定改善。']},
        {t:['당장은 승진을 미루고 현재 생활의 균형을 지킨다','暂缓晋升，先维持目前的生活平衡'],fx:{hp:1},run:s=>{const l=life(s);l.promoted=true;l.stress=Math.max(0,l.stress-1)},r:['팀장은 아쉬워했지만, 지금은 일과 생활의 균형이 더 중요하다고 판단했다.','主管有些遗憾，但你认为现阶段工作与生活的平衡更重要。']}
      ]
    }),
    DE('ml_job_change',2014,2024,s=>adult(s)&&s.modernLife&&['employed','contract'].includes(s.modernLife.jobStatus)&&(s.modernLife.experience||0)>=4&&!s.modernLife.jobChangeResolved,{
      tz:['다른 회사에서 이직 제안이 왔다','另一家公司发来了跳槽邀请'],
      t:['이직 제안과 경력 선택','跳槽机会与职业选择'],
      h:['중국의 대도시에서는 더 나은 급여와 성장 기회를 찾아 이직하는 직장인이 많다. 다만 새 회사의 수습 기간, 사회보험 이전, 실제 업무 강도와 안정성을 확인해야 한다.','在中国大城市，许多职场人会为了更好的薪资和发展机会跳槽。但需要确认新公司的试用期、社保转移、实际工作强度和稳定性。'],
      x:[['업계 지인에게 연락이 왔다. 지금보다 급여가 높지만, 새로운 팀의 분위기와 야근 빈도는 아직 알 수 없다.','业内熟人联系了你。新岗位薪资更高，但团队氛围和加班频率还不清楚。']],
      c:[
        {t:['조건을 확인하고 새 회사로 옮긴다','确认条件后跳槽到新公司'],fx:{cash:500,dream:1},run:s=>{const l=life(s);l.jobChangeResolved=true;l.salary=(l.salary||5000)+700;l.career='이직 · 경력 확장';l.experience+=1;l.stress+=1},r:['새 명함을 받았다. 급여는 올랐지만 새로운 업무 방식에 적응해야 한다.','你拿到了新名片。薪资提高了，但还得适应新的工作方式。']},
        {t:['현재 회사에서 승진과 보상을 다시 협의한다','留在现公司，重新协商晋升和待遇'],fx:{bond:1},run:s=>{const l=life(s);l.jobChangeResolved=true;l.salary=(l.salary||5000)+400;l.career='现职 · 조건 재협상';l.stress=Math.max(0,l.stress-1)},r:['회사는 소폭 인상을 제안했다. 큰 변화는 없지만 익숙한 환경을 지킬 수 있다.','公司提出小幅加薪。虽然变化不大，但你保留了熟悉的工作环境。']},
        {t:['당분간 쉬면서 다음 기회를 찾는다','暂时离职休息，寻找下一次机会'],fx:{hp:1},run:s=>{const l=life(s);l.jobChangeResolved=true;l.jobStatus='unemployed';l.salary=0;l.career='이직 준비 중';l.stress=Math.max(0,l.stress-2);reopenJobOffer(s,l)},r:['퇴사 날짜를 정했다. 당분간 수입은 끊기지만, 몸과 마음을 추스를 시간이 생겼다.','你确定了离职日期。暂时失去收入，但终于有时间调整身心。']}
      ]
    }),
    DE('ml_layoff',2014,2024,s=>adult(s)&&s.modernLife&&['employed','contract'].includes(s.modernLife.jobStatus)&&(s.modernLife.stress||0)>=8&&!s.modernLife.layoffResolved,{
      tz:['부서 개편 소문이 현실이 됐다','部门调整的传闻成了现实'],
      t:['감원과 고용 불안','裁员与就业不安'],
      h:['경기와 기업 실적에 따라 조직 개편이나 인력 감축이 발생할 수 있다. 퇴직금과 미지급 임금, 사회보험 처리, 실업 기간의 생활비를 확인하는 것이 중요하다.','受经济环境和企业业绩影响，公司可能进行重组或裁员。需要确认补偿金、未结工资、社保处理，以及失业期间的生活开支。'],
      x:[['팀 회의가 취소되고 인사팀 면담 일정이 잡혔다. 동료들은 메신저에서 회사의 구조조정 이야기를 나누고 있다.','团队会议被取消，人事部门安排了面谈。同事们正在聊天群里讨论公司重组的消息。']],
      c:[
        {t:['퇴직 조건을 확인하고 구직 활동을 시작한다','确认离职补偿条件，开始求职'],fx:{cash:1200,dream:-1},run:s=>{const l=life(s);l.layoffResolved=true;l.jobStatus='unemployed';l.salary=0;l.career='실직 · 재취업 준비';reopenJobOffer(s,l);l.applications+=1},r:['당장은 불안하지만, 서류와 경력 증빙을 챙기고 새 일자리를 찾기 시작했다.','虽然眼下不安，你还是整理好材料和工作证明，开始寻找新工作。']},
        {t:['동료들과 내부 이동이나 다른 부서 자리를 알아본다','和同事一起打听内部转岗或其他部门的岗位'],fx:{bond:1},run:s=>{const l=life(s);l.layoffResolved=true;l.jobStatus='employed';l.salary=Math.max(3500,(l.salary||5000)-700);l.career='부서 이동';l.stress=Math.max(0,l.stress-2)},r:['부서 이동 자리가 생겼다. 급여는 줄었지만 당장 실업을 피했다.','公司出现了内部转岗机会。薪资有所下降，但暂时避免了失业。']},
        {t:['잠시 가족에게 도움을 청하고 재정비한다','暂时向家人求助，重新整理生活'],fx:{cash:800,bond:1,hp:1},run:s=>{const l=life(s);l.layoffResolved=true;l.jobStatus='unemployed';l.salary=0;l.career='실직 · 재정비';l.stress=Math.max(0,l.stress-2);l.familyAid=(l.familyAid||0)+800;reopenJobOffer(s,l)},r:['가족은 걱정하면서도 당분간 돌아와 지내라고 했다.','家人虽然担心，还是让你暂时回家住一阵子。']}
      ]
    }),
    (()=>{
      const region=s=>({bj:1.55,sh:1.55,sz:1.45,gd:1.3,zj:1.15}[s.p.o]||1);
      const price=(s,base)=>Math.round(base*region(s)/10000)*10000;
      const buy=(s,base,type)=>{
        const l=life(s),value=price(s,base),down=Math.round(value*.2),loan=value-down,year=+((s.D.scenes[s.i]||{}).y||2015);
        s.cash=Math.max(0,(Number(s.cash)||0)-down);
        l.homeOwned=true;l.housing='owned';l.rent=0;l.homeType=type;l.homeValue=value;l.homePurchasePrice=value;
        l.homePurchaseYear=year;l.homeMarketYear=year;l.homeRegion=s.p.o;
        l.mortgageBalance=loan;l.mortgagePrincipalMonthly=Math.round(loan/240);
        l.mortgage=Math.round(loan*.006);l.mortgageMonths=240;l.homeSalePrompted=false;
        l.career=(l.career||'')+' · 주택 마련';
        if(typeof syncMoney==='function')syncMoney(s);
      };
      return DE('ml_home_purchase',2015,2024,s=>adult(s)&&s.modernLife&&s.modernLife.started&&!s.modernLife.homeOwned&&(Number(s.cash)||0)>=Math.round(360000*({bj:1.55,sh:1.55,sz:1.45,gd:1.3,zj:1.15}[s.p.o]||1)*.2)&&(Number(s.modernLife.creditScore===undefined?100:s.modernLife.creditScore)>=40),{
        tz:['집을 사는 것이 가능할까?','现在有能力买房了吗？'],
        t:['집 구입 · 내 집 마련','买房 · 购置住房'],
        h:['주택 가격은 출신 지역과 도시 규모에 따라 다르다. 아래 가격은 게임 밸런스용 가상 시세다. 계약금은 집값의 20%이며 나머지는 주택담보대출로 마련한다. 신용점수가 낮으면 대출을 받기 어렵다.','房价会因城市规模和地区而异。以下价格是游戏平衡用的虚拟价格。首付为房价的20%，其余通过住房贷款支付。信用评分较低时，贷款会更加困难。'],
        x:[['월급과 저축을 확인해 보니 이제 집을 살 수 있을 것 같다. 다만 집이 커질수록 계약금과 매달 갚아야 할 대출금도 커진다.','核算工资和存款后，你觉得现在可以考虑买房了。但房子越大，首付和每月还款也越高。']],
        c:[
          {t:['외곽의 작은 집을 산다 · 기본형','购买郊区小户型 · 基础型'],if:s=>(Number(s.cash)||0)>=price(s,360000)*.2,run:s=>buy(s,360000,'기본형'),r:['감당할 수 있는 규모의 집을 마련했다. 출퇴근은 조금 불편하지만 매달 주거비를 계획하기 쉬워졌다.','你买下了一套负担得起的小房子。通勤稍有不便，但每月住房开支更容易规划。']},
          {t:['도심의 방 두 개 아파트를 산다 · 가족형','购买市区两居室 · 家庭型'],if:s=>(Number(s.cash)||0)>=price(s,620000)*.2,run:s=>buy(s,620000,'가족형'),r:['방이 두 개인 아파트를 마련했다. 생활 공간은 넓어졌지만 대출 부담도 커졌다.','你买下了一套两居室公寓。生活空间更宽敞了，但贷款压力也更大。']},
          {t:['교통과 편의시설이 좋은 넓은 집을 산다 · 고급형','购买交通和配套设施较好的宽敞住宅 · 高级型'],if:s=>(Number(s.cash)||0)>=price(s,1050000)*.2,run:s=>buy(s,1050000,'고급형'),r:['좋은 입지의 넓은 집을 마련했다. 자산 가치는 높지만 장기간 대출을 감당해야 한다.','你买下了地段和配套设施都很好的宽敞住宅。资产价值较高，但需要长期承担房贷。']},
          {t:['당장은 매수하지 않고 저축을 더 늘린다','暂时不买，继续增加储蓄'],run:s=>{const l=life(s);l.homeDecision='later'},r:['무리한 대출보다 자금 여력을 더 확보하기로 했다.','你决定先增加资金储备，而不是勉强承担贷款。']}
        ]
      });
    })(),
    DE('ml_family_wedding',2014,2024,s=>adult(s)&&s.modernLife&&(s.spouse||s.fiance)&&!s.modernLife.weddingHeld&&(!s.modernLife.weddingBudgetResolved||(s.modernLife.weddingDelayed&&s.anc>s.modernLife.weddingDelayedAnc)),{
      tz:['결혼을 앞두고 양가가 비용을 이야기한다','婚礼临近，双方家庭开始讨论费用'],
      t:['결혼 비용과 차이리(彩礼)','婚礼开支与彩礼'],
      h:['중국의 결혼 준비에는 예식·연회·사진·주거 비용이 들 수 있고, 일부 지역과 가정에서는 차이리(彩礼, 신부 측에 전달하는 예물·금전)와 혼수(嫁妆, 신부 측 혼수) 관습을 두고 의견 차이가 생기기도 한다. 관습과 금액은 지역·가정마다 크게 다르며 모든 가정에 동일하게 적용되지는 않는다.','中国婚礼可能涉及仪式、宴席、摄影和住房费用。在部分地区和家庭，彩礼与嫁妆也可能引发意见分歧。习俗和金额因地区与家庭差异很大，并非所有家庭都一样。'],
      x:[['양가 부모님이 식사 자리에 모였다. 예식 규모와 집 마련, 차이리(彩礼) 이야기가 조심스럽게 오간다.','双方父母坐在一起吃饭，婚礼规模、住房和彩礼的话题被谨慎地提起。']],
      c:[
        {t:['양가가 감당할 수 있는 선에서 소박하게 준비한다','在双方家庭都能承担的范围内简办婚礼'],fx:{cash:s=>modernPrice(s,-2500,'services'),bond:1},run:s=>{const l=life(s);l.weddingBudgetResolved=true;l.weddingDelayed=false;l.weddingCost=2500},r:['규모는 크지 않았지만 서로의 의견을 존중하며 준비를 마쳤다.','婚礼规模不大，但双方尊重彼此意见，顺利完成了准备。']},
        {t:['가족의 체면과 손님을 고려해 연회를 크게 연다','考虑家庭面子和宾客，举办较大规模的宴席'],fx:{cash:s=>modernPrice(s,-6000,'services'),bond:1},run:s=>{const l=life(s);l.weddingBudgetResolved=true;l.weddingDelayed=false;l.weddingCost=6000;l.stress+=2},r:['많은 친척과 지인이 축하해 주었다. 다만 한동안 지출을 줄여야 한다.','许多亲友前来祝贺，但接下来一段时间必须减少开支。']},
        {t:['비용과 차이리(彩礼) 문제를 다시 논의하고 날짜를 미룬다','重新讨论费用和彩礼问题，推迟婚期'],fx:{dream:-1},run:s=>{const l=life(s);l.weddingBudgetResolved=true;l.weddingDelayed=true;l.weddingDelayedAnc=s.anc;s.fired.delete('ml_family_wedding')},r:['서로 서운한 마음은 남았지만, 감당하기 어려운 부담을 억지로 떠안지는 않기로 했다.','虽然彼此仍有些失落，但你们决定不勉强承担无法承受的负担。']}
      ]
    }),
    DE('ml_social_insurance',2011,2024,s=>adult(s)&&s.modernLife&&['employed','contract'].includes(s.modernLife.jobStatus)&&!s.modernLife.insuranceReviewed,{
      tz:['첫 직장 계약서, 사회보험(社保) 항목을 확인한다','检查第一份工作合同中的社保条款'],
      t:['사회보험과 복지','社会保险与福利'],
      h:['중국의 직장 사회보험(社保)은 양로·의료·실업·산재·출산보험 등으로 구성된다. 회사와 개인이 부담하는 항목과 실제 가입 여부를 계약서와 급여명세서에서 확인하는 것이 중요하다.','中国职工社保包括养老、医疗、失业、工伤、生育等保险。确认公司和个人的缴费项目，以及是否实际参保，十分重要。'],
      x:[['인사 담당자가 계약서를 내밀었다. 급여 숫자 아래 작은 글씨로 사회보험과 수습 기간이 적혀 있다.','人事递来合同。工资数字下面的小字，写着社保和试用期安排。']],
      c:[
        {t:['사회보험 가입을 확인하고 정식 절차를 밟는다','确认社保缴纳，按正规流程办理'],fx:{cash:s=>modernPrice(s,-150,'services')},run:s=>{const l=life(s);l.insuranceReviewed=true;l.insured=true},r:['당장 손에 쥐는 돈은 조금 줄지만, 의료와 노후를 위한 안전망을 마련했다.','眼前到手的钱少了一点，但你为医疗和养老建立了保障。']},
        {t:['급여와 보험 조건을 다시 협의한다','重新协商薪资与保险条件'],run:s=>{const l=life(s);l.insuranceReviewed=true;l.insured=false;l.salary=(l.salary||0)+300;l.career+=' · 조건 협의'},r:['인사 담당자는 답을 미뤘다. 계약서에 적히지 않은 약속은 다시 확인하기로 했다.','人事没有马上答应。你决定以后不再轻信合同之外的口头承诺。']},
        {t:['일단 서명하고 나중에 확인한다','先签字，以后再确认'],fx:{dream:-1},run:s=>{const l=life(s);l.insuranceReviewed=true;l.insured=false},r:['입사는 빨라졌지만, 확인하지 못한 조항이 마음에 남았다.','入职手续办得很快，但那些没确认的条款仍让你有些不安。']}
      ]
    }),
    DE('ml_medical_cost',2012,2024,s=>adult(s)&&s.modernLife&&s.modernLife.started&&s.v.hp<=4,{
      tz:['갑작스러운 병원비, 보험이 얼마나 도움이 될까?','突如其来的医疗费，保险能帮上多少？'],
      t:['예상치 못한 의료비','意外医疗支出'],
      h:['대도시에서 생활할 때 갑작스러운 진료비와 약값은 저축을 흔들 수 있다. 직장 사회보험의 의료보험 적용 범위와 개인 부담금은 병원·지역·진료 항목에 따라 달라진다.','在大城市生活，突发的诊疗费和药费可能打乱储蓄计划。职工医保的报销范围和个人自付金额，会因医院、地区和诊疗项目而不同。'],
      x:[['며칠째 몸이 좋지 않다. 병원에 가야 할 것 같은데, 이번 달 카드값과 월세도 아직 남아 있다.','你已经不舒服好几天了。似乎该去医院，但这个月的账单和房租还没付完。']],
      c:[
        {t:['진료를 받고 보험 적용 여부를 확인한다','接受诊疗，并确认医保报销范围'],fx:{cash:s=>covered(s)?-180:-650,hp:2},run:s=>{const l=life(s);l.medicalEventDone=true},r:s=>covered(s)?['보험 적용으로 부담이 줄었다. 그래도 건강을 미루지 않기로 했다.','医保减轻了一些负担。你决定以后不再拖延就医。']:['보험이 없어 진료비가 예상보다 컸다. 다음 직장에서는 가입 여부부터 확인해야겠다.','因为没有医保，费用比预想高。下份工作一定要先确认参保情况。']},
        {t:['약국에서 약만 사고 며칠 더 지켜본다','先去药店买药，再观察几天'],fx:{cash:s=>modernPrice(s,-120,'health'),hp:1},r:['증상은 조금 나아졌지만, 완전히 회복된 것은 아니다.','症状稍有好转，却还没有完全恢复。']},
        {t:['가족에게 사정을 말하고 도움을 청한다','告诉家人情况，寻求帮助'],fx:{cash:s=>modernPrice(s,-100,'services'),bond:1,hp:2},r:['부모님은 걱정부터 하셨다. "돈 걱정 말고 몸부터 챙겨."','父母先担心起来：“别操心钱，先把身体照顾好。”']}
      ]
    }),
    DE('ml_first_rent',2011,2024,s=>adult(s)&&!s.modernLife?.homeOwned&&!s.modernLife?.housing,{
      tz:['독립생활의 시작, 월세와 생활비를 계산한다','开始独立生活，算一算房租和生活费'],
      t:['월세와 생활비','房租与生活费'],
      h:['대도시 취업 청년에게 월세와 통근 시간은 중요한 현실 문제였다. 룸메이트와 합숙하거나 직장과 먼 저렴한 방을 구하는 선택도 흔했다.','对在大城市工作的年轻人来说，房租和通勤时间是现实难题。合租，或选择离工作地点较远但更便宜的房间，都是常见做法。'],
      x:[['첫 월급을 받기도 전에 집을 구해야 한다. 중개인이 보여 준 방은 보증금과 월세가 만만치 않다.','还没领到第一份工资，就得先找住处。中介带看的房子，押金和房租都不便宜。']],
      c:[
        {t:['친구와 방을 나눠 쓰며 월세를 아낀다','和朋友合租，分摊房租'],fx:{cash:s=>modernPrice(s,-500,'housing'),bond:1},run:s=>{const l=life(s);l.started=true;l.housing='shared';l.roommate=true;l.rent=900;l.savings+=200;l.stress=Math.max(0,l.stress-1)},r:['방은 좁지만 월말에 남는 돈이 조금 생겼다.','房间虽小，月底总算能剩下一点钱。']},
        {t:['직장 가까운 작은 방을 구해 통근 시간을 줄인다','租一间离公司近的小房间，缩短通勤时间'],fx:{cash:s=>modernPrice(s,-1100,'transport'),hp:1},run:s=>{const l=life(s);l.started=true;l.housing='solo';l.rent=2200;l.stress=Math.max(0,l.stress-1)},r:['월세는 부담스럽지만 퇴근 뒤의 시간이 조금 돌아왔다.','房租压力不小，但下班后的时间终于多了一些。']},
        {t:['당분간 고향 가족과 함께 살며 돈을 모은다','暂时和家人住，先攒些钱'],fx:{cash:s=>modernPrice(s,-250,'services'),bond:1},run:s=>{const l=life(s);l.started=true;l.housing='family';l.rent=0;l.savings+=350},r:['독립은 미뤘지만 저축할 여유가 생겼다.','虽然推迟了独立生活，却有了存钱的余地。']},
        {t:['생활 수준을 낮추고 월세가 싼 외곽으로 간다','降低生活标准，搬到租金较低的远郊'],fx:{cash:s=>modernPrice(s,-350,'housing'),hp:-1},run:s=>{const l=life(s);l.started=true;l.housing='outer';l.rent=1200;l.savings+=300;l.stress+=1},r:['통근은 길어졌고, 집에 돌아오면 씻고 잠들기 바빴다.','通勤时间变长，回到家后往往只能洗漱睡觉。']}
      ]
    }),
    DE('ml_skill_training',2012,2024,s=>adult(s),{
      tz:['경력을 쌓을까, 새로운 기술을 배울까?','积累工作经验，还是学习新技能？'],
      t:['직무 능력 개발','职业能力提升'],
      h:['중국의 대도시 노동시장에서는 자격증, 직무 교육, 외국어와 컴퓨터 활용 능력이 이직과 승진에 영향을 주었다. 다만 교육비와 공부할 시간을 마련하는 것도 부담이었다.','在中国大城市的就业市场，证书、职业培训、外语和计算机技能会影响跳槽与晋升，但培训费用和学习时间本身也是负担。'],
      x:[['업무가 익숙해질수록 한계를 느낀다. 동료는 주말 강의를 추천하고, 팀장은 당장 실적부터 내라고 한다.','工作逐渐熟悉后，你开始感到瓶颈。同事推荐周末课程，主管却要求先拿出业绩。']],
      c:[
        {t:['비용을 내고 실무 교육이나 자격증 과정에 등록한다','付费参加职业培训或考证课程'],fx:{cash:s=>modernPrice(s,-450,'education'),dream:1},run:s=>{const l=life(s);l.skill+=2;l.stress+=1},r:['주말은 바빠졌지만, 업무를 보는 눈이 조금 달라졌다.','周末变得忙碌，但你看待工作的方式有了些变化。']},
        {t:['퇴근 후 무료 강의와 자료로 독학한다','下班后利用免费课程和资料自学'],fx:{hp:-1,dream:1},run:s=>{const l=life(s);l.skill+=1;l.stress+=1},r:['속도는 느려도 꾸준히 쌓이는 지식이 생겼다.','进度虽慢，却一点点积累起了真正属于自己的知识。']},
        {t:['선배에게 업무를 배우고 프로젝트를 맡는다','向前辈请教，主动承担项目'],fx:{hp:-1,bond:1},run:s=>{const l=life(s);l.experience+=2;l.stress+=1},r:['실수도 있었지만, 혼자 끝낸 프로젝트가 경력으로 남았다.','虽然犯了错，但独立完成的项目成了你的工作经验。']},
        {t:['당장은 무리하지 않고 현재 업무를 안정시킨다','暂时不勉强自己，先把手头工作做好'],fx:{hp:1},run:s=>{const l=life(s);l.stress=Math.max(0,l.stress-1)},r:['눈에 띄는 성과는 없지만, 지치지 않고 다음 기회를 기다릴 수 있었다.','没有立刻拿出亮眼成绩，但你得以恢复精力，等待下一次机会。']}
      ]
    }),
    DE('ml_overtime',2013,2024,s=>adult(s),{
      tz:['갑작스러운 야근 지시, 오늘 저녁은 어떻게 할까?','临时通知加班，今晚怎么办？'],
      t:['야근과 퇴근 시간','加班与下班时间'],
      h:['일부 중국 기업과 인터넷 업계에서는 장시간 노동과 야근 문화가 사회적 논쟁이 되었다. 야근 수당이나 대체 휴무가 항상 보장되는 것은 아니었다.','在中国，一些企业和互联网行业的长工时与加班文化长期受到讨论。加班费和调休也并非总能得到保障。'],
      x:[['퇴근 직전 단체 메신저에 팀장의 메시지가 올라왔다. "오늘 안에 마무리합시다." 내일 아침 약속도 이미 잡혀 있다.','临近下班，工作群里弹出主管的消息：“今天必须做完。”你明早已经有了安排。']],
      c:[
        {t:['남아서 일을 끝내고 추가 수당을 받는다','留下来完成工作，争取加班收入'],fx:{cash:350,hp:-1},run:s=>{const l=life(s);l.experience+=1;l.stress+=2},r:['수당은 들어왔지만 집에 도착했을 때는 자정이 가까웠다.','加班费到账了，可到家时已经接近午夜。']},
        {t:['업무량과 마감 시간을 조정해 달라고 요청한다','和主管沟通，调整工作量与截止时间'],fx:{bond:-1,hp:1},run:s=>{const l=life(s);l.stress=Math.max(0,l.stress-1)},r:['팀장의 표정은 좋지 않았지만, 무리한 일정을 다시 논의하게 됐다.','主管脸色不太好，但不合理的安排终于被重新讨论。']},
        {t:['동료와 역할을 나눠 정시에 마친다','和同事分工合作，争取按时完成'],fx:{bond:1},run:s=>{const l=life(s);l.experience+=1;l.stress=Math.max(0,l.stress-1)},r:['혼자 끌어안지 않으니 일이 예상보다 빨리 끝났다.','没有一个人硬扛，工作比预想中更早完成。']},
        {t:['건강이 먼저라며 오늘은 퇴근한다','健康更重要，今天按时下班'],fx:{hp:1,dream:-1},run:s=>{const l=life(s);l.stress=Math.max(0,l.stress-2)},r:['마음 한구석은 불편했지만, 오늘만큼은 몸을 돌보기로 했다.','心里仍有些不安，但今天你决定先照顾好自己。']}
      ]
    }),
    DE('ml_savings',2014,2024,s=>adult(s),{
      tz:['월급날, 남은 돈을 어떻게 관리할까?','发薪日，如何安排剩下的钱？'],
      t:['저축과 가족 지원','储蓄与家庭支援'],
      h:['독립한 청년들은 월세와 교통비, 식비를 내고 남은 돈으로 저축하거나 고향의 부모에게 생활비를 보내기도 했다. 결혼과 주택 마련을 앞두면 돈의 쓰임새가 더 복잡해졌다.','独立生活的年轻人支付房租、交通和餐饮费用后，会把余钱存起来，或寄给家乡父母作为生活费。临近结婚和买房时，钱的安排会变得更加复杂。'],
      x:[['월급이 들어왔다. 이번 달에는 예상치 못한 지출이 적었지만, 부모님은 고향 집 수리비가 필요하다고 하셨다.','工资到账了。这个月意外支出不多，但父母说老家的房子需要维修。']],
      c:[
        {t:['일정 금액을 먼저 저축하고 남은 돈으로 생활한다','先存下一笔钱，再用剩余的钱生活'],fx:{cash:s=>modernPrice(s,-600,'services')},run:s=>{const l=life(s);l.savings+=600},r:['통장에 비상금이 조금씩 쌓이기 시작했다.','存折里的应急储蓄开始一点点增加。']},
        {t:['부모님께 생활비를 보내 드린다','给父母寄生活费'],fx:{bond:1},sendHome:1,r:['통장 잔액을 확인하고 송금 화면을 열었다. 수리비에 얼마를 보탤지 정해야 한다.','你看了看存款余额，打开转账页面，得决定给维修费添多少。']},
        {t:['필요한 지출을 정리하고 절약한 250위안을 저축한다','整理必要开支，把省下的250元转入储蓄'],fx:{cash:s=>modernPrice(s,-250,'health')},run:s=>{const l=life(s);l.savings+=250},r:['작은 지출을 줄였을 뿐인데 월말의 부담이 달라졌다.','只是减少了一些零碎开支，月底的压力就有所不同。']},
        {t:['친구들과 외식하며 스트레스를 푼다','和朋友聚餐，放松一下'],fx:{cash:s=>modernPrice(s,-220,'food'),bond:1,hp:1},run:s=>{const l=life(s);l.stress=Math.max(0,l.stress-1)},r:['이번 달 저축은 줄었지만, 오랜만에 마음 편히 웃었다.','这个月存下的钱少了些，但你久违地轻松笑了出来。']}
      ]
    })
  );
})();


/* 생활 선택을 한 번이라도 한 뒤 진행 상황을 일정 화면에 표시한다. */
function modernLifeHTML(){
  if(!S||S.g!=='modern')return '';
  const l=S.modernLife||{}; /* 직장 생활 전(고교·대학 시기)에도 왼쪽에 계속 보여 준다 */
  const stg=typeof STAGE==='function'?STAGE(S):'ad',student=stg!=='ad';
  const worker=student&&S.f.has('nouni');
  const stuCareer=stg==='hs'?'고등학생':worker?(S.f.has('trade')?'장사 수습':(S.f.has('factory_shut')&&!S.f.has('factory_rehired')?'무직 · 구직 중 (공장 폐업)':'공장 노동자')):'대학생';
  const num=v=>Math.round(Number(v)||0).toLocaleString('ko-KR').replace('-','−');
  const it=S.intern,internTag=it&&it.left>0?` · 인턴 (${it.total-it.left+1}/${it.total}개월차)`:'';
  /* 대학 시기에는 '직업' 대신 소속(학생회 등)·알바를 보여 준다. 소속 플래그는 S.f 에 둔다(예: student_council). */
  const councilRank=S.f.has('sc_president')?['学生会会长','학생회장']:S.f.has('sc_deputy')?['学生会副主席','학생회 부회장']:S.f.has('sc_officer')?['学生会干部','학생회 간부']:['学生会','학생회'];
  const AFFIL=S.f.has('student_council')?[['student_council',...councilRank]]:[],PT={shop:'가게·식당 알바',tutor:'과외'};
  const affil=stg==='uni'&&!worker?(()=>{const tags=AFFIL.filter(a=>S.f.has(a[0])).map(a=>`<span class="lb-badge">${a[1]} ${a[2]}</span>`),pj=PT[(S.studentBudget||{}).job];return (tags.length?tags.join(' '):'소속 없음')+' · '+(pj||'알바 안 함')})():'';
  const cell=(zh,ko,value,cls='')=>`<div class="lb-cell${cls}"><span>${zh}<small>${ko}</small></span><b>${value}</b></div>`;
  const stat=(zh,ko,value,max,dk)=>{const d=dk&&(l.lastDelta||{})[dk];const dl=d?` <em class="dl ${d>0?(dk==='stress'?'dn':'up'):(dk==='stress'?'up':'dn')}">${d>0?'▲':'▼'}${num(Math.abs(d))}</em>`:'';return cell(zh,ko,num(Math.max(0,Math.min(max,value||0)))+dl)};
  const housingNow=student?(stg==='hs'?'가족과 거주':worker?'공장 기숙사 · 일터 인근':S.f.has('local')?'집에서 통학':'대학 기숙사'):null;
  const housing=housingNow||(typeof livesWithParents==='function'&&livesWithParents(S)?'부모님 집에서 거주 · 월세 없음':null)||{shared:'룸메이트와 공동 거주',solo:'직장 인근 독립',family:'가족과 거주',outer:'외곽 거주',owned:'자가 거주',dorm:'기숙사',couple:'연인과 공동 임대',couple_city:'연인과 도심 아파트',couple_premium:'연인과 고급 아파트',oldtown:'구도심 작은 방',studio:'일반 원룸',city_studio:'도심 오피스텔',suburb:'교외 아파트',premium_solo:'고급 풀옵션 임대'}[l.housing]||'주거 미정';
  const status={employed:'재직',contract:'계약직',unemployed:'구직 중',business:'사업',student:'학생'}[l.jobStatus];
  const cash=Number(S.cash)||0,savings=Number(l.savings)||0,homeValue=l.homeOwned?Number(l.homeValue||l.homePurchasePrice)||0:0,mortgage=Number(l.mortgageBalance)||0,unsecured=Number(l.loan?.bal||0)+Number(l.debt||0);
  const homeEquity=homeValue-mortgage,netWorth=cash+savings+homeEquity-unsecured,liquidBalance=cash-unsecured;
  const biz=l.jobStatus==='business';
  const plans=(l.costPlans||[]).map(k=>({meal_prep:'직접 요리',phone_plan:'저가 통신',transit_pass:'교통 정기권'}[k]||k)).join(' · ');
  const settled=l.lastExpense!==undefined;
  const partnerRecord=l.partnerHousehold&&sharedPartnerHousehold(S,l)?l.partnerHousehold:null;
  const partnerPerson=partnerRecord?(S.D.people||[]).find(p=>p.id===partnerRecord.personId):null;
  const partnerName=partnerPerson?val(partnerPerson.n,S)[0]:'연인';
  const ptl=partnerRecord?partnerTitle(S,partnerRecord.personId):'연인';

  return `<div class="lifebox">
    <div class="lb-title">生活进度 <span class="ko i">생활·경력 기록</span></div>
    ${affil?cell('所属·兼职','소속 · 알바',affil):cell('职业','직업',(student?stuCareer:`${l.career||'진로 미정'}${status?` · ${status}`:''}`)+internTag)}
    ${student&&Number(l.experience)>0?cell('经验','실무 경험',num(l.experience)):''}
    ${(()=>{if(student)return '';const E=S.modernLife.employers||[],pend=S.f.has('zs_iv')&&!S.f.has('hopped')&&!S.f.has('hop_declined');
      if(E.length>=2){const cur=E[E.length-1],prev=E.slice(0,-1).map(e=>e.label).join('·');return cell('雇主','회사',`${cur.label} (현재) · ${cur.ko} ← ${prev}`)}
      if(pend)return cell('雇主','회사',`회사 A (현재) · 회사 B 이직 제안 검토 중`);return ''})()}
    ${student?'':cell('所在城市','거주 도시',`${residentCity(S).n[0]} (${residentCity(S).n[1]})`)}
    ${cell('居住','거주',housing)}
    ${student||!l.commute?'':cell('通勤','통근',`${(l.commute.from||['직장'])[0]} 직장까지 자가용 통근${l.commute.hpLost?' · 체력 -'+l.commute.hpLost:''} (체력이 서서히 줄어든다)`)}
    ${student&&(Number(l.savings)||0)>0?cell('存折','저축 통장',`${num(l.savings)}위안 · 연 2% 이자`):''}
    ${unsecured>0?cell('流动资金','현금 여력',`${num(liquidBalance)}위안`):''}
    ${cell('净资产','총 순자산',`${num(netWorth)}위안`)}
    ${l.homeOwned?cell('房产净值','주택 순자산',`${num(homeEquity)}위안`):''}
    ${student?cell(worker?'月薪':'零花钱',worker?'월급':'용돈',S.pocketPlan&&S.pocketPlan.allow!==undefined?`${num(S.pocketPlan.allow)}위안`:'—'):cell(biz?'营业额':'月薪',biz?'사업 매출':'월급',l.jobStatus?`${num(l.salary)}위안`:'—')}
    ${biz&&l.bizTrend?cell('经营状态','사업 상태',({growth:'▲ 성장',steady:'― 보합',decline:'▼ 쇠퇴'})[l.bizTrend]+(l.bizNote?' · '+l.bizNote:'')):''}
    ${student?'':cell('社保','보험',l.insured?'가입 · '+(INSURE[l.insureCycle]||INSURE.month)[3]:'미가입')}
    ${partnerRecord?`<div class="lb-sec">伴侣收入与消费 · ${ptl}가 나에게 보여 준 경제권</div>
    ${cell('伴侣','함께 사는 '+ptl,partnerName)}
    ${cell('职业',ptl+' 직업',partnerRecord.occupation||'기타 직업')}
    ${cell('消费习惯',ptl+' 씀씀이',partnerRecord.spendingStyle||'균형 소비형')}
    ${cell('月收入',ptl+' 최근 소득',num(partnerRecord.lastIncome)+'위안')}
    ${cell('个人消费',ptl+' 개인 소비',num(partnerRecord.lastPersonalExpense)+'위안')}
    ${cell('共同生活费','공동생활비 분담',num(partnerRecord.lastContribution)+'위안')}
    ${cell('个人余额',ptl+' 보유 잔액',num(partnerRecord.wallet)+'위안')}
    ${partnerRecord.sharedArrears?cell('欠缴',ptl+' 공동생활비 미납',num(partnerRecord.sharedArrears)+'위안',' neg'):''}
    <small class="lb-note">함께 살면서 ${ptl}가 자신의 소득·소비·잔액을 나에게 모두 보여 줍니다. 최근 정산 기준의 실제 수치이며, 플레이어 현금과 합산되지 않고 직접 조정할 수 없습니다.</small>`:''}
    ${(()=>{if(partnerRecord||!S.fiance||S.spouse)return '';const id=S.fiance,pr=S.D.people.find(p=>p.id===id);if(!pr||!S.rel[id]||S.rel[id].gone)return '';const f=fianceFinanceFor(S,id),fk=fianceTitle(S,id);
      return `<div class="lb-sec">伴侣收入与消费 · ${fk}의 소득과 소비</div>
    ${cell('伴侣',fk,val(pr.n,S)[0])}
    ${cell('职业','직업',f.prof.occupation[0])}
    ${cell('消费习惯','씀씀이',f.prof.style[0])}
    ${cell('月收入',f.prof.variable?'월 소득 (월평균)':'월 소득',num(f.inc)+'위안')}
    ${cell('个人消费','개인 소비',num(f.pers)+'위안')}
    ${cell('共同生活费','생활비 분담 비율',f.share+'%')}
    <small class="lb-note">결혼을 준비하며 서로의 소득과 씀씀이를 확인한 실제 수치입니다.${f.prof.variable?' 수입이 들쭉날쭉한 직업이라 월평균으로 적었습니다.':''} 함께 살기 시작하면 이 수치를 바탕으로 매달 정산됩니다.</small>`})()}
    ${l.mortgage?cell('房贷','주택대출',`월 ${num(l.mortgage)}위안 · 잔액 ${num(l.mortgageBalance||0)}위안`):''}
    ${l.homeOwned?(()=>{const v=Number(l.homeValue||l.homePurchasePrice||0),b=Number(l.homePurchasePrice||v),d=v-b,pc=b?Math.round(d/b*1000)/10:0;const tr=d>0?`<em class="hv up">▲ 매입가보다 +${pc}%</em>`:d<0?`<em class="hv dn">▼ 매입가보다 ${pc}%</em>`:`<em class="hv">– 매입가와 같음</em>`;return cell('房产估值','주택 시세',num(v)+'위안'+tr+`<small class="hv-b">매입 ${num(b)}위안</small>`,d<0?' neg':d>0?' pos':'')})():''}
    ${plans?cell('节省','절약 적용',plans):''}
    ${student?(S.pocket?`<div class="lb-sec">最近结算 · 최근 정산</div>
    ${cell('收入','수입',`${num(S.pocket.income)}위안`)}
    ${cell('支出','지출',`${num(S.pocket.expense)}위안`)}
    ${cell('变化','잔액 변화',`${S.pocket.income-S.pocket.expense>0?'+':''}${num(S.pocket.income-S.pocket.expense)}위안`,S.pocket.income<S.pocket.expense?' neg':'')}`:''):`<div class="lb-sec">能力·状态</div>
    ${stat('结算','정산 횟수',l.months,999)}
    ${stat('技能','직무 능력',l.skill,20,'skill')}
    ${stat('经验','실무 경험',l.experience,20,'experience')}
    ${stat('储蓄','누적 저축',l.savings,999999,'savings')}
    ${stat('压力','스트레스',l.stress,20,'stress')}
    ${stat('债务','일반 부채',(Number(l.debt)||0)+(Number(l.loan?.bal)||0),999999)}
    ${stat('信用','신용',l.creditScore===undefined?100:l.creditScore,100,'credit')}`}
    ${!student&&settled?`<div class="lb-sec">最近结算 · 최근 정산</div>
    ${cell('收入','수입',`${num((l.lastIncome||0)+(l.lastRental||0))}위안`)}
    ${cell('支出','지출',`${num(l.lastExpense)}위안`)}
    ${cell('变化','잔액 변화',`${l.lastNet>0?'+':''}${num(l.lastNet)}위안`,l.lastNet<0?' neg':'')}
    ${l.lastUnpaid?cell('欠款','미납',`${num(l.lastUnpaid)}위안`,' neg'):''}`:''}
    ${l.lastSummary?`<details class="lb-more"><summary>정산 상세</summary><div>${l.lastSummary}</div></details>`:''}
  </div>`;
}

/* 기존 planner의 두 행동 선택을 한 달로 보고 월급·주거비·생활비를 정산한다. */
function modernLifeMarkAction(s,id){
  if(!s||s.g!=='modern')return;
  const l=s.modernLife||(s.modernLife={version:1,skill:0,experience:0,savings:0,stress:0,debt:0,months:0,applications:0,career:'미정'});
  l.monthActionIds=l.monthActionIds||[];
  if(!l.monthActionIds.includes(id))l.monthActionIds.push(id);
  if(s.cal)(l.monthlyAt=l.monthlyAt||{})[id]=s.cal.y*12+s.cal.m;
}
/* 업종별 월 매출 범위: 운영비 85% 보정 후 평균이 기본 생활비+운영비를 대체로 충당하도록 조정. 낮은 달의 손실 위험은 유지한다. */
const BIZ_RANGES={food:[[-1000,6400],[0,10500]],it:[[-500,5500],[-1000,12000]],retail:[[-800,6000],[0,11200]],service:[[-500,5300],[500,10500]]};
/* 시기별 업종 경기(1.0 = 평년). 실제 중국의 경기·정책 흐름을 단순화한 값 */
const BIZ_ERA={
 food:{2013:.9,2015:1.05,2016:1.05,2017:1.08,2018:1.08,2019:1.05,2020:.5,2021:.75,2022:.55,2023:1.05,2024:.95},
 it:{2013:1.1,2014:1.15,2015:1.2,2016:1.2,2017:1.15,2018:1.1,2019:1,2020:1.05,2021:.85,2022:.8,2023:.9,2024:1},
 retail:{2013:1.05,2014:1.1,2015:1.1,2016:1.05,2017:1,2018:.95,2019:.95,2020:.7,2021:.85,2022:.7,2023:1,2024:.95},
 service:{2015:1.05,2016:1.05,2017:1.05,2018:1,2019:1,2020:.55,2021:.8,2022:.6,2023:1.1,2024:1}};
const BIZ_NOTE={
 food:{2017:'배달 플랫폼(美团·饿了么) 성장으로 주문이 늘었다',2020:'코로나 봉쇄로 매장 영업이 막혔다',2022:'반복되는 방역 봉쇄로 매출이 급감했다',2023:'방역 해제로 외식 수요가 살아났다'},
 it:{2015:'모바일 인터넷과 창업 열풍으로 투자와 수요가 몰렸다',2021:'플랫폼 규제와 사교육 단속으로 업계가 위축됐다',2022:'기업들이 IT 지출을 줄여 수주가 줄었다',2023:'경기 회복이 더뎌 신규 계약이 신중해졌다'},
 retail:{2014:'온라인 쇼핑이 폭발적으로 늘었다',2018:'대형 플랫폼 경쟁으로 마진이 얇아졌다',2020:'봉쇄로 물류와 오프라인 판매가 막혔다',2022:'물류 차질로 재고와 배송이 꼬였다'},
 service:{2016:'소비 업그레이드로 전문 서비스 수요가 늘었다',2020:'대면 서비스가 멈췄다',2022:'봉쇄와 재택으로 일정이 자주 취소됐다',2023:'방역 해제 뒤 의뢰가 한꺼번에 몰렸다'}};
function bizEra(l,s){
  const y=+((s.D.scenes[s.i]||{}).y||0),kind=l.businessType||({startup:'it',homeshop:'retail'}[l.storyJob])||'service';
  const tbl=BIZ_ERA[kind]||{},ys=Object.keys(tbl).map(Number).sort((a,b)=>a-b);
  const k=ys.filter(v=>v<=y).pop(),f=k===undefined?1:tbl[k];
  const ab=Math.max(.8,Math.min(1.25,1+(((l.skill||0)+(l.experience||0))-6)*.025));   // 직무 능력·경험이 매출에 영향
  const nk=Object.keys((BIZ_NOTE[kind]||{})).map(Number).filter(v=>v<=y&&y-v<=1).pop();
  return{kind,f,ab,total:f*ab,note:nk?BIZ_NOTE[kind][nk]:''};
}
function bizRevenueRange(l,s){
  const base=BIZ_RANGES[l.businessType]?BIZ_RANGES[l.businessType][+((s.D.scenes[s.i]||{}).y||0)>=2016?1:0]:l.bizRange;
  const add=Math.round(shopCosts(l,s).reduce((a,c)=>a+c[1],0)*.85/100)*100,k=bizEra(l,s).total;
  return base.map(v=>Math.max(0,Math.round((v+add)*k/100)*100));
}
/* 사회보험 납부 주기: 월납 / 분기납(3% 할인) / 연납(8% 할인). 선납한 기간에는 다시 내지 않는다. */
const INSURE={month:[1,1,'月缴','월납'],quarter:[3,.97,'季缴','분기납'],year:[12,.92,'年缴','연납']};
function insureDue(l,m,biz){
  if(!l.insured)return 0;const[n,disc]=INSURE[l.insureCycle]||INSURE.month;
  if(m<=(l.insureThru||0))return 0;
  return Math.round(200*(biz?2:1)*n*disc/10)*10;
}

/* 동거·결혼 후 연인의 직업 소득과 성격 기반 소비를 별도 장부로 정산한다. */
const PARTNER_FINANCE_PROFILES={
 guyan:{occupation:['의료·보건 분야 종사자','医疗卫生行业'],base:9000,spend:.56,share:.62,style:['안정·절약형','稳健节俭型']},
 xiabei:{occupation:['문화·서비스 분야 종사자','文化服务行业'],base:5600,spend:.67,share:.52,style:['균형 소비형','平衡消费型']},
 boss:{occupation:['광고회사 크리에이티브 디렉터','广告公司创意总监'],base:12500,spend:.76,share:.50,style:['경험·취향 소비형','体验与品味消费型']},
 rival:{occupation:['전문직·기획 분야 종사자','专业职员·策划行业'],base:7600,spend:.58,share:.62,style:['계획·저축형','计划储蓄型']},
 chuhang:{occupation:['음악·공연 프리랜서','音乐演出自由职业者'],base:4600,spend:.73,share:.45,style:['수입 변동·문화 소비형','收入波动·文化消费型'],variable:true},
 anxi:{occupation:['사진·문화 콘텐츠 분야 종사자','摄影与文化内容行业'],base:6500,spend:.70,share:.54,style:['취향·창작 소비형','兴趣与创作消费型']}
};
function partnerProfileFor(s,id){
 if(PARTNER_FINANCE_PROFILES[id])return PARTNER_FINANCE_PROFILES[id];
 const p=s?.D?.people?.find(x=>x.id===id),role=p?(typeof p.role==='function'?p.role(s):p.role):null,raw=Array.isArray(role)?String(role[0]||''):String(role||'');
 if(/의사|医生|병원|医师/.test(raw))return{occupation:['의료·보건 분야 종사자','医疗卫生行业'],base:8500,spend:.58,share:.38,style:['안정 소비형','稳健消费型']};
 if(/교사|教师|교수|教授/.test(raw))return{occupation:['교육·연구 분야 종사자','教育与研究行业'],base:7200,spend:.55,share:.38,style:['절약·계획형','节俭计划型']};
 if(/감독|导演|디렉터|创意|미디어|媒体/.test(raw))return{occupation:['문화·미디어 분야 종사자','文化传媒行业'],base:7800,spend:.72,share:.35,style:['경험 소비형','体验消费型']};
 if(/개발|工程|IT|程序员/.test(raw))return{occupation:['IT·기술 분야 종사자','IT与技术行业'],base:9000,spend:.63,share:.38,style:['실용·균형형','实用平衡型']};
 return{occupation:['사무·서비스 분야 종사자','办公室与服务行业'],base:6000,spend:.64,share:.35,style:['균형 소비형','平衡消费型']};
}
/* 호칭: 배우자 > 결혼을 정한 사이(예비 신부·신랑) > 연인 */
function fianceTitle(s,id){return isFem(s,id)?'예비 신부':'예비 신랑'}
function partnerTitle(s,id){return s.spouse===id?(isFem(s,id)?'아내':'남편'):s.fiance===id?fianceTitle(s,id):'연인'}
/* 동거 전 예비 배우자의 소득·소비: 결혼 준비 중 서로 확인한 실제 수치(정산 장부의 기준값과 같다) */
function fianceFinanceFor(s,id){
 const prof=partnerProfileFor(s,id),yr=+((s.D.scenes[s.i]||{}).y||2024),growth=1+Math.min(.30,Math.max(0,yr-2014)*.022),era=yr>=2016?1.22:1;
 const inc=Math.round(prof.base*growth*era/100)*100,pers=Math.round(inc*prof.spend/100)*100;
 return{prof,inc,pers,share:Math.round(Math.max(20,Math.min(75,prof.share*100)))};
}
function sharedPartnerHousehold(s,l){
 const id=s&&(s.spouse||s.fiance||curP(s));if(!id)return false;
 const h=String(l?.housing||'');
 if(l?.coupleHousingStyle==='separate')return false;
 return h.startsWith('couple')||!!(l?.coupleHousingStyle&&l.coupleHousingStyle!=='separate')||!!s.spouse;
}
function settlePartnerHousehold(s,l,costs){
 const id=s&&(s.spouse||s.fiance||curP(s));if(!id||!sharedPartnerHousehold(s,l))return null;
 const profile=partnerProfileFor(s,id),year=+((s.D.scenes[s.i]||{}).y||2024);
 let ph=l.partnerHousehold;
 if(!ph||ph.personId!==id)ph=l.partnerHousehold={personId:id,months:0,wallet:0,sharedArrears:0,createdYear:year,events:{}};
 if(ph.lastSettledAnc===s.anc)return ph;
 ph.lastSettledAnc=s.anc;ph.months=(ph.months||0)+1;
 const growth=1+Math.min(.30,Math.max(0,year-2014)*.022),era=year>=2016?1.22:1,vol=profile.variable?.28:.07;
 const income=Math.max(0,Math.round(profile.base*growth*era*(1+(Math.random()*2-1)*vol)/100)*100);
 const spendMultiplier=Math.max(.5,Math.min(1,Number(ph.nextPersonalSpendMultiplier)||1));
 const spendRate=Math.max(.42,Math.min(.84,(profile.spend+(Math.random()-.5)*.08)*spendMultiplier));
 ph.nextPersonalSpendMultiplier=1;
 const personalDue=Math.round(income*spendRate/100)*100;
 const eligible=/^(월세|식비|교통|통신|공과금|경조사·잡비)$/;
 const sharedCosts=(costs||[]).filter(([name])=>eligible.test(name));
 const sharedTotal=sharedCosts.reduce((sum,item)=>sum+Math.max(0,Number(item[1])||0),0);
 const shareRate=Math.max(20,Math.min(75,Number.isFinite(Number(ph.shareRateOverride))?Number(ph.shareRateOverride):profile.share));
 const due=Math.round(sharedTotal*shareRate/100)*100,available=(Number(ph.wallet)||0)+income;
 const personalExpense=Math.min(available,personalDue),afterPersonal=available-personalExpense;
 const arrearsBefore=Math.max(0,Number(ph.sharedArrears)||0),totalDue=arrearsBefore+due;
 const contribution=Math.min(afterPersonal,totalDue),currentContribution=Math.max(0,Math.min(due,contribution-arrearsBefore));
 ph.sharedArrears=Math.max(0,totalDue-contribution);ph.wallet=Math.max(0,afterPersonal-contribution);
 ph.arrearsMonths=ph.sharedArrears>0?(Number(ph.arrearsMonths)||0)+1:0;
 /* 현재 플레이어에게 표시된 비용은 플레이어 몫으로 유지한다.
    연인의 분담금은 연인 장부에서 별도로 차감하며 플레이어 현금과 비용을 변경하지 않는다. */
 Object.assign(ph,{occupation:profile.occupation[0],occupationZh:profile.occupation[1],spendingStyle:profile.style[0],spendingStyleZh:profile.style[1],lastIncome:income,lastPersonalExpense:personalExpense,lastContribution:currentContribution,lastDue:due,lastNet:income-personalExpense-contribution,lastSpendRate:spendRate,shareRate:profile.share});
 return ph;
}

/* 지금 사는 도시: 도시 이주(미래 이야기) > 취업 선택(상하이·선전) > 기본 베이징 */
const CITY_NAMES={bj:['베이징','北京'],sh:['상하이','上海'],sz:['선전','深圳'],gz:['광저우','广州'],hz:['항저우','杭州'],cd:['청두','成都'],wh:['우한','武汉'],nj:['난징','南京']};
function residentCity(s){const l=(s&&s.modernLife)||{};let id='bj';
  if(l.moveCityId)id=l.moveCityId;else if(s&&s.f&&s.f.has('shenzhen'))id='sz';else if(s&&s.f&&s.f.has('shanghai'))id='sh';
  if(id==='home'){const o=((s.D&&s.D.origins)||[]).find(x=>x.id===s.p.o);return{id,n:(o&&o.n)||['고향','老家']}}
  return{id,n:CITY_NAMES[id]||[l.moveCity||'베이징','北京']}}
function modernLifePeriodEnd(s,reason,fx){
  if(!s||s.g!=='modern')return;
  if(STAGE(s)!=='ad'){if(typeof pocketSettle==='function')pocketSettle(s,fx);return;}
  const l=s.modernLife||(s.modernLife={version:1,skill:0,experience:0,savings:0,stress:0,applications:0,career:'미정',debt:0,months:0});
  if(l.lastSettledAnc===s.anc)return;
  l.lastSettledAnc=s.anc;
  l.monthActionIds=[];
  l.months=(l.months||0)+1;
  if(typeof applyPay==='function')applyPay(s);
  /* 구버전 세이브의 자가 주택에도 기본 시세와 잔여 대출을 부여한다. */
  if(l.homeOwned&&!l.homeValue){const year=+((s.D.scenes[s.i]||{}).y||2024);l.homeValue=360000;l.homePurchasePrice=360000;l.homeRegion=s.p.o;l.homeMarketYear=year;if(l.mortgage&&!l.mortgageBalance){l.mortgageBalance=Math.max(0,(l.mortgageMonths||0)*1000);l.mortgagePrincipalMonthly=Math.round(l.mortgageBalance/Math.max(1,l.mortgageMonths||240))}}
  /* 보유 주택 시세는 게임 내 연도별 지역 시장 흐름에 따라 갱신한다. */
  if(l.homeOwned&&l.homeValue){const year=+((s.D.scenes[s.i]||{}).y||2024);if(l.homeMarketYear===undefined)l.homeMarketYear=l.homePurchaseYear||year;for(let y=l.homeMarketYear+1;y<=year;y++){const base=({bj:.022,sh:.022,sz:.02,gd:.018,zj:.015}[l.homeRegion||s.p.o]||.012);const change=y%6===0?-.025:base;l.homeValue=Math.max(10000,Math.round(l.homeValue*(1+change)/1000)*1000)}l.homeMarketYear=year}
  if(!l.started){l.lastSummary=`${l.months}번째 시기 · 아직 독립 생활을 시작하지 않았습니다.`;return;}
  if(l.creditScore===undefined)l.creditScore=65;   // 갓 사회에 나온 사람은 신용 기록이 짧다: 65에서 시작해 제때 갚을수록 오른다
  const snap={skill:l.skill||0,experience:l.experience||0,savings:l.savings||0,stress:l.stress||0,credit:l.creditScore};
  const biz=l.jobStatus==='business'&&l.bizRange;
  const businessRange=biz?bizRevenueRange(l,s):null;
  const businessBase=biz?Math.round(econRand(businessRange[0],businessRange[1])/100)*100:0;
  const businessBonus=biz?Math.round(Number(l.businessBonus)||0):0;
  const businessCost=biz?Math.round(Number(l.businessCost)||0):0;
  const joblessBenefit=l.jobStatus==='unemployed'&&(l.benefitMonths||0)<6&&(l.lastWage||0)>0?Math.round(l.lastWage*.3/10)*10:0;
  const income=biz?businessBase+businessBonus:l.jobStatus==='employed'?(l.salary||6500):l.jobStatus==='contract'?(l.salary||4800):l.jobStatus==='student'?l.salary:joblessBenefit;
  if(biz){l.salary=income;l.lastBusinessBase=businessBase;l.lastBusinessBonus=businessBonus;l.lastBusinessCost=businessCost}
  const costs=modernFixedCosts(l,s);
  const partnerFinance=settlePartnerHousehold(s,l,costs);
  if(biz&&businessCost)costs.push(['사업 운영 투자',businessCost]);
  const rental=s.p.o==='bj'&&typeof payStage==='function'&&payStage(s)?round100(econRand(HUTONG_RENT[0],HUTONG_RENT[1])):0;
  if(l.insured&&(income>0||biz)){const due=insureDue(l,l.months,biz);if(due>0){costs.push(['社保',due]);l.insureThru=l.months+(INSURE[l.insureCycle]||INSURE.month)[0]-1}}
  l.loanNote=null;
  if(l.loan?.bal>0){const due=Math.min(l.loan.pay,l.loan.bal);costs.push(['대출 상환',due])}
  const mortgage=l.mortgage||0;
  const expense=costs.reduce((a,c)=>a+c[1],0);
  const before=Number(s.cash)||0;
  const cut=['employed','contract'].includes(l.jobStatus)&&['tech','finance'].includes(TRACK[l.storyJob])&&+((s.D.scenes[s.i]||{}).y||0)>=2022&&!biz; /* 2022년 이후 재직자 감봉: 실업급여에는 적용하지 않음 */
  const paid=cut?round100(income*.85):income;
  const draw=(before+paid+rental<expense&&(l.savings||0)>0)?Math.min(l.savings,expense-(before+paid+rental)):0;   // 모자라면 저축부터 헐어 쓴다
  const available=Math.max(0,before+paid+rental+draw);
  /* 실제 납부 우선순위: 주거비·공과금·식비·돌봄을 먼저 내고 선택적 지출은 뒤로 미룬다. */
  const priority={'월세':1,'월세 연체 상환':1.5,'주택대출':2,'주택대출 연체 상환':2.5,'점포 임대료':1.6,'사무실 임대료':1.6,'인건비':2.9,'외주 인건비':2.9,'재료비':3.5,'상품 사입비':3.5,'서버·장비비':3.6,'배송·포장비':3.6,'영업비':3.6,'공과금':3,'식비':4,'자녀 양육':5,'보육비':6,'社保':7,'교통':8,'대출 상환':8.5,'통신':9,'부모 생활비':10,'경조사·잡비':11,'유치원':3.2};
  let funds=available;
  const payments=costs.map(([name,amount])=>({name,amount,paid:0,unpaid:0}))
    .sort((a,b)=>(priority[a.name]||50)-(priority[b.name]||50))
    .map(item=>{const amountPaid=Math.min(funds,item.amount);funds-=amountPaid;return{...item,paid:amountPaid,unpaid:item.amount-amountPaid}});
  const unpaid=payments.reduce((sum,item)=>sum+item.unpaid,0);
  const rentUnpaid=payments.find(x=>x.name==='월세')?.unpaid||0;
  const mortgageUnpaid=payments.find(x=>x.name==='주택대출')?.unpaid||0;
  const rentArrearsPaid=payments.find(x=>x.name==='월세 연체 상환')?.paid||0;
  const mortgageArrearsPaid=payments.find(x=>x.name==='주택대출 연체 상환')?.paid||0;
  const net=paid+rental-expense;
  const after=before+net+draw;
  if(draw){l.savings-=draw}
  l.lastDraw=draw;
  l.debt=(l.debt||0)+Math.max(0,-after);
  if(unpaid>0){
    l.missedPaymentStreak=(l.missedPaymentStreak||0)+1;
    l.stress=Math.min(20,(l.stress||0)+1);
    l.creditScore=Math.max(0,(l.creditScore===undefined?100:l.creditScore)-5);
    l.lastLateFee=Math.max(10,Math.ceil(unpaid*.05));
    l.debt+=l.lastLateFee;
  }else{
    l.missedPaymentStreak=0;l.lastLateFee=0;
    l.creditScore=Math.min(100,(l.creditScore===undefined?100:l.creditScore)+1);
  }
  l.rentMissStreak=rentUnpaid>0?(l.rentMissStreak||0)+1:0;
  l.mortgageMissStreak=mortgageUnpaid>0?(l.mortgageMissStreak||0)+1:0;
  l.rentArrears=Math.max(0,(l.rentArrears||0)+rentUnpaid-rentArrearsPaid);
  l.mortgageArrears=Math.max(0,(l.mortgageArrears||0)+mortgageUnpaid-mortgageArrearsPaid);
  if(l.rentMissStreak>=2)l.housingRisk=true;
  if(l.mortgageMissStreak>=2)l.mortgageRisk=true;
  if(l.rentArrears===0){l.housingRisk=false;l.rentMissStreak=0}
  if(l.mortgageArrears===0){l.mortgageRisk=false;l.mortgageMissStreak=0}
  const debtPayment=paid+rental>0?Math.min(l.debt,Math.max(0,net),Math.max(0,after)):0;
  l.debt-=debtPayment;
  s.cash=Math.max(0,after-debtPayment);
  /* 대출 원금 상환 기간은 해당 월 주택대출을 전액 납부했을 때만 줄어든다. */
  if(l.homeOwned&&l.mortgageBalance>0&&mortgageUnpaid===0){const principal=Math.min(l.mortgageBalance,Math.max(0,l.mortgagePrincipalMonthly||Math.round(l.mortgageBalance/Math.max(1,l.mortgageMonths||240))));l.mortgageBalance=Math.max(0,l.mortgageBalance-principal)}
  if(l.mortgageMonths>0&&mortgage&&mortgageUnpaid===0){l.mortgageMonths=Math.max(0,l.mortgageMonths-1);if(l.mortgageMonths===0){l.mortgage=0;l.mortgageBalance=0}}
  /* 대출 잔액은 실제로 낸 만큼만 줄인다. */
  const loanPaid=payments.find(x=>x.name==='대출 상환')?.paid||0;
  if(loanPaid){l.loan.bal=Math.max(0,l.loan.bal-loanPaid);if(!l.loan.bal){l.loan.pay=0;l.familyLoan=0}}
  /* ── 매달 자동으로 움직이는 능력치 ── 기술·경험·저축·스트레스·신용 */
  {
    const notes=[],working=['employed','contract'].includes(l.jobStatus)||biz;
    if(working){l.workMonths=(l.workMonths||0)+1;l.idleMonths=0;l.benefitMonths=0;
      if(!biz&&(l.salary||0)>0)l.lastWage=l.salary;
      if(s.fired){s.fired.delete('BJ_ml_headhunt');s.fired.delete('BJ_ml_jobless_aid')}
      if(l.workMonths%6===0){l.experience=(l.experience||0)+1;notes.push('일하며 실무 경험 +1')}
      if(l.workMonths%12===0){l.skill=(l.skill||0)+1;notes.push('현장에서 배워 직무 능력 +1')}
    }else if(l.jobStatus==='unemployed'){
      l.idleMonths=(l.idleMonths||0)+1;
      /* 실업급여(失业金): 직전 월급의 30%를 최대 6개월 지급. 이번 달 소득으로 먼저 잡아 월세·생활비 납부에도 반영한다. */
      if(joblessBenefit>0){l.benefitMonths=(l.benefitMonths||0)+1;l.lastBenefit=joblessBenefit;notes.push('실업급여 +'+joblessBenefit.toLocaleString('ko-KR')+'위안 ('+l.benefitMonths+'/6개월)')}else l.lastBenefit=0;
      if(l.idleMonths%6===0&&(l.skill||0)>0){l.skill--;notes.push('일을 쉰 시간이 길어 직무 능력 −1')}
    }
    /* 자동 저축: 흑자인 달에 예산 화면에서 정한 비율(기본 10%)만큼 저축한다. 저축에는 연 2% 이자가 붙는다. */
    const rate=l.saveRate===undefined?.1:l.saveRate;
    l.lastSaved=0;l.lastInterest=0;
    if(net>0&&!unpaid&&!(l.debt>0)&&rate>0&&!draw){const put=Math.min(Math.round(net*rate/10)*10,Math.max(0,(Number(s.cash)||0)-500));if(put>0){s.cash-=put;l.savings=(l.savings||0)+put;l.lastSaved=put;notes.push('자동 저축 +'+put.toLocaleString('ko-KR')+'위안')}}
    if((l.savings||0)>0){const it=Math.round(l.savings*.02/12);if(it>0){l.savings+=it;l.lastInterest=it}}
    if(draw)notes.push('생활비가 모자라 저축 '+Math.round(draw).toLocaleString('ko-KR')+'위안을 헐어 썼다');
    /* 스트레스: 압박 요인이 있으면 쌓이고, 없으면 풀린다. 높으면 몸이 상한다. */
    const why=[];
    if(biz||['tech','finance'].includes(TRACK[l.storyJob]))why.push('업무 강도');
    if(net<0||unpaid>0||(l.debt||0)>0)why.push('돈 걱정');
    if(s.v&&'hp' in s.v&&s.v.hp<=3)why.push('낮은 체력');
    if(s.coldWar||(s.susT||0)>=6)why.push('연인과의 갈등');
    if(l.jobStatus==='unemployed')why.push('구직 불안');
    if(why.length){l.stress=Math.min(20,(l.stress||0)+Math.min(2,why.length));notes.push('스트레스 ▲ ('+why.join('·')+')')}
    else{l.stress=Math.max(0,(l.stress||0)-(s.v&&s.v.hp>=8?2:1))}
    /* 체력: 일 때문에 몸이 상할 때만 깎이고(구직·돈 걱정은 체력과 무관), 과로가 아니면 매달 조금씩 회복한다 */
    if(s.v&&'hp' in s.v){
      const over=why.includes('업무 강도');
      if(over&&(l.stress||0)>=8&&Math.random()<.3){s.v.hp=Math.max(1,(Number(s.v.hp)||0)-1);notes.push('과로로 체력 −1')}
      else if(!over&&(Number(s.v.hp)||0)<8&&Math.random()<.4){s.v.hp=Math.min(10,(Number(s.v.hp)||0)+1);notes.push('몸을 추스르며 체력 +1')}
    }
    /* 높은 꿈·연애 수치는 바쁜 일상에 조금씩 닳는다(8부터). 관심을 두는 선택으로 다시 올릴 수 있다 */
    if(s.v)for(const[k,ko]of[['dream','일상에 치여 꿈 −1'],['bond','바쁘게 지내느라 연애 −1']]){const v=Number(s.v[k])||0;if(v>=8&&Math.random()<(v>=9?.25:.12)){s.v[k]=v-1;notes.push(ko)}}
    if(biz){
      const e=bizEra(l,s);l.bizNote=e.note;
      if(net<0)l.bizLoss=(l.bizLoss||0)+1;else l.bizLoss=Math.max(0,(l.bizLoss||0)-1);
      l.bizTrend=(e.total>=1.08&&l.bizLoss===0)?'growth':(e.total<.85||l.bizLoss>=2)?'decline':'steady';
      if(l.bizTrend==='growth')notes.push('사업 성장세'+(e.note?' · '+e.note:''));
      else if(l.bizTrend==='decline')notes.push('사업 쇠퇴 조짐'+(e.note?' · '+e.note:''));
      const ability=(l.skill||0)+(l.experience||0);
      if(l.bizLoss>=5&&Math.random()<Math.max(.1,.55-ability*.04)){
        l.jobStatus='unemployed';l.salary=0;l.career='사업 실패 · 재기 준비';l.failedBiz=l.businessType||l.storyJob||'biz';l.businessType=null;l.bizRange=null;
        l.debt=(l.debt||0)+3000;l.stress=Math.min(20,(l.stress||0)+3);l.reemploy=true;l.applications=0;l.bizLoss=0;l.bizTrend=null;
        if(s.fired)s.fired.delete('BJ_ml_job_reoffer');s.f.add('biz_failed');notes.push('사업 실패: 가게·사무실을 정리하고 부채 3,000위안이 남았다');
      }
    }else l.bizTrend=null;
    if((l.debt||0)>0)l.creditScore=Math.max(0,l.creditScore-1);
    l.lastDelta={skill:(l.skill||0)-snap.skill,experience:(l.experience||0)-snap.experience,savings:Math.round((l.savings||0)-snap.savings),stress:(l.stress||0)-snap.stress,credit:l.creditScore-snap.credit};
    l.lastNotes=notes;
  }
  l.lastIncome=paid;l.lastRental=rental;l.lastExpense=expense;l.lastNet=net;l.lastUnpaid=unpaid;
  l.lastRentUnpaid=rentUnpaid;l.lastMortgageUnpaid=mortgageUnpaid;
  l.lastUnpaidItems=payments.filter(x=>x.unpaid>0).map(x=>({name:x.name,amount:x.unpaid}));
  const sign=net>=0?'+':'−';
  l.lastSummary=`${l.months}번째 정산 · ${biz?'매출':'월수입'} ${paid.toLocaleString('ko-KR')}위안${rental?` + 임대 수입 ${rental.toLocaleString('ko-KR')}위안`:''} / 지출 ${expense.toLocaleString('ko-KR')}위안 / 잔액 변화 ${sign}${Math.abs(net).toLocaleString('ko-KR')}위안${l.debt? ` · 누적 미납 ${l.debt.toLocaleString('ko-KR')}위안`:''}<br>고정 지출: ${costs.map(([n,v])=>`${n} ${v.toLocaleString('ko-KR')}`).join(' · ')}`;
  if(unpaid>0){
    const detail=(l.lastUnpaidItems||[]).map(x=>`${x.name} ${x.amount.toLocaleString('ko-KR')}위안`).join(' · ');
    l.lastSummary+=` · 미납 ${unpaid.toLocaleString('ko-KR')}위안 (${detail}) · 연체료 ${(l.lastLateFee||0).toLocaleString('ko-KR')}위안`;
  }
  if((l.rentArrears||0)>0)l.lastSummary+=`<br>월세 미납 누계 ${l.rentArrears.toLocaleString('ko-KR')}위안 · 연속 ${l.rentMissStreak||0}개월`;
  if((l.mortgageArrears||0)>0)l.lastSummary+=`<br>주택대출 미납 누계 ${l.mortgageArrears.toLocaleString('ko-KR')}위안 · 연속 ${l.mortgageMissStreak||0}개월`;
  if(l.housingRisk)l.lastSummary+='<br>⚠ 월세 연체가 누적되어 임대인과 퇴거 협의가 필요할 수 있습니다.';
  if(l.mortgageRisk)l.lastSummary+='<br>⚠ 주택대출 연체가 누적되어 금융기관의 상환 독촉·담보 조치 위험이 있습니다.';
  if(l.lastNotes&&l.lastNotes.length)l.lastSummary+='<br>'+l.lastNotes.join(' · ');
  if(partnerFinance)l.lastSummary+=`<br>연인 소득 ${(partnerFinance.lastIncome||0).toLocaleString('ko-KR')}위안 · 개인 소비 ${(partnerFinance.lastPersonalExpense||0).toLocaleString('ko-KR')}위안 · 공동생활비 분담 ${(partnerFinance.lastContribution||0).toLocaleString('ko-KR')}위안 · 연인 잔액 ${(partnerFinance.wallet||0).toLocaleString('ko-KR')}위안${partnerFinance.sharedArrears?` · 공동생활비 미납 ${partnerFinance.sharedArrears.toLocaleString('ko-KR')}위안`:''}`;
  if(fx&&net)fx.push(`<span class="${net>=0?'up':'down'}">月结算 ${sign}${Math.abs(net).toLocaleString('ko-KR')}元<span class="ko i">월 생활 정산 ${sign}${Math.abs(net).toLocaleString('ko-KR')}위안</span></span>`);
  if(biz){l.lastBusinessPlan=l.businessPlan||'conservative';l.businessBonus=0;l.businessCost=0;}
  if(typeof debtWatch==='function')debtWatch(s,l);
}

/* 현대극 경제·직업·가족 결과. 엔딩 화면과 '나의 인생 기록'이 같은 값을 쓴다. */
function modernLifeSummary(s){
  const l=s.modernLife||{};
  const money=n=>Math.max(0,Number(n)||0).toLocaleString('ko-KR')+'위안';
  const work=l.jobStatus==='employed'?'정규직 재직':l.jobStatus==='contract'?'계약직 재직':l.jobStatus==='unemployed'?'구직·실직 상태':l.jobStatus==='business'?'사업 운영':l.jobStatus==='student'?'대학원 재학':l.career||'진로 탐색';
  const home=l.homeOwned?'자가 마련':(typeof livesWithParents==='function'&&livesWithParents(s)?'부모님 집에서 거주':null)||({shared:'룸메이트와 공동 거주',solo:'직장 인근 독립',family:'가족과 거주',outer:'외곽 거주',dorm:'기숙사',couple:'연인과 공동 임대',couple_city:'연인과 도심 아파트',couple_premium:'연인과 고급 아파트',oldtown:'구도심 작은 방',studio:'일반 원룸',city_studio:'도심 오피스텔',suburb:'교외 아파트',premium_solo:'고급 풀옵션 임대'}[l.housing]||'주거 미정');
  const loan=Number(l.mortgageBalance||((Number(l.mortgage)||0)*(Number(l.mortgageMonths)||0)));
  const generalDebt=(Number(l.debt)||0)+(Number(l.loan?.bal)||0);
  const homeValue=l.homeOwned?Number(l.homeValue||l.homePurchasePrice)||0:0;
  const homeEquity=homeValue-(l.homeOwned?loan:0);
  const netWorth=(Number(s.cash)||0)+(Number(l.savings)||0)+homeEquity-generalDebt;
  const stability=generalDebt>=5000?'부채 부담이 큰 상태':generalDebt>0?'부채를 상환 중':loan>0?'주택대출을 상환 중':(s.cash||0)>=10000?'비상자금을 확보한 상태':'생활비를 관리하는 상태';
  const family=s.spouse?(l.marriageSeparated||s.marriageSeparated?'별거 중 · 법적 혼인 유지':'기혼'):s.fiance?(l.weddingDelayed?fianceTitle(s,s.fiance)+' · 결혼 연기':l.weddingBudgetResolved?'결혼 준비를 마친 사이':fianceTitle(s,s.fiance)):l.marriageEnded?'이혼 후 독립':curP(s)?'연애 중':'미혼';
  const notes=[];
  if(l.homeOwned)notes.push('주택 마련에 성공했지만 대출 상환을 감당해야 했던 시기가 있었다.');
  else if(l.homeDecision==='later')notes.push('무리한 주택 대출을 피하고 자금 여력을 우선했다.');
  if(l.promoted)notes.push('승진 또는 역할 조정을 통해 직장 내 책임과 보상을 바꾸었다.');
  if(l.jobChangeResolved&&String(l.career||'').includes('이직'))notes.push('새로운 직장에 도전하며 경력의 방향을 바꾸었다.');
  if(l.layoffResolved)notes.push('고용 불안을 겪었고, 재취업 또는 생활 재정비를 경험했다.');
  if((l.familySupport||0)>0)notes.push('가족에게 생활비를 보내거나 어려운 시기에 도움을 주었다.');
  if(l.weddingBudgetResolved)notes.push(l.weddingDelayed?'결혼 비용 문제를 두고 충분히 논의하기 위해 결혼을 미뤘다.':'가족과 상의해 결혼 비용과 예식 규모를 결정했다.');
  if(l.marriageRegistered&&!l.marriageSeparated)notes.push((l.marriageYear||'')+'년에 혼인 등록을 마치고 배우자와 공동의 생활을 시작했다.');
  if(l.marriageSeparated||s.marriageSeparated)notes.push('법적 혼인 관계는 유지한 채 별거하며 재산·주거·자녀 돌봄 문제를 정리하기로 했다.');
  if(l.marriageEnded)notes.push((l.divorceYear||'')+'년에 이혼 절차를 마치고 각자의 생활을 다시 꾸리기로 했다.');
  if(l.engagementEnded)notes.push((l.engagementEndYear||'')+'년에 약혼을 끝내고 결혼 준비를 중단했다.');
  if(l.midlifeMarriageChoice==='independent')notes.push('30대 중반 이후 결혼 여부와 관계없이 친구·취미·공동체를 중심으로 독립적인 삶을 꾸리기로 했다.');
  if(l.midlifeMarriageChoice==='career')notes.push('30대 중반 이후 경제적 안정과 개인의 목표를 우선하면서 결혼 여부는 열어 두기로 했다.');
  if(l.coupleBudgetResolved)notes.push(l.coupleFinance==='shared'?'배우자와 공동 가계를 운영하며 큰 지출과 저축 계획을 함께 결정했다.':l.coupleFinance==='separate'?'서로의 경제적 자율성을 존중하며 공동 지출을 분담했다.':'한 사람의 소득을 중심으로 생활하며 가계 부담을 조정했다.');
  if(l.childDecision==='yes')notes.push('자녀를 맞이해 보육시설, 조부모의 도움 또는 근무 조정 등 현실적인 돌봄 방식을 선택했다.');
  if(l.childDecision==='later')notes.push('출산을 서두르지 않고 주거와 경제 기반을 먼저 다지기로 했다.');
  if(l.childDecision==='no')notes.push('자녀 없이 두 사람의 삶에 집중하는 가족 형태를 선택했다.');
  if(l.parentCareResolved)notes.push(l.parentCarePlan==='benefits'?'부모님의 연금·의료 보장과 지역 복지 제도를 확인해 노후 부담을 나눴다.':l.parentCarePlan==='limited'?'부모님과 가능한 지원 범위를 솔직하게 논의했다.':'부모님의 노후 생활비를 살피고 감당할 수 있는 범위에서 지원했다.');
  if(l.retirementPlan)notes.push(l.retirementPlan==='steady'?'사회보험 납부 내역을 확인하고 장기 저축으로 노후를 준비했다.':l.retirementPlan==='family'?'가족과 노후 주거 및 돌봄 계획을 미리 논의했다.':'현재 형편을 고려해 노후 준비 계획을 점검했다.');
  if((l.stress||0)>=8)notes.push('일과 생활의 균형이 흔들려 휴식과 건강 관리가 중요한 과제로 남았다.');
  /* 여성 주인공 전용 생애 선택을 엔딩·인생 기록에 빠짐없이 반영한다. */
  const fp=s.p?.g==='f'?(s.femaleLife||{}):{};
  const chose=(...keys)=>keys.some(k=>(fp[k]||0)>0);
  if(chose('boundaries','network','assertive'))
    notes.push('직장 회식과 관계 형성 과정에서 자신의 경계를 지키고 동료와 연결되는 방식을 선택했다.');
  if(chose('credit','collaborate','document','contract_clarity','contract_search','contract_change','lead_negotiate','lead_trial','lead_specialist','reskill','bridge','recovery','career_focus','next_career'))
    notes.push('직장 계약과 성과 인정, 승진·재교육에서 자신의 기준을 세우며 경력의 방향을 직접 선택했다.');
  if(chose('independent','shared','planned','cohabit','separate_home','cohabit_later'))
    notes.push('독립 주거와 동거 여부를 생활비·안전·개인 공간까지 고려해 스스로 결정했다.');
  if(chose('own_timing','relationship','practical'))
    notes.push('결혼과 관계에 대한 주변의 기대를 살피면서도 자신의 속도와 현실적인 생활 조건을 기준으로 삼았다.');
  if(chose('shared_care','care_service','career_pause','family_rota','work_support','professional_care'))
    notes.push('가족 돌봄을 혼자 떠안지 않고 가족 구성원, 직장 제도 또는 전문 서비스와 나누는 방법을 찾았다.');
  if(chose('childfree'))
    notes.push('자녀 없이 살아가는 선택을 존중하며 두 사람의 관계와 생활을 꾸렸다.');
  if(chose('shared_parenthood'))
    notes.push('출산을 선택하며 돌봄과 경력 책임을 함께 나누는 계획을 세웠다.');
  if(chose('parenthood_later'))
    notes.push('가족 계획을 서두르지 않고 다시 논의할 시점을 함께 정했다.');
  if(chose('single_network','single_security','single_open'))
    notes.push('연애나 혼인 여부에 기대지 않고 우정·이웃·생활 안전망을 바탕으로 독립적인 삶을 설계했다.');
  if(chose('community','stability','next_balance','next_open'))
    notes.push('일과 관계, 건강과 공동체 사이에서 지속 가능한 생활의 균형을 스스로 조정했다.');
  if(!notes.length)notes.push('큰 전환보다 일상의 선택을 쌓으며 자신만의 생활 기반을 만들어 갔다.');
  const rows=[['현재 현금',money(s.cash)],['누적 저축',money(l.savings)],['일반 부채',money(generalDebt)],['총 순자산',Math.round(netWorth).toLocaleString('ko-KR')+'위안'],[l.jobStatus==='business'?'최근 사업 손익':'월급',l.jobStatus==='business'&&l.salary<0?'−'+money(-l.salary):money(l.salary)],
    ['직무 능력',String(l.skill||0)],['실무 경험',String(l.experience||0)],['가족 지원 누계',money(l.familySupport)],['생활 경과',(l.months||0)+'개월']];
  if(loan>0)rows.push(['주택대출 잔여',money(loan)]);
  if(l.childDecision)rows.push(['가족 계획',l.childDecision==='yes'?(l.childBorn?'자녀 '+(l.children||1)+'명'+(l.secondDecision==='yes'?' · 둘째 준비 중':''):'아이를 준비하는 중'):l.childDecision==='no'?'무자녀 선택':'출산 보류']);
  if(l.parentSupport)rows.push(['부모 노후 지원',money(l.parentSupport)]);
  return{tags:[work,home,family,stability],rows,notes};
}

/* 현대극 엔딩에 경제·직업·가족 선택의 누적 결과를 요약한다. */
function modernLifeEndingHTML(s){
  if(!s||s.g!=='modern')return '';
  const d=modernLifeSummary(s);
  return `<section class="hist" style="margin:16px 0;padding:14px;border-radius:12px">
    <b>成年生活 · 성인기 생활의 결과</b>
    <div style="display:flex;flex-wrap:wrap;gap:7px;margin:10px 0;font-size:13px">
      ${d.tags.map(t=>`<span class="tag">${t}</span>`).join('')}
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:8px;font-size:13px">
      ${d.rows.map(([k,v])=>`<div>${k} <b>${v}</b></div>`).join('')}
    </div>
    <ul style="margin:10px 0 0;padding-left:20px">${d.notes.map(n=>`<li style="margin:4px 0">${n}</li>`).join('')}</ul>
    ${econChoicesHTML(s)}
  </section>`;
}

/* 누가 아이를 가지는지: 'me' 주인공 / 'partner' 상대 / 'both' 그 밖 */
function whoExpects(s){const P=curP(s);if(!P)return s.p.g==='f'?'me':'both';const pf=isFem(s,P),mf=s.p.g==='f';return mf&&!pf?'me':!mf&&pf?'partner':'both'}
/* 임신 확인 시점을 연도와 달로 남긴다. 출산은 여덟 달이 지난 뒤에 온다 */
function markPregnancy(s){const l=s.modernLife||(s.modernLife={});l.pregnancyConfirmed=true;l.pregnancyYear=+((s.D.scenes[s.i]||{}).y||2024);l.pregnancyYm=s.cal?s.cal.y*12+s.cal.m:null}
/* 혼인신고를 미뤘거나 식만 올리기로 했는지. 결혼 비용을 미룬 weddingDelayed 와는 따로 기록한다 */
const lifeYm=s=>s.cal?s.cal.y*12+s.cal.m:+((s.D.scenes[s.i]||{}).y||0)*12;
const delayRegistration=s=>{const l=s.modernLife;l.regAskYm=lifeYm(s)+12;l.regDeclined=false;l.marriageDecision='delayed';s.fired.delete('BJ_marriage_registration');s.fired.delete('ml_marriage_registration')};
const declineRegistration=s=>{const l=s.modernLife;l.regDeclined=true;l.regAskYm=lifeYm(s)+12;l.marriageDecision='ceremony_only';s.fired.delete('ml_marriage_registration')};
const registrationOpen=s=>{const l=s.modernLife||{};return !l.regAskYm||lifeYm(s)>=l.regAskYm};
/* '나중에'를 고른 가족 계획은 2년 뒤 한 번만 다시 묻는다 */
const childReask=s=>{const l=s.modernLife||{};return l.childDecision==='later'&&!l.childReasked&&+((s.D.scenes[s.i]||{}).y||0)-(l.childDecisionYear||9999)>=2};
function birthDue(s){const l=s.modernLife||{};if(l.pregnancyYm&&s.cal)return s.cal.y*12+s.cal.m-l.pregnancyYm>=8;return +((s.D.scenes[s.i]||{}).y||2024)>(l.pregnancyYear||0)}

/* ───────── 가족 형성·중년기 생활 확장 ───────── */
(()=>{
    /* 혼인 등록을 마쳤거나, 약혼 상태라도 결혼식을 올린 뒤에만 부부로 본다 */
  const married=s=>!!(s.spouse&&!s.modernLife?.marriageSeparated||(s.fiance&&s.modernLife?.weddingHeld&&!s.modernLife?.weddingDelayed));
  const family=s=>s.modernLife||(s.modernLife={version:1,skill:0,experience:0,savings:0,stress:0,debt:0,months:0,applications:0,career:'미정'});
  const add=(id,y0,y1,cond,o)=>MODERN.daily.push(DE(id,y0,y1,s=>s.g==='modern'&&STAGE(s)==='ad'&&!!s.modernLife&&cond(s),o));

  add('ml_family_shared_budget',2015,2024,s=>married(s)&&s.modernLife.weddingBudgetResolved&&!s.modernLife.coupleBudgetResolved,{
    tz:['결혼 후 생활비와 저축 방식을 함께 정해야 한다','婚后需要一起商量生活开支和储蓄方式'],
    t:['부부의 공동 가계','夫妻共同财务'],
    h:['결혼한 뒤에는 주거비와 식비뿐 아니라 양가 부모님 지원, 개인 소비, 공동 저축의 기준도 함께 정해야 한다. 중국에서도 부부가 월급을 합쳐 관리하거나 각자 부담분을 정하는 등 방식은 가정마다 다르다.','婚后除了住房和餐饮开支，还要商量双方父母的支援、个人消费和共同储蓄。夫妻可能合并收入，也可能各自承担约定的部分，家庭做法并不相同。'],
    x:[['월급날 저녁, 배우자와 가계부를 펼쳤다. 서로 돈을 쓰는 방식이 조금 다르다는 사실을 새삼 알게 됐다.','发薪日晚上，你和伴侣摊开了家庭账本，也重新发现彼此的消费习惯并不完全相同。']],
    c:[
      {t:['월급 일부를 공동 계좌에 넣고 큰 지출을 함께 결정한다','各自拿出一部分收入存入共同账户，大额支出一起决定'],fx:{bond:2,cash:s=>modernPrice(s,-200,'services')},run:s=>{const l=family(s);l.coupleBudgetResolved=true;l.coupleFinance='shared';l.savings+=200},r:['공동 계좌에 생활비와 저축금을 모으기로 했다. 서로의 계획을 확인하는 일이 자연스러워졌다.','你们决定把生活费和储蓄存入共同账户，定期沟通计划也逐渐成了习惯。']},
      {t:['각자 수입을 관리하고 정해진 생활비만 분담한다','各自管理收入，只按约定分担家庭开支'],fx:{bond:1},run:s=>{const l=family(s);l.coupleBudgetResolved=true;l.coupleFinance='separate'},r:['각자의 경제적 자율성을 존중하되 공통 지출은 미리 정하기로 했다.','你们决定尊重彼此的经济自主，同时提前约定共同开支。']},
      {t:['당장은 한 사람의 수입으로 생활하고 다른 수입은 저축한다','暂时依靠一方收入生活，另一方收入用于储蓄'],fx:{cash:s=>modernPrice(s,-300,'services'),hp:-1},run:s=>{const l=family(s);l.coupleBudgetResolved=true;l.coupleFinance='one_income';l.savings+=300;l.stress+=1},r:['저축은 빨라질 수 있지만 한 사람에게 부담이 쏠리지 않도록 계속 점검하기로 했다.','这样或许能更快储蓄，但你们也约定持续检查，避免压力过度集中在一方身上。']}
    ]
  });

  add('ml_child_planning',2016,2024,s=>married(s)&&!!s.spouse&&((s.modernLife.weddingBudgetResolved&&!s.modernLife.childDecision&&!s.f.has('BJ_child_plan_seen'))||childReask(s)),{
    tz:['아이를 맞이할지, 두 사람의 생활을 더 이어갈지 이야기한다','你们开始讨论是否要孩子，还是继续享受两个人的生活'],
    t:['출산과 가족 계획','生育与家庭计划'],
    h:['출산과 양육은 개인과 부부의 선택이다. 중국에서는 주거 여건, 직장 복귀, 돌봄을 맡을 가족의 거리, 보육 비용 등을 함께 고려하는 가정이 많다. 아이를 갖지 않거나 결정을 미루는 선택도 존중받아야 한다.','生育和养育是个人与伴侣共同面对的选择。住房、工作安排、家人能否帮忙照护以及托育费用，都是需要考虑的现实因素。不生育或暂缓决定同样是可以尊重的选择。'],
    x:s=>[childReask(s)?['“그때 나중에 다시 이야기하자고 했잖아.” 저녁상을 치우다 말고 이야기가 이어졌다. 그사이 형편도 마음도 조금씩 달라졌다. 두 사람은 이번에는 답을 정해 보기로 했다.','“那时候不是说以后再谈吗？”收拾碗筷的时候，话题又被提了起来。这两年，条件和心境都有了些变化。你们决定这次好好给出一个答案。']:['친구들의 육아 이야기가 늘었다. 두 사람은 아이를 원하는지, 지금의 형편으로 돌볼 수 있을지 차분히 대화를 시작했다.','身边朋友越来越常谈起育儿。你们开始认真讨论是否想要孩子，以及目前是否有能力承担照护。']],
    c:[
      {t:['아이를 갖기로 하고 출산·양육 계획을 세운다','决定要孩子，开始规划生育与养育'],fx:{cash:s=>modernPrice(s,-500,'services'),bond:2},run:s=>{const l=family(s);l.childDecision='yes';l.childDecisionYear=+((s.D.scenes[s.i]||{}).y||2024);l.childcare='family';l.stress+=1},r:['두 사람은 가족의 도움과 직장 일정을 확인하며 준비를 시작했다. 기쁨과 걱정이 함께 찾아왔다.','你们开始确认家人能提供的帮助和工作安排。期待与担忧同时涌上心头。']},
      {t:['당장은 출산을 미루고 주거와 경제 기반을 다진다','暂缓生育，先稳定住房和经济基础'],fx:{dream:1},run:s=>{const l=family(s);if(l.childDecision==='later')l.childReasked=true;else s.fired.delete('ml_child_planning');l.childDecision='later';l.childDecisionYear=+((s.D.scenes[s.i]||{}).y||2024)},r:['지금은 서두르지 않기로 했다. 형편과 마음이 준비되면 다시 이야기하기로 했다.','你们决定不急于做出决定，等经济条件和心态更成熟时再讨论。']},
      {t:['아이 없이 두 사람의 삶과 관계에 집중한다','选择不生育，把精力放在两个人的生活与关系上'],fx:{bond:2,hp:1},run:s=>{const l=family(s);l.childDecision='no';l.children=0},r:['두 사람은 서로의 뜻을 확인했다. 가족의 형태는 남들과 같을 필요가 없었다.','你们确认了彼此的想法，也明白家庭不必只有一种形式。']}
    ]
  });

  add('BJ_pregnancy_confirmation',2016,2024,s=>married(s)&&!!s.spouse&&(s.modernLife.childDecision==='yes'&&!s.modernLife.childBorn)&&!s.modernLife.pregnancyConfirmed,{
    tz:['임신 준비를 시작한 뒤, 병원에서 확인을 받아 본다','开始备孕后，去医院确认身体状况'],
    t:['임신 확인과 초기 검진','确认怀孕与初期检查'],
    h:['임신을 준비하거나 임신 가능성을 확인할 때는 의료기관의 상담과 검진이 중요하다. 임신·출산 관련 의료 서비스와 비용, 직장 제도는 지역과 개인 상황에 따라 차이가 있다.','备孕或确认是否怀孕时，向医疗机构咨询并接受检查很重要。孕产医疗服务、费用和职场制度会因地区与个人情况而异。'],
    x:s=>{const P=curP(s),N=P?NM(s,P):['배우자','伴侣'],w=whoExpects(s);return[
      w==='me'?['생리가 늦어져 검사를 받았다. 결과를 기다리는 동안 두 사람은 기대와 걱정이 뒤섞인 마음으로 앞으로의 생활을 이야기한다.','月经推迟后，你去做了检查。等待结果时，你们带着期待与担忧，讨论着接下来的生活。']
      :w==='partner'?[`생리가 늦어졌다는 ${N[0]}의 말에 함께 병원에 가서 검사를 받았다. 결과를 기다리는 동안 두 사람은 기대와 걱정이 뒤섞인 마음으로 앞으로의 생활을 이야기한다.`,`${N[1]}说月经推迟了，你陪着去医院做了检查。等待结果时，你们带着期待与担忧，讨论着接下来的生活。`]
      :['병원에서 검사 결과를 기다린다. 두 사람은 기대와 걱정이 뒤섞인 마음으로 앞으로의 생활을 이야기한다.','你们在医院等待检查结果，带着期待与担忧，讨论着接下来的生活。']]},
    c:[
      {t:['검사 결과를 확인하고 산부인과에서 정기 진료를 시작한다','确认检查结果，并开始在妇产科定期产检'],fx:{cash:s=>modernPrice(s,-350,'health'),bond:2},run:s=>{const l=family(s);markPregnancy(s);l.pregnancyCare='regular'},r:['임신 사실을 확인한 뒤 필요한 검진 일정을 잡았다. 기쁜 마음과 함께 건강과 생활을 챙겨야 한다는 책임감도 생겼다.','确认怀孕后，你们安排了必要的检查。喜悦之外，也感到照顾健康与生活的责任。']},
      {t:['검진과 함께 직장 휴가·보험 적용 범위를 먼저 확인한다','检查身体的同时，先了解职场休假与保险保障'],fx:{cash:s=>modernPrice(s,-120,'services'),dream:1},run:s=>{const l=family(s);markPregnancy(s);l.pregnancyCare='work_plan';l.insuranceCheckedForBirth=true},r:['두 사람은 회사 인사팀과 보험 적용 범위를 확인했다. 제도를 미리 알아 두니 막연한 불안이 조금 줄었다.','你们向公司人事部门确认了休假和保险范围。提前了解制度后，心里的不安减轻了一些。']},
      {t:['양가 가족에게 알리고 산전 검진을 함께 준비한다','告诉双方家人，一起安排产前检查'],fx:{bond:2,cash:s=>modernPrice(s,-250,'services')},run:s=>{const l=family(s);markPregnancy(s);l.pregnancyCare='family_support'},r:['가족들은 각자 다른 방식으로 기뻐했다. 도움을 받되 부부의 결정과 생활 리듬도 존중해 달라고 부탁했다.','家人各自表达了喜悦。你们接受关心，也说明希望大家尊重夫妻自己的决定与生活节奏。']}
    ]
  });

  add('ml_childcare_monthly',2017,2024,s=>s.modernLife.childDecision==='yes'&&!!s.modernLife.childBorn&&(s.modernLife.children||0)>0,{
    tz:['이번 시기 아이 돌봄과 교육비를 어떻게 나눌까?','这段时间，如何分担孩子的照护和教育开支？'],
    t:['양육과 돌봄 분담','育儿与照护分工'],
    h:['영유아 돌봄은 보육시설, 조부모의 도움, 부모의 근무 조정 등 여러 방식으로 이뤄진다. 어느 한쪽에게 돌봄이 집중되면 경력과 건강에 부담이 될 수 있다. 비용은 게임용 단순화 수치다.','婴幼儿照护可以依靠托育机构、祖辈帮助或父母调整工作安排。如果照护长期集中在一方身上，也可能影响其职业发展和健康。费用为游戏简化数值。'],
    x:[['하루 일과표에 어린이집 등하원과 야근 일정이 겹친다. 양가 부모님도 매일 도와주기는 어렵다.','接送孩子的时间和加班安排撞在一起，双方父母也无法每天帮忙。']],
    c:[
      {t:['보육시설을 이용하고 비용을 공동 부담한다','使用托育机构，双方共同承担费用'],fx:{cash:s=>modernPrice(s,-450,'services'),hp:1},run:s=>{const l=family(s);l.childcare='daycare';l.childcareCost=(l.childcareCost||0)+450;l.stress=Math.max(0,l.stress-1)},r:['정해진 시간에 아이를 맡길 수 있어 일정이 안정됐다. 비용은 늘었지만 돌봄을 함께 책임질 수 있었다.','固定的托育时间让生活安排稳定下来。虽然支出增加，但照护责任得以共同承担。']},
      {t:['조부모와 상의해 도움을 받고 감사의 생활비를 드린다','和祖辈商量后接受帮助，并提供生活补贴'],fx:{cash:s=>modernPrice(s,-250,'services'),bond:2},run:s=>{const l=family(s);l.childcare='grandparents';l.familySupport=(l.familySupport||0)+250;l.stress=Math.max(0,l.stress-1)},r:['가족의 도움으로 급한 일정은 해결했지만, 부모님의 건강과 부담도 살피기로 했다.','家人的帮助解决了眼前的难题，你们也决定留意长辈的健康和负担。']},
      {t:['한 사람이 근무 시간을 줄여 직접 돌본다','由一方减少工作时间，亲自照顾孩子'],fx:{cash:s=>modernPrice(s,-150,'services'),dream:-1,hp:1},run:s=>{const l=family(s);l.childcare='parent';l.stress=Math.max(0,l.stress-1);l.career+=' · 돌봄 병행'},r:['함께하는 시간은 늘었지만 소득과 경력에 미치는 영향도 현실적으로 느끼게 됐다.','陪伴孩子的时间增加了，但收入和职业发展受到的影响也逐渐显现。']}
    ]
  });

  add('ml_parent_retirement',2018,2024,s=>(s.modernLife.familySupport||0)>=200&&!s.modernLife.parentCareResolved,{
    tz:['고향 부모님의 은퇴와 생활비 문제를 상의한다','和家乡父母商量退休后的生活费安排'],
    t:['부모님의 은퇴와 노후 준비','父母退休与养老安排'],
    h:['부모 세대가 은퇴하면 연금 수령 여부와 금액, 의료보험, 거주 지역에 따라 생활 여건이 달라진다. 자녀가 모든 비용을 책임지는 것이 아니라 부모의 연금과 가족의 형편을 함께 살펴 지원 범위를 정하는 것이 중요하다.','父母退休后的生活状况，会受到养老金、医疗保障和居住地影响。并非所有费用都应由子女承担，需要结合父母的收入和家庭能力商量支援范围。'],
    x:[['아버지가 직장에서 퇴직할 시기가 다가왔다. 부모님은 연금과 생활비를 계산해 보지만 의료비가 걱정된다고 하셨다.','父亲临近退休。父母算了算养老金和日常开支，却仍担心未来的医疗费用。']],
    c:[
      {t:['부모님의 연금과 지출을 함께 확인하고 매달 소액을 보탠다','一起核算父母的养老金和开支，每月适度补贴'],fx:{cash:s=>modernPrice(s,-300,'services'),bond:2},run:s=>{const l=family(s);l.parentCareResolved=true;l.parentSupport=(l.parentSupport||0)+300;l.familySupport=(l.familySupport||0)+300},r:['부모님의 실제 필요를 확인한 뒤 감당할 수 있는 범위에서 정기적으로 돕기로 했다.','确认父母的实际需要后，你们决定在能力范围内定期提供帮助。']},
      {t:['의료·연금 보장과 지역 복지 서비스를 먼저 알아본다','先了解医疗、养老金保障和当地福利服务'],fx:{cash:s=>modernPrice(s,-80,'health'),dream:1},run:s=>{const l=family(s);l.parentCareResolved=true;l.parentCarePlan='benefits'},r:['제도를 알아보니 활용할 수 있는 지원이 있었다. 가족의 부담을 줄일 방법을 찾았다.','了解相关制度后，你们发现有一些可利用的保障，找到了减轻家庭负担的方法。']},
      {t:['당장 큰 지원은 어렵다고 솔직히 말하고 함께 계획을 세운다','坦诚说明暂时无法提供大额支援，并一起制定计划'],fx:{bond:1},run:s=>{const l=family(s);l.parentCareResolved=true;l.parentCarePlan='limited'},r:['쉽지 않은 대화였지만, 무리한 약속 대신 현실적인 계획을 세웠다.','这场谈话并不容易，但你们选择制定现实计划，而不是做出无法兑现的承诺。']}
    ]
  });

  add('ml_retirement_planning',2020,2024,s=>['employed','contract'].includes(s.modernLife.jobStatus)&&!s.modernLife.retirementPlan,{
    tz:['앞으로의 노후와 사회보험 납부 계획을 점검한다','检查未来养老安排和社会保险缴纳计划'],
    t:['노후 준비와 연금','养老准备与养老金'],
    h:['중국의 기본 양로보험은 가입 유형과 납부 기간, 지역 정책에 따라 수급 조건과 금액이 달라진다. 직장 사회보험 납부 내역을 확인하고 개인 저축과 보완 계획을 세우되, 게임 속 수치는 실제 연금 계산이 아니다.','中国基本养老保险的领取条件和金额，会因参保类型、缴费年限和地方政策而异。应核对职工社保缴费记录，并结合个人储蓄规划；游戏数值并非真实养老金测算。'],
    x:[['예전보다 미래가 구체적으로 느껴진다. 급여명세서의 양로보험 납부 내역과 지금까지 모은 돈을 확인해 보기로 했다.','未来变得比从前更具体。你决定查看工资单上的养老保险缴费记录和目前的储蓄。']],
    c:[
      {t:['사회보험 납부 내역을 확인하고 장기 저축을 늘린다','核对社保缴费记录，增加长期储蓄'],fx:{cash:s=>modernPrice(s,-500,'services'),dream:1},run:s=>{const l=family(s);l.retirementPlan='steady';l.savings+=500},r:['납부 내역을 정리하고 무리하지 않는 선에서 장기 저축을 시작했다.','你整理了缴费记录，并在能力范围内开始长期储蓄。']},
      {t:['가족과 노후 주거·돌봄 계획을 먼저 논의한다','先和家人讨论养老住房与照护安排'],fx:{bond:2},run:s=>{const l=family(s);l.retirementPlan='family';l.retirementTalked=true},r:['누구에게 부담을 떠넘기지 않도록 가족의 생각과 가능한 지원을 미리 나눴다.','为了不把责任推给某一个人，你们提前讨论了各自的想法和能够提供的帮助。']},
      {t:['현재 지출이 빠듯해 기록만 정리하고 다음에 다시 검토한다','目前开支紧张，先整理记录，以后再重新评估'],fx:{hp:1},run:s=>{const l=family(s);l.retirementPlan='review';l.stress=Math.max(0,l.stress-1)},r:['아직 여유는 없지만, 상황을 파악한 것부터 준비의 시작이라고 생각했다.','虽然还没有余力，但你认为先了解现状也是准备的一部分。']}
    ]
  });
})();

/* 실직·퇴사 뒤 재취업: '첫 직장 제안'의 선택지를 그대로 쓰고 제목만 바꾼다. */
(()=>{
  const first=MODERN.daily.find(e=>e.id==='ml_job_offer'),title=['새 직장 제안','新的工作邀约'];
  MODERN.daily.push({...first,id:'BJ_ml_job_reoffer',y0:2014,y1:2024,tz:['면접 결과가 왔다, 새 직장을 받아들일까?','面试结果来了，要接受新工作吗？'],
    cond:s=>s.g==='modern'&&STAGE(s)==='ad'&&!!s.modernLife?.reemploy&&s.modernLife.jobStatus==='unemployed'&&s.modernLife.applications>=1,
    make:s=>({...first.make(s),id:'BJ_ml_job_reoffer',t:title,x:[['지원했던 회사에서 연락이 왔다. 제시한 조건을 보고 다시 일을 시작할지 정해야 한다.','投过简历的公司来消息了。看过条件后，你得决定是否重新开始工作。']]})});
})();

/* 행동력과 상관없이 한 번은 오는 제안(extra: 시기마다 따로 한 칸). 카드 내용과 선택지는 기존 일상 이벤트를 그대로 쓴다.
 * 재취업: 일을 쉰 지 6개월마다 / 내 집 마련: 계약금을 처음 모았을 때 */
(()=>{
  const day=id=>MODERN.daily.find(e=>e.id===id),since=l=>{const n=l.idleMonths||0;return n<(l.offerIdle||0)?n:n-(l.offerIdle||0)};
  MODERN.inter.push(
    {id:'BJ_ml_offer_auto',y0:2014,y1:2024,k:'event',extra:true,
      cond:s=>s.g==='modern'&&STAGE(s)==='ad'&&s.modernLife?.jobStatus==='unemployed'&&!s.fired.has('BJ_ml_job_reoffer')&&since(s.modernLife)>=6,
      make:s=>{const l=s.modernLife;l.offerIdle=l.idleMonths||0;l.reemploy=true;s.fired.delete('BJ_ml_offer_auto');return day('BJ_ml_job_reoffer').make(s)}},
    {id:'BJ_ml_home_auto',y0:2015,y1:2024,k:'event',extra:true,
      cond:s=>s.g==='modern'&&!s.fired.has('ml_home_purchase')&&day('ml_home_purchase').cond(s),
      make:s=>{s.fired.add('ml_home_purchase');return day('ml_home_purchase').make(s)}});
})();

/* 구직이 길어질 때의 구제: 헤드헌터 연락(4개월 뒤), 가족·친구의 손길(6개월 뒤 또는 부채 5,000위안 이상). 지원 횟수·연도 제한 없음 */
(()=>{
  const life=s=>s.modernLife;
  const un=s=>s.g==='modern'&&STAGE(s)==='ad'&&s.modernLife?.jobStatus==='unemployed';
  const wage=l=>Math.max(4500,Math.round((l.lastWage||6000)*.95/100)*100);
  const hire=(s,l,st,pay,career,exp)=>{l.jobStatus=st;l.salary=pay;l.career=career;l.reemploy=false;l.applications=0;l.started=true;l.experience=(l.experience||0)+exp;l.headhuntDone=true};
  MODERN.daily.push(DE('BJ_ml_headhunt',2011,2024,s=>un(s)&&(life(s).idleMonths||0)>=4&&!life(s).headhuntDone,{
    tz:['오래 쉬자 연락이 먼저 왔다','歇了一阵子，对方主动联系了你'],
    t:['지인의 소개와 헤드헌터의 연락','熟人介绍与猎头来电'],
    h:['중국에서는 구직 사이트 지원과 별개로 지인 추천(内推)과 헤드헌터를 통한 채용이 흔했다. 쉬는 동안에도 이력서와 인맥을 관리해 두면 먼저 연락이 오기도 한다.','在中国，除了在招聘网站投简历，熟人内推和猎头也是常见的入职途径。休息期间只要维护好简历和人脉，机会有时会主动找上门。'],
    x:s=>[['예전 동료가 메신저로 소식을 보냈다. 자기 회사에 자리가 났는데 내부 추천을 넣어 주겠다고 한다. 같은 날 헤드헌터에게서도 전화가 왔다.','以前的同事发来消息，说他们公司有个空缺，可以帮你内推。同一天，猎头也打来了电话。']],
    c:s=>{const l=life(s),w=wage(l);return[
      {t:['예전 동료의 내부 추천으로 정규직에 들어간다','通过老同事内推，入职正式岗位'],fx:{dream:1,bond:1},run:x=>hire(x,x.modernLife,'employed',w,'재취업 · 내부 추천',1),r:[`면접은 형식에 가까웠다. 월급 ${w.toLocaleString('ko-KR')}위안으로 다시 출근하게 됐다.`,`面试更像走个形式。你以${w.toLocaleString('ko-KR')}元的月薪重新开始上班。`]},
      {t:['헤드헌터가 소개한 계약직으로 일단 시작한다','先接猎头介绍的合同岗位'],fx:{cash:300},run:x=>hire(x,x.modernLife,'contract',Math.round(w*.8/100)*100,'재취업 · 계약직',0),r:['급여는 이전보다 낮지만 당장 수입이 생겼고, 정규직 전환 가능성도 열려 있다.','薪资比之前低，但马上有了收入，也有转正的可能。']},
      {t:['조건이 안 맞아 정중히 거절하고 더 쉬며 찾는다','条件不合适，婉拒并继续观望'],fx:{dream:1},run:x=>{x.modernLife.headhuntDone=true},r:['아쉽지만 서두르지 않기로 했다. 다만 통장 잔고는 계속 줄고 있다.','虽然可惜，你决定不急着入职。只是账户余额还在不断减少。']}]}
  }));
  MODERN.daily.push(DE('BJ_ml_jobless_aid',2011,2024,s=>un(s)&&((life(s).idleMonths||0)>=6||(life(s).debt||0)>=5000)&&!life(s).aidDone,{
    tz:['가족과 친구가 먼저 안부를 물어 왔다','家人和朋友主动问起了你的近况'],
    t:['쉬는 동안 받은 도움의 손길','失业期间伸来的援手'],
    h:['중국에서는 어려울 때 가족과 친구가 서로 돕는 것을 자연스럽게 여기지만, 받는 쪽은 체면(面子) 때문에 마음이 무거워지기도 한다.','在中国，困难时家人朋友互相帮衬被视为理所当然，但接受帮助的一方常因面子而心里发沉。'],
    x:s=>[['부모님이 전화로 "밥은 먹고 다니니?"라고 물으셨다. 얼마 뒤 친한 친구도 술 한잔하자며 연락했다. 힘든 티를 숨겼는데도 다들 눈치챈 모양이다.','爸妈打电话问"饭吃了没"。过了不久，好朋友也约你喝一杯。你明明藏着没说，他们还是察觉到了。']],
    c:s=>[
      {t:['부모님이 보내 주시는 생활비를 받는다','收下父母寄来的生活费'],fx:{cash:2000,dream:-1},rel:{family:1},run:x=>{const l=x.modernLife;l.aidDone=true;l.familyAid=(l.familyAid||0)+2000;l.stress=Math.max(0,(l.stress||0)-2)},r:['부모님 마음이 고마우면서도 미안했다. 한동안 숨통은 트였지만, 얼른 자리를 잡아야겠다고 다짐했다.','既感激又愧疚。生活暂时喘过气来，你下定决心要尽快站稳脚跟。']},
      {t:['친구가 소개한 단기 알바 자리를 같이 알아본다','和朋友一起找短期兼职'],fx:{cash:700,bond:1},run:x=>{const l=x.modernLife;l.aidDone=true;l.experience=(l.experience||0)+1;l.stress=Math.max(0,(l.stress||0)-1)},r:['친구 덕에 며칠 일하며 용돈 벌이를 했고, 사람 만나는 일이 마음을 가볍게 해 주었다.','靠朋友介绍做了几天零工，赚了点零花钱，和人见面也让心情轻松了些。']},
      {t:['괜찮다고 하고 도움은 사양한다','说自己没事，婉拒帮助'],fx:{dream:1},run:x=>{const l=x.modernLife;l.aidDone=true;l.stress=(l.stress||0)+1},r:['자존심은 지켰다. 하지만 혼자 버티는 시간이 길어질수록 마음이 점점 무거워진다.','面子是保住了，但一个人撑得越久，心里越沉。']}]
  }));
})();

/* 현금보다 비싼 생활 선택은 잠근다. 모두 살 수 없으면 가장 싼 선택은 열어 두어 진행이 막히지 않는다(부족분은 부채). */
MODERN.daily.filter(e=>/^(BJ_)?ml_/.test(e.id)).forEach(e=>{
  const make=e.make;
  e.make=s=>{
    const card=make(s),have=Math.max(0,Number(s.cash)||0);
    const cost=o=>Math.max(0,-(Number(val(o.fx?.cash,s))||0));
    const min=Math.min(...card.c.filter(o=>ok(o,s)).map(cost));
    return{...card,c:card.c.map(o=>{const n=cost(o);if(n<=have||(min>have&&n===min))return o;
      return{...o,cashLock:[`현금이 부족해요 (${n.toLocaleString('ko-KR')}위안 필요)`,`现金不足（需要${n.toLocaleString('ko-KR')}元）`]}})};
  };
});


/* ───────── 후반부 일·가족 생활 선택 확장 (2020~2024) ───────── */
(()=>{
  const adult=s=>s.g==='modern'&&STAGE(s)==='ad';
  const life=s=>s.modernLife||(s.modernLife={version:1,skill:0,experience:0,savings:0,stress:0,debt:0,months:0,applications:0,career:'미정'});
  MODERN.daily.push(
    DE('ml_remote_work_choice',2020,2024,s=>adult(s)&&s.modernLife&&['employed','contract'].includes(s.modernLife.jobStatus)&&!s.modernLife.remoteWorkResolved,{
      tz:['재택근무와 사무실 출근, 일하는 방식을 정해야 한다','需要决定采用远程办公还是到办公室上班'],
      t:['유연근무와 일상 회복','灵活办公与生活调整'],
      h:['화상회의와 온라인 협업 도구가 보편화되면서 일부 회사는 재택·하이브리드 근무를 도입했다. 통근 시간은 줄지만 업무와 휴식의 경계가 흐려질 수 있고, 직무에 따라 선택권도 다르다.','随着视频会议和线上协作工具普及，一些公司开始采用远程或混合办公。通勤时间减少了，但工作与休息的界限也可能变模糊，而且不同岗位的选择空间并不相同。'],
      x:[['팀에서 근무 방식을 다시 논의하기 시작했다. 출근을 계속할지, 재택근무를 신청할지, 주중 며칠만 사무실에 나올지 선택해야 한다.','团队开始重新讨论办公方式。你需要决定继续到办公室上班、申请远程办公，还是每周只去几天。']],
      c:[
        {t:['주 2~3일 재택근무를 신청한다','申请每周两到三天远程办公'],fx:{hp:1,dream:1},run:s=>{const l=life(s);l.remoteWorkResolved=true;l.workMode='hybrid';l.stress=Math.max(0,l.stress-1)},r:['통근 시간이 줄어들어 생활에 여유가 생겼다. 대신 업무 진행 상황을 더 꼼꼼히 공유하기로 했다.','通勤时间减少，生活宽裕了一些。作为交换，你们约定更及时地同步工作进度。']},
        {t:['사무실 출근을 유지하고 동료와 직접 협업한다','继续到办公室上班，保持面对面协作'],fx:{bond:1},run:s=>{const l=life(s);l.remoteWorkResolved=true;l.workMode='office';l.experience+=1},r:['동료와 바로 의견을 나누기 쉬워졌다. 다만 출퇴근 시간은 여전히 부담이었다.','与同事当面沟通更方便了，但通勤依旧占用了不少时间。']},
        {t:['업무 성과를 근거로 출퇴근 시간을 조정해 달라고 요청한다','以工作成果为依据，申请调整上下班时间'],fx:{dream:1},run:s=>{const l=life(s);l.remoteWorkResolved=true;l.workMode='flex';l.skill+=1},r:['출근 시간을 늦추는 대신 결과물과 진행 상황을 정기적으로 보고하기로 했다.','你争取到了弹性上班时间，同时承诺定期汇报成果和进度。']}
      ]
    }),
    DE('ml_parent_care_balance',2020,2024,s=>adult(s)&&s.modernLife&&(s.modernLife.parentSupport||s.modernLife.familySupport||0)>0&&!s.modernLife.careArrangementResolved,{
      tz:['부모님의 돌봄과 자신의 생활을 어떻게 나눌까?','如何平衡父母照护与自己的生活？'],
      t:['가족 돌봄과 생활의 균형','家庭照护与生活平衡'],
      h:['부모가 나이가 들면 병원 동행, 정기 연락, 생활 지원이 필요해질 수 있다. 외동 자녀는 그 책임을 혼자 지기 쉬워서, 지역의 돌봄 서비스도 함께 알아보는 편이 지속 가능하다.','父母年长后，可能需要陪诊、定期联系和生活协助。独生子女往往要独自扛起这份责任，同时了解当地照护服务，才能让安排更可持续。'],
      x:[['고향 부모님이 병원 검진을 앞두고 연락했다. 일도 바쁘고 베이징에서 오가는 데 시간과 비용이 든다. 가족과 돌봄 방식을 의논해야 한다.','老家的父母联系你，说要去医院检查。工作很忙，从北京往返也需要时间和费用。你需要和家人商量照护安排。']],
      c:[
        {t:['정기적으로 고향을 방문하고 일정을 미리 조정한다','定期回老家探望，提前协调工作日程'],fx:{cash:s=>modernPrice(s,-250,'services'),bond:2},run:s=>{const l=life(s);l.careArrangementResolved=true;l.parentCarePlan='visits';l.stress+=1},r:['방문 날짜를 달력에 먼저 적었다. 자주 찾아뵙는 일은 쉽지 않아도 약속을 지키기로 했다.','你先把探望日期写进日历。虽然常回家并不容易，但你决定尽量兑现承诺。']},
        {t:['병원 동행과 생활비를 혼자 감당한다','陪诊和生活费用都由自己承担'],fx:{cash:s=>modernPrice(s,-400,'health'),bond:2},run:s=>{const l=life(s);l.careArrangementResolved=true;l.parentCarePlan='self';l.familySupport=(l.familySupport||0)+400;l.stress=(l.stress||0)+2},r:['휴가를 내고 병원에 함께 다녀왔다. 비용도 일정도 온전히 당신 몫이었지만, 부모님의 얼굴이 한결 놓였다.','你请了假陪他们去医院。钱和时间都得自己扛，可爸妈的神情总算放松了。']},
        {t:['지역 돌봄 서비스와 의료 지원 제도를 알아본다','了解当地照护服务和医疗援助政策'],fx:{cash:s=>modernPrice(s,-60,'health'),dream:1},run:s=>{const l=life(s);l.careArrangementResolved=true;l.parentCarePlan='local_services';l.skill+=1},r:['이용할 수 있는 서비스와 신청 절차를 확인했다. 가족의 도움만으로 해결하지 않아도 된다는 사실을 알게 됐다.','你查清了可用服务和申请流程，也发现照护不必只依靠家人。']}
      ]
    })
  );
})();
 
/* 현금은 0 아래로 내려가지 않는다. 모자란 금액은 생활 부채로 넘긴다. */
function modernLifeCashFloor(s,fx){
  if(!s||s.g!=='modern'||!(s.cash<0))return;
  const short=-s.cash;
  const l=s.modernLife||(s.modernLife={version:1,skill:0,experience:0,savings:0,stress:0,debt:0,months:0,applications:0,career:'미정'});
  l.debt=(l.debt||0)+short;s.cash=0;
  if(fx)fx.push(`<span class="down">债务 +${short.toLocaleString('ko-KR')}元<span class="ko i">모자란 돈은 부채 +${short.toLocaleString('ko-KR')}위안</span></span>`);
}

/* ───── 부모님께 보내는 생활비: 벌이에 맞춰 금액을 고르고, 금액에 따라 부모님 호감이 달라진다 ───── */
(()=>{
  /* [월수입 대비 비율, 부모님 호감점, 벌이가 없을 때의 금액, 문구] */
  const TIERS=[
    [.05,3,100,['마음만 조금','略表心意'],['"고맙다. 너 쓸 것도 챙기고." 짧은 답이 왔다.','“收到了。你自己也要留着花。”回复很短。']],
    [.10,6,300,['형편에 맞게','量力而行'],['어머니가 반찬값에 보태겠다며 웃는 이모티콘을 보냈다.','妈妈说正好添点菜钱，发来一个笑脸。']],
    [.20,9,600,['넉넉하게','多寄一些'],['아버지가 친척들에게 자식 자랑을 했다고 어머니가 전했다.','妈妈说，爸爸在亲戚面前夸了你一通。']],
    [.30,12,1000,['크게 마음먹고','咬牙多给'],['전화기 너머가 한참 조용했다. "…밥은 제대로 먹고 다니는 거지?"','电话那头安静了很久：“……你自己有好好吃饭吧？”']]];
  const income=()=>(typeof isJobless==='function'&&isJobless(S))?0:(S.modernLife&&S.modernLife.salary>0?S.modernLife.salary:(S.pocket&&S.pocket.income)||0);
  const amounts=()=>{const inc=income();return TIERS.map(t=>inc>0?Math.max(100,Math.round(inc*t[0]/100)*100):t[2])};
  const won=n=>Number(n).toLocaleString('ko-KR');

  function ask(){
    const next=app.querySelector('#nx');if(!next)return;
    const A=amounts(),cash=Number(S.cash)||0,inc=income(),box=document.createElement('div');
    box.className='sendhome';
    const can=A.map(a=>a<=cash),none=!can.some(Boolean);
    box.innerHTML=`<div class="rc up"><div><b>寄多少？<span class="ko i">얼마를 보낼까?</span></b><div class="chg">${L(inc>0?[`이번 달 수입 ${won(inc)}위안`,`本月收入 ${won(inc)}元`]:['지금은 정해진 수입이 없다.','现在没有固定收入。'])}</div></div></div><div class="choices">${TIERS.map((t,i)=>`<button type="button" class="choice${can[i]?'':' locked'}" data-send="${i}"${can[i]?'':' disabled'}>${L([`${t[3][0]} · ${won(A[i])}위안`,`${t[3][1]} · ${won(A[i])}元`])}</button>`).join('')}${none?`<button type="button" class="choice" data-send="-1">${L(['이번 달은 보낼 돈이 없다','这个月实在寄不出'])}</button>`:''}</div>`;
    next.before(box);next.style.display='none';
    box.querySelectorAll('[data-send]').forEach(b=>b.onclick=()=>{
      const i=+b.dataset.send;
      if(i<0){box.innerHTML='';next.style.display='';return}
      const amt=A[i],t=TIERS[i],R=S.rel.family;
      S.cash=Math.max(0,(Number(S.cash)||0)-amt);syncMoney(S);
      if(S.modernLife)S.modernLife.familySupport=(S.modernLife.familySupport||0)+amt;
      let gain=0;
      if(R){const before=R.pt??R.v*10;delete S._chg;addRelPts(S,'family',t[1]);gain=(R.pt??R.v*10)-before}
      box.innerHTML=`<div class="rc up"><div><b>现金 −${won(amt)}元<span class="ko i">현금 ${won(S.cash)}위안 남음</span></b><div class="chg">${L(t[4])}</div><div class="chg">${L([gain?`부모님 호감 +${gain}점`:'부모님 호감은 이미 가장 높다.',gain?`父母好感 +${gain}`:'父母对你的好感已经到顶了。'])}</div></div></div>`;
      app.querySelectorAll('.cashbar b').forEach(e=>e.textContent=`${won(Math.floor(S.cash))} ${S.cashUnit||''}`);
      next.style.display='';saveGame();
    });
  }
  const baseChoose=choose;
  choose=(c,o)=>{baseChoose(c,o);if(o.sendHome&&!dead())ask()};
})();

/* ───── 거주증(居住证): 타지에서 6개월을 살면 첫 신청, 1년마다 만료 ─────
 * 첫 신청은 무료. 만료된 뒤 다시 살리려면 수수료를 낸다. 유예 기간(6개월)을 넘기면 처음부터. */
(()=>{
  const FEE=20,POST=18,ym=s=>s.cal?s.cal.y*12+s.cal.m:0;
  const city=s=>residentCity(s).id;
  /* 호적지에 사는 사람(베이징·상하이 토박이, 고향으로 돌아간 사람)은 대상이 아니다 */
  const permit=s=>{
    if(s.g!=='modern'||STAGE(s)!=='ad'||city(s)==='home'||(['bj','sh'].includes(s.p.o)&&city(s)===s.p.o))return null;
    if(!s.permit||s.permit.city!==city(s))s.permit={city:city(s),since:ym(s),issued:null,next:0};
    return s.permit;
  };
  const H=['거주증(居住证)은 호적지가 아닌 도시에 사는 사람이 받는 증명서다. 거주등록을 하고 6개월이 지나면 신청할 수 있고, 유효기간은 1년이라 해마다 갱신(签注)해야 한다.','居住证是在户籍地以外的城市生活的人领取的证件。办理居住登记满半年后可以申领，有效期一年，需要每年签注。'];
  const KL=['생활 행정','办事 · '];
  const card=(id,t,x,c)=>s=>{s.fired.delete(id);return{k:'event',kl:KL,t,h:H,x:[x],c}};
  const later=n=>s=>{s.permit.next=ym(s)+n;s.permit.late=1};
  /* 한 번 미룬 뒤 6개월 넘게 지났을 때만 효력이 완전히 끊긴다 */
  const lapsed=s=>!!s.permit.late&&ym(s)-s.permit.issued>=18;
  /* 첫 신청 / 미뤄 둔 신청 / 새 도시에서 신청 / 기한을 넘겨 다시 신청 */
  const applyKind=s=>s.permit&&s.permit.late?'later':!s.permitSeen?'first':s.permitSeen!==city(s)?'moved':'again';
  const APPLY={
    first:()=>[['거주증 첫 신청','首次申领居住证'],['거주등록을 한 지 반년이 지났다. 이제 거주증을 신청할 수 있다. 신분증과 임대차 계약서를 챙기면 된다.','办完居住登记已经半年了，可以申领居住证了。带上身份证和租房合同就行。']],
    later:()=>[['미뤄 둔 거주증 신청','拖了很久的居住证'],['서랍을 정리하다 작년에 넣어 둔 서류 봉투를 발견했다. 거주증은 아직도 신청하지 않은 채였다.','整理抽屉时，你翻出了去年塞进去的材料袋。居住证到现在还没去办。']],
    moved:C=>[['새 도시에서 거주증 신청','在新城市申领居住证'],[`${C[0]}에 거주등록을 한 지 반년이 지났다. 예전 도시의 거주증은 여기서 쓸 수 없어 새로 신청해야 한다.`,`在${C[1]}办完居住登记已经半年了。之前城市的居住证在这里不能用，得重新申领。`]],
    again:()=>[['거주증 다시 신청','重新申领居住证'],['거주등록부터 다시 한 지 반년이 지났다. 이번에는 기한을 넘기지 않겠다고 마음먹으며 서류를 챙긴다.','重新办理居住登记后，又过了半年。你一边收拾材料，一边告诉自己这次别再过期了。']]};
  const apply=EV('BJ_permit_apply',2011,2024,s=>{const p=permit(s);return !!p&&p.issued==null&&ym(s)-p.since>=6&&ym(s)>=p.next&&(s.permitAsk||0)<2},
    (s=>{s.permitAsk=(s.permitAsk||0)+1;const C=residentCity(s).n,W=APPLY[applyKind(s)](C);return card('BJ_permit_apply',W[0],W[1],
      [{t:['파출소에 가서 신청한다 (무료)','去派出所申领（免费）'],fx:{dream:1},run:s=>{s.permitSeen=city(s);s.permit.issued=ym(s);s.permit.late=0;s.f.add('permit')},r:['보름 뒤 새 거주증이 나왔다. 이 도시에 발을 붙였다는 실감이 났다.','半个月后，新的居住证办下来了。你第一次觉得自己在这座城市站住了脚。']},
       {t:['바쁘니 다음에 신청한다','太忙了，下次再办'],run:s=>{s.permitSeen=city(s);later(12)(s)},r:['서류 봉투를 서랍에 넣었다.','你把材料袋塞进了抽屉。']}])(s)}));
  const renew=EV('BJ_permit_renew',2011,2024,s=>{const p=permit(s);return !!p&&p.issued!=null&&ym(s)-p.issued>=((s.permitRenews||0)?30:12)&&ym(s)>=p.next&&(s.permitRenews||0)<2},
    s=>{s.fired.delete('BJ_permit_renew');s.permitRenews=(s.permitRenews||0)+1;const gone=lapsed(s);
      return{k:'event',kl:KL,t:s.permitRenews>1?['또 돌아온 거주증 갱신','居住证又到期了']:['만료된 거주증','过期的居住证'],h:H,
        x:[gone?['거주증 기한을 훌쩍 넘겼다. 창구 직원이 고개를 젓는다. "유예 기간이 지났어요. 거주등록부터 다시 하셔야 합니다."','居住证早就过了期限。窗口工作人员摇摇头：“宽限期已过，得从居住登记重新办起。”']:s.permitRenews>1?['달력에 적어 둔 날짜가 또 돌아왔다. 이제는 필요한 서류를 외우고, 창구가 한산한 시간도 안다. 이 도시에서 보낸 시간이 그만큼 쌓였다.','日历上记着的日子又到了。需要哪些材料你已经背得出来，也知道窗口什么时候人少。在这座城市的日子，就这样一点点攒了起来。']:['거주증이 만료되었다. 유예 기간 안에 보충 갱신을 해야 지금까지 쌓은 거주 연한이 이어진다.','居住证过期了。必须在宽限期内补办签注，之前累计的居住年限才能接上。']],
        c:gone?[{t:['거주등록부터 다시 한다','从居住登记重新办起'],fx:{hp:-1},run:s=>{s.permit={city:city(s),since:ym(s),issued:null,next:0};s.permitAsk=0;s.f.delete('permit')},r:['쌓아 둔 거주 연한이 처음으로 돌아갔다.','累计的居住年限归零了。']}]
        :[{t:[`창구에 가서 보충 갱신한다 (수수료 ${FEE}위안)`,`去窗口补办签注（工本费${FEE}元）`],fx:{cash:-FEE,hp:-1},run:s=>{s.permit.issued=ym(s);s.permit.late=0},r:['반나절을 줄 서서 새 도장을 받았다.','排了半天队，盖上了新的签注。']},
          {t:[`우편 수령으로 갱신한다 (수수료와 택배비 ${FEE+POST}위안)`,`办理邮寄签注（工本费加快递费${FEE+POST}元）`],fx:{cash:-(FEE+POST)},run:s=>{s.permit.issued=ym(s);s.permit.late=0},r:['며칠 뒤 택배로 새 거주증이 도착했다.','几天后，新的居住证快递到了。']},
          {t:['아직 급하지 않다며 미룬다','觉得不急，先拖着'],run:later(12),r:['만료 안내 문자를 읽고 그대로 닫았다.','你看了一眼到期提醒短信，关掉了。']}]}});
  MODERN.inter.unshift(apply,renew);
})();


/* 신용 회복: 낮은 신용점수는 주택담보대출 심사에도 불리하게 작용한다. */
(()=>{
  const ev=DE('ml_credit_repair',2011,2024,
    s=>s.g==='modern'&&STAGE(s)==='ad'&&s.modernLife&&(Number(s.modernLife.creditScore===undefined?100:s.modernLife.creditScore)<=40),
    {
      tz:['연체가 쌓였다. 신용을 어떻게 회복할까?','逾期记录增加了，该如何修复信用？'],
      t:['신용 관리와 채무 조정','信用管理与债务调整'],
      h:['납부 지연이 반복되면서 신용점수가 낮아졌다. 대출이나 주택 구입 심사에서 불리해질 수 있다. 당장의 현금 흐름을 지키면서 연체를 줄일 방법을 찾아야 한다.','连续逾期让信用评分下降，这可能影响贷款和购房审核。你需要在维持眼前现金流的同时，寻找减少逾期的方法。'],
      x:[['은행 알림과 납부 안내가 쌓였다. 지금 정리하지 않으면 다음에 대출이 필요할 때 더 큰 제약을 받을 수 있다.','银行提醒和缴款通知不断累积。如果现在不处理，将来需要贷款时可能会遇到更多限制。']],
      c:[
        {t:['현금 1,000위안으로 연체 채무를 먼저 갚는다','拿出1,000元现金，优先偿还逾期债务'],if:s=>(Number(s.cash)||0)>=1000,fx:{cash:s=>modernPrice(s,-1000,'services')},run:s=>{const l=s.modernLife;l.debt=Math.max(0,(l.debt||0)-1000);l.creditScore=Math.min(100,(l.creditScore||0)+10);l.stress=Math.max(0,(l.stress||0)-1)},r:['일부 채무를 갚고 상환 기록을 정리했다. 신용점수가 조금 회복됐다.','你偿还了部分债务并整理了还款记录，信用评分有所恢复。']},
        {t:['지출 계획을 다시 세우고 자동 납부를 설정한다','重新制定支出计划，并设置自动扣款'],if:s=>(Number(s.cash)||0)>=200,fx:{cash:s=>modernPrice(s,-200,'services')},run:s=>{const l=s.modernLife;l.creditScore=Math.min(100,(l.creditScore||0)+5);l.costPlans=l.costPlans||[];if(!l.costPlans.includes('phone_plan'))l.costPlans.push('phone_plan');l.stress=Math.max(0,(l.stress||0)-1)},r:['작은 비용을 들여 납부일을 정리하고 통신비도 낮췄다. 다음 달부터 연체를 막을 여지가 생겼다.','你花了一点费用整理还款日期，也降低了通信费。从下个月起，减少逾期的可能性提高了。']},
        {t:['당장은 추가 지출을 감당하기 어려워 상담을 미룬다','目前难以承担额外支出，暂缓处理'],run:s=>{s.modernLife.creditReviewDeferred=true},r:['문제를 알고 있지만 당장 손댈 여력이 없다. 다음 정산 때 다시 살펴보기로 했다.','你知道问题所在，但眼下没有余力处理，只能等下次结算时再考虑。']}
      ]
    });
  ev.repeat=true;
  MODERN.daily.push(ev);
})();

/* 연인·배우자와의 동거, 주택 매도 및 재매입 */
(()=>{
  const life=s=>s.modernLife||(s.modernLife={version:1,skill:0,experience:0,savings:0,stress:0,debt:0,months:0,applications:0,career:'미정'});
  const region=s=>({bj:1.55,sh:1.55,sz:1.45,gd:1.3,zj:1.15}[s.p.o]||1);
  const price=(s,base)=>Math.round(base*region(s)/10000)*10000;
  const buy=(s,base,type)=>{
    const l=life(s),value=price(s,base),down=Math.round(value*.2),loan=value-down,year=+((s.D.scenes[s.i]||{}).y||2018);
    s.cash=Math.max(0,(Number(s.cash)||0)-down);
    l.homeOwned=true;l.housing='owned';l.rent=0;l.homeType=type;l.homeValue=value;l.homePurchasePrice=value;
    l.homePurchaseYear=year;l.homeMarketYear=year;l.homeRegion=s.p.o;
    l.mortgageBalance=loan;l.mortgagePrincipalMonthly=Math.round(loan/240);
    l.mortgage=Math.round(loan*.006);l.mortgageMonths=240;l.homeSalePrompted=false;
    if(typeof syncMoney==='function')syncMoney(s);
  };
  /* 다른 파일(이벤트 선택지)에서 집 구매·증여를 반영할 수 있게 내보낸다 */
  window.mlHomePrice=price;
  window.mlBuyHome=buy;
  window.mlGiftHome=(s,base,type)=>{
    const l=life(s),value=price(s,base),year=+((s.D.scenes[s.i]||{}).y||2018);
    l.homeOwned=true;l.housing='owned';l.rent=0;l.rentDeposit=0;l.homeType=type;l.homeValue=value;l.homePurchasePrice=value;
    l.homePurchaseYear=year;l.homeMarketYear=year;l.homeRegion=s.p.o;
    l.mortgageBalance=0;l.mortgagePrincipalMonthly=0;l.mortgage=0;l.mortgageMonths=0;l.homeSalePrompted=false;
    if(typeof syncMoney==='function')syncMoney(s);
  };
  /* 바람이 이어지는 중이면 집을 보기 전에 '누구와 함께 살지'부터 고른다 */
  const affairNow=s=>s.g==='modern'&&!s.spouse&&s.cheat>0&&!!s.cheatWith&&!!curP(s)&&!!s.rel[s.cheatWith]&&!s.rel[s.cheatWith].gone;
  const cohabWho=DE('ml_couple_housing_who',2014,2024,
    s=>STAGE(s)==='ad'&&s.modernLife?.started&&affairNow(s)&&!s.modernLife.coupleHousingResolved&&!s.modernLife.cohabWhoDone,
    {
      tz:['두 사람 중 누구와 살림을 합칠지 정해야 한다','得决定和两个人中的谁住到一起'],
      t:['동거 · 누구와 함께 살까','同居 · 和谁一起住'],
      h:['중국에서는 연인이 함께 집을 구하면 보증금·월세와 임대 계약을 공동으로 부담하는 일이 많다. 계약서와 이웃, 공과금 고지서에 이름이 남기 때문에 비밀을 유지하기가 훨씬 어려워진다.','在中国，情侣合租或同居时，押金、房租和租赁合同往往要共同承担。合同、邻居和水电账单上都会留下名字，想继续瞒着就难多了。'],
      x:s=>{const P=NM(s,curP(s)),O=NM(s,s.cheatWith);return[[`${P[0]+josa(P[0],'는')} "이제 같이 살 집을 보자"고 한다. 그런데 ${O[0]}도 같은 말을 꺼냈다. 두 사람 모두와 이어 온 관계라, 이번에는 한쪽을 골라야 한다.`,`${P[1]}说“该一起找房子了”。可${O[1]}也说了同样的话。你同时维系着两段关系，这一次，必须选一个。`]]},
      c:s=>{const p=curP(s),o=s.cheatWith,P=NM(s,p),O=NM(s,o);return[
        {t:[`${P[0]+josa(P[0],'와')} 함께 살 집을 구하고, ${O[0]}와의 관계는 비밀로 이어 간다`,`和${P[1]}一起找房子，继续瞒着和${O[1]}的关系`],rel:{[p]:1,[o]:-1},fx:{hp:-1},run:x=>{x.modernLife.cohabWhoDone=true;susSync(x);x.susT=Math.min(10,(x.susT||0)+2)},r:[`계약서에는 ${P[0]}의 이름이 나란히 적혔다. 휴대폰은 이제 한 집 안에서 숨겨야 한다.`,`合同上并排写下了${P[1]}的名字。从今往后，你得在同一个屋檐下藏好手机。`]},
        {t:[`${O[0]+josa(O[0],'와')} 함께 살기로 하고, ${P[0]}와는 헤어진다`,`选择和${O[1]}同居，和${P[1]}分手`],rel:{[o]:2,[p]:-3},fx:{bond:-1},run:x=>{x.modernLife.cohabWhoDone=true;x.exKind='mine';dropAll(x);choosePartner(o)(x);x.f.add('cheater')},r:[`${P[0]}에게 모든 걸 말하고 짐을 쌌다. 오래 끌어 온 선택이었다. ${O[0]+josa(O[0],'와')} 새 집의 열쇠를 나눠 가졌다.`,`你把一切告诉${P[1]}，收拾了行李。这是拖了很久的选择。你和${O[1]}各拿了一把新家的钥匙。`]},
        {t:['둘 다 정리하고 당분간 혼자 산다','两边都了断，暂时一个人住'],rel:{[p]:-2,[o]:-2},fx:{hp:-1,dream:1},run:x=>{x.modernLife.cohabWhoDone=true;x.modernLife.coupleHousingResolved=true;x.exKind='mine';dropAll(x)},r:['두 사람 모두에게 따로 이야기했다. 한동안 연락이 끊겼고, 집은 혼자 쓰기로 했다.','你分别找两个人谈了。联系断了一阵，你决定先一个人住。']}]}});
  MODERN.daily.push(cohabWho);
  const cohabit=DE('ml_couple_housing',2014,2024,
    s=>s.g==='modern'&&STAGE(s)==='ad'&&s.modernLife?.started&&(!!curP(s)||!!s.spouse||!!s.fiance)&&!s.modernLife.coupleHousingResolved&&(!s.modernLife.partnerHomeResolved||s.modernLife.cohabitation==='together')&&(!affairNow(s)||!!s.modernLife.cohabWhoDone)&&!(s.ldr&&s.ldr===curP(s)),
    {
      tz:['연인과 함께 살 집을 알아보기 시작했다','开始寻找和伴侣一起居住的房子'],
      t:['동거 · 함께 살 집 정하기','同居 · 选择共同住所'],
      h:['관계가 깊어지면서 함께 지낼 공간을 고민하게 됐다. 집의 위치와 크기에 따라 보증금과 월세가 크게 달라진다. 아래 금액은 두 사람이 부담하는 월 주거비 중 플레이어 몫을 단순화한 게임 수치다.','随着关系加深，你们开始考虑共同生活的空间。房屋位置和面积会显著影响押金与房租。以下金额是游戏简化的玩家个人承担部分。'],
      x:[['퇴근 후 부동산 앱을 함께 살펴봤다. 작은 집에서 시작할지, 조금 더 넓고 교통이 편리한 곳을 고를지 의견을 나눴다.','下班后，你们一起浏览租房信息，讨论是从小房子开始，还是选择更宽敞、交通更方便的住所。']],
      c:[
        {t:['교외의 아담한 투룸에서 시작한다 · 월 2,800위안','从郊区舒适的两居室开始 · 月租2,800元'],if:s=>(Number(s.cash)||0)>=5600,run:s=>{const l=life(s);s.cash-=5600;l.housing='couple';l.rent=2800;l.rentDeposit=5600;l.coupleHousingStyle='compact';l.coupleHousingResolved=true;if(typeof syncMoney==='function')syncMoney(s)},r:['보증금과 첫 주거비를 마련해 함께 살 집을 구했다. 넓지는 않지만 둘만의 생활을 시작하기에 충분했다.','你们准备好押金和首期住房费用，租下了共同住所。虽然不算宽敞，但足以开始两个人的生活。']},
        {t:['교통이 편리한 도심 아파트를 구한다 · 월 4,500위안','租住交通便利的市区公寓 · 月租4,500元'],if:s=>(Number(s.cash)||0)>=9000,run:s=>{const l=life(s);s.cash-=9000;l.housing='couple_city';l.rent=4500;l.rentDeposit=9000;l.coupleHousingStyle='city';l.coupleHousingResolved=true;if(typeof syncMoney==='function')syncMoney(s)},r:['통근 시간이 줄고 생활 편의도 좋아졌다. 다만 매달 주거비를 우선적으로 마련해야 한다.','通勤时间缩短，生活也更便利。不过每个月都要优先准备住房开支。']},
        {t:['넓고 시설이 좋은 고급 아파트를 구한다 · 월 6,800위안','租住宽敞、配套完善的高档公寓 · 月租6,800元'],if:s=>(Number(s.cash)||0)>=13600,run:s=>{const l=life(s);s.cash-=13600;l.housing='couple_premium';l.rent=6800;l.rentDeposit=13600;l.coupleHousingStyle='premium';l.coupleHousingResolved=true;if(typeof syncMoney==='function')syncMoney(s)},r:['원하던 공간을 얻었지만 주거비 부담이 커졌다. 다른 소비와 저축 계획도 함께 조정해야 한다.','你们住进了理想的空间，但住房负担也变重了，需要同时调整其他消费和储蓄计划。']},
        {t:['아직은 각자 살며 공동생활을 더 논의한다','暂时各自居住，继续讨论共同生活'],if:s=>!(s.modernLife?.partnerHomeResolved&&s.modernLife?.cohabitation==='together'),run:s=>{life(s).coupleHousingResolved=true;life(s).coupleHousingStyle='separate'},r:['서두르지 않고 생활 방식과 비용 분담을 더 이야기하기로 했다.','你们决定不急于搬到一起，先进一步讨论生活方式和费用分担。']}
      ]
    });
  MODERN.daily.push(cohabit);
  const sale=DE('ml_home_sale',2015,2024,
    s=>s.g==='modern'&&STAGE(s)==='ad'&&s.modernLife?.homeOwned&&!s.modernLife.homeSalePrompted,
    {
      tz:['이사나 자금 계획 때문에 집을 팔지 고민하게 됐다','因搬家或资金安排，你开始考虑是否出售房产'],
      t:['부동산 거래 · 집을 팔까?','房产交易 · 出售房屋'],
      h:['부동산 가격은 지역 경기와 시장 상황에 따라 오르거나 내릴 수 있다. 매도할 때는 중개·세금 등 거래 비용과 남은 주택담보대출을 정산해야 한다. 아래 거래 수수료는 게임용 단순화 수치다.','房价会随地区经济和市场状况上涨或下跌。出售时需要结算中介、税费等交易成本以及剩余房贷。以下交易费用为游戏简化数值。'],
      x:[['현재 집의 시세를 확인했다. 계속 보유해 살 수도 있고, 대출을 정리한 뒤 다른 곳으로 옮길 수도 있다.','你查看了房屋当前估值。可以继续持有自住，也可以结清贷款后搬到别处。']],
      c:[
        {t:['현재 집에 계속 거주한다','继续住在现在的房子里'],run:s=>{s.modernLife.homeSalePrompted=true},r:['당분간 이 집에서 계속 살기로 했다. 시장 상황은 나중에 다시 살펴보기로 했다.','你决定暂时继续住在这里，以后再关注市场变化。']},
        {t:['현재 시세로 집을 매도하고 대출을 정산한다','按当前市价出售房屋并结清贷款'],run:s=>{const l=s.modernLife;const value=Number(l.homeValue||l.homePurchasePrice||360000);const loan=Number(l.mortgageBalance||((l.mortgageMonths||0)*1000));const net=Math.round(value*.97)-loan;if(net>=0)s.cash=(Number(s.cash)||0)+net;else l.debt=(l.debt||0)+Math.abs(net);l.lastHomeSale={value,loan,fee:Math.round(value*.03),proceeds:Math.max(0,net)};l.homeOwned=false;l.homeSaleCount=(l.homeSaleCount||0)+1;l.homeSalePrompted=true;l.housing='solo';l.rent=2200;l.mortgage=0;l.mortgageMonths=0;l.mortgageBalance=0;l.mortgagePrincipalMonthly=0;l.homeValue=0;l.homeType=null;if(typeof syncMoney==='function')syncMoney(s)},r:['매매 대금에서 거래 비용과 남은 대출을 정산했다. 남은 금액은 현금으로 확보했고, 이제 새로운 거주지를 찾아야 한다.','结算交易费用和剩余房贷后，剩余款项转为现金。现在你需要寻找新的住所。']},
        {t:['가격을 조금 낮춰 빠르게 매도한다','适当降价，尽快出售房屋'],run:s=>{const l=s.modernLife;const value=Number(l.homeValue||l.homePurchasePrice||360000);const salePrice=Math.round(value*.95);const loan=Number(l.mortgageBalance||((l.mortgageMonths||0)*1000));const fee=Math.round(salePrice*.02);const net=salePrice-fee-loan;if(net>=0)s.cash=(Number(s.cash)||0)+net;else l.debt=(l.debt||0)+Math.abs(net);l.lastHomeSale={value:salePrice,marketValue:value,loan,fee,proceeds:Math.max(0,net),discounted:true};l.homeOwned=false;l.homeSaleCount=(l.homeSaleCount||0)+1;l.homeSalePrompted=true;l.housing='solo';l.rent=2200;l.mortgage=0;l.mortgageMonths=0;l.mortgageBalance=0;l.mortgagePrincipalMonthly=0;l.homeValue=0;l.homeType=null;if(typeof syncMoney==='function')syncMoney(s)},r:['시세보다 낮은 가격으로 거래를 서둘렀다. 기다리는 시간은 줄었지만 손에 남는 금액도 적어졌다.','你以低于市场价的价格加快了交易。等待时间缩短了，但最终到手的钱也少了一些。']}
      ]
    });
  sale.repeat=true;
  MODERN.daily.push(sale);
  const rebuy=DE('ml_home_repurchase',2016,2024,
    s=>s.g==='modern'&&STAGE(s)==='ad'&&s.modernLife?.started&&!s.modernLife.homeOwned&&(s.modernLife.homeSaleCount||0)>0&&(Number(s.cash)||0)>=Math.round(360000*({bj:1.55,sh:1.55,sz:1.45,gd:1.3,zj:1.15}[s.p.o]||1)*.2)&&(Number(s.modernLife.creditScore===undefined?100:s.modernLife.creditScore)>=40),
    {
      tz:['다시 집을 마련할 기회가 생겼다','再次出现了购房机会'],
      t:['재구입 · 다시 내 집 마련','重新买房 · 再次购置住房'],
      h:['이전 주택을 매도한 뒤 자금과 신용 상태를 다시 점검했다. 이번에는 현재 시세와 매달 감당할 수 있는 대출금을 신중히 비교해야 한다.','出售之前的房产后，你重新检查了资金和信用状况。这次需要谨慎比较当前房价和每月能够承担的贷款。'],
      x:[['집을 다시 마련할 만큼 자금이 모였다. 이전보다 더 작은 집을 고를 수도 있고, 저축을 더 모을 수도 있다.','你已经积攒了足够的资金再次购房。可以选择比以前更小的房子，也可以继续储蓄。']],
      c:[
        {t:['외곽 기본형 주택을 다시 구입한다','再次购买郊区基础型住宅'],if:s=>(Number(s.cash)||0)>=price(s,360000)*.2,run:s=>buy(s,360000,'기본형'),r:['새로운 집을 마련했다. 이번에는 대출 부담을 감당할 수 있는지 매달 점검하기로 했다.','你购置了新房，并决定每个月检查自己是否能够承担贷款。']},
        {t:['도심 가족형 아파트를 구입한다','购买市区家庭型公寓'],if:s=>(Number(s.cash)||0)>=price(s,620000)*.2,run:s=>buy(s,620000,'가족형'),r:['도심 아파트를 다시 마련했다. 편리해진 생활만큼 대출 부담도 커졌다.','你再次购置了市区公寓。生活更便利了，贷款负担也随之增加。']},
        {t:['매수하지 않고 자금을 더 모은다','暂不购房，继续积累资金'],run:s=>{s.modernLife.homeDecision='later'},r:['이번에는 서두르지 않고 시장과 자금 상황을 더 지켜보기로 했다.','这次你决定不急于购房，继续观察市场和资金状况。']}
      ]
    });
  rebuy.repeat=true;
  MODERN.daily.push(rebuy);
})();

(()=>{
  const region=s=>({bj:1.55,sh:1.55,sz:1.45,gd:1.3,zj:1.15}[s.p.o]||1);
  const price=(s,base)=>Math.round(base*region(s)/10000)*10000;
  const ev=DE('ml_home_purchase_retry',2015,2024,
    s=>s.g==='modern'&&STAGE(s)==='ad'&&s.modernLife?.started&&!s.modernLife.homeOwned&&(s.modernLife.homeSaleCount||0)===0&&s.modernLife.homeDecision==='later'&&(Number(s.cash)||0)>=Math.round(360000*({bj:1.55,sh:1.55,sz:1.45,gd:1.3,zj:1.15}[s.p.o]||1)*.2)&&(Number(s.modernLife.creditScore===undefined?100:s.modernLife.creditScore)>=40),
    {
      tz:['내 집 마련을 다시 검토해 본다','再次考虑购置自己的住房'],
      t:['구입 계획 · 주택 구입 재검토','买房计划 · 重新考虑购房'],
      h:['지난번에는 매수를 미뤘지만, 저축과 소득이 달라졌다. 집값과 대출 상환액을 다시 비교해 볼 수 있다.','上次你推迟了购房，但储蓄和收入已经发生变化。现在可以重新比较房价和贷款金额。'],
      x:[['현재 자금으로 선택할 수 있는 주택을 살펴봤다. 무리하지 않는 범위에서 다시 결정할 수 있다.','你查看了目前资金能够选择的住房，可以在不勉强自己的范围内重新决定。']],
      c:[
        {t:['외곽 기본형 주택을 구입한다','购买郊区基础型住宅'],if:s=>(Number(s.cash)||0)>=price(s,360000)*.2,run:s=>{window.mlBuyHome(s,360000,'기본형');s.modernLife.homeDecision='bought'},r:['이번에는 감당할 수 있는 가격대의 집을 선택했다.','这次你选择了自己能够承担的房子。']},
        {t:['도심 가족형 아파트를 구입한다','购买市区家庭型公寓'],if:s=>(Number(s.cash)||0)>=price(s,620000)*.2,run:s=>{window.mlBuyHome(s,620000,'가족형');s.modernLife.homeDecision='bought'},r:['도심의 넓은 집을 마련했다. 매달 대출 상환을 꾸준히 관리해야 한다.','你买下了市区的宽敞住宅，需要持续管理每月的房贷。']},
        {t:['조금 더 저축하고 다음에 결정한다','继续储蓄，以后再决定'],run:s=>{s.modernLife.homeDecision='later'},r:['조급하게 결정하지 않고 자금을 더 모으기로 했다.','你决定不急于做决定，继续积累资金。']}
      ]
    });
  ev.repeat=true;
  MODERN.daily.push(ev);
})();


/* 현대극 사업 업종별 운영과 1인 주거 선택 */
(()=>{
  const life=s=>s.modernLife||(s.modernLife={version:1,skill:0,experience:0,savings:0,stress:0,debt:0,months:0,applications:0,career:'미정'});
  const business=s=>s.g==='modern'&&STAGE(s)==='ad'&&s.modernLife?.started&&s.modernLife.jobStatus==='business';
  const profile=DE('ml_business_profile',2011,2024,s=>business(s)&&!s.modernLife.businessType,{
    tz:['어떤 사업을 중심으로 운영할까?','你打算经营哪一类生意？'],
    t:['사업 분야 선택','选择经营领域'],
    h:['사업은 업종에 따라 초기 투자와 매달 돈을 버는 방식이 다르다. 요식업은 입지·재료·회전율, IT는 개발·유지보수 계약, 유통은 재고와 판매 속도, 전문 서비스는 고객과 프로젝트 확보가 중요하다. 아래 초기 투자금은 게임용 단순화 수치다.','不同行业的初始投入和盈利方式各不相同。餐饮看重地段、食材和翻台率；IT依靠开发与维护合同；零售依靠库存周转；专业服务则依靠客户和项目。以下初始投入为游戏简化数值。'],
    x:[['이제 사업의 방향을 정해야 한다. 가진 자금과 경험을 고려해 한 분야에 집중하는 편이 좋겠다.','现在需要确定经营方向。最好结合资金和经验，专注于一个领域。']],
    c:[
      {t:['요식업 · 작은 식당이나 카페를 연다 (초기 3,000위안)','餐饮 · 开一家小餐馆或咖啡店（初始投入3,000元）'],if:s=>(Number(s.cash)||0)>=3000,run:s=>{const l=life(s);s.cash-=3000;l.businessType='food';l.businessCapital=3000;l.career='창업 · 요식업';l.businessSkill=l.businessSkill||0},r:['메뉴와 재료 공급처를 정했다. 손님이 꾸준히 오면 매출이 늘지만 재료비와 임대료도 부담이다.','你确定了菜单和食材供应商。客流稳定时营业额会增加，但食材和租金也是负担。']},
      {t:['IT · 소프트웨어·앱 개발 사업을 시작한다 (초기 5,000위안)','IT · 开始软件或应用开发业务（初始投入5,000元）'],if:s=>(Number(s.cash)||0)>=5000,run:s=>{const l=life(s);s.cash-=5000;l.businessType='it';l.businessCapital=5000;l.career='창업 · IT 개발';l.businessSkill=l.businessSkill||0},r:['작은 개발팀 또는 1인 개발로 출발했다. 초기에는 개발비가 들지만 제품과 유지보수 계약이 쌓이면 반복 수입을 기대할 수 있다.','你以小型开发团队或独立开发者的形式起步。前期需要投入开发成本，但产品和维护合同积累后，可以获得持续收入。']},
      {t:['유통·온라인 판매 · 상품을 사입해 판매한다 (초기 2,500위안)','零售与网店 · 进货后销售（初始投入2,500元）'],if:s=>(Number(s.cash)||0)>=2500,run:s=>{const l=life(s);s.cash-=2500;l.businessType='retail';l.businessCapital=2500;l.career='창업 · 유통·온라인 판매';l.businessSkill=l.businessSkill||0},r:['상품을 소량 사입해 온라인과 오프라인으로 판매하기 시작했다. 재고가 팔리지 않으면 자금이 묶인다.','你开始少量进货，通过线上和线下渠道销售。商品滞销时，资金就会被库存占用。']},
      {t:['전문 서비스 · 디자인·컨설팅·대행업을 시작한다 (초기 1,500위안)','专业服务 · 开展设计、咨询或代理业务（初始投入1,500元）'],if:s=>(Number(s.cash)||0)>=1500,run:s=>{const l=life(s);s.cash-=1500;l.businessType='service';l.businessCapital=1500;l.career='창업 · 전문 서비스';l.businessSkill=l.businessSkill||0},r:['큰 설비 없이 전문성과 인맥으로 시작했다. 고객을 확보하면 이익률은 높지만 계약이 끊기면 수입도 줄어든다.','你凭借专业能力和人脉起步，不需要大量设备。获得客户后利润率较高，但合同中断时收入也会减少。']}
    ]
  });
  /* 자금이 모자라면 미룰 수 있어야 화면이 막히지 않는다. 다음에 다시 뜬다. */
  const make=profile.make;profile.make=s=>{const card=make(s);return{...card,c:[...card.c,{t:['자금을 더 모은 뒤에 업종을 정한다','先攒够资金再决定经营领域'],if:s=>(Number(s.cash)||0)<1500,run:()=>{},r:['지금 가진 돈으로는 시작하기 어렵다. 자금을 마련한 뒤 다시 정하기로 했다.','现在的资金还不够开业。你决定筹到钱以后再定。']}]}};
  profile.side=true;profile.repeat=true;
  MODERN.daily.push(profile);
  const manage=DE('ml_business_management',2011,2024,s=>business(s)&&!!s.modernLife.businessType&&s.modernLife.businessPlanAnc!==s.anc,{
    force:s=>business(s)&&!!s.modernLife.businessType&&s.modernLife.businessPlanAnc!==s.anc,
    tz:['이번 달 사업 운영에서 무엇에 집중할까?','这个月经营上要把重点放在哪里？'],
    t:['월간 사업 운영 결정','每月经营决策'],
    h:['매달 한 가지 운영 전략을 선택한다. 비용을 더 써서 성장과 매출을 노릴 수도 있고, 지출을 줄여 손실 위험을 낮출 수도 있다. 업종에 따라 효과가 다르다.','每个月选择一项经营策略。可以增加投入争取增长和营业额，也可以削减开支降低亏损风险。不同领域的策略效果各异。'],
    x:[['이번 달 운영 계획을 세워야 한다. 어떤 선택을 하느냐에 따라 매출과 비용, 다음 달의 사업 기반이 달라질 수 있다.','你需要制定本月经营计划。不同选择会影响营业额、成本和下个月的经营基础。']],
    c:[
      {t:['요식업: 신메뉴·재료 품질에 투자한다','餐饮：投资新菜品与食材品质'],if:s=>s.modernLife.businessType==='food',run:s=>{const l=life(s);l.businessPlan='food_quality';l.businessPlanAnc=s.anc;l.businessCost=1800;l.businessBonus=3200;l.businessSkill=(l.businessSkill||0)+1},r:['재료와 메뉴를 개선했다. 비용은 늘었지만 입소문과 재방문을 기대할 수 있다.','你改进了食材和菜单。成本增加了，但有望带来口碑和回头客。']},
      {t:['요식업: 배달 플랫폼과 판촉을 강화한다','餐饮：加强外卖平台与促销'],if:s=>s.modernLife.businessType==='food',run:s=>{const l=life(s);l.businessPlan='food_delivery';l.businessPlanAnc=s.anc;l.businessCost=1000;l.businessBonus=2300;l.businessSkill=(l.businessSkill||0)+1},r:['배달 주문과 신규 고객을 늘리는 데 집중했다. 주문은 늘 수 있지만 플랫폼 수수료도 발생한다.','你把重点放在外卖订单和新客上。订单可能增加，但平台也会收取佣金。']},
      {t:['IT: 제품 개발과 서버 안정성에 투자한다','IT：投资产品开发与服务器稳定性'],if:s=>s.modernLife.businessType==='it',run:s=>{const l=life(s);l.businessPlan='it_product';l.businessPlanAnc=s.anc;l.businessCost=2600;l.businessBonus=4800;l.businessSkill=(l.businessSkill||0)+2},r:['개발 시간을 확보하고 서비스를 개선했다. 당장 비용은 들지만 장기 계약과 유료 이용자를 기대한다.','你投入时间改进产品和服务。虽然短期成本增加，但有望获得长期合同和付费用户。']},
      {t:['IT: 유지보수·기업 계약 고객을 확보한다','IT：争取维护业务与企业合同客户'],if:s=>s.modernLife.businessType==='it',run:s=>{const l=life(s);l.businessPlan='it_contract';l.businessPlanAnc=s.anc;l.businessCost=700;l.businessBonus=2600;l.businessSkill=(l.businessSkill||0)+1},r:['기업 고객과 유지보수 계약을 논의했다. 대박은 어렵지만 반복 수입을 확보할 가능성이 생겼다.','你与企业客户洽谈了维护合同。虽然难以一夜暴富，但有机会获得稳定的重复收入。']},
      {t:['유통: 잘 팔리는 상품을 추가 사입한다','零售：补充采购畅销商品'],if:s=>s.modernLife.businessType==='retail',run:s=>{const l=life(s);l.businessPlan='retail_stock';l.businessPlanAnc=s.anc;l.businessCost=2200;l.businessBonus=3900;l.businessSkill=(l.businessSkill||0)+1},r:['인기 상품의 재고를 늘렸다. 잘 팔리면 이익이 커지지만 재고 부담도 함께 커진다.','你增加了畅销商品的库存。卖得好时利润会提高，但库存压力也会增加。']},
      {t:['유통: 광고보다 재고 회전과 비용 절감에 집중한다','零售：重视库存周转与成本控制，而非广告'],if:s=>s.modernLife.businessType==='retail',run:s=>{const l=life(s);l.businessPlan='retail_lean';l.businessPlanAnc=s.anc;l.businessCost=300;l.businessBonus=1200;l.businessSkill=(l.businessSkill||0)+1},r:['재고를 무리하게 늘리지 않고 잘 팔리는 상품 위주로 운영했다.','你没有盲目增加库存，而是集中经营畅销商品。']},
      {t:['전문 서비스: 자격·기술 교육과 포트폴리오에 투자한다','专业服务：投资技能培训与作品集'],if:s=>s.modernLife.businessType==='service',run:s=>{const l=life(s);l.businessPlan='service_skill';l.businessPlanAnc=s.anc;l.businessCost=900;l.businessBonus=2500;l.businessSkill=(l.businessSkill||0)+2},r:['전문성을 높이는 데 투자했다. 다음 프로젝트의 단가를 높일 기반을 만들었다.','你投资提升专业能力，为提高下一个项目的报价打下基础。']},
      {t:['전문 서비스: 신규 고객 영업과 소개 네트워크를 넓힌다','专业服务：拓展新客户与转介绍网络'],if:s=>s.modernLife.businessType==='service',run:s=>{const l=life(s);l.businessPlan='service_sales';l.businessPlanAnc=s.anc;l.businessCost=500;l.businessBonus=1800;l.businessSkill=(l.businessSkill||0)+1},r:['소개와 영업에 시간을 썼다. 계약을 따내면 수입이 늘지만 성사되지 않을 수도 있다.','你花时间拓展人脉和客户。若签下合同，收入会增加，但也可能没有成果。']},
      {t:['이번 달은 신규 투자 없이 현금과 비용을 관리한다','本月不追加投资，优先管理现金与成本'],run:s=>{const l=life(s);l.businessPlan='conservative';l.businessPlanAnc=s.anc;l.businessCost=0;l.businessBonus=0},r:['무리한 확장 대신 현금 흐름을 지키기로 했다.','你决定不冒险扩张，而是优先维持现金流。']}
    ]
  });
  manage.repeat=true;manage.side=true;MODERN.daily.push(manage);
  const home=DE('ml_solo_housing',2011,2024,s=>s.g==='modern'&&STAGE(s)==='ad'&&s.modernLife?.started&&!s.modernLife.homeOwned&&!String(s.modernLife.housing||'').startsWith('couple')&&!s.modernLife.housingChoiceResolved,{
    force:s=>s.g==='modern'&&STAGE(s)==='ad'&&s.modernLife?.started&&!s.modernLife.homeOwned&&!String(s.modernLife.housing||'').startsWith('couple')&&!s.modernLife.housingChoiceResolved,
    tz:['혼자 살 집을 알아본다','开始寻找一个人住的房子'],
    t:['독립 주거 선택','选择独立居所'],
    h:['혼자 살더라도 주거 형태는 다양하다. 기숙사형 원룸, 오래된 동네의 작은 방, 일반 원룸, 도심 오피스텔, 교외 아파트 등은 월세와 통근 시간, 생활 편의가 다르다. 금액은 게임용 기본 월세이며 2016년 이후 물가가 반영된다.','即使独居，住房选择也很多。宿舍式单间、老城区小房间、普通单间、市中心公寓和郊区住宅，在租金、通勤时间和生活便利性上各有不同。金额为游戏基础月租，2016年后会随物价调整。'],
    x:[['출퇴근 거리와 월세를 비교하며 방을 살펴봤다. 조금 더 아끼려면 낡거나 먼 곳을 선택해야 하고, 편리한 곳은 비용이 더 든다.','你比较了通勤距离和租金。想省钱就得选择较旧或较远的房子，方便的地段则更贵。']],
    c:[
      {t:['저렴한 공동 주거·룸메이트와 방을 나눠 쓴다 · 월 600위안','低价合租 · 与室友分摊房间 · 月租600元'],run:s=>{const l=life(s);l.housing='shared';l.housingFixedRent=600;l.rent=600;l.housingChoiceResolved=true;l.housingStyle='합숙·룸메이트'},r:['월세를 줄이는 대신 사생활과 생활 습관을 맞춰야 한다.','租金降低了，但需要适应室友的生活习惯并牺牲部分隐私。']},
      {t:['오래된 주택가의 작은 방 · 월 1,000위안','老城区的小房间 · 月租1,000元'],run:s=>{const l=life(s);l.housing='oldtown';l.housingFixedRent=1000;l.rent=1000;l.housingChoiceResolved=true;l.housingStyle='구도심 작은 방'},r:['건물은 낡았지만 주변 시장과 대중교통을 이용하기 편하다.','房屋虽然老旧，但附近市场和公共交通都很方便。']},
      {t:['일반 원룸에서 독립 생활 · 월 1,800위안','租住普通单间，独立生活 · 月租1,800元'],if:s=>(Number(s.cash)||0)>=3600,run:s=>{const l=life(s);s.cash-=3600;l.housing='studio';l.housingFixedRent=1800;l.rent=1800;l.rentDeposit=3600;l.housingChoiceResolved=true;l.housingStyle='일반 원룸'},r:['작지만 온전히 혼자 쓸 수 있는 공간이 생겼다.','你有了一个虽小但完全属于自己的空间。']},
      {t:['도심 오피스텔·역세권 주거 · 월 2,800위안','市中心服务式公寓·地铁附近 · 月租2,800元'],if:s=>(Number(s.cash)||0)>=5600,run:s=>{const l=life(s);s.cash-=5600;l.housing='city_studio';l.housingFixedRent=2800;l.rent=2800;l.rentDeposit=5600;l.housingChoiceResolved=true;l.housingStyle='도심 역세권 오피스텔'},r:['통근과 생활 편의는 좋아졌지만 매달 주거비가 부담스럽다.','通勤和生活便利了，但每月住房支出也更高。']},
      {t:['교외의 넓은 아파트 · 월 1,500위안','郊区宽敞公寓 · 月租1,500元'],if:s=>(Number(s.cash)||0)>=3000,run:s=>{const l=life(s);s.cash-=3000;l.housing='suburb';l.housingFixedRent=1500;l.rent=1500;l.rentDeposit=3000;l.housingChoiceResolved=true;l.housingStyle='교외 아파트'},r:['집은 넓고 월세는 낮지만 출퇴근 시간이 길어졌다.','房子更宽敞、租金更低，但通勤时间变长了。']},
      {t:['가구와 시설이 갖춰진 고급 임대 주택 · 월 4,200위안','家具齐全的高档租赁住宅 · 月租4,200元'],if:s=>(Number(s.cash)||0)>=8400,run:s=>{const l=life(s);s.cash-=8400;l.housing='premium_solo';l.housingFixedRent=4200;l.rent=4200;l.rentDeposit=8400;l.housingChoiceResolved=true;l.housingStyle='고급 풀옵션 임대'},r:['가구와 시설은 편리하지만 저축할 여유가 줄어들 수 있다.','家具和配套设施齐全，但可能压缩储蓄空间。']}
    ]
  });
  home.side=true;MODERN.daily.push(home);
})();

/* ───────── 2005년 고교생 세대: 결혼 시기·지역 차이·비혼 선택 ───────── */
(()=>{
 const life=s=>s.modernLife||(s.modernLife={version:1,skill:0,experience:0,savings:0,stress:0,debt:0,months:0,applications:0,career:'미정'});
 const year=s=>+((s.D.scenes[s.i]||{}).y||2024);
 const age=s=>typeof ageOf==='function'?ageOf(year(s)):year(s)-1988;
 const offset=s=>({bj:1,sh:1,gd:.5,ne:1.5,zj:.5,sc:-.5,west:-.5,sd:0}[s.p?.o]||0);
 const marriageAge=s=>age(s)-offset(s)-(s.p?.g==='m'?0.5:0);
 const region=s=>{const o=s.p?.o;
  if(o==='bj')return['베이징 출신 설정에서는 주거비·직업 안정·호구(户口) 문제를 함께 고려하는 분위기다.','北京背景下，住房成本、职业稳定和户口问题都会影响婚姻安排。'];
  if(o==='sh')return['상하이 출신 설정에서는 높은 주거비와 교육·직업 경력 때문에 결혼 시기를 신중히 정하는 분위기다.','上海背景下，住房成本以及教育和职业规划，会让人更谨慎地安排婚期。'];
  if(o==='gd')return['광둥성 출신 설정에서는 주강삼각주의 취업·이주와 정착 과정이 결혼 계획에 영향을 줄 수 있다. 성 단위 설정만으로 광저우와 선전을 동일시하지 않는다.','广东背景下，珠三角就业、迁移和定居过程可能影响婚姻计划；省级设定不将广州和深圳视为完全相同。'];
  if(o==='ne')return['동북 지역 출신 설정에서는 지역 경제와 일자리 이동, 가족과 가까이 살 수 있는지가 영향을 준다.','东北背景下，地区经济、就业流动以及能否住得离家人近一些，都会影响婚姻计划。'];
  if(o==='zj')return['저장성 출신 설정에서는 항저우 등 도시의 IT·민간 기업 경력과 주거 마련을 함께 고민한다.','浙江背景下，会考虑杭州等城市的IT和民营企业职业发展，以及住房安排。'];
  if(o==='sc')return['쓰촨성 출신 설정에서는 청두 등 도시의 생활 기반과 가족·친구 관계가 결혼 결정에 함께 작용한다.','四川背景下，成都等城市的生活基础以及家庭、朋友关系，都会影响婚姻决定。'];
  if(o==='west')return['고향과 대도시 사이의 이동, 직장과 가족을 오가는 생활이 결혼 시기를 바꿀 수 있다.','在家乡与大城市之间迁移、兼顾工作和家庭的生活，可能改变结婚时间。'];
  return['지역과 가정마다 결혼에 대한 기대는 다르다. 주변의 기준보다 자신이 감당할 수 있는 생활을 먼저 생각해야 한다.','不同地区和家庭对婚姻的期待各不相同。比起周围人的标准，更应先考虑自己能否承担共同生活。'];
 };
 const add=e=>MODERN.daily.push(e);

 const friends=DE('ml_friend_wedding',2012,2024,
  s=>s.g==='modern'&&STAGE(s)==='ad'&&s.modernLife?.started&&marriageAge(s)>=23&&marriageAge(s)<=35&&(!s.modernLife.lastFriendWeddingYear||year(s)-s.modernLife.lastFriendWeddingYear>=2),{
  tz:['친구의 결혼식 초대장이 도착했다','收到了朋友的婚礼请柬'],t:['친구의 결혼식과 훙바오(红包)','朋友的婚礼与红包'],
  h:['중국 결혼식에서는 친척과 친구가 훙바오(红包, 축의금)를 전달하고 연회에서 오랜만에 친지와 동창을 만난다. 액수와 예절은 지역·관계·가정 형편에 따라 다르므로 무리할 필요는 없다.','中国婚礼上，亲友常会送红包，并在婚宴上与久未见面的亲友和同学相聚。金额和礼数因地区、关系与家庭情况而异，不必勉强攀比。'],
  x:s=>[['동창 단체 대화방에 결혼식 사진이 올라왔다. '+region(s)[0]+' 이번에는 어떻게 축하할지 생각하게 된다.','同学群里传来了婚礼照片。'+region(s)[1]+' 你开始考虑这次该如何表达祝福。']],
  c:[
   {t:['직접 참석해 축하하고 형편에 맞는 훙바오(红包)를 건넨다','亲自到场祝贺，按自己的能力送红包'],fx:{cash:s=>modernPrice(s,-300,'services'),bond:1},run:s=>{const l=life(s);l.lastFriendWeddingYear=year(s);l.friendWeddingCount=(l.friendWeddingCount||0)+1;s.fired.delete('ml_friend_wedding')},r:['오랜 친구들과 다시 만났다. 축의금보다 함께 축하하는 마음이 중요하다고 느꼈다.','你再次见到了老朋友。比起红包金额，一起分享喜悦更重要。']},
   {t:['고향까지 내려가 가족과 함께 참석한다','回老家，和家人一起参加婚礼'],fx:{cash:s=>modernPrice(s,-650,'services'),bond:2},run:s=>{const l=life(s);l.lastFriendWeddingYear=year(s);l.friendWeddingCount=(l.friendWeddingCount||0)+1},r:['오랜만에 고향 사람들을 만났다. 결혼식은 친구뿐 아니라 가족과의 관계도 이어 주었다.','你久违地见到了家乡的人。婚礼不仅连接着朋友，也维系着家人之间的关系。']},
   {t:['일정이 맞지 않아 축하 메시지와 훙바오(红包)를 보낸다','时间不合适，发送祝福和红包'],fx:{cash:s=>modernPrice(s,-180,'services'),bond:1},run:s=>{life(s).lastFriendWeddingYear=year(s);s.fired.delete('ml_friend_wedding')},r:['직접 가지는 못했지만 축하 인사를 전했다.','虽然没能亲自到场，你还是送上了祝福。']},
   {t:['이번에는 참석하지 않고 생활비와 저축을 우선한다','这次不参加，优先安排生活费和储蓄'],run:s=>{life(s).lastFriendWeddingYear=year(s)},r:['축하하는 마음은 전했지만, 자신의 생활 기반을 지키는 것도 중요했다.','你表达了祝福，也明白守住自己的生活基础同样重要。']}
  ]});
 add(friends);

 const pressure=DE('ml_marriage_pressure',2012,2024,
  s=>s.g==='modern'&&STAGE(s)==='ad'&&s.modernLife?.started&&!s.spouse&&!s.fiance&&marriageAge(s)>=24&&marriageAge(s)<=35&&(!s.modernLife.lastMarriagePressureYear||year(s)-s.modernLife.lastMarriagePressureYear>=3),{
  tz:['명절에 친척들이 결혼 계획을 묻는다','节日期间，亲戚们开始询问你的婚姻计划'],t:['결혼 독촉 · 결혼에 대한 가족의 기대','催婚 · 家庭对婚姻的期待'],
  h:['중국에서는 춘절 등 가족이 모이는 시기에 결혼과 소개팅(相亲)에 관한 질문을 받기도 한다. 세대·지역·가정마다 분위기는 다르며, 결혼하지 않는 선택도 존중받아야 한다.','在中国，春节等家庭团聚时，年轻人有时会被问到婚姻和相亲。不同世代、地区和家庭的氛围并不相同，不结婚也应被视为个人生活选择。'],
  x:s=>[['식사 도중 친척이 “언제 좋은 소식 들려줄 거니?”라고 묻는다. '+region(s)[0],'吃饭时，亲戚问：“什么时候才能听到你的好消息？”'+region(s)[1]]],
  c:[
   {t:['현재 연인과의 계획과 현실적인 시기를 차분히 설명한다','平静说明自己与现任伴侣的计划和现实时间表'],if:s=>!!curP(s),fx:{bond:1},run:s=>{life(s).lastMarriagePressureYear=year(s);life(s).stress=Math.max(0,life(s).stress-1);s.fired.delete('ml_marriage_pressure')},r:['모든 친척이 이해한 것은 아니지만, 자신의 생각을 솔직하게 전했다.','并不是所有亲戚都理解，但你坦诚表达了自己的想法。']},
   {t:['지인의 소개를 받아 보되, 만남을 결혼으로 서두르지 않는다','愿意接受熟人介绍，但不急于把见面变成婚姻'],fx:{dream:1},run:s=>{const l=life(s);l.lastMarriagePressureYear=year(s);l.matchmakingOpen=true;s.fired.delete('ml_marriage_pressure')},r:['소개를 받는 것과 결혼을 결정하는 것은 별개라고 생각했다.','你认为接受介绍和决定结婚是两回事。']},
   {t:['아직 결혼 계획이 없다고 정중하게 선을 긋는다','礼貌说明自己暂时没有结婚计划'],fx:{bond:-1},run:s=>{const l=life(s);l.lastMarriagePressureYear=year(s);l.stress=Math.max(0,l.stress-1)},r:['대화가 잠시 어색해졌지만, 자신의 삶을 대신 결정하게 둘 수는 없었다.','谈话一度有些尴尬，但你不能让别人替自己决定人生。']},
   {t:['경제적 독립과 직업 안정을 먼저 이루겠다고 설명한다','说明自己想先实现经济独立并稳定职业'],fx:{dream:1},run:s=>{const l=life(s);l.lastMarriagePressureYear=year(s);l.stress=Math.max(0,l.stress-1)},r:['결혼을 미루는 현실적인 이유를 설명하자 부모님도 고민을 듣기 시작했다.','你说明了推迟婚姻的现实原因，父母也开始认真听取你的顾虑。']}
  ]});
 add(pressure);

 /* 催婚에서 '소개를 받아 본다'를 고르면, 이성인 고향 친구가 소개 상대로 나온다.
    전연인이면 서먹한 재회, 바람·배신이 얽힌 전연인이면 냉담한 재회(다시 사귀는 선택지 없음) */
 const HOME_FRIENDS=['guyan','rival','zhou'];
 const mmAffair=(s,id)=>(s.betrayLog||[]).some(b=>b.id===id)||(s.ex&&s.ex[id]==='theirs')||(!!s.f.has('cheater')&&s.ex&&s.ex[id]==='mine')||s.cheatWith===id||(s.affSet||[]).includes(id)||s.viaAffair===id;
 const mmCands=s=>HOME_FRIENDS.filter(id=>{const p=s.D.people.find(x=>x.id===id);return !!p&&isM(s,id)&&sexOf(p)[0]!==s.p.g&&id!==curP(s)&&!(s.cheat>0&&s.cheatWith===id)});
 const mmPick=s=>{const c=mmCands(s);if(!c.length)return null;if(s.mmIntro&&c.includes(s.mmIntro))return s.mmIntro;return s.mmIntro=c[Math.floor(Math.random()*c.length)]};
 const mmTone=(s,id)=>s.ex&&s.ex[id]?(mmAffair(s,id)?'cold':'ex'):'new';
 const mmDone=s=>{life(s).matchmakingOpen=false;life(s).lastIntroYear=year(s);s.mmIntro=null;s.fired.delete('ml_hometown_intro')};
 const mmSus=id=>s=>curP(s)&&curP(s)!==id?2:0;
 const introEvt=DE('ml_hometown_intro',2012,2024,
  s=>s.g==='modern'&&STAGE(s)==='ad'&&s.modernLife?.started&&!!s.modernLife.matchmakingOpen&&!s.spouse&&!s.fiance&&mmCands(s).length>0,{
  pool:4,
  tz:['소개받기로 한 고향 친구를 만난다','去见答应被介绍的老家朋友'],t:['소개받은 고향 친구','被介绍的老家朋友'],
  h:['중국에서는 가족과 친척이 \'소개(介绍)\'로 사람을 이어 주는 일이 흔하다. 같은 고향 출신이면 부모 세대가 서로를 알고 있어 소개가 더 자연스럽게 오가기도 한다.','在中国，亲戚朋友“介绍对象”十分常见。若是同乡，两家父母往往彼此认识，介绍起来也就更自然。'],
  x:s=>{const id=mmPick(s),N=NM(s,id),tone=mmTone(s,id);
   if(tone==='cold')return[[`소개 자리에 나온 고향 친구는 ${N[0]}. 바람 문제로 끝이 좋지 않았던 사이였다. 소개해 준 어른은 아무것도 모른다. ${N[0]+josa(N[0],'은')} 인사도 받는 둥 마는 둥, 메뉴판에서 눈을 떼지 않는다.`,`介绍的饭局上来的老家朋友，是${N[1]}。你们曾因感情里的背叛不欢而散，介绍人对此一无所知。${N[1]}连招呼都只是敷衍，目光一直落在菜单上。`]];
   if(tone==='ex')return[[`소개 자리에 나온 고향 친구는 ${N[0]}, 한때 사귀었던 사이였다. 어머니는 두 사람의 일을 모르는 눈치다. 헤어진 뒤 처음 마주 앉은 식당, 인사가 몇 번 오가고 나서 침묵이 길어진다.`,`介绍的饭局上来的老家朋友，是${N[1]}——你们曾经交往过。妈妈似乎并不知情。分手后第一次面对面坐在餐馆里，寒暄几句之后，沉默越拖越长。`]];
   return[[`춘절 때 부탁해 둔 소개가 들어왔다. 어머니가 전화로 말한다. "네 고향 친구 ${N[0]} 기억나지? 요즘 베이징에서 일한다더라. 소개받는 셈 치고 밥 한 끼만 해 봐." 약속 장소는 회사 근처 훠궈집이다.`,`春节时拜托的介绍有了回音。妈妈在电话里说：“你老家的朋友${N[1]}还记得吧？听说最近在北京工作，就当是介绍，吃顿饭吧。”见面地点定在公司附近的火锅店。`]]},
  c:s=>{const id=mmPick(s),N=NM(s,id),tone=mmTone(s,id),G=run=>s2=>{run&&run(s2);mmDone(s2)};
   if(tone==='cold')return[
    {t:['그때 일을 진심으로 사과한다','为当年的事诚恳道歉'],rel:{[id]:1},run:G(),r:[`${N[0]+josa(N[0],'은')} 컵만 만지작거리다 말했다. "사과받으려고 나온 거 아니야." 그래도 시선이 처음으로 당신을 향했다.`,`${N[1]}只是转着杯子：“我来不是为了听道歉的。”不过，目光第一次落到了你身上。`]},
    {t:['소개해 준 어른의 체면을 생각해 예의만 지키고 식사를 마친다','顾及介绍人的面子，礼貌地吃完这顿饭'],rel:{family:1},run:G(),r:['두 사람은 한 시간 동안 날씨와 고향 소식만 이야기했다. 어머니에게는 "사람은 괜찮더라"고만 보고했다.','两个人一个小时里只聊天气和老家的消息。对妈妈，你只汇报了一句：“人挺好的。”']},
    {t:['급한 일이 있다며 먼저 자리에서 일어난다','说有急事，先起身离开'],rel:{[id]:-1},run:G(),r:[`${N[0]+josa(N[0],'은')} 붙잡지 않았다. 문이 닫히자 식어 버린 국물만 테이블에 남았다.`,`${N[1]}没有挽留。门关上后，桌上只剩下一锅凉透的汤。`]},
    {t:['소개해 준 어른께 사정을 털어놓고, 이런 자리는 이제 그만 만들어 달라고 말한다','向介绍人说明缘由，请她以后别再安排这样的饭局'],rel:{family:-1},run:G(),r:['어머니는 한참 말이 없다가 말했다. "…진작 말을 하지 그랬니." 한동안 소개 이야기는 나오지 않았다.','妈妈沉默了好久：“……你怎么不早说。”之后很长一段时间，再没人提起介绍的事。']}];
   if(tone==='ex')return[
    {t:['먼저 근황을 묻고 어색함을 풀어 본다','先问问近况，试着化解尴尬'],fx:{bond:1},rel:{[id]:1},sus:mmSus(id),run:G(),r:['고향 소식을 몇 마디 주고받자 굳었던 어깨가 조금 풀렸다. 헤어진 이유는 끝내 서로 꺼내지 않았다.','聊了几句老家的事，僵着的肩膀慢慢松了下来。分手的原因，谁也没有提。']},
    {t:['지난 일은 꺼내지 않고 오래된 고향 친구로만 대한다','不提旧事，只当作多年的老乡朋友'],sus:mmSus(id),run:G(),r:['밥값을 반반 내고 헤어졌다. 어색함은 남았지만 불편하지는 않았다.','AA结了账就分开了。尴尬还在，却不至于难受。']},
    {t:['"우리, 다시 해 볼까?" 솔직하게 말한다','坦率地说：“我们，要不要重新来过？”'],if:s=>!curP(s),rom:1,run:G(s=>{if(s.ex&&s.ex[id]==='mine'&&Math.random()<.45){s._mmrj=1;addRelPts(s,id,-2)}else{s._mmrj=0;choosePartner(id)(s);addRelPts(s,id,3)}}),r:s=>s._mmrj?[`"…소개받은 자리에서 그 말을 해?" ${N[0]+josa(N[0],'은')} 웃음 같지 않은 웃음을 지었다. "나, 그때 일 아직 잊은 거 아니야."`,`“……在介绍的饭局上说这个？”${N[1]}露出一个不像笑的笑：“当年的事，我还没忘。”`]:['대답 대신 계산서를 먼저 집어 들었다. 식당 문을 나서며 둘은 같은 방향으로 걸었다.','对方没有回答，先拿起了账单。走出餐馆时，你们朝着同一个方向走。']},
    {t:['소개해 준 어른에게는 "그냥 오래된 친구"라고만 말하고 자리를 정리한다','对介绍人只说“就是个老朋友”，把饭局收尾'],run:G(),r:['어머니는 고개를 갸웃했다. "그래도 인상은 좋던데." 당신은 웃으며 대답을 피했다.','妈妈歪着头：“可我看着印象挺好的呀。”你笑了笑，没有接话。']}];
   return[
    {t:['식사하며 서로의 근황부터 천천히 이야기한다','边吃边从彼此的近况慢慢聊起'],fx:{bond:1},rel:{[id]:1},sus:mmSus(id),run:G(),r:[`고향 이야기가 나오자 말이 풀렸다. 서로의 부모님 안부까지 묻다 보니 두 시간이 훌쩍 지났다. ${N[0]+josa(N[0],'은')} 헤어질 때 "고향 오면 연락해"라고 했다.`,`聊起老家，话匣子就打开了。连彼此父母的近况都问了一遍，两个小时一晃就过去。分别时${N[1]}说：“回老家记得联系我。”`]},
    {t:['일부러 가볍게, 친구로 밥 한 끼만 하자고 말한다','特意说得轻松些：只是朋友吃顿饭'],sus:mmSus(id),rel:{[id]:1},run:G(),r:['부담 없는 분위기 덕에 대화가 편했다. 소개라는 말은 둘 다 한 번도 꺼내지 않았다.','因为没有压力，聊得很轻松。“介绍”这个词，两个人一次也没提。']},
    {t:['연애를 염두에 두고 진지하게 만나 보기로 한다','抱着认真交往的想法，决定好好见面'],if:s=>!curP(s),rom:1,fx:{bond:2},rel:{[id]:2},run:G(s=>choosePartner(id)(s)),r:['헤어지는 길에 먼저 물었다. "다음 주에도 시간 있어?" 휴대폰에 고향 친구가 아닌 이름으로 연락처가 새로 저장됐다.','分别时你先开了口：“下周还有空吗？”手机里，这个名字被重新存成了一个不再只是老乡的联系人。']},
    {t:['소개해 준 어른께 만나는 사람이 있다고 솔직하게 말하고 거절한다','坦白告诉介绍人你已经有对象，婉拒这次介绍'],if:s=>!!curP(s),trust:1,rel:{family:1},run:G(),r:['어머니는 잠깐 놀랐다가 웃었다. "그럼 그렇다고 진작 말을 하지. 언제 데려올 거니?"','妈妈愣了一下，又笑了：“那你早说呀。什么时候带回来？”']},
    {t:['지금은 일에 집중하고 싶다며 정중히 사양한다','说现在想先专心工作，礼貌地婉拒'],if:s=>!curP(s),fx:{dream:1},run:G(),r:['어머니는 "또 일 타령"이라며 한숨을 쉬었지만, 소개받은 친구에게는 따로 안부를 전해 주었다.','妈妈叹气说“又是工作”，不过还是替你给对方捎去了问候。']}];
  }});
 add(introEvt);

 const proposal=DE('ml_marriage_proposal',2014,2024,
  s=>s.g==='modern'&&STAGE(s)==='ad'&&s.modernLife?.started&&!!curP(s)&&!s.spouse&&!s.fiance&&(s.rel[curP(s)]?.v||0)>=1&&marriageAge(s)>=25&&marriageAge(s)<=36&&(!s.modernLife.lastProposalYear||year(s)-s.modernLife.lastProposalYear>=2),{
  tz:['오랜 연인과 앞으로의 관계를 이야기한다','你和交往已久的伴侣开始谈论未来'],t:['결혼할까, 조금 더 함께 걸어갈까?','要结婚吗，还是再一起走一段时间？'],
  h:['결혼은 연애의 당연한 다음 단계가 아니다. 두 사람의 의사, 경제적 기반, 주거, 직업 계획과 가족의 기대를 함께 이야기한 뒤 결정할 수 있다.','结婚并不是恋爱的必然下一步。可以先讨论双方意愿、经济基础、住房、职业规划和家庭期待，再作决定。'],
  x:s=>[s.ldr&&s.ldr===curP(s)?['저녁 영상 통화 중 연인이 미래에 대해 물었다. “우리는 앞으로 어떤 모습으로 함께 살고 싶어?”','晚上视频通话时，伴侣问起未来：“我们希望以后怎样一起生活？”']:['저녁 산책을 하던 중 연인이 미래에 대해 물었다. “우리는 앞으로 어떤 모습으로 함께 살고 싶어?”','晚饭后散步时，伴侣问起未来：“我们希望以后怎样一起生活？”']],
  c:[
   {t:['결혼을 약속하고 양가에 인사를 드린다','约定结婚，并拜访双方父母'],set:['engaged'],fx:{bond:2},run:s=>{const l=life(s);l.engagedYear=year(s);l.lastProposalYear=year(s);l.weddingBudgetResolved=false;l.weddingDelayed=false},r:['두 사람은 결혼을 약속했다. 이제 양가와 결혼 비용, 주거와 일정을 상의해야 한다.','你们约定了婚事。接下来需要和双方家庭商量婚礼费用、住房和时间安排。']},
   {t:['결혼을 배제하지 않되 1~2년 더 생활 기반을 다진다','不排斥结婚，但再用一两年稳定生活基础'],fx:{bond:1,dream:1},run:s=>{const l=life(s);l.lastProposalYear=year(s);l.marriageTalk='later';s.fired.delete('ml_marriage_proposal')},r:['서두르기보다 두 사람이 감당할 수 있는 시기를 찾기로 했다.','你们决定不急于一时，而是寻找双方都能承担的时机。']},
   {t:['결혼보다 현재의 관계와 각자의 생활을 우선한다','比起结婚，先珍惜现有关系和各自的生活'],fx:{bond:1},run:s=>{const l=life(s);l.lastProposalYear=year(s);l.marriageTalk='not_now';s.fired.delete('ml_marriage_proposal')},r:['혼인 여부와 관계의 깊이는 같지 않다. 두 사람은 당장 결론을 내리지 않기로 했다.','婚姻状态并不等同于感情深浅。你们决定暂时不作结论。']}
  ]});
 add(proposal);

 const registration=DE('ml_marriage_registration',2014,2024,
  s=>s.g==='modern'&&STAGE(s)==='ad'&&s.modernLife?.started&&!!s.fiance&&!s.spouse&&s.modernLife.weddingBudgetResolved&&s.modernLife.weddingHeld&&!s.modernLife.marriageRegistered&&registrationOpen(s),{
  tz:['결혼식 준비를 마쳤다. 혼인 등록을 할까?','婚礼准备告一段落，要去办理结婚登记吗？'],t:['링정(领证) · 혼인 등록과 결혼의 결정','领证 · 办理结婚登记'],
  h:['중국에서는 결혼식 연회와 법적 혼인 등록(结婚登记)이 구분된다. 가족 행사를 치렀더라도 두 사람이 혼인 등록을 할 시점과 의사는 별도로 확인할 필요가 있다.','在中国，婚宴和法律上的结婚登记是两回事。即使举办了家庭仪式，也需要另行确认双方是否愿意以及何时办理结婚登记。'],
  x:[['연인과 결혼식 준비를 마쳤다. 이제 민정국(民政局)에 가서 혼인 등록을 할지, 조금 더 기다릴지 결정해야 한다.','你们已经完成婚礼准备。现在要决定是否去民政局办理结婚登记，还是再等一段时间。']],
  c:[
   {t:['서로 동의해 혼인 등록을 하고 부부가 된다','双方同意办理结婚登记，正式成为夫妻'],set:['married_ok'],fx:{bond:2},run:s=>{const l=life(s);l.marriageRegistered=true;l.marriageYear=year(s);l.weddingDelayed=false;l.marriageDecision='registered'},r:['두 사람은 혼인 등록을 마쳤다. 이제 공동의 생활을 함께 꾸려 가게 됐다.','你们办理了结婚登记，从此开始共同经营生活。']},
   {t:['혼인 등록은 1년 뒤로 미루고 서로의 준비 상태를 살핀다','把结婚登记推迟一年，再确认彼此是否准备妥当'],fx:{bond:1},run:s=>{delayRegistration(s)},r:['결혼은 두 사람이 모두 준비됐을 때 하기로 했다.','你们决定等双方都准备好再结婚。']},
   {t:['예식은 치렀지만 법적 혼인 등록은 당분간 하지 않는다','虽然举办了婚礼，但暂时不办理法律上的结婚登记'],fx:{bond:1},run:s=>{declineRegistration(s)},r:['가족 행사는 마쳤지만 법적 등록은 보류했다. 이후의 생활과 선택을 계속 논의하기로 했다.','家庭仪式已经完成，但法律登记暂缓。你们决定继续讨论今后的生活与选择。']}
  ]});
 add(registration);

 const separation=DE('ml_marriage_separation_followup',2014,2024,
  s=>s.g==='modern'&&STAGE(s)==='ad'&&!!s.spouse&&!!s.modernLife?.marriageSeparated&&!s.modernLife.marriageSeparationResolved,{
   tz:['별거 중인 배우자와 앞으로의 법적·생활상 관계를 정한다','与分居中的配偶商量今后的法律与生活安排'],
   t:['별거 이후, 혼인 관계를 어떻게 할까?','分居之后，婚姻关系该如何处理？'],
   h:['별거와 법적 이혼은 같은 일이 아니다. 감정적인 결별 뒤에도 주거, 재산, 자녀 돌봄, 법적 절차를 차분히 정리해야 한다. 관계를 회복할지, 이혼할지, 별거를 이어 갈지는 당사자의 의사와 안전을 우선해 결정한다.','分居并不等于法律上的离婚。感情破裂后，仍需处理住房、财产、子女照护和法律手续。是否修复关系、办理离婚或继续分居，应优先考虑当事人的意愿与安全。'],
   x:s=>{const n=NM(s,s.spouse);return [[n[0]+josa(n[0],'와')+' 떨어져 지낸 시간이 이어지고 있다. 법적으로는 아직 부부지만, 앞으로의 생활을 더 미룰 수는 없다.','你和'+n[1]+'已经分居一段时间。法律上仍是夫妻，但不能再无限期拖延今后的安排。']]},
   c:s=>{const id=s.spouse;return [
    {t:['서로 다시 대화하고 관계 회복을 시도한다','重新沟通，尝试修复关系'],rel:{[id]:2},fx:{bond:2},run:x=>{choosePartner(id)(x);x.marriageSeparated=false;const l=life(x);l.marriageSeparated=false;l.marriageSeparationResolved=true;l.marriageReconciledYear=year(x)},r:['두 사람은 다시 함께 살기로 서두르지 않고, 신뢰와 생활 규칙부터 천천히 회복하기로 했다.','你们没有急着恢复共同生活，而是决定先慢慢重建信任与日常规则。']},
    {t:['법적 이혼 절차를 진행하고 재산·양육 문제를 정리한다','办理法律离婚手续，并处理财产与子女抚养问题'],fx:{hp:1},run:x=>{const l=life(x);x.spouse=null;x.marriageSeparated=false;l.marriageRegistered=false;l.marriageSeparated=false;l.marriageEnded=true;l.divorceYear=year(x);l.marriageSeparationResolved=true;x.f.add('marriage_divorced')},r:['두 사람은 필요한 절차와 생활 정리를 마치고 각자의 삶을 다시 꾸리기로 했다.','你们完成了必要手续与生活安排，决定重新建立各自的生活。']},
    {t:['별거를 유지하며 주거·재산·자녀 돌봄부터 정리한다','继续分居，先处理住房、财产与子女照护'],fx:{dream:1},run:x=>{const l=life(x);x.marriageSeparated=true;l.marriageSeparated=true;l.marriageSeparationResolved=true;l.marriageDecision='separated'},r:['당장 이혼하거나 재결합하지는 않았다. 법적 혼인 관계는 유지한 채 현실 문제부터 정리하기로 했다.','你们没有立即离婚或复合，而是在维持法律婚姻关系的同时先处理现实问题。']}
   ]}
  });
 add(separation);

 const midlife=DE('ml_midlife_single_choice',2021,2024,
  s=>s.g==='modern'&&STAGE(s)==='ad'&&s.modernLife?.started&&!s.spouse&&!s.fiance&&age(s)>=33&&!s.modernLife.midlifeMarriageChoice,{
  tz:['서른 중반, 앞으로의 삶을 어떻게 꾸릴지 생각한다','三十五岁前后，开始思考今后想过怎样的生活'],t:['서른다섯 · 결혼과 비혼, 나만의 인생','三十五岁 · 婚姻、单身与自己的人生'],
  h:['주변 친구들의 결혼과 출산 소식이 이어져도 모든 사람이 같은 시기에 같은 선택을 할 필요는 없다. 늦은 결혼, 새로운 만남, 비혼, 동거 등 삶의 형태는 다양하다. 중요한 것은 주변의 압박이 아니라 자신의 의사와 생활 조건이다.','即使身边不断传来朋友结婚、生育的消息，也不代表每个人都必须在同一时间作出相同选择。晚婚、重新认识新朋友、单身或同居，都是不同的人生方式。重要的是个人意愿和现实条件，而不是外界压力。'],
  x:s=>[['어느덧 서른 중반이다. '+region(s)[0]+' 친구들의 삶은 서로 다른 방향으로 흘러가고, 이제 자신의 다음 시기를 생각해 볼 때가 됐다.','不知不觉已到三十五岁前后。'+region(s)[1]+' 朋友们走上了不同的人生道路，你也开始思考自己的下一阶段。']],
  c:[
   {t:['현재 연인과 결혼 가능성과 시기를 진지하게 논의한다','与现任伴侣认真讨论结婚的可能性和时间'],if:s=>!!curP(s),fx:{bond:2},run:s=>{const l=life(s);l.midlifeMarriageChoice='partner';l.marriageTalk='discuss'},r:['두 사람은 지금 서로 원하는 삶이 무엇인지부터 이야기했다.','你们先认真讨论彼此现在想要怎样的生活。']},
   {t:['지인의 소개나 새로운 만남에 마음을 열어 둔다','愿意接受熟人介绍，尝试认识新朋友'],if:s=>!curP(s),fx:{dream:1},run:s=>{life(s).midlifeMarriageChoice='open';life(s).matchmakingOpen=true},r:['새로운 만남을 받아들이되, 결혼을 목표로 서두르지는 않기로 했다.','你愿意认识新朋友，但不会把结婚当作必须完成的任务。']},
   {t:['결혼 여부와 관계없이 친구·취미·공동체를 넓힌다','无论是否结婚，都拓展朋友、兴趣和社群生活'],fx:{bond:2,hp:1},run:s=>{life(s).midlifeMarriageChoice='independent';life(s).lifePath='independent'},r:['혼자라는 것이 고립을 뜻하지는 않는다. 사람들과 연결된 생활을 더 풍성하게 만들기로 했다.','单身并不意味着孤立。你决定让自己与朋友和社区保持联系，丰富日常生活。']},
   {t:['경제적 안정과 개인의 목표를 우선하며 결혼을 선택지로 남겨 둔다','优先考虑经济稳定和个人目标，同时保留未来结婚的可能'],fx:{dream:1},run:s=>{life(s).midlifeMarriageChoice='career';life(s).lifePath='career_first'},r:['지금의 선택이 평생의 결론은 아니다. 자신의 속도로 살아가기로 했다.','现在的选择并不代表一生的结论。你决定按照自己的节奏生活。']}
  ]});
 add(midlife);
})();


/* 연인의 늦은 답장: 일상·문화 메인 이벤트를 대체하지 않는 관계 보조 이벤트 */
(()=>{
  const adult=s=>s.g==='modern'&&STAGE(s)==='ad';
  const lateReply=DE('ml_late_reply_milktea',2012,2024,s=>{
    const p=curP(s),r=p&&s.rel[p];
    return adult(s)&&!!p&&!s.spouse&&!!r&&r.met&&!r.gone&&r.v>=2&&
      !s.fired.has('ml_late_reply_milktea');
  },{
    tz:['연인의 메시지를 세 시간이나 지나서 확인했다','隔了三个小时才看到伴侣发来的消息'],
    t:['“나 진짜 괜찮아, 넌 하던 일 해.” · 정말 괜찮다는 말','“我真没事，你忙你的。” · 我真的没事'],
    h:['중국어에서 “我没事，你忙你的”는 문자 그대로 괜찮다는 뜻일 수 있지만, 연인 사이에서는 서운함을 에둘러 표현하는 말일 수도 있다. 말만 해석하기보다 상대의 감정과 상황을 함께 살피는 것이 중요하다.','“我没事，你忙你的”字面上是说自己没事，但在亲密关系中，也可能是在委婉表达失落。不要只按字面理解，还要留意对方的情绪和处境。'],
    x:s=>{
      const p=curP(s),n=NM(s,p);
      return [[`게임에 집중하느라 ${n[0]}의 메시지를 세 시간이나 지나서 확인했다. 급히 전화를 걸자 차분한 목소리가 들린다. “나 진짜 괜찮아, 넌 하던 일 해.”`,
      `你沉迷游戏，三个小时后才看到${n[1]}的消息。你赶紧打电话过去，对方平静地说：“我真没事，你忙你的。”`]];
    },
    c:s=>{
      const p=curP(s);
      return [
        {t:['“好，那我忙了！”(좋아, 그럼 나 바쁠게!) 하고 정말 하던 일을 계속한다','“好，那我忙了！”然后真的继续忙自己的事'],rel:{[p]:-2},r:['“……行。”(……알겠어.) 전화가 끊겼다. 잠시 뒤 프로필 사진도 사라졌다. 말 그대로 받아들인 대가가 작지 않았다.','“……行。”电话挂断了。没过多久，对方的头像也消失了。把话完全按字面理解，代价不小。']},
        {t:['“对不起，我错了。”(미안해, 내가 잘못했어.) 먼저 사과한다','“对不起，我错了。”先道歉'],rel:{[p]:-1},run:s=>{
          s._lateReplyPerfect=false;
          if(Math.random()<0.12){
            const id=curP(s),r=id&&s.rel[id];
            if(r)r.v=Math.min(10,r.v+2);
            s.f.add('romance_100');
            s._lateReplyPerfect=true;
          }
          if(!s._lateReplyPerfect)s._follow='late_reply';
        },r:s=>s._lateReplyPerfect?
          ['“……你怎么知道的？”(……네가 그걸 어떻게 알아?) 상대가 잠시 말을 잇지 못했다. 서운했던 건 바쁜 일이 아니라, 기다리는 동안 자신이 뒷전이 된 것 같은 기분이었다. 업적 「연애 영역 100점」을 획득했다.','“……你怎么知道的？”对方一时说不出话。真正让对方难过的不是你忙，而是等待时觉得自己被放在了次要位置。获得成就「恋爱领域100分」。']:
          ['“那你说说，你错哪儿了？”(그럼 말해 봐, 뭐가 잘못인데?) 서술형 문제가 추가됐다. 사과만으로는 마음이 풀리지 않는 모양이다.','“那你说说，你错哪儿了？”看来光道歉还不够，追加了一道问答题。']},
        {t:['“没事就好，那你到底在气什么？”(괜찮다니 다행이네, 대체 뭐가 화났는데?) 오히려 따지듯 되묻는다','“没事就好，那你到底在气什么？”反过来追问对方'],rel:{[p]:-3},fx:{bond:-1},r:['“我没生气。”(화 안 났어.) 수화기 너머가 한참 조용하더니 “那就这样吧”(그럼 이만 하자)라는 말과 함께 전화가 끊겼다. 괜찮다는 말을 믿은 척 몰아붙인 대가였다.','“我没生气。”听筒那头安静了很久，只剩一句“那就这样吧”，电话挂断了。装作相信“没事”还反过来逼问，代价不小。']},
        {t:['“你没事，我有事。我想你了。”(넌 괜찮을지 몰라도 난 안 괜찮아. 보고 싶어.) 보고 싶다고 솔직히 말한다','“你没事，我有事。我想你了。”坦率地说自己想念对方'],rel:{[p]:1},r:['“少来。……你在哪儿？”(됐거든. ……어디야?) 됐다는 말과 달리 목소리가 조금 부드러워졌다.','“少来。……你在哪儿？”嘴上说着少来，语气却柔和了一些。']},
        {t:['말없이 상대 취향대로 당도 30% 밀크티를 사 들고 찾아간다','不说什么，买一杯对方喜欢的三分糖奶茶去找对方'],show:s=>(s.cash||0)>=35&&s.ldr!==p,rel:{[p]:2},fx:{cash:s=>modernPrice(s,-35,'services')},r:['“谁让你来的？……还是三分糖。”(누가 오래? ……그래도 당도 30%네.) 문이 열렸다. 말보다 정확한 기억이 마음을 풀었다.','“谁让你来的？……还是三分糖。”门开了。比起解释，你记得对方的喜好更让人心软。']}
        ,{t:['말없이 상대 취향대로 당도 30% 밀크티를 배달 앱으로 보낸다','不说什么，用外卖软件给对方点一杯三分糖奶茶'],show:s=>(s.cash||0)>=35&&s.ldr===p,rel:{[p]:2},fx:{cash:s=>modernPrice(s,-35,'services')},r:['“……谁点的？还是三分糖。”(……누가 시켰어? 그래도 당도 30%네.) 한참 뒤 사진 한 장이 왔다. 말보다 정확한 기억이, 먼 거리를 건너 마음을 풀었다.','“……谁点的？还是三分糖。”过了好久，对方发来一张照片。比起解释，你记得对方的喜好，隔着距离也让人心软。']}
      ];
    }
  });
  /* 사과만으로 안 풀렸을 때 이어지는 추가 문제 (송명제) */
  window.FOLLOW=window.FOLLOW||{};
  window.FOLLOW.late_reply=s=>{
    const p=curP(s),r=p&&s.rel[p];if(!p||!r||r.gone)return null;const n=NM(s,p);
    return{id:'ml_late_follow',k:'event',kl:['送命题 · 追加题','송명제 · 추가 문제'],
      t:['“그럼 말해 봐, 뭐가 잘못인데?” · 송명제 추가 문제','“那你说说，你错哪儿了？”'],
      h:['중국 연애 밈에서 \'送命题(쑹밍티)\'는 \'목숨을 내놓아야 풀 수 있는 문제\'라는 뜻으로, 어떻게 답해도 틀리기 쉬운 연인의 질문을 가리킨다. 정답은 보통 변명이 아니라 상대의 감정을 구체적으로 짚어 주는 것이다.','中国恋爱梗里的“送命题”，指怎么答都容易出错的恋人提问。标准答案往往不是辩解，而是具体说出对方的感受。'],
      x:[[`${n[0]+josa(n[0],'가')} 팔짱을 끼고 당신을 바라본다. 정답이 정해져 있는 질문인지, 진심을 보려는 질문인지 알 수 없다.`,`${n[1]}抱着手臂看着你。你分不清这是一道有标准答案的题，还是想看你的真心。`]],
      c:[
        {t:['“게임하느라 세 시간 답을 못 했어. 기다리는 동안 뒷전이 된 기분이었을 것 같아.” 구체적으로 짚는다','“我只顾着打游戏，三个小时没回你。你等的时候，肯定觉得自己被放在了后面。”'],rel:{[p]:2},fx:{bond:1},set:['lr_good'],r:['“……还算你有良心。”(……그래도 양심은 있네.) 상대의 어깨가 천천히 내려갔다. 송명제를 무사히 통과했다. 업적 「送命题幸存者」를 획득했다.','“……还算你有良心。”对方的肩膀慢慢放松下来。你顺利通过了这道送命题。获得成就「送命题幸存者」。']},
        {t:['“내가 다 잘못했어. 전부 내 탓이야.” 뭉뚱그려 사과한다','“我哪儿都错了，都是我的错。”笼统地认错'],rel:{[p]:-2},set:['lr_perf'],r:['“你就是在敷衍我。”(그냥 대충 넘기려는 거지.) 가장 흔한 오답이다. 구체적인 이유 없는 사과는 사과로 들리지 않는다. 업적 「万能认错」를 획득했다.','“你就是在敷衍我。”这是最常见的错误答案。没有具体理由的道歉，听起来就不像道歉。获得成就「万能认错」。']},
        {t:['“그럼 네가 먼저 말해 봐, 내가 뭘 잘못했는지.” 되묻는다','“那你先告诉我，我错哪儿了？”反问回去'],rel:{[p]:-3},r:['“我要是还得告诉你，那不就没意思了吗？”(내가 알려 줘야 한다면 그게 무슨 의미가 있겠어?) 대화가 처음으로 돌아갔다.','“我要是还得告诉你，那不就没意思了吗？”话题绕回了原点。']},
        {t:['“사실 나도 좀 서운했어…” 내 감정을 먼저 털어놓는다','“其实我也有点委屈……”先说自己的感受'],rel:{[p]:-1},r:['“你委屈什么？”(네가 뭐가 서운한데?)라는 말이 돌아왔다. 솔직하긴 했지만, 순서가 좋지 않았다.','“你委屈什么？”对方反问。你是坦率了，可顺序不太对。']},
        {t:['아무 말 없이 상대가 좋아하는 간식을 사 들고 찾아간다','什么也不说，买了对方爱吃的零食找过去'],show:s=>(s.cash||0)>=35,fx:{cash:s=>modernPrice(s,-35,'food')},rel:{[p]:1},r:['문을 열어 준 상대가 간식 봉지를 힐끗 보더니 말했다. “……다음엔 말로도 해.” 완전히 풀리지는 않았지만 문은 열렸다.','对方开门瞥了一眼零食袋：“……下次也用嘴说。”没有完全消气，但门总算开了。']}
      ]};
  };
  lateReply.side=true;
  MODERN.daily.push(lateReply);
})();


/* 사회보험 연속성·중년기 관계·가족 교육관 후속 이벤트 */
(()=>{
 const adult=s=>s.g==='modern'&&STAGE(s)==='ad';
 const life=s=>s.modernLife||(s.modernLife={version:1,skill:0,experience:0,savings:0,stress:0,debt:0,months:0,applications:0,career:'미정'});
 MODERN.daily.push(
  DE('ml_insurance_transfer_followup',2015,2024,
   s=>adult(s)&&s.modernLife?.started&&s.modernLife.insuranceReviewed&&['employed','contract'].includes(s.modernLife.jobStatus)&&((s.f&&(s.f.has('career_switch')||s.f.has('career_retrain')))||s.modernLife.reemploy||s.modernLife.applications>0)&&!s.modernLife.insuranceTransferResolved,{
    tz:['이직한 뒤 사회보험 납부 기록을 이어야 한다','换工作后，需要衔接社会保险缴费记录'],
    t:['이직과 사회보험의 연속성','换工作与社会保险连续缴纳'],
    h:['중국에서 직장을 옮길 때는 기존 사회보험 납부 기록과 새 직장의 가입 절차를 확인해야 한다. 지역을 옮기는 경우 이전·승계(转移接续) 절차와 실제 적용 시점도 확인할 필요가 있다. 납부 공백과 개인 부담은 가입 유형과 지역에 따라 달라진다.','在中国更换工作时，需要核对原有社保缴费记录和新单位的参保手续。跨地区就业还要了解转移接续流程和实际生效时间。缴费中断与个人负担会因参保类型和地区而异。'],
    x:[['이직을 마치고 첫 급여명세서를 받았다. 이전 회사의 사회보험 납부가 언제 끝났는지, 새 회사의 가입은 언제 시작되는지 확인해야 한다는 생각이 들었다.','换工作后，你拿到了第一张新工资单。你意识到需要确认上一家公司的社保何时停止，以及新单位从何时开始缴纳。']],
    c:[
     {t:['이전 납부 기록과 새 회사의 가입 내역을 모두 확인한다','核对原单位缴费记录和新单位参保信息'],fx:{cash:s=>modernPrice(s,-100,'services'),dream:1},run:s=>{const l=life(s);l.insuranceTransferResolved=true;l.insuranceTransferChecked=true;l.insured=true;l.insuranceGap=false},r:['인사 담당자와 납부 내역을 대조하고 필요한 이전 절차를 확인했다. 기록을 확인해 두니 노후 준비도 조금 더 구체적으로 보였다.','你与人事核对了缴费记录，并确认了所需的转移手续。记录清楚后，养老规划也变得更具体。']},
     {t:['지역 사회보험 창구에 문의해 이전·계속 납부(续缴) 절차를 확인한다','向当地社保窗口咨询转移接续手续'],fx:{cash:s=>modernPrice(s,-50,'services'),hp:-1},run:s=>{const l=life(s);l.insuranceTransferResolved=true;l.insuranceTransferChecked=true;l.insuranceDeskConsulted=true},r:['지역과 가입 유형에 따라 절차가 다르다는 설명을 들었다. 확인한 내용을 새 회사와 공유하기로 했다.','你了解到手续会因地区和参保类型而不同，并决定把确认的信息告知新单位。']},
     {t:['당장은 급여와 업무 적응을 우선하고 다음 달 다시 확인한다','暂时优先适应新工作，下个月再确认'],fx:{hp:1},run:s=>{const l=life(s);l.insuranceTransferResolved=true;l.insuranceGap=l.insured===false;l.insuranceReviewDeferred=true},r:['새 업무에 적응하느라 확인을 미뤘다. 다음 급여명세서를 받을 때는 반드시 다시 살펴보기로 했다.','你忙着适应新工作，暂时推迟了确认。你提醒自己，下次拿到工资单时一定要重新检查。']}
    ]
   }),
  DE('ml_couple_midlife_routine',2021,2024,
   s=>adult(s)&&s.modernLife?.started&&!!curP(s)&&!!s.rel?.[curP(s)]&&s.rel[curP(s)].met&&!s.modernLife.coupleRoutineResolved&&!(s.ldr&&s.ldr===curP(s)),{
    tz:['함께한 시간이 길어지며 생활의 역할을 다시 나눈다','相处久了，开始重新分配日常生活责任'],
    t:['익숙함 속에서 관계를 돌보는 법','在熟悉的日常里继续经营关系'],
    h:['오래 만난 연인이나 부부는 큰 사건보다 집안일, 부모 돌봄, 개인 시간처럼 반복되는 생활 문제에서 갈등을 겪기도 한다. 누가 더 희생하는지 겨루기보다 보이지 않는 노동과 각자의 휴식을 함께 살피는 것이 중요하다.','长期相处的伴侣或夫妻，有时不是因大事，而是因家务、照顾父母和个人时间等日常问题产生矛盾。与其比较谁牺牲更多，不如一起看见隐形劳动，并尊重彼此休息的需要。'],
    x:s=>{const p=curP(s),n=NM(s,p);return [[ '함께 지낸 시간이 길어지면서 '+n[0]+'와의 생활도 익숙해졌다. 하지만 집안일과 가족 행사, 각자의 휴식 시간을 누가 더 많이 책임지는지에 대한 서운함이 쌓이고 있었다.','相处久了，你和'+n[1]+'的生活逐渐熟悉。但家务、家庭活动和个人休息时间由谁承担更多，渐渐成了心里的疙瘩。']]},
    c:s=>{const p=curP(s);return [
     {t:['집안일과 가족 돌봄을 목록으로 적고 공평하게 다시 나눈다','列出家务与家庭照护事项，重新公平分工'],fx:{bond:2,hp:1},rel:{[p]:2},run:s=>{life(s).coupleRoutineResolved=true;life(s).coupleHouseholdShare='balanced'},r:['막연한 불만을 구체적인 일로 나누자 대화가 쉬워졌다. 두 사람은 한 달 뒤 분담이 실제로 지켜지는지도 함께 확인하기로 했다.','把模糊的不满拆成具体事项后，沟通容易了许多。你们约好一个月后再检查分工是否真正落实。']},
     {t:['서로의 개인 시간과 취미를 보장하고 함께하는 시간도 정한다','保障彼此的个人时间与兴趣，也约定共同相处的时间'],fx:{dream:1,bond:1},rel:{[p]:1},run:s=>{life(s).coupleRoutineResolved=true;life(s).coupleHouseholdShare='personal_time'},r:['항상 함께 있어야 좋은 관계인 것은 아니다. 각자의 시간을 가진 뒤 함께 보내는 시간도 더 소중해졌다.','好的关系并不意味着时时刻刻都要在一起。拥有各自的时间后，共同相处的时光也更珍贵了。']},
     {t:['가족 문제를 포함해 쌓인 서운함을 미루지 말고 솔직히 이야기한다','不再回避积累的不满，坦诚讨论包括家庭在内的问题'],fx:{bond:1,hp:-1},rel:{[p]:1},run:s=>{life(s).coupleRoutineResolved=true;life(s).coupleHouseholdShare='open_talk'},r:['대화가 한 번에 끝나지는 않았지만 서로 무엇이 힘들었는지 알게 됐다. 중요한 문제는 정기적으로 다시 이야기하기로 했다.','谈话没有一次解决所有问题，但你们终于了解彼此的难处，并约定定期重新讨论重要问题。']}
    ];}
   }),
  DE('ml_parenting_values_2024',2024,2024,
   s=>adult(s)&&s.modernLife?.started&&s.f?.has('BJ_childcare_work_return_seen')&&!s.modernLife.parentingValuesResolved,{
    tz:['아이를 어떻게 키울지, 부모의 기준을 맞춰 본다','讨论如何养育孩子，协调父母双方的教育观念'],
    t:['비교보다 아이의 속도를 존중하기','尊重孩子自己的成长节奏，而不是互相比较'],
    h:['중국의 도시 생활에서는 조기교육과 성적 경쟁, 이른바 “지와(鸡娃)”에 대한 부담을 느끼는 부모도 있다. 아이의 관심과 발달을 존중하면서도 생활 습관과 배움의 기회를 마련하는 균형이 필요하다.','在中国城市生活中，一些父母会感受到早教和成绩竞争，也就是所谓“鸡娃”的压力。既要尊重孩子的兴趣与成长节奏，也要为良好习惯和学习机会创造条件。'],
    x:[['어린이집 친구들의 특별활동과 학습 이야기를 듣고 나니 우리 아이에게도 무언가 더 해 줘야 할 것 같은 마음이 들었다. 하지만 아이가 무엇을 좋아하는지, 부모의 기대가 앞서고 있는지 먼저 생각해 보기로 했다.','听到托育机构里其他孩子参加兴趣班和学习的消息，你也觉得是不是该为自己的孩子多做些什么。但你决定先想想孩子真正喜欢什么，以及父母的期待是否走在了孩子前面。']],
    c:[
     {t:['아이의 관심을 관찰하고 놀이와 독서로 자연스럽게 경험을 넓힌다','观察孩子的兴趣，通过游戏和阅读自然拓展体验'],fx:{bond:1,dream:1},run:s=>{life(s).parentingValuesResolved=true;life(s).parentingStyle='interest'},r:['아이에게 맞는 속도를 찾기로 했다. 함께 책을 읽고 놀며 작은 변화를 살피는 시간이 늘었다.','你们决定寻找适合孩子的节奏。一起阅读、游戏，并留意孩子细微变化的时间增加了。']},
     {t:['규칙적인 교육 활동을 선택하되 아이의 반응을 보고 조정한다','安排规律的学习活动，但根据孩子的反应及时调整'],fx:{cash:s=>modernPrice(s,-100,'education'),dream:1},run:s=>{life(s).parentingValuesResolved=true;life(s).parentingStyle='structured'},r:['활동을 시작하되 아이가 힘들어하면 줄이기로 했다. 일정표보다 아이의 표정을 먼저 살피기로 했다.','你们开始安排活动，但约定如果孩子感到吃力就减少课程。比起日程表，你们决定先看孩子的表情。']},
     {t:['양가 부모님과 교육관을 이야기하고 지나친 비교는 줄여 달라고 부탁한다','与双方长辈沟通教育观念，请他们减少过度比较'],fx:{bond:1,hp:-1},rel:{family:1},run:s=>{life(s).parentingValuesResolved=true;life(s).parentingStyle='family_boundary'},r:['세대마다 아이를 키우는 방식은 다를 수 있다. 서로의 경험을 존중하되 아이에게 맞는 기준은 부모가 함께 정하기로 했다.','不同世代的育儿方式可能不同。你们尊重长辈的经验，同时决定由父母共同制定适合孩子的标准。']}
    ]
   })
 );

/* ───────── 주요 연애 후보별 결혼 이후·이별 이후 후일담 ───────── */
(()=>{
  const adult=s=>s.g==='modern'&&STAGE(s)==='ad';
  const stories=[
    {id:'zhou',kind:'marriage',title:['교실 밖에서도 함께 걷는 길','走出教室后的共同道路'],
     tz:['저우린과 결혼한 뒤, 일과 가족의 미래를 다시 상의한다','与周琳结婚后，你们重新商量工作与家庭的未来'],
     h:['교사의 전근과 승진은 개인의 경력뿐 아니라 가족의 거주지, 자녀 교육, 부모 돌봄에도 영향을 준다. 어느 한쪽의 희생을 당연하게 여기지 않고 두 사람의 장기 계획을 함께 세우는 것이 중요하다.','教师调动与晋升不仅影响个人职业，也会牵动家庭居住地、子女教育和照顾长辈的安排。重要的是共同规划，而不是把任何一方的牺牲视为理所当然。'],
     x:n=>[`결혼 후에도 ${n[0]+josa(n[0],'는')} 학생들의 상담과 수업 준비로 바빴다. 새 학기에는 교육 지원이 더 좋은 지역으로 옮길 기회가 생겼다. “우리 둘의 생활도 생각해야 하니까, 이번에는 혼자 결정하고 싶지 않아.”`,`结婚后，${n[1]}仍忙于学生辅导和备课。新学期有机会调往教育资源更好的地区：“这次我不想一个人决定，毕竟也要考虑我们的生活。”`],
     choices:[
      {t:['함께 이주하고 두 사람의 직업 계획을 다시 짠다','一起搬迁，重新安排两人的职业计划'],fx:{bond:2,dream:1},rel:{zhou:2},r:['두 사람은 각자의 경력을 이어 갈 방법을 하나씩 찾아냈다. 새 동네에서 저우린은 교실을, 당신은 새로운 일상을 천천히 만들어 갔다.','你们逐步找到兼顾双方事业的办法。在新的街区，周琳重新熟悉教室，你也慢慢建立起新的日常。']},
      {t:['당분간 주말 부부로 지내며 이동 시점을 다시 정한다','暂时周末团聚，重新商定搬迁时间'],fx:{bond:1,hp:-1},rel:{zhou:1},r:['떨어져 지내는 시간이 쉽지는 않았지만, 언제 다시 함께 살지 구체적인 날짜를 정했다. 기다림이 막연한 희생이 되지 않도록 두 사람은 계속 대화했다.','分开生活并不容易，但你们约定了重新同住的具体时间。为了不让等待变成无期限的牺牲，你们一直保持沟通。']},
      {t:['지역 교육 봉사와 가족의 생활 기반을 함께 지킨다','兼顾社区教育志愿活动与家庭生活基础'],fx:{bond:1,dream:1},rel:{zhou:1},r:['저우린은 지역 아이들을 위한 방과 후 교실을 열었다. 두 사람이 사는 동네에 작은 배움의 자리가 생겼다.','周琳为社区孩子开设了课后课堂。你们生活的街区多了一处学习的空间。']}
     ]},
    {id:'xuan',kind:'marriage',title:['집 안에 남겨 둔 작은 작업실','留在家中的小小工作室'],
     tz:['쉬안과 결혼한 뒤, 작업과 생활의 경계를 정한다','与许安结婚后，你们开始划分创作与生活的边界'],
     h:['프리랜서와 독립 창작자는 집이 휴식 공간이자 작업장이 되기 쉽다. 함께 사는 가족이 창작 시간을 존중하는 동시에, 집안일과 비용을 한 사람에게 몰아주지 않도록 생활 규칙을 조율할 필요가 있다.','自由职业者和独立创作者常常把家同时当作休息空间与工作室。共同生活需要尊重创作时间，也要避免家务和费用集中在一方身上。'],
     x:n=>[`비가 내리는 저녁, ${n[0]}의 책상에는 마감이 끝나지 않은 원고와 생활비 영수증이 함께 놓여 있었다. “집에서 일하니까 퇴근이 없어졌어. 우리 둘 다 편히 쉴 수 있는 규칙을 만들면 좋겠어.”`,`下雨的傍晚，${n[1]}的桌上同时放着未完成的稿件和生活开支收据：“在家工作以后，好像再也没有下班时间了。我想和你一起订些规则，让我们都能好好休息。”`],
     choices:[
      {t:['집 안의 작업 공간과 공동 생활 공간을 분리한다','把家中的工作区与共同生活区分开'],fx:{bond:2,dream:1},rel:{xuan:2},r:['작업실 문을 닫으면 일도 잠시 멈추기로 했다. 집은 다시 두 사람이 함께 쉬고 식사하는 장소가 되었다.','你们约定关上工作室的门，就暂时放下工作。家重新成为两个人一起休息、吃饭的地方。']},
      {t:['마감 일정과 집안일을 주 단위로 나눠 맡는다','按周安排截稿日程与家务分工'],fx:{bond:2,hp:1},rel:{xuan:1},r:['달력에 마감과 집안일을 함께 적자 서로의 바쁜 시기가 보이기 시작했다. 불필요한 서운함도 줄었다.','把截稿日期和家务一起写进日历后，你们看见了彼此忙碌的时段，也减少了不必要的委屈。']},
      {t:['수익이 안정될 때까지 외부 작업실을 줄이고 공동 저축을 늘린다','暂时缩减外部工作室开支，增加共同储蓄'],fx:{bond:1,dream:1},rel:{xuan:1},r:['작업실 규모는 작아졌지만 쉬안은 독립 작업을 이어 갔다. 비용을 줄이는 일이 꿈을 포기하는 일은 아니었다.','工作室缩小了，许安却继续着独立创作。减少开支并不等于放弃梦想。']}
     ]},
    {id:'han',kind:'marriage',title:['가족이 된 뒤에도 지켜야 할 원칙','成为家人之后仍要守住的原则'],
     tz:['한빙과 결혼한 뒤, 일과 사생활의 경계를 다시 세운다','与韩冰结婚后，你们重新划定工作与私人生活的边界'],
     h:['투자·금융 분야 종사자는 가족이나 지인과 관련된 기업을 검토할 때 이해충돌을 관리해야 한다. 결혼했다고 직업 윤리가 사라지는 것은 아니며, 사생활과 업무의 경계를 더 투명하게 정할 필요가 있다.','从事投资与金融工作的人，在评估亲友相关企业时仍需管理利益冲突。结婚不会让职业伦理消失，反而更需要明确私人关系与工作的边界。'],
     x:n=>[`한빙(${n[0]})이 저녁 식사 자리에서 업무용 노트북을 닫았다. 친척이 투자 상담을 부탁했지만 회사의 심사 대상과 연결될 가능성이 있었다. “가족을 돕고 싶어도 원칙을 흐리고 싶지는 않아.”`,`晚饭时，韩冰（${n[1]}）合上了工作笔记本。一位亲戚请她提供投资建议，但对方可能与公司的评审对象有关：“我想帮助家人，但不想因此模糊原则。”`],
     choices:[
      {t:['회사에 관계를 공개하고 공식 검토 절차를 밟는다','向公司披露关系，并按正式程序处理'],fx:{bond:2,dream:1},rel:{han:2},r:['한빙은 관련 사실을 문서로 남기고 독립된 담당자에게 검토를 넘겼다. 가족에게도 그 절차가 모두를 보호하는 방법이라고 설명했다.','韩冰书面披露了相关情况，并交由独立人员审查。她也向家人解释，这套程序是在保护所有人。']},
      {t:['가족에게 일반적인 정보만 안내하고 투자 판단은 맡지 않는다','只向家人提供一般信息，不参与投资判断'],fx:{bond:1,hp:1},rel:{han:1},r:['한빙은 공개된 자료를 찾는 방법만 알려 주었다. 두 사람은 업무와 사적인 부탁을 구분하는 원칙을 지켰다.','韩冰只告诉家人如何查找公开资料。你们守住了工作与私人请求之间的界限。']},
      {t:['가족의 경제 문제와 회사 업무를 분리해 외부 전문가를 연결한다','把家庭财务与公司业务分开，介绍独立的专业人士'],fx:{bond:1,cash:s=>modernPrice(s,-1,'services')},rel:{han:1},r:['전문가가 가족의 상황을 별도로 검토했다. 한빙은 배우자이면서도 심사자가 아닌 역할을 지킬 수 있었다.','专业人士独立评估了家人的情况。韩冰既能作为伴侣给予支持，也没有越过评审者的职责边界。']}
     ]},
    {id:'zhou',kind:'breakup',title:['졸업식에 도착한 초대장','寄到手中的毕业典礼邀请'],
     tz:['저우린과 헤어진 뒤, 오래전 제자의 소식이 전해진다','与周琳分手后，你收到一位昔日学生的消息'],
     h:['교사는 학생의 성장 과정에 오래 기억되는 어른이 되기도 한다. 관계가 끝난 뒤에도 상대의 직업과 삶을 존중하는 태도는 남을 수 있다. 다시 가까워지는 것과 멀리서 응원하는 것은 다른 선택이다.','教师有时会成为学生成长记忆中长久存在的大人。即使一段感情结束，仍可以尊重对方的职业与生活。重新靠近和远远祝福，是不同的选择。'],
     x:n=>[`예전에 저우린(${n[0]})이 가르쳤던 학생에게서 졸업식 초대장이 왔다. 편지에는 “선생님 덕분에 포기하지 않았다”는 말과 함께 저우린에게도 꼭 전해 달라는 감사 인사가 적혀 있었다.`,`你收到一位曾由周琳（${n[1]}）教过的学生寄来的毕业典礼邀请。信中写着：“多亏老师，我才没有放弃。”还请你把感谢转达给周琳。`],
     choices:[
      {t:['초대장을 저우린에게 전달하고 학생의 성장을 축하한다','把邀请函转交给周琳，并祝贺学生成长'],fx:{bond:1,dream:1},rel:{zhou:1},r:['저우린은 학생에게 짧은 축하 메시지를 보냈다. 당신에게도 고맙다고 했지만, 두 사람은 각자의 길을 존중하며 인사를 마쳤다.','周琳给学生发去了简短的祝贺。她也向你道谢，但你们仍尊重彼此的人生道路，平静地道别。']},
      {t:['초대장은 학생에게 답하고 저우린의 사생활에는 개입하지 않는다','回复学生，但不介入周琳的私人生活'],fx:{dream:1},r:['학생에게는 축하를 전했다. 저우린에게 직접 연락하지 않는 것도 헤어진 뒤 지켜야 할 경계라고 생각했다.','你向学生表达了祝贺。你认为，分手后不主动联系周琳，也是应当尊重的边界。']},
      {t:['졸업식에 참석해 학생에게 직접 축하를 전한다','亲自参加毕业典礼，向学生表达祝贺'],fx:{bond:1,hp:1},r:['학생은 환하게 웃으며 사진을 부탁했다. 그날 당신은 과거의 관계보다 한 사람의 성장을 축하하는 데 집중했다.','学生笑着请你合影。那一天，你把注意力放在祝贺一个人的成长，而不是回望过去的感情。']}
     ]},
    {id:'xuan',kind:'breakup',title:['오래된 스케치의 다음 페이지','旧素描本的下一页'],
     tz:['쉬안과 헤어진 뒤, 전시장에서 익숙한 그림을 발견한다','与许安分手后，你在展览上看见一幅熟悉的画'],
     h:['창작물은 만든 사람의 기억을 담지만, 작품을 감상하는 사람마다 다른 의미를 발견한다. 과거의 관계를 작품에 억지로 묶어 두기보다 창작자의 권리와 관람자의 해석을 함께 존중할 수 있다.','作品承载着创作者的记忆，观众也会从中读出不同意义。与其把作品强行绑定在过去的关系上，不如同时尊重创作者的权利与观众的理解。'],
     x:n=>[`작은 전시의 벽에 쉬안(${n[0]})의 새 그림이 걸려 있었다. 한쪽 구석의 오래된 골목 풍경은 함께 걷던 시절을 떠올리게 했지만, 그림에는 당신의 이름도 과거의 흔적도 적혀 있지 않았다.`,`小型展览的墙上挂着许安（${n[1]}）的新作。角落里的老街景让你想起曾经一起走过的日子，但画上没有你的名字，也没有过去的痕迹。`],
     choices:[
      {t:['작품을 조용히 감상하고 작가의 선택을 존중한다','安静欣赏作品，尊重创作者的选择'],fx:{dream:2},r:['그림은 당신의 기억과 다르게 완성되어 있었다. 쉬안이 자기 방식으로 앞으로 나아가고 있다는 사실을 받아들였다.','这幅画与你的记忆并不相同。你接受了许安正以自己的方式继续向前。']},
      {t:['전시 방명록에 작품에 대한 짧은 감상만 남긴다','只在留言簿上留下对作品的简短感想'],fx:{bond:1,dream:1},r:['이름을 남기지 않은 짧은 감상은 작품에 대한 예의로 충분했다. 당신은 더 이상 답장을 기대하지 않았다.','不署名的简短感想，已经足够表达对作品的尊重。你不再期待任何回复。']},
      {t:['작품을 과거의 추억으로 해석해 주변 사람들에게 알린다','把作品解读成过去的回忆，并告诉身边的人'],fx:{bond:-1},r:['당신의 해석은 쉬안이 의도한 것과 달랐다. 작품을 과거의 관계에 묶어 두려 했다는 사실을 뒤늦게 깨달았다.','你的解读与许安的本意不同。你后来才意识到，自己试图把作品重新绑回过去的关系。']}
     ]},
    {id:'han',kind:'breakup',title:['이름을 마주한 날의 원칙','再次看见那个名字时的原则'],
     tz:['한빙과 헤어진 뒤, 업무 문서에서 익숙한 이름을 본다','与韩冰分手后，你在工作文件中看见一个熟悉的名字'],
     h:['투자 심사나 계약 업무에서 과거의 사적 관계가 다시 나타날 수 있다. 개인적 감정과 업무 판단을 분리하고, 필요한 경우 이해관계를 공개하거나 담당자를 바꾸는 것이 관련자 모두를 보호한다.','在投资评审或合同工作中，过去的私人关系可能再次出现。把个人情绪与职业判断分开，必要时披露关系或更换负责人，才能保护所有相关者。'],
     x:n=>[`검토 문서에서 한빙(${n[0]})이 참여한 프로젝트의 이름을 발견했다. 당신의 업무와 직접 연결된 건 아니지만, 과거 관계를 아는 동료가 조심스럽게 물었다. “이 건은 네가 맡아도 괜찮겠어?”`,`你在审查文件中看见了韩冰（${n[1]}）参与过的项目。虽然与你的工作没有直接关联，但一位知道你们过去关系的同事谨慎地问：“这个项目交给你处理，合适吗？”`],
     choices:[
      {t:['과거 관계를 필요한 범위에서 공개하고 담당을 조정한다','在必要范围内说明过往关系，并调整负责人'],fx:{dream:1,bond:1},r:['업무 기록에는 필요한 사실만 남겼다. 사적인 감정을 판단의 근거로 삼지 않는 것이 서로에게 가장 안전했다.','工作记录只留下了必要事实。不把私人情绪作为判断依据，对双方都更稳妥。']},
      {t:['공개 자료와 객관적인 기준만으로 검토를 진행한다','只依据公开资料与客观标准继续审查'],fx:{dream:1},r:['검토 기준과 근거를 문서로 남겼다. 과거의 관계가 현재의 판단을 대신하지 않도록 했다.','你把审查标准与依据写进了文件，避免过去的关系替代现在的判断。']},
      {t:['소문을 피하려고 동료에게 사적인 이야기를 퍼뜨린다','为了避免流言，向同事传播私人往事'],fx:{bond:-1,hp:-1},r:['불필요한 이야기가 더해지자 상황은 복잡해졌다. 업무 문제를 해결하는 데 사생활을 끌어들일 필요는 없었다.','多余的传闻让情况更加复杂。解决工作问题，并不需要把私人生活牵扯进来。']}
     ]}
  ];
  stories.forEach(story=>{
    const flag='ml_after_'+story.kind+'_'+story.id+'_done';
    const eligible=s=>{
      if(!adult(s)||s.p.g!=='m'||s.f.has(flag))return false;
      if(story.kind==='marriage')return s.spouse===story.id;
      const id=story.id;
      if(!s.ex?.[id]||s.partner===id||s.spouse===id||s.fiance===id||!s.rel?.[id]?.met||s.rel[id].gone)return false;
      if(!s.cal||!s.exAt||s.exAt[id]==null)return true;
      return s.cal.y*12+s.cal.m-s.exAt[id]>=6;
    };
    MODERN.daily.push(DE('ml_after_'+story.kind+'_'+story.id,2021,2024,eligible,{
      tz:story.tz,t:story.title,h:story.h,
      x:s=>[story.x(NM(s,story.id))],
      c:story.choices.map(choice=>({...choice,set:[...(choice.set||[]),flag]}))
    }));
  });
})();
})();

/* 고등학교 때부터 이어진 바람: 대학·사회에서 다시 고르게 하지 않고 이어 가되, 들킬 위기와 불안 이벤트가 따라온다 */
(()=>{
  const carry=s=>s.g==='modern'&&typeof affairCarry==='function'&&affairCarry(s)&&s.rel[s.cheatWith]&&!s.rel[s.cheatWith].gone&&s.rel[curP(s)]&&!s.rel[curP(s)].gone;
  const bump=(x,d)=>{if(typeof susSync==='function')susSync(x);x.susT=Math.max(0,Math.min(10,(x.susT||0)+d))};
  const endIt=x=>{x.cheat=0;x.cheatWith=null;x.affairOn=false};
  const names=s=>({P:NM(s,curP(s)),O:NM(s,s.cheatWith)});
  const note=['중국 속담 “纸包不住火(종이로는 불을 쌀 수 없다)”는 비밀은 결국 새어 나온다는 뜻이다. 숨기는 일이 길어질수록 들켰을 때의 파장도 커진다.','俗话说“纸包不住火”，秘密迟早会露出来。瞒得越久，被发现时的冲击就越大。'];
  const carryEv=DE('ml_affair_carry',2007,2009,s=>carry(s)&&!s.fired.has('ml_affair_carry'),{
    tz:['고등학교 때부터 이어진 비밀이 대학에서도 이어진다','高中就开始的秘密，带进了大学'],
    t:['바뀐 건 학교뿐, 비밀은 그대로','变的只有学校，秘密还在'],h:note,
    x:s=>{const{P,O}=names(s);return[[`새 학교, 새 기숙사·새 휴대폰. 그런데 고등학교 때부터 이어 온 ${O[0]}와의 관계는 그대로 따라왔다. ${P[0]}에게는 말하지 못한 채다.`,`新学校、新手机。可高中时就开始的${O[1]}那段关系，原封不动地跟了过来。${P[1]}那边，你还是没说。`]]},
    c:s=>{const{P,O}=names(s),o=s.cheatWith,p=curP(s);return[
      {t:['지금까지처럼 조심스럽게 이어 간다','像以前一样，小心地继续'],rel:{[o]:1},fx:{hp:-1},run:x=>bump(x,1),r:['연락은 짧게, 만나는 곳은 멀리. 요령만 늘었다.','消息要短，见面要远。你只是越来越熟练了。']},
      {t:[`${O[0]}와의 연락을 확 줄이고 거리를 둔다`,`大幅减少和${O[1]}的联系，拉开距离`],rel:{[o]:-1},run:x=>bump(x,-1),r:['답장이 늦어지자 상대가 눈치를 챘다. 마음이 한결 가벼워졌지만 한쪽이 서운해했다.','回复慢了，对方察觉到了。你轻松了一些，但有一边委屈了。']},
      {t:[`${O[0]}와의 관계를 이쯤에서 정리한다`,`趁这个机会，和${O[1]}做个了断`],rel:{[o]:-2},fx:{hp:-1},run:endIt,r:['"새 학교에서는 새로 시작하고 싶어." 짧은 대화였다. 오래 끌어 온 일이 끝났다.','“到了新学校，我想重新开始。”谈话很短。拖了很久的事，结束了。']}]}});
  const scare=DE('ml_affair_scare',2008,2013,s=>carry(s)&&s.fired.has('ml_affair_carry')&&!s.fired.has('ml_affair_scare'),{
    tz:['잠금 화면에 뜬 메시지 미리보기','锁屏上弹出的消息预览'],
    t:['들킬 뻔한 밤','差点露馅的夜晚'],h:note,
    x:s=>{const{P,O}=names(s);return[[`${P[0]+josa(P[0],'와')} 밥을 먹는 사이, 테이블에 올려 둔 휴대폰 화면이 켜졌다. ${O[0]}의 이름과 메시지 미리보기가 그대로 떴다. ${P[0]}의 시선이 잠깐 화면에 머물렀다.`,`和${P[1]}吃饭时，桌上的手机亮了。${O[1]}的名字和消息预览一览无余。${P[1]}的目光在屏幕上停了一瞬。`]]},
    c:s=>{const{P,O}=names(s),p=curP(s),o=s.cheatWith;return[
      {t:['"스팸이야, 광고." 태연하게 화면을 뒤집는다','“垃圾广告。”若无其事地把手机扣过去'],rel:{[p]:-1},run:x=>bump(x,2),r:['넘어가긴 했다. 하지만 그 뒤로 상대가 내 휴대폰을 한 번 더 보게 됐다.','糊弄过去了。可从那以后，对方多看了你的手机一眼。']},
      {t:['자연스럽게 화제를 돌리고, 그날 밤 대화방을 전부 정리한다','自然地岔开话题，当晚把聊天记录全清了'],fx:{hp:-1},rel:{[o]:-1},run:x=>bump(x,1),r:['가슴이 쿵쿵 뛰었다. 이제 흔적은 거의 없다. 대신 마음 한쪽이 계속 불안하다.','心跳得厉害。痕迹几乎没了，可心里一直悬着。']},
      {t:['더는 못 버티겠다. 먼저 털어놓는다','撑不下去了，主动坦白'],fx:{bond:-1,hp:-1},rel:{[p]:-2,[o]:-2},run:x=>{endIt(x);bump(x,3)},r:['한참 말이 없던 상대가 짧게 말했다. "…언제부터였어." 대답하기까지 오래 걸렸다.','对方沉默了好久，只问了一句：“……从什么时候开始的？”你过了很久才开口。']}]}});
  const anx=DE('ml_affair_anxiety',2009,2015,s=>carry(s)&&s.fired.has('ml_affair_carry')&&!s.fired.has('ml_affair_anxiety'),{
    tz:['비밀을 지키는 데 지쳐 가는 밤','守着秘密越来越累的夜晚'],
    t:['잠이 오지 않는 이유','睡不着的原因'],h:note,
    x:s=>{const{P,O}=names(s);return[[`${P[0]}의 "오늘 뭐 했어?" 한마디에도 심장이 내려앉는다. 둘러대는 말이 점점 자연스러워지는 게 오히려 무섭다. 새벽 세 시, 두 사람의 연락처를 번갈아 보다 잠을 놓쳤다.`,`光是${P[1]}一句“今天干嘛了？”，心就往下沉。谎话说得越来越自然，反而让你害怕。凌晨三点，你在两个联系人之间来回翻看，彻底睡不着。`]]},
    c:s=>{const{P,O}=names(s),b=typeof NM==='function'&&s.rel.best&&!s.rel.best.gone?NM(s,'best'):null,p=curP(s),o=s.cheatWith;return[
      {t:['아무에게도 말하지 않고 버텨 본다','谁也不说，硬撑着'],fx:{hp:-1,hp:-1},run:x=>bump(x,1),r:['낮에는 멀쩡한 척했다. 밤마다 천장만 보게 됐다.','白天装作没事，夜里只能盯着天花板。']},
      ...(b?[{t:[`${b[0]}에게만 털어놓는다`,`只对${b[1]}说了`],fx:{hp:1},rel:{best:1},run:x=>bump(x,1),r:[`${b[0]+josa(b[0],'가')} 한숨을 쉬었다. "그러다 둘 다 잃는다." 속은 시원한데, 말이 계속 귀에 남았다.`,`${b[1]}叹了口气：“这样下去，两边都会丢。”心里轻松了些，可这话一直在耳边。`]}]:[]),
      {t:[`${O[0]}에게 "이제 그만하자"고 말한다`,`对${O[1]}说：“到此为止吧。”`],fx:{hp:-1},rel:{[o]:-2},run:endIt,r:['답장이 오기까지 한 시간이 걸렸다. "…알았어." 그것뿐이었다. 오랜만에 푹 잤다.','等了一个小时才收到回复：“……知道了。”仅此而已。你很久没睡得这么沉。']},
      {t:[`${P[0]}에게 모든 걸 말하기로 마음먹는다`,`下决心把一切告诉${P[1]}`],fx:{bond:-1,hp:-1},rel:{[p]:-2,[o]:-1},run:x=>{endIt(x);bump(x,3)},r:['말하는 데 십 분, 침묵은 훨씬 길었다. 어떻게 끝나든 더는 숨기지 않아도 된다.','说出来只用了十分钟，沉默却长得多。无论结局如何，你不必再瞒了。']}]}});
  [carryEv,scare,anx].forEach(e=>MODERN.daily.push(e));
})();

/* 동거·공동생활 중 연인의 경제 상황에서 파생되는 관계 이벤트 */
(()=>{
 const partnerNow=s=>s&&(s.spouse||s.fiance||curP(s));
 const record=s=>s?.modernLife?.partnerHousehold;
 const ready=s=>s?.g==='modern'&&STAGE(s)==='ad'&&s.modernLife?.started&&sharedPartnerHousehold(s,s.modernLife)&&record(s)&&record(s).personId===partnerNow(s);
 const name=s=>NM(s,partnerNow(s));
 MODERN.inter=MODERN.inter||[];
 MODERN.inter.push(
  EV('ml_partner_income_growth',2015,2024,s=>ready(s)&&record(s).months>=3&&record(s).lastIncome>=10500&&!record(s).events?.incomeGrowth,s=>{
   const p=partnerNow(s),n=name(s),ph=record(s);ph.events=ph.events||{};ph.events.incomeGrowth=true;
   return{kl:['共同生活 · 收入变化','공동생활 · 소득의 변화'],t:['연인의 월급이 달라진 날','伴侣收入增加的日子'],
    h:['직업과 경력이 쌓이면서 연인의 소득에도 변화가 생겼다. 하지만 소득이 늘었다고 두 사람의 생활 방식까지 저절로 정해지는 것은 아니다.','随着职业发展，伴侣的收入也发生了变化。但收入增加，并不意味着两个人的生活方式会自动改变。'],
    x:[[n[0]+josa(n[0],'가')+' 급여 명세서를 보다가 웃었다. 이번 달 수입이 꽤 늘었다고 한다. '+n[0]+josa(n[0],'는')+' 그 돈을 어떻게 쓸지 아직 정하지 않았지만, 한결 여유로운 표정이었다.',n[1]+'看着工资单笑了起来。这个月的收入增加了不少。'+n[1]+'还没决定怎么安排这笔钱，但神情明显轻松了许多。']],
    c:[
     {t:['고생한 만큼 좋은 일이 생겼다며 진심으로 축하한다','真心祝贺对方，告诉对方这是辛苦后的收获'],fx:{bond:2},rel:{[p]:2},r:['두 사람은 좋아하는 음식을 먹으며 작은 축하를 했다. 소득의 변화가 함께 기뻐할 일이 되었다.','你们吃了喜欢的食物，简单庆祝了一下。收入的变化也成了可以一起高兴的事。']},
     {t:['앞으로의 생활에서 서로 원하는 것을 이야기한다','聊聊今后各自期待的生活'],fx:{bond:1,dream:1},rel:{[p]:1},r:['돈을 어떻게 쓸지 정하기보다 서로 어떤 생활을 원하는지 먼저 나눴다.','你们没有急着决定钱怎么花，而是先聊起彼此期待怎样的生活。']},
     {t:['당장 계획을 세우기보다 지금의 여유를 함께 누린다','不急着制定计划，先享受眼前的宽裕'],fx:{hp:1,bond:1},rel:{[p]:1},r:['평소보다 조금 좋은 저녁을 먹었다. 거창한 계획이 없어도 충분히 기분 좋은 밤이었다.','你们吃了一顿比平时稍好的晚餐。即使没有宏大的计划，这也是愉快的一晚。']}
    ]};
  }),
  EV('ml_partner_spending_habit',2015,2024,s=>ready(s)&&record(s).months>=3&&record(s).lastIncome>0&&record(s).lastPersonalExpense/record(s).lastIncome>=.74&&record(s).wallet<2500&&!record(s).events?.spending,s=>{
   const p=partnerNow(s),n=name(s),ph=record(s);ph.events=ph.events||{};ph.events.spending=true;
   return{kl:['共同生活 · 消费习惯','공동생활 · 소비 습관'],t:['택배 상자가 쌓인 현관','玄关堆起的快递箱'],
    h:['함께 살다 보면 각자 돈을 쓰는 방식이 자연스럽게 드러난다. 소비 습관은 단순히 옳고 그름의 문제가 아니라, 무엇에 만족과 안정을 느끼는지와도 이어져 있다.','共同生活后，彼此的消费习惯会逐渐显现。消费方式不只是对错问题，也与一个人从什么事情中获得满足和安全感有关。'],
    x:[[ '현관 한쪽에 택배 상자가 몇 개 놓여 있었다. '+n[0]+josa(n[0],'는')+' 업무에 필요한 물건과 좋아하는 취미 용품을 샀다고 설명했다. 최근 개인 소비가 늘어난 것도 사실이었다.','玄关一角放着几个快递箱。'+n[1]+'解释说，买的是工作需要的东西和喜欢的兴趣用品。最近个人消费确实增加了。']],
    c:[
     {t:['무엇이 필요했고 무엇이 즐거웠는지 먼저 들어 본다','先听听哪些是必需品，哪些带来了快乐'],fx:{bond:2},rel:{[p]:2},r:['상대는 자신이 돈을 쓰는 이유를 차분히 설명했다. 판단보다 이해가 먼저라는 걸 알게 됐다.','对方平静地解释了花钱的理由。你意识到，比起评判，理解更重要。']},
     {t:['공동생활비와 개인 소비의 경계만 확인한다','只确认共同生活费与个人消费的界限'],fx:{bond:1},rel:{[p]:1},r:['각자 자유롭게 쓸 돈과 함께 책임질 비용을 구분하자 불필요한 오해가 줄었다.','区分各自可以自由支配的钱和共同承担的费用后，不必要的误会减少了。']},
     {t:['소비를 탓하지 않고 다음 달 생활 계획을 함께 살펴본다','不责怪消费习惯，一起看看下个月的生活安排'],fx:{dream:1,bond:1},rel:{[p]:1},r:['누가 더 많이 썼는지 따지기보다 앞으로의 생활을 어떻게 꾸릴지 이야기했다.','你们没有计较谁花得更多，而是讨论今后如何安排共同生活。']}
    ]};
  }),
  EV('ml_partner_savings_milestone',2016,2024,s=>ready(s)&&record(s).months>=4&&record(s).wallet>=9000&&!record(s).events?.savingsMilestone,s=>{
   const p=partnerNow(s),n=name(s),ph=record(s);ph.events=ph.events||{};ph.events.savingsMilestone=true;
   return{kl:['共同生活 · 储蓄','공동생활 · 저축'],t:['연인이 모아 둔 비상금','伴侣攒下的应急储蓄'],
    h:['꾸준히 일하고 소비를 조절한 결과, 연인에게도 자신만의 여유 자금이 생겼다. 각자의 저축은 개인의 안전망이면서 함께 살아갈 때 서로를 안심시키는 기반이 될 수 있다.','持续工作并调整消费后，伴侣也攒下了一笔个人余钱。个人储蓄既是自己的安全网，也能成为共同生活时彼此安心的基础。'],
    x:[[n[0]+josa(n[0],'가')+' 통장 잔액을 보여 주었다. 예상보다 꽤 많은 돈이 모여 있었다. '+n[0]+josa(n[0],'는')+' 이 돈을 당장 쓰기보다 혹시 모를 상황에 대비해 두고 싶다고 했다.',n[1]+'给你看了账户余额。里面攒下的钱比预想的多。'+n[1]+'说，比起马上花掉，更想把这笔钱留作应急。']],
    c:[
     {t:['스스로 만든 안전망이라며 응원한다','鼓励对方，说这是靠自己建立的安全感'],fx:{bond:2},rel:{[p]:2},r:['연인은 안도한 듯 웃었다. 서로의 경제적 독립을 존중하는 일이 관계에도 도움이 됐다.','伴侣安心地笑了。尊重彼此的经济独立，也让关系更加稳固。']},
     {t:['언젠가 함께하고 싶은 경험을 이야기한다','聊聊以后想一起体验的事情'],fx:{bond:1,dream:1},rel:{[p]:1},r:['당장 돈을 합치지는 않았지만 함께 꾸릴 미래에 대해 조금 더 구체적으로 이야기했다.','你们没有立刻合并资金，却更具体地聊起了想共同创造的未来。']},
     {t:['비상금은 각자 관리하는 편이 좋다고 말한다','表示应急储蓄最好仍由各自管理'],fx:{bond:1},rel:{[p]:1},r:['각자의 돈을 존중하면서도 공동생활의 책임은 함께 나누기로 했다.','你们决定尊重各自的储蓄，同时共同承担生活责任。']}
    ]};
  }),
  EV('ml_partner_income_instability',2015,2024,s=>ready(s)&&record(s).months>=3&&(record(s).lastIncome<3500||record(s).sharedArrears>=1800)&&!record(s).events?.incomeInstability,s=>{
   const p=partnerNow(s),n=name(s),ph=record(s);ph.events=ph.events||{};ph.events.incomeInstability=true;
   return{kl:['共同生活 · 工作压力','공동생활 · 일과 소득의 불안'],t:['평소보다 무거운 퇴근길','比平时更沉重的下班路'],
    h:['프리랜서의 수입 공백이나 직장의 불안정은 개인의 문제가 아니라 함께 사는 사람의 생활 리듬에도 영향을 준다. 이럴 때는 상대를 몰아붙이기보다 상황과 감정을 먼저 살피는 대화가 필요하다.','自由职业收入中断或工作不稳定，不只影响个人，也会影响共同生活的节奏。这时，比起责备，更需要先了解对方的处境和感受。'],
    x:[[n[0]+josa(n[0],'가')+' 요즘 일이 예전 같지 않다고 털어놓았다. 이번 달 수입도 줄었고, 공동생활비 분담을 제때 채우지 못한 것이 마음에 걸린다고 했다.',n[1]+'坦言最近工作不如从前。这个月收入也减少了，没能按时承担共同生活费用让'+n[1]+'很介意。']],
    c:[
     {t:['당장 해결책을 요구하지 않고 이야기를 들어 준다','不急着要求解决办法，先认真倾听'],fx:{bond:2,hp:1},rel:{[p]:2},r:['상대는 한참 이야기를 한 뒤 조금 편안해졌다. 당장 답을 찾지 못해도 혼자가 아니라는 사실이 힘이 되었다.','对方说了很久，终于放松了一些。即使暂时找不到答案，知道自己并非独自面对，也成了力量。']},
     {t:['상황이 나아질 때까지 공동생활의 우선순위를 함께 살핀다','在情况好转前，一起梳理共同生活的优先事项'],fx:{bond:1,dream:1},rel:{[p]:1},r:['두 사람은 꼭 필요한 비용과 미뤄도 되는 일을 구분했다. 누구 한 사람에게 책임을 몰아주지 않기로 했다.','你们区分了必要开支和可以暂缓的事项，也决定不把责任全部压在一个人身上。']},
     {t:['일에 대한 부담을 잠시 내려놓고 함께 쉬는 시간을 만든다','暂时放下工作的压力，安排一段共同休息的时间'],fx:{bond:1,hp:1},rel:{[p]:1},r:['짧은 산책을 하며 일 이야기를 잠시 멈췄다. 숨을 돌린 뒤 다시 생각해 보기로 했다.','你们短暂散步，暂时不谈工作。决定先喘口气，再重新考虑接下来的事。']}
    ]};
  }),

  EV('ml_partner_shared_arrears_talk',2015,2024,s=>{
   const ph=record(s),unstable=ph&&(ph.lastIncome<3500||ph.events?.incomeInstability||ph.occupation&&/프리랜서|자영업/.test(ph.occupation));
   return ready(s)&&ph&&(unstable?(ph.arrearsMonths>=2&&ph.sharedArrears>=1200):(ph.arrearsMonths>=3&&ph.sharedArrears>=2000))&&!ph.events?.arrearsTalk;
  },s=>{
   const p=partnerNow(s),n=name(s),ph=record(s),l=s.modernLife;ph.events=ph.events||{};ph.events.arrearsTalk=true;
   const debt=Math.max(0,Number(ph.sharedArrears)||0),share=Math.max(25,Math.min(70,Math.round((Number(ph.lastIncome)||0)/Math.max(1,(Number(ph.lastIncome)||0)+(Number(l.lastIncome)||0))*100)));
   return{kl:['共同生活 · 费用分担','공동생활 · 생활비 분담'],t:['쌓여 가는 공동생활비','不断累积的共同生活费'],
    h:['共同生活费由双方共同承担，但收入、个人消费和工作稳定性会影响实际分担能力。比起把欠款简单归咎于某一方，更重要的是确认账目、重新协商比例。','공동생활비는 함께 책임지는 비용이지만 소득과 개인 소비, 직업 안정성에 따라 실제 부담 능력은 달라진다. 미납을 한쪽의 탓으로만 돌리기보다 내역을 확인하고 분담 방식을 다시 합의할 필요가 있다.'],
    x:[[n[0]+josa(n[0],'가')+' 공동생활비 정산 내역을 조심스럽게 꺼냈다. 미납액은 '+debt.toLocaleString('ko-KR')+'위안까지 쌓였다. '+n[0]+josa(n[0],'는')+' 일부러 피한 것은 아니라며, 최근 생활비를 어떻게 나눠야 할지 모르겠다고 말했다.',n[1]+'小心翼翼地拿出共同生活费的结算记录。欠款已经累积到'+debt.toLocaleString('zh-CN')+'元。'+n[1]+'说并非故意拖欠，只是不知道最近该怎么分担生活开支。']],
    c:[
     {t:['내가 미납액을 대신 내고 이번 달은 정리한다','由我先补上欠款，把这个月的账结清'],if:x=>(Number(x.cash)||0)>=debt,fx:{bond:-1},rel:{[p]:1},run:x=>{const q=record(x);x.cash=Math.max(0,(Number(x.cash)||0)-debt);q.sharedArrears=0;q.arrearsMonths=0;q.playerAdvanceDebt=(Number(q.playerAdvanceDebt)||0)+debt;if(typeof syncMoney==='function')syncMoney(x)},r:['당장의 미납은 사라졌다. '+n[0]+josa(n[0],'는')+' 고맙다고 했지만, 당신은 이 돈을 언제 어떻게 돌려받을지 마음 한구석에 남았다.','欠款暂时清零了。'+n[1]+'向你道谢，但你心里仍惦记着这笔钱以后该如何处理。']},
     {t:['각자의 소득에 맞춰 분담 비율을 다시 정한다','按双方收入重新协商分担比例'],fx:{bond:1},rel:{[p]:1},run:x=>{const q=record(x),ll=x.modernLife;q.shareRateOverride=Math.max(25,Math.min(70,Math.round((Number(q.lastIncome)||0)/Math.max(1,(Number(q.lastIncome)||0)+(Number(ll.lastIncome)||0))*100)));q.neglectMonths=0},r:['두 사람은 월급과 고정 지출을 펼쳐 놓고 분담 비율을 다시 정했다. 한쪽이 무리하지 않는 선에서 미납부터 천천히 줄이기로 했다.','你们摊开工资和固定开支，重新商定了分担比例。先在不让任何一方勉强的范围内，慢慢减少欠款。']},
     {t:['가계부를 함께 공개하고 한 달 동안 소비를 조정한다','一起公开账目，并在一个月内调整消费'],fx:{bond:1},rel:{[p]:2},run:x=>{const q=record(x);q.nextPersonalSpendMultiplier=.78;q.ledgerAgreementUntil=(Number(x.anc)||0)+1},r:['서로의 지출 내역을 확인하자 오해가 줄었다. 한 달 동안 불필요한 개인 소비를 줄이고 공동생활비를 먼저 채우기로 했다.','看过彼此的支出记录后，误会减少了。你们决定一个月内减少非必要的个人消费，优先补足共同生活费。']},
     {t:['당분간 따로 살고 생활비 통장을 분리한다','暂时分开居住，分开管理生活费'],fx:{bond:-1},run:x=>{const ll=x.modernLife;ll.coupleHousingStyle='separate';if(String(ll.housing||'').startsWith('couple'))ll.housing='studio';const q=record(x);q.events.separate=true},r:['두 사람은 당분간 각자 생활하기로 했다. 공동생활비 정산은 멈췄지만, 관계를 어떻게 이어 갈지는 다시 이야기해야 한다.','你们决定暂时分开生活。共同生活费结算停止了，但关系要如何继续，还需要重新讨论。']},
     {t:['지금은 문제를 꺼내지 않고 넘어간다','暂时不提这件事，就这样过去'],fx:{bond:-1},run:x=>{const q=record(x);q.neglectMonths=(Number(q.neglectMonths)||0)+1},r:['대화는 끝났지만 미납은 그대로 남았다. 서로 말하지 않은 불만도 조금씩 쌓이기 시작했다.','谈话结束了，欠款却原封不动。彼此没有说出口的不满，也开始一点点累积。']}
    ]};
  }),
  EV('ml_partner_shared_arrears_crisis',2015,2024,s=>ready(s)&&record(s).arrearsMonths>=6&&record(s).sharedArrears>=2000&&!record(s).events?.arrearsCrisis,s=>{
   const p=partnerNow(s),n=name(s),ph=record(s);ph.events=ph.events||{};ph.events.arrearsCrisis=true;
   return{kl:['共同生活 · 관계의 한계','공동생활 · 관계의 한계'],t:['더는 미룰 수 없는 생활비 문제','再也无法拖延的生活费问题'],
    h:['장기간 공동생활비 미납이 이어지면 돈의 문제가 신뢰와 책임의 문제로 번질 수 있다. 이 시점에서는 계속 함께 살지, 경제생활을 분리할지, 관계를 끝낼지 현실적으로 결정해야 한다.','长期拖欠共同生活费，金钱问题可能逐渐变成信任与责任问题。到了这一步，需要认真决定是否继续共同生活、分开经济，或结束关系。'],
    x:[[n[0]+josa(n[0],'가')+' 다시 정산 내역을 바라보았다. 미납은 여섯 달 넘게 이어졌고, 더는 다음 달로 미룰 수 없었다. “우리, 이 문제를 정말 해결할 수 있을까?”라는 질문에 쉽게 대답할 수 없었다.',n[1]+'再次看着结算记录。欠款已经持续了六个月以上，不能再拖到下个月了。“我们真的能解决这个问题吗？”面对这个问题，你一时答不上来。']],
    c:[
     {t:['마지막으로 분담 계획을 세우고 함께 해결한다','最后一次制定分担计划，一起解决问题'],fx:{bond:1},rel:{[p]:1},run:x=>{const q=record(x);q.shareRateOverride=Math.max(25,Math.min(70,Math.round((Number(q.lastIncome)||0)/Math.max(1,(Number(q.lastIncome)||0)+(Number(x.modernLife.lastIncome)||0))*100)));q.nextPersonalSpendMultiplier=.72;q.neglectMonths=0;q.events.crisisResolved=true},r:['두 사람은 미납을 한 번에 해결할 수 없다는 사실을 인정했다. 대신 매달 갚을 금액과 생활비 우선순위를 정하고, 이번에는 약속을 기록으로 남겼다.','你们承认欠款无法一次解决，于是确定每月补缴金额和生活费优先顺序，并把这次约定认真记录下来。']},
     {t:['공동생활비를 완전히 분리하고 별거한다','彻底分开共同生活费，开始分居'],fx:{bond:-1},run:x=>{const ll=x.modernLife;ll.coupleHousingStyle='separate';if(String(ll.housing||'').startsWith('couple'))ll.housing='studio';const q=record(x);q.events.separate=true},r:['두 사람은 잠시 따로 살기로 했다. 생활비는 더 이상 섞이지 않으며, 관계도 다시 확인해야 하는 단계에 들어섰다.','你们暂时分开居住。生活费不再混在一起，关系也进入了需要重新确认的阶段。']},
     {t:['경제 문제가 서로의 인내를 바닥냈다, 이 관계를 끝낸다','经济问题已经耗尽彼此的耐心，结束这段关系'],fx:{bond:-2},run:x=>{if(typeof dropAll==='function')dropAll(x);const q=x.modernLife?.partnerHousehold;if(q){q.events.breakup=true;q.breakupReason='共同生活费长期拖欠与责任失衡'}},r:['더는 누가 옳고 그른지 따지지 않았다. 공동생활은 끝났고, 오랜 경제적 압박 끝에 관계도 막을 내렸다.','你们没有再争论谁对谁错。共同生活结束了，留下的是一段因长期经济压力而走到尽头的关系。']}
    ]};
  }),
  EV('ml_partner_spending_conflict',2015,2024,s=>{
   const ph=record(s),l=s?.modernLife;if(!ready(s)||!ph||ph.months<3||ph.events?.spendingConflict)return false;
   const partnerRate=Number(ph.lastIncome)>0?Number(ph.lastPersonalExpense)/Number(ph.lastIncome):0;
   const playerRate=Number(l.lastIncome)>0?Number(l.lastExpense)/Number(l.lastIncome):0;
   return (partnerRate>=.60&&partnerRate>=playerRate)||(playerRate>=.60&&playerRate>partnerRate);
  },s=>{
   const p=partnerNow(s),n=name(s),ph=record(s),l=s.modernLife;ph.events=ph.events||{};ph.events.spendingConflict=true;
   const partnerRate=Number(ph.lastIncome)>0?Number(ph.lastPersonalExpense)/Number(ph.lastIncome):0;
   const playerRate=Number(l.lastIncome)>0?Number(l.lastExpense)/Number(l.lastIncome):0;
   const partnerSpends=partnerRate>=playerRate;
   return{kl:['共同生活 · 消费观','공동생활 · 소비관'],t:['서로 다른 씀씀이','不同的消费习惯'],
    h:['个人消费达到收入的较高比例时，双方可能对储蓄、享受和共同责任产生不同期待。关键不是谁花得更多，而是消费是否影响了共同生活。','개인 소비가 소득에서 차지하는 비율이 높아지면 저축과 삶의 만족, 공동 책임을 두고 기대가 달라질 수 있다. 중요한 것은 누가 더 많이 썼느냐가 아니라 그 소비가 공동생활에 영향을 주는지 함께 확인하는 일이다.'],
    x:[[partnerSpends?n[0]+'의 카드 명세서에는 개인 소비가 소득의 약 '+Math.round(partnerRate*100)+'%를 차지하고 있었다. 당신의 월간 지출도 적지 않았지만, 이번 달 공동생활비가 빠듯해진 이유를 함께 살펴볼 필요가 있었다.':'이번 달에는 당신의 월간 지출이 소득의 약 '+Math.round(playerRate*100)+'%까지 올라갔다. '+n[0]+josa(n[0],'는')+' 자신도 생활비를 보태고 있는데, 함께 모을 돈이 남지 않는 것 같다고 조심스럽게 말했다.',partnerSpends?'伴侣的账单显示，个人消费约占收入的'+Math.round(partnerRate*100)+'%。你的月度支出也不少，但你们需要一起看看共同生活费为何变得紧张。':'这个月，你的月度支出约占收入的'+Math.round(playerRate*100)+'%。伴侣委婉地说，自己也在承担生活费，却似乎总是存不下共同的钱。']],
    c:[
     {t:['서로의 소비 내역을 공개하고 기준을 함께 정한다','公开彼此的消费记录，一起制定标准'],fx:{bond:1},rel:{[p]:2},run:x=>{const q=record(x);q.nextPersonalSpendMultiplier=.82;q.ledgerAgreementUntil=(Number(x.anc)||0)+1},r:['필요한 지출과 줄일 수 있는 지출을 나누자 대화가 한결 차분해졌다. 한 달 동안 합의한 기준을 지켜 보기로 했다.','区分必要支出和可以减少的支出后，谈话平静了许多。你们决定先试着遵守一个月的共同标准。']},
     {t:['각자 자유롭게 쓸 개인 예산을 정한다','分别设定各自可以自由支配的个人预算'],fx:{bond:1},rel:{[p]:1},run:x=>{const q=record(x);q.personalBudgetAgreement=true},r:['공동생활비와 개인 용돈을 구분했다. 서로의 취향을 통제하지 않으면서도 책임질 비용은 지킬 수 있게 됐다.','你们把共同生活费和个人零用钱区分开来，既不控制彼此的喜好，也能守住共同责任。']},
     {t:['지금은 서로의 소비 방식을 존중하고 더 지켜본다','暂时尊重彼此的消费方式，再观察一段时间'],fx:{bond:-1},r:['대화는 일단 멈췄다. 하지만 다음 달에도 같은 문제가 생기면 다시 이야기해야 할 것이다.','谈话暂时停了下来。如果下个月仍出现同样的问题，你们还得重新讨论。']}
    ]};
  }),
  EV('ml_partner_hidden_spending',2016,2024,s=>ready(s)&&record(s).months>=4&&record(s).sharedArrears>=1000&&record(s).lastIncome>0&&record(s).lastPersonalExpense/record(s).lastIncome>=.75&&!record(s).events?.hiddenSpending,s=>{
   const p=partnerNow(s),n=name(s),ph=record(s);ph.events=ph.events||{};ph.events.hiddenSpending=true;
   return{kl:['共同生活 · 숨겨진 지출','공동생활 · 숨겨진 지출'],t:['설명되지 않은 결제 내역','说不清的消费记录'],
    h:['共同生活费出现欠款时，账单中无法解释的支出容易引发怀疑。但高额消费不一定意味着背叛，也可能与家人支援、债务偿还或个人隐私有关。','공동생활비가 밀린 상황에서 설명되지 않는 지출을 발견하면 의심이 생길 수 있다. 하지만 큰 소비가 반드시 배신을 뜻하는 것은 아니다. 가족 지원이나 빚 상환, 개인적인 사정일 수도 있다.'],
    x:[[n[0]+'의 지출 내역을 함께 확인하다가 공동생활비와 별도로 빠져나간 결제를 발견했다. 금액은 작지 않았지만, 어디에 쓴 돈인지는 아직 알 수 없었다.',n[1]+'一起查看支出记录时，你发现一笔没有计入共同生活费的付款。金额不小，但还不知道钱花在了哪里。']],
    c:[
     {t:['추궁하기 전에 어떤 사정이 있었는지 차분히 묻는다','不急着追问，先平静地询问原因'],fx:{bond:1},rel:{[p]:1},run:x=>{const q=record(x);q.hiddenSpendHandled='talk';q.nextPersonalSpendMultiplier=.9},r:['상대는 가족에게 보낸 돈과 개인적인 사정을 설명했다. 모두를 당장 공개할 수는 없지만, 공동생활비에 영향을 주는 부분은 함께 조정하기로 했다.','对方解释了给家人的汇款和个人情况。虽然无法立刻公开一切，但你们决定共同调整影响生活费的部分。']},
     {t:['공동생활비에 영향을 주는 지출만 합의 대상으로 삼는다','只把影响共同生活费的支出列入协商范围'],fx:{bond:1},rel:{[p]:1},run:x=>{const q=record(x);q.hiddenSpendHandled='boundary'},r:['서로의 사생활을 모두 들여다보지는 않기로 했다. 대신 함께 책임지는 비용만큼은 숨기지 않기로 약속했다.','你们决定不窥探彼此的全部隐私，但约定不隐瞒共同承担的费用。']},
     {t:['설명을 피하는 태도까지 포함해 신뢰 문제로 받아들인다','把回避解释的态度也视为信任问题'],fx:{bond:-1},rel:{[p]:-1},r:['돈보다 설명을 피했다는 사실이 더 오래 마음에 남았다. 이후에는 작은 지출에도 서로 예민해질 수 있다.','比起钱本身，对方回避解释的态度更让你介意。此后，你们可能会对小额支出也变得敏感。']}
    ]};
  })

 );
})();

/* 장거리 연애 기한: 처음 1년, 연장은 한 번뿐이라 최대 2년까지 */
(()=>{
  const yr=s=>+((s.D.scenes[s.i]||{}).y||0);
  /* 연인이 가는 도시: 8개 도시 중, 주인공의 현재 거주지에서 먼 곳(가장 먼 3곳 중 하나) */
  const LDR_CITIES=[
    {id:'bj',n:['베이징','北京'],x:116.4,y:39.9},{id:'sh',n:['상하이','上海'],x:121.5,y:31.2},
    {id:'sz',n:['선전','深圳'],x:114.1,y:22.5},{id:'gz',n:['광저우','广州'],x:113.3,y:23.1},
    {id:'hz',n:['항저우','杭州'],x:120.2,y:30.3},{id:'cd',n:['청두','成都'],x:104.1,y:30.7},
    {id:'wh',n:['우한','武汉'],x:114.3,y:30.6},{id:'nj',n:['난징','南京'],x:118.8,y:32.1}];
  const pickLdrCity=s=>{
    const cur=(typeof residentCity==='function'?residentCity(s).id:'bj');
    let base=LDR_CITIES.find(c=>c.id===cur);
    if(!base){const o=s.p&&s.p.o;base=LDR_CITIES.find(c=>c.id==={sh:'sh',bj:'bj',gd:'gz',zj:'hz',sc:'cd',ne:'bj',sd:'nj',west:'cd'}[o])||LDR_CITIES[0]}
    const far=LDR_CITIES.filter(c=>c.id!==base.id&&Math.hypot((c.x-base.x)*Math.cos(base.y*Math.PI/180),c.y-base.y)>=1.5)
      .sort((a,b)=>Math.hypot((b.x-base.x)*.85,b.y-base.y)-Math.hypot((a.x-base.x)*.85,a.y-base.y)).slice(0,3);
    const c=far[Math.floor(Math.random()*far.length)]||LDR_CITIES.find(x=>x.id!==base.id);
    return{id:c.id,n:c.n,for:s.ldr};
  };
  /* 먼 도시로 이주하면(연인의 도시·결혼 후 도시) 회사와 협의가 필요하다. 가까운 거리(약 400km 이내, 고속철 통근권)는 제외 */
  const XY={bj:[116.4,39.9],sh:[121.5,31.2],sz:[114.1,22.5],gz:[113.3,23.1],hz:[120.2,30.3],cd:[104.1,30.7],wh:[114.3,30.6],nj:[118.8,32.1]};
  const kmBetween=(a,b)=>{if(!XY[a]||!XY[b])return 9999;const R=6371,d=Math.PI/180,[x1,y1]=XY[a],[x2,y2]=XY[b],h=Math.sin((y2-y1)*d/2)**2+Math.cos(y1*d)*Math.cos(y2*d)*Math.sin((x2-x1)*d/2)**2;return 2*R*Math.asin(Math.sqrt(h))};
  const RELOC_ID='BJ_reloc_company';
  window.relocQueue=(s,to)=>{
    const l=s&&s.modernLife;if(!l||!to||!to.id)return;
    if(!['employed','contract'].includes(l.jobStatus))return;
    const from=residentCity(s);if(from.id===to.id||kmBetween(from.id,to.id)<400)return;
    l.relocPending={from:{id:from.id,n:from.n},to:{id:to.id,n:to.n},yr:yr(s)};
    if(s.fired)s.fired.delete(RELOC_ID);
  };
  const RELOC_EV=()=>EV(RELOC_ID,2010,2024,s=>{const l=s.modernLife;return s.g==='modern'&&!!l&&!!l.relocPending&&!l.relocNote&&['employed','contract'].includes(l.jobStatus)&&yr(s)-l.relocPending.yr<=1},s=>{
    const l=s.modernLife,rp=l.relocPending,sal=Number(l.salary)||0,rich=(s.cash||0)>=30000,
      ab=Math.min(.3,(l.skill||0)*.02+(l.experience||0)*.01),
      off=Math.round(sal/100)*100,
      fall=x=>{const L=x.modernLife;L.relocPending=null;L.jobStatus='unemployed';L.salary=0;L.career=rp.to.n[0]+' 구직 중';L.stress=Math.min(20,(L.stress||0)+1);x.cash=(x.cash||0)+off};
    const c=[
     {t:['재택·원격 근무로 전환하고 꼭 필요할 때만 출장 가는 조건으로 협의한다','申请改为远程办公，只在必要时出差'],fx:{bond:1},
      run:x=>{x._rr=Math.random()<.40+ab;const L=x.modernLife;if(x._rr){L.relocPending=null;L.salary=Math.round(sal*.92/100)*100;L.stress=Math.min(20,(L.stress||0)+1)}else fall(x)},
      r:x=>x._rr?[`팀장은 한참 고민하더니 "시범으로 석 달 해 보죠"라고 했다. 재택 조건으로 월급이 8% 조정됐고, ${rp.to.n[0]}에서 화상 회의로 출근하는 생활이 시작됐다.`,`组长考虑了很久，说：“先试三个月吧。”远程办公的条件下月薪调减了8%，你开始在${rp.to.n[1]}用视频会议“上班”。`]
       :[`"팀 특성상 원격은 어렵습니다." 협의는 받아들여지지 않았다. 퇴직 정산으로 한 달치 월급을 받고 ${rp.to.n[0]}에서 새 일자리를 찾기로 했다.`,`“团队性质不适合远程。”协商没有通过。你领到一个月的离职结算，决定在${rp.to.n[1]}重新找工作。`]},
     {t:['회사에 현지 지사로의 전근(내부 이동)을 신청한다','向公司申请调往当地分公司（内部调动）'],fx:{money:-1,cash:s=>modernPrice(s,-2500,'services')},
      run:x=>{x._rr=Math.random()<.50+ab;const L=x.modernLife;if(x._rr){L.relocPending=null;L.career=(L.career||'')+' · '+rp.to.n[0]+' 근무';L.stress=Math.min(20,(L.stress||0)+1)}else fall(x)},
      r:x=>x._rr?[`인사팀이 ${rp.to.n[0]} 거점 사무소의 빈자리를 알려 줬다. 직급과 월급은 그대로, 이사 비용만 직접 부담하기로 했다.`,`人事告诉你${rp.to.n[1]}办事处正好有空缺。职级和月薪不变，只是搬家费用要自己出。`]
       :[`"그 도시에는 우리 사무소가 없어서요." 전근은 무산됐다. 퇴직 정산으로 한 달치 월급을 받고 ${rp.to.n[0]}에서 구직을 시작했다.`,`“我们在那座城市没有办事处。”调动落空了。你领到一个月的离职结算，开始在${rp.to.n[1]}找工作。`]},
     {t:['인수인계를 마치고 퇴사한 뒤 현지에서 새 직장을 구한다','做完交接后离职，到当地重新找工作'],fx:{hp:1},
      run:x=>{fall(x)},
      r:[`인수인계에 3주가 걸렸다. 퇴직 정산으로 한 달치 월급을 받았고, ${rp.to.n[0]}에서 구직을 시작했다. 빈 책상을 정리하는 날 마음이 조금 허전했다.`,`交接花了三周。你领到一个月的离职结算，开始在${rp.to.n[1]}求职。收拾空工位那天，心里有点空落落的。`]}
    ];
    if(rich)c.push({t:['저축으로 이사·정착 비용과 구직 기간 생활비를 감당하고, 서두르지 않고 맞는 회사를 찾는다 · 6,000위안','用积蓄支付搬家安置和求职期间的生活费，不着急，慢慢找合适的公司 · 6000元'],fx:{dream:1,cash:s=>modernPrice(s,-6000,'services')},
      run:x=>{fall(x);const L=x.modernLife;L.stress=Math.max(0,(L.stress||0)-2)},
      r:[`여유 자금이 있어서 급하게 이력서를 뿌리지 않아도 됐다. ${rp.to.n[0]}에서 동네부터 익히며 조건이 맞는 회사를 천천히 찾기로 했다.`,`手头有积蓄，不必慌着海投简历。你打算先在${rp.to.n[1]}熟悉环境，再慢慢挑条件合适的公司。`]});
    return{k:'event',kl:['职场 · 搬迁协商','직장 · 이주와 회사 협의'],t:['이사 전에 회사와 먼저 협의한다','搬家之前，先和公司谈'],
      h:['다른 도시로 옮기면 출퇴근이 불가능해지므로 재택 전환, 사내 전근, 퇴사 후 재취업 중 하나를 회사와 협의해야 한다. 협의 결과는 업무 능력과 경력, 팀 사정에 따라 달라진다.','搬到另一座城市后无法通勤，需要和公司协商远程办公、内部调动或离职后重新求职。结果取决于工作能力、资历和团队情况。'],
      x:[[`${rp.from.n[0]}에서 ${rp.to.n[0]}로 생활 기반을 옮기게 됐다. 가까운 거리가 아니라서 지금 회사를 그대로 다닐 수는 없다. 팀장과 면담 일정을 잡았다.`,`生活要从${rp.from.n[1]}搬到${rp.to.n[1]}了。距离不近，没法再继续在现在的公司通勤。你约了组长面谈。`]],
      c};
  });
  window.ldrCityOf=s=>(s&&s.ldr&&s.ldr===curP(s)&&s.ldrCity)?s.ldrCity.n:null;
  window.ldrTick=s=>{
    if(!s||!s.D)return;
    if(s.D.inter&&!s.D.inter.some(e=>e.id==='ml_ldr_term1'))s.D.inter.unshift(...LDR_EV());
    if(s.D.inter&&!s.D.inter.some(e=>e.id===RELOC_ID))s.D.inter.unshift(RELOC_EV());
    if(!s.ldr){s.ldrY=null;s.ldrP=null;s.ldrExt=0;s.ldrCity=null;return}
    if(s.ldrP!==s.ldr||s.ldrY==null){s.ldrP=s.ldr;s.ldrY=yr(s);s.ldrExt=0;s.fired.delete('ml_ldr_term1');s.fired.delete('ml_ldr_term2');
      if(!(s.ldrCity&&s.ldrCity.for===s.ldr))s.ldrCity=pickLdrCity(s)}
    else if(!s.ldrCity)s.ldrCity=pickLdrCity(s);
  };
  const live=s=>!!s.ldr&&s.ldr===curP(s)&&isM(s,s.ldr)&&s.ldrY!=null;
  const mk=last=>s=>{
    const p=s.ldr,N=NM(s,p),years=yr(s)-s.ldrY;
    const CT=(s.ldrCity&&s.ldrCity.n)||['연인의 도시','恋人的城市'];
    const intro=last
      ?[`${years}년째 장거리 연애. 처음 약속했던 기한을 한 번 미뤘고, 이번에는 더 미룰 수 없다. ${N[0]+josa(N[0],'와')} 마주 앉은 영상 통화 화면에서 누군가 먼저 말을 꺼냈다. "이제는 같은 도시에서 얼굴 보고 살든가, 아니면 솔직하게 정리하든가 하자."`,`异地恋已经第${years}年。当初约定的期限已经延过一次，这回不能再拖了。视频通话的两端，有人先开了口：“该在同一座城市见面生活了，要不就坦白地做个了结。”`]
      :[`${CT[0]}에 있는 ${N[0]+josa(N[0],"와")} 장거리 연애를 시작한 지 ${years}년. 정해 둔 기한이 다가왔다. 매주 주고받던 영상 통화에도 어느새 같은 질문이 끼어든다. "우리, 언제까지 이렇게 지낼까?"`,`和在${CT[1]}的${N[1]}异地恋已经${years}年，约定的期限到了。每周的视频通话里，不知不觉总会冒出同一个问题：“我们，还要这样多久？”`];
    const c=[
     {t:['내가 직장과 생활 기반을 옮겨 연인의 도시로 간다','我调整工作和生活，搬到恋人所在的城市'],fx:{money:-1,dream:-1,bond:2},rel:{[p]:3},run:x=>{const L=x.modernLife||(x.modernLife={}),to=x.ldrCity;if(to&&to.id){if(typeof relocQueue==='function')relocQueue(x,to);L.moveCityId=to.id;L.moveCity=to.n[0]}x.ldr=null;x.ldrY=null;x.ldrCity=null},r:['이삿짐을 싸는 날, 공항에서 기다리던 사람이 캐리어를 대신 받아 들었다. 처음으로 "다녀왔어"라고 말할 수 있는 집이 생겼다.','搬家那天，机场等你的人接过了你的行李箱。你终于有了一个可以说“我回来了”的家。']},
     {t:['연인이 내 도시로 오도록 함께 일자리를 알아본다','一起为恋人找来我所在城市的工作'],fx:{dream:1,bond:1},rel:{[p]:2},run:x=>{x.ldr=null;x.ldrY=null},r:['몇 달 동안 이력서와 면접 일정을 같이 챙겼다. 입사 확정 문자가 온 날, 서로의 화면에서 동시에 환호성이 터졌다.','你们花了好几个月一起改简历、排面试。录用短信来的那天，两边的屏幕里同时爆发出欢呼。']}];
    /* 연인이 해외(출국 이벤트)에 있으면 주인공이 해외로 이주할 수 없다. 이 게임은 중국 안의 삶이므로 연인이 귀국하는 방향만 제시한다 */
    if(s.ldrCity&&s.ldrCity.id==='abroad'){
      c[0]={t:['연인이 귀국하도록 설득하고, 두 사람이 함께 정착할 중국 도시를 새로 정한다','说服恋人回国，两个人重新选一座中国城市一起安顿'],fx:{money:-1,dream:0,bond:2},rel:{[p]:3},
        run:x=>{x.ldr=null;x.ldrY=null;x.ldrCity=null;x._cityFrom='move';x._follow='fut_city'},
        r:['귀국 항공권 날짜가 정해지자 통화 화면 너머의 표정이 달라졌다. 이제 어느 도시에서 새로 시작할지가 두 사람의 가장 큰 숙제가 되었다.','回国的航班日期定下来后，屏幕那头的神情不一样了。接下来最大的功课，是两个人在哪座城市重新开始。']};
      c[1]={t:['연인이 귀국해 내 도시에서 일할 수 있도록 함께 일자리를 알아본다','一起为恋人找回国后能在我所在城市工作的机会'],fx:{dream:1,bond:1},rel:{[p]:2},run:x=>{x.ldr=null;x.ldrY=null;x.ldrCity=null},
        r:['시차를 맞춰 가며 몇 달 동안 이력서와 화상 면접을 같이 준비했다. 귀국 후 입사 확정 소식이 온 날, 서로의 화면에서 동시에 환호성이 터졌다.','你们熬着时差，花了几个月一起改简历、约视频面试。回国后的录用消息来的那天，两边的屏幕里同时爆发出欢呼。']};
    }
    if(!last)c.push({t:['한 번만 더 기한을 미루고 1년 더 버텨 본다','再延一次期限，再坚持一年'],fx:{hp:-1,bond:1},rel:{[p]:0},run:x=>{x.ldrExt=1},r:['"정말 마지막이야." 두 사람은 달력에 새 날짜를 적었다. 두 번째 연장은 없다는 말도 함께 적었다.','“真的是最后一次了。”你们在日历上写下新的日期，也写下了“不再有第二次延期”。']});
    c.push({t:['이 거리는 더 이어 갈 수 없다고 말하고 관계를 정리한다','说这段距离已经走不下去，结束这段关系'],fx:{dream:1,hp:-1},rel:{[p]:-2},run:x=>{dropAll(x);x.ldrY=null},r:['통화 종료 버튼을 누르고도 한참 화면을 바라보았다. 서로를 미워해서가 아니라 거리가 이긴 것이었다.','挂断后你对着屏幕坐了很久。不是因为恨，而是距离赢了。']});
    return{k:'event',t:last?['마지막 기한','最后的期限']:['장거리 연애의 기한','异地恋的期限'],meet:[p],
      h:['장거리 연애는 기한이나 합칠 계획이 없으면 오래 이어지기 어렵다. 많은 커플이 1~2년 안에 한 도시로 모이거나 관계를 정리한다.','异地恋如果没有期限和团聚计划，很难长久。许多情侣会在一两年内搬到同一座城市，或者结束关系。'],
      x:[intro],c};
  };
  const LDR_EV=()=>[
    EV('ml_ldr_term1',2012,2024,s=>live(s)&&!s.ldrExt&&yr(s)-s.ldrY>=1,mk(false)),
    EV('ml_ldr_term2',2012,2024,s=>live(s)&&s.ldrExt===1&&yr(s)-s.ldrY>=2,mk(true))
  ];
})();

/* ───────── 결혼·임신을 결정한 뒤의 다음 단계는 일정 선택지에 반드시 올린다 ─────────
 * planner 의 force 를 쓴다. 고를지 말지는 플레이어가 정한다. 비용 문제로 미룬 결혼은 여섯 시기 뒤부터 다시 올린다. */
[['ml_family_wedding',s=>!s.modernLife.weddingDelayed||s.anc>=(s.modernLife.weddingDelayedAnc||0)+6],['ml_child_planning',()=>true],['BJ_pregnancy_confirmation',()=>true],['ml_marriage_registration',s=>!s.modernLife.regDeclined]]
 .forEach(([id,f])=>{const e=MODERN.daily.find(x=>x.id===id);if(e)e.force=s=>!!s.modernLife&&f(s)});
