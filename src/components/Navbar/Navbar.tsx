import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Download, Github, Linkedin, Mail, Menu, X } from 'lucide-react';
import { PROFILE } from '../../data/profile';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useByteMascot } from '../../hooks/useByteMascot';

interface NavbarProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  onOpenResumeModal: () => void;
}

const PRIMARY_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'playground', label: 'Playground' },
  { id: 'contact', label: 'Contact' },
];

const EXTRA_MOBILE_LINKS = [
  { id: 'learning', label: 'Learning & Growth' },
  { id: 'beyond', label: 'Beyond the Terminal' },
];

export function Navbar({ activeSection, onNavigate, onOpenResumeModal }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const { setMood } = useByteMascot();

  useFocusTrap(mobileOpen, drawerRef, () => setMobileOpen(false));

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleLinkClick = (sectionId: string) => {
    setMobileOpen(false);
    onNavigate(sectionId);
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'border-b border-white/10 bg-[#0B0B0F]/80 backdrop-blur-xl'
            : 'border-b border-transparent bg-gradient-to-b from-[#0B0B0F]/90 to-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8 lg:h-[72px] lg:px-12">
          {/* Left Brand */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('top');
            }}
            onMouseEnter={() => setMood('happy')}
            onMouseLeave={() => setMood('idle')}
            className="group inline-flex items-center gap-2 rounded-full py-1 font-display text-lg font-bold tracking-[-0.03em] text-[#F8FAFC]"
          >
            <span className="h-2 w-2 rounded-full bg-[#C6FF00] motion-safe:animate-pulse" aria-hidden="true" />
            <span>
              PARIKSHIT<span className="text-[#C6FF00]">.DEV</span>
            </span>
          </a>

          {/* Center Desktop Navigation */}
          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {PRIMARY_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(link.id);
                  }}
                  onMouseEnter={() => setMood('happy')}
                  onMouseLeave={() => setMood('idle')}
                  className={`relative rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-white/10 text-[#F8FAFC]'
                      : 'text-[#94A3B8] hover:bg-white/5 hover:text-[#F8FAFC]'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#C6FF00]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Right Slot */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleLinkClick('resume')}
              onMouseEnter={() => setMood('happy')}
              onMouseLeave={() => setMood('idle')}
              aria-label="Jump to Resume section"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#C6FF00] px-4 py-2 text-xs font-semibold text-[#0B0B0F] transition-all hover:shadow-[0_0_20px_rgba(198,255,0,0.35)] sm:text-sm"
            >
              <span>Resume</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-[#16161D]/80 text-[#F8FAFC] transition-colors hover:border-[#C6FF00]/40 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
              aria-hidden="true"
            />
            <motion.div
              id="mobile-nav-drawer"
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              tabIndex={-1}
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="fixed inset-y-0 right-0 flex w-[min(86vw,340px)] flex-col justify-between border-l border-white/10 bg-[#101014]/95 p-6 backdrop-blur-2xl"
            >
              <div>
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <span className="font-display text-base font-bold tracking-tight text-[#F8FAFC]">
                    PARIKSHIT<span className="text-[#C6FF00]">.DEV</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation menu"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[#F8FAFC] hover:border-[#C6FF00]/40"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>

                <nav aria-label="Mobile navigation links" className="mt-5 flex flex-col gap-1.5">
                  {[...PRIMARY_LINKS, ...EXTRA_MOBILE_LINKS].map((link) => {
                    const isActive = activeSection === link.id;
                    return (
                      <a
                        key={link.id}
                        href={`#${link.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          handleLinkClick(link.id);
                        }}
                        className={`flex min-h-[44px] items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-[#C6FF00]/15 text-[#C6FF00]'
                            : 'text-[#CBD5E1] hover:bg-white/5 hover:text-[#F8FAFC]'
                        }`}
                      >
                        <span>{link.label}</span>
                        {isActive && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[#C6FF00]" aria-hidden="true" />
                        )}
                      </a>
                    );
                  })}
                </nav>

                <div className="mt-6 space-y-2.5 border-t border-white/10 pt-5">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenResumeModal();
                    }}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-[#F8FAFC] hover:border-[#C6FF00]/50"
                  >
                    Preview Full Resume
                  </button>
                  <a
                    href={PROFILE.resumePdfUrl}
                    download={PROFILE.resumeFileName}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#C6FF00] px-4 py-2.5 text-sm font-semibold text-[#0B0B0F]"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download PDF</span>
                  </a>
                </div>
              </div>

              <div className="border-t border-white/10 pt-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
                  Connect
                </p>
                <div className="mt-2.5 flex items-center gap-2">
                  <a
                    href={PROFILE.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub profile"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[#CBD5E1] hover:border-[#C6FF00]/40 hover:text-[#C6FF00]"
                  >
                    <Github className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <a
                    href={PROFILE.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn profile"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[#CBD5E1] hover:border-[#C6FF00]/40 hover:text-[#C6FF00]"
                  >
                    <Linkedin className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <a
                    href={`mailto:${PROFILE.email}`}
                    aria-label="Send email"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[#CBD5E1] hover:border-[#C6FF00]/40 hover:text-[#C6FF00]"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
