import type { Metadata } from 'next';
import { getDictionary } from '@/lib/dictionaries';

// This function generates metadata dynamically based on the language.
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://www.devandre.sbs';

  // OpenGraph wants BCP-47 language_TERRITORY (en_US), not a bare language code.
  const ogLocaleMap: Record<string, string> = { en: 'en_US', fr: 'fr_FR', de: 'de_DE' };
  const ogLocale = ogLocaleMap[lang] ?? 'en_US';

  return {
    metadataBase: new URL(baseUrl),
    title: dictionary.Metadata.title,
    description: dictionary.Metadata.description,
    keywords: [
      'Fullstack Developer',
      'Software Engineer',
      'TypeScript',
      'React',
      'Next.js',
      'Node.js',
      'Python',
      'Cloud Computing',
      'Azure',
      'AI Integration',
      'Web Development',
      'Portfolio',
      'André Kanmegne'
    ],
    authors: [{ name: dictionary.data.fullName }],
    creator: dictionary.data.fullName,
    publisher: dictionary.data.fullName,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      type: 'website',
      locale: ogLocale,
      alternateLocale: Object.values(ogLocaleMap).filter((l) => l !== ogLocale),
      url: `${baseUrl}/${lang}`,
      siteName: dictionary.Metadata.title,
      title: dictionary.Metadata.title,
      description: dictionary.Metadata.description,
      images: [
        {
          url: `${baseUrl}/images/og-image.jpg`,
          width: 1200,
          height: 630,
          alt: `${dictionary.data.fullName} - ${dictionary.Metadata.description}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: dictionary.Metadata.title,
      description: dictionary.Metadata.description,
      images: [`${baseUrl}/images/og-image.jpg`],
    },
    alternates: {
      canonical: `${baseUrl}/${lang}`,
      languages: {
        'en': `${baseUrl}/en`,
        'fr': `${baseUrl}/fr`,
        'de': `${baseUrl}/de`,
        'x-default': `${baseUrl}/en`,
      },
    },
  }
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  // RootLayout (src/app/layout.tsx) owns <html>/<body>/fonts/Toaster.
  // Here we inject only the WebSite Schema.org node; the single canonical Person
  // node lives in <ServerStructuredData> (keyed by @id #person) to avoid emitting
  // two conflicting Person entities. The WebSite references the Person by @id.
  const { lang } = await params;
  const dict = await getDictionary(lang);
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://www.devandre.sbs';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${baseUrl}/#website`,
    name: dict.Metadata?.title ?? dict.data.fullName,
    url: baseUrl,
    inLanguage: lang,
    publisher: { '@id': `${baseUrl}/#person` },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  );
}
