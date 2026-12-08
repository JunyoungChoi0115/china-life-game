# 캠퍼스 콘텐츠 현대극 이전 2차 패치

## 적용 대상
- `public/game/js/eras/beijing.js` 한 파일만 수정합니다.
- `campus.js`, `engine.js`, `common.js`, `relations.js`는 수정하지 않습니다.
- 기존 `BJ_CP_apple`, `BJ_CP_letter`, `BJ_CP_steal`은 보존합니다.

## 적용 방법 (Codespaces 터미널)
저장소 루트(`/workspaces/china-life-game`)에서 아래 명령을 실행합니다.

```bash
python3 campus_transfer_phase2.py
npm run check
git diff --check
git diff --stat
```

검증에서 오류가 나거나 이벤트가 중복되었다는 메시지가 나오면 추가로 실행하지 말고 현재 파일 상태를 확인하세요.

## 이번 수정
- 신규: `BJ_CP_yuandan` — 원단 문예 공연, 2006년 첫 장면
- 신규: `BJ_CP_train` — 하늘길 열차, 2007년 고3 여름 이후
- 보완: `BJ_CP_star` — 구옌 한 명 고정에서 현재 연애 후보 최대 2명 동적 선택으로 변경
- 보완: `BJ_CP_gradbook` — 2010년에서 2011년으로 이동, 후보 동적 선택
- 원단 공연의 듀엣 결과에 이어폰 한쪽을 나누는 원본 캠퍼스 모티프를 반영했습니다.

## 적용 후 확인
`npm run check`가 통과하면 게임에서 현대극을 새로 시작해 다음을 확인합니다.
1. 2005년 두 번째 학교 장면 이후 원단 문예 공연이 나오는지
2. 2007년 `고3의 여름` 이후 하늘길 열차가 나오는지
3. 유리병 속의 별에서 고정된 구옌 외에 다른 연애 후보도 표시되는지
4. 졸업 앨범 이벤트가 2011년 졸업 장면 직전에 나오는지
