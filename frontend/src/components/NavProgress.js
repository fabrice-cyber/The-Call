'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

// Thin gold bar at the top of the window while the next page loads.
// It starts when a link inside the site is clicked (or a filter changes) and ends when the new page is shown.
export default function NavProgress() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const [state, setState] = useState('idle'); // idle | loading | done
  const timers = useRef({});

  const finish = useCallback(() => {
    clearTimeout(timers.current.show);
    clearTimeout(timers.current.giveUp);
    setState((s) => (s === 'loading' ? 'done' : s));
  }, []);

  useEffect(() => {
    const start = () => {
      clearTimeout(timers.current.show);
      clearTimeout(timers.current.giveUp);
      // Pages that open instantly (already loaded) finish before the bar appears
      timers.current.show = setTimeout(() => setState('loading'), 120);
      timers.current.giveUp = setTimeout(finish, 15000);
    };

    // Runs after Next.js has handled the click: links it navigates itself are marked defaultPrevented.
    // Normal page loads, downloads, new tabs and other sites are left to the browser.
    const onClick = (event) => {
      if (!event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      start();
    };

    window.addEventListener('click', onClick);
    window.addEventListener('navstart', start); // sent by the live filters
    return () => {
      window.removeEventListener('click', onClick);
      window.removeEventListener('navstart', start);
      clearTimeout(timers.current.show);
      clearTimeout(timers.current.giveUp);
    };
  }, [finish]);

  // The address changed: the new page is on screen
  useEffect(() => {
    finish();
  }, [pathname, search, finish]);

  useEffect(() => {
    if (state !== 'done') return undefined;
    const id = setTimeout(() => setState('idle'), 500);
    return () => clearTimeout(id);
  }, [state]);

  return (
    <div className="nav-progress" data-state={state} aria-hidden="true">
      <div className="nav-progress-bar" />
    </div>
  );
}
