import { ArrowUpRight } from '@phosphor-icons/react/ssr';
import PanelPage from '@/components/panel/PanelPage';
import RelatedCard from '@/components/RelatedCard';
import YouTubeEmbed from '@/components/YouTubeEmbed';
import AutoVideo from '@/components/ui/AutoVideo';
import { experience, musings } from '@/lib/content';
import { playgroundPages } from '@/lib/playground';
import ZoomImage from './ZoomImage';

// The building blocks of a musing, so every article reads the same as the job
// pages. A page is <Musing> holding <section>s of plain elements (h2, h3, p,
// ol, ul, strong), styled by `.musing` in globals.css (18px text, roomy
// spacing, hanging list markers), plus the blocks below for anything richer.

// The article: its title, reading time and date come from `musings` in
// content.js (matched by `href`). `related` (a path) ends it with a wavy rule
// and a card back to the page it belongs to: a job (its name, period, role and
// description from `experience`) or a Playground page.
export function Musing({ href, related, children }) {
  const musing = musings.find((item) => item.link === href);
  const card = related && cardFor(related);
  return (
    <PanelPage title={musing.name} meta={[musing.date, musing.readTime]}>
      <div className="musing">{children}</div>
      {card && (
        <>
          <div aria-hidden className="squiggle mt-10 mb-2" />
          <RelatedCard {...card} />
        </>
      )}
    </PanelPage>
  );
}

// The card's summary is the first sentence of the page's description, so it
// fits the card's two lines without being cut.
const firstSentence = (text) => text?.match(/^.*?[.!?](\s|$)/)?.[0].trim() ?? text;

// Also ends the case study pages (components/CaseStudy.js).
export function cardFor(path) {
  const job = experience.find((item) => `/${item.slug}` === path);
  if (job) {
    return { href: path, title: job.name, meta: `${job.period} · ${job.role}`, excerpt: firstSentence(job.description) };
  }
  const piece = playgroundPages.find((item) => `/playground/${item.slug}` === path);
  if (piece) {
    return { href: path, title: piece.title, meta: `Playground · ${piece.kind}`, excerpt: firstSentence(piece.description) };
  }
  return null;
}

// A quotation, with a thin green rule on its left.
export function Quote({ children }) {
  return <blockquote>{children}</blockquote>;
}

// Where a quote comes from: a small link under it, opening in a new tab.
export function Source({ href, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="musing-source -mt-2 inline-flex w-fit items-center gap-1 text-[15px] text-body/70 underline decoration-body/25 underline-offset-4 transition-colors hover:text-ink hover:decoration-body/50"
    >
      {children}
      <ArrowUpRight weight="bold" aria-hidden className="size-3.5" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

// An image, a looping clip (`video`, muted, plays while on screen), or a Vimeo
// video behind a cover (`vimeo` with `poster`), with an optional caption.
// Images open large on click.
//   src, alt, width, height   an image
//   video                      a short clip in place of an image
//   vimeo, poster, aspect      a Vimeo video { id, hash } and its cover
//   film, poster, aspect       a video file of our own, with sound, played behind
//                              its cover with our controls (like the films),
//                              muted until the reader turns the sound on
//                              (`silent` if it has none: no sound button)
export function Figure({ src, alt, width, height, video, vimeo, film, silent, poster, aspect, title, caption }) {
  return (
    <figure className="flex flex-col gap-2">
      {vimeo || film ? (
        <YouTubeEmbed vimeo={vimeo} src={film} startMuted silent={silent} poster={poster} aspect={aspect} title={title ?? alt} />
      ) : video ? (
        <div className="relative overflow-hidden rounded-xl bg-body/[0.04] after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]" style={{ aspectRatio: aspect }}>
          <AutoVideo src={video} aria-label={alt} className="block size-full object-cover" />
        </div>
      ) : (
        <ZoomImage src={src} alt={alt} width={width} height={height} />
      )}
      {caption && <figcaption className="text-[15px] text-body/70">{caption}</figcaption>}
    </figure>
  );
}

// Two or more images side by side under one caption, each opening large.
// Crop them to the same proportions so the row lines up.
// An image marked `wide` takes a whole row of its own, so two above one wide
// below makes a small grid.
//   images   [{ src, alt, width, height, wide }]
export function FigureRow({ images, caption }) {
  return (
    <figure className="flex flex-col gap-2">
      <div className="grid grid-cols-2 items-start gap-3">
        {images.map(({ wide, ...image }) => (
          <div key={image.src} className={wide ? 'col-span-2' : undefined}>
            <ZoomImage {...image} />
          </div>
        ))}
      </div>
      {caption && <figcaption className="text-[15px] text-body/70">{caption}</figcaption>}
    </figure>
  );
}
