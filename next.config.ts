import type { NextConfig } from 'next';

const isStandalone = process.env.BUILD_TARGET === 'standalone';

const securityHeaders = [
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactCompiler: true,
  output: isStandalone ? 'standalone' : undefined,
  images: {
    dangerouslyAllowLocalIP: false,
    remotePatterns: [
      // Allow only image hosts you own/control (e.g., your CDN or Supabase bucket)
    ],
  },
  experimental: {
    serverActions: {
      // Populate on commercial hosting if behind a reverse proxy/custom domain
      allowedOrigins: process.env.ALLOWED_ACTION_ORIGINS
        ? process.env.ALLOWED_ACTION_ORIGINS.split(',')
        : undefined,
    },
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;