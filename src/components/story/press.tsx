"use client";

import { useRef } from "react";
import { Picture } from "@/components/picture";
import { gsap, useGSAP } from "@/lib/gsap";
import { useNear } from "@/lib/media";

const PAPER = { width: 488, height: 1091 };

/** The four lines of the clipping that name the master, in its own pixels. */
const LINES = [
  "M155 928L310 926",
  "M155 943L310 941",
  "M155 957L310 956",
  "M155 972L255 971",
];

/**
 * After the master's own titles, the student's. The headline is about
 * Francisco Lima Junior, not the master: keep the text saying so.
 */
export function Press() {
  const root = useRef<HTMLDivElement>(null);
  const near = useNear(root);

  useGSAP(
    () => {
      if (!near) return;
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-clipping]", {
          rotation: 7,
          yPercent: 12,
          ease: "none",
          scrollTrigger: {
            trigger: "[data-clipping]",
            start: "top bottom",
            end: "top 25%",
            scrub: 0.6,
          },
        });
        gsap.from("[data-highlight] path", {
          strokeDashoffset: 1,
          duration: 0.55,
          ease: "power1.inOut",
          stagger: 0.45,
          scrollTrigger: {
            trigger: "[data-highlight]",
            start: "86% 84%",
            toggleActions: "play none none reverse",
          },
        });
      });
    },
    { dependencies: [near], scope: root },
  );

  return (
    <div
      ref={root}
      className="relative mt-[16svh] px-(--gutter) wide:mt-[24svh] wide:grid wide:grid-cols-[min(38vw,38rem)_1fr] wide:gap-x-[6vw] wide:pl-(--side)"
    >
      <div className="wide:sticky wide:top-[22svh] wide:col-start-2 wide:row-start-1 wide:self-start short:top-[14svh]">
        <h3 className="max-w-[12ch] text-[min(11vw,4.5rem)] leading-[0.95] font-extrabold tracking-[-0.03em] text-balance [font-stretch:112%] wide:text-[min(4.2vw,12svh)]">
          O aluno voltou bicampeão mundial.
        </h3>
        <blockquote className="mt-5 max-w-[36ch] text-lg leading-snug font-medium text-pretty wide:mt-[1.6vw] wide:text-[max(1.125rem,1.45vw)] short:text-sm mini:text-xs">
          “O bicampeão mundial também não esqueceu de seu professor, Adalberto
          de Souza, o Buda, a quem dividiu também o mérito da conquista
          internacional.”
        </blockquote>
      </div>
      <figure className="mx-auto mt-10 w-[min(100%,30rem)] wide:col-start-1 wide:row-start-1 wide:mt-0 wide:w-full">
        <div
          data-clipping
          className="relative -rotate-2 shadow-[0_1.6rem_2.6rem_-1rem_rgb(0_0_0/0.5),0_0.2rem_0.5rem_rgb(0_0_0/0.25)]"
        >
          <Picture
            base="/local/imprensa/bi-mundial"
            widths={[PAPER.width]}
            sizes="(min-aspect-ratio: 6/5) 38vw, 90vw"
            alt="Recorte de jornal com a manchete “Atleta de Petrópolis conquista o bi Mundial”. Nas fotos, o mestre Buda ao lado de Alan Ângelo e de Francisco Lima Junior."
            {...PAPER}
            loading="lazy"
            className="block h-auto w-full"
          />
          <svg
            data-highlight
            aria-hidden
            viewBox={`0 0 ${PAPER.width} ${PAPER.height}`}
            className="absolute inset-0 size-full fill-none stroke-red/40 mix-blend-multiply"
            strokeWidth="13"
          >
            {LINES.map((d) => (
              <path key={d} d={d} pathLength={1} strokeDasharray="1 1" />
            ))}
          </svg>
        </div>
        <figcaption className="mt-8 max-w-[44ch] leading-snug font-medium text-pretty short:text-sm">
          Reportagem sobre Francisco Lima Junior, campeão mundial master pela
          segunda vez seguida. Fotos: Roque Navarro.
        </figcaption>
      </figure>
    </div>
  );
}
