import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // AVIF first (30–50% smaller than WebP), WebP for browsers without it.
    formats: ["image/avif", "image/webp"],
    // Product photos change only when an editor replaces them in the CMS, so
    // optimised variants can stay cached for a month.
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // Cards render at ≤ 400 CSS px, detail heroes at ≤ 700 — no need for
    // the default 3840 tier.
    deviceSizes: [640, 768, 1024, 1280, 1536, 1920],
    imageSizes: [96, 128, 256, 384],
    qualities: [75],
    // CMS uploads live in Vercel Blob in production (served straight from the
    // store's public host) and under /api/media/file/ locally without a token.
    remotePatterns: [
      { protocol: "https", hostname: "*.public.blob.vercel-storage.com" },
    ],
  },
  // The iPhone-only page became the Apple & Samsung Smartphone page (R4
  // slides 2, 15–23); keep the old URL working for anything already linking
  // to it.
  async redirects() {
    return [
      { source: "/iphone-17", destination: "/smartphone", permanent: true },
      // Terms of Use became the client's Disclaimer Notice (R5 slide 3)
      { source: "/terms-of-use", destination: "/disclaimer-notice", permanent: true },
    ];
  },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
