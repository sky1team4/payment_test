import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        buffer: require.resolve('buffer'),
      };
    }
    return config;
  },
  // Add empty turbopack config to silence warning
  // Use --webpack flag when running dev to use webpack config
  turbopack: {},
};

export default nextConfig;
