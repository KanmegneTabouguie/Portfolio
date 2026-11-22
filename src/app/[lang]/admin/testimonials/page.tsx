import type { Metadata } from 'next';
import { TestimonialAdminLoader } from '@/components/portfolio/testimonial-admin-loader';

export const metadata: Metadata = { title: 'Testimonial administration', robots: { index: false, follow: false } };

export default function TestimonialAdminPage() {
  return <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,hsl(var(--primary)/0.08),transparent_34%),hsl(var(--muted))] px-4 py-8 md:px-8 md:py-12"><div className="mx-auto max-w-6xl"><TestimonialAdminLoader /></div></main>;
}

