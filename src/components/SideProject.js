import { notFound } from 'next/navigation';
import { sideProjects, junyMadePage, dalalPrintsPage, tonyMakeFilmsPage } from '@/lib/content';
import PanelPage, { STRETCH_TEXT } from '@/components/panel/PanelPage';
import PhotoGrid from '@/components/PhotoGrid';
import LinkedText from '@/components/LinkedText';
import YouTubeEmbed from '@/components/YouTubeEmbed';
import PosterWall from '@/components/PosterWall';

// One side project, opened from the home "Side projects" list: Dalal Prints
// (/dalal-prints), Tony Make Films (/film) and Juny Made (/juny-made). Each
// route is a thin page that renders `SideProject` with its slug. Dalal Prints and Juny Made are set like the
// job pages (18px text, their link in the details line) with their images
// below (`dalalPrintsPage`, `junyMadePage`); Tony Make Films the same way,
// with its films (`tonyMakeFilmsPage`).
const find = (slug) => sideProjects.find((item) => item.slug === slug);

export function sideProjectMetadata(slug) {
  const item = find(slug);
  if (!item) return {};
  const title = `${item.title} ✦ Tony Sebastian`;
  const url = `https://www.tonyzeb.com${item.path}`;
  return {
    title,
    description: item.description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: item.description,
      url,
      images: [{ url: '/preview.png', width: 1200, height: 630, alt: 'Tony Sebastian, visual product designer' }],
    },
  };
}

export default function SideProject({ slug }) {
  const item = find(slug);
  if (!item) notFound();

  if (slug === 'dalal-prints') {
    return (
      <PanelPage title={item.title} meta={[item.kind]} href={dalalPrintsPage.x} linkLabel="@dalalprints on X" stretch>
        <div className={`flex flex-col gap-6 ${STRETCH_TEXT}`}>
          {dalalPrintsPage.paragraphs.map((text) => (
            <p key={text} className="text-[18px]">
              <LinkedText text={text} links={dalalPrintsPage.links} />
            </p>
          ))}
        </div>
        {/* In the side panel the box runs nearly edge to edge (16px from the
            panel's sides and bottom) and down to the bottom of the panel (at
            least 420px); elsewhere it keeps a tall shape. */}
        <div className="group/wall relative mt-2 aspect-[3/5] overflow-hidden rounded-xl @xl:aspect-[4/5] in-data-fills:mx-4 in-data-fills:mb-4 in-data-fills:rounded-t-none in-data-fills:rounded-b-[12px] in-data-fills:aspect-auto! in-data-fills:min-h-[420px] in-data-fills:flex-1">
          <PosterWall />
          {/* A hint that fades in while the pointer is over the wall (always
              shown on touch screens). */}
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-paper/90 px-3 py-1 text-[13px] text-body/80 opacity-0 shadow-sm backdrop-blur-sm transition-opacity duration-150 ease-snappy group-hover/wall:opacity-100 [@media(hover:none)]:opacity-100"
          >
            Drag to explore, click a poster to open it
          </span>
        </div>
      </PanelPage>
    );
  }

  return (
    <PanelPage
      title={item.title}
      meta={[item.kind]}
      {...(slug === 'juny-made' && { href: junyMadePage.instagram, linkLabel: 'Instagram' })}
      {...(slug === 'tony-make-films' && { href: tonyMakeFilmsPage.instagram, linkLabel: 'Instagram' })}
    >
      {slug === 'juny-made' ? (
        <JunyMade />
      ) : slug === 'tony-make-films' ? (
        <TonyMakeFilms />
      ) : (
        <p className="text-body/70">{item.description}</p>
      )}
    </PanelPage>
  );
}

// Juny Made, set like the job pages (18px text, its Instagram in the
// details line): the story, one piece from photo to finished embroidery and
// a few finished pieces.
function JunyMade() {
  const { paragraphs, steps, gallery } = junyMadePage;
  return (
    <>
      {paragraphs.map((text) => (
        <p key={text} className="text-[18px]">{text}</p>
      ))}

      <section aria-labelledby="juny-process" className="mt-4 flex flex-col gap-4">
        <h2 id="juny-process">From photo to finished piece</h2>
        <ol className="grid grid-cols-2 gap-x-3 gap-y-5">
          {steps.map((step, index) => (
            <li key={step.title} className="flex flex-col gap-2">
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-body/[0.04]">
                {step.image ? (
                  <img src={step.image} alt={step.alt ?? step.title} loading="lazy" decoding="async" className="size-full object-cover" />
                ) : (
                  <span className="absolute inset-0 grid place-items-center text-body/40">Image coming soon</span>
                )}
              </div>
              <div className="flex flex-col">
                <span className="font-medium text-ink">
                  <span className="text-body/40 tabular-nums">{index + 1}.</span> {step.title}
                </span>
                <span className="text-body/70">{step.caption}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="juny-pieces" className="mt-4 flex flex-col gap-4">
        <h2 id="juny-pieces">A few pieces</h2>
        <PhotoGrid images={gallery} />
      </section>
    </>
  );
}

// Tony Make Films: why I make films, then the films so far. Each shows a
// still from the film with a play button (like the AVRL video) and loads
// the video only when played.
function TonyMakeFilms() {
  const { paragraphs, films } = tonyMakeFilmsPage;
  return (
    <>
      {paragraphs.map((text) => (
        <p key={text} className="text-[18px]">{text}</p>
      ))}

      <section aria-label="Films" className="mt-4 flex flex-col gap-4">
        <ul className="flex flex-col gap-8">
          {films.map((film) => (
            <li key={film.src} className="flex flex-col gap-2">
              <YouTubeEmbed src={film.src} poster={film.poster} title={film.title} />
              {/* One line, like the Playground pieces: name | caption. */}
              <p className="flex min-h-8 items-center">
                <span className="font-medium text-ink">{film.title}</span>
                <span aria-hidden className="px-2.5 text-body/25">
                  |
                </span>
                <span className="text-body/70">{film.caption}</span>
              </p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
