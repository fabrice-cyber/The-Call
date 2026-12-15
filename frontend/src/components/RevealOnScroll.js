'use client';

import { useEffect } from 'react';

// Sections and cards marked with data-reveal fade up as they scroll into view.
// - Nothing that is already on screen when the page opens is hidden.
// - Without JavaScript, or for people who prefer less motion, everything simply shows.
// - Uses the Web Animations API, so it never changes the HTML that React manages.
const KEYFRAMES = [
  { opacity: 0, transform: 'translateY(28px)' },
  { opacity: 1, transform: 'none' },
];
const TIMING = { duration: 700, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' };
const STAGGER_MS = 80; // cards in the same row appear one after another
const MAX_STAGGER = 5;

export default function RevealOnScroll() {
  useEffect(() => {
    const motionOk = window.matchMedia('(prefers-reduced-motion: no-preference)');
    if (!motionOk.matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return undefined;

    const waiting = new Map(); // element -> its paused animation
    const seen = new WeakSet();

    const play = (animation, order) => {
      animation.effect.updateTiming({ delay: Math.min(order, MAX_STAGGER) * STAGGER_MS });
      animation.play();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        let order = 0;
        for (const entry of entries) {
          const animation = waiting.get(entry.target);
          if (!entry.isIntersecting || !animation) continue;
          waiting.delete(entry.target);
          observer.unobserve(entry.target);
          play(animation, order++);
        }
      },
      { rootMargin: '0px 0px -40px 0px' },
    );

    // isNew: added after the page was first shown (another page, new filter results)
    const prepare = (elements, isNew) => {
      let order = 0;
      for (const el of elements) {
        if (seen.has(el)) continue;
        seen.add(el);
        const { top, bottom } = el.getBoundingClientRect();
        const onScreen = top < window.innerHeight && bottom > 0;
        if (onScreen && !isNew) continue; // already visible: leave it alone
        if (bottom <= 0) continue; // above the screen
        const animation = el.animate(KEYFRAMES, TIMING);
        animation.pause();
        if (onScreen) {
          play(animation, order++);
        } else {
          waiting.set(el, animation);
          observer.observe(el);
        }
      }
    };

    const collect = (node, list) => {
      if (node.nodeType !== 1) return;
      if (node.matches('[data-reveal]')) list.push(node);
      list.push(...node.querySelectorAll('[data-reveal]'));
    };

    prepare(document.querySelectorAll('[data-reveal]'), false);

    const mutations = new MutationObserver((records) => {
      const added = [];
      for (const record of records) record.addedNodes.forEach((node) => collect(node, added));
      if (added.length) prepare(added, true);
      for (const el of waiting.keys()) {
        if (!el.isConnected) {
          observer.unobserve(el);
          waiting.delete(el);
        }
      }
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    // Show everything at once: before printing, or if the visitor turns on "reduce motion"
    const showAll = () => {
      for (const [el, animation] of waiting) {
        observer.unobserve(el);
        animation.cancel();
      }
      waiting.clear();
    };
    const onMotionChange = () => !motionOk.matches && showAll();
    window.addEventListener('beforeprint', showAll);
    motionOk.addEventListener?.('change', onMotionChange);

    return () => {
      showAll();
      observer.disconnect();
      mutations.disconnect();
      window.removeEventListener('beforeprint', showAll);
      motionOk.removeEventListener?.('change', onMotionChange);
    };
  }, []);

  return null;
}
