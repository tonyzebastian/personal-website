'use client';

import { useEffect, useRef } from 'react';

// The pointer drawn as a small green square, after shahimim.com. It sits
// exactly on the pointer (no trailing), shrinks over anything clickable and
// while pressed, and hides when the pointer leaves the window. Over a link a
// small green label slides out beside it saying what a click does (labelFor);
// any element can name its own with data-cursor="…". Fine pointers from
// 768px wide only: on touch or a narrow window it never shows and the native
// cursor is untouched. Styles are .square-cursor in globals.css.
//
// Same-origin iframes (the Pocket Worlds scenes) are their own documents, so
// the page's cursor: none doesn't reach into them and the page stops getting
// pointer events over them. Each one is bridged as it loads: the native
// cursor is hidden inside it too, and its pointer moves and presses drive the
// square, mapped to page coordinates (hover labels work on its elements too).
// Cross-origin iframes (YouTube) can't be reached and keep the native cursor.
const CLICKABLE = 'a, button, [role="button"], label, select, summary, input, textarea, [data-cursor]';

// What a click on this element does, or nothing for no label.
function labelFor(el) {
  const named = el.closest('[data-cursor]');
  if (named) return named.dataset.cursor;
  const link = el.closest('a[href]');
  if (!link) return '';
  const href = link.getAttribute('href');
  if (href.startsWith('mailto:')) return 'Email';
  if (link.target === '_blank' || /^https?:/.test(href)) return 'Visit ↗';
  // Playground pieces are things to open and play with; every other page
  // (jobs, musings, About) is something to read.
  if (href.startsWith('/playground/')) return 'Open';
  return 'Read';
}

export default function SquareCursor() {
  const ref = useRef(null);

  useEffect(() => {
    const query = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)');
    const root = document.documentElement;
    const el = ref.current;
    const text = el.querySelector('.square-cursor-label');
    let off = () => {};

    const start = () => {
      off();
      if (!query.matches) {
        delete root.dataset.squareCursor;
        return;
      }
      root.dataset.squareCursor = '';
      let over = null;
      const move = (event) => {
        el.style.translate = `${event.clientX}px ${event.clientY}px`;
        el.toggleAttribute('data-shown', true);
        if (event.target === over) return;
        over = event.target;
        el.toggleAttribute('data-over', !!over.closest?.(CLICKABLE));
        const label = over.closest ? labelFor(over) : '';
        // Keep the old words while the label fades out.
        if (label) text.textContent = label;
        el.toggleAttribute('data-label', !!label);
      };
      const down = () => el.toggleAttribute('data-down', true);
      const up = () => el.toggleAttribute('data-down', false);
      const leave = () => el.toggleAttribute('data-shown', false);

      // Bridged iframe documents, and how to undo each.
      const bridged = new Map();
      const bridge = (frame) => {
        let doc;
        try {
          doc = frame.contentDocument;
        } catch {
          return; // cross-origin
        }
        if (!doc?.head || bridged.has(doc)) return;
        const style = doc.createElement('style');
        style.textContent = '*, *::before, *::after { cursor: none !important; }';
        doc.head.appendChild(style);
        // The iframe's own coordinates, moved onto the page (and scaled, in
        // case it sits inside something transformed, like an opening lightbox).
        const relay = (event) => {
          const rect = frame.getBoundingClientRect();
          const scale = frame.clientWidth ? rect.width / frame.clientWidth : 1;
          move({
            clientX: rect.left + frame.clientLeft + event.clientX * scale,
            clientY: rect.top + frame.clientTop + event.clientY * scale,
            target: event.target,
          });
        };
        doc.addEventListener('pointermove', relay, { passive: true });
        doc.addEventListener('pointerdown', down);
        doc.addEventListener('pointerup', up);
        bridged.set(doc, () => {
          style.remove();
          doc.removeEventListener('pointermove', relay);
          doc.removeEventListener('pointerdown', down);
          doc.removeEventListener('pointerup', up);
        });
      };
      // Iframes already on the page, and any that load later (load events
      // don't bubble, but a capturing listener on document sees an iframe's;
      // one on window doesn't, as load events stop short of it).
      document.querySelectorAll('iframe').forEach(bridge);
      const loaded = (event) => {
        if (event.target instanceof HTMLIFrameElement) bridge(event.target);
      };

      window.addEventListener('pointermove', move, { passive: true });
      window.addEventListener('pointerdown', down);
      window.addEventListener('pointerup', up);
      document.addEventListener('load', loaded, true);
      root.addEventListener('pointerleave', leave);
      off = () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerdown', down);
        window.removeEventListener('pointerup', up);
        document.removeEventListener('load', loaded, true);
        root.removeEventListener('pointerleave', leave);
        bridged.forEach((undo) => undo());
        bridged.clear();
        el.toggleAttribute('data-shown', false);
      };
    };

    start();
    query.addEventListener('change', start);
    return () => {
      query.removeEventListener('change', start);
      off();
      delete root.dataset.squareCursor;
    };
  }, []);

  return (
    <div ref={ref} aria-hidden className="square-cursor">
      <span className="square-cursor-mark" />
      <span className="square-cursor-label" />
    </div>
  );
}
