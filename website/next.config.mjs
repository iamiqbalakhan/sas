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
  images: {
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
