'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAdmin } from './AdminShell';
import Notice from './Notice';

export default function Dashboard() {
  const { api, dict, locale } = useAdmin();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([
      api('/api/categories'),
      api('/api/books?all=1&limit=1'),
      api('/api/sermons?all=1&limit=1'),
      api('/api/events?all=1&when=upcoming&limit=1'),
    ])
      .then(([categories, books, sermons, events]) =>
        setStats({ categories: categories.length, books: books.total, sermons: sermons.total, events: events.total }),
      )
      .catch((err) => setError(err.message));
  }, [api]);

  const base = `/${locale}/admin`;

  return (
    <>
      <h1>{dict.dashboard}</h1>
      <Notice error={error} />
      <div className="stats">
        <div className="stat"><strong>{stats ? stats.books : '…'}</strong>{dict.books}</div>
        <div className="stat"><strong>{stats ? stats.sermons : '…'}</strong>{dict.sermons}</div>
        <div className="stat"><strong>{stats ? stats.events : '…'}</strong>{dict.upcomingEvents}</div>
        <div className="stat"><strong>{stats ? stats.categories : '…'}</strong>{dict.categories}</div>
      </div>
      <section className="panel">
        <h2>{dict.quickActions}</h2>
        <div className="actions">
          <Link className="btn btn-primary" href={`${base}/books?new=1`}>{dict.newBook}</Link>
          <Link className="btn btn-primary" href={`${base}/sermons?new=1`}>{dict.newSermon}</Link>
          <Link className="btn btn-primary" href={`${base}/events?new=1`}>{dict.newEvent}</Link>
          <Link className="btn btn-outline" href={`${base}/categories?new=1`}>{dict.newCategory}</Link>
        </div>
      </section>
    </>
  );
}
