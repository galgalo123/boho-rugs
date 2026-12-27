import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

const supabaseUrl = process.env.SUPABASE_URL;

const nextConfig: NextConfig = {
  // Online, rug photos come from Supabase.
  images: { remotePatterns: supabaseUrl ? [new URL("/storage/v1/object/public/photos/**", supabaseUrl)] : [] },
  // Lets a phone on the same Wi-Fi open the development preview.
  allowedDevOrigins: ["192.168.100.26"],
  // The local database loads its own files from disk, which breaks if it is bundled.
  serverExternalPackages: ["@electric-sql/pglite"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default function config(phase: string): NextConfig {
  if (phase !== PHASE_DEVELOPMENT_SERVER) return nextConfig;
  // Opening a rug normally starts a new Node process, which Windows can refuse once the window that
  // started the preview has closed. A thread inside the running preview avoids that.
  return { ...nextConfig, experimental: { workerThreads: true } };
}
