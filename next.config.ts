import type { NextConfig } from "next";

const config: NextConfig = {
  // Fully static site for Cloudflare Pages: no server, no edge runtime.
  output: "export",
  distDir: "dist",
  // /privacy is served from privacy.html; Cloudflare Pages maps extensionless URLs to it.
  trailingSlash: false,
  images: { unoptimized: true },
  poweredByHeader: false,
  reactStrictMode: true,
};

export default config;
