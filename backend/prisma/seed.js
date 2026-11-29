// Creates the first admin account and the starting categories.
// Safe to run more than once: existing records are left unchanged.
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const categories = [
  { slug: 'ellen-g-white', nameRw: 'Ibitabo bya Ellen G. White', nameEn: 'Ellen G. White books', type: 'BOOK', dateMode: 'NONE', sortOrder: 1 },
  { slug: 'sabbath-school', nameRw: "Amasomo y'Ishuri ry'Isabato", nameEn: 'Sabbath School lessons', type: 'BOOK', dateMode: 'QUARTER', sortOrder: 2 },
  { slug: 'week-of-prayer', nameRw: "Icyumweru cy'Amasengesho", nameEn: 'Week of Prayer', type: 'BOOK', dateMode: 'DATE_RANGE', sortOrder: 3 },
  { slug: 'other-books', nameRw: 'Ibindi bitabo', nameEn: 'Other books', type: 'BOOK', dateMode: 'NONE', sortOrder: 99 },
  { slug: 'sabbath-sermons', nameRw: "Ibibwirizwa by'Isabato", nameEn: 'Sabbath sermons', type: 'SERMON', dateMode: 'NONE', sortOrder: 1 },
  { slug: 'bible-studies', nameRw: 'Inyigisho za Bibiliya', nameEn: 'Bible studies', type: 'SERMON', dateMode: 'NONE', sortOrder: 2 },
];

async function main() {
  const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env before seeding.');
  }

  await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      name: process.env.ADMIN_NAME || 'Administrator',
      passwordHash: await bcrypt.hash(password, 12),
      role: 'ADMIN',
    },
  });
  console.log(`Admin account ready: ${email}`);

  for (const category of categories) {
    await prisma.category.upsert({ where: { slug: category.slug }, update: {}, create: category });
  }
  console.log(`${categories.length} categories ready.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
