'use client';

import { useEffect } from 'react';

// Smooth wheel scrolling (Lenis): the page glides to where the wheel sends it
// instead of stepping. `target` is the scrolling element, 'window' for the
// page itself, or null for none. SiteShell uses it for the home list, the side
// panel and the full-page view, on reading pages only (Playground pieces are
// heavy and keep native scrolling). Touch keeps the device's own scrolling,
// and it is off with "reduce motion". Anything that handles the wheel itself
// (the drag walls) carries data-lenis-prevent. The scrolling element keeps its
// instance as `lenis`, so a button can glide it somewhere (BackToTop).
export default function useSmoothScroll(target, { enabled = true, reduceMotion = false } = {}) {
  useEffect(() => {
    if (!enabled || reduceMotion || !target) return undefined;
    const wrapper = target === 'window' ? null : target;
    const scroller = wrapper ?? document.documentElement;

    let lenis = null;
    let frame = 0;
    let cancelled = false;
    import('lenis').then(({ default: Lenis }) => {
      if (cancelled) return;
      lenis = new Lenis({
        ...(wrapper ? { wrapper, content: wrapper.firstElementChild ?? wrapper } : {}),
        lerp: 0.1,
        // Horizontal swipes belong to the Musings rail.
        gestureOrientation: 'vertical',
      });
      scroller.lenis = lenis;
      const raf = (time) => {
        lenis.raf(time);
        frame = requestAnimationFrame(raf);
      };
      frame = requestAnimationFrame(raf);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      lenis?.destroy();
      if (lenis && scroller.lenis === lenis) delete scroller.lenis;
    };
  }, [target, enabled, reduceMotion]);
}
