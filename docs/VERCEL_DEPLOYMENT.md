# دليل النشر على Vercel (Next.js 15 + Neon/Supabase + Upstash + Vercel Blob)

هذا الملف يوثّق خطوات نقل مشروع **مسار (Masar)** إلى بنية **Vercel Serverless** الكاملة باستخدام ملفات `prisma/schema.prisma` و `prisma/seed.ts` و `.env.example` المرفقة بالفعل في المستودع.

> **ملاحظة حول بيئة المعاينة الحالية**: تعمل المعاينة المباشرة في AI Studio على **React + Vite + Express** (لأن تفعيل Cloud SQL تم تخطيه) وتدعم بالفعل جميع الواجهات والصفحات والـ API والتحقق والأمان وتجربة الطلب الكاملة على المنفذ `3000`.

---

## 1. الحزم المطلوبة عند الترحيل إلى Next.js 15 على Vercel

```bash
npm install next@15 @prisma/client @node-rs/argon2 @upstash/redis @upstash/ratelimit @vercel/blob zod framer-motion lucide-react
npm install -D prisma tsx
```

> استخدم **`@node-rs/argon2`** حصراً بدلاً من `argon2` لأن الحزمة الأصلية تتطلب بناءً محلياً يفشل في بيئة Vercel Serverless.

---

## 2. سكربتات `package.json` الخاصة بـ Vercel

```json
{
  "scripts": {
    "build": "prisma generate && prisma migrate deploy && next build",
    "postinstall": "prisma generate",
    "db:seed": "prisma db seed"
  },
  "prisma": {
    "seed": "tsx prisma/seed.ts"
  }
}
```

---

## 3. متغيرات البيئة المطلوبة في Vercel

انسخ المفاتيح من `.env.example` وأضفها في **Vercel → Project Settings → Environment Variables**:

- `DATABASE_URL` — رابط الاتصال المجمّع (Pooled) من Neon أو Supabase (`?pgbouncer=true`).
- `DIRECT_URL` — رابط الاتصال المباشر المستخدم في `prisma migrate deploy`.
- `SESSION_SECRET` — نص عشوائي طويل (32 حرفاً فأكثر).
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — لإنشاء المدير الأول عبر `npm run db:seed` فقط.
- `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` — لتحديد معدل الطلبات الموزّع.
- `TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` — لحماية نموذج الطلب عبر Cloudflare Turnstile.
- `BLOB_READ_WRITE_TOKEN` — لرفع الصور إلى **Vercel Blob** (تجنّب الكتابة على القرص المحلي في Vercel).
- `NEXT_PUBLIC_WHATSAPP_NUMBER` / `NEXT_PUBLIC_SITE_URL` — متغيرات عامة مسموح وصولها للمتصفح فقط.

---

## 4. ملفات النواة المقترحة في Next.js 15 App Router

### `src/lib/db.ts` (Prisma Singleton for Serverless)
```ts
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db;
```

### `src/lib/ratelimit.ts` (Upstash Redis Serverless Rate Limiting)
```ts
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const redis = Redis.fromEnv();

export const orderRatelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(8, '10 m'),
  prefix: 'masar:order',
});

export const loginRatelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, '15 m'),
  prefix: 'masar:login',
});
```

### `src/lib/upload.ts` (Vercel Blob Upload with Magic Byte Check)
```ts
import { put } from '@vercel/blob';
import crypto from 'node:crypto';
import { detectImageSignature } from '@/server/security';

export async function uploadVerifiedImage(buffer: Buffer) {
  if (buffer.length > 4 * 1024 * 1024) {
    throw new Error('الحد الأقصى لحجم الصورة 4 ميجابايت');
  }
  const sig = detectImageSignature(buffer);
  if (!sig) throw new Error('نوع الملف غير مدعوم');

  const blob = await put(`masar/${crypto.randomUUID()}.${sig.ext}`, buffer, {
    access: 'public',
    contentType: sig.mime,
  });
  return blob.url;
}
```

### `src/app/api/health/route.ts`
```ts
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await db.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: 'ok' }, { status: 200 });
  } catch (err) {
    console.error('[health] DB check failed:', err);
    return NextResponse.json({ status: 'fail' }, { status: 503 });
  }
}
```

---

## 5. الترتيب السريع لإطلاق النسخة على Vercel

1. أنشئ قاعدة بيانات **Neon** أو **Supabase** وأضف `DATABASE_URL` و `DIRECT_URL`.
2. أنشئ قاعدة **Upstash Redis** ومخزن **Vercel Blob** ومفاتيح **Cloudflare Turnstile**.
3. نفّذ الهجرة والبذور:
   ```bash
   npx prisma migrate deploy
   npm run db:seed
   ```
4. انشر المشروع على Vercel وراقب `/api/health` للتأكد من `{"status":"ok"}`.
