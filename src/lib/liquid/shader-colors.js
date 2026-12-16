// Colour helpers for the Warp shader, from the old Sundial site
// (sundial-web, lib/shader-colors.ts), trimmed to hex colours: a hex colour as
// 0–1 RGBA for a WebGL vec4, and a static CSS fallback painted until the
// canvas draws.

export function hexToShaderColor(hex) {
  let normalized = hex.replace(/^#/, '');
  if (normalized.length === 3) {
    normalized = normalized
      .split('')
      .map((char) => char + char)
      .join('');
  }
  if (normalized.length === 6) normalized += 'ff';
  return [0, 2, 4, 6].map((i) => parseInt(normalized.slice(i, i + 2), 16) / 255);
}

export function buildLiquidFallback(color1, color2, color3) {
  return `
    radial-gradient(60% 80% at 20% 30%, ${color2} 0%, transparent 60%),
    radial-gradient(50% 70% at 80% 25%, ${color3} 0%, transparent 55%),
    radial-gradient(55% 75% at 50% 75%, ${color1} 0%, transparent 50%),
    linear-gradient(180deg, ${color1} 0%, ${color3} 100%)
  `;
}
