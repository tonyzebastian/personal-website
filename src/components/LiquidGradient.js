'use client';

import { useEffect, useMemo, useRef } from 'react';
import { cubicBezier, useInView, useReducedMotion } from 'motion/react';

import { ShaderMount } from '@/lib/liquid/shader-mount';
import { buildLiquidFallback, hexToShaderColor } from '@/lib/liquid/shader-colors';
import { WARP_FRAGMENT_SHADER } from '@/lib/liquid/warp-shader';

// The liquid gradient from the old Sundial site (sundial-web,
// components/shared/LiquidGradient.tsx), used under the home footer: the Warp
// shader, three colours swirling slowly, over a static CSS fallback. Trimmed
// to what the footer uses. The canvas mounts only once the gradient comes
// within 400px of the screen (freeing its WebGL context when it unmounts),
// stops animating while less than a tenth of it is on screen, and holds still
// with reduced motion.
//
// Props, on Framer's 0–100 scales where the original was tuned:
//   color1..3          hex colours
//   speed, distortion, swirl, swirlIterations, proportion, scale, softness,
//   shapeSize          the warp (defaults are Sundial's)
//   shaderFlip         turn the shader layer 180°
//   pageSurfaceMaskPx  fade the shader layer's top to transparent over this
//                      many px, so the page shows through
//   topFade            { heightPx, color }: a gradient laid over the top
//   pageFadePx         a second fade over the top, from the page colour

const speedEase = cubicBezier(0.65, 0, 0.88, 0.77);

function WarpCanvas({ uniforms, speed }) {
  const canvasRef = useRef(null);
  const shaderMountRef = useRef(null);

  useEffect(() => {
    shaderMountRef.current = new ShaderMount(canvasRef.current, WARP_FRAGMENT_SHADER, uniforms, speed);
    return () => {
      shaderMountRef.current?.dispose();
      shaderMountRef.current = null;
    };
    // Mount once; uniforms and speed update in the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    shaderMountRef.current?.setUniforms(uniforms);
  }, [uniforms]);

  useEffect(() => {
    shaderMountRef.current?.setSpeed(speed);
  }, [speed]);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />;
}

export default function LiquidGradient({
  color1,
  color2,
  color3,
  speed = 25,
  distortion = 12,
  swirl = 80,
  swirlIterations = 10,
  proportion = 35,
  scale = 1,
  softness = 100,
  shapeSize = 10,
  shaderFlip = false,
  pageSurfaceMaskPx,
  topFade,
  pageFadePx,
}) {
  const reducedMotion = useReducedMotion();
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { amount: 0.1 });
  const isNear = useInView(containerRef, { margin: '400px 0px' });
  const webglSupported = useMemo(() => {
    if (typeof window === 'undefined') return true;
    try {
      return !!document.createElement('canvas').getContext('webgl2');
    } catch {
      return false;
    }
  }, []);

  const uniforms = useMemo(
    () => ({
      u_scale: scale,
      u_rotation: 0,
      u_color1: hexToShaderColor(color1),
      u_color2: hexToShaderColor(color2),
      u_color3: hexToShaderColor(color3),
      u_proportion: proportion / 100,
      u_softness: softness / 100,
      u_distortion: distortion / 50,
      u_swirl: swirl / 100,
      u_swirlIterations: swirl === 0 ? 0 : swirlIterations,
      u_shapeScale: shapeSize / 100,
    }),
    [scale, color1, color2, color3, proportion, softness, distortion, swirl, swirlIterations, shapeSize],
  );

  const shaderSpeed = reducedMotion || !isInView ? 0 : speedEase(speed / 100) * 5;

  const pageSurfaceMask = pageSurfaceMaskPx
    ? `linear-gradient(180deg, transparent 0%, black ${pageSurfaceMaskPx}px)`
    : undefined;

  return (
    <div ref={containerRef} aria-hidden="true" className="pointer-events-none absolute inset-0 isolate overflow-hidden">
      <div
        className={`absolute inset-0 ${shaderFlip ? 'rotate-180' : ''}`}
        style={{
          background: buildLiquidFallback(color1, color2, color3),
          maskImage: pageSurfaceMask,
          WebkitMaskImage: pageSurfaceMask,
        }}
      >
        {webglSupported && isNear ? <WarpCanvas uniforms={uniforms} speed={shaderSpeed} /> : null}
      </div>

      {topFade ? (
        <div
          className="pointer-events-none absolute inset-x-0 top-0"
          style={{
            height: topFade.heightPx,
            background: `linear-gradient(180deg, ${topFade.color} 0%, transparent 100%)`,
          }}
        />
      ) : null}

      {pageFadePx ? (
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-[1]"
          style={{
            height: pageFadePx,
            background: 'linear-gradient(180deg, var(--canvas) 0%, transparent 100%)',
          }}
        />
      ) : null}
    </div>
  );
}
