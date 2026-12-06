import type { Metadata } from 'next';
import Link from 'next/link';
import { TestimonialForm } from '@/components/portfolio/testimonial-form';

export const metadata: Metadata = { title: 'Share a recommendation', robots: { index: false, follow: false } };

export default async function TestimonialSubmissionPage({ params }: { params: Promise<{ lang: string; token: string }> }) {
  const { lang, token } = await params;
  return (
    <main className="min-h-screen bg-muted px-4 py-12 md:py-20">
      <TestimonialForm token={token} lang={lang} />
      <p className="mt-8 text-center text-sm text-muted-foreground"><Link href={`/${lang}`} className="hover:text-primary">kanmegne.com</Link></p>
    </main>
  );
}

