import type { MetadataRoute } from 'next';
import { getMarketStories, marketStoryHref } from '@/lib/marketStories';
import { getSite } from '@/lib/portfolio';
import { getWork } from '@/lib/work';
import { getPublishedArticles } from '@/lib/writing';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const { url: siteUrl } = getSite();
  const absolute = (path: string) => new URL(path, siteUrl).toString();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: absolute('/') },
    { url: absolute('/work') },
    { url: absolute('/writing') },
  ];

  const workRoutes: MetadataRoute.Sitemap = getWork().map((item) => ({
    url: absolute(`/work/${item.slug}`),
    ...(item.updatedAt ? { lastModified: item.updatedAt } : {}),
  }));

  // Includes unlisted-but-published companion essays (e.g., `listed: false`):
  // their pages are statically built, publicly linked, have self-referencing
  // canonical URLs, and are not marked `noindex`.
  const articleRoutes: MetadataRoute.Sitemap = getPublishedArticles().map((article) => ({
    url: absolute(`/writing/${article.slug}`),
    ...(article.publishedAt ? { lastModified: article.publishedAt } : {}),
  }));

  const marketStoryRoutes: MetadataRoute.Sitemap = getMarketStories().map((story) => ({
    url: absolute(marketStoryHref(story)),
  }));

  return [
    ...staticRoutes,
    ...workRoutes,
    ...articleRoutes,
    ...marketStoryRoutes,
  ];
}
