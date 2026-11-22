// src/app/[lang]/page.tsx
import { MainContent } from '@/components/portfolio/main-content';
import { getDictionary } from '@/lib/dictionaries';
import { ServerStructuredData } from '@/components/seo/server-structured-data';
import { getPublishedTestimonials } from '@/lib/supabase';

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const dictionary = await getDictionary(lang);
  const publishedTestimonials = await getPublishedTestimonials(lang);
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://www.devandre.sbs';

  return (
    <>
      <ServerStructuredData data={dictionary.data} locale={lang} baseUrl={baseUrl} />
      <MainContent messages={dictionary} lang={lang} blogPosts={[]} blogPostTags={{}} publishedTestimonials={publishedTestimonials} />
    </>
  );
}
