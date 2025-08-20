import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  transpilePackages: ["next-auth"],
  output: "standalone",
};

export default nextConfig;
