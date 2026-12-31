import { Musing } from '@/components/musing/Musing';

export const metadata = {
  title: 'Building a design system with agents ✦ Tony Sebastian',
  description: 'How AI sped up Gnomon, the design system for Sundial’s product, and what was still manual.',
  alternates: { canonical: 'https://www.tonyzeb.com/musings/gnomon_design_system' },
};

export default function GnomonDesignSystem() {
  return (
    <Musing href="/musings/gnomon_design_system" related="/sundial">
      <section>
        <p>
          In September 2026 I built Gnomon, the design system for Sundial&apos;s product, with one of our engineers,
          Hetav Desai. It took about two weeks from the first audit to a merged foundation. AI made most of that work
          fast, from the audit and color exploration to the component code, two large migrations and even adoption.
          Deciding what to keep, reviewing what the agents produced and the final polish were still manual.
        </p>
        <ul>
          <li><strong>Role:</strong> design lead and implementation, self-initiated</li>
          <li><strong>With:</strong> Hetav Desai (engineering)</li>
          <li><strong>When:</strong> September 2026</li>
          <li><strong>Tools:</strong> Claude Code and Cursor</li>
        </ul>
      </section>

      <section>
        <h2>Why we needed it</h2>
        <p>
          Almost everyone at Sundial builds UI with their own coding agent, and they were building on Linnaeus, an
          older component library that had become dated. Colors, spacing and layouts had drifted from screen to screen,
          and Julie Zhuo, our co-founder, told me design quality had slipped. I wanted a foundation that makes a screen
          come out right by default, whoever (or whatever) builds it.
        </p>
      </section>

      <section>
        <h2>What AI sped up</h2>
        <h3>The audit</h3>
        <p>
          One prompt in Claude Code, split across subagents, went through about 6,900 files and reported every color,
          token and style, plus how much of it went through tokens. By hand, that&apos;s a couple of weeks of work. It
          found 57 distinct grays in the code, many nearly identical, like <code>#d9d9d9</code> and{' '}
          <code>#dad9d9</code>, and text set in black at sixteen different opacities.
        </p>
        <h3>Exploring colors on real screens</h3>
        <p>
          Agents rebuilt existing layouts, like the login screen, the library table and dialogs, as a UI-only layer. I
          re-themed all of them at once, compared options side by side, and went through eight or nine versions,
          directly in code with very little Figma. Without agents, each round would have meant restyling every screen.
        </p>
        <h3>The components</h3>
        <p>
          Gnomon uses the standard global and semantic token layers, with no component tokens until we need them.
          Agents wrote most of the component code, starting from shadcn on Base UI, and I reviewed all of it.
        </p>
        <h3>Migrations</h3>
        <p>
          Gnomon needed Tailwind v4 and TypeScript 5.9 first. Hetav&apos;s two upgrades each touched more than a
          thousand files, the kind of migration that used to take weeks, and with AI they were straightforward to make,
          test and review.
        </p>
        <h3>Adoption</h3>
        <p>
          I wrote Gnomon&apos;s rules for agents and put them where agents read them, in the repo&apos;s{' '}
          <code>CLAUDE.md</code> and Cursor rules. Anyone who asks their agent for a new screen now gets Gnomon tokens
          and components without needing to know the system exists. Hetav built the new onboarding flow entirely on it,
          the main sidebar moved over too, and the product has been getting more consistent one screen at a time.
        </p>
      </section>

      <section>
        <h2>What&apos;s still manual</h2>
        <h3>Deciding what to keep</h3>
        <p>
          Agents over-build. Whenever I asked for a palette, I got ten grays, several accent colors, variations of every
          brand color and spacing steps above 64px that the product never used. I kept a closed set: only what the
          product needs today, with new tokens added when real usage asks for them. Most of my time went into these
          keep-or-cut calls.
        </p>
        <h3>Review</h3>
        <p>
          I nearly made the sunken gray surface the button hover color, which would have hidden buttons inside sunken
          areas. With agents building most of the screens, a mistake like that ends up everywhere, so I reviewed every
          primitive closely and fixed problems there.
        </p>
        <h3>The hard call</h3>
        <p>
          I wanted to retire Sundial&apos;s old colors, which had accessibility problems, but leadership pushed back
          because those colors carry the brand&apos;s personality. So Gnomon shipped with a Classic theme that keeps the
          old look on the new semantic tokens. Older screens move over as people work on them, and once enough of the
          product is covered, light and dark themes will cost very little.
        </p>
        <h3>Taste</h3>
        <p>
          Good primitives get most layouts 70 to 75% of the way there. The rest is polish, and that still takes someone
          sitting with the screen until it feels right. Cards were a good example. On Sundial&apos;s peach-to-white
          gradient, solid white cards looked harsh against the peach, and translucent ones looked dull further down,
          where the page turns white. I compared both on real layouts and settled on white at 70% with a thin white rim,
          which became its own token, <code>surface-raised-soft</code>.
        </p>
      </section>

      <section>
        <h2>What&apos;s next</h2>
        <p>
          Next is a Figma library for quick explorations and for new designers, ideally connected through MCP so
          layouts built in code show up in Figma automatically. If I did it again, I&apos;d set up a small token set and
          the agent rules much earlier, before 57 grays made it into the code. Every screen built before Gnomon is now
          one that has to move over.
        </p>
      </section>
    </Musing>
  );
}
