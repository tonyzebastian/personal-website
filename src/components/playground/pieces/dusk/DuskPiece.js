"use client";

import { useDialKit } from "dialkit";
import Controls from "../../Controls";
import Dusk from "./Dusk";
import { DUSK_CONFIG, DUSK_DEFAULTS } from "./duskConfig";

// Dusk, December 2026 (from the playground repo): a breeze in the grass above
// the Arabian Sea at Calicut, rendered live in WebGL. Its settings show in the
// lightbox.
function WithControls() {
  const values = useDialKit("Dusk", DUSK_CONFIG);
  return (
    <Controls>
      <Dusk values={values} />
    </Controls>
  );
}

export function Piece({ mode }) {
  if (mode === "lightbox") return <WithControls />;
  return (
    <div className="absolute inset-0">
      <Dusk values={DUSK_DEFAULTS} />
    </div>
  );
}
