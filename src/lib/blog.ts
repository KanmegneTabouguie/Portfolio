import 'server-only';
import { JSDOM } from 'jsdom';

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
  readTime: number;
  url: string;
  image?: string;
}

// Blog is aggregated from several independent RSS feeds (one per site/repo).
// Language-agnostic feeds appear in every locale; per-language feeds are picked
// by the requested locale so each post shows in the reader's language.
const FEED_URLS_COMMON = [
  'https://andrelair-platform.github.io/minicloud-platform-docs/blog/rss.xml',
];

const FEED_URLS_BY_LANG: Record<string, string[]> = {
  en: ['https://kanmegnetabouguie.github.io/underwriting-data-tools/en/rss.xml'],
  fr: ['https://kanmegnetabouguie.github.io/underwriting-data-tools/rss.xml'],
};

function estimateReadTime(html: string): number {
  const text = html.replace(/<[^>]+>/g, ' ');
  const words = text.trim().split(/\s+/).filter((w) => w.length > 0).length;
  return Math.max(1, Math.ceil(words / 200));
}

function parseRssDate(raw: string): string {
  try {
    return new Date(raw).toISOString().slice(0, 10);
  } catch {
    return raw.slice(0, 10);
  }
}

function parseFeed(xml: string): BlogPost[] {
  const dom = new JSDOM(xml, { contentType: 'text/xml' });
  const doc = dom.window.document;
  const items = Array.from(doc.querySelectorAll('item'));

  return items.map((item) => {
    const url = item.querySelector('link')?.textContent?.trim() ?? '';
    const slug = url.split('/').filter(Boolean).pop() ?? '';
    const title = item.querySelector('title')?.textContent ?? '';
    const description = item.querySelector('description')?.textContent ?? '';
    const pubDate = item.querySelector('pubDate')?.textContent ?? '';
    const tags = Array.from(item.querySelectorAll('category')).map(
      (c) => c.textContent ?? ''
    );
    const contentEncoded =
      item.getElementsByTagNameNS('http://purl.org/rss/1.0/modules/content/', 'encoded')[0]
        ?.textContent ?? description;

    return {
      slug,
      title,
      description,
      date: parseRssDate(pubDate),
      tags,
      readTime: estimateReadTime(contentEncoded),
      url,
    };
  });
}

async function fetchFeed(feedUrl: string): Promise<BlogPost[]> {
  try {
    const res = await fetch(feedUrl, { next: { revalidate: 3600 } });
    if (!res.ok) throw new Error(`Feed ${feedUrl} returned ${res.status}`);
    return parseFeed(await res.text());
  } catch {
    return [];
  }
}

export async function getBlogPosts(
  lang = 'en',
  fallback: BlogPost[] = []
): Promise<BlogPost[]> {
  const langFeeds = FEED_URLS_BY_LANG[lang] ?? FEED_URLS_BY_LANG.en;
  const feedUrls = [...FEED_URLS_COMMON, ...langFeeds];

  const results = await Promise.all(feedUrls.map(fetchFeed));
  const merged = results.flat();

  // De-duplicate by post URL (a slug can repeat across feeds).
  const seen = new Set<string>();
  const posts = merged.filter((p) => {
    const key = p.url || p.slug;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // If every feed failed, fall back to the statically shipped posts.
  return posts.length > 0 ? posts : fallback;
}
