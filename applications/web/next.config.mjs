/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
    ],
  },
  reactStrictMode: true,
  async redirects() {
    return [
      {
        source: '/cookies',
        destination: '/products',
        permanent: true,
      },
      {
        source: '/cookies/:slug',
        destination: '/products/:slug',
        permanent: true,
      },
      {
        source: '/freshly-baked',
        destination: '/new-arrivals',
        permanent: true,
      },
      {
        source: '/custom-box',
        destination: '/bundles',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
