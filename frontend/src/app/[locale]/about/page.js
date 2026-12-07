import { alternates } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';

export async function generateMetadata({ params }) {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return { title: dict.about.title, description: dict.about.intro, alternates: alternates(locale, '/about') };
}

// Edit the text for this page in src/i18n/dictionaries/rw.json and en.json ("about")
export default async function AboutPage({ params }) {
  const { locale } = await params;
  const { about } = getDictionary(locale);

  return (
    <div className="container">
      <header className="page-header page-header-art">
        <div>
          <h1>{about.title}</h1>
          <p className="lead muted">{about.intro}</p>
        </div>
        {/* Decorative illustration: an open Bible giving light (Psalm 119:105) */}
        <img src="/images/about-bible.svg" alt="" aria-hidden="true" width="400" height="300" />
      </header>

      <section className="panel" aria-labelledby="who">
        <h2 id="who">{about.whoTitle}</h2>
        <p>{about.who}</p>
      </section>

      <section className="panel" aria-labelledby="beliefs">
        <h2 id="beliefs">{about.believeTitle}</h2>
        <ul>
          {about.beliefs.map((belief) => <li key={belief}>{belief}</li>)}
        </ul>
      </section>

      <section className="panel" aria-labelledby="mission">
        <h2 id="mission">{about.missionTitle}</h2>
        <p>{about.mission}</p>
      </section>

      <section className="panel" aria-labelledby="staff">
        <h2 id="staff">{about.staffTitle}</h2>
        <p className="muted">{about.staff}</p>
      </section>
    </div>
  );
}
