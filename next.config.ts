import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow both localhost and 127.0.0.1 during `next dev` (HMR / preview).
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  // Honor VITE_COACH_API_URL from .env the same way Vite would, for Worker URL config.
  env: {
    NEXT_PUBLIC_COACH_API_URL:
      process.env.VITE_COACH_API_URL ||
      process.env.NEXT_PUBLIC_COACH_API_URL ||
      "",
    VITE_COACH_API_URL:
      process.env.VITE_COACH_API_URL ||
      process.env.NEXT_PUBLIC_COACH_API_URL ||
      "",
  },
};

export default nextConfig;
