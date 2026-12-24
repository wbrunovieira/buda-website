/**
 * Mutable values shared between GSAP (writer) and the WebGL loop (reader).
 * Kept outside React so that scrolling never triggers a re-render.
 */
export const opening = {
  /** 0 → 1: how much of the belt has been drawn in. */
  reveal: 0,
  /** 0 → 4: white, blue, purple, brown, black. Fractions sweep along the belt. */
  rank: 0,
  /** 0 → 1: from wrapped around the fighters to laid flat. */
  flat: 0,
  /** 0 → 1: fighters leaving the frame. */
  exit: 0,
  /** Vertical centre, in px, of the space the flat belt has in the layout. */
  slot: 0,
  /** Multiplier for the idle cloth movement. 0 disables it. */
  sway: 1,
};

export const RANKS = [
  { name: "branca", color: "#eeece6" },
  { name: "azul", color: "#2458c5" },
  { name: "roxa", color: "#6d2f9c" },
  { name: "marrom", color: "#5b3821" },
  { name: "preta", color: "#0a0a0c" },
];

/** Fighters' photo, in pixels and in world units. */
export const FIGURE = {
  base: "/local/hero-graded",
  widths: [736, 1104, 1472],
  width: 736,
  height: 845,
  worldHeight: 5.2,
  worldY: -0.42,
};
/**
 * On screens narrower than 6:5 the fighters get their own area, between the
 * name on top and the copy at the bottom. Keep in sync with `figure-box`.
 */
export const STACKED = { below: 6 / 5, top: 0.2, bottomPx: 176 };
/** Above that, the scene shrinks only on screens squarer than this. */
export const WIDE_ASPECT = 1.62;
export const CAMERA = { z: 10, fov: 35 };
/** World-space height visible at z = 0. */
export const VIEW_HEIGHT =
  2 * CAMERA.z * Math.tan((CAMERA.fov * Math.PI) / 360);
