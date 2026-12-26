import { ArrowUpRight, ExternalLink, GraduationCap, Lock } from 'lucide-react';
import {
  ACADEMIC_HIGHLIGHTS,
  PROJECTS,
  type ProjectCaseStudy,
  type ProjectStatus,
} from '../../data/projects';
import { useByteMascot } from '../../hooks/useByteMascot';

interface ProjectsSectionProps {
  onOpenProject: (project: ProjectCaseStudy) => void;
}

function getStatusBadgeStyle(status: ProjectStatus): string {
  switch (status) {
    case 'production':
      return 'border-[#22C55E]/35 bg-[#22C55E]/15 text-[#4ADE80]';
    case 'showcase':
      return 'border-[#C6FF00]/35 bg-[#C6FF00]/12 text-[#C6FF00]';
    case 'wip':
      return 'border-[#F59E0B]/35 bg-[#F59E0B]/15 text-[#FBBF24]';
    case 'prototype':
      return 'border-[#8B5CF6]/40 bg-[#8B5CF6]/15 text-[#A78BFA]';
  }
}

export function ProjectsSection({ onOpenProject }: ProjectsSectionProps) {
  const { setMood } = useByteMascot();

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="border-b border-white/[0.06] bg-[#0B0B0F] py-20 md:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#C6FF00]">
          04 // FEATURED WORK
        </p>
        <h2
          id="projects-heading"
          className="mt-3 font-display text-[1.875rem] font-bold leading-[1.08] tracking-[-0.03em] text-[#F8FAFC] sm:text-5xl lg:leading-[1.05]"
        >
          Things I&apos;ve built, broken,
          <br />
          <span className="text-[#94A3B8]">fixed, and shipped.</span>
        </h2>

        {/* 4 Cinematic Project Cards */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {PROJECTS.map((project) => (
            <article
              key={project.id}
              onMouseEnter={() => setMood('happy')}
              onMouseLeave={() => setMood('idle')}
              className="group flex flex-col justify-between rounded-3xl border border-white/[0.08] bg-[#16161D] p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[#C6FF00]/45 sm:p-7"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-sm font-bold text-[#C6FF00]">
                      {project.number}
                    </span>
                    <span className="rounded-full border border-white/10 bg-[#0B0B0F] px-3 py-1 font-mono text-[11px] text-[#CBD5E1]">
                      {project.category}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-medium ${getStatusBadgeStyle(
                      project.status
                    )}`}
                  >
                    {project.confidential && <Lock className="h-3 w-3" aria-hidden="true" />}
                    {project.statusLabel}
                  </span>
                </div>

                <h3 className="mt-5 font-display text-2xl font-bold tracking-tight text-[#F8FAFC] transition-colors group-hover:text-[#C6FF00]">
                  {project.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1] sm:text-[15px]">
                  {project.summary}
                </p>

                <div className="mt-5 flex flex-wrap gap-1.5">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-white/10 bg-[#0B0B0F] px-3 py-1 font-mono text-[11px] text-[#94A3B8]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-5">
                <button
                  type="button"
                  onClick={() => onOpenProject(project)}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#C6FF00]/12 px-4 py-2 font-mono text-xs font-semibold text-[#C6FF00] transition-colors hover:bg-[#C6FF00] hover:text-[#0B0B0F]"
                >
                  <span>Inspect Case Study</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>

                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-[#CBD5E1] hover:text-[#C6FF00]"
                  >
                    <span>Visit Live Site</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>

        {/* Academic & Internship Highlights Bar */}
        <div className="mt-10 rounded-3xl border border-white/[0.08] bg-[#101014] p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
              <h3 className="font-display text-base font-semibold text-[#F8FAFC] sm:text-lg">
                Academic &amp; Internship Highlights
              </h3>
            </div>
            <span className="font-mono text-[11px] text-[#94A3B8]">
              Verified from Resume PDF
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {ACADEMIC_HIGHLIGHTS.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-white/[0.07] bg-[#16161D] p-4"
              >
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#A78BFA]">
                  {item.context}
                </p>
                <h4 className="mt-1.5 font-display text-base font-semibold text-[#F8FAFC]">
                  {item.title}
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">{item.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {item.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full bg-[#0B0B0F] px-2.5 py-0.5 font-mono text-[10px] text-[#CBD5E1]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
