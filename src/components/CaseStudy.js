import { Fragment } from 'react';
import ZoomImage from '@/components/musing/ZoomImage';
import AutoVideo from '@/components/ui/AutoVideo';

// Renders case studies from src/lib/case-studies in the musings' reading style
// (`.musing` in globals.css: 18px text, sections 48px apart, hanging list
// markers). Each project has an optional title and sections that may hold a
// heading, a description, bullet points, media, cards or subsections. Images
// open large in a lightbox (ZoomImage) and clips play while on screen
// (AutoVideo), each framed like a musing's Figure.
//   intro      the page's summary, set as its opening paragraph
//   dividers   several projects on one page (/hypersonix/work): each gets its
//              title as a heading, with the faint wavy rule between them
export default function CaseStudy({ projects, intro, dividers = false }) {
  // With project titles on the page, section headings step down a level.
  const titled = projects.some((project) => project.title);
  const Heading = titled ? 'h3' : 'h2';
  const Sub = titled ? 'h4' : 'h3';

  return (
    <div className="musing case-study">
      {intro && <p>{intro}</p>}
      {projects.map((project, index) => (
        <Fragment key={project.title ?? index}>
          {dividers && index > 0 && <div aria-hidden className="squiggle" />}
          <article className="case-study-project">
            {project.title && <h2>{project.title}</h2>}
            {project.sections.map((section, i) => (
              <Section key={section.heading || i} section={section} title={project.title} Heading={Heading} Sub={Sub} />
            ))}
          </article>
        </Fragment>
      ))}
    </div>
  );
}

function Section({ section, title, Heading, Sub }) {
  const { heading, description, bulletPoints, images, cards, subsections } = section;

  return (
    <section>
      {heading && <Heading>{heading}</Heading>}
      {description && <p>{description}</p>}
      {bulletPoints?.length > 0 && (
        <ul>
          {bulletPoints.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      )}
      {images?.length > 0 && <Media items={images} alt={heading || title} />}
      {cards?.length > 0 && (
        <div className="grid gap-3 @lg:grid-cols-2">
          {cards.map((card) => (
            <div key={card.title} className="case-study-card">
              <h4>{card.title}</h4>
              <p>{card.description}</p>
            </div>
          ))}
        </div>
      )}
      {subsections?.map((sub) => {
        const media = sub.images || (sub.media ? [sub.media] : []);
        return (
          <div key={sub.title} className="case-study-sub">
            <Sub>{sub.title}</Sub>
            <p>{sub.description}</p>
            {media.length > 0 && <Media items={media} alt={sub.title} />}
          </div>
        );
      })}
    </section>
  );
}

const isVideo = (src) => /\.(mp4|mov|webm)$/i.test(src);

// One item fills the column; more sit two to a row, each at its own
// proportions.
function Media({ items, alt }) {
  return (
    <div className={`grid items-start gap-3 ${items.length > 1 ? '@lg:grid-cols-2' : ''}`}>
      {items.map((src) =>
        isVideo(src) ? (
          <div
            key={src}
            className="relative overflow-hidden rounded-xl bg-body/[0.04] after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]"
          >
            <AutoVideo src={src} aria-label={alt} className="block h-auto w-full" />
          </div>
        ) : (
          <ZoomImage key={src} src={src} alt={alt} />
        )
      )}
    </div>
  );
}
