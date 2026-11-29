/** t('Page {page}', { page: 2 }) -> 'Page 2' */
export function t(template, vars = {}) {
  return String(template).replace(/\{(\w+)\}/g, (_, key) => (vars[key] ?? '').toString());
}

export function categoryName(category, locale) {
  if (!category) return '';
  return locale === 'rw' ? category.nameRw : category.nameEn;
}

export function formatDate(value, locale) {
  if (!value) return '';
  try {
    return new Intl.DateTimeFormat(locale === 'rw' ? 'rw-RW' : 'en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(value));
  } catch {
    return new Date(value).toISOString().slice(0, 10);
  }
}

export function formatSize(bytes) {
  if (!bytes) return '';
  const units = ['B', 'KB', 'MB', 'GB'];
  let size = bytes;
  let i = 0;
  while (size >= 1024 && i < units.length - 1) {
    size /= 1024;
    i += 1;
  }
  return `${size.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

/** "Quarter 1, 2026", "3 – 10 December 2026" or "2026", depending on the book's category */
export function bookPeriod(book, locale, dict) {
  if (book.quarter && book.year) return t(dict.book.quarterOf, { quarter: book.quarter, year: book.year });
  if (book.startDate && book.endDate) {
    return `${formatDate(book.startDate, locale)} – ${formatDate(book.endDate, locale)}`;
  }
  if (book.startDate) return formatDate(book.startDate, locale);
  return book.year ? String(book.year) : '';
}

/** Reads one value from Next.js searchParams (which can be a string or an array). */
export function param(value) {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}
