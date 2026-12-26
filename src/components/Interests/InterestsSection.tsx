import { Aperture, Cpu, Layers, Palette, Wrench } from 'lucide-react';
import { INTERESTS, type InterestItem } from '../../data/interests';

function InterestVisual({ type }: { type: InterestItem['visualType'] }) {
  if (type === 'photography') {
    return (
      <div className="relative flex h-28 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#0B0B0F] p-4">
        <div className="absolute left-3 top-3 h-3 w-3 border-l-2 border-t-2 border-[#C6FF00]" />
        <div className="absolute right-3 top-3 h-3 w-3 border-r-2 border-t-2 border-[#C6FF00]" />
        <div className="absolute bottom-3 left-3 h-3 w-3 border-b-2 border-l-2 border-[#C6FF00]" />
        <div className="absolute bottom-3 right-3 h-3 w-3 border-b-2 border-r-2 border-[#C6FF00]" />
        <div className="flex flex-col items-center gap-1.5">
          <Aperture
            className="h-7 w-7 text-[#C6FF00] transition-transform duration-500 group-hover:rotate-45"
            aria-hidden="true"
          />
          <span className="font-mono text-[10px] tracking-widest text-[#94A3B8]">
            f/2.8 · ISO 200 · 1/250s
          </span>
        </div>
      </div>
    );
  }

  if (type === 'design') {
    return (
      <div className="bg-grid-pattern relative flex h-28 items-center justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#0B0B0F] px-5">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#A78BFA]">
            Aa / Grid
          </span>
          <p className="mt-1 font-display text-xl font-bold tracking-tight text-[#F8FAFC]">
            Type &amp; Motion
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-8 w-8 rounded-full border border-[#C6FF00]/60 bg-[#C6FF00]/15" />
          <span className="h-8 w-8 rounded-xl border border-[#8B5CF6]/60 bg-[#8B5CF6]/20 transition-transform duration-300 group-hover:-translate-y-1" />
        </div>
      </div>
    );
  }

  if (type === 'tech') {
    return (
      <div className="flex h-24 items-center justify-between rounded-2xl border border-white/10 bg-[#0B0B0F] px-4">
        <div className="space-y-1">
          <span className="inline-block h-1.5 w-12 rounded-full bg-[#C6FF00]" />
          <span className="block h-1.5 w-20 rounded-full bg-white/15" />
          <span className="block h-1.5 w-8 rounded-full bg-[#8B5CF6]/60" />
        </div>
        <Cpu className="h-7 w-7 text-[#A78BFA]" aria-hidden="true" />
      </div>
    );
  }

  if (type === 'sideprojects') {
    return (
      <div className="flex h-24 items-center justify-between rounded-2xl border border-white/10 bg-[#0B0B0F] px-4">
        <div className="font-mono text-[11px] text-[#CBD5E1]">
          <span className="text-[#C6FF00]">$</span> git init weekend-idea
        </div>
        <Wrench className="h-6 w-6 text-[#C6FF00]" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="flex h-24 items-center justify-between rounded-2xl border border-white/10 bg-[#0B0B0F] px-4">
      <div className="flex -space-x-2">
        <span className="h-8 w-8 rounded-lg border border-white/15 bg-[#16161D]" />
        <span className="h-8 w-8 rounded-lg border border-[#C6FF00]/40 bg-[#C6FF00]/15" />
        <span className="h-8 w-8 rounded-lg border border-[#8B5CF6]/40 bg-[#8B5CF6]/20" />
      </div>
      <Layers className="h-6 w-6 text-[#CBD5E1]" aria-hidden="true" />
    </div>
  );
}

export function InterestsSection() {
  return (
    <section
      id="beyond"
      aria-labelledby="beyond-heading"
      className="border-b border-white/[0.06] bg-[#101014] py-20 md:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#C6FF00]">
              07 // BEYOND THE TERMINAL
            </p>
            <h2
              id="beyond-heading"
              className="mt-3 font-display text-[1.875rem] font-bold leading-[1.08] tracking-[-0.03em] text-[#F8FAFC] sm:text-5xl"
            >
              Beyond the terminal.
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#16161D] px-3.5 py-1.5 font-mono text-xs text-[#94A3B8]">
            <Palette className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
            Creative Fuel
          </span>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-6">
          {INTERESTS.map((interest) => (
            <article
              key={interest.id}
              className={`group flex flex-col justify-between rounded-3xl border border-white/[0.08] bg-[#16161D] p-5 transition-all hover:-translate-y-1 hover:border-[#C6FF00]/40 sm:p-6 ${interest.colSpan}`}
            >
              <div>
                <InterestVisual type={interest.visualType} />
                <p className="mt-4 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#A78BFA]">
                  {interest.eyebrow}
                </p>
                <h3 className="mt-1.5 font-display text-xl font-bold text-[#F8FAFC] group-hover:text-[#C6FF00]">
                  {interest.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#CBD5E1] sm:text-sm">
                  {interest.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
