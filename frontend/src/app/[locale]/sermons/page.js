import Link from 'next/link';
import { alternates } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { apiGet, qs } from '@/lib/api';
import { categoryName, param, t } from '@/lib/format';
import SermonCard from '@/components/SermonCard';
import PageBanner from '@/components/PageBanner';
import Pagination from '@/components/Pagination';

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

  const [categories, data] = await Promise.all([
    apiGet('/api/categories?type=SERMON'),
    apiGet(`/api/sermons${qs({ ...filters, page, limit: 12 })}`, { revalidate: 30 }),
  ]);

  const tabs = [
    { value: '', label: dict.sermons.all },
    { value: 'AUDIO', label: dict.sermons.audio },
    { value: 'VIDEO', label: dict.sermons.video },
  ];

  return (
    <>
    <PageBanner image="conference-session" position="center 45%">
      <h1>{dict.sermons.title}</h1>
      <p className="lead">{dict.sermons.intro}</p>
    </PageBanner>

    <div className="container">

      <nav aria-label={dict.sermons.title}>
        <ul className="chips">
          {tabs.map((tab) => (
            <li key={tab.value || 'all'}>
              <Link
                href={`${base}${qs({ ...filters, type: tab.value })}`}
                aria-current={filters.type === tab.value ? 'page' : undefined}
              >
                {tab.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <form className="filters" action={base} method="get" role="search" key={JSON.stringify(filters)}>
        {filters.type && <input type="hidden" name="type" value={filters.type} />}
        <div className="field">
          <label htmlFor="q">{dict.common.search}</label>
          <input id="q" name="q" type="search" defaultValue={filters.q} placeholder={dict.common.searchPlaceholder} />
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
          <button type="submit" className="btn btn-primary">{dict.common.filter}</button>
          <Link className="btn btn-outline" href={base}>{dict.common.reset}</Link>
        </div>
      </form>

      {!data && <p className="alert alert-info" role="status">{dict.common.loadError}</p>}

      {data && (
        <>
          <p className="muted" role="status">{t(dict.common.results, { count: data.total })}</p>
          {data.items.length === 0 ? (
            <p className="panel">{dict.sermons.noResults}</p>
          ) : (
            <ul className="grid grid-sermons">
              {data.items.map((s) => (
                <li key={s.id}><SermonCard sermon={s} locale={locale} dict={dict} /></li>
              ))}
            </ul>
          )}
          <Pagination page={data.page} pages={data.pages} basePath={base} query={filters} dict={dict} />
        </>
      )}
      <div className="section" />
    </div>
    </>
  );
}
