import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.WEB_URL || 'http://localhost:3000';
  return {
    rules: {
      userAgent: '*',
      allow: ['/', '/explore', '/listings/', '/about', '/safety'],
      disallow: ['/admin', '/dashboard', '/messages', '/api/'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
