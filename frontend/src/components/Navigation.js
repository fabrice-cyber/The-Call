'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { locales } from '@/i18n/config';

const LANGUAGE_LABELS = { rw: 'Kinyarwanda', en: 'English' };

export default function Navigation({ links, locale, labels }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the mobile menu after moving to another page
  useEffect(() => setOpen(false), [pathname]);

  const isActive = (link) => (link.exact ? pathname === link.href : pathname.startsWith(link.href));

  // Same page in the other language: /rw/library -> /en/library
  const switchTo = (target) => pathname.replace(/^\/(rw|en)(?=\/|$)/, `/${target}`);
  const remember = (target) => {
    document.cookie = `NEXT_LOCALE=${target}; path=/; max-age=31536000; samesite=lax`;
  };

  return (
    <div className="nav">
      <button
        type="button"
        className="btn btn-outline btn-sm nav-toggle"
        aria-expanded={open}
        aria-controls="nav-panel"
        onClick={() => setOpen((v) => !v)}
      >
        {labels.menu}
      </button>
      <div id="nav-panel" className="nav-panel" data-open={open}>
        <nav aria-label={labels.main}>
          <ul className="nav-list">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} aria-current={isActive(link) ? 'page' : undefined}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="lang-switch" aria-label={labels.language}>
          {locales.map((l) => (
            <li key={l}>
              <Link
                href={switchTo(l)}
                hrefLang={l}
                lang={l}
                aria-current={l === locale ? 'true' : undefined}
                onClick={() => remember(l)}
              >
                {LANGUAGE_LABELS[l]}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
