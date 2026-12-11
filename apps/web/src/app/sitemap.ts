import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://nightbite.example';
  const routes = ['', '/browse', '/categories', '/offers', '/fresh-meals', '/about', '/contact', '/faq', '/service-areas', '/privacy-policy', '/terms-and-conditions', '/account-deletion'];
  return routes.map((r) => ({
    url: `${base}${r}`,
    lastModified: new Date('2026-12-11'),
  }));
}
