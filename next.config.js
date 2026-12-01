/** @type {import('next').NextConfig} */
module.exports = {
  async redirects() {
    return [
      { source: '/', destination: '/game/index.html', permanent: false },
      { source: '/game', destination: '/game/index.html', permanent: false },
    ];
  },
};
