'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Code,
  Server,
  Layout,
  Cloud,
  Network,
  Activity,
  ShieldCheck,
  FlaskConical,
  BrainCircuit,
  BotMessageSquare,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

// Only the icons the capability blocks actually use (block.icon strings).
const iconMap: Record<string, LucideIcon> = {
  Code, Server, Layout, Cloud, Network, Activity, ShieldCheck, FlaskConical, BrainCircuit, BotMessageSquare,
};

// How many tags to surface per tile on the homepage. The full catalogue lives
// on /skills (the "+N" chip links there), so the homepage stays a summary.
const MAX_TAGS = 5;

interface CapabilityBlock {
  icon: string;
  title: string;
  description: string;
  tech: string[];
}

export function CapabilitiesGrid({ blocks, lang }: { blocks: CapabilityBlock[]; lang: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  // One-time scroll reveal (same idiom as RevealSection). Falls back to visible
  // when IntersectionObserver is unavailable.
  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="mx-auto grid max-w-5xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {blocks.map((block, index) => {
        const Icon = iconMap[block.icon] ?? Code;
        const extra = block.tech.length - MAX_TAGS;
        return (
          // Outer = one-time staggered entrance (opacity + translateY only).
          <div
            key={block.title}
            style={{ transitionDelay: `${Math.min(index, 8) * 60}ms` }}
            className={cn(
              'transition-[opacity,transform] duration-500 ease-out',
              'motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none',
              inView ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0',
            )}
          >
            {/* Inner = instant hover lift (own transition, no stagger delay). */}
            <div className="flex h-full flex-col rounded-2xl border border-border bg-background p-6 text-left shadow-e1 transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-e2">
              <div className="mb-4 flex items-center gap-3">
                <div className="shrink-0 rounded-lg bg-primary/10 p-2">
                  <Icon className="h-5 w-5 text-primary" aria-hidden />
                </div>
                <h3 className="font-headline text-lg font-semibold leading-tight">{block.title}</h3>
              </div>
              <p className="mb-5 text-sm leading-relaxed text-muted-foreground">{block.description}</p>
              <div className="mt-auto flex flex-wrap gap-2 border-t border-border/60 pt-4">
                {block.tech.slice(0, MAX_TAGS).map((tech) => (
                  <Badge key={tech} variant="secondary" className="bg-secondary/50 px-2.5 py-1 text-xs font-medium">
                    {tech}
                  </Badge>
                ))}
                {extra > 0 && (
                  <Link
                    href={`/${lang}/skills`}
                    className="inline-flex items-center rounded-pill border border-border px-2.5 py-1 text-xs font-medium text-primary transition-colors hover:bg-accent hover:text-accent-foreground"
                    aria-label={`See ${extra} more ${block.title} technologies on the full tech stack page`}
                  >
                    +{extra}
                  </Link>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
