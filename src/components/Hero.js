import { PanelLink } from '@/components/panel/ActivePath';
import { bio, homeAbout, storybook } from '@/lib/content';
import CopyEmail from '@/components/CopyEmail';
import HeroBook from '@/components/HeroBook';

// Green highlight links. The one whose page is open in the panel (PanelLink
// marks it data-active) turns solid green-700 with white text.
const LINK =
  'rounded-sm bg-highlight px-1 text-[length:inherit] text-highlight-ink transition-colors hover:bg-highlight-strong data-active:bg-green-700 data-active:text-white';

// Padding with a matching negative margin widens the hit area (short labels
// like "X" were tiny) without moving the text. The dotted underline is always
// there but transparent, so it fades in with the colour on hover.
const CONTACT_LINK =
  '-mx-2 -my-1.5 inline-block rounded-sm px-2 py-1.5 text-[18px] text-body underline decoration-transparent decoration-dotted decoration-1 underline-offset-4 outline-none transition-[color,text-decoration-color] hover:text-ink hover:decoration-current focus-visible:ring-2 focus-visible:ring-ring';

const SOCIALS = [
  { label: 'LinkedIn', href: bio.social.linkedin },
  { label: 'X', href: bio.social.x },
  { label: 'GitHub', href: bio.social.github },
];

const NAME = 'Tony Sebastian';
const DESCRIPTION = 'A generalist who designs, codes and tells stories.';

// Words that blur into view one after another on the first load. `from` is
// where this run sits in the overall order.
function Words({ text, from = 0 }) {
  return text.split(' ').map((word, i) => (
    <span key={i}>
      <span className="intro-word" style={{ '--i': from + i }}>
        {word}
      </span>{' '}
    </span>
  ));
}

// Hero: my photo (which turns into the storybook, see HeroBook), my name and
// what I do, then a little more about me and where to reach me ("Email"
// copies the address). On the first load these appear one at a time from the
// top (see the `.intro-*` styles in globals.css).
export default function Hero() {
  return (
    <header className="flex flex-col gap-5">
      <div className="intro-photo relative w-fit">
        <HeroBook book={storybook} />
      </div>
      <div className="flex flex-col gap-2">
        <h1 className="font-serif font-normal">
          <Words text={NAME} />
        </h1>
        <p className="text-[20px] leading-snug text-body/90">
          <Words text={DESCRIPTION} from={NAME.split(' ').length} />
        </p>
      </div>
      <div className="intro-after mt-3 flex flex-col gap-3">
        {homeAbout.map((paragraph, i) => (
          <p key={i} className="text-[18px] leading-[1.6]">
            {paragraph.map((part, j) =>
              typeof part === 'string' ? (
                part
              ) : (
                <PanelLink key={j} href={part.href} className={LINK}>
                  {part.label}
                </PanelLink>
              )
            )}
          </p>
        ))}
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
          <li>
            <CopyEmail email={bio.email} className={CONTACT_LINK} />
          </li>
          {SOCIALS.map(({ label, href }) => (
            <li key={label}>
              <a href={href} target="_blank" rel="noopener noreferrer" className={CONTACT_LINK}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
