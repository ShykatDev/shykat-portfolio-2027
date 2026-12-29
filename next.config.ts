import type { NextConfig } from 'next';

const config: NextConfig = {
  // the drawings own their canvases, so they must not be started twice in development
  reactStrictMode: false,
  async headers() {
    return [{ source: '/:dir(img|work)/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }] }];
  },
};
export default config;
