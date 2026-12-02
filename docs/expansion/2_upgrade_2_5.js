const CHINA_LIFE_EXPANSION_UPGRADE_2_5 = {
  // ==========================================================================
  // [UPDATE 2] 실시간 평판·소문 피드 엔진 (중복 방지 + 1부 초반 소문 확장)
  // ==========================================================================
  rumorFeed: {
    generate(S, ver = 'modern', npcName = '동료') {
      const pool = this.templates[ver] || this.templates.modern;
      const matched = pool.filter(item => item.check(S));
      const basePool = matched.length ? matched : pool.filter(item => item.fallback);

      // 직전 턴에 출력된 소문과 중복되지 않도록 필터링 (후보가 2개 이상일 때)
      const nonRepeat = basePool.filter(item => item.text !== S.lastRumorText);
      const candidates = nonRepeat.length ? nonRepeat : basePool;
      const picked = candidates[Math.floor(Math.random() * candidates.length)];

      S.lastRumorText = picked.text;

      return {
        tag: picked.tag,
        text: picked.text
          .replace(/\{lover\}/g, S.lover || '그 사람')
          .replace(/\{exLover\}/g, S.exLover || '옛 인연')
          .replace(/\{npc\}/g, npcName)
      };
    },

    templates: {
      modern: [
        // [1부 전용] 대학·사회 초년생 시절 소문
        {
          tag: '🏫 캠퍼스 대나무숲',
          check: S => (S.year || 2006) <= 2010 && (S.wit || 0) >= 5,
          text: '「도서관 폐관 시간까지 스탠드 켜고 전공 서적 파는 독종이 있다던데, 대기업 공채는 따 놓은 당상이래.」'
        },
        {
          tag: '🥟 반지하 골목 분식집',
          check: S => (S.year || 2006) >= 2010 && (S.year || 2006) <= 2015 && (S.wealth || 0) <= 3,
          text: '「새벽 첫차 타려고 매일 5시에 골목 뛰어가는 신입사원 봤어? 악착같이 버티는 게 꼭 성공할 상이야.」'
        },
        // [2부 및 공통] 호색한 루트 진행 중
        {
          tag: '💬 업계 익명 단톡방',
          check: S => S.hasLover && S.loverTrait === 'playboy',
          text: '「요즘 싼리툰 한량 {lover}이랑 사귄다며? 주변에서 다 뜯어말리던데 정신 차려야 할 텐데…」'
        },
        // 호색한에게 당한 뒤
        {
          tag: '📱 위챗 모멘트(朋友圈) 찌라시',
          check: S => S.ruinedByPlayboy,
          text: '「한때 잘나가던 북표 에이스였는데, 사람 잘못 만나서 카드값 메워주다 빈털터리 됐다는 소문 들었어?」'
        },
        // 상습 이별·파혼 평판
        {
          tag: '☕ 중관춘 카페 수군거림',
          check: S => (S.badBreakupCount || 0) >= 2 && !S.hasLover,
          text: '「일머리는 확실한데 연애는 너무 냉정하대. {exLover}이랑 깨질 때도 뒤도 안 돌아봤다잖아.」'
        },
        // 정식 혼인·동거 안정기
        {
          tag: '❤️ 위챗 모멘트 좋아요 99+',
          check: S => S.hasLover && (S.relStatus === 'married' || S.relStatus === 'cohabiting') && (S.suspicion || 0) <= 2,
          text: '「베이징 살이 빡빡하다지만 {lover} 커플 보면 부럽더라. 둘이 합쳐서 드디어 자리 잡았대!」'
        },
        // 동상이몽·위기 상태
        {
          tag: '👀 사내 휴게실 뒷말',
          check: S => S.hasLover && S.relStatus === 'estranged',
          text: '「겉으론 멀쩡해 보이는데 {lover}이랑 요즘 냉전 중인가 봐. 퇴근하고도 집에 안 들어가더라.」'
        },
        // 생사지교(우정) 달성
        {
          tag: '🍻 궈마오 이자카야 목격담',
          check: S => (S.oathCount || 0) >= 1,
          text: '「의리 하나는 진짜 끝내주지. 프로젝트 터졌을 때도 {npc}이랑 끝까지 등 맞대고 버텨냈다잖아.」'
        },
        // 장기 독신·비혼 고수
        {
          tag: '✨ 샤오홍슈(小红书) 화제글',
          check: S => !S.hasLover && (S.soloMastery || 0) >= 2,
          text: '「연애·결혼 안 하고 혼자 커리어랑 자산 키우는 비혼주의 선배로 후배들 사이에서 롤모델이래!」'
        },
        // 자산가·성공
        {
          tag: '📈 IT 업계 뉴스레터',
          check: S => (S.wealth || 0) >= 8 && (S.fame || 0) >= 7,
          text: '「반지하에서 시작해 자수성가한 입지전적 인물. 요즘 헤드헌터들이 영입 1순위로 꼽는 중!」'
        },
        // 기본(Fallback)
        {
          tag: '🚇 출근길 지하철 10호선',
          fallback: true,
          check: () => true,
          text: '「오늘도 수천만 북표 청춘들과 함께 하루를 버텨냈다. 베이징의 네온사인은 밤늦도록 꺼지지 않는다.」'
        }
      ],

      hist: [
        // [1부 전용] 평성궁 궁인 시절 소문
        {
          tag: '🏯 액정국(掖庭局) 우물가 소문',
          check: S => (S.part || 1) === 1 && (S.fav || 0) >= 4,
          text: '「이번에 들어온 신입 궁인 솜씨가 보통이 아니라더군. 상궁마마께서도 흐뭇하게 지켜보신다 하오.」'
        },
        {
          tag: '❄️ 자미성(紫微城) 회랑 순찰병 잡담',
          check: S => (S.part || 1) === 1 && (S.wit || 0) >= 4,
          text: '「칼바람 부는 밤 당직에도 흐트러짐이 없으니, 훗날 출궁하더라도 큰 인물이 될 상이야.」'
        },
        // [2부 및 공통] 호색한 루트 진행 중
        {
          tag: '🍶 평강방(平康坊) 주점 풍문',
          check: S => S.hasLover && S.loverTrait === 'playboy',
          text: '「장안 제일의 한량 {lover}에게 마음을 빼앗겼다더군. 벗들이 그리 말렸건만 가산까지 털어줄 판이라니 혀를 찰 노릇이야.」'
        },
        // 호색한에게 당한 뒤
        {
          tag: '📜 동시(東市) 저잣거리 험담',
          check: S => S.ruinedByPlayboy,
          text: '「풍류객의 달콤한 혀에 속아 곳간과 명예를 다 날렸다지? 장안 사교계에서 웃음거리가 되었다더군.」'
        },
        // 상습 이별·파혼 평판
        {
          tag: '🍵 곡강(曲江) 찻집 소문',
          check: S => (S.badBreakupCount || 0) >= 2 && !S.hasLover,
          text: '「재주와 기개는 비범하나 정이 얼음장 같다고 하오. {exLover}와 연을 끊을 때도 눈 하나 깜짝 안 했다더군.」'
        },
        // 정식 혼인·생사동맹 안정기
        {
          tag: '🏮 장안 108방 미담',
          check: S => S.hasLover && (S.relStatus === 'married' || S.relStatus === 'cohabiting') && (S.suspicion || 0) <= 2,
          text: '「{lover}와(과) 맺은 인연은 난세에도 흔들리지 않는 반석 같소. 장안 사람들이 모두 부러워하는 한 쌍이라오.」'
        },
        // 원우·냉전 상태
        {
          tag: '🕯️ 관아 복도의 낮은 수군거림',
          check: S => S.hasLover && S.relStatus === 'estranged',
          text: '「{lover}와(과) 한 지붕 아래 살면서도 서신 한 장 나누지 않는 원우(怨偶)가 되었다는 소문이 파다하오.」'
        },
        // 생사지교 달성
        {
          tag: '⚔️ 서시(西市) 객잔의 의리담',
          check: S => (S.oathCount || 0) >= 1,
          text: '「목숨이 오가는 정쟁 속에서도 {npc}와(과) 생사를 함께한 의리의 선비라오. 사나이(여장부)라면 저리 살아야지!」'
        },
        // 독신·은거 고수
        {
          tag: '⛰️ 종남산(終南山) 도관의 칭송',
          check: S => !S.hasLover && (S.soloMastery || 0) >= 2,
          text: '「세속의 혼담과 파벌을 모두 물리치고 홀로 도(道)와 학문을 닦는 고고한 선비로 장안에 이름이 높소.」'
        },
        // 고위 관직·거부
        {
          tag: '👑 주작대로의 명성',
          check: S => (S.fame || 0) >= 7 && ((S.fav || 0) >= 7 || (S.wealth || 0) >= 8),
          text: '「한미한 출신을 딛고 장안 정계의 핵심으로 우뚝 섰소. 이제는 귀족 자제들조차 함부로 대하지 못한다더군.」'
        },
        // 기본(Fallback)
        {
          tag: '🥁 장안 모고(暮鼓) 소리',
          fallback: true,
          check: () => true,
          text: '「해가 저물며 통금을 알리는 북소리가 108방에 울려 퍼진다. 천하의 도읍 장안의 하루가 또다시 저문다.」'
        }
      ]
    }
  },

  // ==========================================================================
  // [UPDATE 5] 비혼·독신주의(솔로 루트) 전용 심화 + 위기 이벤트 (현대 4종 · 시대 4종)
  // ==========================================================================
  soloEvents: [
    // [현대] 1. 맞선 강요 돌파 및 공식 비혼 선언
    {
      id: 'solo_mod_1_declare', ver: 'modern', part: 2, yearMin: 2017, once: true,
      req: { hasLover: false, notLoverTrait: 'playboy' },
      title: '인민공원 맞선 코너(相亲角)의 A4 용지와 비혼 선언',
      text: '부모님이 당신의 학력·연봉·키가 적힌 A4 용지를 들고 주말마다 공원 맞선 코너에 나간다는 사실을 알았다. 친척들까지 "서른 넘으면 상품 가치 떨어진다"며 압박을 쏟아낸다.',
      opts: [
        {
          t: '「제 인생의 주인은 저예요.」 부모님께 정식으로 비혼과 경제적 독립을 선언한다',
          eff: { dream: 2, hp: 1, fame: -1, soloMastery: 1 },
          res: '한바탕 폭풍이 지나간 뒤, 누구의 시선에도 휘둘리지 않는 온전한 자유를 손에 넣었다.'
        },
        {
          t: '부모님 체면을 생각해 형식적인 맞선 자리만 몇 번 나간 뒤 조용히 정리한다',
          eff: { wit: 1, fame: 1, hp: -1 },
          res: '효도와 독립 사이에서 영리하게 줄타기하며 불필요한 가족 갈등을 최소화했다.'
        }
      ]
    },
    // [현대] 2. 비혼 위기: 새벽 응급실과 보호자 서명란
    {
      id: 'solo_mod_crisis_er', ver: 'modern', part: 2, yearMin: 2019, once: true,
      req: { hasLover: false, soloMastery: 1 },
      title: '새벽 세 시의 응급실, 비어 있는 보호자 서명란',
      text: '과로와 급성 위경련으로 새벽 응급실에 실려 왔다. 링거를 맞으며 수술·입원 동의서의 "보호자 연락처" 칸을 바라보는 순간, 1인 가구의 고독이 차갑게 밀려온다.',
      opts: [
        {
          t: '생사지교를 맺은 친구 {npc}에게 전화를 걸어 보호자 서명을 부탁한다',
          req: { oathCount: 1 },
          eff: { hp: 2, npcFav: 2, soloMastery: 1 },
          res: '「가족보다 나은 친구가 바로 옆에 있잖아!」 한달음에 달려온 {npc} 덕분에 피붙이 이상의 든든한 연대를 확인했다.'
        },
        {
          t: '고향 부모님이 걱정하실까 봐 숨긴 채 혼자 링거를 맞으며 밤을 버텨낸다',
          eff: { hp: -2, wealth: -1, wit: 1 },
          res: '간병인 비용을 치르고 홀로 퇴원하는 길, 건강과 비상금 관리가 비혼 생활의 생명선임을 뼈저리게 깨달았다.'
        }
      ]
    },
    // [현대] 3. 1인 가구 라이프스타일 & 코리빙(Co-living) 창업/투자
    {
      id: 'solo_mod_2_coliving', ver: 'modern', part: 2, yearMin: 2020, once: true,
      req: { hasLover: false, soloMastery: 1 },
      title: '1억 명 1인 가구 시대: 나만을 위한 스튜디오와 코리빙 프로젝트',
      text: '혼자 사는 청년들이 급증하면서 "싱글 이코노미(单身经济)"가 거대한 시장으로 떠올랐다. 결혼 자금으로 모아둔 목돈을 오롯이 나 자신과 새로운 1인 주거 사업에 쓸 기회가 왔다.',
      opts: [
        {
          t: '비혼 직장인들을 위한 프리미엄 1인 코리빙·커뮤니티 사업에 투자한다',
          eff: { wealth: 2, dream: 2, wit: 1, soloMastery: 1 },
          res: '가족 대신 취향으로 연결된 새로운 1인 가구 생태계를 구축하며 큰 수익과 명성을 얻었다!'
        },
        {
          t: '베이징 도심의 채광 좋은 1인 아파트를 매입해 완벽한 나만의 성을 꾸민다',
          eff: { hp: 3, wealth: -1, soloMastery: 1 },
          res: '퇴근 후 누구에게도 방해받지 않는 나만의 공간에서 최고의 삶의 질을 누리기 시작했다.'
        }
      ]
    },
    // [현대] 4. 비혼 40대의 노후 설계 및 친구들과의 실버 연대
    {
      id: 'solo_mod_3_silver_pact', ver: 'modern', part: 2, yearMin: 2024, once: true,
      req: { hasLover: false, soloMastery: 2 },
      title: '윈난성 다리(大理)의 햇살과 비혼 동지들의 은퇴 신탁',
      text: '마흔을 바라보는 나이. 같은 길을 걷는 비혼 친구 {npc}({relLabel})이(가) 노후 의료 신탁과 윈난성 다리의 공동 휴양 하우스 매입을 제안해 온다.',
      opts: [
        {
          t: '신탁 계약서에 서명하고 일과 휴식이 공존하는 자유로운 노후를 확정한다',
          eff: { hp: 2, wealth: 1, npcFav: 2, soloMastery: 1 },
          res: '혈연이나 혼인 제도에 기대지 않고도 스스로 설계한 가장 단단한 노후 안전망이 완성되었다.'
        },
        {
          t: '아직은 도시의 최전선에서 더 달리고 싶다며 독립적인 커리어를 이어간다',
          eff: { dream: 2, wit: 1, soloMastery: 1 },
          res: '나이는 숫자에 불과하다. 홀로 서기에 완벽히 통달한 프로페셔널의 행보는 멈추지 않는다.'
        }
      ]
    },

    // [시대] 1. 명문가 혼담 거절 및 독신 선언
    {
      id: 'solo_hist_1_declare', ver: 'hist', part: 2, once: true,
      req: { hasLover: false, notLoverTrait: 'playboy' },
      title: '중매쟁이의 비단 함과 독신(獨身)의 맹세',
      text: '장안에서 입지가 오르자 유력 가문에서 혼담과 지참금을 앞세워 매파(媒婆)를 보내왔다. 혼인을 하면 가문의 후광을 얻지만, 파벌의 장기말이 되어 자유를 잃게 된다.',
      opts: [
        {
          t: '「천하의 큰일을 도모하는 데 가문의 굴레를 쓰지 않겠소.」 혼담을 정중히 물리친다',
          eff: { dream: 2, wit: 1, fame: -1, soloMastery: 1 },
          res: '파벌의 울타리를 거부하고 오직 자신의 실력과 기개만으로 장안을 헤쳐 나가기로 결심했다.'
        },
        {
          t: '혼인은 미루되 예물을 정중히 돌려보내며 가문과 원만한 우호 관계만 유지한다',
          eff: { wit: 1, fame: 1, life: 1 },
          res: '적을 만들지 않는 노련한 처세로 자유와 명분을 모두 지켜냈다.'
        }
      ]
    },
    // [시대] 2. 비혼 위기: 혼맥 없는 고립무원 견제
    {
      id: 'solo_hist_crisis_rumor', ver: 'hist', part: 2, once: true,
      req: { hasLover: false, soloMastery: 1 },
      title: '혼맥 없는 고립무원(孤立無援), 문벌 귀족들의 공세',
      text: '유력 가문과 통혼하지 않은 당신을 만만히 본 권문세가 자제들이 "뒤를 봐줄 처가도, 외가도 없는 외톨이"라며 핵심 요직에서 당신을 밀어내려 획책한다.',
      opts: [
        {
          t: '생사지교를 맺은 맹우와 치밀한 실무 기록으로 귀족 파벌의 비리를 역공한다',
          req: { wit: 7 },
          eff: { fame: 2, fav: 1, soloMastery: 1 },
          res: '혼맥이 없어도 실력과 신의만으로 파벌을 꺾을 수 있음을 증명하며 조정의 판도를 뒤흔들었다!'
        },
        {
          t: '정면충돌을 피하고 한직으로 물러나 조용히 때를 기다린다',
          eff: { life: 1, fame: -1, fav: -1 },
          res: '관직은 한 계단 낮아졌으나 권력의 칼날을 피하며 내실을 다졌다.'
        }
      ]
    },
    // [시대] 3. 종남산 별업 경영 및 문인·협객 후원
    {
      id: 'solo_hist_2_hermitage', ver: 'hist', part: 2, once: true,
      req: { hasLover: false, soloMastery: 1 },
      title: '종남산(終南山) 자락의 별업(別業)과 천하의 식객들',
      text: '혼례와 가문 부양에 쓸 재물을 아껴 종남산 자락에 고즈넉한 별업과 서재를 마련했다. 가문에 얽매이지 않은 자유로운 처소에 천하의 시인과 협객들이 모여든다.',
      opts: [
        {
          t: '장서각을 열고 가난한 선비와 협객들을 후원하며 독자적인 세력을 키운다',
          eff: { fame: 2, wit: 2, wealth: -1, soloMastery: 1 },
          res: '혈연이 아닌 뜻으로 모인 문객들이 당신을 따르며 장안에서 무시 못 할 독자적 명망을 얻었다!'
        },
        {
          t: '약초밭과 찻밭을 가꾸며 속세의 정쟁에서 한발 물러난 유유자적한 삶을 즐긴다',
          eff: { life: 3, wealth: 1, soloMastery: 1 },
          res: '누구에게도 매이지 않는 신선 같은 삶 속에서 심신이 맑아지고 수명이 길어졌다.'
        }
      ]
    },
    // [시대] 4. 안사의 난 전야, 홀몸이기에 가능한 결단
    {
      id: 'solo_hist_3_wanderer', ver: 'hist', part: 2, yearMin: 754, once: true,
      req: { hasLover: false, soloMastery: 2 },
      title: '가솔의 짐이 없는 발걸음, 강남으로 향하는 돛단배',
      text: '전란의 먹구름이 장안을 덮칠 때, 수십 명의 처자식과 가솔을 이끌어야 하는 귀족들은 피난길조차 막막해 발을 구른다. 그러나 홀몸인 당신의 행장은 가볍기만 하다.',
      opts: [
        {
          t: '전 재산을 은표와 귀한 서책으로 바꾸어 강남의 명승지로 유유히 떠난다',
          eff: { life: 2, wealth: 2, soloMastery: 1 },
          res: '난세의 불길을 유유히 빠져나와 강남의 물안개 속에서 새로운 황금기를 열었다.'
        },
        {
          t: '홀몸인 이점을 살려 피난민과 벗({npc})들의 탈출을 돕는 의협(義俠)의 길을 걷는다',
          eff: { fame: 3, npcFav: 2, life: -1, soloMastery: 1 },
          res: '지킬 가족이 없기에 오히려 만인의 방패가 될 수 있었다. 당신의 의로운 이름은 후세에 길이 남았다.'
        }
      ]
    }
  ],

  // ==========================================================================
  // [UPDATE 5] 비혼·독신 전용 신규 엔딩 4종 (해피 2종 + 현실 노멀/배드 2종)
  // ==========================================================================
  soloEndings: {
    modern: [
      {
        id: 'end_mod_solo_icon', grade: 'happy',
        title: '혼자서도 완벽한 북경의 1인 기업가',
        cond: '!hasLover&&soloMastery>=3&&wealth>=7&&hp>=6',
        text: '결혼이라는 정해진 각본을 거부하고 오롯이 자신의 이름 석 자로 베이징에 우뚝 섰다. 탄탄한 자산과 건강한 몸, 그리고 마음을 나누는 벗들과 함께 누구보다 자유롭고 풍요로운 인생 2막을 연다.'
      },
      {
        id: 'end_mod_solo_lonely', grade: 'neutral',
        title: '네온사인 아래 고독한 1인 가구의 밤',
        cond: '!hasLover&&soloMastery>=2&&(wealth<=3||hp<=3)',
        text: '자유를 택해 홀로 섰으나, 높은 물가와 야근 속에 자산과 건강을 모두 챙기기란 쉽지 않았다. 배달 음식으로 끼니를 때우며 창밖의 불빛을 바라보는 밤, 자유의 대가가 문득 서늘하게 다가온다.'
      }
    ],
    hist: [
      {
        id: 'end_hist_solo_sage', grade: 'happy',
        title: '종남산의 푸른 학, 천하를 유람하는 자유인',
        cond: 'part===2&&!hasLover&&soloMastery>=3&&life>=6',
        text: '문벌의 혼서도, 권력의 족쇄도 당신을 얽매지 못했다. 전란의 시대를 홀가분히 건너 강남의 산수와 종남산의 구름을 벗 삼아 시와 술을 즐기는 당신의 삶은 당대 최고의 풍류로 기록되었다.'
      },
      {
        id: 'end_hist_solo_hermit_poor', grade: 'neutral',
        title: '가문도 처자식도 없는 초야의 늙은 선비',
        cond: 'part===2&&!hasLover&&soloMastery>=2&&(wealth<=3||life<=3)',
        text: '세속의 인연과 권세를 모두 물리쳤으나, 난세 속에서 의지할 가솔조차 없이 낡은 암자에서 홀로 세월을 보낸다. 청빈하고 자유로웠으나 겨울밤의 찬 바람만은 유난히 시렸다.'
      }
    ]
  }
};