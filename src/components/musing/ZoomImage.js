'use client';

import { useState } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { X } from '@phosphor-icons/react';

// An image in a musing that opens large in a lightbox (Base UI Dialog, like
// the Juny Made gallery). It fills the column at its own proportions, with
// rounded corners and a hairline over its edge so white images still read.
export default function ZoomImage({ src, alt, width, height }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        aria-label={`View larger: ${alt}`}
        data-cursor="View"
        className="group relative block w-full overflow-hidden rounded-xl bg-body/[0.04] outline-none after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)] focus-visible:ring-3 focus-visible:ring-ring/50"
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
        <Dialog.Backdrop className="fixed inset-0 z-[70] bg-black/40 backdrop-blur-[2px] transition-opacity duration-200 ease-snappy data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <Dialog.Popup className="fixed inset-3 z-[70] flex items-center justify-center outline-none transition-[opacity,scale] duration-200 ease-snappy data-[ending-style]:scale-[0.98] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.98] data-[starting-style]:opacity-0 md:inset-8">
          <Dialog.Title className="sr-only">{alt}</Dialog.Title>
          <img src={src} alt={alt} className="max-h-full max-w-full rounded-xl bg-paper object-contain shadow-2xl" />
          <Dialog.Close
            aria-label="Close"
            className="absolute top-0 right-0 grid size-9 place-items-center rounded-lg bg-paper text-body/80 shadow-md transition-colors outline-none hover:text-ink focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <X weight="bold" aria-hidden className="size-4" />
          </Dialog.Close>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
