'use client';

import { useEffect, useRef } from 'react';

// The ink bird standing in the middle of the home footer, facing the reader. It
// keeps still until a mouse reaches it, then does one small thing (MOVES in
// lib/footer-bird.js), never the same one twice in a row, and goes back to
// standing. It always finishes, so leaving early doesn't cut it off. The moves
// load on the first hover. Decoration only: no click, and none of it with
// reduced motion. The cursor's visiting birds stay away from it (data-no-bird).
export default function FooterBird({ still, width, height, className = '' }) {
  const svg = useRef(null);
  const run = useRef({ timer: 0, busy: false, last: -1, gone: false });

  useEffect(() => {
    const state = run.current;
    state.gone = false;
    return () => {
      state.gone = true;
      state.busy = false;
      clearTimeout(state.timer);
    };
  }, []);

  const play = async (event) => {
    const state = run.current;
    if (event.pointerType !== 'mouse' || state.busy || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    state.busy = true;
    const loaded = await import('@/lib/footer-bird').catch(() => null);
    if (!loaded || state.gone) {
      state.busy = false;
      return;
    }
    const { MOVES, TICK } = loaded;
    // The first is always the tilted head; after that, any but the last one.
    const next = state.last < 0 ? 0 : (state.last + 1 + Math.floor(Math.random() * (MOVES.length - 1))) % MOVES.length;
    state.last = next;
    let i = 0;
    const show = () => {
      const frame = MOVES[next][i];
      svg.current.innerHTML = frame ? frame[0] : still;
      i += 1;
      if (frame) state.timer = setTimeout(show, frame[1] * TICK);
      else state.busy = false;
    };
    show();
  };

  return (
    <svg
      ref={svg}
      aria-hidden
      data-no-bird
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      onPointerEnter={play}
      className={`overflow-visible ${className}`}
      dangerouslySetInnerHTML={{ __html: still }}
    />
  );
}
