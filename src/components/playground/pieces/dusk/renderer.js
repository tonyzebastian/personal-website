import {
  Camera,
  DoubleSide,
  HalfFloatType,
  LinearMipmapLinearFilter,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
  WebGLRenderTarget,
} from "three";
import { createFrameLoop } from "@/lib/frame-loop";
import { releaseContext } from "@/lib/webgl";
import { makeGrass, planes, stemFragment, stemVertex } from "./grass";
import { landscape, lens, screenVertex } from "./light";

// Dusk, from the playground repo (src/app/experiences/dusk). Copied as is,
// with three additions: `onReady` fires after the first frame is drawn, the
// picture is sized to cover its box rather than just its width, and dispose
// frees the WebGL context (releaseContext), as the other pieces do.
export function createDusk(canvas, readState, preview, onReady) {
  const renderer = new WebGLRenderer({ canvas, alpha: false, antialias: false });
  renderer.setClearColor(0, 0);
  const camera = new Camera();
  const quad = new PlaneGeometry(2, 2);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const lite = preview || window.matchMedia("(pointer: coarse)").matches;
  const hdr = renderer.extensions.has("EXT_color_buffer_float");
  const uniforms = { sun: { value: new Vector2() }, time: { value: 0 } };
  const passes = [];

  function mesh(geometry, vertexShader, fragmentShader) {
    const output = new Mesh(
      geometry,
      new ShaderMaterial({
        uniforms,
        vertexShader,
        fragmentShader,
        side: DoubleSide,
        depthTest: false,
        depthWrite: false,
      }),
    );
    output.frustumCulled = false;
    return output;
  }

  function layer(name, object, scale, samples) {
    const target = new WebGLRenderTarget(1, 1, {
      depthBuffer: false,
      generateMipmaps: true,
      minFilter: LinearMipmapLinearFilter,
      samples: Math.min(samples, renderer.capabilities.maxSamples),
      ...(name === "scene" && hdr ? { type: HalfFloatType } : {}),
    });
    uniforms[name] = { value: target.texture };
    passes.push({ target, object, scale });
  }

  layer("scene", mesh(quad, screenVertex, landscape), 0.65, 0);
  for (const name of planes) {
    const scale = { distant: 0.55, middle: 0.8, sharp: 1, nearField: 0.35 }[name];
    layer(name, mesh(makeGrass(name), stemVertex, stemFragment), scale, name === "sharp" ? 4 : 2);
  }
  const composite = mesh(quad, screenVertex, lens);
  let resize = true;
  let previous;
  let accumulated = 0;
  const invalidate = () => {
    resize = true;
  };
  const observer = new ResizeObserver(invalidate);
  observer.observe(canvas);
  canvas.addEventListener("webglcontextrestored", invalidate);

  const stop = createFrameLoop(canvas, (dt) => {
    const { values, paused } = readState();
    const speed = paused || (preview && reduced.matches) ? 0 : values.speed;
    if (!resize && !speed && previous === values) return;
    // Budget a lower frame rate for the small, looping gallery card.
    accumulated += dt;
    if (preview && !resize && accumulated < 1 / 30) return;
    if (resize) {
      resize = false;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      // The picture is always 16:9 and covers its box (object-fit: cover in
      // Dusk.js), so size it to the box's height too when the box is taller.
      const cover = Math.max(canvas.clientWidth, (canvas.clientHeight * 16) / 9);
      const width = Math.max(2, Math.min(preview ? 520 : lite ? 1250 : 2048, Math.round(cover * ratio)));
      const height = Math.round((width * 9) / 16);
      renderer.setSize(width, height, false);
      for (const { target, scale } of passes) {
        target.setSize(Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale)));
      }
    }
    if (values !== previous) {
      previous = values;
      uniforms.sun.value.set(values.light.sunPosition, 0.392 + values.light.sunHeight);
      for (const group of [values.light, values.grass, values.water, values.lens]) {
        for (const [key, value] of Object.entries(group)) {
          uniforms[key] ??= {};
          uniforms[key].value = value;
        }
      }
    }
    uniforms.time.value += accumulated * speed;
    accumulated = 0;
    for (const { target, object } of passes) {
      renderer.setRenderTarget(target);
      renderer.render(object, camera);
    }
    renderer.setRenderTarget(null);
    renderer.render(composite, camera);
    if (onReady) {
      onReady();
      onReady = null;
    }
  });

  return () => {
    stop();
    observer.disconnect();
    canvas.removeEventListener("webglcontextrestored", invalidate);
    for (const { target, object } of passes) {
      target.dispose();
      object.material.dispose();
      if (object.geometry !== quad) object.geometry.dispose();
    }
    composite.material.dispose();
    quad.dispose();
    renderer.dispose();
    releaseContext(renderer.getContext());
  };
}
