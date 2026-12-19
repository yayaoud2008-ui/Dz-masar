import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { z } from 'zod';
import { env } from './server/env.ts';
import {
  clearSessionCookie,
  detectImageSignature,
  generateCsrfToken,
  generateSessionToken,
  generateTotpSecret,
  hashIp,
  hashPassword,
  hashToken,
  isRequestHttps,
  parseCookies,
  RateLimiter,
  SESSION_COOKIE_NAME,
  setSessionCookie,
  verifyCsrfOrigin,
  verifyPassword,
  verifyTotpCode,
  verifyTurnstileIfConfigured,
} from './server/security.ts';
import type { OrderData, OrderStatus } from './server/seedData.ts';
import { SESSION_TTL_SECONDS, store, UPLOAD_DIR, type ActiveSession } from './server/store.ts';
import {
  adminLoginSchema,
  adminSetupSchema,
  dropCreateSchema,
  dropUpdateSchema,
  escapeCsvCell,
  mediaUploadSchema,
  orderCreateSchema,
  orderStatusUpdateSchema,
  productCreateSchema,
  productUpdateSchema,
  storyChapterUpdateSchema,
  totpVerifySchema,
} from './server/validation.ts';
import { ALGERIAN_WILAYAS, getWilayaByCode } from './server/wilayas.ts';

interface AuthenticatedRequest extends Request {
  adminSession?: ActiveSession;
  rawSessionToken?: string;
}

const PORT = env.PORT;
const IS_PROD = env.NODE_ENV === 'production';
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

const loginLimiter = new RateLimiter(10, 15 * 60 * 1000);
const orderLimiter = new RateLimiter(8, 10 * 60 * 1000);
const apiLimiter = new RateLimiter(240, 60 * 1000);
const clientErrorLimiter = new RateLimiter(20, 60 * 1000);

const clientErrorSchema = z.object({
  message: z.string().max(400),
  stack: z.string().max(1500).optional(),
  route: z.string().max(200).optional(),
});

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string') return fwd.split(',')[0].trim();
  return req.socket.remoteAddress ?? 'unknown';
}

function getWhatsAppNumber(): string {
  const envNum = process.env.WHATSAPP_PHONE ?? '213550000000';
  return envNum.replace(/[^\d]/g, '') || '213550000000';
}

function getEnvAdminOverride(): { email: string; password: string } | null {
  const pw = process.env.ADMIN_PASSWORD?.trim();
  if (!pw) return null;
  const email = (process.env.ADMIN_EMAIL?.trim() || 'admin@masar.dz').toLowerCase();
  return { email, password: pw };
}

function extractSessionToken(req: Request): string | null {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    const token = auth.slice(7).trim();
    if (token.length >= 20) return token;
  }
  const cookies = parseCookies(req.headers.cookie);
  const cookieToken = cookies[SESSION_COOKIE_NAME];
  return cookieToken && cookieToken.length >= 20 ? cookieToken : null;
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const rawToken = extractSessionToken(req);
  if (!rawToken) {
    res.status(401).json({ error: 'يلزم تسجيل الدخول للوصول إلى لوحة الإدارة.' });
    return;
  }
  const tokenHash = hashToken(rawToken);
  const session = store.getSession(tokenHash);
  if (!session) {
    clearSessionCookie(req, res);
    res.status(401).json({ error: 'انتهت صلاحية الجلسة، يرجى تسجيل الدخول مجدداً.' });
    return;
  }
  // CSRF validation on state-changing admin routes
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const headerCsrf = req.headers['x-csrf-token'];
    const usingBearer = Boolean(req.headers.authorization?.startsWith('Bearer '));
    const csrfOk =
      (typeof headerCsrf === 'string' &&
        headerCsrf.length === session.csrfToken.length &&
        crypto.timingSafeEqual(Buffer.from(headerCsrf), Buffer.from(session.csrfToken))) ||
      (usingBearer && verifyCsrfOrigin(req));
    if (!csrfOk) {
      res.status(403).json({ error: 'تم رفض الطلب لحماية الأمان (CSRF).' });
      return;
    }
  }
  req.adminSession = session;
  req.rawSessionToken = rawToken;
  next();
}

function formatZodError(issues: { message: string }[]): string {
  return issues[0]?.message || 'البيانات المدخلة غير صالحة.';
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // Security headers across all responses
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    if (isRequestHttps(req) && IS_PROD) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    const cspDirectives = [
      "default-src 'self'",
      "img-src 'self' data: blob: https:",
      "media-src 'self' data: blob: https:",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://challenges.cloudflare.com",
      "connect-src 'self' https://challenges.cloudflare.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ];
    res.setHeader('Content-Security-Policy', cspDirectives.join('; '));
    next();
  });

  // General API rate limiting
  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    const ip = getClientIp(req);
    const rate = apiLimiter.check(`api:${ip}`);
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      res.status(429).json({ error: 'تم تجاوز حد الطلبات المسموح به، حاول لاحقاً.' });
      return;
    }
    next();
  });

  // Safe JSON body limit (larger limit reserved strictly for the image upload endpoint)
  app.use('/api/admin/upload', express.json({ limit: '7mb' }));
  app.use('/api', express.json({ limit: '256kb' }));

  // ===========================================================================
  // PUBLIC API ROUTES
  // ===========================================================================

  app.get('/api/health', (_req, res) => {
    const healthy = store.checkHealth();
    if (!healthy) {
      res.status(503).json({ status: 'fail', ok: false });
      return;
    }
    res.json({ status: 'ok', ok: true });
  });

  // Server-side logger for client ErrorBoundary failures (no sensitive data echoed back)
  app.post('/api/client-error', (req: Request, res: Response) => {
    const ip = getClientIp(req);
    if (!clientErrorLimiter.check(`err:${ip}`).allowed) {
      res.status(429).json({ ok: false });
      return;
    }
    const parsed = clientErrorSchema.safeParse(req.body);
    if (parsed.success) {
      console.error('[Masar client-error]', {
        route: parsed.data.route ?? 'unknown',
        message: parsed.data.message,
      });
    }
    res.status(204).end();
  });

  app.get('/api/public/bootstrap', (_req, res) => {
    const state = store.getState();
    const sortedChapters = [...state.storyChapters].sort((a, b) => a.orderIndex - b.orderIndex);
    const sortedDrops = [...state.drops].sort((a, b) => a.sortOrder - b.sortOrder);
    const sortedProducts = [...state.products].sort((a, b) => a.sortOrder - b.sortOrder);
    res.json({
      brand: {
        name: 'مسار',
        slogan: 'كل درب… مسار',
        whatsappPhone: getWhatsAppNumber(),
        turnstileEnabled: Boolean(process.env.TURNSTILE_SECRET_KEY),
      },
      storyChapters: sortedChapters,
      drops: sortedDrops,
      products: sortedProducts,
      wilayas: ALGERIAN_WILAYAS,
    });
  });

  app.get('/api/public/wilayas', (_req, res) => {
    res.json({ wilayas: ALGERIAN_WILAYAS });
  });

  // Safe public serving of uploaded images with path confinement
  app.get('/api/media/:filename', (req: Request, res: Response) => {
    const filename = req.params.filename;
    if (!/^[a-f0-9-]+\.(jpg|png|webp|gif)$/i.test(filename)) {
      res.status(400).json({ error: 'اسم الملف غير صالح.' });
      return;
    }
    const resolved = path.resolve(UPLOAD_DIR, filename);
    if (!resolved.startsWith(UPLOAD_DIR + path.sep)) {
      res.status(403).json({ error: 'مسار غير مسموح.' });
      return;
    }
    if (!fs.existsSync(resolved)) {
      res.status(404).json({ error: 'الملف غير موجود.' });
      return;
    }
    const ext = path.extname(resolved).toLowerCase();
    const mimeMap: Record<string, string> = {
      '.jpg': 'image/jpeg',
      '.png': 'image/png',
      '.webp': 'image/webp',
      '.gif': 'image/gif',
    };
    res.setHeader('Content-Type', mimeMap[ext] ?? 'application/octet-stream');
    res.setHeader('Content-Disposition', 'inline');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(resolved);
  });

  // Single-piece Cash On Delivery Order creation (all pricing & stock enforced on server)
  app.post('/api/orders', async (req: Request, res: Response) => {
    if (!verifyCsrfOrigin(req)) {
      res.status(403).json({ error: 'طلب غير موثوق المصدر.' });
      return;
    }
    const ip = getClientIp(req);
    const rate = orderLimiter.check(`order:${ip}`);
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      res.status(429).json({
        error: `تم إرسال عدة طلبات مؤخراً، يرجى المحاولة بعد ${rate.retryAfterSec} ثانية.`,
      });
      return;
    }

    const parsed = orderCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: formatZodError(parsed.error.issues) });
      return;
    }

    const data = parsed.data;

    // Silent honeypot rejection for automated bots
    if (data.website && data.website.trim().length > 0) {
      res.status(400).json({ error: 'تعذر معالجة الطلب، يرجى التحقق من البيانات.' });
      return;
    }

    const turnstileValid = await verifyTurnstileIfConfigured(data.turnstileToken, ip);
    if (!turnstileValid) {
      res.status(400).json({ error: 'فشل التحقق الأمني، يرجى إعادة المحاولة.' });
      return;
    }

    const state = store.getState();
    const product = state.products.find((p) => p.id === data.productId);
    if (!product) {
      res.status(404).json({ error: 'القطعة المطلوبة غير موجودة.' });
      return;
    }

    const drop = state.drops.find((d) => d.id === product.dropId);
    if (!drop) {
      res.status(404).json({ error: 'الإصدار المرتبط بالقطعة غير متوفر.' });
      return;
    }

    if (drop.status === 'sold_out') {
      res.status(409).json({ error: 'هذا الإصدار قد نفدت كميته بالكامل.' });
      return;
    }

    if (drop.status === 'coming_soon') {
      res.status(409).json({ error: 'هذا الإصدار قريب الإطلاق ولم يُفتح باب الطلب بعد.' });
      return;
    }

    const wilaya = getWilayaByCode(data.wilayaCode);
    if (!wilaya) {
      res.status(400).json({ error: 'الولاية المختارة غير صالحة.' });
      return;
    }

    // Enforce available stock for requested size
    const availableStock = product.stock[data.size] ?? 0;
    if (availableStock <= 0) {
      res.status(409).json({ error: `عذراً، المقاس ${data.size} غير متوفر حالياً لهذه القطعة.` });
      return;
    }

    // Abuse/duplicate check: same phone + same product within 10 minutes
    const tenMinutesAgo = Date.now() - 10 * 60 * 1000;
    const duplicateOrder = state.orders.find(
      (o) =>
        o.phone === data.phone &&
        o.productId === product.id &&
        o.status !== 'cancelled' &&
        new Date(o.createdAt).getTime() >= tenMinutesAgo,
    );
    if (duplicateOrder) {
      res.status(409).json({
        error: `لديك طلب مسجل لنفس القطعة برقم ${duplicateOrder.orderNumber}. يمكنك التواصل معنا عبر واتساب لأي تعديل.`,
      });
      return;
    }

    // Server-authoritative single piece & totals (never trust client quantity or price)
    const unitPriceDzd = product.priceDzd;
    const shippingFeeDzd = wilaya.shippingFeeDzd;
    const totalDzd = unitPriceDzd + shippingFeeDzd;

    state.orderSeq += 1;
    const orderNumber = `MSR-${state.orderSeq}`;
    const nowIso = new Date().toISOString();

    const newOrder: OrderData = {
      id: `ord-${crypto.randomUUID()}`,
      orderNumber,
      customerName: data.customerName,
      phone: data.phone,
      wilayaCode: wilaya.code,
      wilayaName: wilaya.nameAr,
      address: data.address,
      productId: product.id,
      productName: product.name,
      dropName: drop.fullTitle,
      size: data.size,
      quantity: 1, // Strictly ONE piece per order
      unitPriceDzd,
      shippingFeeDzd,
      totalDzd,
      paymentMethod: 'COD',
      status: 'new',
      ipHash: hashIp(ip),
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    // Atomic in-memory decrement + file persistence
    product.stock[data.size] = Math.max(0, availableStock - 1);
    state.orders.unshift(newOrder);
    store.addAudit({
      actorName: 'العميل',
      action: 'ORDER_CREATED',
      entity: 'ORDER',
      entityId: newOrder.id,
      summary: `طلب جديد ${orderNumber} — ${product.name} (${data.size}) إلى ${wilaya.nameAr}`,
    });

    // Return clean confirmation receipt without internal ipHash
    const { ipHash: _omitted, ...publicOrder } = newOrder;
    res.status(201).json({
      order: publicOrder,
      whatsappPhone: getWhatsAppNumber(),
    });
  });

  // Safe order status tracker (requires order number + last 4 digits of phone)
  app.get('/api/orders/track', (req: Request, res: Response) => {
    const orderNumber = String(req.query.orderNumber ?? '').trim().toUpperCase();
    const phoneLast4 = String(req.query.phoneLast4 ?? '').trim();
    if (!/^MSR-\d{4,}$/.test(orderNumber) || !/^\d{4}$/.test(phoneLast4)) {
      res.status(400).json({ error: 'يرجى إدخال رقم الطلب وآخر 4 أرقام من الهاتف.' });
      return;
    }
    const order = store
      .getState()
      .orders.find(
        (o) => o.orderNumber === orderNumber && o.phone.endsWith(phoneLast4),
      );
    if (!order) {
      res.status(404).json({ error: 'لم يتم العثور على طلب مطابق لهذه البيانات.' });
      return;
    }
    res.json({
      order: {
        orderNumber: order.orderNumber,
        productName: order.productName,
        dropName: order.dropName,
        size: order.size,
        wilayaName: order.wilayaName,
        totalDzd: order.totalDzd,
        status: order.status,
        createdAt: order.createdAt,
      },
    });
  });

  // ===========================================================================
  // ADMIN AUTH & FIRST-RUN CLAIM ROUTES
  // ===========================================================================

  app.get('/api/admin/auth/status', (req: Request, res: Response) => {
    const state = store.getState();
    const envOverride = getEnvAdminOverride();
    const setupRequired = !envOverride && !state.admin;
    const rawToken = extractSessionToken(req);
    let session: ActiveSession | null = null;
    if (rawToken) {
      session = store.getSession(hashToken(rawToken));
    }
    res.json({
      setupRequired,
      authenticated: Boolean(session),
      csrfToken: session?.csrfToken ?? null,
      admin: session
        ? {
            id: session.adminId,
            email: session.adminEmail,
            name: session.adminName,
            role: session.role,
            totpEnabled: Boolean(state.admin?.totpEnabled),
          }
        : null,
    });
  });

  // One-time first-run admin setup (locks permanently once claimed or when ADMIN_PASSWORD is set)
  app.post('/api/admin/auth/setup', (req: Request, res: Response) => {
    if (!verifyCsrfOrigin(req)) {
      res.status(403).json({ error: 'طلب غير موثوق المصدر.' });
      return;
    }
    const envOverride = getEnvAdminOverride();
    const state = store.getState();
    if (envOverride || state.admin) {
      res.status(409).json({ error: 'تم إعداد حساب المدير مسبقاً، يرجى تسجيل الدخول.' });
      return;
    }
    const parsed = adminSetupSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: formatZodError(parsed.error.issues) });
      return;
    }
    const nowIso = new Date().toISOString();
    const admin = {
      id: `admin-${crypto.randomUUID()}`,
      email: parsed.data.email.toLowerCase(),
      name: parsed.data.name,
      role: 'SUPER_ADMIN' as const,
      passwordHash: hashPassword(parsed.data.password),
      totpEnabled: false,
      totpSecret: null,
      failedLoginAttempts: 0,
      lockedUntil: null,
      lastLoginAt: nowIso,
    };
    state.admin = admin;
    const rawToken = generateSessionToken();
    const csrfToken = generateCsrfToken();
    store.createSession({
      tokenHash: hashToken(rawToken),
      csrfToken,
      adminId: admin.id,
      adminEmail: admin.email,
      adminName: admin.name,
      role: admin.role,
      ipHash: hashIp(getClientIp(req)),
      userAgent: typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : undefined,
    });
    setSessionCookie(req, res, rawToken, SESSION_TTL_SECONDS);
    store.addAudit({
      actorName: admin.name,
      action: 'ADMIN_SETUP',
      entity: 'ADMIN',
      entityId: admin.id,
      summary: 'تم إنشاء حساب المدير الأول بنجاح.',
    });
    res.status(201).json({
      token: rawToken,
      csrfToken,
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
        totpEnabled: false,
      },
    });
  });

  app.post('/api/admin/auth/login', (req: Request, res: Response) => {
    if (!verifyCsrfOrigin(req)) {
      res.status(403).json({ error: 'طلب غير موثوق المصدر.' });
      return;
    }
    const ip = getClientIp(req);
    const rate = loginLimiter.check(`login:${ip}`);
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      res.status(429).json({ error: 'تم تجاوز محاولات تسجيل الدخول، يرجى الانتظار قليلاً.' });
      return;
    }

    const parsed = adminLoginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: formatZodError(parsed.error.issues) });
      return;
    }

    const state = store.getState();
    const envOverride = getEnvAdminOverride();
    const inputEmail = parsed.data.email.toLowerCase();

    if (envOverride) {
      const emailOk = inputEmail === envOverride.email;
      const expectedBuf = Buffer.from(envOverride.password);
      const actualBuf = Buffer.from(parsed.data.password);
      const passwordOk =
        expectedBuf.length === actualBuf.length &&
        crypto.timingSafeEqual(expectedBuf, actualBuf);
      if (!emailOk || !passwordOk) {
        res.status(401).json({ error: 'بيانات الدخول غير صحيحة.' });
        return;
      }
      // If TOTP is enabled on the stored admin record, require it too
      if (state.admin?.totpEnabled && state.admin.totpSecret) {
        if (!parsed.data.totpCode) {
          res.status(401).json({ error: 'يرجى إدخال رمز التحقق الثنائي (2FA).', requiresTotp: true });
          return;
        }
        if (!verifyTotpCode(state.admin.totpSecret, parsed.data.totpCode)) {
          res.status(401).json({ error: 'رمز التحقق الثنائي غير صحيح.', requiresTotp: true });
          return;
        }
      }
      const adminId = state.admin?.id ?? 'env-super-admin';
      const adminName = state.admin?.name ?? 'مدير مسار';
      const rawToken = generateSessionToken();
      const csrfToken = generateCsrfToken();
      store.createSession({
        tokenHash: hashToken(rawToken),
        csrfToken,
        adminId,
        adminEmail: envOverride.email,
        adminName,
        role: 'SUPER_ADMIN',
        ipHash: hashIp(ip),
        userAgent: typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : undefined,
      });
      setSessionCookie(req, res, rawToken, SESSION_TTL_SECONDS);
      store.addAudit({
        actorName: adminName,
        action: 'ADMIN_LOGIN',
        entity: 'AUTH',
        summary: 'تسجيل دخول المدير إلى لوحة التحكم.',
      });
      res.json({
        token: rawToken,
        csrfToken,
        admin: {
          id: adminId,
          email: envOverride.email,
          name: adminName,
          role: 'SUPER_ADMIN',
          totpEnabled: Boolean(state.admin?.totpEnabled),
        },
      });
      return;
    }

    const admin = state.admin;
    if (!admin) {
      res.status(400).json({ error: 'يرجى إتمام إعداد حساب المدير الأول أولاً.' });
      return;
    }

    // Account lockout check
    if (admin.lockedUntil && new Date(admin.lockedUntil).getTime() > Date.now()) {
      res.status(423).json({
        error: 'تم قفل الحساب مؤقتاً بسبب محاولات دخول متكررة. حاول بعد 15 دقيقة.',
      });
      return;
    }

    const validEmail = inputEmail === admin.email;
    const validPass = verifyPassword(parsed.data.password, admin.passwordHash);
    if (!validEmail || !validPass) {
      admin.failedLoginAttempts += 1;
      if (admin.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
        admin.lockedUntil = new Date(Date.now() + LOCKOUT_MS).toISOString();
        store.addAudit({
          actorName: 'النظام',
          action: 'ACCOUNT_LOCKED',
          entity: 'AUTH',
          entityId: admin.id,
          summary: 'تم قفل حساب المدير مؤقتاً بعد 5 محاولات دخول خاطئة.',
        });
      } else {
        store.save();
      }
      res.status(401).json({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' });
      return;
    }

    // Optional TOTP 2FA verification
    if (admin.totpEnabled && admin.totpSecret) {
      if (!parsed.data.totpCode) {
        res.status(401).json({ error: 'أدخل رمز التحقق الثنائي (6 أرقام).', requiresTotp: true });
        return;
      }
      if (!verifyTotpCode(admin.totpSecret, parsed.data.totpCode)) {
        res.status(401).json({ error: 'رمز التحقق الثنائي غير صحيح.', requiresTotp: true });
        return;
      }
    }

    admin.failedLoginAttempts = 0;
    admin.lockedUntil = null;
    admin.lastLoginAt = new Date().toISOString();

    // Rotate session token on every successful login
    const rawToken = generateSessionToken();
    const csrfToken = generateCsrfToken();
    store.createSession({
      tokenHash: hashToken(rawToken),
      csrfToken,
      adminId: admin.id,
      adminEmail: admin.email,
      adminName: admin.name,
      role: admin.role,
    });
    setSessionCookie(req, res, rawToken, SESSION_TTL_SECONDS);
    store.addAudit({
      actorName: admin.name,
      action: 'ADMIN_LOGIN',
      entity: 'AUTH',
      entityId: admin.id,
      summary: 'تسجيل دخول ناجح إلى لوحة الإدارة.',
    });
    res.json({
      token: rawToken,
      csrfToken,
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
        totpEnabled: admin.totpEnabled,
      },
    });
  });

  app.post('/api/admin/auth/logout', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    if (req.rawSessionToken) {
      store.revokeSession(hashToken(req.rawSessionToken));
    }
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  // ===========================================================================
  // PROTECTED ADMIN API ROUTES (RBAC + CSRF + AUDIT LOGS)
  // ===========================================================================

  app.get('/api/admin/dashboard', requireAdmin, (_req: AuthenticatedRequest, res: Response) => {
    const state = store.getState();
    const orders = state.orders.map(({ ipHash: _omitted, ...safe }) => safe);
    const totalRevenue = orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((acc, o) => acc + o.totalDzd, 0);
    const newOrdersCount = orders.filter((o) => o.status === 'new').length;
    const lowStockCount = state.products.reduce((acc, p) => {
      const lowSizes = Object.values(p.stock).filter((qty) => qty > 0 && qty <= 2).length;
      return acc + lowSizes;
    }, 0);

    res.json({
      stats: {
        totalOrders: orders.length,
        newOrdersCount,
        totalRevenue,
        dropsCount: state.drops.length,
        productsCount: state.products.length,
        lowStockCount,
      },
      storyChapters: [...state.storyChapters].sort((a, b) => a.orderIndex - b.orderIndex),
      drops: [...state.drops].sort((a, b) => a.sortOrder - b.sortOrder),
      products: [...state.products].sort((a, b) => a.sortOrder - b.sortOrder),
      orders,
      auditLogs: state.auditLogs.slice(0, 60),
      totpEnabled: Boolean(state.admin?.totpEnabled),
    });
  });

  // Story chapter update
  app.put('/api/admin/story/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const parsed = storyChapterUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: formatZodError(parsed.error.issues) });
      return;
    }
    const state = store.getState();
    const chapter = state.storyChapters.find((c) => c.id === req.params.id);
    if (!chapter) {
      res.status(404).json({ error: 'الفصل غير موجود.' });
      return;
    }
    Object.assign(chapter, parsed.data);
    store.addAudit({
      actorName: req.adminSession!.adminName,
      action: 'STORY_UPDATED',
      entity: 'STORY_CHAPTER',
      entityId: chapter.id,
      summary: `تعديل فصل القصة: ${chapter.title}`,
    });
    res.json({ chapter });
  });

  // Drops CRUD
  app.post('/api/admin/drops', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const parsed = dropCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: formatZodError(parsed.error.issues) });
      return;
    }
    const state = store.getState();
    if (state.drops.some((d) => d.slug === parsed.data.slug)) {
      res.status(409).json({ error: 'هذا المعرّف (slug) مستخدم لإصدار آخر.' });
      return;
    }
    const newDrop = {
      id: `drop-${crypto.randomUUID().slice(0, 8)}`,
      ...parsed.data,
      launchDate: parsed.data.launchDate || null,
      sortOrder: state.drops.length + 1,
      lookbook: parsed.data.lookbook.length ? parsed.data.lookbook : [parsed.data.coverUrl],
    };
    state.drops.push(newDrop);
    store.addAudit({
      actorName: req.adminSession!.adminName,
      action: 'DROP_CREATED',
      entity: 'DROP',
      entityId: newDrop.id,
      summary: `إضافة إصدار جديد: ${newDrop.fullTitle}`,
    });
    res.status(201).json({ drop: newDrop });
  });

  app.put('/api/admin/drops/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const parsed = dropUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: formatZodError(parsed.error.issues) });
      return;
    }
    const state = store.getState();
    const drop = state.drops.find((d) => d.id === req.params.id);
    if (!drop) {
      res.status(404).json({ error: 'الإصدار غير موجود.' });
      return;
    }
    if (parsed.data.slug && parsed.data.slug !== drop.slug) {
      if (state.drops.some((d) => d.slug === parsed.data.slug)) {
        res.status(409).json({ error: 'هذا المعرّف (slug) مستخدم بالفعل.' });
        return;
      }
    }
    Object.assign(drop, {
      ...parsed.data,
      launchDate: parsed.data.launchDate !== undefined ? parsed.data.launchDate || null : drop.launchDate,
    });
    store.addAudit({
      actorName: req.adminSession!.adminName,
      action: 'DROP_UPDATED',
      entity: 'DROP',
      entityId: drop.id,
      summary: `تحديث إصدار ${drop.fullTitle} وثيم الألوان.`,
    });
    res.json({ drop });
  });

  app.delete('/api/admin/drops/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const state = store.getState();
    const idx = state.drops.findIndex((d) => d.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'الإصدار غير موجود.' });
      return;
    }
    const [removed] = state.drops.splice(idx, 1);
    state.products = state.products.filter((p) => p.dropId !== removed.id);
    store.addAudit({
      actorName: req.adminSession!.adminName,
      action: 'DROP_DELETED',
      entity: 'DROP',
      entityId: removed.id,
      summary: `حذف الإصدار: ${removed.fullTitle}`,
    });
    res.json({ ok: true });
  });

  // Products CRUD
  app.post('/api/admin/products', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const parsed = productCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: formatZodError(parsed.error.issues) });
      return;
    }
    const state = store.getState();
    if (!state.drops.some((d) => d.id === parsed.data.dropId)) {
      res.status(400).json({ error: 'الإصدار المختار غير موجود.' });
      return;
    }
    if (state.products.some((p) => p.slug === parsed.data.slug)) {
      res.status(409).json({ error: 'معرّف المنتج مستخدم بالفعل.' });
      return;
    }
    const newProduct = {
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      ...parsed.data,
      sortOrder: state.products.length + 1,
    };
    state.products.push(newProduct);
    store.addAudit({
      actorName: req.adminSession!.adminName,
      action: 'PRODUCT_CREATED',
      entity: 'PRODUCT',
      entityId: newProduct.id,
      summary: `إضافة منتج: ${newProduct.name} (${newProduct.priceDzd} د.ج)`,
    });
    res.status(201).json({ product: newProduct });
  });

  app.put('/api/admin/products/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const parsed = productUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: formatZodError(parsed.error.issues) });
      return;
    }
    const state = store.getState();
    const product = state.products.find((p) => p.id === req.params.id);
    if (!product) {
      res.status(404).json({ error: 'المنتج غير موجود.' });
      return;
    }
    if (parsed.data.dropId && !state.drops.some((d) => d.id === parsed.data.dropId)) {
      res.status(400).json({ error: 'الإصدار المختار غير موجود.' });
      return;
    }
    Object.assign(product, parsed.data);
    store.addAudit({
      actorName: req.adminSession!.adminName,
      action: 'PRODUCT_UPDATED',
      entity: 'PRODUCT',
      entityId: product.id,
      summary: `تعديل منتج: ${product.name}`,
    });
    res.json({ product });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const state = store.getState();
    const idx = state.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'المنتج غير موجود.' });
      return;
    }
    const [removed] = state.products.splice(idx, 1);
    store.addAudit({
      actorName: req.adminSession!.adminName,
      action: 'PRODUCT_DELETED',
      entity: 'PRODUCT',
      entityId: removed.id,
      summary: `حذف منتج: ${removed.name}`,
    });
    res.json({ ok: true });
  });

  // Orders management
  app.patch('/api/admin/orders/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const parsed = orderStatusUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: formatZodError(parsed.error.issues) });
      return;
    }
    const state = store.getState();
    const order = state.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'الطلب غير موجود.' });
      return;
    }
    const prevStatus: OrderStatus = order.status;
    order.status = parsed.data.status;
    if (parsed.data.notes !== undefined) order.notes = parsed.data.notes;
    order.updatedAt = new Date().toISOString();

    // Restore 1 unit of stock if transitioning into cancelled from non-cancelled
    if (prevStatus !== 'cancelled' && parsed.data.status === 'cancelled') {
      const product = state.products.find((p) => p.id === order.productId);
      if (product) {
        product.stock[order.size] = (product.stock[order.size] ?? 0) + 1;
      }
    }

    store.addAudit({
      actorName: req.adminSession!.adminName,
      action: 'ORDER_STATUS_CHANGED',
      entity: 'ORDER',
      entityId: order.id,
      summary: `تغيير حالة الطلب ${order.orderNumber} من ${prevStatus} إلى ${order.status}`,
    });

    const { ipHash: _omitted, ...safeOrder } = order;
    res.json({ order: safeOrder });
  });

  // Formula-safe CSV export
  app.get('/api/admin/orders/export', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const statusFilter = String(req.query.status ?? '').trim();
    const state = store.getState();
    const filtered = state.orders.filter((o) =>
      statusFilter && statusFilter !== 'all' ? o.status === statusFilter : true,
    );
    const header = [
      'رقم الطلب',
      'العميل',
      'الهاتف',
      'الولاية',
      'العنوان',
      'الإصدار',
      'القطعة',
      'المقاس',
      'الكمية',
      'سعر القطعة',
      'التوصيل',
      'المجموع',
      'الحالة',
      'التاريخ',
    ]
      .map(escapeCsvCell)
      .join(',');

    const rows = filtered.map((o) =>
      [
        o.orderNumber,
        o.customerName,
        o.phone,
        `${o.wilayaCode} - ${o.wilayaName}`,
        o.address,
        o.dropName,
        o.productName,
        o.size,
        o.quantity,
        o.unitPriceDzd,
        o.shippingFeeDzd,
        o.totalDzd,
        o.status,
        o.createdAt,
      ]
        .map(escapeCsvCell)
        .join(','),
    );

    store.addAudit({
      actorName: req.adminSession!.adminName,
      action: 'ORDERS_EXPORTED',
      entity: 'ORDER',
      summary: `تصدير ${filtered.length} طلب بصيغة CSV.`,
    });

    const bom = '\uFEFF';
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="masar-orders.csv"');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(bom + [header, ...rows].join('\n'));
  });

  // Secure image upload (magic-byte signature verification, max 4MB, UUID rename)
  app.post('/api/admin/upload', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const parsed = mediaUploadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: formatZodError(parsed.error.issues) });
      return;
    }
    const base64Clean = parsed.data.dataBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
    let buffer: Buffer;
    try {
      buffer = Buffer.from(base64Clean, 'base64');
    } catch {
      res.status(400).json({ error: 'بيانات الصورة غير صالحة.' });
      return;
    }
    if (buffer.length > 4 * 1024 * 1024) {
      res.status(413).json({ error: 'الحد الأقصى لحجم الصورة هو 4 ميجابايت.' });
      return;
    }
    const verified = detectImageSignature(buffer);
    if (!verified) {
      res.status(400).json({
        error: 'نوع الملف غير مدعوم. يُقبل فقط JPG أو PNG أو WebP أو GIF بعد فحص التوقيع الحقيقي للملف.',
      });
      return;
    }
    const safeName = `${crypto.randomUUID()}.${verified.ext}`;
    const destPath = path.resolve(UPLOAD_DIR, safeName);
    if (!destPath.startsWith(UPLOAD_DIR + path.sep)) {
      res.status(400).json({ error: 'مسار حفظ غير صالح.' });
      return;
    }
    fs.writeFileSync(destPath, buffer);
    const url = `/api/media/${safeName}`;
    store.addAudit({
      actorName: req.adminSession!.adminName,
      action: 'MEDIA_UPLOADED',
      entity: 'MEDIA',
      summary: `رفع صورة آمنة (${verified.mime} — ${Math.round(buffer.length / 1024)} KB).`,
    });
    res.status(201).json({ url, mime: verified.mime, sizeBytes: buffer.length });
  });

  // Optional TOTP 2FA setup / verify / disable
  app.post('/api/admin/security/totp/init', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const state = store.getState();
    if (!state.admin) {
      res.status(400).json({ error: 'تفعيل 2FA يتطلب حساب مدير محفوظ.' });
      return;
    }
    const secret = generateTotpSecret();
    state.admin.totpSecret = secret;
    state.admin.totpEnabled = false;
    store.save();
    const label = encodeURIComponent(`Masar:${state.admin.email}`);
    const otpauthUrl = `otpauth://totp/${label}?secret=${secret}&issuer=Masar`;
    res.json({ secret, otpauthUrl });
  });

  app.post('/api/admin/security/totp/enable', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const parsed = totpVerifySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: formatZodError(parsed.error.issues) });
      return;
    }
    const state = store.getState();
    if (!state.admin?.totpSecret) {
      res.status(400).json({ error: 'ابدأ إعداد رمز 2FA أولاً.' });
      return;
    }
    if (!verifyTotpCode(state.admin.totpSecret, parsed.data.code)) {
      res.status(400).json({ error: 'الرمز غير صحيح، تأكد من تطبيق المصادقة.' });
      return;
    }
    state.admin.totpEnabled = true;
    store.addAudit({
      actorName: req.adminSession!.adminName,
      action: 'TOTP_ENABLED',
      entity: 'SECURITY',
      summary: 'تم تفعيل المصادقة الثنائية (TOTP 2FA).',
    });
    res.json({ ok: true, totpEnabled: true });
  });

  app.post('/api/admin/security/totp/disable', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const state = store.getState();
    if (!state.admin) {
      res.status(400).json({ error: 'لا يوجد حساب محفوظ.' });
      return;
    }
    state.admin.totpEnabled = false;
    state.admin.totpSecret = null;
    store.addAudit({
      actorName: req.adminSession!.adminName,
      action: 'TOTP_DISABLED',
      entity: 'SECURITY',
      summary: 'تم تعطيل المصادقة الثنائية.',
    });
    res.json({ ok: true, totpEnabled: false });
  });

  // ===========================================================================
  // VITE MIDDLEWARE (DEV) / STATIC DIST (PROD)
  // ===========================================================================

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // Centralized sanitized error handler
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[server] Unexpected error:', err.message);
    res.status(500).json({ error: 'حدث خطأ غير متوقع، يرجى المحاولة لاحقاً.' });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Masar] Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[Masar] Failed to start server:', err);
  process.exit(1);
});
