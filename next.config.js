/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'covers.openlibrary.org',
      },
      {
        protocol: 'https',
        hostname: 'ia800404.us.archive.org',
      },
      {
        protocol: 'https',
        hostname: '**.archive.org', // This allows all archive.org subdomains
      },
    ],
  },
};

module.exports = nextConfig;