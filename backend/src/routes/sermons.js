import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { sermonUpload } from '../middleware/upload.js';
import {
  HttpError, LANGUAGES, cleanupUploads, ensureCategory, idParam, language, pagination,
  relPath, removeFile, slugify, text, toBool, toDate, toInt, youtubeId,
} from '../lib/utils.js';

const router = Router();
const TYPES = ['AUDIO', 'VIDEO'];

export function serializeSermon(s) {
  let thumbnailUrl = null;
  if (s.thumbnailPath) thumbnailUrl = `/uploads/${s.thumbnailPath}`;
  else if (s.youtubeId) thumbnailUrl = `https://i.ytimg.com/vi/${s.youtubeId}/hqdefault.jpg`;

  return {
    ...s,
    audioUrl: s.audioPath ? `/uploads/${s.audioPath}` : null,
    youtubeUrl: s.youtubeId ? `https://www.youtube.com/watch?v=${s.youtubeId}` : null,
    thumbnailUrl,
  };
}

function sermonData(body = {}) {
  const title = text(body.title);
  if (!title) throw new HttpError(400, 'Title is required');

  const type = String(body.type || '').toUpperCase();
  if (!TYPES.includes(type)) throw new HttpError(400, 'Type must be AUDIO or VIDEO');

  const link = text(body.youtubeUrl);
  const ytId = youtubeId(link);
  if (link && !ytId) throw new HttpError(400, 'That YouTube link is not valid');

  return {
    title,
    speaker: text(body.speaker),
    description: text(body.description),
    language: language(body.language),
    type,
    categoryId: toInt(body.categoryId),
    youtubeId: ytId,
    preachedAt: toDate(body.preachedAt),
    published: toBool(body.published, undefined),
  };
}

function checkMedia(type, ytId, audioPath) {
  if (type === 'VIDEO' && !ytId) throw new HttpError(400, 'Video sermons need a YouTube link');
  if (type === 'AUDIO' && !audioPath) throw new HttpError(400, 'Audio sermons need an audio file');
}

// GET /api/sermons?type=AUDIO&category=bible-studies&language=EN&q=...&page=1
router.get('/', optionalAuth, async (req, res) => {
  const { category, q } = req.query;
  const { page, limit, skip } = pagination(req.query);
  const where = {};

  if (!(req.user && req.query.all === '1')) where.published = true;
  const type = String(req.query.type || '').toUpperCase();
  if (TYPES.includes(type)) where.type = type;
  if (category) where.category = { slug: String(category) };
  const lang = String(req.query.language || '').toUpperCase();
  if (LANGUAGES.includes(lang)) where.language = lang;
  if (q) {
    const contains = { contains: String(q), mode: 'insensitive' };
    where.OR = [{ title: contains }, { speaker: contains }, { description: contains }];
  }

  const [items, total] = await prisma.$transaction([
    prisma.sermon.findMany({
      where,
      include: { category: true },
      orderBy: [{ preachedAt: { sort: 'desc', nulls: 'last' } }, { createdAt: 'desc' }],
      skip,
      take: limit,
    }),
    prisma.sermon.count({ where }),
  ]);

  res.json({ items: items.map(serializeSermon), total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

router.get('/:slug', optionalAuth, async (req, res) => {
  const sermon = await prisma.sermon.findUnique({ where: { slug: req.params.slug }, include: { category: true } });
  if (!sermon || (!sermon.published && !req.user)) return res.status(404).json({ error: 'Sermon not found' });
  if (!req.user) await prisma.sermon.update({ where: { id: sermon.id }, data: { views: { increment: 1 } } });
  res.json(serializeSermon(sermon));
});

router.post('/', requireAuth, sermonUpload, async (req, res) => {
  try {
    const data = sermonData(req.body);
    if (data.categoryId) await ensureCategory(data.categoryId, 'SERMON');

    const audio = req.files?.audio?.[0];
    const thumbnail = req.files?.thumbnail?.[0];
    const audioPath = audio ? relPath(audio) : null;
    checkMedia(data.type, data.youtubeId, audioPath);

    const sermon = await prisma.sermon.create({
      data: {
        ...data,
        published: data.published ?? true,
        slug: slugify(data.title),
        audioPath,
        thumbnailPath: thumbnail ? relPath(thumbnail) : null,
      },
      include: { category: true },
    });
    res.status(201).json(serializeSermon(sermon));
  } catch (err) {
    cleanupUploads(req.files);
    throw err;
  }
});

router.put('/:id', requireAuth, sermonUpload, async (req, res) => {
  try {
    const id = idParam(req);
    const existing = await prisma.sermon.findUnique({ where: { id } });
    if (!existing) throw new HttpError(404, 'Sermon not found');

    const data = sermonData(req.body);
    if (data.categoryId) await ensureCategory(data.categoryId, 'SERMON');

    const audio = req.files?.audio?.[0];
    const thumbnail = req.files?.thumbnail?.[0];
    const removeThumbnail = toBool(req.body.removeThumbnail, false);
    const audioPath = audio ? relPath(audio) : existing.audioPath;
    checkMedia(data.type, data.youtubeId, audioPath);

    const update = { ...data, audioPath };
    if (thumbnail) update.thumbnailPath = relPath(thumbnail);
    else if (removeThumbnail) update.thumbnailPath = null;

    const sermon = await prisma.sermon.update({ where: { id }, data: update, include: { category: true } });

    if (audio) removeFile(existing.audioPath);
    if (thumbnail || removeThumbnail) removeFile(existing.thumbnailPath);
    res.json(serializeSermon(sermon));
  } catch (err) {
    cleanupUploads(req.files);
    throw err;
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  const sermon = await prisma.sermon.delete({ where: { id: idParam(req) } });
  removeFile(sermon.audioPath);
  removeFile(sermon.thumbnailPath);
  res.status(204).end();
});

export default router;
