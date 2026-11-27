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
    ],
  },
};

export default nextConfig;
