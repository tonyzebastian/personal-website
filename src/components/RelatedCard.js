import { musings } from '@/lib/content';
import { artFor } from '@/components/related-art/RelatedArt';
import SidedLink from '@/components/related-art/SidedLink';

// A quiet, wide card linking on from a page: the job pages' case-study page
// and related musings. A sibling of the home Musings cards (the same white
// paper, title and a short summary) laid out sideways, with a space on
// the left for an illustration (`illustration`, an image path; an empty
// tinted panel until there is one). It sits almost flat and lifts slightly on
// hover. Styles are `.related-card-*` in globals.css.
//   href       the page it opens. For a musing, its name, date, reading
//              time and summary come from `musings` in content.js
//   art        a small animated object for the left space; by default the
//              one artFor(href) picks in related-art/RelatedArt.js (a
//              job's badge, the drawing wall, a Sundial musing's scene, or the note)
//   show       'both', 'meta' (only the details line) or 'excerpt' (only
//              the summary). Musings default to 'meta', the rest to 'both';
//              case studies pass 'excerpt'
//   title, meta, excerpt
//              set them directly for any other page (or to override)
// The excerpt is a short summary written to fit two lines, so nothing is cut
// mid-sentence; line-clamp-2 only guards against a long one.
// A click always opens the page in the full-page view, even from the side
// panel (data-full-page, handled by SiteShell).


export default function RelatedCard({ href, title, meta, excerpt, illustration, art, show }) {
  const musing = musings.find((item) => item.link === href);
  show ??= musing ? 'meta' : 'both';
  const name = title ?? musing?.name;
  const details = show !== 'excerpt' && (meta ?? [musing?.date, musing?.readTime].filter(Boolean).join(' · '));
  const opening = show !== 'meta' && (excerpt ?? musing?.summary);

  return (
    <SidedLink href={href} data-full-page className="related-card group/related block rounded-[6px] outline-none">
      <span className="related-card-paper grid grid-cols-[6.5rem_1fr] overflow-hidden rounded-[6px] bg-paper @md:grid-cols-[9rem_1fr]">
        <span aria-hidden className="related-card-art relative flex items-center justify-center overflow-hidden">
          {!illustration && (art ?? artFor(href))}
          {illustration && (
            <img src={illustration} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
          )}
        </span>
        <span className="flex min-w-0 flex-col gap-1 p-4 @md:p-5">
          <span className="text-lg leading-tight font-semibold tracking-[-0.02em] text-ink">{name}</span>
          {details && <span className="text-body/70 tabular-nums">{details}</span>}
          {opening && <span className={`line-clamp-2 text-body/80 ${details ? 'mt-2' : 'mt-1'}`}>{opening}</span>}
        </span>
      </span>
    </SidedLink>
  );
}
