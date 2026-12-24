"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

const DEGREES = 6;

/** His rank, worn by a belt end: it slides in and the degrees are wound on. */
export function MasterBelt() {
  const root = useRef<HTMLSpanElement>(null);
  const count = useRef<HTMLSpanElement>(null);

  useGSAP(
    (_context, contextSafe) => {
      const el = root.current;
      if (!el || !contextSafe) return;
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const at = { degree: 0 };
        const wound = gsap
          .timeline({ delay: 1.6 })
          .fromTo(
            "[data-degree]",
            { scaleY: 0 },
            { scaleY: 1, duration: 0.3, ease: "power3.out", stagger: 0.16 },
            0,
          )
          .to(
            at,
            {
              degree: DEGREES,
              duration: DEGREES * 0.16,
              ease: "none",
              onUpdate: () => {
                if (count.current)
                  count.current.textContent = `${Math.max(1, Math.floor(at.degree))}`;
              },
            },
            0,
          );
        gsap.from(el, {
          xPercent: 110,
          duration: 1.1,
          delay: 0.9,
          ease: "expo.out",
        });
        // Passing over the belt winds the degrees again.
        const again = contextSafe(() => {
          if (wound.progress() === 1) wound.restart();
        });
        el.addEventListener("pointerenter", again);
        return () => el.removeEventListener("pointerenter", again);
      });
    },
    { scope: root },
  );

  return (
    <span ref={root} className="master-belt">
      <span className="sr-only">Faixa preta, 6º grau</span>
      <span aria-hidden className="master-belt-bar">
        {Array.from({ length: DEGREES }, (_, i) => (
          <span
            key={i}
            data-degree
            className={i % 2 ? "origin-top" : "origin-bottom"}
          />
        ))}
      </span>
      <span aria-hidden className="whitespace-nowrap">
        <span className="max-[22rem]:hidden">Faixa preta, </span>
        <span ref={count} className="tabular-nums">
          {DEGREES}
        </span>
        º&nbsp;grau
      </span>
    </span>
  );
}
