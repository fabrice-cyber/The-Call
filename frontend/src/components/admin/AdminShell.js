'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { t } from '@/lib/format';

// Admin pages talk straight to the API (large uploads skip the Next.js proxy)
export const API_BASE = process.env.NEXT_PUBLIC_API_URL || '';

const AdminContext = createContext(null);
export const useAdmin = () => useContext(AdminContext);

const TOKEN_KEY = 'churchAdminToken';
const USER_KEY = 'churchAdminUser';

export default function AdminShell({ locale, dict, children }) {
  const pathname = usePathname();
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(TOKEN_KEY);
      if (saved) {
        setToken(saved);
        setUser(JSON.parse(localStorage.getItem(USER_KEY) || 'null'));
      }
    } catch {
      /* storage blocked: the user simply has to log in */
    }
    setReady(true);
  }, []);

  const saveSession = (data) => {
    try {
      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    } catch {
      /* ignore */
    }
    setToken(data.token);
    setUser(data.user);
  };

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch {
      /* ignore */
    }
    setToken(null);
    setUser(null);
  }, []);

  /** JSON requests: api('/api/categories', { method: 'POST', json: {...} }) */
  const api = useCallback(
    async (path, { method = 'GET', json } = {}) => {
      const headers = { Authorization: `Bearer ${token}` };
      if (json !== undefined) headers['Content-Type'] = 'application/json';
      const res = await fetch(`${API_BASE}${path}`, {
        method,
        headers,
        body: json !== undefined ? JSON.stringify(json) : undefined,
        cache: 'no-store',
      });
      if (res.status === 401) {
        logout();
        throw new Error(dict.sessionExpired);
      }
      const data = res.status === 204 ? null : await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || dict.error);
      return data;
    },
    [token, logout, dict],
  );

  /** File uploads with a progress callback (useful on slow connections) */
  const upload = useCallback(
    (path, formData, { method = 'POST', onProgress } = {}) =>
      new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open(method, `${API_BASE}${path}`);
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100));
        };
        xhr.onload = () => {
          let data = null;
          try {
            data = JSON.parse(xhr.responseText);
          } catch {
            /* empty body */
          }
          if (xhr.status === 401) {
            logout();
            reject(new Error(dict.sessionExpired));
          } else if (xhr.status >= 200 && xhr.status < 300) resolve(data);
          else reject(new Error(data?.error || dict.error));
        };
        xhr.onerror = () => reject(new Error(dict.error));
        xhr.send(formData);
      }),
    [token, logout, dict],
  );

  const value = useMemo(() => ({ api, upload, user, logout, dict, locale }), [api, upload, user, logout, dict, locale]);

  if (!ready) return <p className="container admin">{dict.loading}</p>;
  if (!token) return <LoginForm dict={dict} onLogin={saveSession} />;

  const base = `/${locale}/admin`;
  const links = [
    { href: base, label: dict.dashboard, exact: true },
    { href: `${base}/categories`, label: dict.categories },
    { href: `${base}/books`, label: dict.books },
    { href: `${base}/sermons`, label: dict.sermons },
    { href: `${base}/events`, label: dict.events },
  ];

  return (
    <AdminContext.Provider value={value}>
      <div className="container admin">
        <div className="admin-bar">
          <nav aria-label={dict.title}>
            <ul className="admin-nav">
              {links.map((link) => {
                const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
                return (
                  <li key={link.href}>
                    <Link href={link.href} aria-current={active ? 'page' : undefined}>{link.label}</Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="admin-user">
            {user && <span>{t(dict.welcome, { name: user.name })}</span>}
            <button type="button" className="btn btn-outline btn-sm" onClick={logout}>{dict.logout}</button>
          </div>
        </div>
        {children}
      </div>
    </AdminContext.Provider>
  );
}

function LoginForm({ dict, onLogin }) {
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.get('email'), password: form.get('password') }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || dict.error);
      onLogin(data);
    } catch (err) {
      setError(err.message === 'Failed to fetch' ? dict.error : err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container">
      <form className="panel login-box stack" onSubmit={onSubmit}>
        <h1>{dict.loginTitle}</h1>
        <p className="muted" style={{ margin: 0 }}>{dict.loginText}</p>
        {error && <p className="alert alert-error" role="alert">{error}</p>}
        <div className="field">
          <label htmlFor="email">{dict.email}</label>
          <input id="email" name="email" type="email" autoComplete="username" required />
        </div>
        <div className="field">
          <label htmlFor="password">{dict.password}</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required />
        </div>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? dict.loggingIn : dict.login}
        </button>
      </form>
    </div>
  );
}
