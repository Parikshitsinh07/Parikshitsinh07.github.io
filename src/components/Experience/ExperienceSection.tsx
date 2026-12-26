import { ArrowRight, Briefcase, CheckCircle2, Gauge } from 'lucide-react';
import { EXPERIENCES, QUERY_OPTIMIZATION_SNIPPET } from '../../data/experience';

export function ExperienceSection() {
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="border-b border-white/[0.06] bg-[#101014] py-20 md:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#C6FF00]">
          03 // EXPERIENCE
        </p>
        <h2
          id="experience-heading"
          className="mt-3 font-display text-[1.875rem] font-bold leading-[1.08] tracking-[-0.03em] text-[#F8FAFC] sm:text-5xl lg:leading-[1.05]"
        >
          Real code. Real systems.
          <br />
          <span className="text-[#94A3B8]">Real experience.</span>
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Vertical Timeline */}
          <div className="relative space-y-6 lg:col-span-7">
            <div
              aria-hidden="true"
              className="absolute bottom-6 left-5 top-6 hidden w-px bg-gradient-to-b from-[#C6FF00]/60 via-[#8B5CF6]/40 to-transparent sm:block"
            />

            {EXPERIENCES.map((exp) => (
              <article
                key={exp.id}
                className="relative rounded-3xl border border-white/[0.08] bg-[#16161D] p-6 transition-colors hover:border-[#C6FF00]/35 sm:pl-14"
              >
                <span
                  aria-hidden="true"
                  className={`absolute left-3.5 top-7 hidden h-3.5 w-3.5 rounded-full border-2 sm:block ${
                    exp.isCurrent
                      ? 'border-[#0B0B0F] bg-[#C6FF00] shadow-lime-sm'
                      : 'border-[#0B0B0F] bg-[#8B5CF6]'
                  }`}
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {exp.isCurrent && (
                      <span className="rounded-full bg-[#C6FF00] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0B0B0F]">
                        CURRENT ROLE
                      </span>
                    )}
                    <span className="rounded-full border border-[#8B5CF6]/35 bg-[#8B5CF6]/15 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#A78BFA]">
                      {exp.badge}
                    </span>
                  </div>
                  <span className="font-mono text-xs text-[#94A3B8]">{exp.period}</span>
                </div>

                <h3 className="mt-3 font-display text-xl font-bold text-[#F8FAFC] sm:text-2xl">
                  {exp.company}
                  <span className="ml-2 text-sm font-normal text-[#94A3B8]">· {exp.location}</span>
                </h3>
                <p className="mt-1 flex items-center gap-2 text-sm font-medium text-[#C6FF00]">
                  <Briefcase className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{exp.role}</span>
                </p>

                <ul className="mt-4 space-y-2.5">
                  {exp.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-[#CBD5E1]"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#C6FF00]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex flex-wrap gap-1.5">
                  {exp.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-white/10 bg-[#0B0B0F] px-3 py-1 font-mono text-[11px] text-[#CBD5E1]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>

          {/* Right: Visual Proof Panel */}
          <div className="space-y-5 lg:col-span-5">
            {/* API Optimization Snapshot Card */}
            <div className="rounded-3xl border border-[#C6FF00]/25 bg-[#16161D] p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#C6FF00]">
                  <Gauge className="h-4 w-4" aria-hidden="true" />
                  SQL / API Optimization Snapshot
                </span>
                <span className="rounded-full bg-[#22C55E]/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#4ADE80]">
                  ~96% Reduction
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">
                Eliminated Hibernate/JPA N+1 query loops in enterprise e-tendering endpoints through
                targeted query refactoring and DTO projections.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-center">
                <div className="rounded-2xl border border-[#EF4444]/30 bg-[#EF4444]/10 p-3.5 text-center">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#F87171]">
                    Before
                  </p>
                  <p className="mt-1 font-display text-xl font-bold text-[#F8FAFC]">~50</p>
                  <p className="font-mono text-[11px] text-[#CBD5E1]">DB calls / req</p>
                </div>

                <div className="flex justify-center">
                  <ArrowRight
                    className="h-5 w-5 rotate-90 text-[#C6FF00] sm:rotate-0"
                    aria-hidden="true"
                  />
                </div>

                <div className="rounded-2xl border border-[#22C55E]/35 bg-[#22C55E]/10 p-3.5 text-center">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#4ADE80]">
                    After
                  </p>
                  <p className="mt-1 font-display text-xl font-bold text-[#C6FF00]">2</p>
                  <p className="font-mono text-[11px] text-[#CBD5E1]">optimized calls</p>
                </div>
              </div>
            </div>

            {/* Spring Boot Service Snippet */}
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#16161D]">
              <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#0B0B0F] px-4 py-3">
                <span className="font-mono text-xs text-[#94A3B8]">
                  TenderQueryService.java (Pattern)
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#A78BFA]">
                  Spring Boot + JPA
                </span>
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-[11.5px] leading-relaxed text-[#CBD5E1]">
                <code>{QUERY_OPTIMIZATION_SNIPPET}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
