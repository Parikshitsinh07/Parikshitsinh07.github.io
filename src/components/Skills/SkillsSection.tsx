import { useMemo, useState } from 'react';
import { ArrowLeftRight, Database, Layers, Monitor, Server, Sparkles } from 'lucide-react';
import {
  SKILLS,
  SKILL_CATEGORIES,
  type SkillCategory,
  type SkillItem,
} from '../../data/skills';

export function SkillsSection() {
  const [activeCategory, setActiveCategory] = useState<SkillCategory>('All');
  const [inspectedSkill, setInspectedSkill] = useState<SkillItem | null>(null);

  const filteredProduction = useMemo(() => {
    return SKILLS.filter((skill) => {
      if (skill.tier !== 'production') return false;
      if (activeCategory === 'All') return true;
      if (activeCategory === 'Currently Learning') return false;
      return skill.category === activeCategory;
    });
  }, [activeCategory]);

  const filteredLearning = useMemo(() => {
    if (activeCategory !== 'All' && activeCategory !== 'Currently Learning') {
      return [];
    }
    return SKILLS.filter((skill) => skill.tier === 'learning');
  }, [activeCategory]);

  const activeLayer = useMemo(() => {
    if (activeCategory === 'Frontend') return 'client';
    if (activeCategory === 'Backend' || activeCategory === 'Currently Learning') return 'service';
    if (activeCategory === 'Database') return 'data';
    return 'all';
  }, [activeCategory]);

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="border-b border-white/[0.06] bg-[#0B0B0F] py-20 md:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#C6FF00]">
              02 // TOOLKIT
            </p>
            <h2
              id="skills-heading"
              className="mt-3 font-display text-[1.875rem] font-bold leading-[1.08] tracking-[-0.03em] text-[#F8FAFC] sm:text-5xl"
            >
              My developer toolkit.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#94A3B8] sm:text-base">
              Real tools separated honestly by production usage versus active exploration—no
              arbitrary percentage bars.
            </p>
          </div>

          {/* Category Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter skills by category"
            className="flex flex-wrap gap-2"
          >
            {SKILL_CATEGORIES.map((category) => {
              const selected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveCategory(category)}
                  className={`min-h-[38px] rounded-full px-4 py-1.5 font-mono text-xs font-medium transition-all ${
                    selected
                      ? 'bg-[#C6FF00] text-[#0B0B0F] shadow-lime-sm'
                      : 'border border-white/10 bg-[#16161D] text-[#CBD5E1] hover:border-[#C6FF00]/40 hover:text-[#F8FAFC]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tier 1: Production Experience */}
        {filteredProduction.length > 0 && (
          <div className="mt-10 rounded-3xl border border-white/[0.08] bg-[#16161D] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#C6FF00]" aria-hidden="true" />
                <h3 className="font-display text-lg font-semibold text-[#F8FAFC] sm:text-xl">
                  Production Experience
                </h3>
              </div>
              <span className="rounded-full border border-[#C6FF00]/30 bg-[#C6FF00]/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#C6FF00]">
                PRODUCTION
              </span>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              {filteredProduction.map((skill) => {
                const isInspected = inspectedSkill?.id === skill.id;
                return (
                  <button
                    key={skill.id}
                    type="button"
                    onMouseEnter={() => setInspectedSkill(skill)}
                    onFocus={() => setInspectedSkill(skill)}
                    onClick={() => setInspectedSkill(skill)}
                    className={`group inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 py-2 font-mono text-xs font-medium transition-all sm:text-[13px] ${
                      isInspected
                        ? 'border-[#C6FF00] bg-[#C6FF00]/15 text-[#F8FAFC] shadow-lime-sm'
                        : 'border-white/10 bg-[#0B0B0F] text-[#CBD5E1] hover:border-[#C6FF00]/45 hover:text-[#F8FAFC]'
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C6FF00]" aria-hidden="true" />
                    <span>{skill.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Tier 2: Currently Learning & Exploring */}
        {filteredLearning.length > 0 && (
          <div className="mt-6 rounded-3xl border border-dashed border-[#8B5CF6]/45 bg-[#101014] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
                <h3 className="font-display text-lg font-semibold text-[#F8FAFC] sm:text-xl">
                  Currently Learning &amp; Exploring
                </h3>
              </div>
              <span className="rounded-full border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#A78BFA]">
                EXPLORING
              </span>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              {filteredLearning.map((skill) => {
                const isInspected = inspectedSkill?.id === skill.id;
                return (
                  <button
                    key={skill.id}
                    type="button"
                    onMouseEnter={() => setInspectedSkill(skill)}
                    onFocus={() => setInspectedSkill(skill)}
                    onClick={() => setInspectedSkill(skill)}
                    className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 py-2 font-mono text-xs font-medium transition-all sm:text-[13px] ${
                      isInspected
                        ? 'border-[#8B5CF6] bg-[#8B5CF6]/20 text-[#F8FAFC]'
                        : 'border-[#8B5CF6]/30 bg-[#16161D] text-[#CBD5E1] hover:border-[#8B5CF6]/70 hover:text-[#F8FAFC]'
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#8B5CF6]" aria-hidden="true" />
                    <span>{skill.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Inspector Bar */}
        <div
          aria-live="polite"
          className="mt-6 flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-[#16161D]/90 px-5 py-4 sm:flex-row sm:items-center"
        >
          {inspectedSkill ? (
            <>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-xs font-semibold text-[#C6FF00]">
                  {inspectedSkill.name}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                    inspectedSkill.tier === 'production'
                      ? 'bg-[#C6FF00]/15 text-[#C6FF00]'
                      : 'bg-[#8B5CF6]/20 text-[#A78BFA]'
                  }`}
                >
                  {inspectedSkill.tier === 'production'
                    ? 'Production Experience'
                    : 'Learning & Exploring'}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#CBD5E1] sm:text-sm">
                {inspectedSkill.context}
              </p>
            </>
          ) : (
            <p className="font-mono text-xs text-[#94A3B8] sm:text-[13px]">
              Hover or select any technology chip to inspect where I use it.
            </p>
          )}
        </div>

        {/* 3-Pillar Ecosystem Visual */}
        <div className="mt-8 rounded-3xl border border-white/[0.08] bg-[#101014] p-6">
          <div className="mb-4 flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#C6FF00]" aria-hidden="true" />
            <p className="font-mono text-xs uppercase tracking-wider text-[#94A3B8]">
              Full-Stack Ecosystem Flow
            </p>
          </div>

          <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-5">
            <div
              className={`rounded-2xl border p-4 transition-all md:col-span-1 ${
                activeLayer === 'all' || activeLayer === 'client'
                  ? 'border-[#C6FF00]/45 bg-[#16161D]'
                  : 'border-white/5 bg-[#16161D]/40 opacity-55'
              }`}
            >
              <Monitor className="h-5 w-5 text-[#C6FF00]" aria-hidden="true" />
              <p className="mt-2 font-display text-sm font-semibold text-[#F8FAFC]">Client Layer</p>
              <p className="mt-1 font-mono text-[11px] text-[#94A3B8]">Angular / React / TS</p>
            </div>

            <div className="hidden justify-center md:flex">
              <ArrowLeftRight className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
            </div>

            <div
              className={`rounded-2xl border p-4 transition-all md:col-span-1 ${
                activeLayer === 'all' || activeLayer === 'service'
                  ? 'border-[#C6FF00]/45 bg-[#16161D]'
                  : 'border-white/5 bg-[#16161D]/40 opacity-55'
              }`}
            >
              <Server className="h-5 w-5 text-[#C6FF00]" aria-hidden="true" />
              <p className="mt-2 font-display text-sm font-semibold text-[#F8FAFC]">
                API &amp; Service Layer
              </p>
              <p className="mt-1 font-mono text-[11px] text-[#94A3B8]">
                Spring Boot / REST / JPA
              </p>
            </div>

            <div className="hidden justify-center md:flex">
              <ArrowLeftRight className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
            </div>

            <div
              className={`rounded-2xl border p-4 transition-all md:col-span-1 ${
                activeLayer === 'all' || activeLayer === 'data'
                  ? 'border-[#C6FF00]/45 bg-[#16161D]'
                  : 'border-white/5 bg-[#16161D]/40 opacity-55'
              }`}
            >
              <Database className="h-5 w-5 text-[#C6FF00]" aria-hidden="true" />
              <p className="mt-2 font-display text-sm font-semibold text-[#F8FAFC]">Data Layer</p>
              <p className="mt-1 font-mono text-[11px] text-[#94A3B8]">MySQL / Oracle SQL</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
