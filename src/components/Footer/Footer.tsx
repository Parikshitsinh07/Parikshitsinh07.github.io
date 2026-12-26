import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, Github, Linkedin, Mail, Sparkles, Terminal, X } from 'lucide-react';
import { PROFILE } from '../../data/profile';
import { useReducedMotionPref } from '../../hooks/useReducedMotionPref';
import { ByteBotSvg } from '../Mascot/ByteBotSvg';

interface FooterProps {
  onRunPlaygroundJava: () => void;
}

export function Footer({ onRunPlaygroundJava }: FooterProps) {
  const prefersReduced = useReducedMotionPref();
  const [clicks, setClicks] = useState(0);
  const [easterEggUnlocked, setEasterEggUnlocked] = useState(false);
  const lastClickRef = useRef(0);

  const handleMiniByteClick = () => {
    const now = Date.now();
    if (now - lastClickRef.current < 200) return;
    lastClickRef.current = now;

    if (easterEggUnlocked) {
      setEasterEggUnlocked(false);
      setClicks(0);
      return;
    }

    const next = clicks + 1;
    if (next >= 5) {
      setClicks(5);
      setEasterEggUnlocked(true);
    } else {
      setClicks(next);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  return (
    <footer className="relative border-t border-white/[0.08] bg-[#0B0B0F] py-10">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Easter Egg Toast */}
        <AnimatePresence>
          {easterEggUnlocked && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#C6FF00]/50 bg-[#16161D] p-4 shadow-lime-sm"
            >
              <div className="flex items-start gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#C6FF00] text-[#0B0B0F]">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-mono text-xs font-bold text-[#C6FF00]">
                    Achievement Unlocked: Curious Recruiter / Dev!
                  </p>
                  <p className="mt-1 text-xs text-[#CBD5E1] sm:text-sm">
                    System status: Powered by Java, Spring Boot &amp; late-night debugging.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onRunPlaygroundJava();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#C6FF00] px-3.5 py-2 font-mono text-xs font-semibold text-[#0B0B0F]"
                >
                  <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Run &apos;java&apos; in Playground</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEasterEggUnlocked(false);
                    setClicks(0);
                  }}
                  aria-label="Dismiss easter egg message"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-[#94A3B8] hover:text-[#F8FAFC]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          {/* Left: Mini BYTE + Tagline */}
          <div className="relative flex items-center gap-3">
            <button
              type="button"
              onClick={handleMiniByteClick}
              aria-label="Mini BYTE mascot easter egg trigger"
              className="group relative flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#16161D] transition-all hover:border-[#C6FF00]/50 hover:shadow-lime-sm"
            >
              <ByteBotSvg
                mood={easterEggUnlocked ? 'cool' : clicks > 0 ? 'curious' : 'idle'}
                size={36}
                floatEnabled={false}
              />
            </button>

            {clicks > 0 && clicks < 5 && (
              <span
                role="status"
                aria-live="polite"
                className="absolute -top-9 left-0 whitespace-nowrap rounded-full border border-[#C6FF00]/35 bg-[#16161D] px-2.5 py-1 font-mono text-[10px] text-[#C6FF00] shadow-lg"
              >
                Wait... why are you poking me? ({clicks}/5)
              </span>
            )}

            <p className="text-sm font-medium text-[#CBD5E1]">
              Designed with curiosity. Built with code.
            </p>
          </div>

          {/* Center: Copyright */}
          <p className="font-mono text-xs text-[#94A3B8]">
            &copy; 2026 {PROFILE.name}
          </p>

          {/* Right: Social Links + Back to Top */}
          <div className="flex items-center gap-2">
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-[#16161D] text-[#CBD5E1] transition-colors hover:border-[#C6FF00]/45 hover:text-[#C6FF00]"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-[#16161D] text-[#CBD5E1] transition-colors hover:border-[#C6FF00]/45 hover:text-[#C6FF00]"
            >
              <Linkedin className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={`mailto:${PROFILE.email}`}
              aria-label="Email Parikshitsinh Vaghela"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-[#16161D] text-[#CBD5E1] transition-colors hover:border-[#C6FF00]/45 hover:text-[#C6FF00]"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={scrollToTop}
              className="ml-1 inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/10 bg-[#16161D] px-4 py-2 font-mono text-xs text-[#CBD5E1] transition-colors hover:border-[#C6FF00]/45 hover:text-[#C6FF00]"
            >
              <span>Back to top</span>
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
