import { alternates } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { apiGet, qs } from '@/lib/api';
import { categoryName, param, t } from '@/lib/format';
import SermonCard from '@/components/SermonCard';
import Icon from '@/components/Icon';
import PageBanner from '@/components/PageBanner';
import Pagination from '@/components/Pagination';
import { FilterForm, FilterLink, FilterRegion } from '@/components/LiveFilters';

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return { title: dict.sermons.title, description: dict.sermons.intro, alternates: alternates(locale, '/sermons') };
}

export default async function SermonsPage({ params, searchParams }) {
  const { locale } = await params;
  const sp = await searchParams;
  const dict = getDictionary(locale);
  const base = `/${locale}/sermons`;

  const filters = {
    type: param(sp.type),
    category: param(sp.category),
    language: param(sp.language),
    q: param(sp.q),
  };
  const page = Number(param(sp.page)) || 1;
  const hasFilters = Object.values(filters).some(Boolean);

  const [categories, data] = await Promise.all([
    apiGet('/api/categories?type=SERMON'),
    apiGet(`/api/sermons${qs({ ...filters, page, limit: 12 })}`, { revalidate: 30 }),
  ]);

  const tabs = [
    { value: '', label: dict.sermons.all },
    { value: 'AUDIO', label: dict.sermons.audio, icon: 'headphones' },
    { value: 'VIDEO', label: dict.sermons.video, icon: 'video' },
  ];

  return (
    <>
    <PageBanner image="history/conference-session" position="center 45%">
      <h1>{dict.sermons.title}</h1>
      <p className="lead">{dict.sermons.intro}</p>
    </PageBanner>

    <div className="container">
      <FilterRegion className="filter-region" busyLabel={dict.common.updating}>
        <nav aria-label={dict.sermons.title}>
          <ul className="chips">
            {tabs.map((tab) => (
              <li key={tab.value || 'all'}>
                <FilterLink
                  href={`${base}${qs({ ...filters, type: tab.value })}`}
                  aria-current={filters.type === tab.value ? 'page' : undefined}
                >
                  {tab.icon && <Icon name={tab.icon} size={16} />}
                  {tab.label}
                </FilterLink>
              </li>
            ))}
          </ul>
        </nav>

        <FilterForm className="filters" action={base} values={filters}>
          {filters.type && <input type="hidden" name="type" value={filters.type} />}
          <div className="field">
            <label htmlFor="q">{dict.common.search}</label>
            <div className="input-icon">
              <Icon name="search" size={18} />
              <input id="q" name="q" type="search" defaultValue={filters.q} placeholder={dict.common.searchPlaceholder} autoComplete="off" />
            </div>
          </div>
          {categories?.length > 0 && (
            <div className="field">
              <label htmlFor="category">{dict.common.category}</label>
              <select id="category" name="category" defaultValue={filters.category}>
                <option value="">{dict.sermons.allCategories}</option>
                {categories.map((c) => <option key={c.id} value={c.slug}>{categoryName(c, locale)}</option>)}
              </select>
            </div>
          )}
          <div className="field">
            <label htmlFor="language">{dict.common.language}</label>
            <select id="language" name="language" defaultValue={filters.language}>
              <option value="">{dict.sermons.allLanguages}</option>
              <option value="RW">{dict.languages.RW}</option>
              <option value="EN">{dict.languages.EN}</option>
            </select>
          </div>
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
                  <span className="empty-icon"><Icon name="headphones" size={26} /></span>
                  <p>{dict.sermons.noResults}</p>
                  {hasFilters && (
                    <FilterLink className="btn btn-outline btn-sm" href={base}>{dict.common.clearFilters}</FilterLink>
                  )}
                </div>
              ) : (
                <ul className="grid grid-sermons">
                  {data.items.map((s) => (
                    <li key={s.id} data-reveal><SermonCard sermon={s} locale={locale} dict={dict} /></li>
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
