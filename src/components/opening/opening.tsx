"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { Picture } from "@/components/picture";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { HOURS } from "@/lib/place";
import { Classes } from "./classes";
import { MasterBelt } from "./master-belt";
import { FIGURE, opening, RANKS } from "./state";

const Scene = dynamic(() => import("./scene"), { ssr: false });

export function Opening() {
  const root = useRef<HTMLElement>(null);
  const name = useRef<HTMLSpanElement>(null);
  const rank = useRef<HTMLSpanElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);
  const photo = useRef<HTMLImageElement>(null);
  const [figure, setFigure] = useState<string | null>(null);
  const onReady = useCallback(() => setReady(true), []);

  // The photo is painted first. Only then the 3D code is fetched, and it
  // draws the very file the browser picked for this screen.
  useEffect(() => {
    const el = photo.current;
    if (!el) return;
    let timer = 0;
    let gone = false;
    el.decode()
      .catch(() => {})
      .then(() => {
        if (!gone)
          timer = window.setTimeout(() => setFigure(el.currentSrc), 150);
      });
    return () => {
      gone = true;
      clearTimeout(timer);
    };
  }, []);

  // Tell the scene where the layout leaves room for the flat belt.
  useEffect(() => {
    const el = slot.current;
    const stage = el?.closest("[data-stage]");
    if (!el || !stage) return;
    const measure = () => {
      const box = el.getBoundingClientRect();
      opening.slot =
        box.top + box.height / 2 - stage.getBoundingClientRect().top;
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  // Stop rendering WebGL when the opening is off screen.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setActive(entry.isIntersecting),
    );
    if (root.current) observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        Object.assign(opening, { reveal: 1, rank: 0, flat: 0, exit: 0, sway: 0 });
      });

      // On phones the menu button takes this corner after the first screen.
      mm.add("(max-aspect-ratio: 119/100)", () => {
        gsap.to(name.current, {
          autoAlpha: 0,
          duration: 0.3,
          scrollTrigger: {
            start: () => innerHeight * 0.45,
            toggleActions: "play none none reverse",
          },
        });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        Object.assign(opening, { rank: 0, flat: 0, exit: 0, sway: 1 });
        const fills = gsap.utils.toArray<HTMLElement>("[data-fill]");
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
          },
          onUpdate: () => {
            const i = Math.min(4, Math.floor(opening.rank + 0.5));
            if (rank.current) rank.current.textContent = RANKS[i].name;
            fills.forEach((el, n) => {
              el.style.scale = `${gsap.utils.clamp(0, 1, opening.rank - n + 1)} 1`;
            });
          },
        });
        tl.to(opening, { rank: 4, duration: 6 }, 0)
          .to("[data-letters]", { scale: 1.05, duration: 6 }, 0)
          .to(opening, { exit: 1, duration: 2, ease: "power2.in" }, 5.6)
          .to("[data-letters]", { yPercent: 60, duration: 1.8, ease: "power2.in" }, 5.6)
          .to("[data-frame]", { autoAlpha: 0, duration: 0.4 }, 5.7)
          .to("[data-paper]", { scaleY: 1, duration: 1.8, ease: "power2.inOut" }, 6)
          .to(opening, { flat: 1, duration: 2.2, ease: "power1.inOut" }, 6)
          .set("[data-end]", { autoAlpha: 1 }, 7)
          .from("[data-line]", { yPercent: 110, duration: 1, ease: "power3.out", stagger: 0.2 }, 7.1)
          .from("[data-start]", { autoAlpha: 0, y: 16, duration: 0.6 }, 7.8)
          .from("[data-rule]", { scaleX: 0, duration: 0.8, ease: "power2.out", stagger: 0.15 }, 7.9)
          .from("[data-class]", { autoAlpha: 0, y: 20, duration: 0.6, stagger: 0.15 }, 7.9)
          .to({}, { duration: 1.2 });
      });
    },
    { scope: root },
  );

  // The belt is drawn once, as soon as the scene can be seen.
  useGSAP(
    () => {
      if (!ready) return;
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          opening,
          { reveal: 0 },
          { reveal: 1, duration: 2.6, ease: "power2.inOut" },
        );
      });
      ScrollTrigger.refresh();
    },
    { dependencies: [ready], scope: root },
  );

  return (
    <section
      ref={root}
      id="inicio"
      className="relative h-[560svh] bg-red motion-reduce:h-auto"
    >
      <div data-stage className="sticky top-0 h-svh overflow-hidden motion-reduce:static motion-reduce:h-auto">
        <div className="relative h-svh overflow-hidden">
          <div
            aria-hidden
            data-letters
            className="display absolute inset-0 flex flex-col items-center justify-start pt-[max(15svh,8.25rem)] wide:flex-row wide:justify-center wide:pt-0"
          >
            <span>BU</span>
            <span>DA</span>
          </div>

          <div
            data-paper
            className="absolute inset-0 origin-bottom scale-y-0 bg-kimono"
          />

          {/* Paints first and stays if WebGL is unavailable. */}
          <Picture
            ref={photo}
            base={FIGURE.base}
            widths={FIGURE.widths}
            sizes="(min-aspect-ratio: 6/5) min(72svh, 45vw), min(96vw, 70svh)"
            alt="Mestre Buda em pé, de kimono preto, passando a guarda de um aluno durante um seminário"
            width={FIGURE.width}
            height={FIGURE.height}
            fetchPriority="high"
            className="figure-box"
            style={{ opacity: ready ? 0 : 1 }}
          />

          <div className="absolute inset-0">
            {figure && (
              <Scene active={active} figure={figure} onReady={onReady} />
            )}
          </div>

          {/* The four corners share one margin: logo, master, place, action. */}
          <p
            data-frame
            className="absolute top-6 right-(--gutter) text-right text-kimono wide:top-(--gutter) short:top-4"
          >
            <span ref={name} className="block">
              <span className="headline block short:text-xl">Mestre Buda</span>
              <MasterBelt />
            </span>
          </p>

          <div
            data-frame
            className="absolute bottom-26 left-(--gutter) text-kimono wide:bottom-(--gutter)"
          >
            <h1 className="headline wide:max-w-[7em] short:text-xl">
              Jiu-jitsu em Petrópolis
              <span className="sr-only"> com o mestre Buda, Team Buda</span>
            </h1>
            <p className="mt-2 flex items-center gap-2 font-medium wide:mt-4 wide:text-[max(1rem,1.15vw)] short:mt-1 short:text-sm">
              <Icon name="pin" className="size-[1.4em]" />
              Academia Können
            </p>
          </div>

          <div
            data-frame
            aria-hidden
            className="absolute bottom-7 left-(--gutter) w-[min(18rem,calc(100vw-var(--cta)-var(--gutter)*2-1.25rem))] text-kimono motion-reduce:hidden wide:right-(--gutter) wide:bottom-[calc(var(--gutter)+5.25rem)] wide:left-auto wide:w-(--cta) short:hidden"
          >
            <p className="mb-2 flex items-center justify-between leading-none font-semibold wide:text-lg wide:leading-none">
              <span>
                Faixa <span ref={rank}>branca</span>
              </span>
              <Icon name="scroll" className="scroll-cue size-5 max-[22rem]:hidden" />
            </p>
            <div className="flex gap-1">
              {RANKS.map(({ name, color }, i) => (
                <span key={name} className="h-2.5 flex-1 bg-black/25">
                  <span
                    data-fill
                    className="block h-full origin-left"
                    style={{ background: color, scale: i ? "0 1" : "1 1" }}
                  />
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Same margins as the opening; text hangs from the logo's right edge. */}
        <div
          data-end
          className="invisible absolute inset-0 flex flex-col px-(--gutter) pt-[calc(var(--logo)+2.25rem)] pb-25 text-ink motion-reduce:visible motion-reduce:static motion-reduce:gap-10 motion-reduce:bg-kimono wide:pt-(--gutter) wide:pb-(--gutter) wide:pl-[calc(var(--logo)+var(--gutter)*2)] short:pt-6 short:pb-4"
        >
          <h2 className="statement">
            <span className="block overflow-hidden pb-[0.2em] short:inline-block">
              <span data-line className="block">
                Agora
              </span>
            </span>{" "}
            <span className="-mt-[0.2em] block overflow-hidden pb-[0.2em] short:mt-0 short:inline-block">
              <span data-line className="block">
                amarre a sua.
              </span>
            </span>
          </h2>
          <div ref={slot} className="min-h-0 flex-1 motion-reduce:hidden" />
          <div className="wide:pr-[calc(var(--cta)+var(--gutter))]">
            <div
              data-start
              className="mb-4 leading-snug font-medium wide:mb-6 wide:text-[max(1.125rem,1.45vw)] short:hidden"
            >
              <p className="text-lg text-balance tiny:hidden wide:text-[1em]">
                O Buda é faixa preta há 30 anos. Escolha a turma e comece.
              </p>
              <p className="mt-2 flex items-center gap-2 tiny:mt-0 [@media(max-height:600px)]:not-wide:hidden">
                <Icon name="clock" className="size-[1.3em] text-red" />
                {HOURS}
              </p>
            </div>
            <Classes />
          </div>
        </div>
      </div>
      {/* The menu appears here, at the end of this section's scroll. */}
      <span
        id="comece"
        className="absolute top-[459svh] motion-reduce:top-[100svh]"
      />
      <WhatsAppLink />
    </section>
  );
}
