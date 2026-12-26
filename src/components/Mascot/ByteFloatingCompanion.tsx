import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Bot, Sparkles, X } from 'lucide-react';
import { BYTE_QA_CHIPS, type ByteQAChip } from '../../data/byteScripts';
import { useByteMascot } from '../../hooks/useByteMascot';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useReducedMotionPref } from '../../hooks/useReducedMotionPref';
import { ByteBotSvg } from './ByteBotSvg';

interface ByteFloatingCompanionProps {
  onNavigate: (sectionId: string) => void;
  onOpenCaseStudy: (projectId: string) => void;
  onRunPlaygroundJava: () => void;
}

interface ChatEntry {
  id: string;
  question: string;
  answer: string;
  actionLabel: string;
  actionType: ByteQAChip['actionType'];
  target: string;
}

export function ByteFloatingCompanion({
  onNavigate,
  onOpenCaseStudy,
  onRunPlaygroundJava,
}: ByteFloatingCompanionProps) {
  const { mood, bubbleText, isPanelOpen, setIsPanelOpen, togglePanel, dismissBubble, setMood } =
    useByteMascot();
  const prefersReduced = useReducedMotionPref();
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [scrollTilt, setScrollTilt] = useState(0);
  const [selectedHistory, setSelectedHistory] = useState<ChatEntry[]>([]);
  const fabRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useFocusTrap(isPanelOpen, panelRef, () => setIsPanelOpen(false));

  // Throttled pointer tracking for eyes
  useEffect(() => {
    if (prefersReduced) return;
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const fab = fabRef.current;
        if (!fab) return;
        const rect = fab.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx) / 140;
        const dy = (e.clientY - cy) / 140;
        setEyeOffset({
          x: Math.max(-6, Math.min(6, dx * 5)),
          y: Math.max(-4, Math.min(4, dy * 4)),
        });
      });
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [prefersReduced]);

  // Subtle mobile/scroll tilt reaction
  useEffect(() => {
    if (prefersReduced) return;
    let lastY = window.scrollY;
    let resetTimer = 0;
    const onScroll = () => {
      const delta = window.scrollY - lastY;
      lastY = window.scrollY;
      const tilt = Math.max(-6, Math.min(6, delta * 0.15));
      setScrollTilt(tilt);
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => setScrollTilt(0), 180);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(resetTimer);
    };
  }, [prefersReduced]);

  const handleChipClick = (chip: ByteQAChip) => {
    setSelectedHistory([
      {
        id: `${chip.id}-${Date.now()}`,
        question: chip.question,
        answer: chip.answer,
        actionLabel: chip.actionLabel,
        actionType: chip.actionType,
        target: chip.target,
      },
    ]);
  };

  const handleAction = (entry: { actionType: ByteQAChip['actionType']; target: string }) => {
    setIsPanelOpen(false);
    if (entry.actionType === 'case-study') {
      onOpenCaseStudy(entry.target);
    } else if (entry.actionType === 'playground-java') {
      onRunPlaygroundJava();
    } else {
      onNavigate(entry.target);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5 sm:bottom-5 sm:right-5">
      {/* Contextual Speech Bubble */}
      <AnimatePresence>
        {bubbleText && !isPanelOpen && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.96 }}
            className="flex max-w-[260px] items-start gap-2 rounded-2xl border border-[#C6FF00]/35 bg-[#16161D]/95 px-3.5 py-2.5 text-xs leading-snug text-[#F8FAFC] shadow-xl backdrop-blur-xl"
          >
            <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-[#C6FF00]" aria-hidden="true" />
            <p className="flex-1">{bubbleText}</p>
            <button
              type="button"
              onClick={dismissBubble}
              aria-label="Dismiss BYTE message"
              className="shrink-0 rounded-full p-0.5 text-[#94A3B8] hover:text-[#F8FAFC]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scripted Assistant Panel */}
      <AnimatePresence>
        {isPanelOpen && (
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="BYTE Portfolio Guide"
            tabIndex={-1}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: prefersReduced ? 0 : 0.2 }}
            className="w-[calc(100vw-32px)] max-w-[360px] overflow-hidden rounded-3xl border border-white/15 bg-[#16161D]/95 shadow-2xl backdrop-blur-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 bg-[#101014] px-4 py-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#C6FF00]/15 text-[#C6FF00]">
                  <Bot className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-sm font-bold text-[#F8FAFC]">
                    BYTE // Portfolio Guide
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
                    Scripted companion · No fake AI
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPanelOpen(false)}
                aria-label="Close BYTE assistant"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-[#94A3B8] hover:border-[#C6FF00]/40 hover:text-[#F8FAFC]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="max-h-[340px] space-y-3 overflow-y-auto p-4">
              <div className="rounded-2xl border border-white/10 bg-[#0B0B0F]/80 p-3 text-xs leading-relaxed text-[#CBD5E1]">
                Yo! I&apos;m <span className="font-semibold text-[#C6FF00]">BYTE</span>. Tap a
                question below to explore Parikshit&apos;s verified engineering background or jump
                straight to any section.
              </div>

              {/* Q&A Chips */}
              <div className="flex flex-wrap gap-1.5">
                {BYTE_QA_CHIPS.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => handleChipClick(chip)}
                    className="rounded-full border border-[#C6FF00]/30 bg-[#C6FF00]/10 px-3 py-1.5 text-left text-xs font-medium text-[#C6FF00] transition-colors hover:bg-[#C6FF00] hover:text-[#0B0B0F]"
                  >
                    {chip.question}
                  </button>
                ))}
              </div>

              {/* Active Scripted Answer */}
              {selectedHistory.map((entry) => (
                <div
                  key={entry.id}
                  className="space-y-2.5 rounded-2xl border border-[#8B5CF6]/35 bg-[#8B5CF6]/10 p-3.5"
                >
                  <p className="font-mono text-[11px] font-semibold text-[#A78BFA]">
                    &gt; {entry.question}
                  </p>
                  <p className="text-xs leading-relaxed text-[#F8FAFC]">{entry.answer}</p>
                  <button
                    type="button"
                    onClick={() => handleAction(entry)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#C6FF00] px-3 py-1.5 text-xs font-semibold text-[#0B0B0F] hover:shadow-lime-sm"
                  >
                    <span>{entry.actionLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>

            {/* Quick Nav Row */}
            <div className="border-t border-white/10 bg-[#101014] px-4 py-3">
              <p className="mb-2 flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
                <Sparkles className="h-3 w-3 text-[#C6FF00]" aria-hidden="true" />
                Quick Jump
              </p>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: 'projects', label: 'Projects' },
                  { id: 'playground', label: 'Playground' },
                  { id: 'resume', label: 'Resume' },
                  { id: 'contact', label: 'Contact' },
                ].map((nav) => (
                  <button
                    key={nav.id}
                    type="button"
                    onClick={() => {
                      setIsPanelOpen(false);
                      onNavigate(nav.id);
                    }}
                    className="rounded-xl border border-white/10 bg-white/5 py-1.5 text-center font-mono text-[11px] text-[#CBD5E1] transition-colors hover:border-[#C6FF00]/45 hover:text-[#C6FF00]"
                  >
                    {nav.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating BYTE Trigger Button */}
      <motion.button
        ref={fabRef}
        type="button"
        onClick={() => {
          togglePanel();
        }}
        onMouseEnter={() => {
          if (!isPanelOpen) setMood('happy');
        }}
        onMouseLeave={() => {
          if (!isPanelOpen) setMood('idle');
        }}
        whileHover={prefersReduced ? undefined : { scale: 1.06 }}
        whileTap={prefersReduced ? undefined : { scale: 0.94 }}
        animate={prefersReduced ? undefined : { rotate: scrollTilt }}
        aria-label={isPanelOpen ? 'Close BYTE Portfolio Guide' : 'Open BYTE Portfolio Guide'}
        aria-expanded={isPanelOpen}
        className="group relative flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-[#16161D]/90 shadow-2xl backdrop-blur-xl transition-colors hover:border-[#C6FF00]/50 sm:h-16 sm:w-16"
      >
        <ByteBotSvg mood={mood} eyeOffset={eyeOffset} size={52} floatEnabled={!isPanelOpen} />
        <span
          aria-hidden="true"
          className="absolute -left-1 -top-1 rounded-full bg-[#C6FF00] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#0B0B0F]"
        >
          BYTE
        </span>
      </motion.button>
    </div>
  );
}
