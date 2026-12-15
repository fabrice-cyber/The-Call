import { qs } from '@/lib/api';
import { t } from '@/lib/format';
import Icon from './Icon';
import { FilterLink } from './LiveFilters';

/** 1 … 4 5 6 … 10: first, last, and the pages around the current one */
function pageNumbers(page, pages) {
  const wanted = new Set([1, pages, page - 1, page, page + 1].filter((p) => p >= 1 && p <= pages));
  const sorted = [...wanted].sort((a, b) => a - b);
  const list = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) list.push(`gap-${p}`);
    list.push(p);
  });
  return list;
}

export default function Pagination({ page, pages, basePath, query, dict }) {
  if (!pages || pages <= 1) return null;
  const href = (p) => `${basePath}${qs({ ...query, page: p > 1 ? p : undefined })}`;
  const label = (p) => t(dict.common.pageOf, { page: p, pages });

  return (
    <nav className="pagination" aria-label={label(page)}>
      {page > 1 ? (
        <FilterLink className="page-step" href={href(page - 1)} rel="prev" scrollTo="results">
          <Icon name="arrowLeft" size={18} />
          <span className="page-step-label">{dict.common.previous}</span>
        </FilterLink>
      ) : (
        <span className="page-step disabled" aria-hidden="true">
          <Icon name="arrowLeft" size={18} />
          <span className="page-step-label">{dict.common.previous}</span>
        </span>
      )}

      <ul className="page-list">
        {pageNumbers(page, pages).map((p) =>
          typeof p === 'string' ? (
            <li key={p} aria-hidden="true"><span>…</span></li>
          ) : (
            <li key={p}>
              <FilterLink
                href={href(p)}
                scrollTo="results"
                aria-label={label(p)}
                aria-current={p === page ? 'page' : undefined}
              >
                {p}
              </FilterLink>
            </li>
          ),
        )}
      </ul>

      {page < pages ? (
        <FilterLink className="page-step" href={href(page + 1)} rel="next" scrollTo="results">
          <span className="page-step-label">{dict.common.next}</span>
          <Icon name="arrowRight" size={18} />
        </FilterLink>
      ) : (
        <span className="page-step disabled" aria-hidden="true">
          <span className="page-step-label">{dict.common.next}</span>
          <Icon name="arrowRight" size={18} />
        </span>
      )}
    </nav>
  );
}
