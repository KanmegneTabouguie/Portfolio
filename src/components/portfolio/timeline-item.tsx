'use client';

import { useEffect, useRef, useState } from "react";
import { Briefcase, Calendar, ChevronDown, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface TimelineItemProps {
  date: string;
  title: string;
  subtitle: string;
  description: string;
  icon?: LucideIcon;
  isLast?: boolean;
  moreLabel?: string;
  lessLabel?: string;
}

export function TimelineItem({
  date,
  title,
  subtitle,
  description,
  icon: Icon = Briefcase,
  isLast,
  moreLabel = "Show more",
  lessLabel = "Show less",
}: TimelineItemProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [expanded, setExpanded] = useState(false);

  // Long roles (many bullets) collapse to the top highlights with a "Show more".
  // Bullet count is derived from the HTML string, so it's identical on server and
  // client (no hydration mismatch, no flash).
  const bulletCount = (String(description).match(/<li/gi) || []).length;
  const collapsible = bulletCount > 5;

  // One-time self reveal (same perf-safe idiom as RevealSection): opacity +
  // translateY only, honors prefers-reduced-motion, falls back to visible.
  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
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
      { threshold: 0.15 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        "group relative pb-14 pl-12 sm:pb-16 sm:pl-14",
        "transition-[opacity,transform] duration-500 ease-out",
        "motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none",
        inView ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
      )}
    >
      {/* Rail */}
      {!isLast && (
        <div className="absolute left-[15px] sm:left-[19px] top-11 bottom-5 w-px bg-border transition-colors duration-300 group-hover:bg-primary/40" />
      )}

      {/* Dot with the role icon */}
      <div className="absolute left-0 top-1 flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-primary/25 bg-primary/10 text-primary shadow-e1 transition-transform duration-300 group-hover:scale-105">
        <Icon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden />
      </div>

      {/* Content card */}
      <div className="rounded-2xl border border-border bg-card p-5 shadow-e1 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-e2 sm:p-6">
        <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
          <h4 className="font-headline text-lg font-semibold leading-tight text-foreground transition-colors group-hover:text-primary sm:text-xl">
            {title}
          </h4>
          <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-pill border border-border bg-secondary/40 px-3 py-1 text-xs font-medium text-muted-foreground">
            <Calendar className="h-3 w-3" aria-hidden />
            {date}
          </span>
        </div>

        <div
          className="mb-3 flex items-center text-sm font-medium text-primary/80"
          dangerouslySetInnerHTML={{ __html: subtitle }}
        />

        <div className="relative">
          <div
            style={{ maxHeight: collapsible ? (expanded ? "2400px" : "320px") : undefined }}
            className={cn(
              "prose prose-sm dark:prose-invert max-w-none text-sm leading-relaxed text-muted-foreground prose-ul:my-0 prose-ul:pl-4 prose-li:my-1.5 prose-li:leading-relaxed prose-li:marker:text-primary prose-strong:text-foreground",
              collapsible && "overflow-hidden transition-[max-height] duration-500 ease-in-out",
              collapsible && !expanded &&
                "[mask-image:linear-gradient(to_bottom,black_62%,transparent)] [-webkit-mask-image:linear-gradient(to_bottom,black_62%,transparent)]",
            )}
            dangerouslySetInnerHTML={{ __html: description }}
          />
        </div>
        {collapsible && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary transition-colors hover:text-primary/80"
          >
            {expanded ? lessLabel : moreLabel}
            <ChevronDown className={cn("h-4 w-4 transition-transform duration-300", expanded && "rotate-180")} aria-hidden />
          </button>
        )}
      </div>
    </div>
  );
}
