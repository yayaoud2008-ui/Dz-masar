interface MarqueeStripProps {
  phrase?: string;
  className?: string;
}

export function MarqueeStrip({ phrase = 'كل درب… مسار', className = '' }: MarqueeStripProps) {
  const items = Array.from({ length: 8 }, (_, idx) => idx);

  return (
    <div
      className={`relative overflow-hidden border-y theme-divider py-3.5 select-none ${className}`}
      style={{
        backgroundColor: 'color-mix(in srgb, var(--drop-primary) 7%, var(--drop-bg))',
      }}
      aria-label={phrase}
    >
      <div className="animate-masar-marquee flex items-center gap-10">
        {items.map((i) => (
          <span key={`a-${i}`} className="inline-flex shrink-0 items-center gap-10 whitespace-nowrap">
            <span className="font-calligraphy text-xl sm:text-2xl text-[var(--drop-text)]">
              {phrase}
            </span>
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rotate-45 bg-[var(--drop-primary)] opacity-80"
            />
          </span>
        ))}
        {items.map((i) => (
          <span
            key={`b-${i}`}
            aria-hidden="true"
            className="inline-flex shrink-0 items-center gap-10 whitespace-nowrap"
          >
            <span className="font-calligraphy text-xl sm:text-2xl text-[var(--drop-text)]">
              {phrase}
            </span>
            <span className="h-1.5 w-1.5 rotate-45 bg-[var(--drop-primary)] opacity-80" />
          </span>
        ))}
      </div>
    </div>
  );
}
