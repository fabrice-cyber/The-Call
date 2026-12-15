'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { locales } from '@/i18n/config';

const LANGUAGE_LABELS = { rw: 'Kinyarwanda', en: 'English' };

export default function Navigation({ links, locale, labels }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const toggleRef = useRef(null);

  // Close the mobile menu after moving to another page
  useEffect(() => setOpen(false), [pathname]);

  // Give the header a shadow once the page is scrolled
  useEffect(() => {
    const header = rootRef.current?.closest('.site-header');
    if (!header) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      header.dataset.scrolled = window.scrollY > 4 ? 'true' : 'false';
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // While the mobile menu is open: Escape or a tap outside closes it
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    const onPointer = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  const isActive = (link) => (link.exact ? pathname === link.href : pathname.startsWith(link.href));

  // Same page in the other language: /rw/library -> /en/library
  const switchTo = (target) => pathname.replace(/^\/(rw|en)(?=\/|$)/, `/${target}`);
  const remember = (target) => {
    document.cookie = `NEXT_LOCALE=${target}; path=/; max-age=31536000; samesite=lax`;
  };

  return (
    <div className="nav" ref={rootRef}>
      <button
        ref={toggleRef}
        type="button"
        className="nav-toggle"
        aria-expanded={open}
        aria-controls="nav-panel"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="hamburger" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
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
              {/* No prefetch: on a book or sermon page this link is that same item, and loading
                  an item counts a view in the API (see BookCard) */}
              <Link
                href={switchTo(l)}
                prefetch={false}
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
