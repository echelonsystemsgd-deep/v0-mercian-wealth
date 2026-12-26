import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://mercianwealth.com'

  const protectedRoutes = [
    '/admin/',
    '/client/',
    '/dashboard/',
    '/api/',
    '/invoice/',
    '/quote/',
    '/preview/',
    '/login',
    '/signup',
    '/forgot-password',
    '/reset-password',
  ]

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: protectedRoutes,
      },
      {
        userAgent: [
          'GPTBot',
          'ChatGPT-User',
          'OAI-SearchBot',
          'PerplexityBot',
          'ClaudeBot',
          'Claude-SearchBot',
          'Google-Extended',
          'GoogleOther',
          'Applebot-Extended',
          'Bingbot',
          'meta-externalagent',
        ],
        allow: '/',
        disallow: protectedRoutes,
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  }
}
