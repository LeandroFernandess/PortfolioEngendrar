/**
 * @file features/hero/palette.js
 * @summary Material colors, scene themes and animation speeds for the hero.
 */

/** Material palette used by the industrial hero. */
export const MAT_COLORS = {
  brushed: 0x9aa0aa,
  graphite: 0x2b3038,
  steel: 0x4a5360,
  agedGold: 0xc8a35e,
  accent: 0x5aa6ff,
  warm: 0xffc566,
};

/** Dark and light scene palettes, including lights and fog. */
export const THEME_3D = {
  dark: {
    bg: 0x0a0d12,
    bgEnd: 0x141921,
    grid: 0x2a3542,
    beam: 0x1a2028,
    spark: 0xffd58a,
    line: 0x5aa6ff,
    ring: 0x5aa6ff,
    ringB: 0x5aa6ff,
    key: { color: 0xffffff, intensity: 2.4 },
    fill: { color: 0x8fb8ff, intensity: 0.9 },
    rim: { color: 0x5aa6ff, intensity: 1.8 },
    golden: { color: 0xffc566, intensity: 1.1 },
    coldUnder: { color: 0x5aa6ff, intensity: 0.7 },
    ambient: { color: 0x232830, intensity: 0.5 },
    exposure: 1.08,
    fogNear: 8,
    fogFar: 28,
  },
  light: {
    bg: 0xd9dee4,
    bgEnd: 0xeef1f4,
    grid: 0xb8c0cc,
    beam: 0xd0d6dd,
    spark: 0x8a5a1e,
    line: 0x4a76b0,
    ring: 0x4a76b0,
    ringB: 0x4a76b0,
    key: { color: 0xffffff, intensity: 2.0 },
    fill: { color: 0xcfe0ff, intensity: 1.1 },
    rim: { color: 0x6a8fd0, intensity: 1.2 },
    golden: { color: 0xffd28a, intensity: 0.8 },
    coldUnder: { color: 0x6a8fd0, intensity: 0.5 },
    ambient: { color: 0xffffff, intensity: 0.85 },
    exposure: 1.18,
    fogNear: 12,
    fogFar: 34,
  },
};

/** Per-frame rotation and parallax speeds. */
export const SPEEDS = {
  gear: 0.0018,
  sparks: 0.0012,
  ringA: 0.0016,
  ringB: -0.0012,
  helmet: 0.0018,
  parallax: 0.05,
};

/** Floating amplitudes and frequencies for the emblem parts. */
export const FLOAT = {
  eAmp: 0.06,
  helmetAmp: 0.08,
  eFreq: 0.9,
  helmetFreq: 0.7,
};
