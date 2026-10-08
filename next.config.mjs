/** @type {import('next').NextConfig} */
const nextConfig = {
  compress: true,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  cacheComponents: true,
  async redirects() {
    return [
      {
        source: '/up-madhyamik-shiksha-vibhag-peon-2026',
        destination: '/apply-online#up-etah-ecce-educator-2026',
        permanent: true,
      },
      {
        source: '/jobs',
        destination: '/latest-jobs',
        permanent: true,
      },
      {
        source: '/viewjobs',
        destination: '/apply-online',
        permanent: true,
      },
      {
        source: '/viewjob',
        destination: '/apply-online',
        permanent: true,
      },
      {
        source: '/admit-cards',
        destination: '/admit-card',
        permanent: true,
      },
      {
        source: '/result',
        destination: '/results',
        permanent: true,
      },
      {
        source: '/about',
        destination: '/about-us',
        permanent: true,
      },
      {
        source: '/contact',
        destination: '/contact-us',
        permanent: true,
      },
      {
        source: '/privacy',
        destination: '/privacy-policy',
        permanent: true,
      },
      {
        source: '/terms',
        destination: '/terms-and-conditions',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
