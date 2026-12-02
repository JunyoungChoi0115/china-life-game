const CHINA_LIFE_EXPANSION = {
  // ==========================================================================
  // 0. 통합 관계·밸런스 엔진 헬퍼 (연인 6단계 · 비연애 7단계 · 호색한 출현/차단)
  // ==========================================================================
  rules: {
    syncPart2Status(S) {
      if (S.year === 2016 && S.lover) S.longTermLover = true;
    },

    updateRelStatus(S) {
      if (!S.lover) return;
      if (S.loverTrait === 'playboy' || S.blockSeriousRel) {
        S.relStatus = S.suspicion >= 3 ? 'estranged' : 'dating';
        return;
      }
      if (S.relStatus === 'married' || S.relStatus === 'unmarried_partner') return;
      if (S.suspicion >= 5) S.relStatus = 'estranged';
      else if ((S.year >= 2016 || S.part === 2) && S.loverFav >= 7) S.relStatus = 'cohabiting';
      else S.relStatus = 'dating';
    },

    getRelLabel(S, ver = 'modern') {
      const maps = {
        modern: { dating: '열애(热恋)', cohabiting: '생존 동맹(同居伴侣)', married: '백년가약(成婚)', estranged: '동상이몽(貌合神离)', unmarried_partner: '비혼 동반자(不婚伴侣)' },
        hist:   { dating: '연모(倾心)', cohabiting: '생사동맹(生死相托)', married: '정실 혼인(明媒正娶)', estranged: '원망의 정략혼(怨偶)', unmarried_partner: '강호의 지음(知己伴侣)' }
      };
      return (maps[ver] || maps.modern)[S.relStatus] || (ver === 'hist' ? '정인' : '연인');
    },

    getSocialState(role, fav = 0) {
      const tier = fav >= 8 ? 3 : fav >= 5 ? 2 : fav >= 2 ? 1 :
                   fav <= -8 ? -3 : fav <= -5 ? -2 : fav <= -2 ? -1 : 0;
      const map = {
        friend:   { '-3': '절교·원수(绝交)', '-2': '앙숙(怨家)', '-1': '서먹함(疏远)', '0': '안면(朋友)', '1': '호우(好友)', '2': '지우(挚友)', '3': '생사지교(生死之交)' },
        work:     { '-3': '숙적·배신자(宿敌)', '-2': '경쟁자(对手)', '-1': '경계(隔阂)', '0': '동기(同僚)', '1': '협력자(干将)', '2': '동지(盟友)', '3': '동반자(合伙人·股肱)' },
        neighbor: { '-3': '원수·밀고자(仇家)', '-2': '악연(恶邻)', '-1': '냉담(冷眼)', '0': '이웃(街坊)', '1': '정든 이웃(近邻)', '2': '핵심 인맥(乡党)', '3': '환난상휼(患难之交)' }
      };
      return { tier, label: (map[role] || map.friend)[String(tier)] };
    },

    startRomance(S, name, trait = 'normal') {
      S.lover = name;
      S.loverTrait = trait;
      S.relStatus = 'dating';
      S.blockSeriousRel = (trait === 'playboy');
      S.loverNeglectTurns = 0;
      S.romanceCycleCount = (S.romanceCycleCount || 0) + 1;
    },

    handleBreakup(S, actionType, eraTag = 'early_work') {
      if (!S.lover) return;
      const isVoluntary = actionType === 'breakup_voluntary';
      const isPlayboyFault = actionType === 'breakup_playboy_fault';
      S.exLover = S.lover;
      S.exEra = eraTag;
      S.exReason = isPlayboyFault ? 'playboy_fault' : (isVoluntary ? 'voluntary' : 'forced');
      if (isVoluntary) S.badBreakupCount = (S.badBreakupCount || 0) + 1;
      if (isPlayboyFault) S.ruinedByPlayboy = true;
      S.lover = null;
      S.loverTrait = null;
      S.blockSeriousRel = false;
      S.relStatus = null;
      S.longTermLover = false;
      S.loverNeglectTurns = 0;
    },

    isPlayboyMagnet(S) {
      const cycles = S.romanceCycleCount || 0;
      const breakups = S.badBreakupCount || 0;
      return cycles >= 2 || breakups >= 2 || (S.cheat || 0) >= 1;
    },

    getConfessionThreshold(S) {
      return ((S.badBreakupCount || 0) >= 2 || (S.cheat || 0) >= 2) ? 8 : 6;
    },
    canMarryPrestigious(S) {
      return (S.badBreakupCount || 0) < 2 && (S.cheat || 0) < 2 && S.loverTrait !== 'playboy';
    }
  },

  // ==========================================================================
  // 0-1. 메인 엔진 연결용 req / eff 파서 헬퍼 (suspicion 이상(>=) 판별 포함)
  // ==========================================================================
  parsers: {
    checkReq(S, req) {
      if (!req) return true;
      if (req.isPlayboyMagnet && !CHINA_LIFE_EXPANSION.rules.isPlayboyMagnet(S)) return false;
      if (req.loverTrait && S.loverTrait !== req.loverTrait) return false;
      if (req.notLoverTrait && S.loverTrait === req.notLoverTrait) return false;
      if (req.notBlockSeriousRel && S.blockSeriousRel) return false;
      if (req.notExReason && S.exReason === req.notExReason) return false;
      if (typeof req.suspicion === 'number' && (S.suspicion || 0) < req.suspicion) return false;
      if (typeof req.loverNeglectTurns === 'number' && (S.loverNeglectTurns || 0) < req.loverNeglectTurns) return false;
      return true;
    },
    applyEff(S, eff) {
      if (!eff) return;
      if (eff.setLover) CHINA_LIFE_EXPANSION.rules.startRomance(S, eff.setLover, eff.setLoverTrait || 'normal');
      if (eff.setLoverTrait) {
        S.loverTrait = eff.setLoverTrait;
        if (eff.setLoverTrait === 'playboy') S.blockSeriousRel = true;
      }
      if (eff.blockSeriousRel) S.blockSeriousRel = true;
      if (eff.metPlayboyForeshadow) S.metPlayboyForeshadow = true;
      if (eff.resetNeglect) S.loverNeglectTurns = 0;
      if (eff.action && eff.action.startsWith('breakup_')) {
        CHINA_LIFE_EXPANSION.rules.handleBreakup(S, eff.action);
      }
    }
  },

  // ==========================================================================
  // 1. 1부 -> 2부 전환 결산 (현대극 2015년 · 시대극 평성궁->장안 대칭)
  // ==========================================================================
  transition2015: {
    id: 'mod_trans_2015', ver: 'modern', year: 2015, type: 'chapter_break',
    title: '2015년 겨울, 서른의 문턱에서',
    text: '반지하 셋방에서 컵라면으로 버티던 20대가 저문다. 거리는 QR코드 결제(扫码支付)로 바뀌었고, 베이징의 스카이라인도 달라졌다. 지난 10년의 북표는 당신에게 무엇을 남겼는가?',
    branches: [
      { cond: 'dream>=7&&wit>=7', badge: '대기업(大厂) 핵심 팀장', text: '모바일 붐을 타고 주력 서비스 중추가 되었다. 높은 연봉과 스톡옵션을 쥐었지만, 지독한 996의 서막이다.', eff: { wealth: 2, fame: 1, hp: -1 } },
      { cond: 'hasLover&&loverFav>=7&&loverTrait!=="playboy"', badge: '동거 커플 · 생존 동맹', text: '{lover}와(과) 보증금을 모아 지상 원룸으로 이사했다. 이제 설렘을 넘어 결혼과 집이라는 현실의 파도를 넘어야 한다.', eff: { hp: 1, loverFav: 1 } },
      { cond: 'default', badge: '중소기업 실무자 · 현실의 기로', text: '베이징의 거센 파도 속에서 살아남았다. 서른 줄에 접어든 지금, 커리어 전환과 인생의 동반자를 고민할 때다.', eff: { wit: 1, hp: 1 } }
    ]
  },

  transitionTang: {
    id: 'hist_trans_changan', ver: 'hist', type: 'chapter_break',
    title: '평성궁의 붉은 담장을 뒤로하고, 천하의 도읍 장안으로',
    text: '엄격한 규율과 눈보라를 견뎌낸 평성궁의 세월이 저문다. 출궁 칙령과 함께 거대한 주작대로와 108방(坊)이 펼쳐진 세계 제일의 도읍 장안의 문이 열렸다. 지난 궁중 생활은 당신에게 어떤 길을 열어주었는가?',
    branches: [
      { cond: 'fav>=7&&wit>=7', badge: '상서성(尚书省) 추천 실무관', text: '궁중에서의 뛰어난 문필과 신임을 인정받아 장안 중앙 관아의 실무직으로 천거되었다. 화려한 관복을 입었으나, 이제부터는 피 튀기는 조정 파벌 싸움의 한복판이다.', eff: { fame: 2, wit: 1, life: -1 } },
      { cond: 'hasLover&&loverFav>=7&&loverTrait!=="playboy"', badge: '연인과 함께 연 장안의 터전', text: '{lover}와(과) 손을 맞잡고 궁문을 나섰다. 비록 높은 벼슬은 없으나 장안의 활기찬 저잣거리에서 두 사람만의 미래를 일구어 나갈 희망에 가슴이 뛴다.', eff: { life: 1, loverFav: 1, wealth: 1 } },
      { cond: 'default', badge: '서시(西市)의 자유인 · 입신양명의 기로', text: '궁중의 족쇄를 벗고 자유의 몸이 되어 장안의 인파 속으로 들어섰다. 과거 급제든 서역 상업이든, 이제 모든 것은 당신의 선택에 달려 있다.', eff: { wit: 1, life: 1 } }
    ]
  },

  // ==========================================================================
  // 2. 통합 본편 이벤트 풀 (총 59종 — 전수 검증 완료)
  // ==========================================================================
  events: [
    // ------------------------------------------------------------------------
    // [A] 1부(초반부) 사회·문화 밀도 보강 (현대 4종 · 시대 4종)
    // ------------------------------------------------------------------------
    {
      id: 'mod1_gaokao_choice', ver: 'modern', part: 1, yearMax: 2007, once: true,
      title: '6월의 가오카오(高考) 성적표와 베이징행 기차표',
      text: '천만 명의 수험생이 외나무다리를 건너는 중국 대학입시 가오카오가 끝났다. 부모님은 고향 성도(省会)의 안정적인 사범대·공무원 트랙을 권하지만, 당신의 시선은 베이징의 대학 모집 요강에 머물러 있다.',
      opts: [
        { t: '「더 큰 물에서 부딪쳐 볼래요.」 낡은 트렁크 하나를 끌고 베이징으로 상경한다', eff: { dream: 2, wit: 1, wealth: -1 }, res: '기차역 광장에 쏟아지는 인파 속에서 20년에 걸친 치열한 북표(北漂)의 첫발을 내디뎠다.' },
        { t: '부모님의 뜻에 따라 안정적인 기반을 다진 뒤 차근차근 기회를 노린다', eff: { hp: 1, wealth: 1, fame: 1 }, res: '조급함을 버리고 탄탄한 기초와 가족의 지지를 얻은 채 사회 진출을 준비했다.' }
      ]
    },
    {
      id: 'mod1_dorm_roommates', ver: 'modern', part: 1, yearMax: 2010, once: true,
      title: '밤 11시 소등(熄灯) 후, 6인실 기숙사의 촛불 대화',
      text: '밤 11시가 되자 기숙사 전원이 일제히 차단되었다. 어둠 속에서 사방에서 온 룸메이트 {npc}({relLabel})이(가) 손전등을 켜고 컵라면을 나누며 각자의 고향과 미래에 대해 이야기를 꺼낸다.',
      opts: [
        { t: '고향 특산물을 나누며 밤새 진솔한 속내를 터놓는다', eff: { npcFav: 3, hp: -1, dream: 1 }, res: '좁은 이층침대 위에서 나눈 우정. 훗날 베이징 바닥에서 서로를 지탱해 줄 든든한 인맥이 되었다.' },
        { t: '취업 스펙과 영어 단어장만 붙든 채 룸메이트들과 거리를 둔다', eff: { wit: 2, npcFav: -2 }, res: '성적은 올랐지만, 기숙사 안에는 차가운 공기만이 감돌기 시작했다.' }
      ]
    },
    {
      id: 'mod1_basement_winter', ver: 'modern', part: 1, yearMin: 2009, yearMax: 2013, once: true,
      title: '창문 없는 반지하 셋방(地下室)과 새벽 첫차',
      text: '사회 초년생의 얇은 월급으로는 지상 원룸조차 사치다. 습기가 배어 나오는 좁은 지하방에서 낡은 전기장판 하나에 의지해 베이징의 매서운 첫겨울을 버텨야 한다.',
      opts: [
        { t: '새벽 첫 버스를 타고 가장 먼저 출근해 업무를 통째로 익힌다', eff: { wit: 2, dream: 1, hp: -2 }, res: '몸은 부서질 듯 고되지만, 윗사람들의 눈에 들며 "독하게 일하는 신입"으로 이름을 알렸다.' },
        { t: '주말 아르바이트와 부업을 병행해 한 푼이라도 더 보증금을 모은다', eff: { wealth: 2, hp: -1 }, res: '통장 잔고가 조금씩 불어나며 반지하를 탈출할 희망이 보이기 시작했다.' }
      ]
    },
    {
      id: 'mod1_hometown_parcel', ver: 'modern', part: 1, yearMin: 2011, yearMax: 2015, once: true,
      title: '고향에서 날아온 투박한 마대자루 소포',
      text: '퇴근길 아파트 경비실(门卫室)에서 찾아온 투박한 마대자루 안에는 어머니가 직접 담근 장아찌와 손뜨개 스웨터, 그리고 구겨진 현금 뭉치가 들어 있다. 통화 너머 아버지의 기침 소리가 유난히 깊다.',
      opts: [
        { t: '「저 이제 자리 잡았어요.」 모은 월급의 절반을 떼어 고향으로 송금한다', eff: { wealth: -2, fame: 2, hp: 1 }, res: '부모님의 자랑이 되었다는 뿌듯함이 팍팍한 베이징 살이의 버팀목이 되어준다.' },
        { t: '「당분간은 제 앞가림부터 해야 해요.」 마음을 다잡고 자기 투자에 집중한다', eff: { dream: 1, wealth: 1, hp: -1 }, res: '죄송한 마음을 삼키며 이 도시에서 반드시 성공하겠다고 굳게 다짐했다.' }
      ]
    },
    {
      id: 'hist1_palace_entry', ver: 'hist', part: 1, once: true,
      title: '붉은 궁문 너머, 평성궁 첫날의 규율 시험',
      text: '높다란 평성궁의 주홍빛 대문이 닫히고 신입 궁인들을 대상으로 한 예법과 문필 시험이 시작되었다. 한 번 배정된 부서가 평생의 신분과 생존을 좌우한다.',
      opts: [
        { t: '치밀한 문필과 예법으로 상궁·내시의 눈에 들어 핵심 전각에 배치된다', eff: { wit: 2, fav: 1, life: -1 }, res: '귀인들을 가까이서 모시는 영예를 얻었으나, 한 걸음만 삐끗해도 목숨이 위태로운 살얼음판에 섰다.' },
        { t: '눈에 띄지 않는 실무 부서를 택해 조용히 궁중 생리를 익힌다', eff: { life: 2, wealth: 1 }, res: '출세는 느리지만 피비린내 나는 암투에서 한발 물러나 안전을 확보했다.' }
      ]
    },
    {
      id: 'hist1_dorm_quarters', ver: 'hist', part: 1, once: true,
      title: '등잔불 꺼진 액정국 처소, 낮은 귓속말',
      text: '열 명이 한방을 쓰는 차가운 합숙소. 밤이 깊자 출신 가문이 다른 동기 {npc}({relLabel})이(가) 몰래 챙겨온 떡을 나누며 궁중의 은밀한 소문을 들려준다.',
      opts: [
        { t: '소문을 경청하고 서로의 당직을 봐주며 끈끈한 동기애를 맺는다', eff: { npcFav: 3, wit: 1, life: -1 }, res: '삭막한 궁궐 안에서 서로의 눈과 귀가 되어줄 귀한 동료를 얻었다.' },
        { t: '「궁중에서는 입을 닫아야 산다.」 선을 긋고 홀로 규율집만 외운다', eff: { life: 1, npcFav: -2 }, res: '화근은 피했지만, 처소 안에서는 철저히 고립된 외톨이가 되었다.' }
      ]
    },
    {
      id: 'hist1_winter_watch', ver: 'hist', part: 1, once: true,
      title: '눈보라 몰아치는 자미성(紫微城) 회랑의 야간 당직',
      text: '평성궁의 겨울밤은 뼈가 시릴 만큼 매섭다. 선배 궁인들이 궂은 야간 순찰을 모두 떠넘긴 탓에, 얇은 관복 차림으로 밤새 동쪽 회랑을 지켜야 한다.',
      opts: [
        { t: '이를 악물고 흐트러짐 없이 회랑을 지키며 순찰 중인 귀인의 눈에 띈다', eff: { fav: 2, fame: 1, life: -2 }, res: '동상에 걸릴 뻔한 고초 끝에 성실함을 인정받아 상급자의 신임을 얻었다.' },
        { t: '기지를 발휘해 화로를 관리하는 내시와 거래하여 추위를 피한다', eff: { wit: 1, wealth: -1, life: 1 }, res: '작은 뇌물로 큰 고비를 넘기며 궁중에서 살아남는 융통성을 터득했다.' }
      ]
    },
    {
      id: 'hist1_hometown_letter', ver: 'hist', part: 1, once: true,
      title: '궁문 밖에서 전해진 낡은 누비옷과 고향 서신',
      text: '보름에 한 번 허용되는 물품 반입일. 고향의 늙은 어머니가 밤새 지어 보낸 투박한 누비옷과 함께 흉년으로 집안 살림이 기울었다는 서신이 도착했다.',
      opts: [
        { t: '아껴 모은 월봉과 하사품을 몽땅 털어 고향 집으로 보낸다', eff: { wealth: -2, fame: 2, life: 1 }, res: '효심이 지극하다는 평판이 돌며 주위 사람들의 마음을 움직였다.' },
        { t: '「궁중에서 살아남아야 집안도 살릴 수 있다.」 입지를 다지는 데 은자를 쓴다', eff: { fav: 1, wealth: 1, life: -1 }, res: '눈물을 삼키며 냉정하게 자신의 앞날을 위한 발판을 마련했다.' }
      ]
    },

    // ------------------------------------------------------------------------
    // [B] 중국 사회·문화 테마별 대칭 확충 (현대 6종 · 시대 6종)
    // ------------------------------------------------------------------------
    {
      id: 'mod_hukou_points', ver: 'modern', part: 2, yearMin: 2018, once: true,
      title: '베이징 호적(户口) 점수 발표일과 0.5점의 벽',
      text: '10년 넘게 세금과 사회보험을 납부하며 기다려온 베이징 포인트제 호적 취득(积分落户) 커트라인 발표일. 명단에서 당신의 이름은 단 0.5점 차이로 아슬아슬하게 걸려 있다.',
      opts: [
        { t: '특허·학력 증빙과 납세 기록을 총동원해 이의를 신청한다', req: { wit: 7 }, eff: { fame: 2, wealth: 1, hp: -1 }, res: '마침내 "베이징 집단 호적" 도장을 받아 쥐었다! 이 거대한 도시에 비로소 뿌리를 내린 기분이다.' },
        { t: '호적 대신 실리를 택해 거주증(居住证)으로 버티며 자산을 불린다', eff: { wealth: 2, dream: 1 }, res: '종이 한 장에 매달리지 않기로 했다. 현금 흐름과 커리어 실력이 곧 가장 확실한 신분증이다.' }
      ]
    },
    {
      id: 'mod_chunyun_interrogation', ver: 'modern', yearMin: 2012,
      title: '춘절(春节) 고향 식탁, 7대 고모와 8대 이모의 질문 공세',
      text: '밤새 기차를 타고 내려간 고향의 춘절 만찬. 붉은 홍바오(红包)를 조카들에게 돌리자마자 친척들의 시선이 일제히 당신에게 꽂힌다.\n「베이징 대기업 다닌다면서 한 달에 얼마 벌어? 집은 샀니? 애인은 언제 데려올 거야?」',
      opts: [
        { t: '두둑한 홍바오와 선물 상자로 체면(面子)을 세우며 화제를 돌린다', eff: { wealth: -2, fame: 2, hp: -1 }, res: '지갑은 얇아졌지만 부모님의 어깨가 으쓱해졌다. 명절 체면치레의 값비싼 대가다.' },
        { t: '「요즘 베이징 물가가 비싸서 저축 중이에요.」 솔직하게 털어놓는다', eff: { hp: 1, fame: -1, wit: 1 }, res: '잠시 공기가 싸늘해졌지만 불필요한 허세를 부리지 않아 마음만큼은 홀가분하다.' }
      ]
    },
    {
      id: 'mod_baijiu_banquet', ver: 'modern', yearMin: 2013,
      title: '원탁의 53도 마오타이, 끝없는 "간베이(干杯)" 공세',
      text: '중요한 계약을 앞둔 비즈니스 만찬. 원탁의 상석(主宾)에 앉은 발주처 임원과 동료 {npc}({relLabel})이(가) 바이주 잔을 가득 채우며 건배를 제의한다.\n「중국 비즈니스는 술잔 바닥을 보여야 진심이 통하는 법이지! 자, 한 번에 비웁시다!」',
      opts: [
        { t: '눈을 질끈 감고 연거푸 잔을 비우며 분위기를 휘어잡는다', eff: { wealth: 2, fame: 1, npcFav: 2, hp: -2 }, res: '속은 불타는 듯 쓰리지만, 화끈한 호탕함을 인정받아 핵심 계약을 따냈다.' },
        { t: '재치 있는 건배사(祝酒词)로 술잔을 차(茶)로 대신하며 선을 지킨다', req: { wit: 6 }, eff: { wit: 1, fame: 1, npcFav: 1 }, res: '모난 데 없는 유머로 분위기를 살리면서도 건강과 체면을 모두 지켜냈다.' },
        { t: '「건강 때문에 술은 사양하겠습니다.」 단호히 거절해 자리를 얼어붙게 만든다', eff: { hp: 1, fame: -2, npcFav: -2 }, res: '원칙은 지켰으나 "융통성 없는 사람"이라는 낙인이 찍혀 인맥 확장에 제동이 걸렸다.' }
      ]
    },
    {
      id: 'mod_chaofang_boom', ver: 'modern', part: 2, yearMin: 2016, yearMax: 2019, once: true,
      title: '새벽 부동산 중개소 앞의 긴 줄과 "차오팡(炒房)" 유혹',
      text: '집값이 자고 일어나면 수십만 위안씩 치솟는 부동산 광풍이 불어닥쳤다. 지인들이 신용대출까지 끌어모아 신도시 분양권 투기(炒房)에 뛰어들라며 당신을 부추긴다.',
      opts: [
        { t: '가용 자금과 대출을 총동원해 유망 신도시 분양권 투기에 뛰어든다', hard: true, eff: { wealth: 3, hp: -2, dream: 1 }, res: '상승장의 파도를 정확히 올라타며 단숨에 중산층 자산을 형성했다!' },
        { t: '거품 붕괴를 경계하며 무리한 빚 대신 본업과 현금 자산 방어에 집중한다', eff: { wit: 1, hp: 1, wealth: 1 }, res: '요란한 투기 열풍 속에서도 흔들리지 않고 내실 있는 재무 건전성을 유지했다.' }
      ]
    },
    {
      id: 'mod_midautumn_mooncake', ver: 'modern', yearMin: 2011,
      title: '중추절(中秋节) 보름달 아래, 금박 상자 속 월병 티켓',
      text: '민족 대명절 중추절을 맞아 거리는 고급 호텔 월병 선물 세트를 주고받는 인파로 붐빈다. 상사와 핵심 거래처, 그리고 고향 부모님과 소중한 사람 사이에서 한정된 예산을 어떻게 배분할지 고민이다.',
      opts: [
        { t: '상사와 주요 인맥에게 고급 월병 티켓을 돌리며 관시(关系)를 다진다', eff: { wealth: -2, fame: 2, npcFav: 2 }, res: '명절 인사를 깍듯하게 챙긴 덕분에 하반기 인사고과와 업무 협조가 한결 수월해졌다.' },
        { t: '겉치레 로비 대신 소중한 인연과 가족을 챙기며 소박한 명절을 보낸다', eff: { loverFav: 2, hp: 2, wealth: -1 }, res: '보름달 아래 따뜻한 차와 월병을 나누며 바쁜 일상 속 마음의 여유를 되찾았다.' }
      ]
    },
    {
      id: 'mod2_421_sandwich', ver: 'modern', part: 2, yearMin: 2022, once: true,
      title: '4-2-1 가족 구조의 무게: 병원 대기실과 야근 메신저',
      text: '조부모 4명, 부모 2명을 외동이 부양해야 하는 중국 특유의 "4-2-1 구조" 현실이 닥쳤다. 연로하신 부모님의 정밀 검진 일정과 회사의 핵심 프로젝트 마감이 정확히 겹쳐버렸다.',
      opts: [
        { t: '연차를 내고 직접 병원을 동행하며 자식 된 도리를 다한다', eff: { fame: 2, hp: -1, dream: -1 }, res: '승진 기회는 조금 늦어졌지만, 부모님의 손을 잡아드린 그날의 온기는 평생 후회 없는 선택이 되었다.' },
        { t: '간병 도우미 비용을 지불하고 프로젝트 마감을 완수해 커리어를 지킨다', eff: { wealth: -2, dream: 2, wit: 1 }, res: '돈으로 시간을 사며 위기를 넘겼으나, 병원 복도에 홀로 앉아 계실 부모님 생각에 마음이 무겁다.' }
      ]
    },
    {
      id: 'hist_dayanta_inscription', ver: 'hist', part: 2, once: true,
      title: '곡강의 봄바람, 자은사 대안탑에 새기는 이름',
      text: '봄날의 과거 방이 나붙고 급제자들이 자은사 대안탑 벽면에 이름을 새기는 의식이 열렸다. 문벌 귀족 자제들이 한미한 출신들을 비웃으며 자리를 차지하려 든다.',
      opts: [
        { t: '당당한 시구와 문장으로 귀족 자제들을 압도하고 정중앙에 이름을 올린다', req: { wit: 7 }, eff: { fame: 3, fav: 1 }, res: '장안의 시인들과 백성들이 환호했다. 가문의 배경이 아닌 오직 재능만으로 얻어낸 영예다.' },
        { t: '불필요한 마찰을 피하고 조용히 실무 관직 부임을 준비한다', eff: { life: 1, wit: 1 }, res: '겉치레보다 내실을 택했다. 묵묵히 실력을 갈고닦으며 훗날을 기약한다.' }
      ]
    },
    {
      id: 'hist_wenjuan_lobby', ver: 'hist',
      title: '고관대작의 대문 앞, 시문집(温卷)을 들고 선 아침',
      text: '시험 실력만큼이나 유력 재상에게 미리 글을 바쳐 눈도장을 찍는 "온권(温卷)" 풍습이 성행한다. 고관의 집사가 예물과 함께 문객으로 들어올 것을 권유한다.',
      opts: [
        { t: '정성껏 지은 시문집과 예물을 바치며 유력 파벌의 인맥을 확보한다', eff: { wealth: -2, fame: 2, fav: 1 }, res: '권력자의 눈에 들어 출세의 발판을 마련했지만, 정쟁에 휘말릴 위험도 함께 짊어졌다.' },
        { t: '권세가의 문하에 굽히길 거부하고 청렴한 선비의 기개를 지킨다', eff: { dream: 2, life: 1, fame: -1 }, res: '출세는 더디지만 누구에게도 빚지지 않은 떳떳한 이름을 지켰다.' }
      ]
    },
    {
      id: 'hist_banquet_drinking_game', ver: 'hist',
      title: '평강방(平康坊) 호화 연회, 시구를 읊어야 멈추는 주령(酒令)',
      text: '장안 귀족과 고관들이 모인 연회석. 권문세가 자제들과 동료 {npc}({relLabel})이(가) 산동 명주와 서역 포도주를 가득 따르며 운자(韻字)에 맞춰 시를 짓지 못하면 벌주를 마시는 주령을 제안한다.',
      opts: [
        { t: '유려한 시구로 좌중을 감탄시키고 호방하게 술잔을 비워 인맥을 얻는다', req: { wit: 6 }, eff: { fame: 2, fav: 1, npcFav: 2, life: -1 }, res: '문재(文才)와 주량을 겸비한 인물로 소문이 나며 유력자들의 연회 초대가 줄을 잇기 시작했다.' },
        { t: '술이 과해 실언할 것을 경계하여 적당히 물러나 자리를 지킨다', eff: { life: 1, wit: 1, npcFav: -1 }, res: '화려한 스포트라이트는 비켜갔지만, 취중에 엮이는 궁중·관아의 정쟁 화근을 피했다.' }
      ]
    },
    {
      id: 'hist_xishi_speculation', ver: 'hist', part: 2, once: true,
      title: '서시(西市) 호상(胡商)의 비밀 제안: 천산(天山) 비단 사재기',
      text: '서역 대상단이 폭설로 발이 묶였다는 소문이 돌자 장안 서시의 비단과 유향 값이 폭등하기 시작했다. 소그드 상인이 은밀히 찾아와 가산을 털어 물량을 매점매석하자고 유혹한다.',
      opts: [
        { t: '전 재산을 끌어모아 서역 물산 투기에 뛰어들어 거부를 노린다', hard: true, eff: { wealth: 3, life: -2, fame: 1 }, res: '봄바람과 함께 상단이 도착하자 시세 차익이 폭발하며 장안 제일의 거부가 되었다!' },
        { t: '「과한 욕심은 화를 부른다.」 투기를 거절하고 정당한 녹봉과 상업에 충실한다', eff: { wit: 1, life: 1, wealth: 1 }, res: '투기꾼들이 관아의 단속에 휘말릴 때, 당신은 안전하게 자산을 지켜냈다.' }
      ]
    },
    {
      id: 'hist_lantern_festival', ver: 'hist',
      title: '불야성을 이룬 장안의 상원절(上元節)과 화등(花灯) 바다',
      text: '일 년 중 유일하게 사흘 밤낮으로 야간 통행금지가 해제되는 상원절이 밝았다. 주작대로마다 수십 길 높이의 등루(燈樓)가 불을 밝히고 백성과 귀족이 어우러져 춤을 춘다.',
      opts: [
        { t: '정인({lover})의 손을 잡고 인파 속 화등 시장을 거닐며 소원을 빈다', req: { hasLover: true }, eff: { loverFav: 3, life: 1, dream: 1 }, res: '수만 개의 등불 아래 마주 본 눈빛. 난세 속에서도 잊지 못할 찬란한 추억이 새겨졌다.' },
        { t: '축제의 들뜬 틈을 타 관아·궁궐의 야간 경비와 뒷정리를 자청한다', eff: { fav: 2, fame: 1, life: -1 }, res: '남들이 축제를 즐길 때 묵묵히 자리를 지킨 성실함이 상급자의 깊은 신임을 샀다.' }
      ]
    },
    {
      id: 'hist2_romance_neglect', ver: 'hist', part: 2,
      req: { hasLover: true, loverNeglectTurns: 3, notLoverTrait: 'playboy' },
      title: '먼지 쌓인 서신함과 가문에서 날아온 혼담 소식',
      text: '관직과 출세, 변방 업무에만 매달려 정인 {lover}에게 서신 한 통 보내지 못한 지 반년이 넘었다. 오랜만에 마주한 {lover}의 눈빛에는 원망과 체념이 서려 있다.\n「그대의 마음속에 내가 머물 자리가 있긴 합니까? 집안에서는 이미 다른 혼처를 정하려 하고 있소…」',
      opts: [
        { t: '모든 관무를 미루고 진심을 다해 사과하며 빼앗길 뻔한 인연을 붙잡는다', eff: { loverFav: 2, fame: -1, life: -1, resetNeglect: true }, res: '늦었지만 간절한 진심이 닿았다. 한동안 공무의 욕심을 내려놓고 정인 곁을 지키며 신뢰를 회복했다.' },
        { t: '「대장부(여인)가 큰일을 도모하는데 사사로운 정에 얽매일 수 없소.」 냉정히 돌아선다', eff: { wit: 1, action: 'breakup_voluntary' }, res: '냉혹한 선택 끝에 인연이 끊어졌다. 장안 사교계에는 "출세를 위해 정인을 버린 박정한 인물"이라는 소문이 퍼졌다.' }
      ]
    },

    // ------------------------------------------------------------------------
    // [C] 호색한 캐릭터 복선 · 출현(once) & 고빈도 휘둘림 · 고지략 방어 트랙 (현대 6종 · 시대 6종)
    // ------------------------------------------------------------------------

    // [현대] 0. 호색한 사전 복선 (카메오 등장)
    {
      id: 'playboy_mod_foreshadow', ver: 'modern', part: 2, yearMin: 2016, once: true,
      req: { hasLover: false, notLoverTrait: 'playboy' },
      title: '싼리툰 자선 갈라의 샴페인 타워와 낯선 시선',
      text: '업계 교류 파티 한가운데서 스포츠카 리미티드 에디션 열쇠를 돌리며 좌중을 휘어잡는 남자, 선하오(沈浩)가 눈에 띈다. 동료가 귓속말로 「집안 배경 믿고 연애를 게임처럼 즐기는 위험한 한량이니 엮이지 마」라고 경고한다. 순간, 선하오가 당신 쪽을 향해 의미심장하게 잔을 들어 올린다.',
      opts: [
        {
          t: '가볍게 목례만 건넨 뒤 자리를 피해 경계심을 유지한다',
          eff: { wit: 1, fame: 1 },
          res: '소문 무성한 사교계 인사와 거리를 두었다. 하지만 그 강렬한 시선은 묘하게 기억에 남았다.'
        },
        {
          t: '호기심에 이끌려 짧은 인사를 나누며 명함을 교환한다',
          eff: { dream: 1, metPlayboyForeshadow: true },
          res: '「흥미로운 눈빛이네. 다음에 또 마주치면 그땐 술 한잔 사지.」 여유로운 미소만 남기고 인파 속으로 사라졌다.'
        }
      ]
    },
    // [현대] 1. 호색한 출현 이벤트 (once: true 적용으로 거절 시 중복 고백 방지)
    {
      id: 'playboy_mod_appear', ver: 'modern', freq: 'high', once: true,
      req: { hasLover: false, isPlayboyMagnet: true },
      title: '싼리툰 루프탑 바의 치명적인 시선, 한량 재벌 2세 선하오(沈浩)',
      text: '연이은 만남과 이별 끝에 지친 당신 앞에, 화려한 스포츠카 키와 명품 시계를 걸친 사교계 유명 인사 선하오가 샴페인 잔을 들고 다가온다.\n선하오: 「그동안 진지하고 답답한 사람들만 만났지? 나랑 있으면 매일 밤이 축제일 거야. 나랑 사귀어 볼래?」',
      opts: [
        {
          t: '위험한 줄 알면서도 화려한 매력과 유혹에 이끌려 연애를 시작한다',
          hard: true,
          eff: { setLover: '선하오', setLoverTrait: 'playboy', loverFav: 5, dream: 1 },
          res: '불나방처럼 화려한 불빛 속으로 뛰어들었다. 주변 지인들은 모두 고개를 저으며 걱정하기 시작했다.'
        },
        {
          t: '「가벼운 장난에 휘말릴 여유는 없어.」 단호히 거절하고 자리를 뜬다',
          eff: { wit: 2, hp: 1 },
          res: '달콤한 독사과를 뿌리쳤다. 과거의 실수를 반복하지 않겠다는 다짐이 한층 단단해졌다.'
        }
      ]
    },
    // [현대] 2. 주변인 개입으로 진지한 관계(동거·결혼) 발전 원천 차단
    {
      id: 'playboy_mod_peer_block', ver: 'modern', freq: 'high',
      req: { hasLover: true, loverTrait: 'playboy' },
      title: '동료 {npc}와(과) 친구들의 필사적인 만류: "결혼만큼은 절대 안 돼!"',
      text: '당신이 {lover}와(과) 살림을 합치거나 결혼까지 생각한다는 말을 듣자마자, {npc}({relLabel})와(과) 지인들이 급히 당신을 불러 세웠다.\n{npc}: 「정신 차려! {lover} 그 사람 양다리 전과만 몇 번인데! 우리가 두 눈 뜨고 있는 한 절대 진지한 관계로 못 넘어가게 막을 거야!」',
      opts: [
        {
          t: '지인들의 조언을 무시한 채 {lover} 편을 들며 고립을 자초한다',
          hard: true,
          eff: { npcFav: -3, fame: -2, blockSeriousRel: true, suspicion: 2 },
          res: '주변의 진심 어린 충고마저 끊어냈다. 누구의 축복도 받지 못하는 불안정한 연애만이 계속된다.'
        },
        {
          t: '친구들의 경고를 무겁게 받아들이고 결혼·동거 계획을 전면 보류한다',
          eff: { wit: 1, npcFav: 1, blockSeriousRel: true, loverFav: -2 },
          res: '한 걸음 물러서서 상대를 냉정하게 지켜보기로 했다. 진지한 미래는 기약할 수 없게 되었다.'
        }
      ]
    },
    // [현대] 3. 호색한 휘둘림 1단계 (금전·체면 착취)
    {
      id: 'playboy_mod_1_money', ver: 'modern', freq: 'high',
      req: { hasLover: true, loverTrait: 'playboy' },
      title: '새벽 두 시의 VIP 룸 계산서와 달콤한 속삭임',
      text: '연인 {lover}이(가) 고급 라운지 파티에서 지인들에게 호기를 부린 뒤, 카드 한도가 초과되었다며 당신에게 은근히 결제를 떠넘긴다.\n{lover}: 「자기야, 내 체면 좀 살려줘. 다음 주에 큰돈 들어오면 두 배로 갚을게. 나 믿지?」',
      opts: [
        {
          t: '사랑한다는 말에 넘어가 적금까지 깨서 수만 위안의 술값을 대신 결제한다',
          hard: true,
          eff: { wealth: -3, loverFav: 2, suspicion: 2, hp: -1 },
          res: '{lover}은(는) 환하게 웃으며 입을 맞췄지만, 다음 날 아침 빈 통장 잔고만이 차갑게 남았다.'
        },
        {
          t: '「이건 정상이 아니야.」 결제를 거절하고 소비 습관을 따져 묻는다',
          eff: { loverFav: -3, wit: 1 },
          res: '{lover}은(는) "속 좁게 돈 계산한다"며 차갑게 돌아서서 연락을 끊어버렸다.'
        }
      ]
    },
    // [현대] 4. 호색한 휘둘림 2단계 (이성 스캔들·가스라이팅)
    {
      id: 'playboy_mod_2_scandal', ver: 'modern', freq: 'high',
      req: { hasLover: true, loverTrait: 'playboy', suspicion: 3 },
      title: 'SNS 비밀 계정에 올라온 낯선 이성과의 드라이브 사진',
      text: '지인의 제보로 확인한 {lover}의 비공개 계정에는 당신에게 야근한다고 거짓말한 밤, 낯선 이성과 다정하게 찍은 사진이 올라와 있다. 추궁하자 오히려 적반하장으로 화를 낸다.\n{lover}: 「그냥 아는 동생이야! 네가 이렇게 의심병이 심하니까 내가 숨이 막히는 거라고!」',
      opts: [
        {
          t: '이별이 두려워 상대의 변명을 믿기로 하고 오히려 내가 먼저 사과한다',
          hard: true,
          eff: { hp: -3, fame: -1, suspicion: 3, setRel: 'estranged' },
          res: '스스로를 갉아먹는 연애가 계속된다. 주변 친구들조차 당신을 안타깝게 바라보기 시작했다.'
        },
        {
          t: '더 이상 휘둘리지 않기로 결심하고 상대 유책으로 즉시 절연을 통보한다',
          eff: { wit: 1, hp: 1, action: 'breakup_playboy_fault' },
          res: '늦었지만 늪에서 빠져나왔다. 지독한 열병을 앓고 난 듯 허탈하지만 정신이 맑아졌다.'
        }
      ]
    },
    // [현대] 5. 호색한 휘둘림 3단계 (최종 파국 + 고지략 wit>=8 방어 분기)
    {
      id: 'playboy_mod_3_ruin', ver: 'modern', freq: 'high',
      req: { hasLover: true, loverTrait: 'playboy', suspicion: 6 },
      title: '텅 빈 오피스텔과 다른 사람과의 약혼 소식',
      text: '당신의 인맥과 자금을 발판 삼아 재기에 성공한 {lover}이(가) 짐을 뺀 채 사라졌다. 며칠 뒤 사교계 단톡방에는 {lover}이(가) 유력 재벌가 자녀와 약혼한다는 청첩장이 올라왔다.',
      opts: [
        {
          t: '배신감에 무너져 내린 채 빚과 추문 속에서 홀로 남겨진다',
          hard: true,
          eff: { wealth: -3, fame: -3, hp: -3, action: 'breakup_playboy_fault' },
          res: '달콤한 유혹에 눈이 멀어 모든 것을 내어준 대가는 참혹했다. 업계 전체에 비웃음거리로 남았다.'
        },
        {
          t: '사전에 확보해 둔 차용증과 비리 내역을 약혼자 측에 들이밀어 원금을 회수한다',
          req: { wit: 8 },
          eff: { wealth: 1, fame: -1, hp: -1, action: 'breakup_playboy_fault' },
          res: '상처는 깊었지만 냉철한 증거 수집 덕분에 최소한의 재산만큼은 뜯어내며 지독한 악연을 끝냈다.'
        }
      ]
    },

    // [시대] 0. 호색한 사전 복선 (카메오 등장)
    {
      id: 'playboy_hist_foreshadow', ver: 'hist', part: 2, once: true,
      req: { hasLover: false, notLoverTrait: 'playboy' },
      title: '곡강(曲江) 수변 누각의 비단 부채와 풍류객의 소문',
      text: '장안 명사들이 모인 연회석 상석에서 값비싼 서역 비단 부채를 펼친 채 기녀들과 시를 주고받는 공자 배준(裴俊)이 보인다. 옆자리의 문관이 「문벌과 풍류는 빼어나나 정을 주었다가 버린 이가 한둘이 아닌 호색한」이라며 혀를 찬다. 그때 배준이 부채 너머로 당신을 발견하고 느긋하게 미소 짓는다.',
      opts: [
        {
          t: '예의 바르게 시선을 거두고 조용히 차만 마시며 선을 긋는다',
          eff: { wit: 1, life: 1 },
          res: '장안 사교계의 위험한 소문을 새겨듣고 스스로를 지켰다.'
        },
        {
          t: '화려한 풍채에 눈길이 머물러 가볍게 잔을 들어 화답한다',
          eff: { dream: 1, metPlayboyForeshadow: true },
          res: '「장안에 저리 맑은 기개를 지닌 이가 있었군.」 배준은 흥미롭다는 듯 부채를 접으며 여운을 남겼다.'
        }
      ]
    },
    // [시대] 1. 호색한 출현 이벤트 (once: true 적용으로 거절 시 중복 고백 방지)
    {
      id: 'playboy_hist_appear', ver: 'hist', freq: 'high', once: true,
      req: { hasLover: false, isPlayboyMagnet: true },
      title: '평강방의 붉은 등불, 풍류 한량 공자 배준(裴俊)의 수작',
      text: '여러 차례 정을 주었다가 깨어지길 반복한 당신 앞에, 비단 부채를 쥔 장안 제일의 풍류 한량 배준이 옥잔을 들고 다가온다.\n배준: 「고지식한 선비들과의 답답한 약조는 잊으시오. 나와 함께라면 장안의 밤이 끝없는 연회일 것이오. 내 정인이 되겠소?」',
      opts: [
        {
          t: '화려한 언변과 풍류에 마음이 흔들려 위험한 연모의 길로 들어선다',
          hard: true,
          eff: { setLover: '배준', setLoverTrait: 'playboy', loverFav: 5, dream: 1 },
          res: '달콤한 술잔에 취해 금단의 손을 잡았다. 장안의 동료들은 모두 혀를 차며 앞날을 염려했다.'
        },
        {
          t: '「허울뿐인 풍류에 속지 않겠습니다.」 냉정히 돌아선다',
          eff: { wit: 2, life: 1 },
          res: '유혹을 뿌리치고 발걸음을 돌렸다. 지난 상처에서 배운 분별력이 당신을 지켜주었다.'
        }
      ]
    },
    // [시대] 2. 주변인 개입으로 진지한 혼인·맹약 원천 차단
    {
      id: 'playboy_hist_peer_block', ver: 'hist', freq: 'high',
      req: { hasLover: true, loverTrait: 'playboy' },
      title: '동료 {npc}와(과) 장안 벗들의 엄중한 경고: "혼서만큼은 절대 금물!"',
      text: '당신이 {lover}와(과) 가문을 합치거나 혼례를 올리려 한다는 소문이 돌자, {npc}({relLabel})와(과) 동료들이 급히 찾아와 앞길을 막아섰다.\n{npc}: 「제정신이오?! {lover}의 숱한 염문과 탕진벽을 장안에서 모르는 이가 없소! 우리가 결사반대할 것이니 정식 혼인은 꿈도 꾸지 마시오!」',
      opts: [
        {
          t: '주변의 만류를 뿌리치고 {lover}을(를) 감싸며 벗들과 등진다',
          hard: true,
          eff: { npcFav: -3, fame: -2, blockSeriousRel: true, suspicion: 2 },
          res: '충언을 내친 대가로 주변 인맥이 썰물처럼 빠져나갔다. 축복 없는 위태로운 관계만이 남았다.'
        },
        {
          t: '동료들의 경고를 받아들여 혼례와 가문 약조를 전면 취소한다',
          eff: { wit: 1, npcFav: 1, blockSeriousRel: true, loverFav: -2 },
          res: '혼서를 거두고 상대를 냉철히 살피기로 했다. 진지한 백년해로의 길은 닫혀버렸다.'
        }
      ]
    },
    // [시대] 3. 호색한 휘둘림 1단계 (기루 외상·예물 착취)
    {
      id: 'playboy_hist_1_money', ver: 'hist', freq: 'high',
      req: { hasLover: true, loverTrait: 'playboy' },
      title: '평강방(平康坊) 기루의 외상 장부와 비단 부채',
      text: '장안의 풍류객들과 어울리던 {lover}이(가) 한량들에게 체면을 세우겠다며 수백 냥의 외상과 서역 보석 값을 당신에게 대신 치러달라고 청한다.\n{lover}: 「그대만이 내 풍류를 이해해 주지 않소. 훗날 내가 크게 출세하면 비단 수백 필로 갚으리다.」',
      opts: [
        {
          t: '감언이설에 넘어가 가산과 봉록을 털어 외상값을 대신 갚아준다',
          hard: true,
          eff: { wealth: -3, loverFav: 2, suspicion: 2, life: -1 },
          res: '{lover}은(는) 껄껄 웃으며 다시 술자리로 향했고, 당신의 곳간은 바닥을 드러냈다.'
        },
        {
          t: '「방탕한 놀음에 가산을 탕진할 순 없습니다.」 냉정히 거절한다',
          eff: { loverFav: -3, wit: 1 },
          res: '{lover}은(는) 흥이 깨졌다며 소매를 뿌리치고 다른 문객들을 찾아 떠났다.'
        }
      ]
    },
    // [시대] 4. 호색한 휘둘림 2단계 (곡강 연회 추문·가스라이팅)
    {
      id: 'playboy_hist_2_scandal', ver: 'hist', freq: 'high',
      req: { hasLover: true, loverTrait: 'playboy', suspicion: 3 },
      title: '곡강 연회장에서 들려온 염문과 향낭의 주인',
      text: '당신과 약조한 날 병을 핑계로 나오지 않았던 {lover}이(가) 같은 시각 교방의 명기(또는 권문가 자제)와 배를 띄워 시를 읊었다는 소문이 장안에 파다하다. 따져 묻자 오히려 언성을 높인다.\n{lover}: 「풍류객이 사교를 위해 어울린 것뿐이오! 그대의 질투가 이리 천박할 줄은 몰랐소!」',
      opts: [
        {
          t: '버림받을까 두려워 눈물을 삼키며 상대의 변명을 받아들인다',
          hard: true,
          eff: { life: -3, fame: -1, suspicion: 3, setRel: 'estranged' },
          res: '자존심을 짓밟히면서도 인연을 놓지 못한 채 장안 사교계의 수군거림을 견뎌낸다.'
        },
        {
          t: '허울뿐인 풍류에 속았음을 깨닫고 상대 유책으로 절연을 선언한다',
          eff: { wit: 1, life: 1, action: 'breakup_playboy_fault' },
          res: '미련을 끊어내고 돌아서자 비로소 흐려졌던 눈앞이 선명해졌다.'
        }
      ]
    },
    // [시대] 5. 호색한 휘둘림 3단계 (최종 파국 + 고지략 wit>=8 방어 분기)
    {
      id: 'playboy_hist_3_ruin', ver: 'hist', freq: 'high',
      req: { hasLover: true, loverTrait: 'playboy', suspicion: 6 },
      title: '붉은 혼서(婚書)의 주인은 다른 이였다',
      text: '당신의 재물과 인맥을 이용해 관직과 명성을 얻은 {lover}이(가) 돌연 유력 권문세가와 혼인을 올린다는 방이 붙었다. 찾아간 당신에게 {lover}은(는) 냉담하게 문을 걸어 잠근다.',
      opts: [
        {
          t: '재물과 명예를 모두 잃은 채 장안의 웃음거리가 되어 몰락한다',
          hard: true,
          eff: { wealth: -3, fame: -3, life: -3, action: 'breakup_playboy_fault' },
          res: '호색한의 달콤한 혀에 인생을 맡긴 대가는 참담했다. 가문과 평판 모두 회복할 수 없는 타격을 입었다.'
        },
        {
          t: '미리 받아둔 차용 문서와 수결을 혼처 가문에 제시해 은자를 회수한다',
          req: { wit: 8 },
          eff: { wealth: 1, fame: -1, life: -1, action: 'breakup_playboy_fault' },
          res: '체면은 구겼으나 치밀한 기록 덕분에 빼앗겼던 가산의 밑천을 되찾고 냉정히 인연을 끊어냈다.'
        }
      ]
    },

    // ------------------------------------------------------------------------
    // [D] 현대극 2부 핵심 서사 & 현실 갈등 (호색한 루트에서는 결혼·동거 차단)
    // ------------------------------------------------------------------------
    {
      id: 'mod2_ex_reunion', ver: 'modern', part: 2, yearMin: 2018, req: { hasExLover: true, notExReason: 'playboy_fault' },
      title: '10년 만에 마주친 옛 이름, {exLover}',
      text: '싼리툰 카페와 비즈니스 미팅 자리에서 10~20대 시절 헤어졌던 {exLover}와(과) 재회했다.\n{exLover}: 「정말 오랜만이야. 그때 우리가 함께 그렸던 날들이 가끔 생각나더라.」',
      opts: [
        { t: '마주 앉아 지난 10년의 오해를 풀고 다시 시작한다', req: { hasLover: false }, eff: { rekindleEx: true, exFav: 4, dream: 1 }, res: '서툴렀던 과거가 눈 녹듯 풀린다. 어른이 된 지금, 놓쳤던 손을 다시 잡는다.' },
        { t: '현재 연인({lover})을 떠올리며 반갑지만 선을 긋는다', req: { hasLover: true }, eff: { loverFav: 2, suspicion: -1 }, res: '과거는 추억으로 남기고 현재 곁을 지키는 사람에게로 발걸음을 돌렸다.' },
        { t: '연인이 있음에도 흔들려 은밀히 연락처를 주고받는다', req: { hasLover: true }, hard: true, eff: { cheat: 1, exFav: 3, suspicion: 5 }, res: '꺼진 줄 알았던 첫사랑의 불씨가 위험하게 되살아났다.' }
      ]
    },
    {
      id: 'mod2_covid_lockdown', ver: 'modern', part: 2, yearMin: 2020, yearMax: 2022,
      title: '닫힌 단지 정문, 녹색 건강코드와 공동구매(团购)',
      text: '전염병 경보와 단지 봉쇄로 출입이 통제되었다. 새벽 5시 59분 채소 공구 전쟁 속에서 {lover}와(과) 당신은 좁은 공간에 갇혀 일과 생존을 동시에 버텨야 한다.',
      opts: [
        { t: '공구장(团长)을 자처해 이웃과 연인을 챙기며 위기를 넘긴다', req: { hasLover: true }, eff: { loverFav: 3, fame: 2, hp: -2 }, res: '전쟁 같은 아침을 뚫고 끓인 따뜻한 국 한 그릇에 진짜 가족의 온기를 느꼈다.' },
        { t: '비대면·원격 업무 전환을 기회 삼아 커리어 돌파구를 연다', eff: { dream: 2, wit: 1, wealth: 1 }, res: '멈춰 선 세상 속에서 변화를 가장 먼저 읽어내며 실력을 입증했다.' },
        { t: '예민해진 신경전 끝에 방 구석에서 각자 일에만 매달린다', req: { hasLover: true }, eff: { loverFav: -2, suspicion: 2, hp: -1 }, res: '좁은 공간에서 부딪히는 사소한 습관들이 가시가 되어 서로를 찔렀다.' }
      ]
    },
    {
      id: 'mod2_35_crisis', ver: 'modern', part: 2, yearMin: 2021, chars: ['린즈'],
      title: '밤 11시 회의실, "졸업(毕业)" 통보',
      text: '부사장이 된 린즈 선배가 퇴직 합의서(N+1)를 내민다.\n린즈: 「네 연봉이면 신입 둘을 뽑아. 명예롭게 물러날지, 한직으로 갈지 답을 줘.」',
      opts: [
        { t: '퇴직금을 종잣돈 삼아 숏폼·라이브 커머스 창업에 뛰어든다', hard: true, eff: { wealth: 1, dream: 2, hp: -1 }, res: '사원증을 반납하고 트렌드의 최전선에서 새로운 판을 짠다.' },
        { t: '자존심을 접고 한직을 감수하며 회사에 끝까지 남는다', eff: { wit: 1, hp: -2, fame: -1 }, res: '젊은 후배들의 눈총 속에서도 버텨내며 다음 반격을 노린다.' },
        { t: '연인({lover})과 밤새 상의한 뒤 함께 미래를 결정한다', req: { hasLover: true }, eff: { loverFav: 2, hp: 1 }, res: '「무슨 선택을 하든 내가 곁에 있어.」 든든한 응원에 다시 힘이 난다.' }
      ]
    },
    {
      id: 'mod2_caili_and_deed', ver: 'modern', part: 2, yearMin: 2019, once: true,
      req: { hasLover: true, notLoverTrait: 'playboy', notBlockSeriousRel: true },
      title: '상견례 식탁 위의 계산기: 차이리(彩礼)와 공동 명의',
      text: '결혼을 앞두고 양가 부모의 현실적인 조건이 수면 위로 떠올랐다. 수십만 위안의 예단금(彩礼)과 30년 대출을 껴안아야 하는 베이징 외곽 아파트 공동 명의(加名) 문제를 두고 {lover}와(과) 갈등이 깊어진다.\n「우리 부모님 체면도 있고, 베이징에서 애 낳고 살려면 최소한의 안전장치는 필요해…」',
      opts: [
        { t: '「서로 한 발씩 양보하자.」 예단과 대출을 투명하게 반분해 혼인한다', eff: { wealth: -2, loverFav: 4, suspicion: -2, setRel: 'married' }, res: '합리적인 선에서 합의점을 찾았다. 현실의 문턱을 함께 넘은 두 사람은 정식 부부(成婚)가 되었다.' },
        { t: '상대 측 조건을 억지로 맞춰주며 결혼하지만 깊은 앙금이 남는다', eff: { wealth: -3, hp: -1, suspicion: 4, setRel: 'estranged' }, res: '화려한 결혼식 뒤 빚더미와 상처가 남아 겉만 부부인 동상이몽(貌合神离)의 날들이 시작되었다.' },
        { t: '「종이 한 장과 빚에 묶이지 말자.」 비혼 동반자로 남는다', eff: { hp: 2, fame: -1, loverFav: 2, setRel: 'unmarried_partner' }, res: '양가의 반대를 무릅쓰고 예단도 대출도 없는 자유로운 비혼 동반자(不婚伴侣)의 길을 택했다.' },
        { t: '「우리는 사랑이 아니라 거래를 하고 있어.」 파혼을 선언한다', eff: { dream: 1, hp: -1, action: 'breakup_voluntary' }, res: '상견례 자리의 차가운 공기만을 남긴 채 {lover}은(는) 아픈 전 연인(前任)으로 남았다.' }
      ]
    },
    {
      id: 'mod2_family_burden', ver: 'modern', part: 2, yearMin: 2021, once: true,
      req: { hasLover: true, notLoverTrait: 'playboy' },
      title: '고향에서 걸려온 송금 요청과 원가족의 경계선',
      text: '지방 고향에 계신 부모님의 병원비와 동생의 결혼 자금 지원 문제를 두고 두 사람의 가치관이 정면으로 충돌한다.\n「내가 장남/장녀로서 모른 척하면 부모님은 누가 모셔?」 vs 「우리 코가 석 자인데 끝없이 퍼줄 순 없잖아!」',
      opts: [
        { t: '매달 정해진 한도 내에서만 지원하기로 명확한 재무 원칙을 세운다', eff: { wit: 1, wealth: -1, loverFav: 2, suspicion: -1 }, res: '감정싸움 대신 냉정한 선 긋기에 성공하며 위태롭던 가정의 균형을 지켜냈다.' },
        { t: '상대의 반대에도 몰래 고향으로 목돈을 송금했다가 들통난다', hard: true, eff: { wealth: -2, loverFav: -3, suspicion: 5, setRel: 'estranged' }, res: '신뢰가 무너지면서 대화는 단절되었고, 관계는 돌이키기 힘든 냉각기로 접어들었다.' }
      ]
    },
    {
      id: 'hist2_family_gate_marriage', ver: 'hist', part: 2, once: true,
      req: { hasLover: true, notLoverTrait: 'playboy', notBlockSeriousRel: true },
      title: '붉은 혼서(婚書)와 문벌의 높은 담장',
      text: '장안에서 입지를 다진 두 사람 앞에 명문 세가의 깐깐한 가법과 빙폐(聘幣·예물), 정치적 이해관계가 얽히며 {lover}와(과) 중대한 기로에 선다.\n「가문의 어른들은 문벌이 맞지 않는다며 반대하오. 우리가 어떤 길로 나아가야 후회가 없겠소?」',
      opts: [
        { t: '가문을 설득하고 예물을 갖추어 당당히 정식 혼례를 올린다', eff: { wealth: -2, loverFav: 4, suspicion: -2, setRel: 'married' }, res: '장안의 축복 속에 정식 부부(明媒正娶)가 되었다. 어떤 난세도 함께 맞설 정통성을 얻었다.' },
        { t: '정치적 타협과 가문 조건에 맞춰 혼인했으나 마음의 빗장이 닫힌다', eff: { fame: 2, suspicion: 4, life: -1, setRel: 'estranged' }, res: '화려한 혼례 뒤 차가운 계산만이 남아 한 이불을 덮고도 경계하는 원우(怨偶)의 세월이 시작되었다.' },
        { t: '「혼서 한 장에 얽매이지 맙시다.」 평생의 강호 지기로 남는다', eff: { dream: 2, fame: -1, loverFav: 3, setRel: 'unmarried_partner' }, res: '세상의 예법을 초월해 오직 마음만으로 맺어진 강호의 지음(知己伴侣)이 되었다.' },
        { t: '「가문의 칼날이 그대를 향하게 둘 순 없소.」 눈물을 삼키며 결별한다', eff: { wit: 1, life: 1, action: 'breakup_voluntary' }, res: '서로의 안위를 위해 돌아선 발걸음. {lover}은(는) 장안의 달빛 아래 아련한 옛 인연(故人)으로 남았다.' }
      ]
    },
    {
      id: 'hist2_ex_reunion', ver: 'hist', part: 2, req: { hasExLover: true, exReason: 'forced' },
      title: '난세의 인파 속, 생이별했던 옛 이름 {exLover}',
      text: '평성궁의 강제 출궁과 전란의 소용돌이 속에서 원치 않게 헤어졌던 옛 정인 {exLover}와(과) 장안 저잣거리에서 기적처럼 다시 마주쳤다.\n{exLover}: 「…살아 계셨군요. 하늘이 무너져 흩어진 뒤로 단 하루도 그대의 안위를 잊은 적이 없소.」',
      opts: [
        { t: '하늘이 다시 이어준 인연을 붙잡고 장안에서 재결합한다', req: { hasLover: false }, eff: { rekindleEx: true, exFav: 4, dream: 1 }, res: '생사를 넘어 다시 맞잡은 두 손. 이제는 그 어떤 풍파도 두 사람을 갈라놓지 못한다.' },
        { t: '현재 정인({lover})을 떠올리며 무사함을 기뻐한 채 예의를 갖추어 물러선다', req: { hasLover: true }, eff: { loverFav: 2, suspicion: -1 }, res: '「살아계시니 그것으로 족합니다.」 아련한 과거를 가슴에 묻고 현재의 인연에게로 돌아갔다.' }
      ]
    },
    {
      id: 'mod2_romance_neglect', ver: 'modern', part: 2,
      req: { hasLover: true, loverNeglectTurns: 3, notLoverTrait: 'playboy' },
      title: '읽히지 않은 메시지, 식어버린 식탁',
      text: '일과 자기계발에만 매달려 기념일도, 안부 전화도 건너뛴 지 수개월째. 퇴근 후 마주한 {lover}의 표정이 낯설 만큼 차갑게 식어 있다.\n「우리는 연인이 아니라 그냥 같은 집을 쓰는 하숙생 같아. 네 인생에 내가 들어갈 자리가 있긴 해?」',
      opts: [
        { t: '모든 일정을 미루고 진심으로 사과하며 관계를 회복하려 애쓴다', eff: { loverFav: 2, dream: -1, hp: -1, resetNeglect: true }, res: '늦었지만 진심이 닿았다. 한동안 일의 속도를 늦추고 연인 곁을 지키며 위기를 넘겼다.' },
        { t: '「지금 내 상황이 얼마나 바쁜지 알면서 그래?」 변명하다 파국을 맞는다', eff: { fame: -1, action: 'breakup_voluntary' }, res: '서로의 상처만 남긴 채 이별했다. 주위에서도 연인을 내팽개친 사람이라는 씁쓸한 평판이 남았다.' }
      ]
    },
    {
      id: 'conseq_bad_reputation', part: 2, req: { isNotoriousLover: true },
      title: '꼬리표처럼 따라붙은 "박정함(薄情)"의 소문',
      text: '반복된 파혼과 바람기, 연인을 헌신짝처럼 버렸다는 소문이 업계(도성) 전체에 파다하게 퍼졌다. 중요한 혼담과 협력 자리에서조차 상대 측이 사생활 평판을 문제 삼기 시작한다.',
      opts: [
        { t: '낮아진 평판을 감수하고 자숙하며 일과 실력으로만 승부한다', eff: { fame: -2, wealth: -1, wit: 1 }, res: '연애와 혼인의 문은 좁아졌지만, 냉혹한 평가 속에서 홀로 서는 법을 택했다.' },
        { t: '새롭게 호감을 품은 상대에게 진심을 증명하려 필사적으로 매달린다', req: { hasLover: true }, eff: { wealth: -2, hp: -2, loverFav: 1, suspicion: 2 }, res: '과거의 전력 때문에 상대방 역시 쉽게 마음을 열지 못한다. 신뢰 회복의 길은 배로 험난하다.' }
      ]
    },

    // ------------------------------------------------------------------------
    // [E] 비연애 7단계 명암 차등 선택지 이벤트 (현대 2종 · 시대 2종 대칭)
    // ------------------------------------------------------------------------
    {
      id: 'dyn_mod_audit', ver: 'modern', part: 2,
      title: '감사팀의 불시 조사와 핵심 증인 {npc}',
      text: '부서 예산 집행과 프로젝트 실패 책임을 묻는 감사팀이 소집되었다. 결정적 열쇠를 쥔 동료 {npc}({relLabel})이(가) 증인석에 앉아 당신을 바라본다.',
      opts: [
        { t: '[{relLabel}] {npc}와(과) 맞춰둔 공동 방어 논리로 감사팀을 역공한다', req: { minTier: 2 }, eff: { fame: 2, wit: 1, npcFav: 1 }, res: '{npc}이(가) 결정적 증빙 자료를 꺼내 엄호했다. 위기가 오히려 두 사람의 입지를 굳히는 발판이 되었다!' },
        { t: '홀로 밤새 작성한 경위서를 제출하며 책임을 최소화한다', req: { minTier: -1, maxTier: 1 }, eff: { hp: -2, wealth: -1 }, res: '{npc}은(는) 침묵으로 일관했다. 혼자 모든 화살을 받아내며 간신히 징계만 면했다.' },
        { t: '[{relLabel}] {npc}이(가) 모든 책임을 당신에게 떠넘기는 녹취록을 제출했다!', req: { maxTier: -2 }, hard: true, eff: { fame: -3, wealth: -2, hp: -2 }, res: '묵혀두었던 원한이 칼날이 되어 돌아왔다. {npc}의 함정에 빠져 부서 내 입지가 크게 추락했다.' }
      ]
    },
    {
      id: 'dyn_mod_neighbor_crisis', ver: 'modern', part: 2, yearMin: 2020, yearMax: 2022,
      title: '봉쇄된 복도 끝, 이웃 {npc}의 방문 앞',
      text: '외출이 통제된 지 2주째, 고열과 식량 부족으로 쓰러지기 직전인 당신의 현관문 앞에 이웃 {npc}({relLabel})이(가) 서 있다.',
      opts: [
        { t: '[{relLabel}] {npc}이(가) 몰래 챙겨온 해열제와 채소 꾸러미를 건네받는다', req: { minTier: 2 }, eff: { hp: 3, npcFav: 2 }, res: '「이웃사촌이 이런 때 쓰라고 있는 거지!」 닫힌 철문 너머에서도 사람의 온기가 당신을 살렸다.' },
        { t: '[{relLabel}] {npc}이(가) 방역 수칙 위반을 트집 잡아 관리소에 민원을 넣었다!', req: { maxTier: -2 }, hard: true, eff: { hp: -2, fame: -2 }, res: '평소 쌓인 감정이 폭발한 {npc}의 악의적 신고로 격리 조치가 연장되며 곤욕을 치렀다.' }
      ]
    },
    {
      id: 'dyn_hist_impeach', ver: 'hist', part: 2,
      title: '조정 백관 앞의 탄핵 상소와 {npc}의 입',
      text: '반대파의 모함으로 어사대 탄핵 상소가 올라온 날, 같은 관아의 {npc}({relLabel})이(가) 황제 앞으로 나아간다.',
      opts: [
        { t: '[{relLabel}] {npc}이(가) 목숨을 건 변론 상소로 당신의 결백을 증언한다', req: { minTier: 2 }, eff: { fav: 2, life: 2, npcFav: 1 }, res: '관직을 걸고 변호해 준 {npc}의 충의에 황제마저 감동하여 누명을 벗었다!' },
        { t: '홀로 엎드려 조목조목 반박하며 처분을 기다린다', req: { minTier: -1, maxTier: 1 }, eff: { wit: 1, life: -1 }, res: '{npc}은(는) 눈을 내리깐 채 나서지 않았다. 홀로 버텨내며 간신히 파직만 면했다.' },
        { t: '[{relLabel}] {npc}이(가) 결정적인 위조 증거를 덧붙이며 쐐기를 박는다!', req: { maxTier: -2 }, hard: true, eff: { fav: -3, life: -3, wealth: -2 }, res: '원수가 된 {npc}의 냉혹한 일격에 관직과 가산이 한순간에 흔들렸다.' }
      ]
    },
    {
      id: 'dyn_hist_fangli_crisis', ver: 'hist', part: 2,
      title: '통금 북소리와 닫힌 방리(坊里) 대문 앞의 {npc}',
      text: '도성에 역병과 계엄령이 내려져 방리 문이 굳게 잠긴 밤, 구급 약재와 식량이 떨어져 위태로운 당신의 집 앞에 이웃 {npc}({relLabel})이(가) 서 있다.',
      opts: [
        { t: '[{relLabel}] {npc}이(가) 담장을 넘어 건넨 귀한 약재와 곡식을 받아 든다', req: { minTier: 2 }, eff: { life: 3, npcFav: 2 }, res: '「같은 방리에서 한솥밥 먹던 정이 있지 않소!」 이웃의 의리 덕분에 절체절명의 위기를 넘겼다.' },
        { t: '[{relLabel}] {npc}이(가) 야간 통금 위반과 역병 은닉 혐의로 순찰대에 밀고했다!', req: { maxTier: -2 }, hard: true, eff: { life: -2, fame: -2 }, res: '앙심을 품고 있던 {npc}의 밀고로 관아에 끌려가 모진 문초와 벌금을 물게 되었다.' }
      ]
    },

    // ------------------------------------------------------------------------
    // [F] 현대극 주력·맞선 6인 전용 연애 분기 (5종)
    // ------------------------------------------------------------------------
    { id: 'rom_linzhi_p1', ver: 'modern', part: 1, once: true, chars: ['린즈'], title: '새벽 두 시의 중관춘 야식 포장마차', text: '밤샘 배포를 마친 린즈가 캔맥주를 내민다.\n린즈: 「이젠 네가 내 옆에 없으면 프로젝트가 안 돌아가. 일 말고도, 네 옆자리를 나한테 줄 수 있을까?」', opts: [{ t: '캔맥주를 부딪치며 사수에서 연인으로 선을 넘는다', eff: { setLover: '린즈', loverFav: 6, dream: 1 }, res: '중관춘의 새벽바람 속에서 비밀 사내 연애가 시작되었다.' }, { t: '「선배는 제게 최고의 멘토예요.」 정중히 거절한다', eff: { wit: 1, fame: 1 }, res: '서로를 가장 신뢰하는 비즈니스 파트너로 남았다.' }] },
    { id: 'rom_wenyubai_p2', ver: 'modern', part: 2, yearMin: 2020, once: true, chars: ['원위바이'], title: '응급실 복도의 식어버린 도시락', text: '야간 당직과 방역 근무로 수척해진 의사 원위바이가 복도로 나와 손을 잡는다.\n원위바이: 「생일조차 못 챙겨줘서 미안해… 이런 내 곁이 버겁진 않아?」', opts: [{ t: '「네가 지키는 생명만큼 나도 우리 관계를 지킬게.」', eff: { setLover: '원위바이', loverFav: 4, hp: 1 }, res: '바쁜 일상 속에서도 서로의 가장 단단한 안식처가 되어주었다.' }, { t: '외로움과 불안감을 털어놓고 거리를 조정한다', eff: { loverFav: -2, wit: 1 }, res: '아픈 현실의 벽 앞에서 잠시 숨을 고르기로 했다.' }] },
    { id: 'rom_finance_p2', ver: 'modern', part: 2, yearMin: 2019, once: true, chars: ['천원', '리안란'], title: '대출 심사 창구와 엑셀 시트 위의 청혼', text: '금리와 시세를 분석하던 {char}이(가) 청약 통장 사본을 내민다.\n「우리가 베이징에서 흔들리지 않고 살 집과 노후는 내가 끝까지 책임질 수 있어. 나와 가정을 꾸릴래?」', opts: [{ t: '통장을 맞잡고 단단한 미래를 함께 약속한다', eff: { setLover: '{char}', loverFav: 4, wealth: 2 }, res: '숫자로 증명한 진심. 가장 안정적인 중산층 동반자가 되었다.' }, { t: '「결혼이 합병 계약서 같아서 숨이 막혀.」 거절한다', eff: { loverFav: -3, dream: 1 }, res: '설렘을 잃어버린 두 사람은 각자의 길을 걷기로 했다.' }] },
    { id: 'rom_rich_p2', ver: 'modern', part: 2, yearMin: 2022, once: true, chars: ['자하오', '바이자오자오'], title: '명품 시계를 내려놓은 포장마차의 고백', text: '가업 위기를 겪은 {char}이(가) 소탈한 차림으로 찾아왔다.\n「다 잃고 나니까 알겠더라. 조건 없이 내 옆에 남아줄 사람은 너뿐이라는 걸… 빈손인 나라도 받아줄 수 있어?」', opts: [{ t: '과거는 잊고 진심이 담긴 손을 따뜻하게 잡는다', eff: { setLover: '{char}', loverFav: 5, fame: 1 }, res: '화려한 껍데기가 사라진 자리에 진짜 사랑이 피어났다.' }, { t: '재기를 응원하는 좋은 친구로만 선을 긋는다', eff: { wit: 1, hp: 1 }, res: '연민과 사랑은 다르다는 걸 알기에 친구로 남았다.' }] },
    { id: 'rom_shensianqiu_p2', ver: 'modern', part: 2, yearMin: 2021, once: true, chars: ['선녠추'], title: '798 예술구의 일요일 오후, 붓을 쥔 손', text: '야근에 지친 당신의 휴대폰을 선녠추가 비행기 모드로 바꾸고 이젤 앞에 앉힌다.\n선녠추: 「여기선 누구의 경쟁자도 아니야. 네가 언제든 돌아와 쉴 수 있는 작업실이 되어줄게.」', opts: [{ t: '완벽주의를 내려놓고 그의 곁에서 휴식과 사랑을 택한다', eff: { setLover: '선녠추', loverFav: 4, hp: 3 }, res: '굳어 있던 마음이 녹아내리며 평생의 반려자를 만났다.' }, { t: '고마움을 전한 뒤 다시 도시의 전쟁터로 복귀한다', eff: { dream: 1, wit: 1 }, res: '잠시 숨을 고른 뒤 다시 자신의 야망을 향해 달리기 시작했다.' }] },

    // ------------------------------------------------------------------------
    // [G] 시대극 장안(2부) 연애 후보 8인 전용 연애 분기 (사전 교감 & fav>=4 반영)
    // ------------------------------------------------------------------------
    {
      id: 'rom_tang_liyan', ver: 'hist', part: 2, once: true, chars: ['리옌'], req: { fav: 4 },
      title: '주작대로의 야간 순찰과 내린 칼자루',
      text: '장안의 치안을 살피는 공무로 수차례 밤길을 함께 순찰하며 말없는 신뢰를 쌓아온 금오위 장교 리옌. 비 내리는 밤, 골목 어귀에서 그가 무거운 철갑 망토를 벗어 당신의 어깨에 덮어준다.\n리옌: 「금오위의 법도는 사사로움을 허락하지 않소. 허나 그대가 위험에 처하는 것만은 내 목숨을 걸고 막겠소.」',
      opts: [
        { t: '갑옷 위 차가운 손을 맞잡으며 마음을 받아들인다', eff: { setLover: '리옌', loverFav: 6, life: 1 }, res: '철혈의 무관과 맺은 약조. 혼란스러운 장안의 밤에도 든든한 방패가 생겼다.' },
        { t: '「장군의 앞길을 어지럽힐 순 없습니다.」 물러선다', eff: { fame: 1, wit: 1 }, res: '리옌은 묵묵히 포권으로 예를 표한 뒤 발걸음을 돌렸다.' }
      ]
    },
    {
      id: 'rom_tang_shangguan', ver: 'hist', part: 2, once: true, chars: ['상관완', '상관연'], req: { fav: 4 },
      title: '대명궁 연회 뒤뜰, 찢어진 혼서(婚書)',
      text: '시회와 궁중 연회에서 남몰래 서신을 주고받으며 서로의 고독을 위로해 온 명문가 영애가 대명궁 연회 뒤뜰로 당신을 불렀다. 그녀는 가문이 정한 정략혼 혼서를 촛불에 태우며 당신을 바라본다.\n「가문의 장기말로 살 바엔, 그대와 함께 이름 없는 필부로 살겠소. 나와 함께 담장을 넘겠소?」',
      opts: [
        { t: '타오르는 혼서 앞에서 손을 잡고 평생을 맹세한다', eff: { setLover: '{char}', loverFav: 6, dream: 1, fame: -1 }, res: '세상의 시선을 뒤로한 채 자유로운 인연이 시작되었다.' },
        { t: '가문의 보복과 현실을 떠올리며 그녀를 만류한다', eff: { wit: 1, life: 1 }, res: '눈물을 머금은 채 돌아서는 뒷모습이 달빛 아래 길게 드리워졌다.' }
      ]
    },
    {
      id: 'rom_tang_kangzhe', ver: 'hist', part: 2, once: true, chars: ['강저'], req: { fav: 4 },
      title: '서역으로 떠나는 낙타 방울 소리와 황금 열쇠',
      text: '서시(西市)의 상단 거래와 세무 문제를 함께 해결하며 서로의 배포에 반했던 대상단주 강저가 출정 전날 서시 창고의 황금 열쇠를 쥐여준다.\n강저: 「장안의 태평성대는 오래가지 않을 거요. 내 상단의 안주인이 되어 함께 사막 너머 새 세상으로 떠납시다.」',
      opts: [
        { t: '열쇠를 받아 쥐고 넓은 세상으로 함께 떠날 것을 약속한다', eff: { setLover: '강저', loverFav: 6, wealth: 2 }, res: '국경과 신분을 넘어선 당찬 동반자 관계가 맺어졌다.' },
        { t: '「제 뿌리는 이곳 장안에 있습니다.」 잔류를 택한다', eff: { fame: 1, life: 1 }, res: '강저는 아쉬운 미소를 남긴 채 석양을 향해 낙타 행렬을 이끌었다.' }
      ]
    },
    {
      id: 'rom_tang_guoying', ver: 'hist', part: 2, once: true, chars: ['곽영'], req: { fav: 4 },
      title: '곡강 연회 시회(詩會), 붓끝에 담긴 연서',
      text: '서책과 정사를 논하며 장안에서 가장 마음이 통하는 벗으로 지내온 한림원 학사 곽영이 유력 혼처를 물리치고 직접 지은 시를 건넨다.\n「세상의 모든 부귀영화가 그대와 차 한 잔 나누는 순간만 못하오. 내 평생의 지기(知己)가 되어주겠소?」',
      opts: [
        { t: '화답시를 읊으며 그의 순수한 진심을 받아들인다', eff: { setLover: '곽영', loverFav: 6, wit: 1 }, res: '먹향과 시구가 어우러진 낭만적인 연애가 시작되었다.' },
        { t: '「큰 뜻에 누가 될까 두렵습니다.」 벗으로 남길 청한다', eff: { dream: 1, wit: 1 }, res: '서로의 학문과 뜻을 응원하는 지음(知音)이 되었다.' }
      ]
    },
    {
      id: 'rom_tang_suyun', ver: 'hist', part: 2, once: true, chars: ['소운'], req: { fav: 4 },
      title: '이원(梨園) 달빛 아래 멈춘 예상우의곡',
      text: '화려한 무대 뒤편에서 남몰래 고민을 들어주며 유일하게 가면을 벗은 모습을 보여주던 교방 예인 소운이 모든 장식을 풀고 소박한 차림으로 앞에 선다.\n소운: 「만인의 박수보다 그대의 눈빛 하나가 내겐 전부였소. 이제 한 사람의 여인으로 곁에 서고 싶소.」',
      opts: [
        { t: '비단 외투를 둘러주며 연인이 될 것을 맹세한다', eff: { setLover: '소운', loverFav: 6, dream: 2 }, res: '장안 최고의 풍류와 예술을 나누는 애틋한 인연이 시작되었다.' },
        { t: '「그대의 춤은 온 천하의 보물입니다.」 무대를 격려한다', eff: { fame: 2 }, res: '소운은 다시 무대 위로 올라 전설적인 명성을 이어갔다.' }
      ]
    },
    {
      id: 'rom_tang_peixuan', ver: 'hist', part: 2, once: true, chars: ['배현'], req: { fav: 4 },
      title: '동관(潼關) 출정 전야의 옥패',
      text: '변방 군량과 병참 문제를 조율하며 생사고락을 함께 고민해 온 참모 배현이 전선으로 떠나기 전날 밤 집안의 옥패를 반으로 쪼개 건넨다.\n배현: 「반드시 살아 돌아와 나머지 반쪽을 맞추겠소. 그때까지 부디 무사히 기다려 주겠소?」',
      opts: [
        { t: '옥패를 품에 안고 전선이 끝나면 혼인할 것을 약조한다', eff: { setLover: '배현', loverFav: 6, life: 1 }, res: '생사를 건 기다림 속에서도 두 사람의 믿음은 강철처럼 단단해졌다.' },
        { t: '옥패를 돌려주며 「짐 없이 무사귀환만 하십시오」라고 배웅한다', eff: { wit: 1, fame: 1 }, res: '깊은 전우애를 남긴 채 배현은 북방의 모래바람 속으로 떠났다.' }
      ]
    },
    {
      id: 'rom_tang_chenmiao', ver: 'hist', part: 2, once: true, chars: ['진묘'], req: { fav: 4 },
      title: '종남산(終南山) 약초밭의 차 한 잔',
      text: '장안의 역병과 격무에 지칠 때마다 말없이 약탕을 달여주며 마음을 어루만져 주던 도관의 의녀 진묘가 당신의 맥을 짚으며 조용히 미소 짓는다.\n진묘: 「속세를 떠나 구름과 벗하며 살려 했는데, 그대 때문에 다시 세속의 인연에 마음이 흔들리는군요.」',
      opts: [
        { t: '속세의 욕심을 내려놓고 그녀와 평온한 삶을 약속한다', eff: { setLover: '진묘', loverFav: 6, life: 2 }, res: '치열한 장안 한복판에서도 흔들리지 않는 안식처를 얻었다.' },
        { t: '「도성에서 매듭지을 일이 남았습니다.」 치료만 받고 하산한다', eff: { life: 2, wit: 1 }, res: '몸과 마음을 추스른 뒤 다시 장안의 격랑 속으로 발걸음을 내디뎠다.' }
      ]
    },
    {
      id: 'rom_tang_lijun', ver: 'hist', part: 2, once: true, chars: ['이준'], req: { fav: 4 },
      title: '흥경궁(興慶宮) 연못가의 은밀한 밀약',
      text: '황실의 암투 속에서 서로의 패를 읽으며 위태로운 동맹을 이어온 종친 왕자 이준이 달빛 아래 호위를 물린 채 다가온다.\n이준: 「내 곁에 서는 순간, 영광만큼이나 거대한 칼날을 함께 마주할 것이오. 그래도 내 손을 잡겠소?」',
      opts: [
        { t: '위험을 감수하고 그의 야망과 사랑을 함께 짊어진다', hard: true, eff: { setLover: '이준', loverFav: 6, fav: 2, life: -1 }, res: '황실의 정점을 향한 위태롭고 격정적인 동행이 시작되었다.' },
        { t: '「황실의 소용돌이에 휘말릴 그릇이 못 됩니다.」 거절한다', eff: { life: 2 }, res: '위험한 권력의 중심에서 한발 물러나 안전을 지켜냈다.' }
      ]
    },

    // ------------------------------------------------------------------------
    // [H] 유혹 3종 (ver: 'hist' 통일) · 돌발 위기 4종 · 장안 동료 4인 3단계 연작
    // ------------------------------------------------------------------------
    { id: 'tempt_modern', ver: 'modern', trigger: 'hasLover_2turns', title: '늦은 밤 회식 자리와 비상계단', text: '술기운이 오른 {tempter}이(가) 비상계단에서 부른다.\n「{lover} 씨한텐 회식 길어졌다고 하면 되잖아… 오늘 밤 나랑 한 잔만 더 할래?」', opts: [{ t: '휴대폰을 엎어두고 잔을 부딪친다', hard: true, eff: { cheat: 1, tempterFav: 3, suspicion: 4, dream: 1 }, res: '새벽까지 이어진 밀회. 휴대폰에 {lover}의 부재중 전화가 찍혀 있다.' }, { t: '「오늘은 늦었어. 다음에 따로 커피 마시자.」', eff: { tempterFav: 1, suspicion: 2 }, res: '셔츠에 배어든 낯선 향수 냄새가 신경 쓰인다.' }, { t: '「미안, 집에 기다리는 사람이 있어 먼저 갈게.」', eff: { tempterFav: -2, loverFav: 2, suspicion: -1 }, res: '단호히 돌아서자 마음이 가볍다. {lover}에게 전화를 건다.' }] },
    { id: 'tempt_palace', ver: 'hist', part: 1, trigger: 'hasLover_2turns', title: '달빛 아래 연회 회랑', text: '동쪽 회랑에서 마주친 {tempter}이(가) 소매를 스친다.\n「{lover}와(과) 약조한 줄은 알지만… 잠시만 내 곁에 머물러 주오.」', opts: [{ t: '소매를 붙잡고 기둥 그림자 속으로 든다', hard: true, eff: { cheat: 1, tempterFav: 3, suspicion: 4, fav: 1 }, res: '달빛마저 숨죽인 짧은 밀회. 비단 소매에 향낭 내음이 깊게 배었다.' }, { t: '「궁중에 눈이 많습니다. 훗날 다시 뵙지요.」', eff: { tempterFav: 1, suspicion: 2 }, res: '회랑 끝에서 시녀 하나가 이쪽을 훔쳐보고 사라졌다.' }, { t: '「제 마음은 이미 정해진 이에게 있습니다.」', eff: { tempterFav: -2, loverFav: 2, life: 1 }, res: '흔들림 없이 돌아서자 불안이 씻은 듯 가라앉는다.' }] },
    { id: 'tempt_tang', ver: 'hist', part: 2, trigger: 'hasLover_2turns', title: '버드나무 드리운 곡강(曲江) 뱃놀이', text: '화방선 선미에서 {tempter}이(가) 손을 내민다.\n「{lover}에게 얽매여 장안의 좋은 봄밤을 그냥 보내기엔 아깝지 않소? 강 한가운데로 배를 띄웁시다.」', opts: [{ t: '내민 손을 잡고 비단 발 안으로 들어선다', hard: true, eff: { cheat: 1, tempterFav: 3, suspicion: 4, fame: 1 }, res: '붉은 초롱불 아래 돌이킬 수 없는 밤이 깊어간다. 다음 날 장안에 소문이 퍼진다.' }, { t: '「술이 과합니다. 뱃머리에서 바람만 쐬겠습니다.」', eff: { tempterFav: 1, suspicion: 2 }, res: '같은 배에서 밤을 새웠다는 사실이 의심을 샀다.' }, { t: '「약속한 이가 강가에서 기다립니다. 먼저 내리겠습니다.」', eff: { tempterFav: -2, loverFav: 2, suspicion: -1 }, res: '뭍으로 내리니 등불을 들고 서성이던 {lover}이(가) 환하게 달려온다.' }] },

    { id: 'sudden_mod_crash', ver: 'modern', part: 2, type: 'sudden', title: '돌발: 지인의 코인·P2P 투자 권유와 상장 폐지', text: '동창이 "확실한 내부 정보"라며 권유한 거래소 서버가 일주일 만에 폐쇄되었다.', opts: [{ t: '빠르게 손절하고 법적 자료를 모아 피해를 최소화한다', eff: { wit: 1, wealth: -1, hp: -1 }, res: '수업료는 치렀지만 전 재산을 날리는 최악은 막았다.' }, { t: '영끌 대출까지 동원해 물타기를 시도한다', hard: true, eff: { wealth: -3, hp: -2 }, res: '원금마저 증발하며 마이너스 통장만 남았다.' }] },
    { id: 'sudden_hist_ambush', ver: 'hist', part: 2, type: 'sudden', title: '돌발: 농우(隴右) 가도에서 끊긴 서역 상단 소식', text: '전 재산을 투자한 비단 상단이 변방 토번군의 약탈로 연락이 두절되었다는 급보가 날아들었다.', opts: [{ t: '서시 인맥과 통행 문서를 동원해 남은 화물이라도 회수한다', eff: { wit: 1, wealth: -1, life: -1 }, res: '절반은 잃었으나 기민한 수습 덕분에 파산만은 면했다.' }, { t: '가산까지 저당 잡혀 2차 상단을 무리하게 파견한다', hard: true, eff: { wealth: -3, life: -2 }, res: '폭설까지 겹치며 가문이 빈털터리가 되었다.' }] },
    { id: 'sudden_mod_leak', ver: 'modern', part: 2, type: 'sudden', title: '돌발: 핵심 기획안 유출과 희생양 지목', text: '경쟁사에 기획안이 유출되면서 감사팀이 당신의 메신저 로그를 문제 삼기 시작했다.', opts: [{ t: '신뢰를 쌓아둔 사내 동료에게 서버 로그 증언을 부탁한다', req: { oathCount: 1 }, eff: { fame: 2, wit: 1 }, res: '동료가 결정적 접속 기록을 제출해 누명을 벗고 진범을 색출했다!' }, { t: '홀로 밤새 원본 히스토리를 복원해 결백을 입증한다', eff: { wit: 1, hp: -2 }, res: '결백은 증명했으나 과로로 병원 신세를 졌다.' }] },
    { id: 'sudden_hist_letter', ver: 'hist', part: 2, type: 'sudden', title: '돌발: 침소에서 발견된 위조 반역 밀서', text: '어사대 관리들이 들이닥쳐 당신의 서책 사이에서 반역 세력과 내통한 밀서를 꺼내 들었다.', opts: [{ t: '생사지교(生死之交)를 맺은 장안의 맹우에게 급히 전갈을 보낸다', req: { oathCount: 1 }, eff: { fame: 2, life: 1 }, res: '맹우가 필적 감정과 알리바이를 확보해 어사대 앞에서 무고함을 밝혀냈다!' }, { t: '홀로 옥사에 끌려가 모진 심문을 버텨내며 결백을 주장한다', eff: { wit: 1, life: -2 }, res: '목숨은 건졌으나 고초를 겪은 후유증이 깊다.' }] },

    { id: 'ally_zy_1', era: 'tang', stage: 1, char: '정위안', title: '호부 창고의 누락된 장부', text: '하급 문관 정위안이 밤늦게 등잔불 아래서 주판을 튕기며 장부 착오에 진땀을 흘리고 있다.', opts: [{ t: '밤을 새워 계산 착오를 함께 찾아준다', eff: { wit: 1, life: -1, ally_zy: 2 }, res: '「이 빚은 정위안의 이름으로 반드시 기록해 두겠소.」' }, { t: '차 한 주전자를 두고 인맥만 터둔다', eff: { ally_zy: 1 }, res: '관아에 드나들 때 든든한 안면이 생겼다.' }] },
    { id: 'ally_zy_2', era: 'tang', stage: 2, char: '정위안', req: { ally_zy: 2 }, title: '누명과 칙령 문서', text: '투옥 위기에 처하자 정위안이 위험을 무릅쓰고 출입 패찰과 면죄 공문을 빼돌려 건넨다.', opts: [{ t: '패찰을 받아 들고 손을 굳게 잡는다', eff: { life: 2, ally_zy: 2 }, res: '「법도는 사람을 살리기 위해 있는 것이오. 날이 밝기 전에 서문을 나서시오!」' }] },
    { id: 'ally_zy_3', era: 'tang', stage: 3, char: '정위안', req: { ally_zy: 4, yearMin: 755 }, title: '756년, 피난길의 마지막 관문', text: '반란군이 들이닥치는 혼란 속, 정위안이 불타는 관아에서 당신의 호적과 재산 문서를 안고 나타난다.', opts: [{ t: '「도성이 무너져도 우리의 신의는 무너지지 않소.」', eff: { life: 1, wit: 1, oath: '정위안' }, res: '두 사람은 난세를 함께 헤쳐 나갈 생사지교(生死之交)의 맹세를 맺었다.' }] },
    { id: 'ally_sq_1', era: 'tang', stage: 1, char: '쑤치', title: '호병 가게 뒷골목의 추격전', text: '금오위 순찰대를 피해 도망치던 서시 정보상 쑤치가 당신의 소매 뒤로 몸을 숨긴다.', opts: [{ t: '시치미를 떼고 순찰대에게 엉뚱한 골목을 가리킨다', eff: { life: -1, wealth: 1, ally_sq: 2 }, res: '「간이 배 밖으로 나왔군! 장안에서 귀와 눈이 필요하면 쑤치를 찾으시오.」' }, { t: '한 걸음 물러나 순찰대가 지나가길 기다린다', eff: { ally_sq: 1 }, res: '고발하지 않은 것에 쑤치가 은근한 호의를 품었다.' }] },
    { id: 'ally_sq_2', era: 'tang', stage: 2, char: '쑤치', req: { ally_sq: 2 }, title: '귀족의 약점 장부', text: '권력자의 횡포에 몰리자 쑤치가 그 집안의 은밀한 비리 기록을 헐값에 넘겨준다.', opts: [{ t: '장부를 받아 들고 반격의 기회를 잡는다', eff: { wit: 1, fame: 1, ally_sq: 2 }, res: '「옛날 술값 대신 치르는 셈 치지. 제대로 한 방 먹여주라고.」' }] },
    { id: 'ally_sq_3', era: 'tang', stage: 3, char: '쑤치', req: { ally_sq: 4, yearMin: 755 }, title: '서역으로 향하는 마지막 상단', text: '전란을 피해 서역으로 떠나는 마지막 낙타 상단 자리를 비워두고 쑤치가 당신을 기다린다.', opts: [{ t: '「목숨을 건 도박이라면 자네와 판돈을 걸겠네.」', eff: { wealth: 2, oath: '쑤치' }, res: '모래바람을 뚫고 서문 밖으로 나서며 두 사람은 생사지교(生死之交)가 되었다.' }] },
    { id: 'ally_ay_1', era: 'tang', stage: 1, char: '안옌', title: '끊어진 비파 줄', text: '연회 직전 비파 줄이 끊어져 난처해진 교방 악공 안옌에게 여분의 명주실을 건넨다.', opts: [{ t: '조율하는 곁을 지키며 곡조의 여백에 대해 말을 건넨다', eff: { dream: 1, ally_ay: 2 }, res: '「내 곡조의 쉼표를 알아들은 이는 그대가 처음이오.」' }, { t: '말없이 묵례만 하고 자리를 비켜준다', eff: { ally_ay: 1 }, res: '안옌이 조용히 고개를 숙여 예를 표한 뒤 무대에 올랐다.' }] },
    { id: 'ally_ay_2', era: 'tang', stage: 2, char: '안옌', req: { ally_ay: 2 }, title: '연회장의 독주(毒酒) 경고', text: '궁중 연회 중 연주하던 안옌이 갑자기 곡조를 격하게 꺾어 잔을 들지 말라는 신호를 보낸다.', opts: [{ t: '눈치를 채고 일부러 소매로 술잔을 엎지른다', eff: { life: 2, ally_ay: 2 }, res: '「거문고 줄은 팽팽하면 끊어지지만, 사람은 눈치가 없으면 목숨을 잃소.」' }] },
    { id: 'ally_ay_3', era: 'tang', stage: 3, char: '안옌', req: { ally_ay: 4, yearMin: 755 }, title: '폐허가 된 곡강지의 마지막 합주', text: '불탄 누각 아래서 비파를 안고 있던 안옌이 당신을 발견하고 부서진 악기 대신 단검을 쥐여준다.', opts: [{ t: '「태평성대의 노래는 끝났어도, 우리의 인연은 이어질 것이오.」', eff: { dream: 1, life: 1, oath: '안옌' }, res: '잿더미가 된 장안 한복판에서 두 사람은 생사지교(生死之交)를 맺었다.' }] },
    { id: 'ally_sa_1', era: 'tang', stage: 1, char: '스아랑', title: '주점의 시비와 흉터', text: '장안 한량들이 삭방군 척후장 스아랑을 촌뜨기라 조롱하며 시비를 건다.', opts: [{ t: '술값을 대신 치러주며 변방을 지키는 노고에 잔을 올린다', eff: { fame: 1, ally_sa: 2 }, res: '「…장안 놈들은 변방의 모래바람을 모르지. 스아랑이라 부르게.」' }, { t: '싸움이 번지기 전에 주점 주인을 불러 정리한다', eff: { life: 1, ally_sa: 1 }, res: '스아랑이 주먹을 풀고 무뚝뚝하게 고개를 끄덕였다.' }] },
    { id: 'ally_sa_2', era: 'tang', stage: 2, char: '스아랑', req: { ally_sa: 2 }, title: '자객의 칼날을 막아선 방패', text: '밤길 괴한이 덮치자 어둠 속에서 나타난 스아랑이 맨손으로 칼날을 꺾어 제압한다.', opts: [{ t: '상처를 확인하며 그의 곁에 선다', eff: { life: 2, ally_sa: 2 }, res: '「내 등 뒤를 맡길 놈이 장안에 하나쯤은 있어야지.」' }] },
    { id: 'ally_sa_3', era: 'tang', stage: 3, char: '스아랑', req: { ally_sa: 4, yearMin: 755 }, title: '함락 직전의 동관(潼關) 방어선', text: '피투성이가 된 갑옷 차림의 스아랑이 당신을 말에 태워 탈출시키려 한다.', opts: [{ t: '「장군은 사지로 가고 나만 살라니, 말도 안 되는 소리 마시오!」', eff: { life: 1, fame: 1, oath: '스아랑' }, res: '창검이 빗발치는 관문 앞에서 끝까지 함께 싸우기로 맹세하며 생사지교(生死之交)가 되었다.' }] }
  ],

  // ==========================================================================
  // 3. 시대 배경 카드 (현대 2016~2026 4종 · 당나라 개원~천보 4종 고증 완결판)
  // ==========================================================================
  culture2020s: [
    { id: 'cult_qr', ver: 'modern', yearMin: 2016, yearMax: 2018, title: '지갑 없는 거리, QR코드(扫码)', text: '노점부터 택시까지 스마트폰 하나면 모든 결제가 끝나는 시대.', opts: [{ t: '핀테크 흐름을 적극 활용해 생활 반경을 넓힌다', eff: { wit: 1, wealth: 1 }, res: '일상의 효율을 끌어올렸다.' }, { t: '디지털 격차에 소외된 어르신들을 돕는다', eff: { fame: 1, hp: 1 }, res: '바쁜 도시 속 따뜻한 온기를 나눴다.' }] },
    { id: 'cult_996', ver: 'modern', yearMin: 2019, yearMax: 2021, title: '996.ICU와 중관춘의 불야성', text: '아침 9시 출근, 밤 9시 퇴근, 주 6일 근무. "996으로 일하면 중환자실에 간다"는 외침이 번진다.', opts: [{ t: '젊음을 갈아 넣어 연봉과 스톡옵션을 노린다', eff: { wealth: 2, dream: 1, hp: -2 }, res: '통장 잔고만큼은 확실히 불어났다.' }, { t: '건강을 최우선으로 지키며 정시 퇴근을 사수한다', eff: { hp: 2, wealth: -1 }, res: '무너지지 않을 체력과 저녁을 지켰다.' }] },
    { id: 'cult_tangping', ver: 'modern', yearMin: 2021, yearMax: 2024, title: '내권(内卷)을 거부하는 탕핑(躺平) 선언', text: '무한 경쟁에 지친 청년들 사이에서 소비를 줄이고 누워 지내는 "탕핑족"이 화제가 된다.', opts: [{ t: '체면 소비를 끊고 나만의 속도로 내실을 다진다', eff: { hp: 2, wealth: 1 }, res: '진짜 원하는 삶의 크기가 보이기 시작했다.' }, { t: '남들이 멈출 때 한 발 더 내디뎌 승진 기회를 잡는다', eff: { fame: 1, wit: 1, hp: -1 }, res: '팀 내 핵심 보직을 차지했다.' }] },
    { id: 'cult_ai', ver: 'modern', yearMin: 2023, yearMax: 2026, title: '생성형 AI 열풍과 직무 재편', text: '보고서부터 코딩, 디자인까지 AI 도구가 순식간에 처리하는 거센 기술 혁명이 밀려온다.', opts: [{ t: 'AI 워크플로우를 가장 먼저 익혀 대체 불가능한 인재가 된다', eff: { wit: 2, dream: 1 }, res: '서핑보드 위에 올라타듯 새로운 전성기를 열었다.' }, { t: 'AI가 대체할 수 없는 인간적 소통과 영업력을 강화한다', eff: { fame: 1, loverFav: 1 }, res: '사람의 마음을 움직이며 단단한 신뢰를 쌓았다.' }] }
  ],

  cultureTang700s: [
    {
      id: 'cult_tang_poetry', ver: 'hist', yearMin: 726, yearMax: 732,
      title: '장안을 수놓는 성당(盛唐)의 시회(詩會)와 포도주',
      text: '개원성세의 평화 속에 장안의 누각마다 시인 묵객들이 모여 서역 포도주를 기울이며 산수시와 변새시를 읊는 풍류가 절정에 달했다.',
      opts: [
        { t: '시회에 적극 참여해 유려한 시구로 문인·관료들과 교류한다', eff: { wit: 1, fame: 1 }, res: '빼어난 문재(文才)를 인정받으며 장안 문단과 관가에 이름을 알렸다.' },
        { t: '풍류에 취하기보다 시회 뒤편의 실무 정보와 인맥을 차분히 정리한다', eff: { wealth: 1, life: 1 }, res: '화려한 연회 속에서도 실속을 챙기며 단단한 기반을 다졌다.' }
      ]
    },
    {
      id: 'cult_tang_huxuan', ver: 'hist', yearMin: 733, yearMax: 741,
      title: '붉은 융단 위의 회오리, 서역 호선무(胡旋舞) 열풍',
      text: '비단길을 건너온 소그드 악사들의 북소리에 맞춰 팽이처럼 춤추는 호선무가 장안의 연회장을 휩쓸고 있다.',
      opts: [
        { t: '호화로운 연회에 적극 참여해 서역 사신·호상들과 교류한다', eff: { wealth: 2, dream: 1, life: -1 }, res: '국제도시 장안의 화려한 인맥과 재물이 손안에 들어왔다.' },
        { t: '사치스러운 연회 대신 본업과 학문 수양에 매진하며 내실을 지킨다', eff: { life: 2, wit: 1 }, res: '들뜬 태평성대 속에서도 흔들리지 않는 단단한 기반을 다졌다.' }
      ]
    },
    {
      id: 'cult_tang_taoism', ver: 'hist', yearMin: 742, yearMax: 750,
      title: '종남산(終南山)의 흰 구름, 은거와 도교 수양 열풍',
      text: '재상의 독단과 치열한 출세 경쟁에 지친 선비들 사이에서 산수에 은거하며 노장사상과 양생술을 닦는 풍조가 퍼진다.',
      opts: [
        { t: '무리한 출세 경쟁을 멈추고 양생술과 마음 수양으로 건강을 지킨다', eff: { life: 2, wealth: 1 }, res: '지친 심신을 회복하며 다가올 격랑을 버텨낼 체력을 비축했다.' },
        { t: '남들이 한발 물러설 때 오히려 조정의 핵심 실무를 맡아 입지를 굳힌다', eff: { fame: 1, fav: 1, life: -1 }, res: '권력의 공백을 파고들어 조정 내 핵심 보직을 차지했다.' }
      ]
    },
    {
      id: 'cult_tang_fanzhen', ver: 'hist', yearMin: 751, yearMax: 756,
      title: '어양(漁陽)에서 불어오는 불길한 바람과 장안의 취생몽사',
      text: '세 개 번진의 병권을 쥔 절도사 안록산이 막대한 진상품을 바치며 황실의 총애를 독차지하는 사이, 변경의 전운과 불길한 소문이 장안 저잣거리에 스며든다.',
      opts: [
        { t: '군량·비상 자금을 미리 확보하고 피난 경로를 점검해 난세에 대비한다', eff: { wit: 2, life: 1 }, res: '모두가 태평성대에 취해 있을 때 위기를 읽은 덕분에 생존의 열쇠를 쥐었다.' },
        { t: '불안해하는 정인({lover})과 가족을 다독이며 끝까지 함께할 것을 맹세한다', req: { hasLover: true }, eff: { fame: 1, loverFav: 1 }, res: '폭풍전야의 도성 속에서도 서로를 향한 믿음이 가장 든든한 방패가 되었다.' }
      ]
    }
  ],

  // ==========================================================================
  // 4. 분리 배치된 대칭 엔딩 확장 (현대 +8종 · 시대 +5종)
  // ==========================================================================
  endings: {
    modern: [
      { id: 'end_mod_ai', grade: 'happy', title: '시대의 파도를 탄 유니콘 창업가', cond: 'year>=2024&&dream>=9&&wit>=9&&wealth>=8', text: '반지하 셋방의 청년은 20년 뒤 중관춘 스카이라인을 내려다보는 IT 기업 대표가 되어 시대의 모든 변곡점을 기회로 바꿔냈다.' },
      { id: 'end_mod_golden_marriage', grade: 'happy', title: '비바람을 견뎌낸 베이징의 백년가약', cond: 'relStatus==="married"&&loverFav>=8&&suspicion<=2', text: '차이리와 대출, 996의 파도를 모두 함께 건넜다. 서로의 가장 못난 민낯까지 끌어안은 두 사람은 베이징의 불빛 아래 가장 단단한 가정을 일궈냈다.' },
      { id: 'end_mod_free_partners', grade: 'happy', title: '혼인신고서 없이도 영원을 걷는 동반자', cond: 'relStatus==="unmarried_partner"&&loverFav>=7&&hp>=6', text: '세상이 정해둔 결혼의 규격과 예단의 굴레를 벗어던졌다. 각자의 이름과 삶을 온전히 지킨 채 나란히 걷는 두 사람의 선택은 시대를 앞선 사랑이 되었다.' },
      { id: 'end_mod_ex', grade: 'happy', title: '돌고 돌아 다시 잡은 첫사랑의 손', cond: 'rekindleEx&&exFav>=8&&suspicion<=3', text: '10~20대의 서툴렀던 이별은 서로를 빚어내는 시간이었다. 2026년 봄, 두 사람은 이제 어떤 현실 앞에서도 손을 놓지 않는다.' },
      { id: 'end_mod_slow', grade: 'neutral', title: '오환(五环)을 벗어나 찾은 찻집의 오후', cond: 'hp>=7&&wealth>=5&&dream<=5', text: '끝없는 내권과 35세 위기의 쳇바퀴에서 스스로 내려와 여유로운 지방 성도의 오후와 소박한 평온을 택했다.' },
      { id: 'end_mod_oath', grade: 'neutral', title: '사랑보다 질긴 20년의 전우애', cond: '!hasLover&&oathCount>=1&&wealth>=6', text: '연인도 가족도 아니지만 베이징의 추운 겨울을 함께 버텨낸 친구와 작은 사무실에서 앞으로의 20년도 함께할 것을 약속한다.' },
      { id: 'end_mod_playboy_ruin', grade: 'bad', title: '신기루 같은 사랑에 모든 것을 바친 대가', cond: 'ruinedByPlayboy&&wealth<=1&&year>=2020', text: '위험한 매력과 달콤한 거짓말에 휘둘려 청춘의 시간과 재산, 평판까지 모두 소진했다. 화려했던 연인이 떠난 자리에는 감당할 수 없는 빚과 깊은 후회만이 남았다.' },
      { id: 'end_mod_debt', grade: 'bad', title: '회색 콘크리트 아래 무너진 청춘', cond: 'wealth<=0&&year>=2020', text: '영끌 주택 대출과 구조조정, 불황이 한꺼번에 덮쳤다. 경매로 넘어간 아파트 열쇠를 반납하고 나서는 길, 공허함만이 남았다.' }
    ],
    hist: [
      { id: 'end_hist_guard', grade: 'happy', title: '불타는 장안을 건너 새 시대를 연 맹우들', cond: 'part===2&&oathCount>=2&&life>=6&&fame>=7', text: '안사의 난 화마 속에서도 목숨을 걸고 함께한 생사지교(生死之交)의 벗들과 백성을 지켜낸 당신의 이름은 전설로 남았다.' },
      { id: 'end_hist_noble_couple', grade: 'happy', title: '장안의 풍파를 이겨낸 백년해로의 명문가', cond: 'relStatus==="married"&&loverFav>=8&&life>=6', text: '문벌의 장벽과 안사의 난이라는 거대한 격랑 속에서도 두 사람은 끝까지 서로의 손을 놓지 않았다. 정식 부부로서 가문과 백성을 지켜낸 이야기는 미담으로 남았다.' },
      { id: 'end_hist_free_soulmates', grade: 'happy', title: '예법을 넘어선 천하의 지음(知音)', cond: 'relStatus==="unmarried_partner"&&loverFav>=7&&dream>=7', text: '혼서도, 가문의 족쇄도 두 사람을 가두지 못했다. 장안의 누각과 강남의 산수를 함께 유람하며 시와 술을 나누는 두 사람은 자유로운 반려가 되었다.' },
      { id: 'end_hist_silk', grade: 'happy', title: '낙타 방울 소리 따라 떠난 두 사람의 유랑', cond: 'part===2&&hasLover&&loverFav>=9&&suspicion<=2', text: '장안의 영화도 암투도 모두 뒤로한 채, 서역으로 향하는 비단길의 노을 아래 사랑하는 이와 나란히 끝없는 자유를 달린다.' },
      { id: 'end_hist_playboy_ruin', grade: 'bad', title: '장안의 풍류에 홀려 가산을 탕진한 신세', cond: 'part===2&&ruinedByPlayboy&&wealth<=1', text: '호색한의 감언이설을 진심이라 믿고 가산과 인맥을 모두 내어주었으나, 남은 것은 배신과 조롱뿐이었다. 쓸쓸히 도성을 떠나는 길에 찬 바람만이 옷깃을 파고든다.' }
    ]
  }
};