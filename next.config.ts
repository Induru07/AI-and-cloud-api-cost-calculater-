import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static HTML export to /out for Cloudflare Pages / Workers Static Assets
  output: "export",
  trailingSlash: false,
  images: {
    unoptimized: true,
  },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
