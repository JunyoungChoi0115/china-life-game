# 교정 콘텐츠의 현대극 통합 기록

교정 모드의 독립 실행 데이터 파일은 제거했습니다. 고교·대학 시절의 주요 사건, 인물, 관계, 진로 선택은 현대극 `MODERN`으로 이전했습니다.

## 현재 구조
- 현대극 데이터: `public/game/js/eras/beijing.js`
- 구형 교정 저장 변환: `public/game/js/engine.js`의 `migrateCampusSave()`
- 공통 관계·상태 시스템: `public/game/js/events/common.js`
- `public/game/js/expansions/campus_rumor.js`는 현대극의 학교·대학 루머 확장이므로 유지합니다.
- 독립 교정 모드 파일 `public/game/js/eras/campus.js`는 삭제했습니다.

## 저장 데이터 호환
구형 저장의 시대 키 `campus`는 불러오는 과정에서 `modern`으로 변환됩니다. 기존 성별, 이름, 진행 연도, 기록, 현금, 관계와 주요 플래그를 유지하고, 구형 인물 ID와 스탯·결말 플래그는 현대극 ID와 체계로 대응합니다. 2005년 이전 진행은 현대극 첫 학교 장면으로 이어집니다.

## 확인 사항
- 수정된 게임 데이터 JavaScript의 구문 검사
- 신규 이전 이벤트 ID 중복 검사
- 구형 저장 변환 함수의 합성 저장 데이터 테스트

브라우저 실플레이 및 전체 `npm run check`는 별도로 실행해야 합니다.
