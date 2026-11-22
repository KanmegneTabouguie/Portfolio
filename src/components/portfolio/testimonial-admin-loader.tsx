'use client';

import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';

const TestimonialAdmin = dynamic(
  () => import('./testimonial-admin').then((module) => module.TestimonialAdmin),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[70vh] items-center justify-center" aria-label="Loading testimonial administration">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    ),
  },
);

export function TestimonialAdminLoader() {
  return <TestimonialAdmin />;
}

