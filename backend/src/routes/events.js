import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { eventUpload } from '../middleware/upload.js';
import {
  HttpError, cleanupUploads, idParam, pagination, relPath, removeFile, slugify, text, toBool,
} from '../lib/utils.js';

const router = Router();

// The church's time zone, used only to know which day "today" is
const TIME_ZONE = process.env.SITE_TIMEZONE || 'Africa/Kigali';

export function serializeEvent(e) {
  return { ...e, imageUrl: e.imagePath ? `/uploads/${e.imagePath}` : null };
}

/**
 * "2026-12-25" + "10:00" -> 2026-12-25T10:00:00Z.
 * Event times are stored as the church's clock time (see the Event model), so no time zone maths here.
 */
function clockTime(date, time) {
  const d = text(date);
  if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return null;
  const t = text(time);
  if (t && !/^\d{2}:\d{2}$/.test(t)) throw new HttpError(400, 'Times must look like 14:30');
  const value = new Date(`${d}T${t || '00:00'}:00Z`);
  return Number.isNaN(value.getTime()) ? null : value;
}

/** Midnight at the start of today in the church's time zone, on the same clock as stored events. */
function startOfToday() {
  let day;
  try {
    day = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' })
      .format(new Date());
  } catch {
    day = new Date().toISOString().slice(0, 10);
  }
  return new Date(`${day}T00:00:00Z`);
}

function eventData(body = {}) {
  const title = text(body.title);
  if (!title) throw new HttpError(400, 'Title is required');

  const startsAt = clockTime(body.startDate, body.startTime);
  if (!startsAt) throw new HttpError(400, 'Start date is required');

  // An end time alone (no end date) means the event ends the same day
  const endDate = text(body.endDate) || (text(body.endTime) ? body.startDate : null);
  const endsAt = endDate ? clockTime(endDate, body.endTime) : null;
  if (endsAt && endsAt < startsAt) throw new HttpError(400, 'The end must be after the start');

  const link = text(body.link);
  if (link && !/^https?:\/\/\S+$/i.test(link)) throw new HttpError(400, 'The link must start with http:// or https://');

  return {
    title,
    description: text(body.description),
    location: text(body.location),
    startsAt,
    endsAt,
    link,
    published: toBool(body.published, undefined),
  };
}

// GET /api/events?when=upcoming|past&q=...&page=1   (no "when" = all events, newest first)
// An event stays "upcoming" until the end of the day it finishes.
router.get('/', optionalAuth, async (req, res) => {
  const { q } = req.query;
  const { page, limit, skip } = pagination(req.query);
  const where = { AND: [] };

  if (!(req.user && req.query.all === '1')) where.published = true;

  const today = startOfToday();
  const when = String(req.query.when || '');
  if (when === 'upcoming') {
    where.AND.push({ OR: [{ endsAt: { gte: today } }, { endsAt: null, startsAt: { gte: today } }] });
  } else if (when === 'past') {
    where.AND.push({ OR: [{ endsAt: { lt: today } }, { endsAt: null, startsAt: { lt: today } }] });
  }
  if (q) {
    const contains = { contains: String(q), mode: 'insensitive' };
    where.AND.push({ OR: [{ title: contains }, { location: contains }, { description: contains }] });
  }

  const orderBy = when === 'upcoming' ? [{ startsAt: 'asc' }] : [{ startsAt: 'desc' }];
  const [items, total] = await prisma.$transaction([
    prisma.event.findMany({ where, orderBy, skip, take: limit }),
    prisma.event.count({ where }),
  ]);

  res.json({ items: items.map(serializeEvent), total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

router.get('/:slug', optionalAuth, async (req, res) => {
  const event = await prisma.event.findUnique({ where: { slug: req.params.slug } });
  if (!event || (!event.published && !req.user)) return res.status(404).json({ error: 'Event not found' });
  res.json(serializeEvent(event));
});

router.post('/', requireAuth, eventUpload, async (req, res) => {
  try {
    const data = eventData(req.body);
    const image = req.files?.image?.[0];
    const event = await prisma.event.create({
      data: {
        ...data,
        published: data.published ?? true,
        slug: slugify(data.title),
        imagePath: image ? relPath(image) : null,
      },
    });
    res.status(201).json(serializeEvent(event));
  } catch (err) {
    cleanupUploads(req.files);
    throw err;
  }
});

router.put('/:id', requireAuth, eventUpload, async (req, res) => {
  try {
    const id = idParam(req);
    const existing = await prisma.event.findUnique({ where: { id } });
    if (!existing) throw new HttpError(404, 'Event not found');

    const data = eventData(req.body);
    const image = req.files?.image?.[0];
    const removeImage = toBool(req.body.removeImage, false);

    const update = { ...data };
    if (image) update.imagePath = relPath(image);
    else if (removeImage) update.imagePath = null;

    const event = await prisma.event.update({ where: { id }, data: update });
    if (image || removeImage) removeFile(existing.imagePath);
    res.json(serializeEvent(event));
  } catch (err) {
    cleanupUploads(req.files);
    throw err;
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  const event = await prisma.event.delete({ where: { id: idParam(req) } });
  removeFile(event.imagePath);
  res.status(204).end();
});

export default router;
