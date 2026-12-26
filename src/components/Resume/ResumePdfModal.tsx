import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, ExternalLink, X } from 'lucide-react';
import { PROFILE } from '../../data/profile';
import { useFocusTrap } from '../../hooks/useFocusTrap';

interface ResumePdfModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ResumePdfModal({ isOpen, onClose }: ResumePdfModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const [iframeLoaded, setIframeLoaded] = useState(false);

  useFocusTrap(isOpen, modalRef, onClose);

  useEffect(() => {
    if (isOpen) {
      setIframeLoaded(false);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            aria-hidden="true"
          />

          <motion.div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="resume-modal-title"
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative z-10 flex h-[88dvh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#101014] shadow-2xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#16161D] px-5 py-3.5">
              <div>
                <h3
                  id="resume-modal-title"
                  className="font-display text-base font-bold text-[#F8FAFC] sm:text-lg"
                >
                  {PROFILE.resumeFileName}
                </h3>
                <p className="font-mono text-[11px] text-[#94A3B8]">
                  Verified Resume PDF Preview
                </p>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={PROFILE.resumePdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/15 bg-[#0B0B0F] px-3.5 py-1.5 font-mono text-xs text-[#CBD5E1] hover:border-[#C6FF00]/45 hover:text-[#C6FF00]"
                >
                  <span>Open in New Tab</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href={PROFILE.resumePdfUrl}
                  download={PROFILE.resumeFileName}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#C6FF00] px-4 py-1.5 font-mono text-xs font-semibold text-[#0B0B0F]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download PDF</span>
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close resume PDF modal"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#0B0B0F] text-[#F8FAFC] hover:border-[#C6FF00]/45"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="relative flex-1 bg-[#0B0B0F]">
              {!iframeLoaded && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
                  <div className="h-8 w-48 animate-pulse rounded-full bg-white/10" />
                  <p className="font-mono text-xs text-[#94A3B8]">
                    Loading inline PDF viewer...
                  </p>
                </div>
              )}
              <iframe
                title="Parikshitsinh Vaghela Resume PDF"
                src={PROFILE.resumePdfUrl}
                onLoad={() => setIframeLoaded(true)}
                className="relative z-10 h-full w-full border-0"
              />
            </div>

            {/* Fallback footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#16161D] px-5 py-2.5 text-xs text-[#94A3B8]">
              <span>If your browser blocks embedded PDF previews, use Download PDF or Open in New Tab.</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
