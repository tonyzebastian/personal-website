import { Musing, Quote, Source, Figure } from '@/components/musing/Musing';

export const metadata = {
  title: 'Reduce perceived wait times through visual delight ✦ Tony Sebastian',
  description: 'Reduce perceived wait times through visual delight',
  alternates: { canonical: 'https://www.tonyzeb.com/musings/perceived_wait' },
};

const NNG = 'https://www.nngroup.com/articles/powers-of-10-time-scales-in-ux/';

export default function PerceivedWait() {
  return (
    <Musing
      href="/musings/perceived_wait"
      related="/postman"
    >
      <section>
        <p>
          Staring at a blank screen as an app slowly loads is a surefire way to lose user attention. Whether it&apos;s
          loading a webpage or launching an app, users expect speed and efficiency. However, the loading process can often
          be a point of frustration, especially when greeted with a blank screen or a mundane loading indicator.
        </p>
        <Quote>
          People can make rough decisions about a web page&apos;s visual appeal after being exposed to it for as little as
          50 ms, which is 1/20 of a second.
        </Quote>
        <Source href={NNG}>Powers of 10: Time Scales in User Experience</Source>
        <p>
          This is where the importance of visual delight comes into play. Visual delight is not just about aesthetics;
          it&apos;s about creating a memorable and engaging experience for users. By incorporating visually appealing
          elements into the loading process, we can captivate users&apos; attention, reduce perceived wait times, and leave
          a lasting impression.
        </p>
      </section>

      <section>
        <h2>Current app launch experience of Postman</h2>
        <p>
          The Postman app currently opens with the standard loading indicator, providing no insight into the processes
          taking place behind the scenes. After a while the header is loaded and then the other UI elements of Postman.
          While this approach serves its purpose, it lacks personality and fails to keep users engaged during the waiting
          period. If by some reason the loading takes more time, it leads to frustration from the users.
        </p>
        <Quote>
          If it takes longer than 0.1 seconds for the revised state to appear, then the response doesn&apos;t feel
          instantaneous — instead, it feels as if the computer is doing something to make the menu open.
        </Quote>
        <Quote>
          When the computer takes more than 0.1 second but less than 1 second to respond to your input, it feels like the
          computer is causing the result to appear. Although users notice the short delay, they stay focused on their
          current train of thought during the one-second interval.
        </Quote>
        <Quote>
          More than 10 seconds, and you break the flow. Users will often leave the site rather than trying to regain the
          groove once they&apos;ve started thinking about other things.
        </Quote>
        <Source href={NNG}>Powers of 10: Time Scales in User Experience</Source>
        <Figure
          vimeo={{ id: '967616311', hash: 'ce700b5065' }}
          poster="/images/musings/postman_launch_today.webp"
          aspect="1600 / 1036"
          title="Postman's launch today"
          caption="Postman's launch today: a loading indicator, then the interface in pieces."
        />
      </section>

      <section>
        <h2>Make waiting delightful through visual magic</h2>
        <p>
          Instead of using a generic loading state, the aim is to enhance the overall loading experience using something
          that shows the personality of Postman while at the same time engaging for the users. By injecting the
          personality into the loading state, we are reflecting the brand&apos;s identity and values. Secondly, it will
          reduce user frustration by providing entertaining content to distract from the wait time. Finally, it will
          improve user retention by leaving a positive impression long after the loading process is complete.
        </p>
        <p>
          This animated illustration will not only entertain users but also provide visual feedback on the loading
          progress, making the experience more enjoyable and informative.
        </p>
        <Figure video="/images/musings/postman_new_loading.mp4" alt="Postman loading illustration" aspect="800 / 556" />
        <Figure
          vimeo={{ id: '967628802', hash: '8ffce8e111' }}
          poster="/images/musings/postman_launch_new.webp"
          aspect="1600 / 1006"
          title="The new launch experience"
          caption="The new launch experience, with the illustration while Postman loads."
        />
      </section>

      <section>
        <h2>Design considerations</h2>
        <p>
          When designing the animated illustration, it was essential to strike the right balance between creativity and
          functionality. The illustration should complement the app&apos;s interface, projecting the personality of
          Postman in a visual tone that resonates with users. Additionally, the messaging should be light-hearted and
          informative, offering insights into what&apos;s happening behind the scenes without overwhelming the user.
        </p>
        <p>Some other options that were considered:</p>
        <Figure
          video="/images/musings/design_considerations.mp4"
          alt="Other loading illustrations that were considered"
          aspect="800 / 788"
        />
      </section>

      <section>
        <h2>Implementation challenges</h2>
        <p>
          Integrating an animated illustration into the Postman app&apos;s loading process requires careful consideration
          of technical feasibility. When the user opens the app, various steps are executed, such as loading and
          initializing code for UI, fetching and rendering workspaces and collections. These processes demand a
          significant amount of rendering power and require downloading substantial data. The illustration should be
          optimized for performance to ensure smooth loading across different devices and network conditions.
          Additionally, thorough testing is necessary to assess whether incorporating such an animated illustration will
          impact the app launch performance.
        </p>
        <p>
          As we prioritize performance, let&apos;s embrace the power of visual delight to craft an app experience that
          users will love.
        </p>
      </section>
    </Musing>
  );
}
