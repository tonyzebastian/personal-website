'use client';

import { useEffect, useRef } from 'react';
import { createMood, createVisits } from '@/lib/cursor-mood';

// The pointer drawn as a small green square, after shahimim.com. It sits
// exactly on the pointer (no trailing), shrinks over anything clickable and
// while pressed, and hides when the pointer leaves the window. Over a link a
// small green label slides out beside it saying what a click does (labelFor);
// any element can name its own with data-cursor="…". Fine pointers from
// 768px wide only: on touch or a narrow window it never shows and the native
// cursor is untouched. When the pointer stays on something with a label, the
// ink bird may come up from behind it and act out the word (lib/cursor-bird.js);
// how long it takes to decide is up to its mood (lib/cursor-mood.js).
// Left still for a while, it may bring a bird or two that peck at the square as
// if it were food, and scatter when the pointer moves (lib/cursor-visitors.js).
// Styles are .square-cursor in globals.css.
//
// Same-origin iframes (the Pocket Worlds scenes) are their own documents, so
// the page's cursor: none doesn't reach into them and the page stops getting
// pointer events over them. Each one is bridged as it loads: the native
// cursor is hidden inside it too, and its pointer moves and presses drive the
// square, mapped to page coordinates (hover labels work on its elements too).
// Cross-origin iframes (YouTube) can't be reached and keep the native cursor.
const CLICKABLE = 'a, button, [role="button"], label, select, summary, input, textarea, [data-cursor]';

// The bird won't come up while the pointer is moving faster than this (pixels a
// millisecond); it looks again a moment later.
const CALM = 0.35;
const LOOK_AGAIN = 120;
// As long as its way back down (.square-cursor-bird in globals.css).
const BIRD_EXIT = 150;
// Places with a drawing of their own on hover, or that move under the pointer.
const NO_BIRD = '.musings-rail, .related-card, [data-no-bird]';

// Birds don't visit a pointer left over these: things that move, or are typed in.
const NO_VISIT = 'canvas, video, iframe, input, textarea, [contenteditable], [data-fills], [data-no-bird]';
// The pointer has to move this far to count, so a nudged desk doesn't.
const STIR = 4;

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
  const visitors = useRef(null);

  useEffect(() => {
    const query = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)');
    const root = document.documentElement;
    const el = ref.current;
    const text = el.querySelector('.square-cursor-label');
    const bird = el.querySelector('.square-cursor-bird');
    const drawing = bird.firstElementChild;
    const mark = el.querySelector('.square-cursor-mark');
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    let off = () => {};

    let rest = 0; // waiting to come up
    let playing = 0; // the next frame of the loop
    let gone = 0; // clearing up once it is back down
    let speed = 0; // the pointer's, smoothed, and where and when it last moved
    let last = { x: 0, y: 0, time: 0 };
    let scrolled = -Infinity; // when the page last scrolled
    const mood = createMood();
    const hideBird = () => {
      if (el.hasAttribute('data-bird')) mood.left(performance.now());
      clearTimeout(rest);
      rest = 0; // also stops one that is still loading
      clearTimeout(gone);
      el.toggleAttribute('data-bird', false);
      delete text.dataset.letters;
      gone = setTimeout(() => clearTimeout(playing), BIRD_EXIT);
    };
    const showBird = (word) => {
      hideBird();
      const comeUp = async () => {
        const now = performance.now();
        if ((now - last.time < LOOK_AGAIN && speed > CALM) || now - scrolled < LOOK_AGAIN) {
          rest = setTimeout(comeUp, LOOK_AGAIN);
          return;
        }
        const waiting = rest;
        const { loopFor, WIDTH, HEIGHT } = await import('@/lib/cursor-bird');
        if (waiting !== rest || !el.hasAttribute('data-label')) return;
        clearTimeout(gone);
        clearTimeout(playing);
        const { ms, frames, letters, restless } = loopFor(word);
        const pace = ms * mood.between([0.95, 1.12]);
        // Loops that read the word light each letter as the beak reaches it.
        if (letters) {
          text.replaceChildren(...[...word].map((letter) => {
            const part = document.createElement('i');
            part.textContent = letter;
            return part;
          }));
        }
        let frame = 0;
        const draw = () => {
          const now = frame++ % frames.length;
          drawing.innerHTML = frames[now];
          const on = letters?.[now];
          const newLetter = typeof on === 'number' && letters[now - 1] !== on;
          // It takes its time over some letters, and between rounds.
          const pause = newLetter ? mood.between([0, 260]) : now === 0 && frame > 1 && !restless ? mood.between([400, 1800]) : 0;
          if (!still.matches) playing = setTimeout(draw, pace + pause);
          if (!letters) return;
          text.toggleAttribute('data-letters', typeof on === 'number');
          [...text.children].forEach((part, i) => part.toggleAttribute('data-on', on === i));
        };
        bird.setAttribute('viewBox', `0 0 ${WIDTH} ${HEIGHT}`);
        bird.style.width = `${WIDTH}px`;
        bird.style.height = `${HEIGHT}px`;
        bird.style.left = `${text.offsetLeft + (text.offsetWidth - WIDTH) / 2}px`;
        bird.style.setProperty('--rise', `${Math.round(mood.between([240, 420]))}ms`);
        draw();
        el.toggleAttribute('data-bird', true);
      };
      rest = setTimeout(comeUp, mood.wait(performance.now()));
    };

    // Birds visiting a still cursor. `scare` sends off the ones that are here.
    const visits = createVisits();
    const layer = visitors.current;
    let idle = 0; // waiting for the next visit
    let scare = null;
    let over = null; // what the pointer is on
    let home = { x: 0, y: 0 }; // where it came to rest
    const wait = () => {
      clearTimeout(idle);
      idle = still.matches ? 0 : setTimeout(visit, visits.wait());
    };
    const welcome = () => !document.hidden && el.hasAttribute('data-shown') && !el.hasAttribute('data-over')
      && over?.isConnected && over.ownerDocument === document && !over.closest(NO_VISIT);
    async function visit() {
      const waiting = idle;
      if (!welcome()) return wait();
      const { invite } = await import('@/lib/cursor-visitors');
      if (waiting !== idle || !welcome()) return undefined;
      let bite = 1;
      scare = invite({
        layer,
        spot: home,
        // The square gives a little, loses a crumb and gets smaller. A big
        // bite is a piece carried off, so it leaves no crumb.
        onPeck: (side, big) => {
          bite = Math.max(0.6, bite - (big ? 0.22 : 0.04));
          mark.style.setProperty('--bite', bite);
          mark.animate([{ translate: '0 0' }, { translate: `${-side * 1.5}px 1px` }, { translate: '0 0' }], { duration: 140 });
          if (big) return;
          const crumb = document.createElement('i');
          crumb.style.translate = `${home.x + side * 5}px ${home.y}px`;
          layer.append(crumb);
          const far = side * mood.between([4, 16]);
          crumb.animate([
            { transform: 'none', opacity: 1 },
            { transform: `translate(${far * 0.6}px, ${-mood.between([4, 10])}px)`, opacity: 1, offset: 0.4 },
            { transform: `translate(${far}px, 7px)`, opacity: 1, offset: 0.8 },
            { transform: `translate(${far}px, 7px)`, opacity: 0 },
          ], { duration: mood.between([380, 620]) }).onfinish = () => crumb.remove();
        },
        onDone: () => settled(),
      });
      return scare ? undefined : wait();
    }
    // They have gone: the square is whole again, and the wait starts over.
    const settled = () => {
      scare = null;
      mark.style.removeProperty('--bite');
      visits.left();
      wait();
    };
    const stir = () => {
      if (scare) {
        scare(last);
        settled();
      } else wait();
    };

    const start = () => {
      off();
      if (!query.matches) {
        delete root.dataset.squareCursor;
        return;
      }
      root.dataset.squareCursor = '';
      let spot = null; // the labelled thing under the pointer
      const move = (event) => {
        el.style.translate = `${event.clientX}px ${event.clientY}px`;
        el.toggleAttribute('data-shown', true);
        const time = performance.now();
        const moved = Math.hypot(event.clientX - last.x, event.clientY - last.y) / Math.max(1, time - last.time);
        speed += (moved - speed) * 0.4;
        last = { x: event.clientX, y: event.clientY, time };
        if (Math.hypot(event.clientX - home.x, event.clientY - home.y) > STIR) {
          home = { x: event.clientX, y: event.clientY };
          stir();
        }
        look(event.target);
      };
      // Takes in what is under the pointer.
      const look = (target) => {
        if (target === over) return;
        over = target;
        el.toggleAttribute('data-over', !!over?.closest?.(CLICKABLE));
        const label = over?.closest ? labelFor(over) : '';
        const next = label ? over.closest('[data-cursor], a[href]') : null;
        // Keep the old words while the label fades out, and the letters the
        // bird is reading while the pointer moves about inside one link.
        if (label && (next !== spot || text.textContent !== label)) text.textContent = label;
        el.toggleAttribute('data-label', !!label);
        if (next === spot) return;
        spot = next;
        if (spot && !spot.closest(NO_BIRD)) showBird(label);
        else hideBird();
      };
      const down = () => {
        el.toggleAttribute('data-down', true);
        stir();
      };
      const up = () => el.toggleAttribute('data-down', false);
      const leave = () => {
        el.toggleAttribute('data-shown', false);
        el.toggleAttribute('data-label', false);
        over = null;
        spot = null;
        hideBird();
        stir();
      };

      // Scrolling moves the page under a still pointer without a pointer event,
      // so look again as it goes, at most once every LOOK_AGAIN.
      let looking = 0;
      const scroll = () => {
        stir();
        scrolled = performance.now();
        looking ||= setTimeout(() => {
          looking = 0;
          if (!el.hasAttribute('data-shown')) return;
          const under = document.elementFromPoint(last.x, last.y);
          // Still over the same iframe: what it is on in there hasn't moved.
          if (over && over.ownerDocument !== document && over.ownerDocument.defaultView?.frameElement === under) return;
          look(under);
        }, LOOK_AGAIN);
      };

      // Bridged iframe documents, and how to undo each. One is let go when its
      // iframe closes or moves on, or it would stay in memory for the whole visit.
      const bridged = new Map();
      const bridge = (frame) => {
        bridged.forEach((undo, old) => old.defaultView || undo());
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
        const view = doc.defaultView;
        const undo = () => {
          bridged.delete(doc);
          if (over?.ownerDocument === doc) look(null);
          view.removeEventListener('pagehide', hidden);
          style.remove();
          doc.removeEventListener('pointermove', relay);
          doc.removeEventListener('pointerdown', down);
          doc.removeEventListener('pointerup', up);
        };
        // Kept when the whole page is only set aside for the Back button.
        const hidden = (event) => {
          if (!event.persisted) undo();
        };
        view.addEventListener('pagehide', hidden);
        bridged.set(doc, undo);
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
      // Scrolling and typing disturb them too.
      document.addEventListener('scroll', scroll, { capture: true, passive: true });
      window.addEventListener('keydown', stir);
      off = () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerdown', down);
        window.removeEventListener('pointerup', up);
        document.removeEventListener('load', loaded, true);
        root.removeEventListener('pointerleave', leave);
        document.removeEventListener('scroll', scroll, true);
        clearTimeout(looking);
        window.removeEventListener('keydown', stir);
        bridged.forEach((undo) => undo());
        hideBird();
        clearTimeout(idle);
        idle = 0;
        scare?.stop();
        scare = null;
        layer.replaceChildren();
        mark.style.removeProperty('--bite');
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
    <>
      <div ref={visitors} aria-hidden className="square-cursor-visitors" />
      <div ref={ref} aria-hidden className="square-cursor">
        <span className="square-cursor-mark" />
        <svg className="square-cursor-bird"><g /></svg>
        <span className="square-cursor-label" />
      </div>
    </>
  );
}
