import type { NextConfig } from 'next';

const securityHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
];

const nextConfig: NextConfig = {
  transpilePackages: [
    '@nightbite/web-ui',
    '@nightbite/design-tokens',
    '@nightbite/domain-types',
    '@nightbite/business-rules',
    '@nightbite/localization',
    '@nightbite/validation',
    '@nightbite/api-client',
  ],
  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders }];
  },
};

export default nextConfig;
