import path from 'node:path';
import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { bookUpload } from '../middleware/upload.js';
import {
  HttpError, LANGUAGES, UPLOAD_DIR, cleanupUploads, ensureCategory, idParam, language,
  pagination, relPath, removeFile, slugBase, slugify, text, toBool, toDate, toInt,
} from '../lib/utils.js';

const router = Router();

export function serializeBook(book) {
  return {
    ...book,
    fileUrl: `/uploads/${book.filePath}`,
    coverUrl: book.coverPath ? `/uploads/${book.coverPath}` : null,
  };
}

function bookData(body = {}) {
  const title = text(body.title);
  if (!title) throw new HttpError(400, 'Title is required');

  const categoryId = toInt(body.categoryId);
  if (!categoryId) throw new HttpError(400, 'Choose a category');

  const quarter = toInt(body.quarter);
  if (quarter !== null && (quarter < 1 || quarter > 4)) throw new HttpError(400, 'Quarter must be 1, 2, 3 or 4');

  const startDate = toDate(body.startDate);
  const endDate = toDate(body.endDate);
  if (startDate && endDate && endDate < startDate) throw new HttpError(400, 'End date must be after start date');

  let year = toInt(body.year);
  if (year === null && startDate) year = startDate.getUTCFullYear();
  if (year !== null && (year < 1800 || year > 2200)) throw new HttpError(400, 'Year looks wrong');

  return {
    title,
    author: text(body.author),
    description: text(body.description),
    language: language(body.language),
    categoryId,
    year,
    quarter,
    startDate,
    endDate,
    published: toBool(body.published, undefined),
  };
}

// GET /api/books?category=sabbath-school&language=RW&year=2026&quarter=1&q=...&page=1
router.get('/', optionalAuth, async (req, res) => {
  const { category, q } = req.query;
  const { page, limit, skip } = pagination(req.query);
  const where = {};

  // Staff see drafts too when they ask with ?all=1
  if (!(req.user && req.query.all === '1')) where.published = true;
  if (category) where.category = { slug: String(category) };
  const lang = String(req.query.language || '').toUpperCase();
  if (LANGUAGES.includes(lang)) where.language = lang;
  if (toInt(req.query.year)) where.year = toInt(req.query.year);
  if (toInt(req.query.quarter)) where.quarter = toInt(req.query.quarter);
  if (q) {
    const contains = { contains: String(q), mode: 'insensitive' };
    where.OR = [{ title: contains }, { author: contains }, { description: contains }];
  }

  const [items, total, yearRows] = await prisma.$transaction([
    prisma.book.findMany({
      where,
      include: { category: true },
      orderBy: [
        { year: { sort: 'desc', nulls: 'last' } },
        { quarter: { sort: 'desc', nulls: 'last' } },
        { createdAt: 'desc' },
      ],
      skip,
      take: limit,
    }),
    prisma.book.count({ where }),
    // Years available, for the year filter
    prisma.book.findMany({
      where: { published: true, year: { not: null }, ...(category ? { category: { slug: String(category) } } : {}) },
      distinct: ['year'],
      select: { year: true },
      orderBy: { year: 'desc' },
    }),
  ]);

  res.json({
    items: items.map(serializeBook),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
    years: yearRows.map((r) => r.year),
  });
});

router.get('/:slug', optionalAuth, async (req, res) => {
  const book = await prisma.book.findUnique({ where: { slug: req.params.slug }, include: { category: true } });
  if (!book || (!book.published && !req.user)) return res.status(404).json({ error: 'Book not found' });
  if (!req.user) await prisma.book.update({ where: { id: book.id }, data: { views: { increment: 1 } } });
  res.json(serializeBook(book));
});

// Sends the PDF as a download with a readable file name, and counts it
router.get('/:slug/download', async (req, res) => {
  const book = await prisma.book.findUnique({ where: { slug: req.params.slug } });
  if (!book || !book.published) return res.status(404).json({ error: 'Book not found' });
  await prisma.book.update({ where: { id: book.id }, data: { downloads: { increment: 1 } } });
  res.download(path.join(UPLOAD_DIR, book.filePath), `${slugBase(book.title)}.pdf`);
});

router.post('/', requireAuth, bookUpload, async (req, res) => {
  try {
    const file = req.files?.file?.[0];
    const cover = req.files?.cover?.[0];
    if (!file) throw new HttpError(400, 'Choose a PDF file');

    const data = bookData(req.body);
    await ensureCategory(data.categoryId, 'BOOK');

    const book = await prisma.book.create({
      data: {
        ...data,
        published: data.published ?? true,
        slug: slugify(data.title),
        filePath: relPath(file),
        fileSize: file.size,
        coverPath: cover ? relPath(cover) : null,
      },
      include: { category: true },
    });
    res.status(201).json(serializeBook(book));
  } catch (err) {
    cleanupUploads(req.files);
    throw err;
  }
});

router.put('/:id', requireAuth, bookUpload, async (req, res) => {
  try {
    const id = idParam(req);
    const existing = await prisma.book.findUnique({ where: { id } });
    if (!existing) throw new HttpError(404, 'Book not found');

    const data = bookData(req.body);
    await ensureCategory(data.categoryId, 'BOOK');

    const file = req.files?.file?.[0];
    const cover = req.files?.cover?.[0];
    const removeCover = toBool(req.body.removeCover, false);
    const update = { ...data };
    if (file) Object.assign(update, { filePath: relPath(file), fileSize: file.size });
    if (cover) update.coverPath = relPath(cover);
    else if (removeCover) update.coverPath = null;

    const book = await prisma.book.update({ where: { id }, data: update, include: { category: true } });

    if (file) removeFile(existing.filePath);
    if (cover || removeCover) removeFile(existing.coverPath);
    res.json(serializeBook(book));
  } catch (err) {
    cleanupUploads(req.files);
    throw err;
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  const book = await prisma.book.delete({ where: { id: idParam(req) } });
  removeFile(book.filePath);
  removeFile(book.coverPath);
  res.status(204).end();
});

export default router;
