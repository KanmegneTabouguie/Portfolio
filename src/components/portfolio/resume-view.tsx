"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface ResumeViewProps {
  data: any;
  lang: string;
  labels?: {
    printSavePdf?: string;
    downloadPdf?: string;
    downloading?: string;
    backToHome?: string;
    openInNewTab?: string;
  };
}

/** Normalize skill group: use .skills array or flatten .subcategories[].items for resume/PDF. */
function normalizeSkillGroup(skillGroup: any): { title: string; skills: string[] } {
  const title = skillGroup?.title ?? "";
  if (Array.isArray(skillGroup?.skills)) return { title, skills: skillGroup.skills };
  const skills: string[] = [];
  if (Array.isArray(skillGroup?.subcategories)) {
    for (const sub of skillGroup.subcategories) {
      if (Array.isArray(sub?.items)) skills.push(...sub.items);
    }
  }
  return { title, skills };
}

/** Strip all emoji from a string. */
function stripEmoji(str: string): string {
  return str
    .replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, "")
    .replace(/\uFE0F/g, "")
    .trim();
}

/** Decode the HTML entities that appear in the content (SSR-safe, no DOM). */
function decodeEntities(str: string): string {
  return str
    .replace(/&mdash;|&ndash;|&minus;/g, "-")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&rsquo;|&lsquo;|&apos;/g, "'")
    .replace(/&hellip;/g, "...")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/** stripEmoji + decode entities - the one cleaner used for all resume text. */
function clean(str: string): string {
  return decodeEntities(stripEmoji(str));
}

/** Keep a string to at most the first `n` sentences (for a one-page summary). */
function firstSentences(text: string, n: number): string {
  const parts = text.match(/[^.!?]+[.!?]+/g);
  if (!parts || parts.length <= n) return text.trim();
  return parts.slice(0, n).join(" ").trim();
}

/** A resume bullet: an optional bold lead-in plus the rest of the text. */
type ResumeBullet = { lead?: string; text: string };

/** Strip HTML tags for ATS-friendly plain text, preserving list items as bullet lines. */
function htmlToPlainLines(html: string): { bullets: ResumeBullet[]; paragraphs: string[] } {
  const bullets: ResumeBullet[] = [];
  const paragraphs: string[] = [];
  const liRegex = /<li[^>]*>([\s\S]*?)<\/li>/gi;
  let match;
  while ((match = liRegex.exec(html)) !== null) {
    const raw = match[1].trim();
    // Honor a leading <strong>…</strong> as the bold lead-in, so every bullet is
    // styled consistently from the data (no fragile before-the-colon length guess).
    const leadMatch = raw.match(/^<strong>([\s\S]*?)<\/strong>/i);
    let lead: string | undefined;
    let body = raw;
    if (leadMatch) {
      lead = clean(leadMatch[1].replace(/<[^>]+>/g, "").replace(/\s*:\s*$/, "").trim());
      body = raw.slice(leadMatch[0].length);
    }
    const text = clean(body.replace(/<[^>]+>/g, "").replace(/^\s*:\s*/, "").trim());
    if (lead || text) bullets.push({ lead: lead || undefined, text });
  }
  // Extract paragraph text (non-list content)
  const pRegex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
  while ((match = pRegex.exec(html)) !== null) {
    const text = clean(match[1].replace(/<[^>]+>/g, "").trim());
    if (text) paragraphs.push(text);
  }
  // Fallback: if no structured content found, treat as paragraph
  if (bullets.length === 0 && paragraphs.length === 0) {
    const plain = clean(html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
    if (plain) paragraphs.push(plain);
  }
  return { bullets, paragraphs };
}

/** Parse the summary string into a clean intro paragraph and bullet items. */
function parseSummary(summary: string): { intro: string; bullets: string[] } {
  const lines = summary.split("\n").map((l) =>
    clean(l.replace(/\*\*/g, "").replace(/\*/g, "")).trim()
  ).filter((l) => l.length > 0);

  const intro: string[] = [];
  const bullets: string[] = [];

  for (const line of lines) {
    if (line.startsWith("•") || line.startsWith("-")) {
      bullets.push(line.replace(/^[•\-]\s*/, "").trim());
    } else {
      // Only add to intro if we haven't started bullets yet
      if (bullets.length === 0) {
        intro.push(line);
      }
    }
  }

  return { intro: intro.join(" "), bullets };
}

/**
 * Curated resume projects (SMART, impact-focused). Keyed by the project's stable
 * repoUrl (locale-independent) so the resume shows exactly these three, in this
 * order, independent of the portfolio's project ordering. Each line is a faithful
 * summary of the project's real `impact`/`testPlan` evidence - nothing invented.
 */
const RESUME_PROJECTS: { repoUrl: string; line: Record<string, string> }[] = [
  {
    repoUrl: "https://github.com/retrieva-app/retrieva",
    line: {
      en: "Designed and shipped a multi-tenant DORA (EU 2022/2554) compliance SaaS end to end, automating LLM-scored per-article vendor-document gap analysis and one-click EBA Register of Information export (RT.01.01→RT.04.01); delivered across 4 production phases on a self-operated Kubernetes platform.",
      fr: "Conçu et livré de bout en bout un SaaS multi-locataire de conformité DORA (UE 2022/2554), automatisant l'analyse d'écart par article des documents fournisseurs (notée par LLM) et l'export en un clic du Registre d'information EBA (RT.01.01→RT.04.01) ; livré en 4 phases de production sur une plateforme Kubernetes auto-exploitée.",
      de: "Ein mandantenfähiges DORA-Compliance-SaaS (EU 2022/2554) end-to-end entworfen und ausgeliefert, das LLM-bewertete artikelweise Lückenanalyse von Lieferantendokumenten und den Ein-Klick-Export des EBA-Informationsregisters (RT.01.01→RT.04.01) automatisiert; in 4 Produktionsphasen auf einer selbst betriebenen Kubernetes-Plattform ausgeliefert.",
    },
  },
  {
    repoUrl: "https://github.com/KanmegneTabouguie/minicloud-ansible",
    line: {
      en: "Built and operate a 6-node bare-metal private cloud as infrastructure-as-code (MAAS + OpenTofu + Ansible) running 60+ workloads; delivered fully automated zero-downtime upgrades across 3 Kubernetes versions, hardened every node to 16/16 CIS kube-bench, and recovered real multi-node storage failures with zero data loss.",
      fr: "Conçu et auto-exploité un cloud privé bare-metal à 6 nœuds en infrastructure-as-code (MAAS + OpenTofu + Ansible) exécutant plus de 60 workloads ; mises à niveau sans interruption entièrement automatisées sur 3 versions de Kubernetes, chaque nœud durci à 16/16 au kube-bench CIS, et pannes de stockage multi-nœuds réelles récupérées sans aucune perte de données.",
      de: "Eine 6-Knoten-Bare-Metal-Private-Cloud als Infrastructure-as-Code (MAAS + OpenTofu + Ansible) mit 60+ Workloads gebaut und selbst betrieben; vollautomatische unterbrechungsfreie Upgrades über 3 Kubernetes-Versionen, jeden Knoten auf 16/16 im CIS-kube-bench gehärtet und reale Multi-Node-Speicherausfälle ohne Datenverlust behoben.",
    },
  },
  {
    repoUrl: "https://github.com/KanmegneTabouguie/ikip",
    line: {
      en: "Architected and built IKIP, a multi-tenant document-intelligence / RAG platform turning industrial manuals and specs into citable answers: versioned ingestion (OCR, structure-aware chunking), hybrid pgvector + BM25 retrieval with cross-encoder reranking, and grounded generation with citations, abstention and prompt-injection defenses, validated by automated retrieval / faithfulness / safety evaluation suites (Dagster-orchestrated, Python + TypeScript monorepo).",
      fr: "Architecturé et construit IKIP, une plateforme multi-locataire d'intelligence documentaire / RAG qui transforme manuels et spécifications industriels en réponses citables : ingestion versionnée (OCR, découpage par structure), recherche hybride pgvector + BM25 avec reclassement cross-encoder, et génération ancrée avec citations, abstention et défenses anti-prompt-injection, validée par des suites d'évaluation automatisées (retrieval / fidélité / sûreté) ; orchestrée par Dagster, monorepo Python + TypeScript.",
      de: "IKIP architektiert und gebaut, eine mandantenfähige Dokumenten-Intelligenz- / RAG-Plattform, die industrielle Handbücher und Spezifikationen in zitierbare Antworten verwandelt: versionierte Ingestion (OCR, strukturbewusstes Chunking), hybride pgvector + BM25 Suche mit Cross-Encoder-Reranking und fundierte Generierung mit Zitaten, Enthaltung und Prompt-Injection-Abwehr, validiert durch automatisierte Evaluationssuiten (Retrieval / Faithfulness / Sicherheit); Dagster-orchestriert, Python + TypeScript Monorepo.",
    },
  },
];

export function ResumeView({ data, lang, labels }: ResumeViewProps) {
  const handlePrint = () => window.print();

  const {
    name,
    fullName,
    title,
    location,
    contact,
    availability,
    summary,
    resumeSkills,
    skills: rawSkills,
    workExperience,
    education,
    projects,
    languages,
    interests,
  } = data.data;

  const displayName = fullName || name;

  const normalizedSkills = useMemo(() => {
    const skillsToUse = resumeSkills || rawSkills;
    return Array.isArray(skillsToUse) ? skillsToUse.map(normalizeSkillGroup).filter((g: any) => g.skills.length > 0) : [];
  }, [rawSkills, resumeSkills]);

  const { intro: summaryIntro, bullets: summaryBullets } = useMemo(
    () => (summary ? parseSummary(summary) : { intro: "", bullets: [] }),
    [summary]
  );

  // Caps that keep this a concise ~1-page "general" resume. The portfolio (and
  // the project case studies) carry the exhaustive detail - tailor a copy per
  // role from this baseline. Tune these numbers to taste.
  const MAX_SUMMARY_BULLETS = 3;
  const MAX_EXPERIENCE_BULLETS = 5;

  // The three curated flagship projects, matched to the real project data by
  // repoUrl and rendered with their SMART line in the current locale.
  const resumeProjects = RESUME_PROJECTS
    .map((rp) => {
      const project = Array.isArray(projects) ? projects.find((p: any) => p?.repoUrl === rp.repoUrl) : null;
      return project ? { project, line: rp.line[lang] ?? rp.line.en } : null;
    })
    .filter((x): x is { project: any; line: string } => x !== null);

  return (
    <div className="min-h-screen bg-gray-100 py-8 print:bg-white print:py-0" style={{ fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif" }}>
      <div className="mx-auto max-w-[8.5in] px-4 print:max-w-full print:px-0">
        {/* Toolbar - Hidden in Print */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link
            href={`/${lang}`}
            className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          >
            &larr; {labels?.backToHome ?? "Back to home"}
          </Link>
          <div className="flex flex-wrap gap-3">
            <Button onClick={handlePrint} className="bg-black text-white hover:bg-gray-800 border-none">
              {labels?.downloadPdf ?? "Download / Save CV"}
            </Button>
            <a
              href={`/${lang}/resume`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-md text-sm font-medium border border-gray-300 bg-white px-4 py-2 hover:bg-gray-100 transition-colors text-black"
            >
              {labels?.openInNewTab ?? "Open in new tab"}
            </a>
          </div>
        </div>

        {/* Resume Document */}
        <div
          className="bg-white text-black shadow-xl print:shadow-none mx-auto overflow-hidden"
          id="resume-content"
          style={{ padding: "0.35in 0.55in", boxSizing: "border-box", fontSize: "11px", lineHeight: "1.5", letterSpacing: "normal" }}
        >
          {/* ── Header ── */}
          <header className="text-center mb-3 pb-2 border-b-2 border-gray-300">
            <h1 className="font-headline font-bold uppercase tracking-wider text-black mb-1" style={{ fontSize: "22px", lineHeight: "1.2", letterSpacing: "0.05em" }}>
              {displayName}
            </h1>
            <p className="text-[11px] font-medium text-gray-600">
              {[
                location ? stripEmoji(location) : null,
                contact?.email,
                contact?.phone && contact.phone !== "+33000000000" ? contact.phone : null,
                contact?.linkedin ? contact.linkedin.replace("https://www.linkedin.com/in/", "linkedin.com/in/") : null,
                contact?.github ? contact.github.replace("https://github.com/", "github.com/") : null,
              ]
                .filter(Boolean)
                .join("  |  ")}
            </p>
            {availability && (
              <p className="text-[11px] font-bold text-black mt-1">{clean(availability)}</p>
            )}
          </header>

          {/* ── Professional Summary ── */}
          {(summaryIntro || summaryBullets.length > 0) && (
            <section className="mb-2">
              <h2 className="font-bold uppercase text-black border-b border-gray-300 pb-0.5 mb-1.5" style={{ fontSize: "12px", letterSpacing: "0.1em", lineHeight: "1.3" }}>
                Professional Summary
              </h2>
              {summaryIntro && (
                <p className="text-[11px] leading-snug mb-1 text-gray-800">
                  {firstSentences(summaryIntro, 3)}
                </p>
              )}
              {summaryBullets.length > 0 && (
                <ul className="list-disc pl-5 text-[11px] leading-snug text-gray-800 space-y-0.5">
                  {summaryBullets.slice(0, MAX_SUMMARY_BULLETS).map((bullet, i) => (
                    <li key={i}>{bullet}</li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {/* ── Experience ── */}
          {workExperience && workExperience.length > 0 && (
            <section className="mb-2">
              <h2 className="font-bold uppercase text-black border-b border-gray-300 pb-0.5 mb-1.5" style={{ fontSize: "12px", letterSpacing: "0.1em", lineHeight: "1.3" }}>
                Experience
              </h2>
              <div className="space-y-1.5">
                {workExperience.map((job: any, index: number) => {
                  const { bullets, paragraphs } = htmlToPlainLines(job.description || "");
                  return (
                    <div key={index}>
                      <div className="flex justify-between items-baseline mb-0.5">
                        <span className="font-bold text-[12px] text-black">{job.title}</span>
                        <span className="text-[11px] font-medium text-gray-600 whitespace-nowrap ml-4">{job.date}</span>
                      </div>
                      <div className="text-[11px] font-bold text-gray-700 mb-0.5">{job.subtitle}</div>
                      {paragraphs.length > 0 && paragraphs.map((p, idx) => (
                        <p key={`p-${idx}`} className="text-[11px] leading-snug text-gray-800 my-0.5">{firstSentences(p, 1)}</p>
                      ))}
                      {bullets.length > 0 && (
                        <ul className="list-disc pl-5 text-[11px] leading-snug text-gray-800 space-y-0.5 mt-0.5">
                          {bullets.slice(0, MAX_EXPERIENCE_BULLETS).map((point, idx) => (
                            <li key={idx}>
                              {point.lead && <span className="font-bold">{point.lead}: </span>}
                              {point.text}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* ── Education ── */}
          {education && education.length > 0 && (
            <section className="mb-2">
              <h2 className="font-bold uppercase text-black border-b border-gray-300 pb-0.5 mb-1.5" style={{ fontSize: "12px", letterSpacing: "0.1em", lineHeight: "1.3" }}>
                Education
              </h2>
              <div className="space-y-1.5">
                {education.map((edu: any, index: number) => {
                  const { bullets, paragraphs } = htmlToPlainLines(edu.description || "");
                  return (
                    <div key={index}>
                      <div className="flex justify-between items-baseline mb-0.5">
                        <span className="font-bold text-[12px] text-black">{stripEmoji(edu.title)}</span>
                        <span className="text-[11px] font-medium text-gray-600 whitespace-nowrap ml-4">{edu.date}</span>
                      </div>
                      <div className="text-[11px] font-bold text-gray-700 mb-0.5">{edu.subtitle}</div>
                      {paragraphs.length > 0 && paragraphs.map((p, idx) => (
                        <p key={`p-${idx}`} className="text-[11px] leading-snug text-gray-800 my-0.5">{firstSentences(p, 1)}</p>
                      ))}
                      {bullets.length > 0 && (
                        <ul className="list-disc pl-5 text-[11px] leading-snug text-gray-800 mt-0.5 space-y-0.5">
                          {bullets.map((point, idx) => (
                            <li key={idx}>
                              {point.lead && <span className="font-bold">{point.lead}: </span>}
                              {point.text}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* ── Technical Skills ── */}
          {normalizedSkills.length > 0 && (
            <section className="mb-2">
              <h2 className="font-bold uppercase text-black border-b border-gray-300 pb-0.5 mb-1.5" style={{ fontSize: "12px", letterSpacing: "0.1em", lineHeight: "1.3" }}>
                Technical Skills
              </h2>
              <div className="space-y-0.5">
                {normalizedSkills.map((skillGroup, index) => (
                  <div key={index} className="text-[11px] text-gray-800 leading-snug">
                    <span className="font-bold text-black">{stripEmoji(skillGroup.title)}: </span>
                    <span>{skillGroup.skills.map(stripEmoji).join(", ")}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ── Projects (curated flagships, SMART impact lines) ── */}
          {resumeProjects.length > 0 && (
            <section className="mb-2">
              <h2 className="font-bold uppercase text-black border-b border-gray-300 pb-0.5 mb-1.5" style={{ fontSize: "12px", letterSpacing: "0.1em", lineHeight: "1.3" }}>
                Projects
              </h2>
              <div className="space-y-1.5">
                {resumeProjects.map(({ project, line }, index: number) => (
                  <div key={index}>
                    <div className="flex justify-between items-baseline mb-0.5">
                      <span className="font-bold text-[12px] text-black">{stripEmoji(project.title)}</span>
                      {project.link && (
                        <span className="text-[10px] font-medium text-gray-600">{project.link.replace("https://", "").replace(/\/$/, '')}</span>
                      )}
                    </div>
                    <p className="text-[11px] leading-snug text-gray-800 mb-0.5">{line}</p>
                    <p className="text-[11px] text-gray-800 mt-0.5">
                      <span className="font-bold text-black">Technologies: </span>
                      {project.stack.join(", ")}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ── Languages & Interests ── */}
          <div className="grid grid-cols-2 gap-4 mt-2">
            {languages && languages.length > 0 && (
              <section>
                <h2 className="font-bold uppercase text-black border-b border-gray-300 pb-0.5 mb-1.5" style={{ fontSize: "12px", letterSpacing: "0.1em", lineHeight: "1.3" }}>
                  Languages
                </h2>
                <div className="space-y-0.5">
                  {languages.map((l: any, index: number) => (
                    <div key={index} className="text-[11px] text-gray-800 flex justify-between max-w-[200px]">
                      <span>{l.name}</span>
                      <span className="font-medium text-gray-600">{l.level}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {interests && interests.length > 0 && (
              <section>
                <h2 className="font-bold uppercase text-black border-b border-gray-300 pb-0.5 mb-1.5" style={{ fontSize: "12px", letterSpacing: "0.1em", lineHeight: "1.3" }}>
                  Interests
                </h2>
                <p className="text-[11px] text-gray-800 leading-snug">
                  {interests.map(stripEmoji).join(", ")}
                </p>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
