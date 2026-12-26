"use client";

import { type CSSProperties, useRef } from "react";
import { Patch } from "@/components/icons";
import { Picture } from "@/components/picture";
import { gsap, useGSAP } from "@/lib/gsap";
import { useNear } from "@/lib/media";
import { BLACK, BROWN } from "./milestones";
import { Press } from "./press";

const START = [
  { name: "Branca", cloth: "#f8f7f2" },
  { name: "Azul", cloth: "#2458c5" },
  { name: "Roxa", cloth: "#6d2f9c" },
];

const THEN = [
  { name: "Marrom", cloth: "#5b3821", milestones: BROWN },
  { name: "Preta", cloth: "#17171a", milestones: BLACK },
];

/** How far down the screen the belt has unrolled. */
const LINE = "65%";

/**
 * A rolled belt opens down the page as the visitor scrolls. It goes through
 * the colours, and the master's medals land on it at their years.
 */
export function Story() {
  const root = useRef<HTMLElement>(null);
  const near = useNear(root);

  useGSAP(
    () => {
      if (!near) return;
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-title-line]", {
          yPercent: 135,
          duration: 1.1,
          ease: "power4.out",
          stagger: 0.12,
          scrollTrigger: { trigger: root.current, start: "top 45%" },
        });

        gsap.utils.toArray<HTMLElement>("[data-length]").forEach((length) => {
          const pick = gsap.utils.selector(length);
          const roll = pick("[data-roll]");
          // The window goes down while the belt inside stays where it is.
          gsap
            .timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: length,
                start: `top ${LINE}`,
                end: `bottom ${LINE}`,
                scrub: true,
                onToggle: ({ isActive }) =>
                  gsap.set(roll, {
                    visibility: isActive ? "visible" : "hidden",
                  }),
              },
            })
            .fromTo(
              pick("[data-window]"),
              { yPercent: -100 },
              { yPercent: 0 },
              0,
            )
            .fromTo(pick("[data-cloth]"), { yPercent: 100 }, { yPercent: 0 }, 0)
            .fromTo(roll, { yPercent: 0 }, { yPercent: 100 }, 0);
        });

        gsap.utils.toArray<HTMLElement>("[data-milestone]").forEach((item) => {
          const pick = gsap.utils.selector(item);
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: item,
              start: "center 64%",
              toggleActions: "play none none reverse",
            },
          });
          tl.from(pick("[data-year]"), {
            yPercent: 110,
            duration: 0.8,
            ease: "power4.out",
          }).from(
            pick("[data-copy]"),
            { autoAlpha: 0, y: 18, duration: 0.6, stagger: 0.08 },
            0.15,
          );
          const prize = pick("[data-prize]");
          if (prize.length)
            tl.from(
              prize,
              {
                scale: 1.7,
                rotation: -24,
                duration: 0.75,
                ease: "back.out(1.3)",
              },
              0,
            ).from(prize, { autoAlpha: 0, duration: 0.25 }, 0);
        });
      });
    },
    { dependencies: [near], scope: root },
  );

  return (
    <section
      ref={root}
      id="trajetoria"
      aria-labelledby="trajetoria-titulo"
      className="story kimono-cloth relative overflow-clip pb-[22svh] text-ink"
    >
      <div className="relative flex min-h-[95svh] items-center">
        <div aria-hidden className="absolute inset-0 flex flex-col">
          {START.map((belt) => (
            <div key={belt.name} className="relative flex-1">
              <Length {...belt} />
            </div>
          ))}
        </div>
        <div className="relative w-full pr-(--gutter) pl-[40vw] wide:grid wide:grid-cols-[var(--year)_1fr] wide:items-end wide:gap-x-[calc(var(--band)+var(--air)*2)] wide:pl-(--side)">
          <h2
            id="trajetoria-titulo"
            className="chapter not-wide:text-[min(11vw,9svh)] whitespace-nowrap wide:text-[min(4.7vw,15svh)]"
          >
            {["Antes e", "depois", "da preta."].map((line) => (
              <span
                key={line}
                className="-mt-[0.2em] block overflow-hidden pt-[0.1em] pb-[0.2em]"
              >
                <span data-title-line className="block">
                  {line}
                </span>
              </span>
            ))}
          </h2>
          <p className="mt-4 max-w-[30ch] leading-snug font-medium text-pretty wide:mt-0 wide:pb-[0.9vw] wide:text-[max(1.125rem,1.45vw)] short:text-sm">
            Os títulos e as homenagens do mestre Buda, faixa por faixa.
          </p>
        </div>
      </div>

      {THEN.map(({ name, cloth, milestones }) => (
        <div key={name} className="relative">
          <Length name={name} cloth={cloth} tip={name === "Preta"} />
          <ol aria-label={`Na faixa ${name.toLowerCase()}`}>
            {milestones.map(({ year, title, text, medal, icon }) => (
              <li
                key={year + title}
                data-milestone
                className="relative flex min-h-[54svh] items-center pr-(--gutter) pl-[40vw] wide:grid wide:min-h-[72svh] wide:grid-cols-[var(--year)_1fr] wide:gap-x-[calc(var(--band)+var(--air)*2)] wide:pl-(--side) short:min-h-[90svh]"
              >
                <div className="contents not-wide:block">
                  <p className="story-year overflow-hidden wide:text-right">
                    <span data-year className="block">
                      {year}
                    </span>
                  </p>
                  <div className="not-wide:mt-2">
                    <h3 data-copy className="story-title">
                      {title}
                    </h3>
                    <p
                      data-copy
                      className="mt-2 max-w-[32ch] leading-snug font-medium text-pretty wide:mt-3 wide:text-[max(1.0625rem,1.35vw)] short:text-sm"
                    >
                      {text}
                    </p>
                  </div>
                </div>
                {(medal || icon) && (
                  <div className="story-prize">
                    <div data-prize className="grid place-items-center">
                      {medal && (
                        <Picture
                          base={medal.src}
                          widths={[280, 560]}
                          sizes="(min-aspect-ratio: 6/5) 19vw, 33vw"
                          alt={medal.alt}
                          width={medal.width}
                          height={medal.height}
                          loading="lazy"
                          className="h-auto w-full drop-shadow-[0_0.7rem_0.8rem_rgb(0_0_0/0.55)]"
                        />
                      )}
                      {icon && (
                        <Patch
                          name={icon}
                          className="aspect-square w-[66%] text-red"
                        />
                      )}
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ol>
        </div>
      ))}
      <Press />
    </section>
  );
}

/** One colour of the belt, as tall as the box it is in, and its own roll. */
function Length({
  name,
  cloth,
  tip = false,
}: {
  name: string;
  cloth: string;
  tip?: boolean;
}) {
  return (
    <div
      aria-hidden
      data-length
      className="story-band"
      style={{ "--cloth": cloth } as CSSProperties}
    >
      {/* The outer one keeps each colour's shadow inside its own length. */}
      <div className="absolute inset-y-0 -inset-x-6 overflow-hidden">
        <div data-window className="absolute inset-0 overflow-hidden">
          <div data-cloth className="absolute inset-y-0 inset-x-6">
            <div className="belt-fall absolute inset-0">
              <span
                className={`absolute inset-x-0 top-4 text-center text-sm font-extrabold wide:top-6 wide:text-[max(1rem,1.15vw)] ${name === "Branca" ? "text-ink" : "text-white"}`}
              >
                {name}
              </span>
              {tip && (
                <span className="story-tip">
                  {Array.from({ length: 6 }, (_, i) => (
                    <span key={i} />
                  ))}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
      <div data-roll className="invisible absolute inset-0 z-20">
        <div className="belt-roll" />
      </div>
    </div>
  );
}
