/** @type {import('next').NextConfig} */
module.exports = {
  async redirects() {
    return [
      { source: '/game', destination: '/game/index.html', permanent: false },
    ];
  },
};
