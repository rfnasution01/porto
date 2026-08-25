import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: 'https://rivai-nasution.vercel.app/sitemap.xml',
    host: 'https://rivai-nasution.vercel.app',
  };
}
