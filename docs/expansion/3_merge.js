// 1) 비혼 전용 이벤트(8종) 및 엔딩(4종) 병합
CHINA_LIFE_EXPANSION.events.push(...CHINA_LIFE_EXPANSION_UPGRADE_2_5.soloEvents);
CHINA_LIFE_EXPANSION.endings.modern.unshift(...CHINA_LIFE_EXPANSION_UPGRADE_2_5.soloEndings.modern);
CHINA_LIFE_EXPANSION.endings.hist.unshift(...CHINA_LIFE_EXPANSION_UPGRADE_2_5.soloEndings.hist);

// 2) 연애 시작 시 비혼 스택(soloMastery) 자동 초기화 연동
const _origStartRomance = CHINA_LIFE_EXPANSION.rules.startRomance;
CHINA_LIFE_EXPANSION.rules.startRomance = function(S, name, trait = 'normal') {
  _origStartRomance.call(this, S, name, trait);
  S.soloMastery = 0;
};

// 3) req / eff 파서에 soloMastery 연결
const _origCheckReq = CHINA_LIFE_EXPANSION.parsers.checkReq;
CHINA_LIFE_EXPANSION.parsers.checkReq = (S, req) => {
  if (!_origCheckReq(S, req)) return false;
  if (typeof req?.soloMastery === 'number' && (S.soloMastery || 0) < req.soloMastery) return false;
  return true;
};

const _origApplyEff = CHINA_LIFE_EXPANSION.parsers.applyEff;
CHINA_LIFE_EXPANSION.parsers.applyEff = (S, eff) => {
  _origApplyEff(S, eff);
  if (eff?.soloMastery) S.soloMastery = (S.soloMastery || 0) + eff.soloMastery;
};

// 4) 턴 종료 UI 렌더링 시 소문 피드 호출
// const rumor = CHINA_LIFE_EXPANSION_UPGRADE_2_5.rumorFeed.generate(S, S.ver, currentNpcName);