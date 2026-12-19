import { ArrowLeft, ArrowRight, PackageCheck, ShieldCheck, Truck } from 'lucide-react';
import { useState } from 'react';
import { DropPatternOverlay } from '../components/DropPattern.tsx';
import { EditorialMedia } from '../components/EditorialMedia.tsx';
import { MagneticButton } from '../components/MagneticButton.tsx';
import { formatDzd, SIZES, type Drop, type Product, type SizeCode } from '../types.ts';

interface ProductPageProps {
  product: Product;
  drop: Drop;
  onBackToDrop: () => void;
  onOrderNow: (size: SizeCode) => void;
}

export function ProductPage({ product, drop, onBackToDrop, onOrderNow }: ProductPageProps) {
  const gallery = Array.from(
    new Set([product.imageUrl, product.hoverImageUrl, drop.coverUrl].filter(Boolean)),
  );
  const [activeImage, setActiveImage] = useState(gallery[0] ?? product.imageUrl);

  const firstAvailableSize =
    SIZES.find((s) => (product.stock[s] ?? 0) > 0) ?? 'M';
  const [selectedSize, setSelectedSize] = useState<SizeCode>(firstAvailableSize);

  const isDropBlocked = drop.status === 'sold_out' || drop.status === 'coming_soon';
  const totalStock = SIZES.reduce((acc, s) => acc + (product.stock[s] ?? 0), 0);
  const selectedStock = product.stock[selectedSize] ?? 0;
  const canOrder = !isDropBlocked && selectedStock > 0;

  return (
    <div className="relative min-h-screen overflow-hidden pb-24 pt-16 md:pb-12">
      <DropPatternOverlay pattern={drop.svgPattern} className="opacity-[0.06]" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {/* Back breadcrumb */}
        <button
          type="button"
          onClick={onBackToDrop}
          className="mb-8 inline-flex cursor-pointer items-center gap-2 text-xs font-semibold theme-muted transition-colors hover:text-[var(--drop-primary)] sm:text-sm"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          <span>العودة إلى {drop.fullTitle}</span>
        </button>

        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
          {/* GALLERY (Right in RTL) */}
          <div className="space-y-4 lg:col-span-7">
            <div className="aspect-[4/5] overflow-hidden border theme-divider bg-[var(--drop-surface)]">
              <EditorialMedia
                src={activeImage}
                alt={product.name}
                loading="eager"
                className="h-full w-full"
                scrimDirection="none"
              />
            </div>

            {gallery.length > 1 && (
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {gallery.map((img, i) => (
                  <button
                    key={`${img}-${i}`}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    className={`aspect-[4/3] cursor-pointer overflow-hidden border transition-all ${
                      activeImage === img
                        ? 'border-[var(--drop-primary)] opacity-100'
                        : 'theme-divider opacity-65 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.name} — معاينة ${i + 1}`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* CONTIGUOUS PURCHASE MODULE (Sticky on Desktop) */}
          <div className="space-y-7 lg:sticky lg:top-24 lg:col-span-5">
            <div className="space-y-3 border-b theme-divider pb-6">
              <div className="flex flex-wrap items-center gap-2 text-xs theme-muted">
                <span className="font-calligraphy text-base text-[var(--drop-primary)]">
                  {drop.fullTitle}
                </span>
                <span aria-hidden="true">·</span>
                <span>{product.category}</span>
                {product.isLimited && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[var(--drop-primary)]">إصدار محدود</span>
                  </>
                )}
              </div>

              <h1 className="text-3xl font-black leading-tight sm:text-4xl">
                {product.name}
              </h1>

              <p className="font-mono text-2xl font-bold tabular-nums text-[var(--drop-primary)] sm:text-3xl">
                {formatDzd(product.priceDzd)}
              </p>
            </div>

            <p className="text-sm leading-loose theme-muted sm:text-base">
              {product.description}
            </p>

            {/* Size selector (S/M/L/XL) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-bold">اختر المقاس</span>
                <span className="text-xs theme-muted">
                  {isDropBlocked
                    ? drop.status === 'coming_soon'
                      ? 'قريب الإطلاق'
                      : 'نفدت الكمية'
                    : selectedStock > 0
                      ? selectedStock <= 2
                        ? `متبقي ${selectedStock} فقط في هذا المقاس`
                        : 'متوفر للشحن الفوري'
                      : 'غير متوفر حالياً'}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-3" role="radiogroup" aria-label="المقاس">
                {SIZES.map((size) => {
                  const qty = product.stock[size] ?? 0;
                  const disabled = isDropBlocked || qty <= 0;
                  const selected = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      disabled={disabled}
                      onClick={() => setSelectedSize(size)}
                      className={`flex h-12 cursor-pointer flex-col items-center justify-center rounded-sm border font-mono text-sm font-semibold tabular-nums transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${
                        selected && !disabled
                          ? 'border-[var(--drop-primary)] bg-[var(--drop-primary)] text-[var(--drop-on-primary)]'
                          : 'theme-divider bg-[var(--drop-surface)] text-[var(--drop-text)] hover:border-[var(--drop-primary)]'
                      }`}
                    >
                      <span>{size}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary Order CTA */}
            <div className="space-y-3 pt-1">
              <MagneticButton
                disabled={!canOrder}
                onClick={() => onOrderNow(selectedSize)}
                variant="primary"
                className="w-full py-4 text-base"
              >
                <span>
                  {drop.status === 'coming_soon'
                    ? 'قريب الإطلاق'
                    : totalStock === 0 || drop.status === 'sold_out'
                      ? 'نفدت الكمية'
                      : 'اطلب الآن — الدفع عند الاستلام'}
                </span>
                {canOrder && <ArrowLeft className="h-4 w-4" aria-hidden="true" />}
              </MagneticButton>
              <p className="text-center text-xs theme-muted">
                يحتوي كل طلب على قطعة واحدة فقط لإبقاء تكلفة التوصيل في حدّها الأدنى.
              </p>
            </div>

            {/* Fabric & Fit Specs */}
            <div className="space-y-4 border-t theme-divider pt-6 text-sm">
              <div>
                <p className="font-bold text-[var(--drop-text)]">الخامة والتصنيع</p>
                <p className="mt-1 leading-relaxed theme-muted">{product.fabricDetails}</p>
              </div>
              <div>
                <p className="font-bold text-[var(--drop-text)]">دليل القصة</p>
                <p className="mt-1 leading-relaxed theme-muted">{product.fitNote}</p>
              </div>
            </div>

            {/* Service assurances */}
            <div className="grid gap-3 border-t theme-divider pt-6 text-xs theme-muted sm:grid-cols-3">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 shrink-0 text-[var(--drop-primary)]" aria-hidden="true" />
                <span>توصيل 58 ولاية</span>
              </div>
              <div className="flex items-center gap-2">
                <PackageCheck className="h-4 w-4 shrink-0 text-[var(--drop-primary)]" aria-hidden="true" />
                <span>الدفع عند الاستلام</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--drop-primary)]" aria-hidden="true" />
                <span>معاينة قبل الدفع</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky mobile bottom CTA bar (<= 72px to stay well under 15% cap) */}
      <div
        className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t theme-divider px-4 py-3 backdrop-blur-md md:hidden"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--drop-bg) 94%, transparent)',
        }}
      >
        <div className="min-w-0">
          <p className="truncate text-xs font-medium theme-muted">{product.name}</p>
          <p className="font-mono text-sm font-bold tabular-nums text-[var(--drop-primary)]">
            {formatDzd(product.priceDzd)} · {selectedSize}
          </p>
        </div>
        <button
          type="button"
          disabled={!canOrder}
          onClick={() => onOrderNow(selectedSize)}
          className="theme-primary-btn cursor-pointer whitespace-nowrap shrink-0 rounded-sm px-6 py-2.5 text-sm font-bold disabled:opacity-40"
        >
          اطلب الآن
        </button>
      </div>
    </div>
  );
}
