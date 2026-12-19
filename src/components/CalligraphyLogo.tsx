interface CalligraphyLogoProps {
  text?: string;
  size?: 'sm' | 'md' | 'lg' | 'hero' | 'display';
  className?: string;
  withAccentUnderline?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<CalligraphyLogoProps['size']>, string> = {
  sm: 'text-2xl',
  md: 'text-3xl sm:text-4xl',
  lg: 'text-4xl sm:text-5xl',
  display: 'text-5xl sm:text-6xl lg:text-7xl',
  hero: 'text-7xl sm:text-8xl lg:text-[9.5rem]',
};

export function CalligraphyLogo({
  text = 'مسار',
  size = 'md',
  className = '',
  withAccentUnderline = false,
}: CalligraphyLogoProps) {
  return (
    <span className={`inline-flex flex-col items-center leading-none ${className}`}>
      <span
        className={`font-calligraphy font-bold tracking-normal select-none ${SIZE_CLASSES[size]}`}
        style={{ textWrap: 'balance' }}
      >
        {text}
      </span>
      {withAccentUnderline && (
        <svg
          aria-hidden="true"
          viewBox="0 0 180 12"
          className="mt-2 h-2.5 w-full max-w-[160px] text-[var(--drop-primary)] transition-colors duration-500"
          fill="none"
        >
          <path
            d="M4 8C42 2 138 2 176 8"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="6 6"
          />
        </svg>
      )}
    </span>
  );
}
