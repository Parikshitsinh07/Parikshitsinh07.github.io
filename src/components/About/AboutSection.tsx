import { useState } from 'react';
import { motion } from 'framer-motion';
import { Award, Compass, Cpu, Layers, Lightbulb, Terminal } from 'lucide-react';
import { PROFILE } from '../../data/profile';
import { useByteMascot } from '../../hooks/useByteMascot';
import { useReducedMotionPref } from '../../hooks/useReducedMotionPref';

const PERSONALITY_ICONS = {
  mindset: Cpu,
  curiosity: Lightbulb,
  'problem-solving': Terminal,
  learning: Compass,
  'useful-things': Layers,
} as const;

export function AboutSection() {
  const [activeNodeId, setActiveNodeId] = useState<string>(PROFILE.journeyNodes[2].id);
  const { setMood } = useByteMascot();
  const prefersReduced = useReducedMotionPref();

  const activeNode =
    PROFILE.journeyNodes.find((node) => node.id === activeNodeId) ?? PROFILE.journeyNodes[2];

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="border-b border-white/[0.06] bg-[#101014] py-20 md:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#C6FF00]">
          01 // ABOUT ME
        </p>
        <h2
          id="about-heading"
          className="mt-3 font-display text-[1.875rem] font-bold leading-[1.08] tracking-[-0.03em] text-[#F8FAFC] sm:text-5xl lg:leading-[1.05]"
        >
          Not just a developer.
          <br />
          <span className="text-[#94A3B8]">A problem solver.</span>
        </h2>

        {/* Top Split */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Bio + Career Objective + 3 Verified Quick-Stats */}
          <div className="space-y-6 lg:col-span-7">
            <p className="text-[15px] leading-[1.65] text-[#CBD5E1] sm:text-lg">
              {PROFILE.professionalDescription}
            </p>
            <div className="rounded-2xl border border-white/[0.08] bg-[#16161D] p-5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#A78BFA]">
                Career Objective
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1] sm:text-[15px]">
                {PROFILE.careerObjective}
              </p>
            </div>

            {/* 3 Verified Quick-Stat Chips */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {PROFILE.quickStats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/[0.08] bg-[#0B0B0F] p-4 transition-colors hover:border-[#C6FF00]/35"
                >
                  <p className="font-display text-2xl font-bold text-[#C6FF00]">{stat.value}</p>
                  <p className="mt-1 text-xs font-medium text-[#F8FAFC]">{stat.label}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#94A3B8]">{stat.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Interactive Mini Journey Timeline */}
          <div className="rounded-3xl border border-white/[0.08] bg-[#16161D] p-6 lg:col-span-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">
                Engineering Journey
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#C6FF00]/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#C6FF00]">
                <Award className="h-3 w-3" aria-hidden="true" />
                3 Milestones
              </span>
            </div>

            <div className="mt-5 space-y-2.5" role="tablist" aria-label="Journey milestones">
              {PROFILE.journeyNodes.map((node, index) => {
                const isSelected = node.id === activeNode.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveNodeId(node.id)}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                      isSelected
                        ? 'border-[#C6FF00]/50 bg-[#0B0B0F]'
                        : 'border-white/[0.06] bg-[#0B0B0F]/45 hover:border-white/20'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold ${
                        isSelected
                          ? 'bg-[#C6FF00] text-[#0B0B0F]'
                          : 'bg-white/10 text-[#94A3B8]'
                      }`}
                    >
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-display text-sm font-semibold text-[#F8FAFC]">
                          {node.title}
                        </p>
                        <span className="font-mono text-[10px] text-[#94A3B8]">{node.period}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#A78BFA]">{node.subtitle}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 rounded-2xl border border-[#C6FF00]/20 bg-[#0B0B0F]/90 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#C6FF00]">
                  {activeNode.badge}
                </span>
                <span className="font-mono text-[11px] text-[#94A3B8]">{activeNode.period}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#CBD5E1] sm:text-sm">
                {activeNode.summary}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Grid: 5 Personality Cards */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {PROFILE.personalityCards.map((card) => {
            const Icon = PERSONALITY_ICONS[card.id as keyof typeof PERSONALITY_ICONS] ?? Cpu;
            return (
              <motion.article
                key={card.id}
                whileHover={prefersReduced ? undefined : { y: -4 }}
                onMouseEnter={() => setMood('happy')}
                onMouseLeave={() => setMood('idle')}
                className="group rounded-2xl border border-white/[0.08] bg-[#16161D] p-5 transition-colors hover:border-[#C6FF00]/40"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#C6FF00]/10 text-[#C6FF00]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[10px] tracking-wider text-[#94A3B8]">
                    {card.tag}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-base font-semibold text-[#F8FAFC] group-hover:text-[#C6FF00]">
                  {card.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8] sm:text-[13px]">
                  {card.description}
                </p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
