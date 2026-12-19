// Shown at once while an event's page loads. Next.js passes no locale here, so the hidden label has both languages.
export default function LoadingEvent() {
  return (
    <div className="container section" role="status">
      <span className="visually-hidden">
        <span lang="rw">Tegereza gato…</span> <span lang="en">Loading…</span>
      </span>
      <div className="event-detail" aria-hidden="true">
        <span className="skeleton skeleton-text" style={{ width: 160, marginBottom: '1.5rem' }} />
        <span className="skeleton skeleton-title" />
        <span className="skeleton skeleton-text" style={{ width: '45%' }} />
        <span className="skeleton skeleton-text" style={{ width: '35%' }} />
        <span className="skeleton skeleton-media" />
      </div>
    </div>
  );
}
