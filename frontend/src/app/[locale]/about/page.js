import { alternates } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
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
  const { about } = getDictionary(locale);

  return (
    <>
      <PageBanner image="early-believers" position="center 35%">
        <h1>{about.title}</h1>
        <p className="lead">{about.intro}</p>
      </PageBanner>

      <div className="container">
      <section className="panel" aria-labelledby="who">
        <h2 id="who">{about.whoTitle}</h2>
        <p>{about.who}</p>
      </section>

      <section className="panel" aria-labelledby="mission">
        <h2 id="mission">{about.missionTitle}</h2>
        <p>{withBold(about.mission)}</p>
      </section>

      <section className="panel" aria-labelledby="vision">
        <h2 id="vision">{about.visionTitle}</h2>
        <p>{withBold(about.vision)}</p>
        <p>{about.invite}</p>
      </section>

      </div>

      <section
        className="photo-band"
        style={{ '--banner-image': 'url(/images/history/gc-1926-archive.webp)', '--banner-position': 'center 40%' }}
      >
        <div className="container about-quotes">
          {about.quotes.map((quote) => (
            <blockquote className="verse" key={quote.cite}>
              <p style={{ margin: 0 }}>“{quote.text}”</p>
              <cite>{quote.cite}</cite>
            </blockquote>
          ))}
          <p className="banner-credit">{about.historyCaption}</p>
        </div>
      </section>

      <div className="container">

      <section className="panel" aria-labelledby="beliefs">
        <h2 id="beliefs">{about.believeTitle}</h2>
        <ul>
          {about.beliefs.map((belief) => <li key={belief}>{belief}</li>)}
        </ul>
      </section>

      <section className="panel" aria-labelledby="staff">
        <h2 id="staff">{about.staffTitle}</h2>
        <p className="muted">{about.staff}</p>
      </section>
      </div>
    </>
  );
}
