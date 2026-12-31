'use client';

import { useId, useState } from 'react';
import ProjectRow from '@/components/ProjectRow';

// The home "Side projects" section: the current projects, then the archived
// ones folded away below them. "Show archived" in the header (shown while the
// pointer is over the section, like the Musings and Playground view words)
// unfolds them, and becomes "Hide archived". The fold eases its height open
// (300ms, ease-snappy); while closed the archived rows are inert, so they are
// skipped by Tab and screen readers.
export default function SideProjects({ projects, archived }) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <section aria-labelledby={`${id}-title`} className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id={`${id}-title`} className="font-sans text-base font-semibold tracking-normal">
          Side projects
        </h2>
        <div className="view-toggle relative -mr-0.5 flex">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={`${id}-archived`}
            onClick={() => setOpen((value) => !value)}
            className="-my-1.5 rounded-sm px-1.5 py-1.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {open ? 'Hide archived' : 'Show archived'}
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {projects.map((item) => (
          <ProjectRow key={item.slug} href={item.path} logo={logo(item)} title={item.title} summary={item.summary} />
        ))}
      </div>

      <div
        id={`${id}-archived`}
        inert={!open}
        data-open={open || undefined}
        className="side-archive grid"
      >
        <div className="min-h-0 overflow-hidden">
          <div className="flex flex-col gap-2 pt-2">
            {archived.map((item) => (
              <ProjectRow
                key={item.slug}
                href={item.href}
                logo={logo(item)}
                title={item.title}
                summary={item.summary}
                external
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const logo = (item) => `/side-projects/logos/${item.slug}.webp`;
