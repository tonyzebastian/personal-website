import { ArrowUpRight } from '@phosphor-icons/react/ssr';
import { PanelLink } from '@/components/panel/ActivePath';

// A home "Side projects" row: the project's logo as a 48px tile on the left,
// its name with a short line about it below, at every width. Opens its page
// in the panel like `Row`, and stays highlighted while that page is open.
//   external   an outside site (archived projects): opens in a new tab, with
//              an ↗ beside the name on hover, its icon small on a soft tile
const ROW =
  'group -mx-3 flex items-center gap-4 rounded-md px-3 py-2.5 text-base outline-none transition-[background-color,box-shadow] hover:bg-body/[0.03] focus-visible:bg-body/[0.05] focus-visible:ring-2 focus-visible:ring-ring data-active:bg-paper data-active:shadow-[0_0_0_1px_var(--color-green-700),0_1px_3px_rgb(0_0_0/0.04)]';

export default function ProjectRow({ href, logo, title, summary, external = false }) {
  const body = (
    <>
      {external ? (
        // Archived projects' icons sit small on a soft tile of their own.
        <span className="grid size-12 shrink-0 place-items-center rounded-md bg-[#efebe5] shadow-[0_0_0_1px_rgb(0_0_0/0.05)]">
          <img src={logo} alt="" width={28} height={28} loading="lazy" decoding="async" className="size-7" />
        </span>
      ) : (
        <img
          src={logo}
          alt=""
          width={48}
          height={48}
          loading="lazy"
          decoding="async"
          className="size-12 shrink-0 rounded-md shadow-[0_0_0_1px_rgb(0_0_0/0.06)]"
        />
      )}
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="flex items-center gap-1 font-medium text-ink">
          {title}
          {external && (
            <ArrowUpRight
              weight="bold"
              aria-hidden
              className="size-3.5 text-body/40 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
            />
          )}
        </span>
        <span className="text-body/70">{summary}</span>
      </span>
    </>
  );

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={ROW}>
        {body}
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    );
  }
  return (
    <PanelLink href={href} className={ROW}>
      {body}
    </PanelLink>
  );
}
