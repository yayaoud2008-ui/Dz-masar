import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { CalligraphyLogo } from '../components/CalligraphyLogo.tsx';
import { DropPatternOverlay } from '../components/DropPattern.tsx';
import { EditorialMedia } from '../components/EditorialMedia.tsx';
import { ProductCard } from '../components/GarmentVisual.tsx';
import { MarqueeStrip } from '../components/MarqueeStrip.tsx';
import { DROP_STATUS_LABELS, type Drop, type Product } from '../types.ts';

interface DropDetailPageProps {
  drop: Drop;
  allDrops: Drop[];
  products: Product[];
  onBackToDrops: () => void;
  onSelectDrop: (slug: string) => void;
  onSelectProduct: (slug: string) => void;
}

export function DropDetailPage({
  drop,
  allDrops,
  products,
  onBackToDrops,
  onSelectDrop,
  onSelectProduct,
}: DropDetailPageProps) {
  const shouldReduceMotion = useReducedMotion();
  const dropProducts = products.filter((p) => p.dropId === drop.id);
  const lookbookImages = drop.lookbook.length > 0 ? drop.lookbook : [drop.coverUrl];

  return (
    <div className="relative min-h-screen overflow-hidden pt-16">
      <DropPatternOverlay pattern={drop.svgPattern} className="opacity-[0.07]" />

      {/* THEMED HERO */}
      <section className="relative flex min-h-[72svh] w-full flex-col justify-end overflow-hidden border-b theme-divider px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <EditorialMedia
          src={drop.coverUrl}
          alt={drop.fullTitle}
          mediaType={drop.coverType}
          posterUrl={drop.posterUrl}
          loading="eager"
          className="absolute inset-0 h-full w-full"
          scrimDirection="full"
        />
        <div className="drop-ambient-glow pointer-events-none absolute inset-0" aria-hidden="true" />

        <div className="relative z-10 mx-auto w-full max-w-7xl space-y-5">
          <button
            type="button"
            onClick={onBackToDrops}
            className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-white/85 transition-colors hover:text-[var(--drop-primary)] sm:text-sm"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            <span>العودة إلى الدروب</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-white/90 sm:text-sm">
            <span className="font-semibold text-[var(--drop-primary)]">
              {DROP_STATUS_LABELS[drop.status]}
            </span>
            <span aria-hidden="true">·</span>
            <span>{drop.location}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{dropProducts.length} قطع</span>
          </div>

          <motion.div
            key={drop.id}
            initial={shouldReduceMotion ? undefined : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-4"
          >
            <CalligraphyLogo text={drop.fullTitle} size="hero" className="text-white" withAccentUnderline />
            <p className="max-w-2xl text-base leading-relaxed text-white/90 sm:text-xl">
              {drop.tagline}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Quick drop switcher to experience smooth 0.6s dynamic theme transition */}
      <div className="border-b theme-divider bg-[var(--drop-surface)]/50">
        <div className="mx-auto flex max-w-7xl items-center gap-3 overflow-x-auto px-4 py-3.5 sm:px-6 lg:px-8">
          <span className="whitespace-nowrap shrink-0 text-xs theme-muted">انتقل إلى إصدار:</span>
          {allDrops.map((d) => {
            const active = d.id === drop.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => onSelectDrop(d.slug)}
                className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 px-3 py-1 font-calligraphy text-lg transition-colors ${
                  active
                    ? 'border-[var(--drop-primary)] text-[var(--drop-primary)]'
                    : 'border-transparent text-[var(--drop-text)]/70 hover:text-[var(--drop-text)]'
                }`}
              >
                {d.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* SHORT DROP STORY */}
      <section className="relative z-10 mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 sm:py-24">
        <p className="text-xs font-semibold text-[var(--drop-primary)]">حكاية الإصدار</p>
        <p
          className="mt-5 text-lg leading-loose text-[var(--drop-text)]/90 sm:text-2xl sm:leading-relaxed"
          style={{ textWrap: 'balance' }}
        >
          {drop.story}
        </p>
      </section>

      {/* PRODUCT GRID */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex items-end justify-between border-b theme-divider pb-5">
          <div>
            <p className="text-xs font-semibold text-[var(--drop-primary)]">المجموعة</p>
            <h2 className="mt-1 text-2xl font-black sm:text-3xl">قطع {drop.fullTitle}</h2>
          </div>
          <span className="text-xs theme-muted sm:text-sm">الدفع عند الاستلام · 58 ولاية</span>
        </div>

        {dropProducts.length === 0 ? (
          <div className="border theme-divider p-12 text-center theme-muted">
            لم تُضف قطع إلى هذا الإصدار بعد.
          </div>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {dropProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                dropName={drop.fullTitle}
                dropSoldOut={drop.status === 'sold_out'}
                onSelect={(p) => onSelectProduct(p.slug)}
              />
            ))}
          </div>
        )}
      </section>

      <MarqueeStrip phrase={`${drop.fullTitle} · كل درب… مسار`} />

      {/* LOOKBOOK */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mb-10">
          <p className="text-xs font-semibold text-[var(--drop-primary)]">الألبوم البصري</p>
          <h2 className="mt-1 text-2xl font-black sm:text-3xl">Lookbook</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {lookbookImages.map((imgUrl, idx) => (
            <div key={`${imgUrl}-${idx}`} className="aspect-[16/10] overflow-hidden border theme-divider">
              <EditorialMedia
                src={imgUrl}
                alt={`${drop.fullTitle} — صورة ${idx + 1}`}
                className="h-full w-full"
                scrimDirection="none"
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
