import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { BYTE_SECTION_HINTS } from '../data/byteScripts';

export type ByteMood = 'idle' | 'happy' | 'alert' | 'curious' | 'cool';

interface ByteContextValue {
  mood: ByteMood;
  bubbleText: string | null;
  isPanelOpen: boolean;
  setIsPanelOpen: (open: boolean) => void;
  togglePanel: () => void;
  say: (message: string, mood?: ByteMood, durationMs?: number) => void;
  dismissBubble: () => void;
  setMood: (mood: ByteMood) => void;
}

const ByteContext = createContext<ByteContextValue | null>(null);

export const ByteProvider = ByteContext.Provider;

export function useByteController(activeSection: string): ByteContextValue {
  const [mood, setMood] = useState<ByteMood>('idle');
  const [bubbleText, setBubbleText] = useState<string | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const timerRef = useRef<number | null>(null);
  const lastSectionHintRef = useRef<string>('');

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const dismissBubble = useCallback(() => {
    clearTimer();
    setBubbleText(null);
    setMood('idle');
  }, [clearTimer]);

  const say = useCallback(
    (message: string, nextMood: ByteMood = 'curious', durationMs = 5500) => {
      clearTimer();
      setBubbleText(message);
      setMood(nextMood);
      if (durationMs > 0) {
        timerRef.current = window.setTimeout(() => {
          setBubbleText(null);
          setMood('idle');
        }, durationMs);
      }
    },
    [clearTimer]
  );

  const togglePanel = useCallback(() => {
    setIsPanelOpen((prev) => {
      const next = !prev;
      if (next) {
        clearTimer();
        setBubbleText(null);
        setMood('happy');
      } else {
        setMood('idle');
      }
      return next;
    });
  }, [clearTimer]);

  // First-visit welcome bubble
  useEffect(() => {
    try {
      const welcomed = window.sessionStorage.getItem('byte_welcomed');
      if (!welcomed) {
        const welcomeTimer = window.setTimeout(() => {
          window.sessionStorage.setItem('byte_welcomed', '1');
          say("Yo! Welcome to Parikshit's digital playground.", 'happy', 7000);
        }, 1200);
        return () => window.clearTimeout(welcomeTimer);
      }
    } catch {
      // sessionStorage unavailable in restricted environments
    }
  }, [say]);

  // Contextual scroll-section hints (non-intrusive)
  useEffect(() => {
    if (isPanelOpen) return;
    if (!activeSection || activeSection === lastSectionHintRef.current) return;
    lastSectionHintRef.current = activeSection;

    if (activeSection === 'top') return;
    const hint = BYTE_SECTION_HINTS[activeSection];
    if (hint) {
      say(hint, activeSection === 'resume' ? 'happy' : 'curious', 4600);
    }
  }, [activeSection, isPanelOpen, say]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  return {
    mood,
    bubbleText,
    isPanelOpen,
    setIsPanelOpen,
    togglePanel,
    say,
    dismissBubble,
    setMood,
  };
}

export function useByteMascot(): ByteContextValue {
  const ctx = useContext(ByteContext);
  if (!ctx) {
    return {
      mood: 'idle',
      bubbleText: null,
      isPanelOpen: false,
      setIsPanelOpen: () => {},
      togglePanel: () => {},
      say: () => {},
      dismissBubble: () => {},
      setMood: () => {},
    };
  }
  return ctx;
}
