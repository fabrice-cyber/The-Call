'use client';

import { useEffect, useState } from 'react';
import Icon from './Icon';

// Small button that copies a phone number or email address, with a tick to confirm.
export default function CopyButton({ value, label, copiedLabel }) {
  const [ready, setReady] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => setReady(true), []);

  useEffect(() => {
    if (!copied) return undefined;
    const id = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(id);
  }, [copied]);

  if (!ready) return null;

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      window.prompt(label, value);
    }
  }

  return (
    <>
      <button
        type="button"
        className="copy-btn"
        onClick={copy}
        aria-label={`${label}: ${value}`}
        data-tooltip={copied ? copiedLabel : label}
        data-copied={copied || undefined}
      >
        <Icon name={copied ? 'check' : 'copy'} size={17} />
      </button>
      <span className="visually-hidden" role="status">{copied ? copiedLabel : ''}</span>
    </>
  );
}
