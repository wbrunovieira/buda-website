"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/** Lenis driven by GSAP's ticker, so scroll and animation share one clock. */
export function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({ autoRaf: false, anchors: { duration: 1.8 } });
    const raf = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);
  return null;
}
