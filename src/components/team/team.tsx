"use client";

import { type CSSProperties, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useNear } from "@/lib/media";
import { ROSTER } from "./roster";

/**
 * The team as a wall of black belts, each one embroidered with a name. They
 * slide in with the scroll, and the degrees are wound on one by one.
 */
export function Team() {
  const root = useRef<HTMLElement>(null);
  const near = useNear(root);

  useGSAP(
    (_context, contextSafe) => {
      if (!near) return;
      if (!contextSafe) return;
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-line]", {
          yPercent: 120,
          duration: 1,
          ease: "power4.out",
          stagger: 0.1,
          scrollTrigger: { trigger: root.current, start: "top 45%" },
        });
        const rows = gsap.utils.toArray<HTMLElement>("[data-row]");
        const tl = gsap.timeline({
          defaults: { ease: "power3.out" },
          scrollTrigger: {
            trigger: root.current,
            start: "top 35%",
            end: "bottom 125%",
            scrub: 0.6,
          },
        });
        const undo = rows.map((row, i) => {
          const pick = gsap.utils.selector(row);
          const stripes = pick("[data-stripe]");
          tl.from(
            pick("[data-belt]"),
            { xPercent: -102, duration: 1.4 },
            i * 0.45,
          )
            .from(
              stripes,
              { scaleY: 0, duration: 0.3, stagger: 0.1 },
              i * 0.45 + 0.8,
            )
            .from(
              pick("[data-info]"),
              { autoAlpha: 0, duration: 0.5 },
              i * 0.45 + 0.8,
            );
          // Under the pointer the belt is pulled a little further out.
          const pull = contextSafe((x: number) =>
            gsap.to(pick("[data-pull]"), {
              x,
              duration: 0.7,
              ease: "power3.out",
            }),
          );
          const enter = () => pull(26);
          const leave = () => pull(0);
          row.addEventListener("pointerenter", enter);
          row.addEventListener("pointerleave", leave);
          return () => {
            row.removeEventListener("pointerenter", enter);
            row.removeEventListener("pointerleave", leave);
          };
        });
        tl.to({}, { duration: 0.6 });
        return () => undo.forEach((off) => off());
      });
    },
    { dependencies: [near], scope: root },
  );

  return (
    <section
      ref={root}
      id="equipe"
      aria-labelledby="equipe-titulo"
      className="relative h-[230svh] bg-red text-kimono motion-reduce:h-auto"
    >
      <div className="sticky top-0 flex h-svh bg-red flex-col overflow-hidden pt-[calc(var(--logo)+2rem)] tiny:pt-[calc(var(--logo)+1.5rem)] pb-24 motion-reduce:static motion-reduce:h-auto motion-reduce:min-h-svh wide:pt-(--gutter) wide:pb-(--gutter) snug:pb-24 short:pt-4 short:pb-3">
        <div
          aria-hidden
          className="absolute inset-0 bg-[url(/brand/gi-weave.webp)] bg-size-[12rem] opacity-55 mix-blend-multiply"
        />
        <h2
          id="equipe-titulo"
          className="statement relative px-(--gutter) not-wide:text-[min(10.4vw,5.6svh)] wide:pl-[calc(var(--logo)+var(--gutter)*2)] wide:text-[min(6.6vw,12svh)] tiny:not-wide:text-[1.6rem] short:text-[1.6rem]"
        >
          <span className="block overflow-hidden pb-[0.2em]">
            <span data-line className="block">
              A equipe do Buda.
            </span>
          </span>
        </h2>

        <ol className="relative flex min-h-0 flex-1 flex-col justify-between gap-1 pt-2 wide:pt-[2svh] short:pt-0">
          {ROSTER.map(({ name, degree, role, place, example }, i) => (
            <li key={name} data-row>
              <div data-pull>
                <div
                  data-belt
                  className="team-belt"
                  style={{ "--step": i } as CSSProperties}
                >
                  <h3 className="flex min-w-0 items-center gap-[0.5em]">
                    <span className="whitespace-nowrap">{name}</span>
                    {example && <Example />}
                  </h3>
                  <p
                    data-info
                    className={`ml-auto hidden text-right text-[max(0.95rem,1.1vw)] leading-tight font-medium whitespace-nowrap wide:block snug:text-[0.75rem] short:text-xs mini:text-[0.68rem] ${example ? "mini:w-0 mini:overflow-hidden" : ""}`}
                  >
                    <span className="block font-bold">
                      {role}, {degree}º&nbsp;grau
                    </span>
                    <span className="block text-kimono/75">{place}</span>
                  </p>
                  <span aria-hidden className="team-belt-bar not-wide:ml-auto">
                    {Array.from({ length: degree }, (_, n) => (
                      <span
                        key={n}
                        data-stripe
                        className={n % 2 ? "origin-top" : "origin-bottom"}
                      />
                    ))}
                  </span>
                </div>
              </div>
              <p
                data-info
                className="mt-1.5 px-(--gutter) text-sm leading-tight font-medium wide:hidden tiny:mt-1 tiny:text-xs"
              >
                <span className="font-bold">
                  {role}, {degree}º&nbsp;grau.
                </span>{" "}
                {place}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Example() {
  return (
    <span className="shrink-0 rounded-full bg-kimono px-2 py-1 text-[0.7rem] leading-none font-bold tracking-normal text-ink wide:text-sm snug:text-xs short:text-[0.65rem]">
      Exemplo
    </span>
  );
}
