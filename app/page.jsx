
import LoginGate from './app/login-gate';
const STYLES = [
  { id: 'real', name: '실사판', zh: '实拍版', desc: '드라마 스틸 같은 실사 인물' },
  { id: '2d', name: '2D판', zh: '插画版', desc: '먹선과 수채로 그린 인물' },
];

const VERSIONS = [
  { zh: '北漂', ko: '북표 · 베이징 2005–2024' },
  { zh: '平城宫秘史', ko: '평성궁 비사 · 북위 436–452' },
  { zh: '长安', ko: '장안 · 당 725–756' },
  { zh: '校园青春', ko: '교정 · 청두 2003–2010' },
];

export default function Home() {
  return (
    <LoginGate>
      <main>
        <h1>中国人生游戏</h1>
        <p className="sub">선택 하나하나가 인생을 바꾸는 중국 배경 인생 게임</p>

        <h2>화풍을 고르세요 · 选择画风</h2>
        <div className="pick">
          {STYLES.map((s) => (
            <a key={s.id} href={`/game/index.html?style=${s.id}`}>
              <img src={`/game/img/thumb/style_${s.id}.jpg`} alt="" />
              <div>
                <b>
                  {s.name} <small>{s.zh}</small>
                </b>
                <span>{s.desc}</span>
              </div>
            </a>
          ))}
        </div>
        <p className="hint">인물과 선택지는 두 판이 같아요. 게임 시작 화면의 ‘화풍 바꾸기’로 언제든 돌아올 수 있어요.</p>

        <h2>네 가지 인생 · 四段人生</h2>
        <ul className="vers">
          {VERSIONS.map((v) => (
            <li key={v.zh}>
              <b>{v.zh}</b>
              <span>{v.ko}</span>
            </li>
          ))}
        </ul>
      </main>
    </LoginGate>
  );
}
