import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@xade/ui"],
  typedRoutes: true,
};

export default config;
