import { alternates } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import { apiGet, qs } from '@/lib/api';
import { param, t } from '@/lib/format';
import EventCard from '@/components/EventCard';
import Icon from '@/components/Icon';
import PageBanner from '@/components/PageBanner';
import Pagination from '@/components/Pagination';
import { FilterLink, FilterRegion } from '@/components/LiveFilters';

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return { title: dict.events.title, description: dict.events.intro, alternates: alternates(locale, '/events') };
}

export default async function EventsPage({ params, searchParams }) {
  const { locale } = await params;
  const sp = await searchParams;
  const dict = getDictionary(locale);
  const base = `/${locale}/events`;

  // Upcoming events by default (soonest first); "?when=past" shows earlier ones (most recent first)
  const past = param(sp.when) === 'past';
  const query = { when: past ? 'past' : '' };
  const page = Number(param(sp.page)) || 1;
  const data = await apiGet(`/api/events${qs({ when: past ? 'past' : 'upcoming', page, limit: 12 })}`, { revalidate: 30 });

  const tabs = [
    { value: '', label: dict.events.upcoming, icon: 'calendar' },
    { value: 'past', label: dict.events.past, icon: 'clock' },
  ];

  return (
    <>
      <PageBanner image="history/gc-1926-delegates" position="center 30%">
        <h1>{dict.events.title}</h1>
        <p className="lead">{dict.events.intro}</p>
      </PageBanner>

      <div className="container">
        <FilterRegion className="filter-region" busyLabel={dict.common.updating}>
          <nav aria-label={dict.events.title}>
            <ul className="chips">
              {tabs.map((tab) => (
                <li key={tab.value || 'upcoming'}>
                  <FilterLink href={`${base}${qs({ when: tab.value })}`} aria-current={query.when === tab.value ? 'page' : undefined}>
                    <Icon name={tab.icon} size={16} />
                    {tab.label}
                  </FilterLink>
                </li>
              ))}
            </ul>
          </nav>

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
                    <span className="empty-icon"><Icon name="calendar" size={26} /></span>
                    <p>{past ? dict.events.noPast : dict.events.noUpcoming}</p>
                  </div>
                ) : (
                  <ul className="grid grid-events">
                    {data.items.map((e) => (
                      <li key={e.id} data-reveal><EventCard event={e} locale={locale} past={past} /></li>
                    ))}
                  </ul>
                )}
                <Pagination page={data.page} pages={data.pages} basePath={base} query={query} dict={dict} />
              </div>
            </div>
          )}
        </FilterRegion>
        <div className="section" />
      </div>
    </>
  );
}
