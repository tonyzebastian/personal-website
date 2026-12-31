'use client';

import { useCallback, useRef, useState } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { X } from '@phosphor-icons/react';

// An image in a musing that opens large in a lightbox (Base UI Dialog). It
// fills the column at its own proportions, with rounded corners and a
// hairline over its edge so white images still read. `rounded` swaps the
// corner radius (a Tailwind class).
//
// The lightbox is the storybook's (HeroBook): the page frosts over with blur
// and grain (`.book-backdrop`) and a small round close button sits just under the image.
// The image lifts off the page from its own place and size and settles in
// the middle; closing flies it
// back to its spot before the dialog unmounts. Its place on the page stays
// empty meanwhile, so it reads as the same piece of paper. Reduced motion
// keeps only a short fade.

const EASE = 'cubic-bezier(0.23, 1, 0.32, 1)'; // --ease-snappy
const OPEN_MS = 400;
const CLOSE_MS = 300;
const FADE_MS = 150;
// Room around the large image: top and bottom, the sides (phones, then
// from 768px), and the close button's row right under the image (its 32px
// plus the 16px gap), so it follows the image's size.
const PAD_Y = 32;
const PAD_SIDE = [20, 48];
const CLOSE_ROW = 48;

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function ZoomImage({ src, alt, width, height, rounded = 'rounded-xl' }) {
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState(null);
  const triggerRef = useRef(null);
  const imageRef = useRef(null);
  const backdropRef = useRef(null);
  const closeRef = useRef(null);
  const closing = useRef(false);

  // What lifts off the page.
  const piece = () => triggerRef.current;

  // The large image's size: as big as the screen allows at the thumbnail's
  // proportions, never past the file's own width.
  const fit = () => {
    const el = triggerRef.current;
    const aspect = el.offsetWidth / el.offsetHeight;
    const side = window.innerWidth >= 768 ? PAD_SIDE[1] : PAD_SIDE[0];
    const maxW = Math.min(window.innerWidth - side * 2, width ?? Infinity);
    const maxH = window.innerHeight - PAD_Y * 2 - CLOSE_ROW;
    const w = Math.min(maxW, maxH * aspect);
    return { width: Math.round(w), height: Math.round(w / aspect) };
  };

  // The transform that puts the large image over the thumbnail, tilt
  // included (from the thumbnail's own `rotate`, if any). Measured
  // untransformed: the thumbnail by its layout size and centre, the large
  // image at rest.
  const fromThumb = () => {
    const el = triggerRef.current;
    const t = el.getBoundingClientRect();
    const b = imageRef.current.getBoundingClientRect();
    const dx = t.left + t.width / 2 - (b.left + b.width / 2);
    const dy = t.top + t.height / 2 - (b.top + b.height / 2);
    const tilt = parseFloat(getComputedStyle(piece()).rotate) || 0;
    return `translate(${dx}px, ${dy}px) rotate(${tilt}deg) scale(${el.offsetWidth / b.width})`;
  };

  // Opening, run as the large image mounts (the portal can mount a frame
  // after `open` turns true): lift the piece off the page and frost the
  // page. The close button fades in once the image has nearly landed. Both
  // callbacks are stable, so they run once per mount.
  const attachImage = useCallback((node) => {
    imageRef.current = node;
    if (!node) return;
    const still = reducedMotion();
    piece().style.visibility = 'hidden';
    if (still) {
      node.animate({ opacity: [0, 1] }, { duration: FADE_MS, easing: EASE });
    } else {
      node.animate({ transform: [fromThumb(), 'none'] }, { duration: OPEN_MS, easing: EASE });
    }
    backdropRef.current?.animate({ opacity: [0, 1] }, { duration: still ? FADE_MS : 300, easing: EASE });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- reads refs only

  const attachClose = useCallback((node) => {
    closeRef.current = node;
    node?.animate({ opacity: [0, 1] }, { duration: 200, delay: reducedMotion() ? 0 : 250, easing: EASE, fill: 'backwards' });
  }, []);

  const close = () => {
    if (closing.current || !imageRef.current) return;
    closing.current = true;
    const still = reducedMotion();
    const duration = still ? FADE_MS : CLOSE_MS;
    const flight = still
      ? imageRef.current.animate({ opacity: [1, 0] }, { duration, easing: EASE, fill: 'forwards' })
      : imageRef.current.animate({ transform: ['none', fromThumb()] }, { duration, easing: EASE, fill: 'forwards' });
    backdropRef.current?.animate({ opacity: [1, 0] }, { duration, easing: EASE, fill: 'forwards' });
    closeRef.current?.animate({ opacity: [1, 0] }, { duration: FADE_MS, easing: EASE, fill: 'forwards' });
    flight.finished
      .catch(() => {})
      .then(() => {
        piece().style.visibility = '';
        closing.current = false;
        setOpen(false);
      });
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setSize(fit());
          setOpen(true);
        } else {
          close();
        }
      }}
    >
      <Dialog.Trigger
        ref={triggerRef}
        aria-label={`View larger: ${alt}`}
        data-cursor="View"
        className={`group relative block w-full overflow-hidden ${rounded} bg-body/[0.04] outline-none after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)] focus-visible:ring-3 focus-visible:ring-ring/50`}
      >
        <img
          src={src}
          alt=""
          width={width}
          height={height}
          loading="lazy"
          decoding="async"
          className="block h-auto w-full transition-[scale] duration-300 ease-snappy group-hover:scale-[1.015]"
        />
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Backdrop ref={backdropRef} className="book-backdrop fixed inset-0 z-[80] bg-canvas/20 backdrop-blur-[6px]" />
        <Dialog.Popup
          onClick={(event) => event.target === event.currentTarget && close()}
          style={{ paddingBlock: PAD_Y }}
          className="fixed inset-0 z-[81] flex flex-col items-center justify-center gap-4 outline-none"
        >
          <Dialog.Title className="sr-only">{alt}</Dialog.Title>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, sized by hand */}
          <img
            ref={attachImage}
            src={src}
            alt={alt}
            style={size ?? undefined}
            className="rounded-lg object-cover shadow-[0_2px_6px_rgb(0_0_0/0.08),0_28px_60px_-18px_rgb(0_0_0/0.35)]"
          />
          <Dialog.Close
            ref={attachClose}
            aria-label="Close"
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/30 text-ink/55 transition-[color,background-color] duration-200 ease-snappy outline-none hover:bg-white/55 hover:text-ink/80 focus-visible:bg-white/55 focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <X weight="bold" aria-hidden className="size-3.5" />
          </Dialog.Close>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
