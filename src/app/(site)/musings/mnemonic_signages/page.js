import { Musing, Figure } from '@/components/musing/Musing';

export const metadata = {
  title: 'Mnemonic Signages ✦ Tony Sebastian',
  description: 'Mnemonic Signages',
  alternates: { canonical: 'https://www.tonyzeb.com/musings/mnemonic_signages' },
};

export default function MnemonicSignages() {
  return (
    <Musing href="/musings/mnemonic_signages">
      <section>
        <p>
          I used to have difficulty remembering where I parked my car in large parking lots. There were times when I
          walked across the entire lot to find my car. To solve this, I began taking pictures of the pillar near where I
          parked. Recently, while photographing a pillar, I noticed an interesting pattern where illustrations are
          displayed next to the alphabet. After some research, I discovered that these types of signages are known as{' '}
          <strong>mnemonic signages</strong>.
        </p>
        <Figure
          src="/images/musings/mall_signs.webp"
          width={1600}
          height={668}
          alt="Parking signs in a mall, each letter paired with an illustration"
        />
      </section>

      <section>
        <p>
          This method is used to help individuals remember and identify locations or instructions more easily. The
          combination of a pictogram (like an igloo for I or a horse for H) with a number aids in navigation, as it creates
          a visual marker that can be more quickly and easily recalled than a number alone. This is especially useful in
          large, complex environments like parking garages, where it can be challenging to remember the precise location
          where one has parked. The symbol often has an associative link that makes it memorable, aiding in the recall of
          the specific location.
        </p>
        <p>
          These types of mnemonic signages have been widely used in traffic and public areas for a long time, even before
          the evolution of digital design.
        </p>
        <Figure
          src="/images/musings/road_signs.webp"
          width={1600}
          height={779}
          alt="Road signs that carry their message in a picture"
        />
      </section>

      <section>
        <p>
          This type of mnemonic signage found in the physical world seems to have greatly influenced how we design
          interfaces today. Buttons with icons are a prime example of this influence in use.
        </p>
        <Figure
          src="/images/musings/ui_mockups.webp"
          width={890}
          height={470}
          alt="Interface buttons whose icons work like road signs"
        />
      </section>
    </Musing>
  );
}
