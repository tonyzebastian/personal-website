'use client';

import { PanelLink } from '@/components/panel/ActivePath';

// A PanelLink that notes which side the pointer came in from, as --dir on
// itself: 1 from the left half, -1 from the right. The card's art moves away
// from the pointer with it (related-art.css; -1 until a pointer arrives).
export default function SidedLink(props) {
  return (
    <PanelLink
      {...props}
      onPointerEnter={({ currentTarget: card, clientX }) => {
        const { left, width } = card.getBoundingClientRect();
        card.style.setProperty('--dir', clientX < left + width / 2 ? 1 : -1);
      }}
    />
  );
}
