"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { glideTo, setLenis } from "@/lib/scroll";

/** Lenis driven by GSAP's ticker, so scroll and animation share one clock. */
export function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({ autoRaf: false });
    setLenis(lenis);
    const raf = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    const follow = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      const link = (event.target as Element).closest('a[href^="#"]');
      const id = link?.getAttribute("href")?.slice(1);
      const target = id && document.getElementById(id);
      if (!target) return;
      event.preventDefault();
      glideTo(target);
    };
    document.addEventListener("click", follow);
    return () => {
      document.removeEventListener("click", follow);
      gsap.ticker.remove(raf);
      setLenis(null);
      lenis.destroy();
    };
  }, []);
  return null;
}
