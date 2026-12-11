import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: [
    '@nightbite/web-ui',
    '@nightbite/design-tokens',
    '@nightbite/domain-types',
    '@nightbite/business-rules',
    '@nightbite/localization',
    '@nightbite/api-client',
  ],
};

export default nextConfig;
