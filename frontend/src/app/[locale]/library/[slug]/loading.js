// Shown at once while a book's page loads. Next.js passes no locale here, so the hidden label has both languages.
export default function LoadingBook() {
  return (
    <div className="container section" role="status">
      <span className="visually-hidden">
        <span lang="rw">Tegereza gato…</span> <span lang="en">Loading…</span>
      </span>
      <div aria-hidden="true">
        <span className="skeleton skeleton-text" style={{ width: 150, marginBottom: '1.5rem' }} />
        <div className="book-detail">
          <span className="skeleton skeleton-cover" />
          <div>
            <span className="skeleton skeleton-text" style={{ width: 140 }} />
            <span className="skeleton skeleton-title" />
            <span className="skeleton skeleton-text" style={{ width: '55%' }} />
            <span className="skeleton skeleton-text" style={{ width: '40%' }} />
            <span className="skeleton skeleton-text" style={{ width: '48%', marginBottom: '1.75rem' }} />
            <span className="skeleton skeleton-button" />
            <span className="skeleton skeleton-button" />
            <span className="skeleton skeleton-text" style={{ marginTop: '1.75rem', maxWidth: 560 }} />
            <span className="skeleton skeleton-text" style={{ maxWidth: 520 }} />
            <span className="skeleton skeleton-text" style={{ maxWidth: 380 }} />
          </div>
        </div>
      </div>
    </div>
  );
}
