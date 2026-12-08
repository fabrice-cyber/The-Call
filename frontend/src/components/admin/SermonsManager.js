'use client';

import { useCallback, useEffect, useState } from 'react';
import { qs } from '@/lib/api';
import { categoryName, formatDate, t } from '@/lib/format';
import { useAdmin } from './AdminShell';
import Notice from './Notice';

function dropEmptyFiles(fd, names) {
  for (const name of names) {
    const file = fd.get(name);
    if (file && typeof file === 'object' && file.size === 0) fd.delete(name);
  }
}

export default function SermonsManager({ startNew = false }) {
  const { api, upload, dict, locale } = useAdmin();
  const [categories, setCategories] = useState([]);
  const [data, setData] = useState(null);
  const [query, setQuery] = useState({ q: '', type: '', page: 1 });
  const [editing, setEditing] = useState(startNew ? {} : null);
  const [type, setType] = useState('VIDEO');
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  const load = useCallback(async () => {
    try {
      setData(await api(`/api/sermons${qs({ all: 1, limit: 20, ...query })}`));
    } catch (err) {
      setError(err.message);
    }
  }, [api, query]);

  useEffect(() => {
    api('/api/categories?type=SERMON').then(setCategories).catch((err) => setError(err.message));
  }, [api]);

  useEffect(() => {
    load();
  }, [load]);

  function open(sermon) {
    setEditing(sermon);
    setType(sermon.type || 'VIDEO');
    setError(null);
    setMessage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    fd.set('published', form.elements.published.checked ? 'true' : 'false');
    dropEmptyFiles(fd, ['audio', 'thumbnail']);

    setProgress(0);
    setError(null);
    try {
      if (editing.id) await upload(`/api/sermons/${editing.id}`, fd, { method: 'PUT', onProgress: setProgress });
      else await upload('/api/sermons', fd, { onProgress: setProgress });
      setMessage(dict.saved);
      setEditing(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setProgress(null);
    }
  }

  async function onDelete(sermon) {
    if (!window.confirm(t(dict.confirmDelete, { name: sermon.title }))) return;
    try {
      await api(`/api/sermons/${sermon.id}`, { method: 'DELETE' });
      setMessage(dict.deleted);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  function onSearch(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setQuery({ q: fd.get('q'), type: fd.get('type'), page: 1 });
  }

  const saving = progress !== null;

  return (
    <>
      <div className="section-head">
        <h1>{dict.sermons}</h1>
        {!editing && <button type="button" className="btn btn-primary" onClick={() => open({})}>{dict.newSermon}</button>}
      </div>
      <Notice error={error} message={message} />

      {editing && (
        <form className="panel" onSubmit={onSubmit} key={editing.id || 'new'} encType="multipart/form-data">
          <h2>{editing.id ? dict.editSermon : dict.newSermon}</h2>
          <div className="form-grid">
            <div className="field full">
              <label htmlFor="title">{dict.fieldTitle}</label>
              <input id="title" name="title" type="text" required defaultValue={editing.title} />
            </div>
            <fieldset className="field full" style={{ border: 0, padding: 0, margin: 0 }}>
              <legend>{dict.sermonType}</legend>
              <div className="actions" style={{ margin: 0 }}>
                <label className="checkbox">
                  <input type="radio" name="type" value="VIDEO" checked={type === 'VIDEO'} onChange={() => setType('VIDEO')} /> {dict.video}
                </label>
                <label className="checkbox">
                  <input type="radio" name="type" value="AUDIO" checked={type === 'AUDIO'} onChange={() => setType('AUDIO')} /> {dict.audio}
                </label>
              </div>
            </fieldset>

            {type === 'VIDEO' ? (
              <div className="field full">
                <label htmlFor="youtubeUrl">{dict.youtubeUrl}</label>
                <input id="youtubeUrl" name="youtubeUrl" type="url" required defaultValue={editing.youtubeUrl || ''} aria-describedby="yt-hint" />
                <span id="yt-hint" className="hint">{dict.youtubeHint}</span>
              </div>
            ) : (
              <div className="field full">
                <label htmlFor="audio">{dict.audioFile}</label>
                <input id="audio" name="audio" type="file" accept="audio/*" required={!editing.audioPath} aria-describedby="audio-hint" />
                <span id="audio-hint" className="hint">{editing.audioPath ? dict.keepFile : dict.audioHint}</span>
              </div>
            )}

            <div className="field">
              <label htmlFor="speaker">{dict.speaker}</label>
              <input id="speaker" name="speaker" type="text" defaultValue={editing.speaker || ''} />
            </div>
            <div className="field">
              <label htmlFor="preachedAt">{dict.preachedAt}</label>
              <input id="preachedAt" name="preachedAt" type="date" defaultValue={editing.preachedAt ? editing.preachedAt.slice(0, 10) : ''} />
            </div>
            <div className="field">
              <label htmlFor="language">{dict.language}</label>
              <select id="language" name="language" required defaultValue={editing.language || 'RW'}>
                <option value="RW">Kinyarwanda</option>
                <option value="EN">English</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="categoryId">{dict.category}</label>
              <select id="categoryId" name="categoryId" defaultValue={editing.categoryId ?? ''}>
                <option value="">{dict.none}</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{categoryName(c, locale)}</option>)}
              </select>
            </div>
            <div className="field full">
              <label htmlFor="description">{dict.description}</label>
              <textarea id="description" name="description" defaultValue={editing.description || ''} />
            </div>
            <div className="field">
              <label htmlFor="thumbnail">{dict.thumbnail}</label>
              <input id="thumbnail" name="thumbnail" type="file" accept="image/jpeg,image/png,image/webp" aria-describedby="thumb-hint" />
              <span id="thumb-hint" className="hint">{dict.imageHint}</span>
              {editing.thumbnailPath && (
                <label className="checkbox"><input type="checkbox" name="removeThumbnail" value="true" /> {dict.removeImage}</label>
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
          <label htmlFor="admin-type">{dict.sermonType}</label>
          <select id="admin-type" name="type" defaultValue={query.type}>
            <option value="">—</option>
            <option value="VIDEO">{dict.video}</option>
            <option value="AUDIO">{dict.audio}</option>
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
                  <th scope="col">{dict.sermonType}</th>
                  <th scope="col">{dict.speaker}</th>
                  <th scope="col">{dict.preachedAt}</th>
                  <th scope="col">{dict.published}</th>
                  <th scope="col">{dict.actions}</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((s) => (
                  <tr key={s.id}>
                    <td>{s.title}</td>
                    <td>{s.type === 'VIDEO' ? dict.video : dict.audio} · {s.language}</td>
                    <td>{s.speaker || ''}</td>
                    <td>{s.preachedAt ? formatDate(s.preachedAt, locale) : ''}</td>
                    <td>
                      <span className={s.published ? 'badge' : 'badge badge-muted'}>{s.published ? dict.published : dict.draft}</span>
                    </td>
                    <td>
                      <div className="row-actions">
                        {/* Drafts are not public yet, so "View" would show "not found" */}
                        {s.published && (
                          <a className="btn btn-outline btn-sm" href={`/${locale}/sermons/${s.slug}`} target="_blank" rel="noopener">{dict.view}</a>
                        )}
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => open(s)}>{dict.edit}</button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(s)}>{dict.delete}</button>
                      </div>
                    </td>
                  </tr>
                ))}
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
