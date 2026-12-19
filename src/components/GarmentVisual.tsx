import { useState } from 'react';
import { formatDzd, type Product } from '../types.ts';

interface ProductCardProps {
  product: Product;
  dropName: string;
  dropSoldOut?: boolean;
  onSelect: (product: Product) => void;
}

export function ProductCard({
  product,
  dropName,
  dropSoldOut = false,
  onSelect,
}: ProductCardProps) {
  const [hovered, setHovered] = useState(false);
  const [imgErr, setImgErr] = useState(false);

  const totalStock = Object.values(product.stock).reduce((acc, qty) => acc + qty, 0);
  const isSoldOut = dropSoldOut || totalStock === 0;
  const isLowStock = !isSoldOut && totalStock <= 8;

  const statusNote = isSoldOut
    ? 'نفدت الكمية'
    : isLowStock
      ? `متبقي ${totalStock} فقط`
      : product.isLimited
        ? 'إصدار محدود'
        : null;

  return (
    <article
      className="group flex flex-col text-right"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="relative aspect-[4/5] w-full cursor-pointer overflow-hidden border theme-divider bg-[var(--drop-surface)] transition-transform duration-300 ease-out group-hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[var(--drop-primary)]"
      >
        {!imgErr ? (
          <>
            <img
              src={product.imageUrl}
              alt={product.name}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgErr(true)}
              className="absolute inset-0 h-full w-full object-cover object-center transition-all duration-500 ease-out group-hover:scale-[1.03]"
              style={{ opacity: hovered && product.hoverImageUrl ? 0 : 1 }}
            />
            {product.hoverImageUrl && (
              <img
                src={product.hoverImageUrl}
                alt={`${product.name} — زاوية أخرى`}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover object-center transition-all duration-500 ease-out group-hover:scale-[1.03]"
                style={{ opacity: hovered ? 1 : 0 }}
              />
            )}
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center p-6 text-center">
            <span className="font-calligraphy text-3xl text-[var(--drop-primary)]">مسار</span>
          </div>
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/15"
        />

        {/* Quiet unboxed status line inside bottom edge of frame */}
        <div className="absolute inset-x-4 bottom-3 flex items-center justify-between text-xs text-white/90">
          <span className="font-medium">{product.category}</span>
          {statusNote && (
            <span className={isSoldOut ? 'text-white/65' : 'font-semibold text-[var(--drop-primary)]'}>
              {statusNote}
            </span>
          )}
        </div>
      </button>

      {/* Identical field order below card image */}
      <div className="mt-4 flex flex-1 flex-col justify-between gap-2">
        <div className="flex items-start justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelect(product)}
            className="cursor-pointer text-right text-base font-bold text-[var(--drop-text)] transition-colors hover:text-[var(--drop-primary)] sm:text-lg"
          >
            {product.name}
          </button>
          <span className="font-mono text-sm font-semibold tabular-nums text-[var(--drop-primary)] whitespace-nowrap shrink-0 sm:text-base">
            {formatDzd(product.priceDzd)}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs theme-muted">
          <span className="font-calligraphy text-sm text-[var(--drop-text)]/80">{dropName}</span>
          <span aria-hidden="true">·</span>
          <span>قطعة واحدة لكل طلب</span>
        </div>
      </div>
    </article>
  );
}
