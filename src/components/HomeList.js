// The home page content. It lives in the (site) layout so it stays on screen
// while a panel is open beside it.
import BackToTop from '@/components/BackToTop';
import FooterBird from '@/components/FooterBird';
import Hero from '@/components/Hero';
import Musings from '@/components/Musings';
import Playground from '@/components/Playground';
import IntroFlow from '@/components/IntroFlow';
import LiquidGradient from '@/components/LiquidGradient';
import SideProjects from '@/components/SideProjects';
import { archivedProjects, caseStudies, musings, sideProjects } from '@/lib/content';
import { HEIGHT, STILL, WIDTH } from '@/lib/footer-bird';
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

      {/* Footer: back to top, the ink bird facing you, and the year. Below it a
          liquid gradient swirls slowly, running to the bottom edge of the
          list. */}
      <footer className="flex flex-col">
        <Column className="relative z-10">
          <div className="relative flex items-center justify-between">
            <BackToTop />
            {/* Its feet are on the words' baseline. */}
            <FooterBird still={STILL} width={WIDTH} height={HEIGHT} className="absolute bottom-1.5 left-1/2 -translate-x-1/2" />
            <p className="text-body/70">© 2027</p>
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
