export const DUSK_CONFIG = {
  light: {
    sunHeight: [0.125, 0.015, 0.38, 0.005],
    sunPosition: [0.517, 0.2, 0.8, 0.001],
    warmth: [1, 0, 1.6, 0.01],
    exposure: [1, 0.5, 1.6, 0.01],
    haze: [1, 0, 2, 0.01],
  },
  water: {
    swell: [1.16, 0, 2, 0.01],
    roughness: [1, 0.1, 2, 0.01],
    glints: [1, 0, 2, 0.01],
  },
  grass: {
    wind: [1.5, 0, 2.5, 0.01],
    density: [1, 0, 1.5, 0.05],
    flutter: [1, 0, 2, 0.01],
    leafBend: [0.64, 0, 2, 0.01],
    leafTwist: [0.2, 0, 2, 0.01],
  },
  lens: {
    focalLength: [100, 45, 135, 1],
    sunBlur: [0.68, 0, 1.5, 0.01],
    skyBlur: [2.65, 0, 5, 0.05],
    seaBlur: [1.2, 0, 4, 0.05],
    stemBlur: [2.3, 0, 6, 0.1],
    focusShift: [1, 0, 2, 0.05],
    focus: [2, 0.7, 25, 0.05],
    aperture: [1, 0, 2.5, 0.01],
    grain: [0.35, 0, 2, 0.01],
  },
  speed: [1, 0, 2, 0.01],
};

export const DUSK_DEFAULTS = Object.fromEntries(
  Object.entries(DUSK_CONFIG).map(([name, group]) => [
    name,
    Array.isArray(group)
      ? group[0]
      : Object.fromEntries(Object.entries(group).map(([key, range]) => [key, range[0]])),
  ]),
);
