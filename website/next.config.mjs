// Images uploaded in the CMS are served by the backend (e.g. https://admin.sashomecares.com/storage/...).
const apiHost = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_API_URL || "").hostname;
  } catch {
    return null;
  }
})();

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Trailing slashes are handled in middleware.ts so old WordPress URLs redirect in one hop.
  skipTrailingSlashRedirect: true,
  // One build worker, so prerendering doesn't flood the CMS (shared hosting, few MySQL connections).
  experimental: { cpus: 1 },
  // Long cache for files in /public (Next already marks /_next/static as immutable).
  // The large PNG originals were removed so the deploy zip stays under Hostinger's upload limit;
  // old links to them go to the WebP copies.
  async redirects() {
    const moved = [
      "/faqs-image",
      "/images/image 1",
      "/images/image2",
      "/images/image 3",
      "/images/legacy/banner",
      "/images/legacy/clinical-guided",
      "/images/legacy/sterile-fluids",
      "/images/legacy/trained-hamnds",
      "/images/legacy/safe-handeling",
      "/images/legacy/lab-test-banner",
    ];
    return moved.map((p) => ({ source: encodeURI(`${p}.png`), destination: encodeURI(`${p}.webp`), permanent: true }));
  },
  async headers() {
    const longCache = [{ key: "Cache-Control", value: "public, max-age=31536000, stale-while-revalidate=86400" }];
    return [
      { source: "/images/:path*", headers: longCache },
      { source: "/:file(.+\\.(?:webp|avif|png|jpe?g|svg|ico|woff2?))", headers: longCache },
    ];
  },
  images: {
    // WebP only: on Hostinger, AVIF encoding of large PNGs produced empty (~200 byte) files,
    // so some blog and service images showed as broken in Chrome/Safari.
    formats: ["image/webp"],
    // Optimized images are cached for 30 days instead of Next's default 60 seconds.
    minimumCacheTTL: 2592000,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "sashomecares.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      { protocol: "https", hostname: "admin.sashomecares.com" },
      { protocol: "https", hostname: "api.sashomecares.com" },
      ...(apiHost ? [{ protocol: "https", hostname: apiHost }, { protocol: "http", hostname: apiHost }] : []),
    ],
  },
};

export default nextConfig;
