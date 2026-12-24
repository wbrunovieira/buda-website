"use client";

import { type CSSProperties, useRef, useState } from "react";
import { Picture } from "@/components/picture";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { loadPhoto, useNear } from "@/lib/media";

const FRAMES = Array.from(
  { length: 11 },
  (_, i) => `/local/graduacao/q${String(i + 1).padStart(2, "0")}`,
);
const RATIO = 2060 / 1271;

/** Each line of the story and the frame where it begins. */
const BEATS = [
  { from: 0, text: "Ele chegou de faixa branca.", frame: 0 },
  { from: 1.5, text: "O Buda desfez o nó.", frame: 3 },
  { from: 3.6, text: "Amarrou a azul.", frame: 5 },
  { from: 8.6, text: "E veio o abraço.", frame: 10 },
];

/**
 * Eleven photos taken in a row, lined up by the wall behind so the camera
 * seems locked. Scrolling plays them like a film.
 */
export function Graduation() {
  const root = useRef<HTMLElement>(null);
  const near = useNear(root);
  const canvas = useRef<HTMLCanvasElement>(null);
  const blue = useRef<HTMLSpanElement>(null);
  const [beat, setBeat] = useState(0);

  useGSAP(
    () => {
      if (!near) return;
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const el = canvas.current;
        const pen = el?.getContext("2d");
        if (!el || !pen) return;
        const narrow = matchMedia("(max-aspect-ratio: 119/100)").matches;
        const flat = matchMedia(
          "(min-aspect-ratio: 6/5) and (max-height: 500px)",
        ).matches;
        // The closed frame starts below the title, however many lines it has.
        const title = root.current?.querySelector<HTMLElement>("[data-title]");
        const top = title
          ? ((title.offsetTop + title.offsetHeight) / el.clientHeight) * 100
          : 0;
        const film = { at: 0, zoom: 1, x: 0.47, y: 0.5 };
        let photos: HTMLImageElement[] = [];

        const paint = (index: number, alpha: number) => {
          // The nearest frame already loaded stands in for a missing one.
          let photo = photos[index];
          for (let back = index; !photo?.naturalWidth && back > 0; back--)
            photo = photos[back - 1];
          if (!photo?.naturalWidth) return;
          const { width, height } = el;
          const scale = Math.max(width / RATIO, height) * film.zoom;
          const w = scale * RATIO;
          const x = gsap.utils.clamp(width - w, 0, width / 2 - w * film.x);
          const y = gsap.utils.clamp(
            height - scale,
            0,
            height / 2 - scale * film.y,
          );
          pen.globalAlpha = alpha;
          pen.drawImage(photo, x, y, w, scale);
        };
        const draw = () => {
          const index = Math.min(FRAMES.length - 1, Math.floor(film.at));
          // Hold each photo, then a quick dissolve into the next.
          const mix = gsap.utils.clamp(0, 1, (film.at - index - 0.5) / 0.5);
          paint(index, 1);
          if (mix > 0 && index < FRAMES.length - 1) paint(index + 1, mix);
        };
        const size = new ResizeObserver(() => {
          const ratio = Math.min(devicePixelRatio, 2);
          el.width = el.clientWidth * ratio;
          el.height = el.clientHeight * ratio;
          draw();
        });
        size.observe(el);

        ScrollTrigger.create({
          trigger: root.current,
          start: "top 300%",
          once: true,
          onEnter: () => {
            const wide = innerWidth * Math.min(devicePixelRatio, 2) > 1300;
            photos = FRAMES.map((base) => {
              const photo = loadPhoto(base, wide ? 1920 : 1200);
              photo.onload = draw;
              return photo;
            });
          },
        });

        let now = 0;
        const update = () => {
          draw();
          if (blue.current)
            blue.current.style.clipPath = `inset(0 ${100 - gsap.utils.clamp(0, 1, (film.at - 3.6) / 4) * 100}% 0 0)`;
          let next = 0;
          BEATS.forEach(({ from }, i) => {
            if (film.at >= from) next = i;
          });
          if (next !== now) setBeat((now = next));
        };

        gsap
          .timeline({
            defaults: { ease: "none" },
            onUpdate: update,
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: "bottom bottom",
              scrub: true,
            },
          })
          // A framed photo opens until it is the whole screen.
          .fromTo(
            "[data-screen]",
            { clipPath: `inset(${Math.max(42, top + 2)}% 14% 8% 14%)` },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.6,
              ease: "power2.inOut",
            },
            0,
          )
          .to(
            "[data-title]",
            { autoAlpha: 0, yPercent: -30, duration: 0.7 },
            0.5,
          )
          .from("[data-story]", { autoAlpha: 0, y: 30, duration: 0.5 }, 1.3)
          .from(
            "[data-strip]",
            { xPercent: -101, duration: 1, ease: "power2.out" },
            0.9,
          )
          .to(film, { at: 3.4, duration: 3 }, 1.7)
          .to(
            film,
            {
              zoom: narrow || flat ? 1.06 : 1.3,
              x: narrow ? 0.46 : 0.42,
              y: flat ? 0.45 : 0.66,
              duration: 2,
              ease: "power1.inOut",
            },
            3,
          )
          .to(film, { at: 8.4, duration: 4 }, 4.7)
          .to(film, { at: 10, duration: 1.8 }, 8.7)
          .to(
            film,
            { zoom: 1.06, x: 0.5, y: 0.5, duration: 1.8, ease: "power1.inOut" },
            8.4,
          )
          .to({}, { duration: 1.4 });

        gsap.from("[data-line]", {
          yPercent: 120,
          duration: 1,
          ease: "power4.out",
          stagger: 0.1,
          scrollTrigger: { trigger: root.current, start: "top 50%" },
        });
        return () => size.disconnect();
      });
    },
    { dependencies: [near], scope: root },
  );

  return (
    <section
      ref={root}
      id="graduacao"
      aria-labelledby="graduacao-titulo"
      className="relative h-[640svh] bg-ink text-kimono motion-reduce:h-auto"
    >
      <div className="sticky top-0 h-svh overflow-hidden motion-reduce:static motion-reduce:h-auto">
        <div
          data-screen
          className="absolute inset-x-0 top-0 h-[68svh] tiny:h-[60svh] motion-reduce:hidden wide:h-full"
        >
          <canvas
            ref={canvas}
            role="img"
            aria-label="Sequência de fotos: o mestre Buda desfaz a faixa branca de um aluno, amarra a faixa azul e os dois se abraçam"
            className="size-full"
          />
          <div className="absolute inset-0 hidden bg-linear-to-t from-ink/70 via-transparent via-40% to-transparent wide:block" />
        </div>

        <h2
          id="graduacao-titulo"
          data-title
          className="statement absolute top-[calc(var(--logo)+2.25rem)] left-(--gutter) wide:top-(--gutter) wide:left-[calc(var(--logo)+var(--gutter)*2)] motion-reduce:static motion-reduce:px-(--gutter) motion-reduce:pt-36 motion-reduce:wide:pl-[calc(var(--logo)+var(--gutter)*2)]"
        >
          <span className="block overflow-hidden pb-[0.2em] short:inline-block">
            <span data-line className="block">
              Noite de
            </span>
          </span>{" "}
          <span className="-mt-[0.2em] block overflow-hidden pb-[0.2em] short:mt-0 short:inline-block">
            <span data-line className="block">
              graduação.
            </span>
          </span>
        </h2>

        <div className="absolute inset-x-0 top-[68svh] tiny:top-[60svh] motion-reduce:hidden wide:top-auto wide:bottom-0">
          {/* The belt under the scene changes colour with the one in it. */}
          <div
            data-strip
            aria-hidden
            className="belt-cloth relative h-9 shadow-[0_10px_24px_-8px_rgb(0_0_0/0.8)] wide:h-[clamp(2.5rem,6.4svh,4.5rem)] short:h-7"
            style={{ "--cloth": "#f3f1ea" } as CSSProperties}
          >
            <span
              ref={blue}
              className="belt-cloth absolute inset-0"
              style={
                {
                  "--cloth": "#1f56c8",
                  clipPath: "inset(0 100% 0 0)",
                } as CSSProperties
              }
            />
          </div>
          <div
            data-story
            className="px-(--gutter) pt-6 wide:bg-ink wide:pt-[3svh] wide:pb-(--gutter) short:pb-4 wide:pr-[calc(var(--cta)+var(--gutter)*2)] wide:pl-[calc(var(--logo)+var(--gutter)*2)] short:pt-3"
          >
            <p
              key={beat}
              aria-hidden
              className="chapter caption-in not-wide:text-[min(9vw,5.4svh)] short:text-3xl"
            >
              {BEATS[beat].text}
            </p>
          </div>
        </div>

        {/* The whole story at once: for screen readers, or without motion. */}
        <ol className="sr-only motion-reduce:not-sr-only motion-reduce:grid motion-reduce:gap-6 motion-reduce:px-(--gutter) motion-reduce:pt-10 motion-reduce:pb-28 motion-reduce:wide:grid-cols-2 motion-reduce:wide:pl-[calc(var(--logo)+var(--gutter)*2)]">
          {BEATS.map(({ text, frame }) => (
            <li key={text}>
              <Picture
                base={FRAMES[frame]}
                widths={[1200, 1920]}
                sizes="(min-aspect-ratio: 6/5) 40vw, 92vw"
                alt=""
                width={1920}
                height={1185}
                loading="lazy"
                className="hidden h-auto w-full motion-reduce:block"
              />
              <p className="subhead mt-3">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
