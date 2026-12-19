import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { HttpError, UPLOAD_DIR } from '../lib/utils.js';

const IMAGE = {
  mimes: ['image/jpeg', 'image/png', 'image/webp'],
  exts: ['.jpg', '.jpeg', '.png', '.webp'],
};

// Form field name -> where it is stored and which files are allowed
const RULES = {
  file: { dir: 'books', mimes: ['application/pdf'], exts: ['.pdf'] },
  cover: { dir: 'covers', ...IMAGE },
  thumbnail: { dir: 'thumbnails', ...IMAGE },
  image: { dir: 'events', ...IMAGE },
  audio: {
    dir: 'audio',
    mimes: ['audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/x-m4a', 'audio/aac', 'audio/ogg', 'audio/wav', 'audio/x-wav', 'audio/webm'],
    exts: ['.mp3', '.m4a', '.aac', '.ogg', '.wav', '.webm'],
  },
};

for (const { dir } of Object.values(RULES)) {
  fs.mkdirSync(path.join(UPLOAD_DIR, dir), { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(UPLOAD_DIR, RULES[file.fieldname].dir)),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});

function fileFilter(req, file, cb) {
  const rule = RULES[file.fieldname];
  if (!rule) return cb(new HttpError(400, `Unexpected file field: ${file.fieldname}`));
  const ext = path.extname(file.originalname).toLowerCase();
  // Some Windows PCs and phones send audio as "application/octet-stream"; trust the extension then
  const genericAudio = file.fieldname === 'audio' && file.mimetype === 'application/octet-stream';
  if (!rule.exts.includes(ext) || !(rule.mimes.includes(file.mimetype) || genericAudio)) {
    return cb(new HttpError(400, `Wrong file type for "${file.fieldname}". Allowed: ${rule.exts.join(', ')}`));
  }
  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: Number(process.env.MAX_UPLOAD_MB || 300) * 1024 * 1024 },
});

export const bookUpload = upload.fields([
  { name: 'file', maxCount: 1 },
  { name: 'cover', maxCount: 1 },
]);

export const sermonUpload = upload.fields([
  { name: 'audio', maxCount: 1 },
  { name: 'thumbnail', maxCount: 1 },
]);

export const eventUpload = upload.fields([{ name: 'image', maxCount: 1 }]);
