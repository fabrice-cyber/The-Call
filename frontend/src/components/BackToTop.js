'use client';

import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';

// Round button that appears after scrolling down. Its gold ring shows how far down the page you are.
export default function BackToTop({ label }) {
  const [visible, setVisible] = useState(false);
  const buttonRef = useRef(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      buttonRef.current?.style.setProperty('--progress', progress.toFixed(3));
      setVisible(window.scrollY > 600);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  function toTop() {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    // Keyboard users continue from the top of the content, not from a button that disappears
    document.getElementById('main')?.focus({ preventScroll: true });
  }

  return (
    <button
      ref={buttonRef}
      type="button"
      className="back-to-top"
      data-visible={visible}
      aria-label={label}
      title={label}
      onClick={toTop}
    >
      <svg className="progress-ring" viewBox="0 0 52 52" aria-hidden="true">
        <circle className="ring-track" cx="26" cy="26" r="24" />
        <circle className="ring-fill" cx="26" cy="26" r="24" pathLength="1" />
      </svg>
      <Icon name="arrowUp" size={22} />
    </button>
  );
}
