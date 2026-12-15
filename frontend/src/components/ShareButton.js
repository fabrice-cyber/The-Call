'use client';

import { useEffect, useState } from 'react';
import Icon from './Icon';

// Opens the phone's share menu (WhatsApp, SMS…). Where there is none, copies the link instead.
export default function ShareButton({ title, labels, className = 'btn btn-ghost' }) {
  const [ready, setReady] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => setReady(true), []);

  useEffect(() => {
    if (!copied) return undefined;
    const id = setTimeout(() => setCopied(false), 2200);
    return () => clearTimeout(id);
  }, [copied]);

  // Needs JavaScript, so it only appears once that is running
  if (!ready) return null;

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return; // the visitor closed the menu
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      window.prompt(labels.share, url);
    }
  }

  return (
    <>
      <button type="button" className={className} onClick={share} data-copied={copied || undefined}>
        <Icon name={copied ? 'check' : 'share'} size={18} />
        {copied ? labels.copied : labels.share}
      </button>
      <span className="visually-hidden" role="status">{copied ? labels.copied : ''}</span>
    </>
  );
}
