import { Musing, Figure, FigureRow } from '@/components/musing/Musing';
import HighlightLink from '@/components/ui/HighlightLink';

const IMG = '/images/musings/photo_booth';

export const metadata = {
  title: 'Sundials, cookies and a photo booth ✦ Tony Sebastian',
  description: 'An iPad photo booth for Sundial’s first conference, Snowflake Summit 2026.',
  alternates: { canonical: 'https://www.tonyzeb.com/musings/photo_booth' },
};

export default function PhotoBooth() {
  return (
    <Musing href="/musings/photo_booth" related="/sundial">
      <section>
        <p>
          Snowflake Summit in June 2026 was a lot of fun, and it came with two firsts: my first trip to the US, and
          Sundial&apos;s first conference since the company started. We had no idea what other booths would bring.
        </p>
        <Figure
          src={`${IMG}/heroes.webp`}
          alt="Tony with the costumed Snowflake heroes in the main hall"
          width={1600}
          height={1115}
          caption="The Snowflake heroes, in the main hall."
        />
        <p>
          For us it was a way to meet people working in data and analytics and see where we stood. We registered a bit
          late, so our booth wasn&apos;t in a shiny spot. It was tucked away in a corner, which didn&apos;t worry us
          much.
        </p>
        <p>
          To spice up our swag, we brought actual working sundials, stickers, cookies and a photo booth.
        </p>
        <FigureRow
          images={[
            { src: `${IMG}/booth.webp`, alt: 'The finished Sundial booth, with the photo booth kiosk on the left', width: 1000, height: 1000 },
            { src: `${IMG}/kiosk.webp`, alt: 'Tony at the booth, with the iPad on its ring light and the last print showing on the stand', width: 1000, height: 1000 },
            {
              src: `${IMG}/postcards.webp`,
              alt: 'Eight postcards on a wooden table, each a data truism with an illustration: Context > Intelligence, Push not pull, Transparency equals trust, Null is not zero and more',
              width: 1600,
              height: 900,
              wide: true,
            },
          ]}
          caption="Our corner, the counter and the postcards."
        />
      </section>

      <section>
        <h2>The photo booth</h2>
        <p>
          The photo booth started as a plan to hire a full photo service. It was expensive, and we had no idea whether
          people would even want it. So I built{' '}
          <HighlightLink href="https://github.com/tonyzebastian/photo-booth">an iPad app</HighlightLink> instead, in Swift with
          Claude Code, connected to a printer.
          We bought a stand with a light for the iPad, and we were set.
        </p>
        <p>
          The app takes your photo, cuts you out of the background on the device, and adds a white sticker-style border
          around you. Then you swipe through our frames, from abstract shapes and data graphics to snowflakes, each with
          its own filter, like chrome or a CMYK halftone that looks great on paper. Pick one, and it prints.
        </p>
        {/* The screen recording from the iPad goes here, above the prints. */}
        <Figure
          src={`${IMG}/prints.webp`}
          alt="Four photo booth prints on a linen table: the Sundial team and visitors on the pink gradient, blueprint and blue pixel frames"
          width={1600}
          height={1000}
          caption="A few of the prints."
        />
      </section>

      <section>
        <h2>On the day</h2>
        <p>
          People were happy to walk away with a photo of themselves on a Sundial frame, and the minute or two it took
          gave us time to talk about what we were building.
        </p>
        <p>
          The email didn&apos;t work as well. The app was built to email people their photo, but typing an email
          address on an iPad in the middle of a conference was too much to ask. For most people we skipped it and just
          printed.
        </p>
        <p>
          Around us, swag worked like a trade: a giveaway for a badge scan, and the badge becomes a lead. We counted the
          same way at first. Later we realized the count didn&apos;t mean much. Most people who came for swag
          weren&apos;t our prospects, so a lot of that effort and money went nowhere. The people who converted were the
          ones we had real conversations with, and the photo booth turned out to be one of the easiest ways to start
          one.
        </p>
        <p>Next time I want everything at our booth to start a conversation, the way the photo booth did.</p>
      </section>
    </Musing>
  );
}
