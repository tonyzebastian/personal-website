import { Figure, Musing } from '@/components/musing/Musing';

const MEDIA = '/images/musings/funnel_report';

export const metadata = {
  title: 'How many leads did we get? ✦ Tony Sebastian',
  description: 'A product designer doing GTM engineering: a funnel report Sundial’s leadership and sales could trust.',
  alternates: { canonical: 'https://www.tonyzeb.com/musings/funnel_report' },
};

export default function FunnelReport() {
  return (
    <Musing href="/musings/funnel_report" related="/sundial">
      <section>
        <p>
          At Sundial I ended up doing a bit of what people now call GTM engineering: building the systems behind sales
          and marketing. It started with a question nobody could answer properly: how many leads did we get?
        </p>
        <Figure
          video={`${MEDIA}/scattered-leads.mp4`}
          alt="Cards from an inbox, Slack, Attio, a website form and a spreadsheet drop into a funnel, and a guess of roughly 200 becomes a count of 212 leads"
          aspect={2}
          caption="Our leads were spread across five places. The number here is made up."
        />
        <p>
          For a while the honest answer was &ldquo;roughly&rdquo;. We were trying a lot to grow, from SEO to ads to a
          new website, and couldn&apos;t tell which of it worked.
        </p>
        <p>
          Most of our selling happened in the founders&apos; inboxes, with people they already knew. We had one
          salesperson and a few deals in Attio, which was too expensive to give everyone. Everything else lived in Slack
          and a spreadsheet nobody kept up. Pointing an agent at Slack got us a count, but not a reliable one, and it
          couldn&apos;t say what happened next.
        </p>
        <p>
          The obvious fix was a CRM, but I didn&apos;t want to change how anyone worked just so we could count leads.
          With one salesperson it also felt early. That can come once there are more leads and more people selling. So
          the only thing I asked for was a cc to <code>hey@sundial.so</code> on emails to prospects, and I&apos;d pick
          up everything else in the background.
        </p>
        <p>
          Then I built a report with Codex, mostly for leadership and sales. I kept the website and email funnels apart,
          because adding them up made us look better than we were. The two only come together once someone replies,
          takes a call or starts a trial.
        </p>
        <Figure
          video={`${MEDIA}/email-funnel.mp4`}
          alt="The email funnel in the report, narrowing sharply between emails delivered and replies, with the conversion for each stage shown on hover"
          aspect={880 / 404}
          caption="The email funnel, on its own. All the people and numbers shown here are sample data."
        />
        <p>
          Every number shows where it came from, and you can follow any lead from first touch to where it ended up.
        </p>
        <Figure
          video={`${MEDIA}/lead-journey.mp4`}
          alt="The lead journeys table filtered down to leads who agreed to a trial, then one lead opened to show each step with its date and evidence"
          aspect={1100 / 660}
          caption="One lead, from filling in the form to agreeing to a trial."
        />
        <p>
          It pulls from about five tools and refreshes every Monday. After people saw the first version, I cut it down to
          fewer views, added a real funnel chart and put the source notes next to the numbers.
        </p>
        <Figure
          film={`${MEDIA}/report-tour.mp4`}
          silent
          poster={`${MEDIA}/report-tour.webp`}
          aspect={16 / 9}
          title="the report, start to finish"
          caption="The whole report in 40 seconds, with sample data. No sound."
        />
        <p>
          The top of the funnel was fine. People visited, filled in forms and opened our emails. Then most of them went
          quiet after the first email or the first call. The ones who did try Sundial wanted to set it up themselves,
          and needed more than Snowflake and BigQuery. So for September 2026 we stopped asking how to get more people in
          and started asking why they weren&apos;t converting.
        </p>
        <p>
          The whole thing felt a lot like design: working out who&apos;s using something and what they need to see, only
          this time for a part of the company I&apos;d never designed for, and I found that refreshing.
        </p>
      </section>
    </Musing>
  );
}
