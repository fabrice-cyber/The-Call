import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { optionalAuth, requireAdmin, requireAuth } from '../middleware/auth.js';
import { HttpError, idParam, slugBase, text, toInt } from '../lib/utils.js';

const router = Router();
const TYPES = ['BOOK', 'SERMON'];
const DATE_MODES = ['NONE', 'QUARTER', 'DATE_RANGE'];

const withCounts = {
  _count: {
    select: {
      books: { where: { published: true } },
      sermons: { where: { published: true } },
    },
  },
};

function categoryData(body = {}) {
  const nameRw = text(body.nameRw);
  const nameEn = text(body.nameEn);
  if (!nameRw || !nameEn) throw new HttpError(400, 'Both names (Kinyarwanda and English) are required');

  const type = TYPES.includes(body.type) ? body.type : 'BOOK';
  const dateMode = type === 'BOOK' && DATE_MODES.includes(body.dateMode) ? body.dateMode : 'NONE';

  return {
    nameRw,
    nameEn,
    descriptionRw: text(body.descriptionRw),
    descriptionEn: text(body.descriptionEn),
    type,
    dateMode,
    sortOrder: toInt(body.sortOrder) ?? 0,
  };
}

// Staff asking with ?all=1 get counts that include drafts (the admin table needs them)
const withAllCounts = { _count: { select: { books: true, sermons: true } } };

router.get('/', optionalAuth, async (req, res) => {
  const where = TYPES.includes(req.query.type) ? { type: req.query.type } : {};
  const categories = await prisma.category.findMany({
    where,
    include: req.user && req.query.all === '1' ? withAllCounts : withCounts,
    orderBy: [{ sortOrder: 'asc' }, { nameEn: 'asc' }],
  });
  res.json(categories);
});

router.get('/:slug', async (req, res) => {
  const category = await prisma.category.findUnique({ where: { slug: req.params.slug }, include: withCounts });
  if (!category) return res.status(404).json({ error: 'Category not found' });
  res.json(category);
});

router.post('/', requireAuth, requireAdmin, async (req, res) => {
  const data = categoryData(req.body);
  const slug = slugBase(text(req.body.slug) || data.nameEn);
  const category = await prisma.category.create({ data: { ...data, slug } });
  res.status(201).json(category);
});

router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  const id = idParam(req);
  const data = categoryData(req.body);
  const slug = text(req.body.slug);

  // Don't let a category that already holds books become a sermon category (or the reverse)
  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) throw new HttpError(404, 'Category not found');
  if (existing.type !== data.type) {
    const used = existing.type === 'BOOK'
      ? await prisma.book.count({ where: { categoryId: id } })
      : await prisma.sermon.count({ where: { categoryId: id } });
    if (used > 0) throw new HttpError(409, 'This category already has items, so its type cannot change.');
  }

  const category = await prisma.category.update({
    where: { id },
    data: { ...data, ...(slug ? { slug: slugBase(slug) } : {}) },
  });
  res.json(category);
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  const id = idParam(req);
  const [books, sermons] = await Promise.all([
    prisma.book.count({ where: { categoryId: id } }),
    prisma.sermon.count({ where: { categoryId: id } }),
  ]);
  if (books + sermons > 0) {
    throw new HttpError(409, 'This category still has books or sermons. Move or delete them first.');
  }
  await prisma.category.delete({ where: { id } });
  res.status(204).end();
});

export default router;
