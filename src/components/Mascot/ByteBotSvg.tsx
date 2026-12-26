import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import type { ByteMood } from '../../hooks/useByteMascot';
import { useReducedMotionPref } from '../../hooks/useReducedMotionPref';

interface ByteBotSvgProps {
  mood: ByteMood;
  eyeOffset?: { x: number; y: number };
  size?: number;
  floatEnabled?: boolean;
}

export function ByteBotSvg({
  mood,
  eyeOffset = { x: 0, y: 0 },
  size = 64,
  floatEnabled = true,
}: ByteBotSvgProps) {
  const prefersReduced = useReducedMotionPref();
  const [isBlinking, setIsBlinking] = useState(false);

  useEffect(() => {
    if (prefersReduced) return;
    let timeoutId = 0;
    let blinkEndId = 0;
    const scheduleBlink = () => {
      const delay = 3500 + Math.random() * 2000;
      timeoutId = window.setTimeout(() => {
        setIsBlinking(true);
        blinkEndId = window.setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 150);
      }, delay);
    };
    scheduleBlink();
    return () => {
      window.clearTimeout(timeoutId);
      window.clearTimeout(blinkEndId);
    };
  }, [prefersReduced]);

  const clampedX = Math.max(-6, Math.min(6, eyeOffset.x));
  const clampedY = Math.max(-4, Math.min(4, eyeOffset.y));

  const visorColor = mood === 'alert' ? '#F59E0B' : '#C6FF00';

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 80 84"
      fill="none"
      aria-hidden="true"
      animate={
        floatEnabled && !prefersReduced
          ? {
              y: [0, -5, 0],
            }
          : { y: 0 }
      }
      transition={
        floatEnabled && !prefersReduced
          ? {
              duration: 3.2,
              repeat: Infinity,
              ease: 'easeInOut',
            }
          : undefined
      }
      className="select-none drop-shadow-[0_8px_18px_rgba(0,0,0,0.55)]"
    >
      {/* Thruster shadow glow */}
      <ellipse cx="40" cy="78" rx="16" ry="3.5" fill={visorColor} fillOpacity="0.26" />

      {/* Twin Antennae */}
      <path d="M29 12V19M51 12V19" stroke="#F8FAFC" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="29" cy="10" r="3.2" fill={visorColor} />
      <circle cx="51" cy="10" r="3.2" fill={visorColor} />

      {/* Chassis / Head */}
      <rect
        x="14"
        y="18"
        width="52"
        height="38"
        rx="16"
        fill="#14141B"
        stroke="#F8FAFC"
        strokeWidth="2.5"
      />

      {/* Side Ear Caps */}
      <rect x="9" y="30" width="5" height="14" rx="2.5" fill="#F8FAFC" />
      <rect x="66" y="30" width="5" height="14" rx="2.5" fill="#F8FAFC" />

      {/* Dark Glass Visor */}
      <rect x="20" y="25" width="40" height="24" rx="10" fill="#0B0B0F" />

      {/* Expressive Eyes */}
      <g transform={`translate(${clampedX}, ${clampedY})`}>
        {mood === 'cool' ? (
          <>
            {/* Sunglasses Visor */}
            <rect x="24" y="31" width="14" height="10" rx="2.5" fill="#C6FF00" />
            <rect x="42" y="31" width="14" height="10" rx="2.5" fill="#C6FF00" />
            <rect x="37" y="34" width="6" height="2.5" fill="#C6FF00" />
            <path d="M26 33L31 33" stroke="#0B0B0F" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M44 33L49 33" stroke="#0B0B0F" strokeWidth="1.8" strokeLinecap="round" />
          </>
        ) : mood === 'happy' ? (
          <>
            <path
              d="M27 38C28.5 34.5 33 34.5 34.5 38"
              stroke={visorColor}
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M45.5 38C47 34.5 51.5 34.5 53 38"
              stroke={visorColor}
              strokeWidth="3"
              strokeLinecap="round"
            />
          </>
        ) : mood === 'alert' ? (
          <>
            <circle cx="31" cy="37" r="4.5" stroke="#F59E0B" strokeWidth="2.5" />
            <circle cx="49" cy="37" r="4.5" stroke="#F59E0B" strokeWidth="2.5" />
          </>
        ) : isBlinking ? (
          <>
            <rect x="27" y="36" width="8" height="2" rx="1" fill={visorColor} />
            <rect x="45" y="36" width="8" height="2" rx="1" fill={visorColor} />
          </>
        ) : (
          <>
            <rect x="28" y="32" width="6.5" height="10.5" rx="3.25" fill={visorColor} />
            <rect x="45.5" y="32" width="6.5" height="10.5" rx="3.25" fill={visorColor} />
          </>
        )}
      </g>

      {/* Floating Torso */}
      <rect
        x="26"
        y="58"
        width="28"
        height="14"
        rx="7"
        fill="#16161D"
        stroke="#F8FAFC"
        strokeWidth="2"
      />
      <rect x="34" y="63" width="12" height="3.5" rx="1.75" fill={visorColor} />
    </motion.svg>
  );
}
