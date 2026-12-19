import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CalligraphyLogo } from '../components/CalligraphyLogo.tsx';
import { DropPatternOverlay } from '../components/DropPattern.tsx';
import { EditorialMedia } from '../components/EditorialMedia.tsx';
import { MarqueeStrip } from '../components/MarqueeStrip.tsx';
import { DROP_STATUS_LABELS, type Drop, type Product } from '../types.ts';

interface DropsPageProps {
  drops: Drop[];
  products: Product[];
  onSelectDrop: (slug: string) => void;
}

function useCountdown(targetIso: string | null) {
  const [remaining, setRemaining] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  } | null>(null);

  useEffect(() => {
    if (!targetIso) {
      setRemaining(null);
      return;
    }
    const targetMs = new Date(targetIso).getTime();
    if (Number.isNaN(targetMs)) {
      setRemaining(null);
      return;
    }
    const tick = () => {
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        setRemaining(null);
        return;
      }
      setRemaining({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [targetIso]);

  return remaining;
}

function DropWideCard({
  drop,
  productCount,
  index,
  onOpen,
}: {
  drop: Drop;
  productCount: number;
  index: number;
  onOpen: () => void;
}) {
  const shouldReduceMotion = useReducedMotion();
  const countdown = useCountdown(drop.status === 'coming_soon' ? drop.launchDate : null);

  return (
    <motion.article
      initial={shouldReduceMotion ? undefined : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: Math.min(index * 0.05, 0.2) }}
    >
      <button
        type="button"
        onClick={onOpen}
        className="group relative flex min-h-[340px] w-full cursor-pointer flex-col justify-end overflow-hidden border text-right transition-transform duration-300 sm:min-h-[420px] lg:min-h-[460px]"
        style={{
          borderColor: `color-mix(in srgb, ${drop.primaryColor} 35%, transparent)`,
          backgroundColor: drop.bgColor,
          color: drop.textColor,
        }}
      >
        {/* Background campaign media */}
        <EditorialMedia
          src={drop.coverUrl}
          alt={drop.fullTitle}
          mediaType={drop.coverType}
          posterUrl={drop.posterUrl}
          className="absolute inset-0 h-full w-full"
          imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          scrimDirection="full"
        />

        {/* Drop-specific SVG pattern tinted to this drop's primary color */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{ ['--drop-primary' as string]: drop.primaryColor }}
        >
          <DropPatternOverlay pattern={drop.svgPattern} className="opacity-[0.14]" />
        </div>

        {/* Soft bottom glow matching the drop's chosen color */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-3/4 opacity-60 transition-opacity duration-500 group-hover:opacity-85"
          style={{
            background: `radial-gradient(ellipse 65% 55% at 85% 100%, ${drop.primaryColor}40 0%, transparent 72%)`,
          }}
        />

        {/* Content */}
        <div className="relative z-10 flex w-full flex-col justify-between gap-6 p-6 sm:p-10 lg:flex-row lg:items-end lg:p-12">
          <div className="space-y-3">
            {/* Unboxed status + location metadata line */}
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-white/85 sm:text-sm">
              <span className="font-mono tabular-nums" style={{ color: drop.primaryColor }}>
                0{index + 1}
              </span>
              <span aria-hidden="true">·</span>
              <span style={{ color: drop.status === 'sold_out' ? '#D1D5DB' : drop.primaryColor }}>
                {DROP_STATUS_LABELS[drop.status]}
              </span>
              <span aria-hidden="true">·</span>
              <span>{drop.location}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{productCount} قطع</span>
            </div>

            {/* Calligraphy drop name */}
            <div style={{ color: drop.textColor }}>
              <CalligraphyLogo text={drop.fullTitle} size="display" />
            </div>

            <p className="max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
              {drop.tagline}
            </p>
          </div>

          <div className="flex flex-col items-start gap-4 lg:items-end">
            {countdown && (
              <div
                className="font-mono text-sm tabular-nums text-white sm:text-base"
                dir="ltr"
                aria-label="العد التنازلي للإطلاق"
              >
                <span style={{ color: drop.primaryColor }}>{String(countdown.days).padStart(2, '0')}d</span>
                <span className="mx-1.5 opacity-50">:</span>
                <span>{String(countdown.hours).padStart(2, '0')}h</span>
                <span className="mx-1.5 opacity-50">:</span>
                <span>{String(countdown.minutes).padStart(2, '0')}m</span>
                <span className="mx-1.5 opacity-50">:</span>
                <span>{String(countdown.seconds).padStart(2, '0')}s</span>
              </div>
            )}

            <span
              className="inline-flex items-center gap-2 border-b pb-1 text-sm font-bold transition-transform duration-300 group-hover:-translate-x-1"
              style={{
                color: drop.primaryColor,
                borderColor: drop.primaryColor,
              }}
            >
              <span>ادخل إلى الإصدار</span>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
        </div>
      </button>
    </motion.article>
  );
}

export function DropsPage({ drops, products, onSelectDrop }: DropsPageProps) {
  return (
    <div className="min-h-screen pt-16">
      {/* Header band */}
      <section className="relative overflow-hidden border-b theme-divider px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="drop-ambient-glow pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-7xl">
          <p className="text-xs font-semibold text-[var(--drop-primary)] sm:text-sm">
            أرشيف الإصدارات
          </p>
          <div className="mt-3 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <h1 className="text-4xl font-black tracking-tight sm:text-6xl">
              الدروب
            </h1>
            <p className="max-w-xl text-sm leading-relaxed theme-muted sm:text-base">
              كل إصدار في مسار يحمل ألوان أرضه ونقشها وهويتها الخاصة. اختر أي دروب ليتحول
              الموقع بالكامل إلى عالمه.
            </p>
          </div>
        </div>
      </section>

      <MarqueeStrip phrase="كل درب… مسار" />

      {/* Full-width stacked drop showcase cards */}
      <section className="mx-auto max-w-7xl space-y-6 px-4 py-12 sm:space-y-8 sm:px-6 sm:py-16 lg:px-8">
        {drops.length === 0 ? (
          <div className="border theme-divider p-12 text-center theme-muted">
            لا توجد إصدارات متاحة حالياً.
          </div>
        ) : (
          drops.map((drop, idx) => (
            <DropWideCard
              key={drop.id}
              drop={drop}
              index={idx}
              productCount={products.filter((p) => p.dropId === drop.id).length}
              onOpen={() => onSelectDrop(drop.slug)}
            />
          ))
        )}
      </section>
    </div>
  );
}
