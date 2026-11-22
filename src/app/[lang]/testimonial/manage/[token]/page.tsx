import type { Metadata } from 'next';
import { TestimonialWithdrawal } from '@/components/portfolio/testimonial-withdrawal';

export const metadata: Metadata = { title: 'Manage recommendation', robots: { index: false, follow: false } };

export default async function ManageTestimonialPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <main className="flex min-h-screen items-center bg-muted px-4 py-12"><div className="mx-auto w-full max-w-xl rounded-3xl border border-border bg-card p-8 shadow-e2 md:p-12"><TestimonialWithdrawal token={token} /></div></main>;
}

