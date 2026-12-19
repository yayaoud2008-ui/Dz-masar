import { motion, useScroll, useTransform } from 'framer-motion';
import type { RefObject } from 'react';

interface WindingPathProps {
  containerRef: RefObject<HTMLElement | null>;
  className?: string;
}

// Signature self-drawing winding dashed path synchronized to visitor scroll
export function WindingPath({ containerRef, className = '' }: WindingPathProps) {
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const pathLength = useTransform(scrollYProgress, [0, 0.92], [0.06, 1]);
  const glowOpacity = useTransform(scrollYProgress, [0, 0.2, 1], [0.35, 0.9, 0.85]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 1200 2600"
        preserveAspectRatio="none"
        className="h-full w-full"
        fill="none"
      >
        {/* Quiet guide track */}
        <path
          d="M 600 0 C 980 280, 220 560, 640 860 C 1020 1120, 180 1400, 560 1720 C 920 2020, 280 2280, 600 2600"
          stroke="var(--drop-text)"
          strokeOpacity="0.08"
          strokeWidth="2"
          strokeDasharray="10 14"
        />
        {/* Animated self-drawing path */}
        <motion.path
          d="M 600 0 C 980 280, 220 560, 640 860 C 1020 1120, 180 1400, 560 1720 C 920 2020, 280 2280, 600 2600"
          stroke="var(--drop-primary)"
          strokeWidth="2.6"
          strokeDasharray="14 14"
          strokeLinecap="round"
          style={{ pathLength, opacity: glowOpacity }}
        />
      </svg>
    </div>
  );
}
