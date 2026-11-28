import type { NextConfig } from 'next';

// Allow next/image to optimise landing-page hero images served from the API host.
const apiUrl = new URL(process.env.API_BASE_URL ?? 'http://127.0.0.1:8000/api/v1');

// Old-site URLs → their closest new page, one 301 hop each (SEO audit, Nov 2026).
const OLD_URLS: [source: string, destination: string][] = [
  ['/home', '/'],
  ['/ac-service', '/services/ac-service'],
  ['/tv-service', '/services/tv-service'],
  ['/washingmachine-service', '/services/washing-machine-repair'],
  ['/refrigarator-service', '/services/refrigerator-repair'], // typo in the old URL: keep this redirect permanently
  ['/home-improvement-service', '/services'],
  ['/contact.html', '/contact'],
  ['/gallery', '/about'], // until a gallery of real job photos exists
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [
      ...OLD_URLS.map(([source, destination]) => ({ source, destination, statusCode: 301 as const })),
      // Thrissur doesn't offer plumbing or electrical work: send those old pages to the town page.
      { source: '/thrissur/:town/:service(plumbing|electrical)', destination: '/thrissur/:town', statusCode: 301 as const },
    ];
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: apiUrl.protocol.replace(':', '') as 'http' | 'https',
        hostname: apiUrl.hostname,
        port: apiUrl.port,
        pathname: '/media/**',
      },
    ],
  },
};

export default nextConfig;
