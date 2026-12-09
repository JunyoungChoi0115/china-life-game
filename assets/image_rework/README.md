# image_rework

이미지 재생성 작업용 폴더입니다.

## 원칙

- 이 폴더는 이미지 재생성 작업용 **임시 보관 폴더**입니다.
- 기존 게임 이미지의 원본(`public/game/img/`)은 변경하지 않습니다.
- 새 이미지 생성 후 기존 파일과 **비교하기 위한 용도**입니다.
- 게임 연결 및 플레이 테스트가 끝나기 전까지 원본을 삭제하지 않습니다.
- 2D와 실사 이미지를 **혼합하지 않습니다.**
- 현대극 주인공은 성장 단계별로 **동일 인물의 얼굴 연속성**을 유지해야 합니다.

## 폴더 구조

```
image_rework/
├── 2d/
│   ├── general/       (7개)  원본: public/game/img/2d/
│   └── protagonist/   (8개)  원본: public/game/img/2d/
├── real/
│   ├── general/       (9개)  원본: public/game/img/real/
│   └── protagonist/   (8개)  원본: public/game/img/real/
└── README.md
```

복사본의 파일명은 원본과 동일합니다.

## 파일 목록

### 2D 일반 캐릭터 (`2d/general/`)
luxiao, cp_desk_f, cp_desk_m, cp_best_m, cp_chuhang, cp_sujin, cp_wenyan (모두 `.jpg`)

### 실사 일반 캐릭터 (`real/general/`)
alan, anu, best_f, blind_hi_f, blind_hi_m, chang, chenmo, cliu, cp_best_f (모두 `.jpg`)

### 현대극 주인공 성장 단계 (`2d/protagonist/`, `real/protagonist/`)
me_modern_f, me_modern_f_hs, me_modern_f_uni, me_modern_f_y,
me_modern_m, me_modern_m_hs, me_modern_m_uni, me_modern_m_y (모두 `.jpg`)

## 작업 현황 (stage: add regenerated character portraits)

### 완료 여부
- 재생성 이미지 24장을 지정 폴더에 배치 완료 (기존 복사본을 같은 파일명의 새 이미지로 교체).
  - `2d/general/` 7장, `real/general/` 9장, `real/protagonist/` 8장
- `2d/protagonist/` 8장은 이번 작업 대상이 아니므로 **기존 복사본 그대로** 유지.
- `public/game/img/` 원본과 게임 코드(이미지 경로)는 변경하지 않았고, 새 이미지는 게임에 **아직 연결하지 않음**.
- 원본 형식이 PNG(RGBA)여서 JPG로 변환함 (품질 95, 크로마 서브샘플링 4:4:4, 보정·리사이즈 없음). 알파 채널은 전부 완전 불투명(255)이라 배경 합성 없이 변환됨.

### 이미지 검수 결과
- 개수: 2D 일반 7 + 실사 일반 9 + 주인공 실사 8 = 총 24장, 누락·추가 파일 없음.
- 파일명: 목록과 정확히 일치, 모두 정상적으로 열림 (JPEG / RGB).
- 중복: 24장 모두 서로 다른 파일이며, `public/game/img/` 원본과도 동일한 파일 없음.
- 변환 충실도: PNG 대비 채널당 최대 픽셀 차이 12 이하 (JPEG 품질 95 수준).
- 대응 확인: 시각 확인으로 캐릭터·성장 단계가 기존 원본 구성과 일치함.
- 크기·비율 (모두 3:4 = 0.75):

| 그룹 | 해상도 | 장수 |
|---|---|---|
| 2d/general | 1728×2304 | 7 |
| real/general | 1728×2304 (alan) | 1 |
| real/general | 864×1152 (anu, best_f, blind_hi_f, blind_hi_m, chang, chenmo, cliu, cp_best_f) | 8 |
| real/protagonist | 1728×2304 | 8 |

### 게임 연결 전 참고
- 기존 원본은 정사각형(예: 2D 400×400, 실사 일부 200×200)이거나 다른 비율(예: me_modern_f 300×630)이라, 연결 시 표시 크기·잘라내기(`object-fit`)를 확인해야 함.
- 실사 일반 8장은 해상도가 다른 이미지(1728×2304)의 절반(864×1152)임.
- 일부 이미지 우측 하단에 작은 ✦ 마크가 보임. 이미지는 수정하지 않았음.

### 파일명 변경 (게임 연결 전 정리, 이미지 내용은 그대로)
코드가 실제로 읽는 이름에 맞추기 위한 이름 변경이며, `public/game/img/`와 게임 코드는 수정하지 않았음.

| 기존 이름 | 새 이름 | 이유 |
|---|---|---|
| `real/general/blind_hi_f.jpg` | `real/general/blind_hi_f_adult.jpg` | 소개팅 화면은 `_adult`를 항상 먼저 읽음 |
| `real/general/blind_hi_m.jpg` | `real/general/blind_hi_m_adult.jpg` | 위와 같음 |
| `real/protagonist/me_modern_f_hs.jpg` | `real/protagonist/me_modern_west_f_hs.jpg` | 공용 `_hs`는 도달 불가, 서부 여자 고교 자리에 배치 |
| `real/protagonist/me_modern_m_hs.jpg` | `real/protagonist/me_modern_sd_m_hs.jpg` | 공용 `_hs`는 도달 불가, 산둥 남자 고교 자리에 배치 |

- `me_modern_f_y.jpg`는 어느 경로에서도 도달하지 않아 이름 변경 없이 보관.
- 于甜甜(`cp_best_f`·`best_f_uni`·`best_f`)는 2D 기준으로 고교=앞머리·후드, 대학=긴 웨이브 머리, 성인=올림머리로 새로 제작 예정이며 고교·대학 파일 순서가 기존과 반대임.

### 于甜甜(위톈톈) 2D 3장 확정 (나노바나나 생성, 임시 고정)
- `2d/general/cp_best_f.jpg`(고교: 앞머리·낮은 포니테일·격자 후드), `best_f_uni.jpg`(대학: 긴 웨이브 머리·니트·밀크티), `best_f.jpg`(성인: 올림머리·앞치마·빵집). 1728×2304, PNG→JPG(품질 95, 4:4:4), 알파 전부 불투명.
- **기존 2D 고교·대학 이미지와 순서가 반대임**: 기존 `cp_best_f`(긴 웨이브)는 대학 느낌, 기존 `best_f_uni`(앞머리·후드)는 고교 느낌이어서 새 이미지는 단계에 맞게 이름 배정.
- 고교·성인 이미지 우측 하단에 ✦ 마크가 있음(수정하지 않음).
- 실사(`real/`)는 생성 한도로 이번에는 교체하지 않음. 추후 수정 필요: `real/best_f.jpg`(교실·운동복, 성인 설정 불일치), `real/best_f_uni`(기존 파일, 다른 인상). `real/cp_best_f.jpg`(고교)는 유지.
