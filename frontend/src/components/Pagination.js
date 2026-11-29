import Link from 'next/link';
import { qs } from '@/lib/api';
import { t } from '@/lib/format';

export default function Pagination({ page, pages, basePath, query, dict }) {
  if (!pages || pages <= 1) return null;
  const href = (p) => `${basePath}${qs({ ...query, page: p > 1 ? p : undefined })}`;

  return (
    <nav className="pagination" aria-label={t(dict.common.pageOf, { page, pages })}>
      {page > 1 ? (
        <Link href={href(page - 1)} rel="prev">← {dict.common.previous}</Link>
      ) : (
        <span className="disabled" aria-hidden="true">← {dict.common.previous}</span>
      )}
      <span>{t(dict.common.pageOf, { page, pages })}</span>
      {page < pages ? (
        <Link href={href(page + 1)} rel="next">{dict.common.next} →</Link>
      ) : (
        <span className="disabled" aria-hidden="true">{dict.common.next} →</span>
      )}
    </nav>
  );
}
