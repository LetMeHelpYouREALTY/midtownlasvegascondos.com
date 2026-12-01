import { MetadataRoute } from 'next'
import { getAllEventSlugs } from '@/lib/midtown-content/events-data'
import { getAllNewsSlugs, getNewsBySlug } from '@/lib/midtown-content/news-data'
import { getAllCategorySlugs } from '@/lib/midtown-content/categories-data'
import { getAllGuideSlugs, getGuideBySlug } from '@/lib/reddit-aeo-topics'
import { encodeSitemapLoc, SITE_URL } from '@/lib/search-console'

export type SitemapEntry = MetadataRoute.Sitemap[number]

/** Shared sitemap entries for app/sitemap.ts */
export function buildSitemapEntries(): SitemapEntry[] {

  const staticPages: SitemapEntry[] = [
    { url: encodeSitemapLoc(`${SITE_URL}/`), changeFrequency: 'daily', priority: 1.0 },
    { url: encodeSitemapLoc(`${SITE_URL}/search`), changeFrequency: 'daily', priority: 0.9 },
    { url: encodeSitemapLoc(`${SITE_URL}/contact`), changeFrequency: 'monthly', priority: 0.8 },
    { url: encodeSitemapLoc(`${SITE_URL}/about`), changeFrequency: 'monthly', priority: 0.7 },
    { url: encodeSitemapLoc(`${SITE_URL}/faq`), changeFrequency: 'monthly', priority: 0.8 },
    { url: encodeSitemapLoc(`${SITE_URL}/events`), changeFrequency: 'weekly', priority: 0.8 },
    { url: encodeSitemapLoc(`${SITE_URL}/news`), changeFrequency: 'weekly', priority: 0.8 },
    { url: encodeSitemapLoc(`${SITE_URL}/neighborhood`), changeFrequency: 'weekly', priority: 0.9 },
    { url: encodeSitemapLoc(`${SITE_URL}/investment-properties`), changeFrequency: 'weekly', priority: 0.9 },
    { url: encodeSitemapLoc(`${SITE_URL}/midtown-real-estate`), changeFrequency: 'daily', priority: 1.0 },
    { url: encodeSitemapLoc(`${SITE_URL}/buyers-guide-midtown`), changeFrequency: 'monthly', priority: 0.8 },
    { url: encodeSitemapLoc(`${SITE_URL}/sellers-guide-midtown`), changeFrequency: 'monthly', priority: 0.85 },
    { url: encodeSitemapLoc(`${SITE_URL}/guides`), changeFrequency: 'weekly', priority: 0.9 },
    { url: encodeSitemapLoc(`${SITE_URL}/arts-district-guide`), changeFrequency: 'weekly', priority: 0.9 },
    { url: encodeSitemapLoc(`${SITE_URL}/neighborhood/english-residences`), changeFrequency: 'weekly', priority: 0.9 },
    { url: encodeSitemapLoc(`${SITE_URL}/neighborhood/english-residences/gallery`), changeFrequency: 'weekly', priority: 0.8 },
    { url: encodeSitemapLoc(`${SITE_URL}/neighborhood/midtown-plaza`), changeFrequency: 'weekly', priority: 0.8 },
    { url: encodeSitemapLoc(`${SITE_URL}/neighborhood/english-hotel`), changeFrequency: 'weekly', priority: 0.8 },
    { url: encodeSitemapLoc(`${SITE_URL}/neighborhood/pepper-club`), changeFrequency: 'monthly', priority: 0.7 },
    { url: encodeSitemapLoc(`${SITE_URL}/neighborhood/kjs-restaurant`), changeFrequency: 'weekly', priority: 0.8 },
    { url: encodeSitemapLoc(`${SITE_URL}/neighborhood/arts-district`), changeFrequency: 'weekly', priority: 0.8 },
    { url: encodeSitemapLoc(`${SITE_URL}/neighborhood/first-fridays`), changeFrequency: 'monthly', priority: 0.8 },
    { url: encodeSitemapLoc(`${SITE_URL}/neighborhood/ev-program`), changeFrequency: 'monthly', priority: 0.6 },
    { url: encodeSitemapLoc(`${SITE_URL}/neighborhood/run-club`), changeFrequency: 'monthly', priority: 0.7 },
  ]

  const eventPages: SitemapEntry[] = getAllEventSlugs().map((slug) => ({
    url: encodeSitemapLoc(`${SITE_URL}/events/${slug}`),
    changeFrequency: 'monthly' as const,
    priority: slug.startsWith('first-friday-') ? 0.75 : 0.7,
  }))

  const newsPages: SitemapEntry[] = getAllNewsSlugs().map((slug) => {
    const article = getNewsBySlug(slug)
    return {
      url: encodeSitemapLoc(`${SITE_URL}/news/${slug}`),
      ...(article ? { lastModified: new Date(article.datePublished) } : {}),
      changeFrequency: 'monthly' as const,
      priority: 0.75,
    }
  })

  const categoryPages: SitemapEntry[] = getAllCategorySlugs().map((slug) => ({
    url: encodeSitemapLoc(`${SITE_URL}/midtown/${slug}`),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }))

  const guidePages: SitemapEntry[] = getAllGuideSlugs().map((slug) => {
    const guide = getGuideBySlug(slug)
    return {
      url: encodeSitemapLoc(`${SITE_URL}/guides/${slug}`),
      ...(guide ? { lastModified: new Date(guide.datePublished) } : {}),
      changeFrequency: 'monthly' as const,
      priority: 0.85,
    }
  })

  return [...staticPages, ...guidePages, ...eventPages, ...newsPages, ...categoryPages]
}
