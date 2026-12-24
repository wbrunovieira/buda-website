import type Lenis from "lenis";

let lenis: Lenis | null = null;

export const setLenis = (instance: Lenis | null) => {
  lenis = instance;
};

/** Goes straight there, for when something covers the page. */
export function jumpTo(target: HTMLElement) {
  if (lenis) lenis.scrollTo(target, { immediate: true, force: true });
  else target.scrollIntoView({ behavior: "instant" });
}
