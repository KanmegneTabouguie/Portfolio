import { ArrowRight, ShieldCheck } from "lucide-react";

interface EngineeringApproachData {
  eyebrow: string;
  title: string;
  intro: string;
  principle: string;
  steps: { num: string; title: string; desc: string }[];
  harnessTitle: string;
  harness: string[];
  distinction: string;
  cta: string;
}

// "How I Engineer with AI" — the methodology section. Positioning (what I do)
// lives in the hero; this section shows HOW: agents accelerate implementation
// inside an engineering harness I design and remain accountable for.
export function EngineeringApproach({ data }: { data: EngineeringApproachData }) {
  if (!data) return null;

  return (
    <div className="container mx-auto px-4">
      <div className="mx-auto max-w-5xl">
        <p className="mb-3 text-center text-xs font-semibold uppercase tracking-[0.18em] text-primary md:text-sm">
          {data.eyebrow}
        </p>
        <h2 className="mx-auto mb-5 max-w-3xl text-center font-headline text-3xl font-semibold tracking-tight md:text-4xl">
          {data.title}
        </h2>
        <p className="mx-auto mb-8 max-w-2xl text-center leading-relaxed text-muted-foreground">
          {data.intro}
        </p>

        {/* The principle the one line to remember. */}
        <blockquote className="mx-auto mb-12 max-w-2xl rounded-2xl border border-primary/15 bg-accent px-6 py-5 text-center">
          <p className="text-lg font-semibold text-foreground md:text-xl">
            &ldquo;{data.principle}&rdquo;
          </p>
        </blockquote>

        {/* 4-step workflow. */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {data.steps.map((step) => (
            <div
              key={step.num}
              className="rounded-2xl border border-border bg-card p-6 text-left shadow-e1 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-e2"
            >
              <span className="text-sm font-semibold text-primary">{step.num}</span>
              <h3 className="mt-2 font-headline text-xl font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.desc}</p>
            </div>
          ))}
        </div>

        {/* The harness the surrounding system of control. */}
        <div className="mt-10 rounded-2xl border border-border bg-card p-6 shadow-e1 md:p-8">
          <h3 className="mb-4 flex items-center gap-2 font-headline text-lg font-semibold">
            <ShieldCheck className="h-5 w-5 text-primary" aria-hidden />
            {data.harnessTitle}
          </h3>
          <div className="flex flex-wrap gap-2">
            {data.harness.map((item) => (
              <span
                key={item}
                className="rounded-pill bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground"
              >
                {item}
              </span>
            ))}
          </div>
          <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{data.distinction}</p>
        </div>

        <div className="mt-10 text-center">
          <a
            href="#projects"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-pill border border-border bg-background px-6 text-sm font-medium text-primary shadow-e1 transition-all hover:bg-accent hover:text-accent-foreground active:scale-[0.98]"
          >
            {data.cta}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </a>
        </div>
      </div>
    </div>
  );
}
