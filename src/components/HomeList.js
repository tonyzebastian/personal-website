// The home page content. It lives in the (site) layout so it stays on screen
// while a panel is open beside it.
import Hero from '@/components/Hero';
import CopyEmail from '@/components/CopyEmail';
import Musings from '@/components/Musings';
import Playground from '@/components/Playground';
import IntroFlow from '@/components/IntroFlow';
import LiquidGradient from '@/components/LiquidGradient';
import SideProjects from '@/components/SideProjects';
import { archivedProjects, bio, caseStudies, musings, sideProjects } from '@/lib/content';
import { playground } from '@/lib/playground';

// The reading column: 512px, centred, with the page gutters. On wide
// screens it centres in the left share, which the panel leaves free.
function Column({ className = '', children }) {
  return (
    <div className={`px-6 md:px-8 lg:w-(--list-share) ${className}`}>
      <div className="mx-auto w-full max-w-lg">{children}</div>
    </div>
  );
}

// Padding with a matching negative margin widens the hit area (short labels
// like "X" were tiny) without moving the text. The dotted underline is always
// there but transparent, so it fades in with the colour on hover.
const FOOTER_LINK =
  '-mx-2 -my-1.5 inline-block rounded-sm px-2 py-1.5 text-body/80 underline decoration-transparent decoration-dotted decoration-1 underline-offset-4 outline-none transition-[color,text-decoration-color] hover:text-ink hover:decoration-current focus-visible:ring-2 focus-visible:ring-ring';

const FOOTER_LINKS = [
  { label: 'X', href: bio.social.x },
  { label: 'LinkedIn', href: bio.social.linkedin },
  { label: 'GitHub', href: bio.social.github },
];

export default function HomeList() {
  return (
    // Each direct child of IntroFlow is one section of the page, and appears in
    // turn on the first load. Add new sections here.
    <IntroFlow className="flex flex-col gap-16 pt-16 pb-24 lg:pt-24 lg:pb-20">
      <Column className="intro-hero">
        <Hero />
      </Column>

      {/* Case studies: the Musings rail again, each card opening its case
          study full width. */}
      <Column>
        <Musings items={caseStudies} name="studies" title="Case studies" />
      </Column>

      {/* Side projects: things I run or make outside work, each with its logo
          and a line about it, and older ones folded away under "Show
          archived". */}
      <Column>
        <SideProjects projects={sideProjects} archived={archivedProjects} />
      </Column>

      <Column>
        <Musings items={musings} />
      </Column>

      <Column>
        <Playground
          items={playground.map((item) => ({
            href: item.type === 'link' ? item.href : `/playground/${item.slug}`,
            external: item.type === 'link' || item.newTab,
            title: item.title,
            kind: item.kind,
            size: item.size,
            cover: item.cover,
          }))}
        />
      </Column>

      {/* Footer, after shahimim.com: the year on the left, plain links on the
          right. "Email" copies the address. Below it a liquid gradient swirls
          slowly, running to the bottom edge of the list. */}
      <footer className="flex flex-col">
        <Column className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
            <p className="text-body/70">© 2027</p>
            <ul className="flex flex-wrap gap-x-8 gap-y-2">
              <li>
                <CopyEmail email={bio.email} className={FOOTER_LINK} />
              </li>
              {FOOTER_LINKS.map(({ label, href }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className={FOOTER_LINK}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Column>
        {/* The old Sundial footer's gradient with its settings (460px tall,
            the shader turned over, its top faded into the page), in soft
            greens instead of Sundial's white, peach and lavender (its white
            is a pale mint here, so the gaps between swirls still read as
            gradient rather than empty page). Only its top
            184px shows: the band is cropped there, where the page ends, so
            the wisps rise just below the row above (which sits in the faded
            part). */}
        <div className="relative -mt-12 h-46 overflow-clip -mb-24 lg:-mb-20">
          <div className="absolute inset-x-0 top-0 h-[460px]">
            <LiquidGradient
              color1="#E6F4EA"
              color2="#CDEBD6"
              color3="#9FD4B0"
              proportion={45}
              speed={30}
              softness={92}
              shaderFlip
              pageSurfaceMaskPx={265}
              topFade={{ heightPx: 265, color: 'var(--canvas)' }}
              pageFadePx={175}
            />
          </div>
        </div>
      </footer>
    </IntroFlow>
  );
}
