import { alternates } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { apiGet, qs } from '@/lib/api';
import { categoryName, param, t } from '@/lib/format';
import BookCard from '@/components/BookCard';
import Icon from '@/components/Icon';
import PageBanner from '@/components/PageBanner';
import Pagination from '@/components/Pagination';
import { FilterForm, FilterLink, FilterRegion } from '@/components/LiveFilters';

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return { title: dict.library.title, description: dict.library.intro, alternates: alternates(locale, '/library') };
}

export default async function LibraryPage({ params, searchParams }) {
  const { locale } = await params;
  const sp = await searchParams;
  const dict = getDictionary(locale);
  const base = `/${locale}/library`;

  const filters = {
    category: param(sp.category),
    language: param(sp.language),
    year: param(sp.year),
    quarter: param(sp.quarter),
    q: param(sp.q),
  };
  const page = Number(param(sp.page)) || 1;
  const hasFilters = Object.values(filters).some(Boolean);

  const [categories, data] = await Promise.all([
    apiGet('/api/categories?type=BOOK'),
    apiGet(`/api/books${qs({ ...filters, page, limit: 12 })}`, { revalidate: 30 }),
  ]);
  const current = categories?.find((c) => c.slug === filters.category);

  return (
    <>
    <PageBanner image="pacific-press-1886" position="center 30%" credit={dict.library.photoCaption}>
      <h1>{current ? categoryName(current, locale) : dict.library.title}</h1>
      <p className="lead">
        {(current && (locale === 'rw' ? current.descriptionRw : current.descriptionEn)) || dict.library.intro}
      </p>
    </PageBanner>

    <div className="container">
      <FilterRegion className="filter-region" busyLabel={dict.common.updating}>
        {categories?.length > 0 && (
          <nav aria-label={dict.common.category}>
            <ul className="chips">
              <li>
                <FilterLink href={base} aria-current={!filters.category ? 'page' : undefined}>{dict.library.allCategories}</FilterLink>
              </li>
              {categories.map((c) => (
                <li key={c.id}>
                  <FilterLink href={`${base}?category=${c.slug}`} aria-current={c.slug === filters.category ? 'page' : undefined}>
                    {categoryName(c, locale)}
                  </FilterLink>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {/* A normal GET form: works even without JavaScript. With it, results update as you choose. */}
        <FilterForm className="filters" action={base} values={filters}>
          <div className="field">
            <label htmlFor="q">{dict.common.search}</label>
            <div className="input-icon">
              <Icon name="search" size={18} />
              <input id="q" name="q" type="search" defaultValue={filters.q} placeholder={dict.common.searchPlaceholder} autoComplete="off" />
            </div>
          </div>
          <div className="field">
            <label htmlFor="category">{dict.common.category}</label>
            <select id="category" name="category" defaultValue={filters.category}>
              <option value="">{dict.library.allCategories}</option>
              {categories?.map((c) => <option key={c.id} value={c.slug}>{categoryName(c, locale)}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="language">{dict.common.language}</label>
            <select id="language" name="language" defaultValue={filters.language}>
              <option value="">{dict.library.allLanguages}</option>
              <option value="RW">{dict.languages.RW}</option>
              <option value="EN">{dict.languages.EN}</option>
            </select>
          </div>
          {data?.years?.length > 0 && (
            <div className="field">
              <label htmlFor="year">{dict.common.year}</label>
              <select id="year" name="year" defaultValue={filters.year}>
                <option value="">{dict.library.allYears}</option>
                {data.years.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          )}
          {current?.dateMode === 'QUARTER' && (
            <div className="field">
              <label htmlFor="quarter">{dict.library.quarter}</label>
              <select id="quarter" name="quarter" defaultValue={filters.quarter}>
                <option value="">{dict.library.allQuarters}</option>
                {[1, 2, 3, 4].map((q) => <option key={q} value={q}>{q}</option>)}
              </select>
            </div>
          )}
          <div className="filter-actions">
            <button type="submit" className="btn btn-primary filter-submit">{dict.common.filter}</button>
            {hasFilters && (
              <FilterLink className="btn btn-outline" href={base}>
                <Icon name="close" size={16} />
                {dict.common.reset}
              </FilterLink>
            )}
          </div>
        </FilterForm>

        {!data && <p className="alert alert-info" role="status">{dict.common.loadError}</p>}

        {data && (
          <div id="results">
            <div className="results-bar">
              <p role="status">{t(dict.common.results, { count: data.total })}</p>
              <span className="spinner" aria-hidden="true" />
            </div>
            <div className="results">
              {data.items.length === 0 ? (
                <div className="empty-state">
                  <span className="empty-icon"><Icon name="search" size={26} /></span>
                  <p>{dict.library.noResults}</p>
                  {hasFilters && (
                    <FilterLink className="btn btn-outline btn-sm" href={base}>{dict.common.clearFilters}</FilterLink>
                  )}
                </div>
              ) : (
                <ul className="grid grid-books">
                  {data.items.map((book) => (
                    <li key={book.id} data-reveal><BookCard book={book} locale={locale} dict={dict} /></li>
                  ))}
                </ul>
              )}
              <Pagination page={data.page} pages={data.pages} basePath={base} query={filters} dict={dict} />
            </div>
          </div>
        )}
      </FilterRegion>
      <div className="section" />
    </div>
    </>
  );
}
