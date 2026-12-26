import type { NextConfig } from "next";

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

export default nextConfig;
