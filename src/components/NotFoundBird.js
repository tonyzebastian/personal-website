'use client';

import { useEffect, useRef } from 'react';

// The 404 page's drawing: the ink bird holding on to a page that is running
// away. The still (public/covers/not_found.svg) shows first, and the loop
// plays over it once its drawings have loaded. With reduced motion, or if they
// don't load, the still stays. Both files are written by build-covers.mjs in
// the ink-bird-motion skill.
const SRC = '/covers/not_found';

export default function NotFoundBird({ className = '' }) {
  const still = useRef(null);
  const drawing = useRef(null);

  useEffect(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const [img, svg] = [still.current, drawing.current];
    let loop = null;
    let timer = 0;
    let i = 0;
    const show = () => {
      const [frame, ticks] = loop.exposures[i];
      svg.innerHTML = loop.drawings[frame].map((path) => loop.paths[path]).join('');
      i = (i + 1) % loop.exposures.length;
      timer = setTimeout(show, ticks * loop.ms);
    };
    const update = () => {
      clearTimeout(timer);
      const play = loop && !calm.matches;
      img.style.visibility = play ? 'hidden' : '';
      i = 0;
      if (play) show();
      else svg.replaceChildren();
    };
    const request = new AbortController();
    fetch(`${SRC}.json`, { signal: request.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        loop = data;
        update();
      })
      .catch(() => {});
    calm.addEventListener('change', update);
    return () => {
      request.abort();
      clearTimeout(timer);
      calm.removeEventListener('change', update);
      img.style.visibility = '';
      svg.replaceChildren();
    };
  }, []);

  return (
    <div className={`relative ${className}`} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={still} src={`${SRC}.svg`} alt="" width={144} height={89} draggable={false} className="block h-auto w-full" />
      <svg ref={drawing} viewBox="0 0 144 89" className="absolute inset-0 size-full" />
    </div>
  );
}
