"use client";

import { useEffect, useRef, useState } from "react";
import Spinner from "../../Spinner";
import { DUSK_DEFAULTS } from "./duskConfig";

// Fills its container. `values` is the DialKit shape from duskConfig.js; the
// renderer reads the latest value every frame, so changing it never restarts
// the scene. The picture is always 16:9; in a box of another shape (the
// lightbox) it covers the box, cropped rather than stretched. With reduced
// motion it draws one still frame. From the playground repo's Dusk.jsx, with
// the canvas fading in once the first frame is drawn (a spinner until then),
// like the other pieces here.
export default function Dusk({ values = DUSK_DEFAULTS }) {
  const canvasRef = useRef(null);
  const state = useRef(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  state.current = { values, paused: reduced };

  useEffect(() => {
    const node = canvasRef.current;
    let disposed = false;
    let stop;
    import("./renderer")
      .then(({ createDusk }) => {
        if (!disposed) stop = createDusk(node, () => state.current, false, () => setReady(true));
      })
      .catch((error) => {
        if (!disposed) {
          console.error(error);
          setFailed(true);
        }
      });
    return () => {
      disposed = true;
      stop?.();
    };
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#151521]">
      <canvas
        ref={canvasRef}
        className="block h-full w-full object-cover transition-opacity duration-700"
        style={{ opacity: ready ? 1 : 0 }}
        role="img"
        aria-label="Seed heads swaying above a golden reflection on the Arabian Sea at dusk"
      />
      {!ready && !failed ? <Spinner className="text-white/50" /> : null}
      {failed ? (
        <p className="absolute inset-0 grid place-items-center text-sm text-white">Dusk needs WebGL 2.</p>
      ) : null}
    </div>
  );
}
