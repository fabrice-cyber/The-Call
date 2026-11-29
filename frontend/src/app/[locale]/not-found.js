import Link from 'next/link';

// Shown in both languages because Next.js doesn't pass the locale to this page
export default function NotFound() {
  return (
    <div className="container section" style={{ textAlign: 'center' }}>
      <h1>
        <span lang="rw">Paji ntiyabonetse</span> / <span lang="en">Page not found</span>
      </h1>
      <p className="muted">
        <span lang="rw">Paji ushaka ntibaho cyangwa yimuwe.</span>
        <br />
        <span lang="en">The page you are looking for doesn&apos;t exist or was moved.</span>
      </p>
      <p className="actions" style={{ justifyContent: 'center' }}>
        <Link className="btn btn-primary" href="/rw" hrefLang="rw">Ahabanza</Link>
        <Link className="btn btn-outline" href="/en" hrefLang="en">Home</Link>
      </p>
    </div>
  );
}
