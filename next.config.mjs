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
      // Legacy WordPress & Taxonomy Redirects (prevents 404 crawl waste)
      {
        source: '/post-sitemap.xml',
        destination: '/sitemap.xml',
        permanent: true,
      },
      {
        source: '/page-sitemap.xml',
        destination: '/sitemap.xml',
        permanent: true,
      },
      {
        source: '/sitemap_index.xml',
        destination: '/sitemap.xml',
        permanent: true,
      },
      {
        source: '/tag/:slug*',
        destination: '/',
        permanent: true,
      },
      {
        source: '/category/:slug*',
        destination: '/latest-jobs',
        permanent: true,
      },
      {
        source: '/author/:slug*',
        destination: '/about-us',
        permanent: true,
      },
      // BHEL duplicate slug canonical redirects
      {
        source: '/bhel-artisan-various-trade-post-2026',
        destination: '/bhel-artisan-various-trade-recruitment-2026',
        permanent: true,
      },
      {
        source: '/bhel-artisan-various-trade-post-recruitment-2026',
        destination: '/bhel-artisan-various-trade-recruitment-2026',
        permanent: true,
      },
      // UPPSC RO/ARO duplicate slug canonical redirect
      {
        source: '/uppsc-ro-aro-2026-2',
        destination: '/uppsc-ro-aro-oct26',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
