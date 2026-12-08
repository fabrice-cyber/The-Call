'use client';

import { useCallback, useEffect, useState } from 'react';
import { t } from '@/lib/format';
import { useAdmin } from './AdminShell';
import Notice from './Notice';

export default function CategoriesManager({ startNew = false }) {
  const { api, dict, locale } = useAdmin();
  const [items, setItems] = useState(null);
  const [editing, setEditing] = useState(startNew ? {} : null); // null = form closed, {} = new
  const [formType, setFormType] = useState('BOOK');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  const load = useCallback(async () => {
    try {
      setItems(await api('/api/categories?all=1'));
    } catch (err) {
      setError(err.message);
    }
  }, [api]);

  useEffect(() => {
    load();
  }, [load]);

  function open(category) {
    setEditing(category);
    setFormType(category.type || 'BOOK');
    setError(null);
    setMessage(null);
  }

  async function onSubmit(e) {
    e.preventDefault();
    const json = Object.fromEntries(new FormData(e.currentTarget).entries());
    setSaving(true);
    setError(null);
    try {
      if (editing.id) await api(`/api/categories/${editing.id}`, { method: 'PUT', json });
      else await api('/api/categories', { method: 'POST', json });
      setMessage(dict.saved);
      setEditing(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(category) {
    const name = locale === 'rw' ? category.nameRw : category.nameEn;
    if (!window.confirm(t(dict.confirmDelete, { name }))) return;
    try {
      await api(`/api/categories/${category.id}`, { method: 'DELETE' });
      setMessage(dict.deleted);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <div className="section-head">
        <h1>{dict.categories}</h1>
        {!editing && (
          <button type="button" className="btn btn-primary" onClick={() => open({})}>{dict.newCategory}</button>
        )}
      </div>
      <Notice error={error} message={message} />

      {editing && (
        <form className="panel" onSubmit={onSubmit} key={editing.id || 'new'}>
          <h2>{editing.id ? dict.editCategory : dict.newCategory}</h2>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="nameRw">{dict.nameRw}</label>
              <input id="nameRw" name="nameRw" type="text" lang="rw" required defaultValue={editing.nameRw} />
            </div>
            <div className="field">
              <label htmlFor="nameEn">{dict.nameEn}</label>
              <input id="nameEn" name="nameEn" type="text" lang="en" required defaultValue={editing.nameEn} />
            </div>
            <div className="field">
              <label htmlFor="type">{dict.type}</label>
              <select id="type" name="type" value={formType} onChange={(e) => setFormType(e.target.value)}>
                <option value="BOOK">{dict.typeBOOK}</option>
                <option value="SERMON">{dict.typeSERMON}</option>
              </select>
            </div>
            {formType === 'BOOK' && (
              <div className="field">
                <label htmlFor="dateMode">{dict.dateMode}</label>
                <select id="dateMode" name="dateMode" defaultValue={editing.dateMode || 'NONE'}>
                  <option value="NONE">{dict.dateModeNONE}</option>
                  <option value="QUARTER">{dict.dateModeQUARTER}</option>
                  <option value="DATE_RANGE">{dict.dateModeDATE_RANGE}</option>
                </select>
              </div>
            )}
            <div className="field full">
              <label htmlFor="descriptionRw">{dict.descriptionRw}</label>
              <textarea id="descriptionRw" name="descriptionRw" lang="rw" defaultValue={editing.descriptionRw || ''} />
            </div>
            <div className="field full">
              <label htmlFor="descriptionEn">{dict.descriptionEn}</label>
              <textarea id="descriptionEn" name="descriptionEn" lang="en" defaultValue={editing.descriptionEn || ''} />
            </div>
            <div className="field">
              <label htmlFor="sortOrder">{dict.sortOrder}</label>
              <input id="sortOrder" name="sortOrder" type="number" defaultValue={editing.sortOrder ?? 0} />
            </div>
            <div className="field">
              <label htmlFor="slug">{dict.slug}</label>
              <input id="slug" name="slug" type="text" defaultValue={editing.slug || ''} placeholder="sabbath-school" />
            </div>
          </div>
          <div className="actions">
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? dict.saving : dict.save}</button>
            <button type="button" className="btn btn-outline" onClick={() => setEditing(null)}>{dict.cancel}</button>
          </div>
        </form>
      )}

      {!items ? (
        <p>{dict.loading}</p>
      ) : items.length === 0 ? (
        <p className="panel">{dict.noItems}</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">{dict.nameRw}</th>
                <th scope="col">{dict.nameEn}</th>
                <th scope="col">{dict.type}</th>
                <th scope="col">{dict.items}</th>
                <th scope="col">{dict.actions}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.id}>
                  <td lang="rw">{c.nameRw}</td>
                  <td lang="en">{c.nameEn}</td>
                  <td>
                    {dict[`type${c.type}`]}
                    {c.type === 'BOOK' && c.dateMode !== 'NONE' && (
                      <><br /><small className="muted">{dict[`dateMode${c.dateMode}`]}</small></>
                    )}
                  </td>
                  <td>{c.type === 'BOOK' ? c._count.books : c._count.sermons}</td>
                  <td>
                    <div className="row-actions">
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => open(c)}>{dict.edit}</button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(c)}>{dict.delete}</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
