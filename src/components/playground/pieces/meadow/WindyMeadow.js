"use client";

import { useEffect, useRef, useState } from "react";
import { useDialKitController } from "dialkit";
import Controls, { dialDefaults } from "../../Controls";
import Meadow from "./Meadow";
import { DEFAULT_LOGO, MEADOW_CONFIG, MEADOW_MOODS } from "./meadowConfig";

// Windy Meadow, October 2026 (from the playground repo's experiences/meadow):
// long grass combed by travelling gusts in low evening light, with a stone
// cut from my logo resting in the field. Rendered live in WebGL 2; its
// settings (moods, light, wind, grass, the rock) show in the lightbox.
const DEFAULTS = dialDefaults(MEADOW_CONFIG);

function WithControls() {
  const dial = useDialKitController("Windy Meadow", MEADOW_CONFIG, { id: "meadow" });
  const values = dial.values;

  // Picking a mood writes its light, air and grade values into the dials,
  // which stay free to move afterwards.
  const mood = values.mood.preset;
  const moodRef = useRef(mood);
  useEffect(() => {
    if (moodRef.current === mood) return;
    moodRef.current = mood;
    if (MEADOW_MOODS[mood]) dial.setValues(MEADOW_MOODS[mood]);
  }, [mood, dial]);

  return (
    <Controls>
      <Meadow values={values} logoUrl={DEFAULT_LOGO} stoneUrl={null} />
    </Controls>
  );
}

// How it's made, on a light card along the bottom of the side panel (styled
// like Flock in Flight's teaser card).
function About() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center p-5">
      <div className="pointer-events-auto w-full max-w-md rounded-2xl bg-white/80 p-5 text-left shadow-[0_8px_30px_-8px_rgb(0_0_0/0.25)] ring-1 ring-black/5 backdrop-blur-md">
        <p className="text-lg font-semibold tracking-[-0.015em] text-ink">How it’s made</p>
        <p className="mt-1.5 text-[13px] leading-relaxed text-body/80">
          I’ve always loved the swirly grass meadows on mountain tops, so I tried making one: over 600,000 blades of
          grass, live in WebGL. Expand to tune the light, wind and everything else.
        </p>
      </div>
    </div>
  );
}

// The settings show beside the meadow in the lightbox and in the full-page
// view (the panel's expand button); the side panel shows the meadow alone.
export function Piece({ mode }) {
  const ref = useRef(null);
  // null until we know where it sits, so only one WebGL meadow is ever made
  const [full, setFull] = useState(null);
  useEffect(() => setFull(Boolean(ref.current?.closest("[data-full-view]"))), []);

  if (mode === "lightbox" || full) return <WithControls />;
  return (
    <div ref={ref} className="absolute inset-0">
      {full === false && (
        <>
          <Meadow values={DEFAULTS} logoUrl={DEFAULT_LOGO} stoneUrl={null} />
          <About />
        </>
      )}
    </div>
  );
}
