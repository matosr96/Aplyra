/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@aplyra/shared-types'],
  experimental: {
    typedRoutes: false,
  },
};

module.exports = nextConfig;
