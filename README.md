# The Remnant Missionaries

*"…the remnant of her seed, which keep the commandments of God, and have the testimony of Jesus Christ." (Revelation 12:17)*

A church website in **Kinyarwanda and English**: an online library (read and download), sermons (audio and YouTube video), and a private staff admin area.

```
church-web/
├── backend/    Node.js API (Express + Prisma + PostgreSQL), stores uploaded files
└── frontend/   Next.js website (pages in /rw/... and /en/...)
```

## What's included

| Page | Kinyarwanda | English |
|---|---|---|
| Home | `/rw` | `/en` |
| About us | `/rw/about` | `/en/about` |
| Library (filters: category, language, year, quarter, search) | `/rw/library` | `/en/library` |
| Book details | `/rw/library/<book>` | `/en/library/<book>` |
| Read online | `/rw/library/<book>/read` | `/en/library/<book>/read` |
| Sermons (all / audio / video) | `/rw/sermons` | `/en/sermons` |
| Contact and prayer requests | `/rw/contact` | `/en/contact` |
| **Staff admin** | `/rw/admin` | `/en/admin` |

**Admin area:** log in, then add, edit or delete:
- **Categories:** Kinyarwanda and English names, and whether they hold books or sermons. Book categories choose their date type:
  - *No dates* (Ellen G. White, Other books)
  - *Year + quarter* (Sabbath School)
  - *Start and end date* (Week of Prayer)
- **Books:** PDF upload, optional cover, language, author, description, dates. Can be saved as a draft.
- **Sermons:** a YouTube link (video) or an uploaded audio file, plus speaker, date, language and category.

Uploads show a progress bar. Starting categories (Ellen G. White, Sabbath School, Week of Prayer, Other books, Sabbath sermons, Bible studies) are created for you.

**Web standards:** semantic HTML, skip link, keyboard and screen-reader friendly navigation, `lang` attributes, mobile-first layout, page titles and descriptions, Open Graph, `hreflang` language links, `sitemap.xml`, `robots.txt`, schema.org data for books, and security headers. Search and filter forms work even without JavaScript.

---

## 1. Requirements

- **Node.js 20 or newer:** https://nodejs.org
- **PostgreSQL 14 or newer:** https://www.postgresql.org/download/. Create an empty database, for example `church_web`.

## 2. Start the API (backend)

```bash
cd backend
cp .env.example .env        # Windows: copy .env.example .env
# Open .env and set DATABASE_URL, JWT_SECRET, ADMIN_EMAIL and ADMIN_PASSWORD
npm install
npx prisma migrate dev --name init   # creates the tables
npm run db:seed                      # creates your admin account + starting categories
npm run dev                          # http://localhost:4000
```

For `JWT_SECRET`, use a long random string. You can generate one with:
`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

## 3. Start the website (frontend)

In a second terminal:

```bash
cd frontend
cp .env.example .env.local   # Windows: copy .env.example .env.local
npm install
npm run dev                  # http://localhost:3000
```

Open http://localhost:3000. Visitors are sent to `/rw` (or to `/en` if their browser is set to English). The language switch in the header remembers their choice.

Log in at http://localhost:3000/rw/admin with the email and password you put in `backend/.env`.

## 4. Make it yours

| What | Where |
|---|---|
| Church name, phone, email, WhatsApp, service times | `frontend/src/lib/site.js` |
| All page text in both languages (About page, buttons, menus…) | `frontend/src/i18n/dictionaries/rw.json` and `en.json` |
| Colors and fonts | top of `frontend/src/app/globals.css` |
| Default language | `frontend/src/middleware.js` and `frontend/src/i18n/config.js` |

Please have someone check the Kinyarwanda wording in `rw.json` and adjust it to the terms your church uses.

## 5. How the main parts work

- **Read online:** the reader page shows the PDF in the browser's built-in viewer, which has zoom, search and page jump. Phones that can't show a PDF inside a page get "Open" and "Download" buttons instead.
- **Download:** `/api/books/<book>/download` sends the PDF with a clean file name and counts the download.
- **Files:** uploaded files are saved in `backend/uploads/` (`books/`, `covers/`, `audio/`, `thumbnails/`). Back up this folder together with the database.
- **API proxy:** the website forwards `/api/*` and `/uploads/*` to the backend, so browsers see a single address. Admin uploads go straight to `NEXT_PUBLIC_API_URL`.
- **Roles:** `ADMIN` can manage everything. `EDITOR` can add books and sermons but not categories. Add more staff with `npm run db:studio` (or ask for a "manage staff" admin page next).

## API summary

| Method | Path | Who |
|---|---|---|
| POST | `/api/auth/login` | public |
| GET | `/api/categories?type=BOOK\|SERMON` | public |
| POST/PUT/DELETE | `/api/categories/:id` | admin |
| GET | `/api/books?category=&language=RW\|EN&year=&quarter=&q=&page=` | public |
| GET | `/api/books/:slug` and `/api/books/:slug/download` | public |
| POST/PUT/DELETE | `/api/books/:id` (multipart: `file`, `cover`) | staff |
| GET | `/api/sermons?type=AUDIO\|VIDEO&category=&language=&q=&page=` | public |
| GET | `/api/sermons/:slug` | public |
| POST/PUT/DELETE | `/api/sermons/:id` (multipart: `audio`, `thumbnail`) | staff |

## Going live (later)

- Build with `npm run build` and `npm start` (frontend), and `npm start` (backend). Run both with a process manager such as PM2.
- Put both behind Nginx with HTTPS (Let's Encrypt). Set `SITE_URL`, `FRONTEND_URL` and `NEXT_PUBLIC_API_URL` to your real domain, and set `TRUST_PROXY=1` in the backend.
- Run `npm run db:deploy` on the server instead of `migrate dev`.
- When the library grows, files can be moved to cloud storage (Cloudflare R2, S3) without changing the pages.
