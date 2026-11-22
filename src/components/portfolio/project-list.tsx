"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProjectCard } from "./project-card";

type Project = {
  title: string;
  purpose: string;
  stack: string[];
  impact: string;
  role: string;
  features: string[];
  link?: string;
  repoUrl?: string;
}

interface ProjectListProps {
  projects: Project[];
  projectListData: any;
  projectCardData: any;
}

// Start with one row and reveal one additional row per click.
const INITIAL_VISIBLE = 2;
const PROJECTS_PER_PAGE = 2;

export function ProjectList({ projects, projectListData, projectCardData }: ProjectListProps) {
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);
  const canExpand = visibleCount < projects.length;
  const allVisible = !canExpand;
  const nextBatchSize = Math.min(PROJECTS_PER_PAGE, projects.length - visibleCount);

  // Every project is always rendered into the DOM (so all case studies stay in
  // the server HTML and remain crawlable); the extras beyond INITIAL_VISIBLE are
  // only visually hidden until they are revealed in two-card batches.
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {projects.map((project, index) => {
          const isHidden = index >= visibleCount;
          return (
            <div
              key={project.title}
              className={
                isHidden
                  ? "hidden"
                  : index >= INITIAL_VISIBLE
                    ? "animate-in fade-in slide-in-from-bottom-3 duration-500 motion-reduce:animate-none"
                    : undefined
              }
              aria-hidden={isHidden}
              style={
                !isHidden && index >= INITIAL_VISIBLE
                  ? { animationDelay: `${(index % PROJECTS_PER_PAGE) * 70}ms` }
                  : undefined
              }
            >
              <ProjectCard {...project} projectCardData={projectCardData} accentIndex={index} />
            </div>
          );
        })}
      </div>

      {projects.length > INITIAL_VISIBLE && (
        <div className="text-center mt-12">
          <Button
            size="lg"
            variant="outline"
            onClick={() =>
              setVisibleCount((count) =>
                count >= projects.length
                  ? INITIAL_VISIBLE
                  : Math.min(count + PROJECTS_PER_PAGE, projects.length),
              )
            }
            aria-expanded={allVisible}
            className="border-2 border-primary/40 text-primary hover:bg-primary/5 hover:border-primary font-semibold px-8 rounded-xl transition-all duration-300 hover:-translate-y-0.5"
          >
            {allVisible ? (
              <>
                {projectListData?.seeLess ?? "See less"}
                <ChevronUp className="ml-2 h-4 w-4" />
              </>
            ) : (
              <>
                {(projectListData?.seeMore ?? "See more projects")}
                <span className="ml-1 opacity-70">({nextBatchSize})</span>
                <ChevronDown className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      )}
    </>
  );
}
