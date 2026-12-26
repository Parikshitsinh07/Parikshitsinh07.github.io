import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
  Lock,
  ShieldAlert,
  X,
} from 'lucide-react';
import type { ProjectCaseStudy } from '../../data/projects';
import { useFocusTrap } from '../../hooks/useFocusTrap';

interface CaseStudyDrawerProps {
  project: ProjectCaseStudy | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onDiscussSystem: (projectTitle: string) => void;
}

function ProjectWireframePreview({ project }: { project: ProjectCaseStudy }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0B0B0F]">
      <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#101014] px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" aria-hidden="true" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" aria-hidden="true" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" aria-hidden="true" />
        </div>
        <span className="font-mono text-[11px] text-[#94A3B8]">
          architecture-preview // {project.categorySlug}
        </span>
      </div>

      <div className="p-5">
        {project.mockupType === 'etendering' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#16161D] px-3.5 py-2.5">
              <span className="font-mono text-xs text-[#F8FAFC]">Tender Pipeline Module</span>
              <span className="rounded-full bg-[#22C55E]/15 px-2 py-0.5 font-mono text-[10px] text-[#4ADE80]">
                2 SQL Queries / Req
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {['Drafting', 'Evaluation', 'Award Stage'].map((stage, i) => (
                <div
                  key={stage}
                  className="rounded-xl border border-white/10 bg-[#16161D]/70 p-3 text-center"
                >
                  <p className="font-mono text-[10px] text-[#C6FF00]">0{i + 1}</p>
                  <p className="mt-1 text-xs font-medium text-[#CBD5E1]">{stage}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {project.mockupType === 'bilaize' && (
          <div className="space-y-3">
            <div className="rounded-xl border border-[#C6FF00]/25 bg-gradient-to-br from-[#16161D] to-[#0B0B0F] p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#C6FF00]">
                Motion Layout Showcase
              </p>
              <p className="mt-1.5 font-display text-lg font-bold text-[#F8FAFC]">
                Editorial Grid + Framer Motion
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="h-12 rounded-xl border border-white/10 bg-[#16161D]/80" />
              <div className="h-12 rounded-xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10" />
            </div>
          </div>
        )}

        {project.mockupType === 'salespilot' && (
          <div className="grid grid-cols-3 gap-2.5">
            {['Leads', 'Qualified', 'Proposal'].map((col) => (
              <div key={col} className="rounded-xl border border-white/10 bg-[#16161D] p-3">
                <p className="font-mono text-[10px] uppercase text-[#FBBF24]">{col}</p>
                <div className="mt-2 space-y-1.5">
                  <div className="h-4 rounded bg-white/10" />
                  <div className="h-4 w-3/4 rounded bg-white/5" />
                </div>
              </div>
            ))}
          </div>
        )}

        {project.mockupType === 'uniquepicture' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 px-3.5 py-2">
              <span className="font-mono text-[11px] text-[#A78BFA]">
                WebSocket Live Event Stream
              </span>
              <span className="h-2 w-2 rounded-full bg-[#C6FF00]" aria-hidden="true" />
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 3, 4].map((tile) => (
                <div
                  key={tile}
                  className="aspect-square rounded-lg border border-white/10 bg-[#16161D]"
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function CaseStudyDrawer({
  project,
  onClose,
  onPrev,
  onNext,
  onDiscussSystem,
}: CaseStudyDrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null);
  useFocusTrap(Boolean(project), drawerRef, onClose);

  useEffect(() => {
    if (project) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [project]);

  return (
    <AnimatePresence>
      {project && (
        <div className="fixed inset-0 z-50 flex items-end justify-end lg:items-stretch">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            aria-hidden="true"
          />

          {/* Drawer / Bottom Sheet */}
          <motion.div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-study-title"
            tabIndex={-1}
            initial={{ x: '100%', opacity: 0.5 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0.5 }}
            transition={{ type: 'spring', damping: 30, stiffness: 280 }}
            className="relative z-10 flex h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-white/15 bg-[#101014] shadow-2xl lg:h-full lg:max-w-3xl lg:rounded-l-3xl lg:rounded-tr-none"
          >
            {/* 1. Sticky Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 bg-[#16161D]/95 px-5 py-4 backdrop-blur-xl sm:px-7">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#C6FF00]">
                    PROJECT {project.number}
                  </span>
                  <span className="rounded-full border border-white/10 bg-[#0B0B0F] px-2.5 py-0.5 font-mono text-[11px] text-[#CBD5E1]">
                    {project.category}
                  </span>
                  <span className="rounded-full border border-[#C6FF00]/30 bg-[#C6FF00]/10 px-2.5 py-0.5 font-mono text-[11px] text-[#C6FF00]">
                    {project.statusLabel}
                  </span>
                </div>
                <h3
                  id="case-study-title"
                  className="mt-2 font-display text-xl font-bold text-[#F8FAFC] sm:text-2xl"
                >
                  {project.title}
                </h3>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onPrev}
                  aria-label="Previous project"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#0B0B0F] text-[#CBD5E1] hover:border-[#C6FF00]/45 hover:text-[#C6FF00]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  aria-label="Next project"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#0B0B0F] text-[#CBD5E1] hover:border-[#C6FF00]/45 hover:text-[#C6FF00]"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close case study"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#0B0B0F] text-[#F8FAFC] hover:border-[#C6FF00]/45 hover:text-[#C6FF00]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Scrollable Body: Sections 2..9 */}
            <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-7">
              {/* 2. Overview */}
              <section>
                <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#C6FF00]">
                  Overview
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1] sm:text-[15px]">
                  {project.overview}
                </p>
                {project.confidentialNote && (
                  <div className="mt-3 flex items-start gap-2.5 rounded-2xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 p-3.5 text-xs leading-relaxed text-[#FDE68A]">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{project.confidentialNote}</span>
                  </div>
                )}
              </section>

              {/* 3 & 4. Problem Statement & Solution */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <section className="rounded-2xl border border-white/[0.08] bg-[#16161D] p-4">
                  <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#A78BFA]">
                    Problem Statement
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-[#CBD5E1] sm:text-sm">
                    {project.problemStatement}
                  </p>
                </section>
                <section className="rounded-2xl border border-white/[0.08] bg-[#16161D] p-4">
                  <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#4ADE80]">
                    Solution
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-[#CBD5E1] sm:text-sm">
                    {project.solution}
                  </p>
                </section>
              </div>

              {/* 5. System Architecture Diagram */}
              <section className="rounded-2xl border border-white/[0.08] bg-[#16161D] p-5">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-[#C6FF00]" aria-hidden="true" />
                  <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#C6FF00]">
                    System Architecture
                  </h4>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {project.architecture.map((node, index) => (
                    <div key={node} className="flex items-center gap-2">
                      <span
                        className={`rounded-xl border px-3 py-1.5 font-mono text-xs ${
                          node.includes('Spring Boot')
                            ? 'border-[#C6FF00]/45 bg-[#C6FF00]/12 font-semibold text-[#C6FF00]'
                            : 'border-white/10 bg-[#0B0B0F] text-[#F8FAFC]'
                        }`}
                      >
                        {node}
                      </span>
                      {index < project.architecture.length - 1 && (
                        <ArrowRight className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
                      )}
                    </div>
                  ))}
                </div>
              </section>

              {/* 6. Tech Stack */}
              <section>
                <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#C6FF00]">
                  Tech Stack
                </h4>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-white/10 bg-[#16161D] px-3.5 py-1.5 font-mono text-xs text-[#F8FAFC]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </section>

              {/* 7. My Role */}
              <section className="rounded-2xl border border-white/[0.08] bg-[#16161D] p-5">
                <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#C6FF00]">
                  My Role
                </h4>
                <ul className="mt-3 space-y-2">
                  {project.myRole.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-xs text-[#CBD5E1] sm:text-sm">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C6FF00]" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* 8. Engineering Challenges & Key Learnings */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <section className="rounded-2xl border border-white/[0.08] bg-[#16161D] p-4">
                  <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#FBBF24]">
                    Engineering Challenges
                  </h4>
                  <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#CBD5E1]">
                    {project.challenges.map((challenge) => (
                      <li key={challenge}>• {challenge}</li>
                    ))}
                  </ul>
                </section>
                <section className="rounded-2xl border border-white/[0.08] bg-[#16161D] p-4">
                  <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#C6FF00]">
                    Key Learnings
                  </h4>
                  <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#CBD5E1]">
                    {project.learnings.map((learning) => (
                      <li key={learning}>• {learning}</li>
                    ))}
                  </ul>
                </section>
              </div>

              {/* 9. Visual Mockup Preview & Verified Links */}
              <section className="space-y-4">
                <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#C6FF00]">
                  Visual Mockup &amp; Links
                </h4>
                <ProjectWireframePreview project={project} />

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#16161D] p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {project.liveUrl ? (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#C6FF00] px-4 py-2 text-xs font-semibold text-[#0B0B0F]"
                      >
                        <span>Visit Live Site</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0B0B0F] px-3.5 py-1.5 font-mono text-xs text-[#94A3B8]">
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        {project.confidential ? 'Private Enterprise Repo' : 'URL Pending'}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onDiscussSystem(project.title);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#C6FF00]/40 bg-[#C6FF00]/10 px-4 py-2 font-mono text-xs font-semibold text-[#C6FF00] hover:bg-[#C6FF00] hover:text-[#0B0B0F]"
                  >
                    <span>Discuss Similar System</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </section>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
