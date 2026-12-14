import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static HTML export to /out for Cloudflare Pages (no Node.js server required)
  output: "export",
  images: {
    unoptimized: true,
  },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
