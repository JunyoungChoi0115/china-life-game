import './globals.css';

export const metadata = {
  title: '中国人生游戏 · 중국 인생 게임',
  description: '선택 하나하나가 인생을 바꾸는 중국 배경 인생 게임',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@700;900&family=Noto+Sans+KR:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
