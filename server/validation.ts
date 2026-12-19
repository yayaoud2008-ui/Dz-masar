import { z } from 'zod';

// Strict regex preventing CSS injection when storing/injecting theme colors
export const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

// Algerian mobile number format: 05 / 06 / 07 followed by 8 digits
export const ALGERIAN_PHONE_REGEX = /^(05|06|07)\d{8}$/;

// Safe URL validator: allows relative /... paths or https:// / http:// only
export function isSafeMediaUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return !trimmed.includes('..') && !trimmed.includes('\\');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const safeMediaUrlSchema = z
  .string()
  .trim()
  .min(1, 'رابط الوسائط مطلوب')
  .max(500, 'رابط الوسائط طويل جداً')
  .refine(isSafeMediaUrl, 'رابط الوسائط غير آمن أو غير صالح');

export const hexColorSchema = z
  .string()
  .trim()
  .regex(HEX_COLOR_REGEX, 'يجب أن يكون اللون بصيغة Hex صالحة مثل #D4A843');

export const cleanText = (maxLen: number, minLen = 1) =>
  z
    .string()
    .trim()
    .min(minLen, 'هذا الحقل مطلوب')
    .max(maxLen, `الحد الأقصى هو ${maxLen} حرفاً`)
    .transform((val) => val.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ''));

export const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(80)
  .regex(/^[a-z0-9-]+$/, 'المعرّف يقبل أحرفاً إنجليزية صغيرة وأرقاماً وشرطات فقط');

export const dropStatusSchema = z.enum(['available', 'limited', 'sold_out', 'coming_soon']);
export const dropPatternSchema = z.enum(['dunes', 'snowflakes', 'leaves', 'waves', 'peaks', 'none']);
export const sizeSchema = z.enum(['S', 'M', 'L', 'XL']);
export const orderStatusSchema = z.enum(['new', 'confirmed', 'shipped', 'delivered', 'cancelled']);

export const storyChapterUpdateSchema = z.object({
  title: cleanText(120),
  subtitle: cleanText(180),
  body: cleanText(2000),
  mediaUrl: safeMediaUrlSchema,
  mediaType: z.enum(['image', 'video']).default('image'),
  posterUrl: safeMediaUrlSchema.optional().or(z.literal('')),
  location: cleanText(100, 0).optional(),
});

export const dropCreateSchema = z.object({
  slug: slugSchema,
  name: cleanText(60),
  fullTitle: cleanText(80),
  tagline: cleanText(160),
  story: cleanText(1600),
  coverUrl: safeMediaUrlSchema,
  coverType: z.enum(['image', 'video']).default('image'),
  posterUrl: safeMediaUrlSchema.optional().or(z.literal('')),
  status: dropStatusSchema,
  launchDate: z.string().trim().max(40).optional().nullable(),
  primaryColor: hexColorSchema,
  secondaryColor: hexColorSchema,
  bgColor: hexColorSchema,
  textColor: hexColorSchema,
  svgPattern: dropPatternSchema,
  location: cleanText(80),
  lookbook: z.array(safeMediaUrlSchema).max(6).optional().default([]),
});

export const dropUpdateSchema = dropCreateSchema.partial();

export const productStockSchema = z.object({
  S: z.number().int().min(0).max(9999),
  M: z.number().int().min(0).max(9999),
  L: z.number().int().min(0).max(9999),
  XL: z.number().int().min(0).max(9999),
});

export const productCreateSchema = z.object({
  slug: slugSchema,
  name: cleanText(100),
  category: cleanText(60),
  description: cleanText(1200),
  fabricDetails: cleanText(240),
  fitNote: cleanText(160),
  priceDzd: z.number().int().min(500).max(500000),
  dropId: cleanText(80),
  imageUrl: safeMediaUrlSchema,
  hoverImageUrl: safeMediaUrlSchema,
  isLimited: z.boolean().default(false),
  stock: productStockSchema,
});

export const productUpdateSchema = productCreateSchema.partial();

export const orderCreateSchema = z.object({
  customerName: cleanText(100, 3),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s-]/g, ''))
    .refine((v) => ALGERIAN_PHONE_REGEX.test(v), 'يرجى إدخال رقم هاتف جزائري صحيح يبدأ بـ 05 أو 06 أو 07 ومتبوع بـ 8 أرقام'),
  wilayaCode: z.number().int().min(1).max(58),
  address: cleanText(240, 6),
  productId: cleanText(80),
  size: sizeSchema,
  // Honeypot anti-bot field (must stay empty)
  website: z.string().max(200).optional(),
  turnstileToken: z.string().max(2048).optional(),
});

export const orderStatusUpdateSchema = z.object({
  status: orderStatusSchema,
  notes: cleanText(300, 0).optional(),
});

export const adminSetupSchema = z.object({
  email: z.string().trim().email('بريد إلكتروني غير صالح').max(120),
  name: cleanText(80, 2),
  password: z
    .string()
    .min(10, 'كلمة المرور يجب أن تكون 10 أحرف على الأقل')
    .max(128),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email('بريد إلكتروني غير صالح').max(120),
  password: z.string().min(1).max(128),
  totpCode: z.string().trim().max(10).optional(),
});

export const totpVerifySchema = z.object({
  code: z.string().trim().regex(/^\d{6}$/, 'الرمز يجب أن يتكون من 6 أرقام'),
});

export const mediaUploadSchema = z.object({
  filename: z.string().trim().min(1).max(180),
  dataBase64: z.string().min(10).max(6_200_000), // ~4MB binary max
});

// Protect exported CSV files against spreadsheet formula injection
export function escapeCsvCell(value: string | number | null | undefined): string {
  const str = String(value ?? '');
  const formulaNeutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${formulaNeutralized.replaceAll('"', '""')}"`;
}

export function sanitizeHexColor(input: string | undefined, fallback: string): string {
  if (input && HEX_COLOR_REGEX.test(input.trim())) {
    return input.trim().toUpperCase();
  }
  return fallback;
}
