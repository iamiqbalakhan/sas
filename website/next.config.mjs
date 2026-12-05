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
  // Inline the CSS into the HTML so it does not block the first paint (Next 15).
  experimental: { inlineCss: true },
  // Long cache for files in /public (Next already marks /_next/static as immutable).
  async headers() {
    const longCache = [{ key: "Cache-Control", value: "public, max-age=31536000, stale-while-revalidate=86400" }];
    return [
      { source: "/images/:path*", headers: longCache },
      { source: "/:file(.+\\.(?:webp|avif|png|jpe?g|svg|ico|woff2?))", headers: longCache },
    ];
  },
  images: {
    // AVIF first (smallest), WebP as fallback.
    formats: ["image/avif", "image/webp"],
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
