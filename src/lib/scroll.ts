import type Lenis from "lenis";

let lenis: Lenis | null = null;

export const setLenis = (instance: Lenis | null) => {
  lenis = instance;
};

/** The next Tab goes on from here. */
export function focusOn(target: HTMLElement) {
  target.tabIndex = -1;
  target.style.outline = "none";
  target.focus({ preventScroll: true });
}

/** Starts gently, stops gently. */
const inOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2);

/**
 * Slides to a part of the page. The further it
 * is, the longer it takes. With `covered` something hides the page, so it only
 * slides the last stretch, while the page is being uncovered.
 */
export function glideTo(target: HTMLElement, { covered = false } = {}) {
  history.pushState(null, "", `#${target.id}`);
  if (!covered) focusOn(target);

  if (!lenis || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    if (lenis) lenis.scrollTo(target, { immediate: true, force: true });
    else target.scrollIntoView({ behavior: "instant" });
    return;
  }
  const distance = target.getBoundingClientRect().top;
  const stretch = innerHeight * 1.8;
  if (covered && Math.abs(distance) > stretch)
    lenis.scrollTo(target, {
      offset: -Math.sign(distance) * stretch,
      immediate: true,
      force: true,
    });
  lenis.scrollTo(target, {
    duration: covered
      ? 1.9
      : Math.min(2.8, 1.1 + (Math.abs(distance) / innerHeight) * 0.07),
    easing: inOut,
    force: true,
  });
}
