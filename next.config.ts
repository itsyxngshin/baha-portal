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
  reactCompiler: false,
  serverExternalPackages: ['pg', 'mysql2'], 
  output: isStandalone ? 'standalone' : undefined,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  images: {
    dangerouslyAllowLocalIP: false,
    remotePatterns: [],
  },
  experimental: {
    serverActions: {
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