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
