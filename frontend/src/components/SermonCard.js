import Link from 'next/link';
import { categoryName, formatDate } from '@/lib/format';
import Icon from './Icon';

// Bar heights (%) of the sound wave shown on audio sermons that have no picture
const WAVE = [30, 55, 40, 75, 50, 90, 62, 35, 70, 45, 85, 55, 40, 66, 95, 50, 30, 60, 80, 45, 70, 35, 58, 86, 40, 62, 30, 48];

export default function SermonCard({ sermon, locale, dict }) {
  const href = `/${locale}/sermons/${sermon.slug}`;
  const isVideo = sermon.type === 'VIDEO';

  return (
    <article className="card">
      <div className="sermon-thumb">
        {sermon.thumbnailUrl ? (
          <img src={sermon.thumbnailUrl} alt="" loading="lazy" />
        ) : (
          <span className="waveform" aria-hidden="true">
            {WAVE.map((height, i) => (
              <span key={i} style={{ '--h': `${height}%`, '--d': `${(i % 7) * -0.13}s` }} />
            ))}
          </span>
        )}
        <span className="sermon-type">
          <Icon name={isVideo ? 'video' : 'headphones'} size={14} />
          {isVideo ? dict.sermons.video : dict.sermons.audio}
        </span>
        <span className="sermon-play" aria-hidden="true">
          <Icon name="play" size={22} />
        </span>
      </div>
      <div className="card-body">
        <p className="meta">
          <span className="badge">{dict.languages[sermon.language]}</span>
          {sermon.category && <span>{categoryName(sermon.category, locale)}</span>}
        </p>
        <h3 className="card-title">
          {/* This link covers the whole card (.stretched-link).
              prefetch={false}: loading a sermon counts a view in the API (see BookCard) */}
          <Link href={href} className="stretched-link" prefetch={false}>{sermon.title}</Link>
        </h3>
        <p className="meta">
          {sermon.speaker && (
            <span className="meta-item">
              <Icon name="user" size={14} />
              {sermon.speaker}
            </span>
          )}
          {sermon.preachedAt && (
            <span className="meta-item">
              <Icon name="calendar" size={14} />
              <time dateTime={sermon.preachedAt.slice(0, 10)}>{formatDate(sermon.preachedAt, locale)}</time>
            </span>
          )}
        </p>
      </div>
    </article>
  );
}
