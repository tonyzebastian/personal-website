import { Musing } from '@/components/musing/Musing';

export const metadata = {
  title: 'Old tech debt doesn’t have to wait anymore ✦ Tony Sebastian',
  description: 'Moving Sundial’s website from Framer into code and its docs from Docusaurus to Fumadocs, with coding agents.',
  alternates: { canonical: 'https://www.tonyzeb.com/musings/website_and_docs' },
};

export default function WebsiteAndDocs() {
  return (
    <Musing href="/musings/website_and_docs" related="/sundial">
      <section>
        <p>
          In 2026 I moved Sundial&apos;s website from Framer into code and our docs from Docusaurus to Fumadocs. For
          most of my career, work like this was something you had to ask for. It had to be prioritized against
          everything else and given proper resources, and it often lost to feature work. With coding agents, both
          migrations took me a few days, which changed how much I felt one person could take on.
        </p>
      </section>

      <section>
        <h2>Moving the website off Framer</h2>
        <p>
          Our website was built in Framer. By 2026 most of our design and product work happened in code with coding
          agents, and the website was the one place where we couldn&apos;t work that way. Framer has its own way of
          building components, and getting a section to look right by hand took a long time. Claude Code and Codex
          couldn&apos;t work on it directly, and only a few people could edit it. We also weren&apos;t using
          Framer&apos;s CMS, so all the content lived inside the design itself, and even a small copy edit meant working
          in the canvas.
        </p>
        <p>
          When the team decided to update the website with a sharper story, I wanted to move it into code first, and
          started a Next.js repo in mid-May.
        </p>
        <p>
          Framer had no clean way to export code at the time, so I downloaded the HTML of the live site and pointed an
          agent at it to recreate each page, which got most of it ready. I listed the existing routes first so links and
          search rankings would carry over, then compared the two sites side by side on desktop and mobile and fixed the
          differences myself.
        </p>
        <p>
          Three days later the main pages were ported and I shared a preview with the team. From there I worked on the
          homepage redesign with help from Keshav, Julie shaped the new story, and the new site went live in mid-June.
        </p>
        <p>After that, changes that would have been slow in Framer became easy to make:</p>
        <ul>
          <li>
            <strong>Content in Markdown.</strong> Case studies, blog posts and releases each have a proper template, so
            adding a new case study means adding one <code>.mdx</code> file, and editing one means changing text in a
            file instead of a canvas.
          </li>
          <li>
            A free-trial flow built in code, replacing a hosted form, with CTA tracking and each new lead posted to
            Slack.
          </li>
          <li>Six product pages, each with its own copy, layout, visuals and motion.</li>
          <li>
            WebGL shaders for the hero, footer and vision section, which I tuned with a small control panel I built for
            them.
          </li>
          <li>
            An <code>AGENTS.md</code> file and skills that teach agents our styling rules and content workflows, so
            anyone on the team can ask for a change and open a pull request.
          </li>
        </ul>
      </section>

      <section>
        <h2>Moving the docs to Fumadocs</h2>
        <p>
          Our docs were on Docusaurus. It&apos;s a good documentation platform, but out of the box it looked about ten
          years old, and anything beyond colors and fonts meant maintaining copies of its internal components. The
          bigger problem was the content. Much of it still described an older version of the product.
        </p>
        <p>
          I had raised this in March, and after the website launched in June I proposed a new structure for the docs
          and took on the move myself. I chose Fumadocs because it looks good out of the box and is easy to customize.
          It also runs on the same Next.js and Tailwind setup as our website, so our colors, fonts and icons carried
          over.
        </p>
        <p>
          I started on 24 June, and the migration went in as one pull request five days later. I moved the content with{' '}
          <code>git mv</code> so every page kept its history and redirected the old <code>/docs/*</code> URLs so
          existing links kept working. I also checked that the text of every page came through unchanged, so the move
          itself couldn&apos;t change what the docs said.
        </p>
        <p>
          The next day I reorganized the sidebar around how people use Sundial, from an overview page through to
          administration and deployment, and moved outdated reference material into an archive. Then I asked engineers
          and product specialists to review their own sections, and kept adding pages through September as features
          shipped.
        </p>
      </section>

      <section>
        <h2>Looking back</h2>
        <p>
          Sundial gave people a lot of room to build things, ship them and improve what worked, and both of these
          projects came out of that. Old tech debt used to wait until someone could justify the time for it. Now, if you
          care about something and know where it should end up, you can usually just start. Deciding what the site
          should say, and getting the shaders and animation to feel right, still took time.
        </p>
        <p>
          I don&apos;t think I&apos;ll go back to Framer. There are tools now that convert a Framer site to code, but I
          doubt they&apos;d carry over the animation or the feel. I&apos;ve become very comfortable in code, especially
          with Next.js, Motion and Tailwind together, and there&apos;s a lot more I can do there.
        </p>
      </section>
    </Musing>
  );
}
