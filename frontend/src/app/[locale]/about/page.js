import Link from 'next/link';
import { alternates } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import Icon from '@/components/Icon';
import PageBanner from '@/components/PageBanner';

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return { title: dict.about.title, description: dict.about.intro, alternates: alternates(locale, '/about') };
}

// Shows text wrapped in **double stars** as bold.
function withBold(text) {
  return text.split('**').map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
}

// Edit the text for this page in src/i18n/dictionaries/rw.json and en.json ("about")
export default async function AboutPage({ params }) {
  const { locale } = await params;
  const { about, nav } = getDictionary(locale);

  return (
    <>
      <PageBanner image="history/early-believers" position="center 35%">
        <h1>{about.title}</h1>
        <p className="lead">{about.intro}</p>
      </PageBanner>

      <div className="container">
        <div className="feature-grid">
          <section className="info-card" aria-labelledby="who" data-reveal>
            <span className="info-icon" aria-hidden="true"><Icon name="users" size={24} /></span>
            <h2 id="who">{about.whoTitle}</h2>
            <p>{about.who}</p>
          </section>

          <section className="info-card" aria-labelledby="mission" data-reveal>
            <span className="info-icon" aria-hidden="true"><Icon name="target" size={24} /></span>
            <h2 id="mission">{about.missionTitle}</h2>
            <p>{withBold(about.mission)}</p>
          </section>

          <section className="info-card" aria-labelledby="vision" data-reveal>
            <span className="info-icon" aria-hidden="true"><Icon name="eye" size={24} /></span>
            <h2 id="vision">{about.visionTitle}</h2>
            <p>{withBold(about.vision)}</p>
          </section>
        </div>

        <div className="cta-band" data-reveal>
          <p>{about.invite}</p>
          <Link className="btn btn-primary" href={`/${locale}/contact`}>
            {nav.contact}
            <Icon name="arrowRight" size={18} />
          </Link>
        </div>
      </div>

      <section
        className="photo-band"
        style={{ '--banner-image': 'url(/images/history/gc-1926-archive.webp)', '--banner-position': 'center 40%' }}
      >
        <div className="container about-quotes">
          {about.quotes.map((quote) => (
            <blockquote className="verse" key={quote.cite} data-reveal>
              <p style={{ margin: 0 }}>“{quote.text}”</p>
              <cite>{quote.cite}</cite>
            </blockquote>
          ))}
          <p className="banner-credit">{about.historyCaption}</p>
        </div>
      </section>

      <div className="container">
        <section className="panel" aria-labelledby="beliefs" data-reveal>
          <h2 id="beliefs">{about.believeTitle}</h2>
          {/* role="list" keeps it a list for Safari's screen reader, which drops unstyled lists */}
          <ul className="belief-list" role="list">
            {about.beliefs.map((belief) => <li key={belief}>{belief}</li>)}
          </ul>
        </section>

        <section className="panel" aria-labelledby="staff" data-reveal>
          <h2 id="staff">{about.staffTitle}</h2>
          <ul className="team-list" role="list">
            {about.team.map((person) => (
              <li key={person.name}>
                <img src={person.photo} alt={person.name} width="640" height="800" loading="lazy" />
                <p className="team-name">{person.name}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
