'use client';

import { useCallback, useEffect, useState } from 'react';
import { qs } from '@/lib/api';
import { categoryName, t } from '@/lib/format';
import { useAdmin } from './AdminShell';
import Notice from './Notice';

const dateInput = (value) => (value ? String(value).slice(0, 10) : '');

/** Removes empty file inputs so the API keeps the existing file */
function dropEmptyFiles(fd, names) {
  for (const name of names) {
    const file = fd.get(name);
    if (file && typeof file === 'object' && file.size === 0) fd.delete(name);
  }
}

export default function BooksManager({ startNew = false }) {
  const { api, upload, dict, locale } = useAdmin();
  const [categories, setCategories] = useState([]);
  const [data, setData] = useState(null);
  const [query, setQuery] = useState({ q: '', category: '', page: 1 });
  const [editing, setEditing] = useState(startNew ? {} : null);
  const [categoryId, setCategoryId] = useState('');
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  const load = useCallback(async () => {
    try {
      setData(await api(`/api/books${qs({ all: 1, limit: 20, ...query })}`));
    } catch (err) {
      setError(err.message);
    }
  }, [api, query]);

  useEffect(() => {
    api('/api/categories?type=BOOK').then(setCategories).catch((err) => setError(err.message));
  }, [api]);

  useEffect(() => {
    load();
  }, [load]);

  const selected = categories.find((c) => String(c.id) === String(categoryId));
  const dateMode = selected?.dateMode || 'NONE';

  function open(book) {
    setEditing(book);
    setCategoryId(book.categoryId ? String(book.categoryId) : '');
    setError(null);
    setMessage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    fd.set('published', form.elements.published.checked ? 'true' : 'false');
    dropEmptyFiles(fd, ['file', 'cover']);

    setProgress(0);
    setError(null);
    try {
      if (editing.id) await upload(`/api/books/${editing.id}`, fd, { method: 'PUT', onProgress: setProgress });
      else await upload('/api/books', fd, { onProgress: setProgress });
      setMessage(dict.saved);
      setEditing(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setProgress(null);
    }
  }

  async function onDelete(book) {
    if (!window.confirm(t(dict.confirmDelete, { name: book.title }))) return;
    try {
      await api(`/api/books/${book.id}`, { method: 'DELETE' });
      setMessage(dict.deleted);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  function onSearch(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setQuery({ q: fd.get('q'), category: fd.get('category'), page: 1 });
  }

  const saving = progress !== null;

  return (
    <>
      <div className="section-head">
        <h1>{dict.books}</h1>
        {!editing && categories.length > 0 && (
          <button type="button" className="btn btn-primary" onClick={() => open({})}>{dict.newBook}</button>
        )}
      </div>
      <Notice error={error} message={message} />
      {categories.length === 0 && data && <p className="alert alert-info">{dict.needCategory}</p>}

      {editing && (
        <form className="panel" onSubmit={onSubmit} key={editing.id || 'new'} encType="multipart/form-data">
          <h2>{editing.id ? dict.editBook : dict.newBook}</h2>
          <div className="form-grid">
            <div className="field full">
              <label htmlFor="title">{dict.fieldTitle}</label>
              <input id="title" name="title" type="text" required defaultValue={editing.title} />
            </div>
            <div className="field">
              <label htmlFor="categoryId">{dict.category}</label>
              <select id="categoryId" name="categoryId" required value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                <option value="">{dict.chooseCategory}</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{categoryName(c, locale)}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="language">{dict.language}</label>
              <select id="language" name="language" required defaultValue={editing.language || 'RW'}>
                <option value="RW">Kinyarwanda</option>
                <option value="EN">English</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="author">{dict.author}</label>
              <input id="author" name="author" type="text" defaultValue={editing.author || ''} />
            </div>

            {/* Date fields depend on the category (Sabbath School = quarter, Week of Prayer = dates) */}
            {(dateMode === 'NONE' || dateMode === 'QUARTER') && (
              <div className="field">
                <label htmlFor="year">{dict.year}</label>
                <input id="year" name="year" type="number" min="1800" max="2200" required={dateMode === 'QUARTER'} defaultValue={editing.year ?? ''} />
              </div>
            )}
            {dateMode === 'QUARTER' && (
              <div className="field">
                <label htmlFor="quarter">{dict.quarter}</label>
                <select id="quarter" name="quarter" required defaultValue={editing.quarter ?? ''}>
                  <option value="">—</option>
                  {[1, 2, 3, 4].map((q) => <option key={q} value={q}>{q}</option>)}
                </select>
              </div>
            )}
            {dateMode === 'DATE_RANGE' && (
              <>
                <div className="field">
                  <label htmlFor="startDate">{dict.startDate}</label>
                  <input id="startDate" name="startDate" type="date" required defaultValue={dateInput(editing.startDate)} />
                </div>
                <div className="field">
                  <label htmlFor="endDate">{dict.endDate}</label>
                  <input id="endDate" name="endDate" type="date" required defaultValue={dateInput(editing.endDate)} />
                </div>
              </>
            )}

            <div className="field full">
              <label htmlFor="description">{dict.description}</label>
              <textarea id="description" name="description" defaultValue={editing.description || ''} />
            </div>
            <div className="field">
              <label htmlFor="file">{dict.pdfFile}</label>
              <input id="file" name="file" type="file" accept="application/pdf,.pdf" required={!editing.id} aria-describedby="file-hint" />
              <span id="file-hint" className="hint">{editing.id ? dict.keepFile : dict.pdfHint}</span>
            </div>
            <div className="field">
              <label htmlFor="cover">{dict.cover}</label>
              <input id="cover" name="cover" type="file" accept="image/jpeg,image/png,image/webp" aria-describedby="cover-hint" />
              <span id="cover-hint" className="hint">{dict.imageHint}</span>
              {editing.coverPath && (
                <label className="checkbox"><input type="checkbox" name="removeCover" value="true" /> {dict.removeImage}</label>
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
          <label htmlFor="admin-category">{dict.category}</label>
          <select id="admin-category" name="category" defaultValue={query.category}>
            <option value="">—</option>
            {categories.map((c) => <option key={c.id} value={c.slug}>{categoryName(c, locale)}</option>)}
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
                  <th scope="col">{dict.category}</th>
                  <th scope="col">{dict.language}</th>
                  <th scope="col">{dict.year}</th>
                  <th scope="col">{dict.published}</th>
                  <th scope="col">{dict.actions}</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((b) => (
                  <tr key={b.id}>
                    <td>{b.title}</td>
                    <td>{categoryName(b.category, locale)}</td>
                    <td>{b.language}</td>
                    <td>{b.year ?? ''}{b.quarter ? ` · Q${b.quarter}` : ''}</td>
                    <td>
                      <span className={b.published ? 'badge' : 'badge badge-muted'}>{b.published ? dict.published : dict.draft}</span>
                    </td>
                    <td>
                      <div className="row-actions">
                        {/* Drafts are not public yet, so "View" would show "not found" */}
                        {b.published && (
                          <a className="btn btn-outline btn-sm" href={`/${locale}/library/${b.slug}`} target="_blank" rel="noopener">{dict.view}</a>
                        )}
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => open(b)}>{dict.edit}</button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(b)}>{dict.delete}</button>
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
