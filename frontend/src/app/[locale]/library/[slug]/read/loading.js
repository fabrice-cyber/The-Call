// Shown at once while the reader opens (same shape as the reader: dark bar, grey page area).
export default function LoadingReader() {
  return (
    <div className="reader" role="status">
      <span className="visually-hidden">
        <span lang="rw">Tegereza gato…</span> <span lang="en">Loading…</span>
      </span>
      <div className="reader-bar" aria-hidden="true" style={{ minHeight: 52 }}>
        <span className="skeleton skeleton-text" style={{ width: 120, margin: 0, opacity: 0.25 }} />
        <span className="skeleton skeleton-text" style={{ width: 220, margin: 0, opacity: 0.25 }} />
        <span className="skeleton skeleton-text" style={{ width: 160, margin: 0, opacity: 0.25 }} />
      </div>
      <div className="reader-frame" aria-hidden="true" style={{ display: 'grid', placeItems: 'center' }}>
        <span className="spinner" style={{ color: '#fff', width: 36, height: 36, borderWidth: 3 }} />
      </div>
    </div>
  );
}
