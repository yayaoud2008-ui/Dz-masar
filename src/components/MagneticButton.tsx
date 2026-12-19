import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from 'react';

interface MagneticButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  strength?: number;
  variant?: 'primary' | 'outline' | 'ghost';
}

export function MagneticButton({
  children,
  strength = 10,
  variant = 'primary',
  className = '',
  onMouseMove,
  onMouseLeave,
  ...rest
}: MagneticButtonProps) {
  const shouldReduceMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 20, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 260, damping: 20, mass: 0.4 });

  const handleMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (!shouldReduceMotion) {
      const rect = e.currentTarget.getBoundingClientRect();
      const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      x.set(relX * strength);
      y.set(relY * strength);
    }
    onMouseMove?.(e);
  };

  const handleLeave = (e: MouseEvent<HTMLButtonElement>) => {
    x.set(0);
    y.set(0);
    onMouseLeave?.(e);
  };

  const variantClass =
    variant === 'primary'
      ? 'theme-primary-btn font-bold'
      : variant === 'outline'
        ? 'theme-outline-btn font-semibold'
        : 'text-[var(--drop-text)] hover:text-[var(--drop-primary)] transition-colors';

  return (
    <motion.button
      type={rest.type ?? 'button'}
      style={shouldReduceMotion ? undefined : { x: springX, y: springY }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`inline-flex cursor-pointer items-center justify-center gap-2.5 whitespace-nowrap shrink-0 rounded-sm px-6 py-3.5 text-sm sm:text-base disabled:cursor-not-allowed disabled:opacity-45 ${variantClass} ${className}`}
      {...(rest as Record<string, unknown>)}
    >
      {children}
    </motion.button>
  );
}
