'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

// Library and sermon filters that update the results as you choose, without reloading the page.
// The HTML is still a normal GET form and normal links, so everything works without JavaScript too.

const FilterContext = createContext(null);

/**
 * Wraps the filters and results. While new results load, the old ones fade back (see .filter-region).
 * busyLabel: read out by screen readers while the new results load ("Updating results…").
 */
export function FilterRegion({ className, busyLabel, children }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const scrollTarget = useRef(null);

  const navigate = useCallback(
    (url, { replace = false, scrollTo = null } = {}) => {
      window.dispatchEvent(new Event('navstart')); // starts the loading bar (NavProgress)
      scrollTarget.current = scrollTo;
      startTransition(() => {
        if (replace) router.replace(url, { scroll: false });
        else router.push(url, { scroll: false });
      });
    },
    [router],
  );

  // After changing page, bring the top of the results back into view
  useEffect(() => {
    if (isPending || !scrollTarget.current) return;
    const target = document.getElementById(scrollTarget.current);
    scrollTarget.current = null;
    if (target && target.getBoundingClientRect().top < 0) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
  }, [isPending]);

  return (
    <FilterContext.Provider value={navigate}>
      <div className={className} data-pending={isPending ? 'true' : undefined} aria-busy={isPending || undefined}>
        {children}
      </div>
      {/* Outside the busy area: screen readers hold back announcements from inside it until loading ends */}
      <span className="visually-hidden" role="status">{isPending ? busyLabel : ''}</span>
    </FilterContext.Provider>
  );
}

/**
 * GET form that applies itself: dropdowns at once, the search box shortly after typing stops.
 * values: the filters in the address bar, so the fields can follow links and back/forward.
 */
export function FilterForm({ action, values, className, children }) {
  const navigate = useContext(FilterContext);
  const formRef = useRef(null);
  const typing = useRef(null);
  const [enhanced, setEnhanced] = useState(false);

  useEffect(() => {
    setEnhanced(Boolean(navigate));
    return () => clearTimeout(typing.current);
  }, [navigate]);

  // Show the current filters after a chip, "Clear" or the back button changed them
  // (the field being typed in is left alone)
  const valuesKey = JSON.stringify(values);
  useEffect(() => {
    const current = JSON.parse(valuesKey);
    for (const field of formRef.current.elements) {
      if (!(field.name in current) || field.type === 'hidden' || field === document.activeElement) continue;
      field.value = current[field.name] ?? '';
    }
  }, [valuesKey]);

  function apply({ replace = false } = {}) {
    clearTimeout(typing.current);
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(formRef.current)) {
      if (typeof value === 'string' && value.trim()) params.set(key, value.trim());
    }
    const query = params.toString();
    const url = `${action}${query ? `?${query}` : ''}`;
    if (url !== window.location.pathname + window.location.search) navigate(url, { replace });
  }

  return (
    <form
      ref={formRef}
      className={className}
      action={action}
      method="get"
      role="search"
      data-enhanced={enhanced ? 'true' : undefined}
      onSubmit={(e) => {
        if (!navigate) return;
        e.preventDefault();
        apply();
      }}
      onChange={(e) => {
        if (navigate && e.target.tagName === 'SELECT') apply();
      }}
      onInput={(e) => {
        if (!navigate || e.target.type !== 'search') return;
        clearTimeout(typing.current);
        // Typing replaces the history entry, so Back does not step through every letter
        typing.current = setTimeout(() => apply({ replace: true }), 450);
      }}
    >
      {children}
    </form>
  );
}

/** Link that updates the results in place (filter chips, "Clear", page numbers). */
export function FilterLink({ href, scrollTo, children, ...props }) {
  const navigate = useContext(FilterContext);
  return (
    <Link
      href={href}
      {...props}
      onClick={(e) => {
        if (!navigate || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        navigate(href, { scrollTo });
      }}
    >
      {children}
    </Link>
  );
}
