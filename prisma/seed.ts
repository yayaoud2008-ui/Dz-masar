/**
 * Masar (مسار) — Idempotent Production Seed Script
 *
 * Run with:
 *   npm run db:seed   (requires DATABASE_URL, DIRECT_URL, ADMIN_EMAIL, ADMIN_PASSWORD)
 *
 * Uses @node-rs/argon2 (argon2id) — Vercel serverless compatible (no native node-gyp build).
 */
import { hash } from '@node-rs/argon2';
import { PrismaClient, DropStatus, SizeCode } from '@prisma/client';
import { createSeedData } from '../server/seedData.ts';
import { ALGERIAN_WILAYAS } from '../server/wilayas.ts';

const prisma = new PrismaClient();

const DROP_STATUS_MAP: Record<string, DropStatus> = {
  available: DropStatus.AVAILABLE,
  limited: DropStatus.LIMITED,
  sold_out: DropStatus.SOLD_OUT,
  coming_soon: DropStatus.COMING_SOON,
};

async function main(): Promise<void> {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD?.trim();

  if (!adminEmail || !adminPassword) {
    throw new Error(
      'Missing required seed environment variables: ADMIN_EMAIL and ADMIN_PASSWORD must be set.',
    );
  }
  if (adminPassword.length < 10) {
    throw new Error('ADMIN_PASSWORD must be at least 10 characters long.');
  }

  // 1. Seed initial Admin account (argon2id)
  const passwordHash = await hash(adminPassword, {
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });

  await prisma.admin.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: 'مدير مسار',
      passwordHash,
    },
  });

  // 2. Seed all 58 Algerian Wilayas
  for (const wilaya of ALGERIAN_WILAYAS) {
    await prisma.wilaya.upsert({
      where: { code: wilaya.code },
      update: {
        nameAr: wilaya.nameAr,
        nameFr: wilaya.nameFr,
        shippingFee: wilaya.shippingFeeDzd,
      },
      create: {
        code: wilaya.code,
        nameAr: wilaya.nameAr,
        nameFr: wilaya.nameFr,
        shippingFee: wilaya.shippingFeeDzd,
      },
    });
  }

  const seed = createSeedData();

  // 3. Seed Story Chapters
  for (const ch of seed.storyChapters) {
    await prisma.storyChapter.upsert({
      where: { slug: ch.slug },
      update: {},
      create: {
        slug: ch.slug,
        chapterNum: ch.chapterNum,
        title: ch.title,
        subtitle: ch.subtitle,
        body: ch.body,
        mediaUrl: ch.mediaUrl,
        mediaType: ch.mediaType,
        posterUrl: ch.posterUrl ?? null,
        location: ch.location ?? null,
        sortOrder: ch.orderIndex,
      },
    });
  }

  // 4. Seed Drops and map slug -> DB id
  const dropIdBySeedId = new Map<string, string>();
  for (const drop of seed.drops) {
    const dbDrop = await prisma.drop.upsert({
      where: { slug: drop.slug },
      update: {},
      create: {
        slug: drop.slug,
        name: drop.name,
        fullTitle: drop.fullTitle,
        tagline: drop.tagline,
        story: drop.story,
        coverUrl: drop.coverUrl,
        coverType: drop.coverType,
        posterUrl: drop.posterUrl ?? null,
        status: DROP_STATUS_MAP[drop.status] ?? DropStatus.AVAILABLE,
        launchAt: drop.launchDate ? new Date(drop.launchDate) : null,
        primaryColor: drop.primaryColor,
        secondaryColor: drop.secondaryColor,
        bgColor: drop.bgColor,
        textColor: drop.textColor,
        pattern: drop.svgPattern,
        location: drop.location,
        lookbook: drop.lookbook,
        sortOrder: drop.sortOrder,
      },
    });
    dropIdBySeedId.set(drop.id, dbDrop.id);
  }

  // 5. Seed Products + ProductSize inventory
  for (const prod of seed.products) {
    const dbDropId = dropIdBySeedId.get(prod.dropId);
    if (!dbDropId) continue;

    const dbProd = await prisma.product.upsert({
      where: { slug: prod.slug },
      update: {},
      create: {
        dropId: dbDropId,
        slug: prod.slug,
        name: prod.name,
        category: prod.category,
        description: prod.description,
        fabricDetails: prod.fabricDetails,
        fitNote: prod.fitNote,
        price: prod.priceDzd,
        images: [prod.imageUrl, prod.hoverImageUrl],
        isLimited: prod.isLimited,
        active: true,
        sortOrder: prod.sortOrder,
      },
    });

    for (const size of ['S', 'M', 'L', 'XL'] as SizeCode[]) {
      await prisma.productSize.upsert({
        where: { productId_size: { productId: dbProd.id, size } },
        update: {},
        create: {
          productId: dbProd.id,
          size,
          stock: prod.stock[size] ?? 0,
        },
      });
    }
  }

  await prisma.auditLog.create({
    data: {
      actorName: 'النظام',
      action: 'SEED_INIT',
      entity: 'STORE',
      summary: 'Seeded initial admin, 58 wilayas, story chapters, 5 drops, and products.',
    },
  });

  console.log('[Masar seed] Completed successfully.');
}

main()
  .catch((err) => {
    console.error('[Masar seed] Failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
