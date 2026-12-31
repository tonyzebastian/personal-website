'use client';

import { ArrowUp } from '@phosphor-icons/react';

// "↑ Top" in the home footer, in the style of BackLink. It scrolls whatever holds the list: the
// list column on wide screens, the page itself on smaller ones. Where smooth
// wheel scrolling runs, its Lenis does the gliding, so the two never pull
// against each other. With reduced motion it jumps.
function scrollerOf(element) {
  for (let el = element.parentElement; el && el !== document.body; el = el.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight) return el;
  }
  return document.documentElement;
}

export default function BackToTop() {
  const toTop = (event) => {
    const scroller = scrollerOf(event.currentTarget);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) scroller.scrollTo({ top: 0, behavior: 'instant' });
    else if (scroller.lenis) scroller.lenis.scrollTo(0, { duration: 1.2, easing: (t) => 1 - (1 - t) ** 4 });
    else scroller.scrollTo({ top: 0, behavior: 'smooth' });
    // From the keyboard, focus goes up as well, so the next Tab starts there.
    if (event.detail === 0) event.currentTarget.closest('[tabindex="-1"]')?.focus({ preventScroll: true });
  };

  return (
    // Padding with a matching negative margin widens the hit area without
    // moving the text.
    <button
      type="button"
      onClick={toTop}
      aria-label="Back to top"
      className="group -mx-2 -my-1.5 inline-flex items-center gap-1.5 rounded-sm px-2 py-1.5 text-body/70 transition-colors outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-ring"
    >
      <ArrowUp
        weight="bold"
        aria-hidden
        className="size-3.5 transition-transform duration-150 ease-snappy group-hover:-translate-y-0.5"
      />
      Top
    </button>
  );
}
