import { Musing, Figure } from '@/components/musing/Musing';

const MEDIA = '/images/musings/motion_in_code';

export const metadata = {
  title: 'My favorite thing next to product design ✦ Tony Sebastian',
  description: 'Explainers, a launch video and social clips for Sundial, made in code with Remotion.',
  alternates: { canonical: 'https://www.tonyzeb.com/musings/motion_in_code' },
};

export default function MotionInCode() {
  return (
    <Musing href="/musings/motion_in_code" related="/sundial">
      <section>
        <p>
          For me, that&apos;s always been animation. At Sundial I got to make a lot of explainers and animated visuals,
          and I moved most of that from After Effects and Jitter into code, using Remotion.
        </p>
        <Figure
          film={`${MEDIA}/booth-reel-cut.mp4`}
          poster={`${MEDIA}/booth-reel-cover.webp`}
          aspect={16 / 9}
          title="Sundial booth reel"
          caption="The reel that played on our booth screen at Snowflake Summit, June 2026."
        />
        <p>
          Somewhere along the way I stopped thinking of it as animating. Most of my time went into directing: what
          someone should notice first, how long it should stay, and what moves next. Agents handled the repetitive
          setup, which let me try ideas I couldn&apos;t have pulled off before.
        </p>
      </section>

      <section>
        <h2>Explaining the old website</h2>
        <p>
          Our old website was on Framer, and some features were hard to explain in a sentence or a screenshot. So I made
          short animations that showed how data moved through them and what each part did.
        </p>
        <Figure
          video={`${MEDIA}/context-layer.mp4`}
          alt="A card titled Rich Context Layer, where data sources connect to the Sundial logo one by one, then give way to a web of linked points around it"
          aspect={996 / 492}
          caption="Rich Context Layer: how Sundial learns a business from its data sources."
        />
      </section>

      <section>
        <h2>My first launch video</h2>
        <p>
          Back in February 2026, I mixed clips built in Remotion, animated product UI and moving shots I generated with
          Midjourney into one abstract piece, made to set the mood. It looks rough to me now, but at the time, seeing it
          all come together for the first time felt amazing.
        </p>
        <Figure
          film={`${MEDIA}/launch-film.mp4`}
          poster={`${MEDIA}/launch-cover.webp`}
          aspect={4 / 3}
          title="Sundial launch video"
          caption="The launch video, February 2026."
        />
      </section>

      <section>
        <h2>Rebuilding the product for social</h2>
        <p>
          We needed a few short videos for social to show the new product. A screen recording would have shown too
          much, so an agent rebuilt a calmer version of Sundial in Remotion from our product repo, and I directed each
          scene: where to zoom, how long to hold, when the cursor comes and goes.
        </p>
        <Figure
          video={`${MEDIA}/social-data-lens.mp4`}
          alt="A Sundial analysis of an ARR change, where the cursor opens the SQL query behind one of its numbers"
          aspect={1400 / 950}
          caption="Data Lens: the query behind any number."
        />
        <Figure
          video={`${MEDIA}/social-playbooks-v2.mp4`}
          alt="A question about long-term user growth typed into Sundial, which finds the right playbook and builds the analysis"
          aspect={1280 / 900}
          caption="Playbooks: Sundial picks the right analysis for a question."
        />
        <Figure
          video={`${MEDIA}/social-trust.mp4`}
          alt="The High confidence badge under a Sundial answer, opening to show the playbook and the trusted metric behind it"
          aspect={1400 / 982}
          caption="Trust signal: what an answer stands on."
        />
        <p>
          I made five or six of these, and they taught me what Remotion can really do, from WebGL and moving gradients
          to an editor that saves your tweaks straight back to the code.
        </p>
        <p>Deciding what someone sees first is still my favorite part.</p>
      </section>
    </Musing>
  );
}
