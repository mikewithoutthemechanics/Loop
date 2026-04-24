import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_APP_VERSION: '1.0.0' },
  typescript: { ignoreBuildErrors: true },
  eslint: { ignoreDuringBuilds: true },
  experimental: {
    // Try disabling PostCSS/turbopack transforms on CSS
    turbo: {
      rules: {
        '*.css': { loaders: ['css-loader'], as: 'global' }
      }
    }
  }
};

export default nextConfig;
