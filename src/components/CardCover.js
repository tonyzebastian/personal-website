'use client';

import { useEffect, useRef, useState } from 'react';

// The drawing along the bottom of a musing card: an ink bird cover from
// public/covers/ (written by the ink-bird-motion skill). The still is a plain
// image. While its card is at the front and under the pointer, or focused from
// the keyboard, the loop plays over it; leaving goes back to the still. The
// loop's drawings are fetched the first time they are needed. Pointer devices
// only, and never with reduced motion.
const loops = new Map();
const load = (src) => {
  if (!loops.has(src)) {
    loops.set(src, fetch(`${src}.json`).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`${r.status}`)))).catch(() => {
      loops.delete(src); // try again next time
      return null;
    }));
  }
  return loops.get(src);
};

export default function CardCover({ src, current }) {
  const ref = useRef(null);
  const drawing = useRef(null);
  const [wanted, setWanted] = useState(false);
  const playing = wanted && current;

  useEffect(() => {
    const card = ref.current.closest('[data-card]');
    let over = false;
    let focused = false;
    const update = () => {
      const allowed = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches;
      setWanted(allowed && (over || focused));
      if (allowed && (over || focused)) load(src);
    };
    const enter = () => { over = true; update(); };
    const leave = () => { over = false; update(); };
    const focus = (event) => { focused = event.target.matches(':focus-visible'); update(); };
    const blur = () => { focused = false; update(); };
    card.addEventListener('pointerenter', enter);
    card.addEventListener('pointerleave', leave);
    card.addEventListener('focusin', focus);
    card.addEventListener('focusout', blur);
    return () => {
      card.removeEventListener('pointerenter', enter);
      card.removeEventListener('pointerleave', leave);
      card.removeEventListener('focusin', focus);
      card.removeEventListener('focusout', blur);
    };
  }, [src]);

  useEffect(() => {
    if (!playing) return undefined;
    const root = ref.current;
    const svg = drawing.current;
    let timer = 0;
    let stopped = false;
    load(src).then((loop) => {
      if (stopped || !loop) return;
      const { ms, paths, drawings, exposures } = loop;
      let i = 0;
      const show = () => {
        const [frame, ticks] = exposures[i];
        svg.innerHTML = drawings[frame].map((path) => paths[path]).join('');
        i = (i + 1) % exposures.length;
        timer = setTimeout(show, ticks * ms);
      };
      show();
      root.dataset.playing = '';
    });
    return () => {
      stopped = true;
      clearTimeout(timer);
      delete root.dataset.playing;
      svg.replaceChildren();
    };
  }, [playing, src]);

  return (
    <span ref={ref} data-fade className="musings-cover relative block flex-none">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${src}.svg`} alt="" width={144} height={89} loading="lazy" draggable={false} className="block h-auto w-full" />
      <svg ref={drawing} viewBox="0 0 144 89" className="absolute inset-0 size-full" />
    </span>
  );
}
