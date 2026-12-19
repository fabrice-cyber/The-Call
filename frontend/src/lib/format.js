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

// Event times are the church's clock time stored as UTC (see the Event model in the API),
// so they are always shown in UTC: "10:00" typed in the admin shows as "10:00" here.
const eventLocale = (locale) => (locale === 'rw' ? 'rw-RW' : 'en-GB');
const hasClockTime = (d) => d.getUTCHours() !== 0 || d.getUTCMinutes() !== 0;
const sameDay = (a, b) => a.toISOString().slice(0, 10) === b.toISOString().slice(0, 10);
const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** Day, month name and year of a date, always in "26 December 2026" order (Kinyarwanda Intl puts the year first) */
function dateParts(d, loc) {
  const parts = new Intl.DateTimeFormat(loc, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .formatToParts(d);
  const get = (type) => parts.find((p) => p.type === type)?.value ?? '';
  return { day: get('day'), month: get('month'), year: get('year') };
}

/** "8 – 10 January 2027", "30 January – 2 February 2027" or "30 December 2026 – 2 January 2027" */
function dateRange(start, end, loc) {
  const a = dateParts(start, loc);
  const b = dateParts(end, loc);
  if (a.year !== b.year) return `${a.day} ${a.month} ${a.year} – ${b.day} ${b.month} ${b.year}`;
  if (a.month !== b.month) return `${a.day} ${a.month} – ${b.day} ${b.month} ${b.year}`;
  return `${a.day} – ${b.day} ${b.month} ${b.year}`;
}

/**
 * { date: 'Friday, 25 December 2026', time: '10:00 – 12:00' }
 * or, for several days, { date: '25 – 27 December 2026', time: '10:00' }. time is '' when none was given.
 */
export function eventWhen(event, locale) {
  const start = new Date(event.startsAt);
  const end = event.endsAt ? new Date(event.endsAt) : null;
  const loc = eventLocale(locale);
  try {
    const timeFmt = new Intl.DateTimeFormat(loc, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'UTC' });
    if (end && !sameDay(start, end)) {
      return { date: dateRange(start, end, loc), time: hasClockTime(start) ? timeFmt.format(start) : '' };
    }
    const weekday = new Intl.DateTimeFormat(loc, { weekday: 'long', timeZone: 'UTC' }).format(start);
    const { day, month, year } = dateParts(start, loc);
    let time = '';
    if (hasClockTime(start)) time = end && hasClockTime(end) ? `${timeFmt.format(start)} – ${timeFmt.format(end)}` : timeFmt.format(start);
    return { date: `${capitalize(weekday)}, ${day} ${month} ${year}`, time };
  } catch {
    return { date: start.toISOString().slice(0, 10), time: '' };
  }
}

/** Day and short month for the calendar badge on event cards: { day: '25', month: 'Dec' } */
export function eventBadge(event, locale) {
  const start = new Date(event.startsAt);
  let month;
  try {
    month = new Intl.DateTimeFormat(eventLocale(locale), { month: 'short', timeZone: 'UTC' }).format(start);
  } catch {
    month = start.toISOString().slice(5, 7);
  }
  return { day: String(start.getUTCDate()), month: capitalize(month.replace(/\.$/, '')) };
}

/** Value for a <time dateTime> attribute: "2026-12-25T10:00" (a local time, no zone) or "2026-12-25" */
export function eventDateTime(value) {
  const d = new Date(value);
  return hasClockTime(d) ? d.toISOString().slice(0, 16) : d.toISOString().slice(0, 10);
}
