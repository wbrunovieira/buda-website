"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

export function Hero() {
  const container = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-animate]", {
          y: 40,
          autoAlpha: 0,
          duration: 1,
          ease: "power3.out",
          stagger: 0.15,
        });
      });
    },
    { scope: container },
  );

  return (
    <section
      ref={container}
      className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center"
    >
      <h1 data-animate className="text-6xl font-semibold tracking-tight">
        Buda
      </h1>
      <p data-animate className="text-lg opacity-70">
        Em construção.
      </p>
    </section>
  );
}
