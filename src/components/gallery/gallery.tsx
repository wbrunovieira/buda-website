"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { variant, useNear } from "@/lib/media";
import { INSTAGRAM } from "@/lib/place";
import { Lightbox } from "./lightbox";
import { PHOTOS } from "./photos";
import type { Rect, Ring } from "./ring";

const ROUND =
  "pointer-events-auto grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border-2 border-kimono/35 transition-colors duration-300 hover:border-kimono hover:bg-kimono hover:text-ink focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-kimono wide:size-14 short:size-10";

/**
 * A dark room with the team's photos hung all around. Scrolling or dragging
 * turns the room; a click opens the photo. The same photos exist as a plain
 * list, used by keyboards and screen readers, and shown when motion is reduced.
 */
export function Gallery() {
  const root = useRef<HTMLElement>(null);
  const near = useNear(root);
  const canvas = useRef<HTMLCanvasElement>(null);
  const ring = useRef<Ring | null>(null);
  const [front, setFront] = useState(0);
  const [flat, setFlat] = useState(false);
  const [still, setStill] = useState(false);
  const now = PHOTOS[front];
  const [opened, setOpened] = useState<{
    index: number;
    from: Rect | null;
  } | null>(null);

  useGSAP(
    () => {
      if (!near) return;
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        let gone = false;
        const enter = { value: 0 };
        const start = async () => {
          const { Ring } = await import("./ring");
          if (gone || ring.current || !canvas.current) return;
          try {
            ring.current = new Ring(canvas.current, PHOTOS, {
              onFront: setFront,
              onOpen: (index, from) => setOpened({ index, from }),
            });
          } catch {
            setFlat(true);
            return;
          }
          ring.current.scroll = turn.progress;
          ring.current.open = enter.value;
          ring.current.run(nearby.isActive);
        };
        // Loads one screen early, draws only while it can be seen.
        ScrollTrigger.create({
          trigger: root.current,
          start: "top 250%",
          once: true,
          onEnter: start,
        });
        const nearby = ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => ring.current?.run(self.isActive),
        });
        const turn = ScrollTrigger.create({
          trigger: root.current,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => {
            if (ring.current) ring.current.scroll = self.progress;
          },
        });
        gsap.to(enter, {
          value: 1,
          ease: "power2.out",
          onUpdate: () => {
            if (ring.current) ring.current.open = enter.value;
          },
          scrollTrigger: {
            trigger: root.current,
            start: "top 70%",
            end: "top top",
            scrub: true,
          },
        });
        gsap.from("[data-title-line]", {
          yPercent: 135,
          duration: 1.1,
          ease: "power4.out",
          scrollTrigger: { trigger: root.current, start: "top 45%" },
        });
        return () => {
          gone = true;
          ring.current?.dispose();
          ring.current = null;
        };
      });
    },
    { dependencies: [near], scope: root },
  );

  const step = (by: 1 | -1) =>
    setOpened((now) => {
      if (!now) return now;
      const index = (now.index + by + PHOTOS.length) % PHOTOS.length;
      ring.current?.face(index);
      return { ...now, index };
    });

  // An enlarged film plays alone.
  useEffect(() => {
    if (ring.current) ring.current.still = still || opened !== null;
  }, [still, opened]);

  return (
    <section
      ref={root}
      id="galeria"
      aria-labelledby="galeria-titulo"
      className={`relative bg-[#060607] text-kimono motion-reduce:h-auto ${flat ? "" : "h-[480svh]"}`}
    >
      <div
        className={`sticky top-0 overflow-hidden motion-reduce:static motion-reduce:h-auto ${flat ? "" : "h-svh"}`}
      >
        <canvas
          ref={canvas}
          aria-hidden
          className={`absolute inset-x-0 top-[7svh] h-svh w-full touch-pan-y select-none motion-reduce:hidden wide:top-[6svh] short:top-[4svh] ${flat ? "hidden" : ""}`}
        />
        <h2
          id="galeria-titulo"
          className="chapter pointer-events-none relative px-(--gutter) pt-[calc(var(--logo)+1.5rem)] wide:pt-(--gutter) wide:pl-[calc(var(--logo)+var(--gutter)*2)]"
        >
          <span className="block overflow-hidden pb-[0.2em]">
            <span data-title-line className="block">
              Do treino ao pódio.
            </span>
          </span>
        </h2>

        <p
          aria-hidden
          className={`pointer-events-none relative flex items-center gap-2 px-(--gutter) font-medium text-kimono/80 motion-reduce:hidden wide:pl-[calc(var(--logo)+var(--gutter)*2)] short:hidden ${flat ? "hidden" : ""}`}
        >
          <Icon name="drag" className="size-5" />
          Arraste para girar a sala
        </p>
        <a
          href={INSTAGRAM}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute top-(--gutter) right-(--gutter) hidden h-14 items-center gap-2.5 rounded-full border-2 border-kimono/35 px-5 font-bold transition-colors duration-300 hover:border-kimono hover:bg-kimono hover:text-ink focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-kimono wide:flex short:h-10 short:text-sm mini:hidden"
        >
          <Icon name="instagram" />
          Ver no Instagram
        </a>

        <div
          className={`pointer-events-none absolute inset-x-0 top-[calc(58svh+min(23.5svh,54vw))] tiny:-mt-6 flex items-center justify-center gap-3 px-(--gutter) motion-reduce:hidden wide:top-auto wide:bottom-[3.5svh] wide:gap-4 snug:pr-[calc(var(--cta)+var(--gutter)*2)] snug:pl-[calc(var(--logo)+var(--gutter)*2)] short:bottom-2 mini:gap-2 ${flat ? "hidden" : ""}`}
        >
          <button
            type="button"
            aria-label="Girar para a anterior"
            className={`${ROUND} tiny:hidden`}
            onClick={() => ring.current?.step(-1)}
          >
            <Icon name="previous" />
          </button>
          <p
            aria-hidden
            className="flex min-h-12 min-w-0 flex-1 items-center justify-center text-center wide:w-[min(26rem,28vw)] wide:flex-none snug:min-w-0 snug:flex-1"
          >
            <span key={front} className="caption-in">
              <span className="subhead block">{now.caption}</span>
              {now.loop && (
                <span className="mt-1.5 flex items-center justify-center gap-1.5 text-sm font-medium text-kimono/80 wide:text-base short:hidden tiny:hidden">
                  <Icon name={now.talk ? "sound" : "film"} className="size-5" />
                  {now.talk ? "Toque e ouça o Buda" : "Vídeo"}
                </span>
              )}
            </span>
          </p>
          <button
            type="button"
            aria-label={still ? "Tocar os vídeos" : "Pausar os vídeos"}
            className={ROUND}
            onClick={() => setStill(!still)}
          >
            <Icon name={still ? "play" : "pause"} />
          </button>
          <button
            type="button"
            aria-label="Girar para a próxima"
            className={ROUND}
            onClick={() => ring.current?.step(1)}
          >
            <Icon name="next" />
          </button>
        </div>

        <ul
          className={
            flat
              ? "photo-row"
              : "sr-only motion-reduce:not-sr-only motion-reduce:photo-row"
          }
        >
          {PHOTOS.map((photo, index) => (
            <li key={photo.src} className="shrink-0 snap-center">
              <button
                type="button"
                className="block h-full cursor-pointer text-left focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-kimono"
                onFocus={() => ring.current?.face(index)}
                onClick={() =>
                  setOpened({ index, from: ring.current?.rect(index) ?? null })
                }
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={variant(photo.src, "800")}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  loading="lazy"
                  className="h-[min(56svh,110vw)] w-auto max-w-none"
                />
                <span className="mt-3 flex items-center gap-2 font-medium">
                  <Icon
                    name={photo.loop ? "film" : "photos"}
                    className="size-5"
                  />
                  {photo.caption}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {opened && (
        <Lightbox
          photo={PHOTOS[opened.index]}
          from={opened.from}
          onStep={step}
          onClose={() => setOpened(null)}
        />
      )}
    </section>
  );
}
