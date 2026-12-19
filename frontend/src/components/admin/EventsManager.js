'use client';

import { useCallback, useEffect, useState } from 'react';
import { qs } from '@/lib/api';
import { eventWhen, t } from '@/lib/format';
import { useAdmin } from './AdminShell';
import Notice from './Notice';

// Stored times are the church's clock time saved as UTC (see the Event model in the API)
const datePart = (value) => (value ? value.slice(0, 10) : '');
const timePart = (value) => {
  const hhmm = value ? value.slice(11, 16) : '';
  return hhmm === '00:00' ? '' : hhmm;
};

export default function EventsManager({ startNew = false }) {
  const { api, upload, dict, locale } = useAdmin();
  const [data, setData] = useState(null);
  const [query, setQuery] = useState({ q: '', when: 'upcoming', page: 1 });
  const [editing, setEditing] = useState(startNew ? {} : null);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  const load = useCallback(async () => {
    try {
      setData(await api(`/api/events${qs({ all: 1, limit: 20, ...query })}`));
    } catch (err) {
      setError(err.message);
    }
  }, [api, query]);

  useEffect(() => {
    load();
  }, [load]);

  function open(event) {
    setEditing(event);
    setError(null);
    setMessage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    fd.set('published', form.elements.published.checked ? 'true' : 'false');
    const image = fd.get('image');
    if (image && typeof image === 'object' && image.size === 0) fd.delete('image');

    setProgress(0);
    setError(null);
    try {
      if (editing.id) await upload(`/api/events/${editing.id}`, fd, { method: 'PUT', onProgress: setProgress });
      else await upload('/api/events', fd, { onProgress: setProgress });
      setMessage(dict.saved);
      setEditing(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setProgress(null);
    }
  }

  async function onDelete(event) {
    if (!window.confirm(t(dict.confirmDelete, { name: event.title }))) return;
    try {
      await api(`/api/events/${event.id}`, { method: 'DELETE' });
      setMessage(dict.deleted);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  function onSearch(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setQuery({ q: fd.get('q'), when: fd.get('when'), page: 1 });
  }

  const saving = progress !== null;
  // A one-day event keeps its end time but has no separate end date
  const endDate = editing?.endsAt && datePart(editing.endsAt) !== datePart(editing.startsAt) ? datePart(editing.endsAt) : '';

  return (
    <>
      <div className="section-head">
        <h1>{dict.events}</h1>
        {!editing && <button type="button" className="btn btn-primary" onClick={() => open({})}>{dict.newEvent}</button>}
      </div>
      <Notice error={error} message={message} />

      {editing && (
        <form className="panel" onSubmit={onSubmit} key={editing.id || 'new'} encType="multipart/form-data">
          <h2>{editing.id ? dict.editEvent : dict.newEvent}</h2>
          <div className="form-grid">
            <div className="field full">
              <label htmlFor="title">{dict.fieldTitle}</label>
              <input id="title" name="title" type="text" required defaultValue={editing.title} />
            </div>
            <div className="field">
              <label htmlFor="startDate">{dict.startDate}</label>
              <input id="startDate" name="startDate" type="date" required defaultValue={datePart(editing.startsAt)} />
            </div>
            <div className="field">
              <label htmlFor="startTime">{dict.startTime}</label>
              <input id="startTime" name="startTime" type="time" defaultValue={timePart(editing.startsAt)} />
            </div>
            <div className="field">
              <label htmlFor="endDate">{dict.endDate}</label>
              <input id="endDate" name="endDate" type="date" defaultValue={endDate} aria-describedby="end-hint" />
              <span id="end-hint" className="hint">{dict.endDateHint}</span>
            </div>
            <div className="field">
              <label htmlFor="endTime">{dict.endTime}</label>
              <input id="endTime" name="endTime" type="time" defaultValue={timePart(editing.endsAt)} />
            </div>
            <div className="field full">
              <label htmlFor="location">{dict.location}</label>
              <input id="location" name="location" type="text" defaultValue={editing.location || ''} />
            </div>
            <div className="field full">
              <label htmlFor="description">{dict.description}</label>
              <textarea id="description" name="description" defaultValue={editing.description || ''} />
            </div>
            <div className="field full">
              <label htmlFor="link">{dict.link}</label>
              <input id="link" name="link" type="url" defaultValue={editing.link || ''} placeholder="https://" aria-describedby="link-hint" />
              <span id="link-hint" className="hint">{dict.linkHint}</span>
            </div>
            <div className="field">
              <label htmlFor="image">{dict.eventImage}</label>
              <input id="image" name="image" type="file" accept="image/jpeg,image/png,image/webp" aria-describedby="image-hint" />
              <span id="image-hint" className="hint">{dict.imageHint}</span>
              {editing.imagePath && (
                <label className="checkbox"><input type="checkbox" name="removeImage" value="true" /> {dict.removeImage}</label>
              )}
            </div>
            <label className="checkbox full">
              <input type="checkbox" name="published" defaultChecked={editing.published ?? true} /> {dict.publishedLabel}
            </label>
          </div>

          {saving && (
            <div className="field" style={{ marginTop: '1rem' }}>
              <label htmlFor="upload-progress">{t(dict.uploading, { percent: progress })}</label>
              <progress id="upload-progress" className="progress" max="100" value={progress} />
            </div>
          )}
          <div className="actions">
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? dict.saving : dict.save}</button>
            <button type="button" className="btn btn-outline" onClick={() => setEditing(null)} disabled={saving}>{dict.cancel}</button>
          </div>
        </form>
      )}

      <form className="filters" onSubmit={onSearch} role="search">
        <div className="field">
          <label htmlFor="admin-q">{dict.search}</label>
          <input id="admin-q" name="q" type="search" defaultValue={query.q} />
        </div>
        <div className="field">
          <label htmlFor="admin-when">{dict.eventDate}</label>
          <select id="admin-when" name="when" defaultValue={query.when}>
            <option value="upcoming">{dict.upcoming}</option>
            <option value="past">{dict.past}</option>
            <option value="">{dict.all}</option>
          </select>
        </div>
        <div className="filter-actions">
          <button type="submit" className="btn btn-outline">{dict.search}</button>
        </div>
      </form>

      {!data ? (
        <p>{dict.loading}</p>
      ) : data.items.length === 0 ? (
        <p className="panel">{dict.noItems}</p>
      ) : (
        <>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">{dict.fieldTitle}</th>
                  <th scope="col">{dict.eventDate}</th>
                  <th scope="col">{dict.location}</th>
                  <th scope="col">{dict.published}</th>
                  <th scope="col">{dict.actions}</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((ev) => {
                  const { date, time } = eventWhen(ev, locale);
                  return (
                    <tr key={ev.id}>
                      <td>{ev.title}</td>
                      <td>{date}{time && ` · ${time}`}</td>
                      <td>{ev.location || ''}</td>
                      <td>
                        <span className={ev.published ? 'badge' : 'badge badge-muted'}>{ev.published ? dict.published : dict.draft}</span>
                      </td>
                      <td>
                        <div className="row-actions">
                          {/* Drafts are not public yet, so "View" would show "not found" */}
                          {ev.published && (
                            <a className="btn btn-outline btn-sm" href={`/${locale}/events/${ev.slug}`} target="_blank" rel="noopener">{dict.view}</a>
                          )}
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => open(ev)}>{dict.edit}</button>
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(ev)}>{dict.delete}</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {data.pages > 1 && (
            <div className="pagination">
              <button type="button" className="btn btn-outline btn-sm" disabled={data.page <= 1} onClick={() => setQuery((q) => ({ ...q, page: q.page - 1 }))}>←</button>
              <span>{data.page} / {data.pages}</span>
              <button type="button" className="btn btn-outline btn-sm" disabled={data.page >= data.pages} onClick={() => setQuery((q) => ({ ...q, page: q.page + 1 }))}>→</button>
            </div>
          )}
        </>
      )}
    </>
  );
}
