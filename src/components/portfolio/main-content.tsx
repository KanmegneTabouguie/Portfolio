// src/components/portfolio/main-content.tsx
'use client';

import Link from 'next/link';
import { LazyMotion, domAnimation } from 'framer-motion';
import {
  Briefcase,
  GraduationCap,
  Heart,
  CheckCircle,
  Code,
  Cloud,
  Database,
  BrainCircuit,
  BotMessageSquare,
  Type,
  Users,
  Quote,
  Target,
  Server,
  GitBranch,
  ShieldCheck,
  Activity,
  Layout,
  Network,
  FlaskConical,
  Languages,
  ArrowRight,
  Building2,
  Rocket,
  UserRound,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import { Header } from '@/components/portfolio/header';
import { Hero } from '@/components/portfolio/hero';
import { TimelineItem } from '@/components/portfolio/timeline-item';
import { BookCall } from '@/components/portfolio/book-call';
import { Footer } from '@/components/portfolio/footer';
import { Badge } from '@/components/ui/badge';
import { ScrollToTop } from '@/components/portfolio/scroll-to-top';
import { ScrollProgress } from '@/components/portfolio/scroll-progress';
import { RevealSection } from '@/components/portfolio/reveal-section';
import { ProjectList } from '@/components/portfolio/project-list';
import { EngineeringApproach } from '@/components/portfolio/engineering-approach';
import { CapabilitiesGrid } from '@/components/portfolio/capabilities-grid';
import { RecommendationCard } from '@/components/portfolio/recommendation-card';
import type { PublishedTestimonial } from '@/lib/supabase';
import { ICON_VARIANTS } from '@/lib/icon-constants';

interface MainContentProps {
  messages: any;
  lang?: string;
  blogPosts?: any[];
  blogPostTags?: { [postId: string]: any[] };
  publishedTestimonials?: PublishedTestimonial[];
}

const iconMap: { [key: string]: LucideIcon } = {
  Code,
  Cloud,
  Database,
  BrainCircuit,
  BotMessageSquare,
  Type,
  Users,
  Server,
  GitBranch,
  ShieldCheck,
  Activity,
  Layout,
  Network,
  FlaskConical,
};

export function MainContent({ messages, lang = 'en', blogPosts = [], blogPostTags = {}, publishedTestimonials = [] }: MainContentProps) {
  const { data, Page, Header: headerData, Hero: heroData, ProjectList: projectListData, ProjectCard: projectCardData, Footer: footerData, Testimonials: testimonialsData, LookingFor: lookingForData, WorkTogether: workTogetherData, Capabilities: capabilitiesData, EngineeringApproach: engineeringApproachData } = messages;

  const audienceIcons = [Building2, Rocket, UserRound];

  const workExperience = data.workExperience;
  const education = data.education;
  const projects = data.projects;
  const languages = data.languages;
  const interests = data.interests;
  const testimonials = [
    ...(testimonialsData?.items ?? []),
    ...publishedTestimonials.map((item) => ({ quote: item.quote, author: item.display_name, role: item.role_organization ?? '', avatarUrl: item.avatar_url })),
  ];

  return (
    <LazyMotion features={domAnimation}>
    <div className="flex flex-col min-h-screen bg-background">
      <ScrollProgress />
      {/* Skip to main content link for accessibility */}
      <a href="#main-content" className="skip-to-main" tabIndex={0}>
        Skip to main content
      </a>

      <Header headerData={headerData} name={data.name} />
      <main id="main-content" className="flex-1 pt-16" tabIndex={-1}>
        <Hero heroData={heroData} />

        {/* Projects */}
        <RevealSection id="projects" className="py-10 md:py-16">
          <div className="container mx-auto px-4">
            <h2 className="text-center mb-3">{Page.projects.title}</h2>
            {Page.projects.subtitle && (
              <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed">{Page.projects.subtitle}</p>
            )}
            <ProjectList projects={projects} projectListData={projectListData} projectCardData={projectCardData} />
          </div>
        </RevealSection>

        {/* How I Engineer with AI the methodology (agent-assisted, engineer-governed).
            Sits between the project evidence and the capability cards. */}
        {engineeringApproachData && (
          <RevealSection id="engineering-approach" className="py-10 md:py-16">
            <EngineeringApproach data={engineeringApproachData} />
          </RevealSection>
        )}

        {/* Engineering Capabilities the discipline cards (curated summary).
            The exhaustive technology catalogue lives on the dedicated /skills
            page, reached via the "View full tech stack" link below. */}
        {capabilitiesData?.blocks?.length > 0 && (
          <RevealSection id="skills" className="py-10 md:py-16 bg-card">
            <div className="container mx-auto px-4">
              <h2 className="text-center mb-3">{capabilitiesData.title}</h2>
              {capabilitiesData.subtitle && (
                <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed">{capabilitiesData.subtitle}</p>
              )}
              <CapabilitiesGrid blocks={capabilitiesData.blocks} lang={lang} />
              <div className="mt-10 text-center">
                <Link
                  href={`/${lang}/skills`}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-pill border border-border bg-background px-6 text-sm font-medium text-primary shadow-e1 transition-all hover:bg-accent hover:text-accent-foreground active:scale-[0.98]"
                >
                  {capabilitiesData.cta ?? 'View full tech stack'}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </div>
          </RevealSection>
        )}

        {/* Work together audience-aware CTA (enterprise / startup / individual) */}

        {/* Experience */}
        <RevealSection id="experience" className="py-10 md:py-16 bg-card">
          <div className="container mx-auto px-4">
            <h2 className="text-center mb-12">{Page.journey.title}</h2>
            <div className="relative max-w-3xl mx-auto">
              <h3 className="text-center my-8 flex items-center justify-center gap-2">
                <Briefcase className={ICON_VARIANTS.sectionHeader} /> {Page.journey.workExperienceTitle}
              </h3>
              <div>
                {workExperience.map((item: any, index: number) => (
                  <TimelineItem key={index} {...item} isLast={index === workExperience.length - 1} moreLabel={Page.journey?.showMore} lessLabel={Page.journey?.showLess} />
                ))}
              </div>

              <h3 className="text-2xl font-headline font-semibold text-center mt-16 mb-8 flex items-center justify-center gap-2">
                <GraduationCap className={ICON_VARIANTS.sectionHeader} /> {Page.journey.educationTitle}
              </h3>
              <div>
                {education.map((item: any, index: number) => (
                  <TimelineItem key={index} {...item} icon={GraduationCap} isLast={index === education.length - 1} />
                ))}
              </div>
            </div>
          </div>
        </RevealSection>

        {/* Extras languages + interests, as two matching cards. */}
        <RevealSection id="extras" className="py-10 md:py-16">
          <div className="container mx-auto px-4">
            <div className="mx-auto grid max-w-3xl gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-border bg-card p-6 text-left shadow-e1">
                <h3 className="mb-4 flex items-center gap-2 font-headline text-lg font-semibold">
                  <Languages className="h-5 w-5 text-primary" aria-hidden /> {Page.extras.languagesTitle}
                </h3>
                <ul className="space-y-2">
                  {languages.map((lang: any) => (
                    <li
                      key={lang.name}
                      className="flex items-center justify-between gap-3 rounded-xl bg-background px-3 py-2"
                    >
                      <span className="text-sm font-medium text-foreground">{lang.name}</span>
                      <span className="rounded-pill bg-secondary/50 px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                        {lang.level}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-border bg-card p-6 text-left shadow-e1">
                <h3 className="mb-4 flex items-center gap-2 font-headline text-lg font-semibold">
                  <Heart className="h-5 w-5 text-primary" aria-hidden /> {Page.extras.interestsTitle}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {interests.map((interest: any) => (
                    <Badge
                      variant="outline"
                      key={interest}
                      className="rounded-pill border-border px-3 py-1 text-sm font-medium"
                    >
                      {interest}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </RevealSection>

        {/* Testimonials */}
        {testimonials.length > 0 && (
          <RevealSection id="testimonials" className="py-10 md:py-16 bg-card">
            <div className="container mx-auto px-4">
              <h2 className="text-center mb-12 flex items-center justify-center gap-2">
                <Quote className={ICON_VARIANTS.sectionHeader} aria-hidden />
                {testimonialsData.title}
              </h2>
              <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                {testimonials.map((t: any, i: number) => (
                  <RecommendationCard key={`${t.author}-${i}`} quote={t.quote} author={t.author} title={t.role} avatarUrl={t.avatarUrl} />
                ))}
              </div>
            </div>
          </RevealSection>
        )}

        {/* What I'm looking for */}
        {lookingForData?.items?.length > 0 && (
          <RevealSection id="looking-for" className="py-10 md:py-16">
            <div className="container mx-auto px-4">
              <h2 className="text-center mb-6 flex items-center justify-center gap-2">
                <Target className={ICON_VARIANTS.sectionHeader} aria-hidden />
                {lookingForData.title}
              </h2>
              {lookingForData.subtitle && (
                <p className="text-center text-muted-foreground mb-8 max-w-xl mx-auto">{lookingForData.subtitle}</p>
              )}
              <ul className="max-w-2xl mx-auto space-y-3">
                {lookingForData.items.map((item: string, i: number) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle className={`${ICON_VARIANTS.feature} mt-0.5 flex-shrink-0 text-primary`} aria-hidden />
                    <span className="text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </RevealSection>
        )}

        {/* Contact */}
        <RevealSection id="contact" className="py-10 md:py-16 bg-subtle-gradient">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              {Array.isArray(workTogetherData?.audiences) && (
                <div className="mb-6 flex flex-wrap items-center justify-center gap-2.5">
                  {workTogetherData.audiences.map((audience: string, i: number) => {
                    const AudienceIcon = audienceIcons[i] ?? Building2;
                    return (
                      <span
                        key={audience}
                        className="inline-flex items-center gap-2 rounded-pill border border-border bg-card px-4 py-1.5 text-sm font-medium text-foreground shadow-e1"
                      >
                        <AudienceIcon className="h-4 w-4 text-primary" aria-hidden />
                        {audience}
                      </span>
                    );
                  })}
                </div>
              )}
              <h2 className="mb-2">{Page.contact.title}</h2>
              <p className="text-muted-foreground max-w-xl mx-auto leading-loose">{Page.contact.subtitle}</p>
            </div>
            <BookCall contactEmail={data.contact?.email} />
          </div>
        </RevealSection>
      </main>

      <Footer footerData={footerData} data={data} />
      <ScrollToTop />
    </div>
    </LazyMotion>
  );
}
