import type { DropThemeColors } from '../types.ts';

const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

export const DEFAULT_BRAND_THEME: DropThemeColors = {
  primaryColor: '#D4A843',
  secondaryColor: '#8F6B24',
  bgColor: '#0A0A0B',
  textColor: '#F3F0EA',
};

export function safeHex(input: string | undefined, fallback: string): string {
  if (input && HEX_COLOR_REGEX.test(input.trim())) {
    return input.trim().toUpperCase();
  }
  return fallback;
}

// Compute relative luminance to keep primary button text always readable (WCAG AA)
function hexToLuminance(hex: string): number {
  const clean = safeHex(hex, '#0A0A0B').slice(1);
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function getContrastingTextColor(bgHex: string): string {
  const lum = hexToLuminance(bgHex);
  return lum > 0.42 ? '#0A0A0B' : '#F8F7F4';
}

// Inject strictly validated CSS custom properties onto documentElement + update SVG favicon & meta theme color
export function applyDropTheme(theme: DropThemeColors): void {
  const primary = safeHex(theme.primaryColor, DEFAULT_BRAND_THEME.primaryColor);
  const secondary = safeHex(theme.secondaryColor, DEFAULT_BRAND_THEME.secondaryColor);
  const bg = safeHex(theme.bgColor, DEFAULT_BRAND_THEME.bgColor);
  const text = safeHex(theme.textColor, DEFAULT_BRAND_THEME.textColor);
  const onPrimary = getContrastingTextColor(primary);

  const root = document.documentElement;
  root.style.setProperty('--drop-primary', primary);
  root.style.setProperty('--drop-secondary', secondary);
  root.style.setProperty('--drop-bg', bg);
  root.style.setProperty('--drop-text', text);
  root.style.setProperty('--drop-on-primary', onPrimary);

  // Sync browser theme-color bar
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', bg);
  }

  // Update dynamic SVG favicon accent
  const favicon = document.getElementById('masar-favicon') as HTMLLinkElement | null;
  if (favicon) {
    const encodedBg = encodeURIComponent(bg);
    const encodedPrimary = encodeURIComponent(primary);
    favicon.href = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='12' fill='${encodedBg}'/%3E%3Ctext x='50%25' y='56%25' dominant-baseline='middle' text-anchor='middle' font-family='serif' font-size='34' font-weight='700' fill='${encodedPrimary}'%3E%D9%85%3C/text%3E%3C/svg%3E`;
  }
}

export function updateDocumentMeta(title: string, description: string): void {
  document.title = title;
  const setMeta = (selector: string, content: string) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute('content', content);
  };
  setMeta('meta[name="description"]', description);
  setMeta('meta[property="og:title"]', title);
  setMeta('meta[property="og:description"]', description);
}
