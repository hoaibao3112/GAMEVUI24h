import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@quan-co/shared", "three", "@react-three/fiber", "@react-three/drei"],
};

export default nextConfig;
