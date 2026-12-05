import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

export default function nextConfig(phase: string): NextConfig {
  return {
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
    experimental: {
      // The password-gate proxy buffers request bodies; allow course uploads up to the backend's 50 MB limit.
      proxyClientMaxBodySize: "55mb",
    },
  };
}
