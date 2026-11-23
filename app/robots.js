export const dynamic = 'force-static';

export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/viewjob', '/admin', '/adminpost', '/api/'],
      },
      {
        userAgent: 'Googlebot',
        allow: '/',
        disallow: ['/viewjob', '/admin', '/adminpost', '/api/'],
      },
      {
        userAgent: 'Bingbot',
        allow: '/',
        disallow: ['/viewjob', '/admin', '/adminpost', '/api/'],
      },
      {
        userAgent: 'Mediapartners-Google',
        allow: '/',
      },
      {
        userAgent: 'PerplexityBot',
        allow: '/',
        disallow: ['/viewjob', '/admin', '/adminpost', '/api/'],
      },
      {
        userAgent: 'ChatGPT-User',
        allow: '/',
        disallow: ['/viewjob', '/admin', '/adminpost', '/api/'],
      },
      {
        userAgent: 'ClaudeBot',
        allow: '/',
        disallow: ['/viewjob', '/admin', '/adminpost', '/api/'],
      },
      {
        userAgent: 'GPTBot',
        allow: '/',
        disallow: ['/viewjob', '/admin', '/adminpost', '/api/'],
      }
    ],
    sitemap: 'https://sarkariresultcorner.com/sitemap.xml',
  }
}
