const SERVER_API = process.env.API_URL || 'http://localhost:4000';

/**
 * Reads from the API on the server. Returns null instead of throwing,
 * so a page still renders (with a message) if the API is down.
 * revalidate: seconds to cache; 0 = always fresh.
 */
export async function apiGet(path, { revalidate = 60 } = {}) {
  try {
    const res = await fetch(`${SERVER_API}${path}`, { next: { revalidate } });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

/** { a: 1, b: '' } -> "?a=1" (empty values are skipped) */
export function qs(params) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') search.set(key, String(value));
  }
  const s = search.toString();
  return s ? `?${s}` : '';
}
