import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight, Check, Copy, Database, Download, Server, Sparkles } from 'lucide-react';
import { HERO_SPRING_SNIPPET, PROFILE } from '../../data/profile';
import { PROJECTS, type ProjectCaseStudy } from '../../data/projects';
import { useReducedMotionPref } from '../../hooks/useReducedMotionPref';
import { useByteMascot } from '../../hooks/useByteMascot';

interface HeroProps {
  onNavigate: (sectionId: string) => void;
  onOpenProject: (project: ProjectCaseStudy) => void;
}

const HEADLINE_LINES = [
  { words: ['Building', 'the'], accent: false },
  { words: ['backend', 'of'], accent: false },
  { words: ["what's", 'next.'], accent: true },
];

const ARCH_STEPS = ['Angular UI', 'REST API', 'Spring Boot', 'MySQL / Oracle'];

export function Hero({ onNavigate, onOpenProject }: HeroProps) {
  const prefersReduced = useReducedMotionPref();
  const { setMood, say } = useByteMascot();
  const [copied, setCopied] = useState(false);
  const [showScrollHint, setShowScrollHint] = useState(true);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const onScroll = () => {
      setShowScrollHint(window.scrollY <= 120);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReduced || window.innerWidth < 1024) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({
      x: Math.max(-8, Math.min(8, relX * 16)),
      y: Math.max(-8, Math.min(8, relY * 16)),
    });
  };

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(HERO_SPRING_SNIPPET);
      setCopied(true);
      say('Clean Spring Boot controller copied!', 'happy', 3200);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const featuredMiniCards = PROJECTS.slice(0, 2);

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setParallax({ x: 0, y: 0 })}
      className="relative overflow-hidden border-b border-white/[0.06] bg-[#0B0B0F]"
    >
      {/* Subtle Background Grid + Purple/Lime Auras */}
      <div className="bg-grid-pattern pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-12 h-80 w-80 rounded-full bg-[#8B5CF6]/15 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 bottom-8 h-80 w-80 rounded-full bg-[#C6FF00]/10 blur-[120px]"
      />

      <div className="relative mx-auto max-w-7xl px-5 pb-16 pt-10 sm:px-8 lg:px-12 lg:pb-20 lg:pt-14">
        <div className="grid min-h-[calc(100vh-140px)] grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center rounded-full border border-[#C6FF00]/30 bg-[#C6FF00]/10 px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#C6FF00] sm:text-xs">
                JAVA FULL STACK DEVELOPER • AHMEDABAD, INDIA
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#16161D] px-3 py-1 text-xs font-medium text-[#F8FAFC]">
                <span className="h-2 w-2 rounded-full bg-[#22C55E] motion-safe:animate-pulse" aria-hidden="true" />
                {PROFILE.availability}
              </span>
            </div>

            <h1
              id="hero-heading"
              className="mt-6 font-display text-[2.625rem] font-bold leading-[0.98] tracking-[-0.04em] text-[#F8FAFC] sm:text-6xl lg:text-[clamp(3.25rem,6vw,5.25rem)] lg:leading-[0.95]"
            >
              {HEADLINE_LINES.map((line, lineIdx) => (
                <span key={lineIdx} className="block">
                  {line.words.map((word, wordIdx) => {
                    const globalIdx = lineIdx * 2 + wordIdx;
                    return (
                      <span key={word} className="mr-3 inline-block overflow-hidden align-bottom">
                        <motion.span
                          initial={prefersReduced ? false : { y: '105%', opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          transition={{
                            duration: prefersReduced ? 0 : 0.45,
                            delay: prefersReduced ? 0 : globalIdx * 0.045,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className={`inline-block ${
                            line.accent
                              ? 'relative text-[#C6FF00] underline decoration-[#C6FF00]/45 decoration-[3px] underline-offset-[8px]'
                              : ''
                          }`}
                        >
                          {word}
                        </motion.span>
                      </span>
                    );
                  })}
                </span>
              ))}
            </h1>

            <div className="mt-6 space-y-1.5">
              <p className="font-display text-lg font-medium text-[#A78BFA] sm:text-xl">
                {PROFILE.taglines.craft}
              </p>
              <p className="font-mono text-xs tracking-wide text-[#94A3B8] sm:text-[13px]">
                {PROFILE.taglines.alternative}
              </p>
            </div>

            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-[#CBD5E1] sm:text-lg sm:leading-[1.65]">
              {PROFILE.taglines.core} Around 2 years of experience crafting Java &amp; Spring Boot
              microservices, REST APIs, and Angular/React applications for real-world platforms.
            </p>

            {/* CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                onMouseEnter={() => setMood('happy')}
                onMouseLeave={() => setMood('idle')}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#C6FF00] px-6 py-3 text-sm font-semibold text-[#0B0B0F] transition-all hover:scale-[1.02] hover:shadow-[0_0_24px_rgba(198,255,0,0.35)]"
              >
                <span>Explore My Work</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('contact')}
                onMouseEnter={() => setMood('happy')}
                onMouseLeave={() => setMood('idle')}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-medium text-[#F8FAFC] backdrop-blur-md transition-colors hover:border-[#C6FF00]/50 hover:bg-white/10"
              >
                <span>Let&apos;s Connect</span>
              </button>

              <a
                href={PROFILE.resumePdfUrl}
                download={PROFILE.resumeFileName}
                onMouseEnter={() => setMood('happy')}
                onMouseLeave={() => setMood('idle')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium text-[#CBD5E1] transition-colors hover:text-[#C6FF00]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download Resume</span>
              </a>
            </div>
          </div>

          {/* Right Column: Interactive Developer Workspace Cluster */}
          <div className="space-y-4 lg:col-span-5">
            {/* 1. Floating Spring Boot Code Card */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: prefersReduced ? 0 : 0.5, delay: 0.15 }}
              className="overflow-hidden rounded-2xl border border-white/10 bg-[#16161D]/90 shadow-2xl backdrop-blur-xl"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#101014] px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]/80" aria-hidden="true" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]/80" aria-hidden="true" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#22C55E]/80" aria-hidden="true" />
                  <span className="ml-2 font-mono text-xs text-[#94A3B8]">
                    TenderController.java
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopySnippet}
                  aria-label="Copy Spring Boot code snippet"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-[#CBD5E1] transition-colors hover:border-[#C6FF00]/40 hover:text-[#C6FF00]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-[#4ADE80]" aria-hidden="true" />
                      <span className="text-[#4ADE80]">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-[11.5px] leading-relaxed text-[#CBD5E1] sm:text-xs">
                <code>
                  <span className="text-[#C6FF00]">@RestController</span>
                  {'\n'}
                  <span className="text-[#C6FF00]">@RequestMapping</span>(
                  <span className="text-[#A78BFA]">&quot;/api/tenders&quot;</span>){'\n'}
                  <span className="text-[#8B5CF6]">public class</span>{' '}
                  <span className="text-[#F8FAFC]">TenderController</span> {'{\n\n'}
                  {'  '}
                  <span className="text-[#8B5CF6]">private final</span> TenderService tenderService;
                  {'\n\n'}
                  {'  '}
                  <span className="text-[#C6FF00]">@GetMapping</span>(
                  <span className="text-[#A78BFA]">&quot;/{'{id}'}/summary&quot;</span>){'\n'}
                  {'  '}
                  <span className="text-[#8B5CF6]">public</span> ResponseEntity&lt;TenderSummary&gt;{' '}
                  <span className="text-[#F8FAFC]">getSummary</span>(@PathVariable Long id) {'{\n'}
                  {'    '}
                  <span className="text-[#8B5CF6]">return</span>{' '}
                  ResponseEntity.ok(tenderService.findOptimizedSummary(id));{'\n'}
                  {'  }'}{'\n'}
                  {'}'}
                </code>
              </pre>
            </motion.div>

            {/* 2. Mini Animated Architecture Flow */}
            <div className="rounded-2xl border border-white/10 bg-[#16161D]/80 p-4 backdrop-blur-md">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
                  <Server className="h-3.5 w-3.5 text-[#C6FF00]" aria-hidden="true" />
                  Request Pipeline
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#4ADE80]">
                  <Database className="h-3 w-3" aria-hidden="true" />
                  ~50 → 2 SQL calls
                </span>
              </div>
              <div className="relative flex flex-wrap items-center justify-between gap-2 sm:flex-nowrap">
                {ARCH_STEPS.map((step, idx) => (
                  <div key={step} className="flex items-center gap-1.5">
                    <span
                      className={`rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-medium ${
                        idx === 2
                          ? 'border-[#C6FF00]/40 bg-[#C6FF00]/10 text-[#C6FF00]'
                          : 'border-white/10 bg-[#0B0B0F]/80 text-[#F8FAFC]'
                      }`}
                    >
                      {step}
                    </span>
                    {idx < ARCH_STEPS.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="relative hidden h-px w-4 overflow-hidden bg-white/20 sm:inline-block"
                      >
                        <span className="animate-packet absolute inset-y-0 left-0 w-2 bg-[#C6FF00]" />
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Two Pointer-Parallax Project Mini-Cards */}
            <div
              className="grid grid-cols-1 gap-3 sm:grid-cols-2"
              style={
                prefersReduced
                  ? undefined
                  : {
                      transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
                      transition: 'transform 180ms ease-out',
                    }
              }
            >
              {featuredMiniCards.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => onOpenProject(project)}
                  onMouseEnter={() => setMood('happy')}
                  onMouseLeave={() => setMood('idle')}
                  className="group rounded-2xl border border-white/10 bg-[#16161D]/85 p-3.5 text-left transition-all hover:-translate-y-1 hover:border-[#C6FF00]/45"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-[#C6FF00]">#{project.number}</span>
                    <Sparkles
                      className="h-3.5 w-3.5 text-[#94A3B8] transition-colors group-hover:text-[#C6FF00]"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-1.5 font-display text-sm font-semibold text-[#F8FAFC] group-hover:text-[#C6FF00]">
                    {project.title}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[#94A3B8]">{project.statusLabel}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Scroll Indicator */}
        <div
          className={`mt-6 flex justify-center transition-opacity duration-300 ${
            showScrollHint ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 font-mono text-xs text-[#94A3B8] transition-colors hover:border-[#C6FF00]/40 hover:text-[#F8FAFC]"
          >
            <span>Scroll to explore</span>
            <ArrowDown className="h-3.5 w-3.5 text-[#C6FF00] motion-safe:animate-bounce" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
