import { useMemo, useState } from 'react';
import { BookOpen, Compass, Flame } from 'lucide-react';
import {
  LEARNING_FILTERS,
  LEARNING_TOPICS,
  type LearningStatus,
} from '../../data/learning';

function getStatusPillStyle(status: LearningStatus): string {
  switch (status) {
    case 'Deepening':
      return 'border-[#C6FF00]/40 bg-[#C6FF00]/12 text-[#C6FF00]';
    case 'Practicing':
      return 'border-[#38BDF8]/40 bg-[#38BDF8]/12 text-[#38BDF8]';
    case 'Exploring':
      return 'border-[#8B5CF6]/45 bg-[#8B5CF6]/15 text-[#A78BFA]';
  }
}

export function LearningSection() {
  const [filter, setFilter] = useState<'All' | LearningStatus>('All');

  const visibleTopics = useMemo(() => {
    if (filter === 'All') return LEARNING_TOPICS;
    return LEARNING_TOPICS.filter((topic) => topic.status === filter);
  }, [filter]);

  return (
    <section
      id="learning"
      aria-labelledby="learning-heading"
      className="border-b border-white/[0.06] bg-[#0B0B0F] py-20 md:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#C6FF00]">
              06 // ROADMAP
            </p>
            <h2
              id="learning-heading"
              className="mt-3 font-display text-[1.875rem] font-bold leading-[1.08] tracking-[-0.03em] text-[#F8FAFC] sm:text-5xl lg:leading-[1.05]"
            >
              Always building.
              <br />
              <span className="text-[#94A3B8]">Always learning.</span>
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#94A3B8] sm:text-base">
              Honest progression across backend engineering—labeled by what I&apos;m actively
              deepening, practicing, and exploring next.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter learning roadmap"
            className="flex flex-wrap gap-2"
          >
            {LEARNING_FILTERS.map((item) => {
              const selected = filter === item;
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setFilter(item)}
                  className={`min-h-[38px] rounded-full px-4 py-1.5 font-mono text-xs font-medium transition-all ${
                    selected
                      ? 'bg-[#C6FF00] text-[#0B0B0F]'
                      : 'border border-white/10 bg-[#16161D] text-[#CBD5E1] hover:border-[#C6FF00]/40'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleTopics.map((topic) => (
            <article
              key={topic.id}
              className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#16161D] p-5 transition-colors hover:border-[#C6FF00]/35"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold ${getStatusPillStyle(
                      topic.status
                    )}`}
                  >
                    {topic.status === 'Deepening' && <Flame className="h-3 w-3" aria-hidden="true" />}
                    {topic.status === 'Practicing' && (
                      <BookOpen className="h-3 w-3" aria-hidden="true" />
                    )}
                    {topic.status === 'Exploring' && (
                      <Compass className="h-3 w-3" aria-hidden="true" />
                    )}
                    {topic.status}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-lg font-bold text-[#F8FAFC]">
                  {topic.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#CBD5E1] sm:text-sm">
                  {topic.why}
                </p>
              </div>

              <div className="mt-4 rounded-xl border border-white/[0.06] bg-[#0B0B0F] px-3 py-2.5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
                  Current Focus
                </p>
                <p className="mt-1 font-mono text-xs text-[#F8FAFC]">{topic.currentFocus}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
