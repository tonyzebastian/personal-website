// Colour helpers for the Warp shader, from the old Sundial site
// (sundial-web, lib/shader-colors.ts): CSS colours to 0–1 RGBA for WebGL,
// and a static CSS fallback painted until the canvas draws. Copied as is,
// without the TypeScript types.
function clamp(n, min, max) {
  return Math.min(Math.max(n, min), max);
}

function hexToRgba(hex) {
  let normalized = hex.replace(/^#/, "");
  if (normalized.length === 3) {
    normalized = normalized
      .split("")
      .map((char) => char + char)
      .join("");
  }
  if (normalized.length === 6) {
    normalized = normalized + "ff";
  }
  return [
    parseInt(normalized.slice(0, 2), 16) / 255,
    parseInt(normalized.slice(2, 4), 16) / 255,
    parseInt(normalized.slice(4, 6), 16) / 255,
    parseInt(normalized.slice(6, 8), 16) / 255,
  ];
}

function parseRgba(rgba) {
  const match = rgba.match(
    /^rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([0-9.]+))?\s*\)$/i,
  );
  if (!match) return [0, 0, 0, 1];
  return [
    parseInt(match[1] ?? "0", 10) / 255,
    parseInt(match[2] ?? "0", 10) / 255,
    parseInt(match[3] ?? "0", 10) / 255,
    match[4] === undefined ? 1 : parseFloat(match[4]),
  ];
}

function parseHsla(hsla) {
  const match = hsla.match(
    /^hsla?\s*\(\s*(\d+)\s*,\s*(\d+)%\s*,\s*(\d+)%\s*(?:,\s*([0-9.]+))?\s*\)$/i,
  );
  if (!match) return [0, 0, 0, 1];
  return [
    parseInt(match[1] ?? "0", 10),
    parseInt(match[2] ?? "0", 10),
    parseInt(match[3] ?? "0", 10),
    match[4] === undefined ? 1 : parseFloat(match[4]),
  ];
}

function hslaToRgba(hsla) {
  const [h, s, l, a] = hsla;
  const hDecimal = h / 360;
  const sDecimal = s / 100;
  const lDecimal = l / 100;

  if (s === 0) {
    return [lDecimal, lDecimal, lDecimal, a];
  }

  const hue2rgb = (p, q, t) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  const q =
    lDecimal < 0.5
      ? lDecimal * (1 + sDecimal)
      : lDecimal + sDecimal - lDecimal * sDecimal;
  const p = 2 * lDecimal - q;

  return [
    hue2rgb(p, q, hDecimal + 1 / 3),
    hue2rgb(p, q, hDecimal),
    hue2rgb(p, q, hDecimal - 1 / 3),
    a,
  ];
}

/** Parse a CSS color string into normalized RGBA for WebGL uniforms. */
export function getShaderColorFromString(colorString, fallback = [0, 0, 0, 1]) {
  if (Array.isArray(colorString)) {
    if (colorString.length === 4) {
      return colorString;
    }
    if (colorString.length === 3) {
      return [colorString[0], colorString[1], colorString[2], 1];
    }
    return getShaderColorFromString(fallback);
  }

  if (typeof colorString !== "string") {
    return getShaderColorFromString(fallback);
  }

  if (colorString.startsWith("#")) {
    const [r, g, b, a] = hexToRgba(colorString);
    return [clamp(r, 0, 1), clamp(g, 0, 1), clamp(b, 0, 1), clamp(a, 0, 1)];
  }
  if (colorString.startsWith("rgb")) {
    const [r, g, b, a] = parseRgba(colorString);
    return [clamp(r, 0, 1), clamp(g, 0, 1), clamp(b, 0, 1), clamp(a, 0, 1)];
  }
  if (colorString.startsWith("hsl")) {
    const [r, g, b, a] = hslaToRgba(parseHsla(colorString));
    return [clamp(r, 0, 1), clamp(g, 0, 1), clamp(b, 0, 1), clamp(a, 0, 1)];
  }

  return getShaderColorFromString(fallback);
}

/** Build a static CSS radial fallback from three warp palette stops. */
export function buildLiquidFallback(color1, color2, color3) {
  return `
    radial-gradient(60% 80% at 20% 30%, ${color2} 0%, transparent 60%),
    radial-gradient(50% 70% at 80% 25%, ${color3} 0%, transparent 55%),
    radial-gradient(55% 75% at 50% 75%, ${color1} 0%, transparent 50%),
    linear-gradient(180deg, ${color1} 0%, ${color3} 100%)
  `;
}
