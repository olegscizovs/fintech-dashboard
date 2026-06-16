/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async headers() {
    return [
      {
        // Prevent stale CSS on soft-refresh for pages, but preserve caching for static/versioned assets
        source: '/((?!_next/static|static|favicon.ico).*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-cache, must-revalidate',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
