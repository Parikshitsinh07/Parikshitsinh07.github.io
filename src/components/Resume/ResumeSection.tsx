import { useState } from 'react';
import { Award, Download, Eye, FileText, GraduationCap, Mail, MapPin, Phone } from 'lucide-react';
import { EXPERIENCES } from '../../data/experience';
import { PROFILE } from '../../data/profile';
import { ACADEMIC_HIGHLIGHTS } from '../../data/projects';
import { SKILLS } from '../../data/skills';

interface ResumeSectionProps {
  onOpenPdfModal: () => void;
}

type ResumeTab =
  | 'Summary'
  | 'Experience'
  | 'Skills'
  | 'Academic Projects'
  | 'Education'
  | 'Achievements';

const RESUME_TABS: ResumeTab[] = [
  'Summary',
  'Experience',
  'Skills',
  'Academic Projects',
  'Education',
  'Achievements',
];

export function ResumeSection({ onOpenPdfModal }: ResumeSectionProps) {
  const [activeTab, setActiveTab] = useState<ResumeTab>('Summary');

  const productionSkills = SKILLS.filter((s) => s.tier === 'production');

  return (
    <section
      id="resume"
      aria-labelledby="resume-heading"
      className="border-b border-white/[0.06] bg-[#0B0B0F] py-20 md:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#C6FF00]">
              08 // RESUME
            </p>
            <h2
              id="resume-heading"
              className="mt-3 font-display text-[1.875rem] font-bold leading-[1.08] tracking-[-0.03em] text-[#F8FAFC] sm:text-5xl lg:leading-[1.05]"
            >
              Want the details?
              <br />
              <span className="text-[#94A3B8]">Here&apos;s my resume.</span>
            </h2>
          </div>

          {/* Top Action Bar */}
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={PROFILE.resumePdfUrl}
              download={PROFILE.resumeFileName}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#C6FF00] px-5 py-2.5 text-sm font-semibold text-[#0B0B0F] transition-all hover:scale-[1.02] hover:shadow-lime-sm"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download PDF</span>
            </a>
            <button
              type="button"
              onClick={onOpenPdfModal}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-[#16161D] px-5 py-2.5 text-sm font-medium text-[#F8FAFC] transition-colors hover:border-[#C6FF00]/50 hover:text-[#C6FF00]"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              <span>Preview Full PDF</span>
            </button>
          </div>
        </div>

        {/* Structured Interactive Resume Card */}
        <div className="mt-10 overflow-hidden rounded-3xl border border-white/10 bg-[#16161D] shadow-2xl">
          {/* Resume Header */}
          <div className="border-b border-white/[0.08] bg-[#101014] p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <h3 className="font-display text-2xl font-bold tracking-tight text-[#F8FAFC] sm:text-3xl">
                  PARIKSHITSINH VAGHELA
                </h3>
                <p className="mt-1 font-mono text-xs font-semibold uppercase tracking-wider text-[#C6FF00]">
                  Full Stack Java Developer
                </p>
              </div>

              <div className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs text-[#CBD5E1]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#C6FF00]" aria-hidden="true" />
                  {PROFILE.location}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-[#C6FF00]" aria-hidden="true" />
                  {PROFILE.phone}
                </span>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center gap-1.5 hover:text-[#C6FF00]"
                >
                  <Mail className="h-3.5 w-3.5 text-[#C6FF00]" aria-hidden="true" />
                  {PROFILE.email}
                </a>
              </div>
            </div>

            {/* Section Tabs */}
            <div
              role="tablist"
              aria-label="Resume sections"
              className="mt-6 flex flex-wrap gap-2"
            >
              {RESUME_TABS.map((tab) => {
                const selected = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveTab(tab)}
                    className={`rounded-full px-3.5 py-1.5 font-mono text-xs font-medium transition-colors ${
                      selected
                        ? 'bg-[#C6FF00] text-[#0B0B0F]'
                        : 'border border-white/10 bg-[#16161D] text-[#CBD5E1] hover:border-[#C6FF00]/40'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab Panel Content */}
          <div className="p-6 sm:p-8" role="tabpanel">
            {activeTab === 'Summary' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#A78BFA]">
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  <span>Professional Profile</span>
                </div>
                <p className="text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
                  {PROFILE.professionalDescription}
                </p>
                <p className="rounded-2xl border border-white/[0.08] bg-[#0B0B0F] p-4 text-sm leading-relaxed text-[#CBD5E1]">
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#C6FF00]">
                    Objective:{' '}
                  </span>
                  {PROFILE.careerObjective}
                </p>
              </div>
            )}

            {activeTab === 'Experience' && (
              <div className="space-y-5">
                {EXPERIENCES.map((exp) => (
                  <div
                    key={exp.id}
                    className="rounded-2xl border border-white/[0.08] bg-[#0B0B0F] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="font-display text-lg font-bold text-[#F8FAFC]">
                          {exp.company} — {exp.role}
                        </h4>
                        <p className="font-mono text-xs text-[#A78BFA]">{exp.badge}</p>
                      </div>
                      <span className="font-mono text-xs text-[#94A3B8]">{exp.period}</span>
                    </div>
                    <ul className="mt-3 space-y-1.5 text-sm text-[#CBD5E1]">
                      {exp.highlights.map((h) => (
                        <li key={h}>• {h}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'Skills' && (
              <div className="flex flex-wrap gap-2">
                {productionSkills.map((skill) => (
                  <span
                    key={skill.id}
                    className="rounded-full border border-white/10 bg-[#0B0B0F] px-3.5 py-1.5 font-mono text-xs text-[#F8FAFC]"
                  >
                    {skill.name}
                  </span>
                ))}
              </div>
            )}

            {activeTab === 'Academic Projects' && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {ACADEMIC_HIGHLIGHTS.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-white/[0.08] bg-[#0B0B0F] p-4"
                  >
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#C6FF00]">
                      {item.context}
                    </p>
                    <h4 className="mt-1 font-display text-base font-semibold text-[#F8FAFC]">
                      {item.title}
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-[#CBD5E1]">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'Education' && (
              <div className="flex items-start gap-4 rounded-2xl border border-white/[0.08] bg-[#0B0B0F] p-5">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#C6FF00]/15 text-[#C6FF00]">
                  <GraduationCap className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h4 className="font-display text-lg font-bold text-[#F8FAFC]">
                    {PROFILE.education.degree}
                  </h4>
                  <p className="mt-1 text-sm text-[#CBD5E1]">{PROFILE.education.institution}</p>
                  <p className="mt-1 font-mono text-xs text-[#C6FF00]">
                    CGPA: {PROFILE.education.cgpa}
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'Achievements' && (
              <div className="space-y-3">
                {PROFILE.achievements.map((ach) => (
                  <div
                    key={ach}
                    className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-[#0B0B0F] p-4"
                  >
                    <Award className="h-5 w-5 shrink-0 text-[#C6FF00]" aria-hidden="true" />
                    <span className="text-sm text-[#F8FAFC]">{ach}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
