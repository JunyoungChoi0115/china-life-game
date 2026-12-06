import './globals.css';

export const metadata = {
  title: '中国人生游戏 · 중국 인생 게임',
  description: '중국에서 태어났다면, 당신은 어떤 인생을 살았을까? 북위 궁궐·당 장안·2000년대 베이징에서 선택이 바꾸는 55가지 결말.',
  metadataBase: new URL('https://china-life-game-hsk-100.vercel.app'),
  openGraph: {
    title: '中国人生游戏 · 중국에서 태어났다면?',
    description: '북위 궁궐·당 장안·2000년대 베이징. 한 번의 선택이 연인과 원수, 결말을 바꿉니다.',
    images: [{ url: '/og.jpg', width: 1200, height: 630 }],
    type: 'website',
  },
  twitter: { card: 'summary_large_image', images: ['/og.jpg'] },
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
