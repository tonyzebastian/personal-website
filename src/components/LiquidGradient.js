'use client';

import { useEffect, useMemo, useRef } from 'react';
import { cubicBezier, useInView, useReducedMotion } from 'motion/react';

import { ShaderMount } from '@/lib/liquid/shader-mount';
import { buildLiquidFallback, getShaderColorFromString } from '@/lib/liquid/shader-colors';
import { PatternShapes, WARP_FRAGMENT_SHADER } from '@/lib/liquid/warp-shader';

// The liquid gradient from the old Sundial site (sundial-web,
// components/shared/LiquidGradient.tsx): the Warp shader in its Checks
// pattern, three colours swirling slowly, behind a static CSS fallback. Copied
// as is in JavaScript, with three changes for this site:
//   - the canvas mounts only once the gradient comes within 400px of the
//     screen (and frees its WebGL context when it unmounts), so it costs
//     nothing on a first load that never scrolls down
//   - Sundial's --page-surface is this site's --canvas
//   - reduced motion comes from Motion's useReducedMotion
// It stops animating while less than a tenth of it is on screen.

const speedEase = cubicBezier(0.65, 0, 0.88, 0.77);

// Sundial's shared defaults (lib/constants.ts, LIQUID_GRADIENT_DEFAULTS).
export const LIQUID_GRADIENT_DEFAULTS = {
  distortion: 12,
  swirl: 80,
  swirlIterations: 10,
  proportion: 35,
  scale: 1,
  softness: 100,
  shapeSize: 10,
};

function WarpCanvas({ uniforms, speed, seed }) {
  const canvasRef = useRef(null);
  const shaderMountRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    shaderMountRef.current = new ShaderMount(canvas, WARP_FRAGMENT_SHADER, uniforms, undefined, speed, seed);

    return () => {
      shaderMountRef.current?.dispose();
      shaderMountRef.current = null;
    };
    // Mount once; uniforms/speed/seed update via separate effects.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    shaderMountRef.current?.setUniforms(uniforms);
  }, [uniforms]);

  useEffect(() => {
    shaderMountRef.current?.setSpeed(speed);
  }, [speed]);

  useEffect(() => {
    shaderMountRef.current?.setSeed(seed);
  }, [seed]);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />;
}

// Props (0–100 scales as in Framer, where the original was tuned):
//   color1..3          the three colours
//   speed              default 25
//   distortion, swirl, swirlIterations, proportion, scale, softness,
//   shapeSize, rotation (degrees), offset (seed)
//   topFade            { heightPx, color, rotate? }: a gradient over the top
//   whiteFade          { heightPx, usePageSurface? }: a second fade over the top
//   fallbackBackground static CSS before the canvas draws
//   shaderFlip         turn the shader layer 180° (as the Sundial footer did)
//   pageSurfaceMaskPx  mask the shader layer's top to transparent over this
//                      many px, so the page shows through
export default function LiquidGradient({
  color1,
  color2,
  color3,
  speed = 25,
  distortion = LIQUID_GRADIENT_DEFAULTS.distortion,
  swirl = LIQUID_GRADIENT_DEFAULTS.swirl,
  swirlIterations = LIQUID_GRADIENT_DEFAULTS.swirlIterations,
  proportion = LIQUID_GRADIENT_DEFAULTS.proportion,
  scale = LIQUID_GRADIENT_DEFAULTS.scale,
  softness = LIQUID_GRADIENT_DEFAULTS.softness,
  shapeSize = LIQUID_GRADIENT_DEFAULTS.shapeSize,
  rotation = 0,
  offset = 0,
  className,
  topFade = false,
  whiteFade = false,
  fallbackBackground,
  shaderFlip = false,
  pageSurfaceMaskPx,
}) {
  const reducedMotion = useReducedMotion();
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { once: false, amount: 0.1 });
  const isNear = useInView(containerRef, { margin: '400px 0px' });
  const webglSupported = useMemo(() => {
    if (typeof window === 'undefined') return true;
    try {
      const test = document.createElement('canvas');
      return !!test.getContext('webgl2');
    } catch {
      return false;
    }
  }, []);

  const uniforms = useMemo(
    () => ({
      u_scale: scale,
      u_rotation: (rotation * Math.PI) / 180,
      u_color1: getShaderColorFromString(color1),
      u_color2: getShaderColorFromString(color2),
      u_color3: getShaderColorFromString(color3),
      u_proportion: proportion / 100,
      u_softness: softness / 100,
      u_distortion: distortion / 50,
      u_swirl: swirl / 100,
      u_swirlIterations: swirl === 0 ? 0 : swirlIterations,
      u_shape: PatternShapes.Checks,
      u_shapeScale: shapeSize / 100,
    }),
    [scale, rotation, color1, color2, color3, proportion, softness, distortion, swirl, swirlIterations, shapeSize],
  );

  const shaderSpeed = useMemo(() => {
    if (reducedMotion || !isInView) return 0;
    return speedEase(speed / 100) * 5;
  }, [reducedMotion, isInView, speed]);

  const seed = offset * 10;
  const staticFallback = fallbackBackground ?? buildLiquidFallback(color1, color2, color3);

  const pageSurfaceMask = pageSurfaceMaskPx
    ? `linear-gradient(180deg, transparent 0%, black ${pageSurfaceMaskPx}px)`
    : undefined;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={['pointer-events-none absolute inset-0 isolate overflow-hidden', className].filter(Boolean).join(' ')}
    >
      <div
        className={['absolute inset-0', shaderFlip ? 'rotate-180' : null].filter(Boolean).join(' ')}
        style={{
          background: staticFallback,
          maskImage: pageSurfaceMask,
          WebkitMaskImage: pageSurfaceMask,
        }}
      >
        {webglSupported && isNear ? <WarpCanvas uniforms={uniforms} speed={shaderSpeed} seed={seed} /> : null}
      </div>

      {topFade ? (
        <div
          className="pointer-events-none absolute inset-x-0 top-0"
          style={{
            height: topFade.heightPx,
            background: `linear-gradient(180deg, ${topFade.color} 0%, transparent 100%)`,
            transform: topFade.rotate ? `rotate(${topFade.rotate}deg)` : undefined,
          }}
        />
      ) : null}

      {whiteFade ? (
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-[1]"
          style={{
            height: whiteFade.heightPx,
            background: whiteFade.usePageSurface
              ? 'linear-gradient(180deg, var(--canvas, #ffffff) 0%, transparent 100%)'
              : 'linear-gradient(180deg, rgb(255, 255, 255) 0%, rgba(255, 255, 255, 0) 100%)',
          }}
        />
      ) : null}
    </div>
  );
}
