"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useNear } from "@/lib/media";

const KNOT = { x: -150, y: -90 };

/** The page ends with the belt being tied across the name. */
export function FooterBelt() {
  const root = useRef<SVGSVGElement>(null);
  const near = useNear(root);

  useGSAP(
    () => {
      if (!near) return;
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const end = { svgOrigin: "0 0", duration: 0.6, ease: "back.out(1.3)" };
        gsap
          .timeline({
            scrollTrigger: {
              trigger: document.getElementById("rodape"),
              start: "bottom bottom+=60",
              toggleActions: "play none none reverse",
            },
          })
          .from("[data-side=left]", {
            x: -660,
            duration: 1,
            ease: "power3.inOut",
          })
          .from(
            "[data-side=right]",
            { x: 660, duration: 1, ease: "power3.inOut" },
            0,
          )
          .from("[data-tail=left]", { ...end, scale: 0, rotation: 50 }, 0.85)
          .from("[data-tail=right]", { ...end, scale: 0, rotation: -50 }, 0.95)
          .from("[data-tie]", { ...end, scale: 0 }, 0.85);
      });
    },
    { dependencies: [near], scope: root },
  );

  return (
    <svg
      ref={root}
      aria-hidden
      viewBox="-600 -92 1200 230"
      className="pointer-events-none absolute inset-x-0 bottom-0 w-full overflow-visible"
    >
      <image
        data-side="left"
        href={near ? "/brand/faixa-reta.webp" : undefined}
        x={-640}
        y={-45}
        width={640}
        height={110}
      />
      <image
        data-side="right"
        href={near ? "/brand/faixa-reta.webp" : undefined}
        x={0}
        y={-45}
        width={640}
        height={110}
      />
      <image
        data-tail="left"
        href={near ? "/brand/rodape-ponta-e.webp" : undefined}
        {...KNOT}
        width={360}
        height={260}
      />
      <image
        data-tail="right"
        href={near ? "/brand/rodape-ponta-d.webp" : undefined}
        {...KNOT}
        width={360}
        height={260}
      />
      <image
        data-tie
        href={near ? "/brand/no-faixa.webp" : undefined}
        {...KNOT}
        width={340}
        height={340}
      />
    </svg>
  );
}
