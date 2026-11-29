import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { prisma } from './prisma.js';

export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || 'uploads');
export const LANGUAGES = ['RW', 'EN'];

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** "Amateka y'Itorero" -> "amateka-y-itorero" */
export function slugBase(text) {
  const base = String(text ?? '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return base || 'item';
}

/** Slug with a short random ending so two books with the same title don't clash. */
export function slugify(text) {
  return `${slugBase(text)}-${crypto.randomBytes(3).toString('hex')}`;
}

export function toInt(value) {
  if (value === undefined || value === null || value === '') return null;
  const n = Number.parseInt(value, 10);
  return Number.isNaN(n) ? null : n;
}

export function toDate(value) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Returns `fallback` when the value is missing, so updates can leave a field unchanged. */
export function toBool(value, fallback) {
  if (value === undefined || value === null || value === '') return fallback;
  return value === true || ['true', '1', 'on', 'yes'].includes(String(value).toLowerCase());
}

export function text(value) {
  const s = typeof value === 'string' ? value.trim() : '';
  return s || null;
}

export function language(value) {
  const lang = String(value ?? '').toUpperCase();
  if (!LANGUAGES.includes(lang)) throw new HttpError(400, 'Language must be RW or EN');
  return lang;
}

/** Accepts any normal YouTube link (watch, youtu.be, shorts, live, embed) or a bare video id. */
export function youtubeId(url) {
  if (!url) return null;
  const value = String(url).trim();
  const match = value.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/,
  );
  if (match) return match[1];
  return /^[A-Za-z0-9_-]{11}$/.test(value) ? value : null;
}

/** Path of an uploaded file relative to the uploads folder, always with forward slashes. */
export function relPath(file) {
  return path.relative(UPLOAD_DIR, file.path).split(path.sep).join('/');
}

export function removeFile(rel) {
  if (!rel) return;
  const abs = path.resolve(UPLOAD_DIR, rel);
  if (!abs.startsWith(UPLOAD_DIR + path.sep)) return;
  fs.rm(abs, { force: true }, () => {});
}

/** Deletes files multer saved for a request that then failed validation. */
export function cleanupUploads(files) {
  if (!files) return;
  for (const list of Object.values(files)) {
    for (const file of list) fs.rm(file.path, { force: true }, () => {});
  }
}

export function pagination(query, { defaultLimit = 12, maxLimit = 100 } = {}) {
  const page = Math.max(1, toInt(query.page) || 1);
  const limit = Math.min(maxLimit, Math.max(1, toInt(query.limit) || defaultLimit));
  return { page, limit, skip: (page - 1) * limit };
}

export function idParam(req) {
  const id = toInt(req.params.id);
  if (!id) throw new HttpError(400, 'Invalid id');
  return id;
}

export async function ensureCategory(id, type) {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category || category.type !== type) throw new HttpError(400, 'Choose a valid category');
  return category;
}
