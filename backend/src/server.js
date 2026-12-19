import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import multer from 'multer';
import { UPLOAD_DIR } from './lib/utils.js';
import authRoutes from './routes/auth.js';
import categoryRoutes from './routes/categories.js';
import bookRoutes from './routes/books.js';
import sermonRoutes from './routes/sermons.js';
import eventRoutes from './routes/events.js';

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

const app = express();
const PORT = Number(process.env.PORT || 4000);
const origins = (process.env.FRONTEND_URL || 'http://localhost:3000').split(',').map((s) => s.trim());

if (process.env.TRUST_PROXY) app.set('trust proxy', 1);
app.disable('x-powered-by');

// Uploaded files (PDFs, covers, audio). Supports range requests so audio can seek.
// Content-Security-Policy is off here so browsers can show PDFs in their built-in viewer.
app.use(
  '/uploads',
  helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'cross-origin' } }),
  express.static(UPLOAD_DIR, { maxAge: '7d', index: false }),
);

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: origins }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/sermons', sermonRoutes);
app.use('/api/events', eventRoutes);

app.use((req, res) => res.status(404).json({ error: 'Not found' }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const message = err.code === 'LIMIT_FILE_SIZE' ? 'The file is too large' : err.message;
    return res.status(400).json({ error: message });
  }
  if (err.code === 'P2002') return res.status(409).json({ error: 'Something with this name already exists' });
  if (err.code === 'P2025') return res.status(404).json({ error: 'Not found' });
  if (err.status) return res.status(err.status).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
