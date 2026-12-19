import type { DropPattern } from '../types.ts';

interface DropPatternProps {
  pattern: DropPattern;
  className?: string;
}

// Subtle thematic SVG texture overlay keyed to each drop's geography
export function DropPatternOverlay({ pattern, className = '' }: DropPatternProps) {
  if (pattern === 'none') return null;

  const patternId = `masar-pattern-${pattern}`;

  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full opacity-[0.09] transition-opacity duration-500 ${className}`}
      style={{ color: 'var(--drop-primary)' }}
    >
      <defs>
        {pattern === 'dunes' && (
          <pattern id={patternId} width="160" height="72" patternUnits="userSpaceOnUse">
            <path
              d="M0 44 Q40 12 80 44 T160 44"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <path
              d="M0 64 Q40 36 80 64 T160 64"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.8"
              strokeDasharray="4 6"
            />
          </pattern>
        )}

        {pattern === 'waves' && (
          <pattern id={patternId} width="120" height="56" patternUnits="userSpaceOnUse">
            <path
              d="M0 28 C25 10, 35 46, 60 28 C85 10, 95 46, 120 28"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <path
              d="M0 48 C25 32, 35 60, 60 48 C85 32, 95 60, 120 48"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.7"
            />
          </pattern>
        )}

        {pattern === 'peaks' && (
          <pattern id={patternId} width="140" height="80" patternUnits="userSpaceOnUse">
            <path
              d="M0 72 L38 22 L66 56 L98 12 L140 72"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.1"
            />
            <line
              x1="0"
              y1="72"
              x2="140"
              y2="72"
              stroke="currentColor"
              strokeWidth="0.5"
              strokeDasharray="3 5"
            />
          </pattern>
        )}

        {pattern === 'snowflakes' && (
          <pattern id={patternId} width="96" height="96" patternUnits="userSpaceOnUse">
            <g stroke="currentColor" strokeWidth="0.9" strokeLinecap="round">
              <line x1="28" y1="16" x2="28" y2="40" />
              <line x1="16" y1="28" x2="40" y2="28" />
              <line x1="20" y1="20" x2="36" y2="36" />
              <line x1="36" y1="20" x2="20" y2="36" />
            </g>
            <circle cx="74" cy="70" r="2.2" fill="currentColor" />
            <circle cx="62" cy="24" r="1.4" fill="currentColor" />
            <circle cx="18" cy="76" r="1.6" fill="currentColor" />
          </pattern>
        )}

        {pattern === 'leaves' && (
          <pattern id={patternId} width="110" height="110" patternUnits="userSpaceOnUse">
            <path
              d="M28 84 C20 56, 36 32, 62 24 C56 52, 42 74, 28 84 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
            />
            <line x1="28" y1="84" x2="58" y2="28" stroke="currentColor" strokeWidth="0.7" />
            <path
              d="M84 96 C96 76, 94 58, 78 52 C74 70, 76 86, 84 96 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.9"
            />
          </pattern>
        )}
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
}
