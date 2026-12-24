"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

type Chapter = {
  title: string;
  text: string;
  photo: { src: string; alt: string; width: number; height: number };
  /** On wide screens: beside the text, or across the whole mat. */
  layout: "beside" | "across";
};

const CHAPTERS: Chapter[] = [
  {
    title: "Pôs Petrópolis no pódio",
    text: "Adalberto de Souza, o Buda, trouxe para a cidade uma das primeiras medalhas internacionais de jiu-jitsu.",
    photo: {
      src: "/local/buda-petropolis.webp",
      alt: "Mestre Buda sorrindo, de kimono preto com o emblema da Team Buda e faixa preta de seis graus",
      width: 1000,
      height: 1366,
    },
    layout: "beside",
  },
  {
    title: "Ensinou em Connecticut",
    text: "Nos Estados Unidos, deu seminário na equipe Kore American Top Team.",
    photo: {
      src: "/local/buda-connecticut.webp",
      alt: "Dezenas de alunos reunidos no tatame da American Top Team depois do seminário do Buda",
      width: 1600,
      height: 998,
    },
    layout: "across",
  },
  {
    title: "Hoje amarra a dos outros",
    text: "Com 27 anos de jiu-jitsu, este aluno recebeu das mãos dele o 5º grau na faixa preta.",
    photo: {
      src: "/local/buda-faixa.webp",
      alt: "Mestre Buda amarrando a faixa preta na cintura de um aluno durante a graduação",
      width: 1200,
      height: 1357,
    },
    layout: "beside",
  },
];

/**
 * A mat rises from the floor until it fills the screen, then the page walks
 * along it. Without motion it is a plain vertical list on the same mat.
 */
export function Master() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-title-line]", {
          yPercent: 110,
          duration: 1.1,
          ease: "power4.out",
          stagger: 0.12,
          scrollTrigger: { trigger: root.current, start: "top 55%" },
        });

        // Each chapter takes the same scroll: arrive, then hold to read.
        const steps = CHAPTERS.length - 1;
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
          },
        });
        tl.fromTo(
          "[data-floor]",
          { rotateX: 71 },
          { rotateX: 0, duration: 2, ease: "power1.inOut" },
          0.25,
        )
          .to("[data-title]", { autoAlpha: 0, yPercent: -12, duration: 0.6 }, 0.3);
        for (let i = 1; i <= steps; i++) {
          tl.to(
            "[data-walk]",
            { xPercent: (-100 * i) / CHAPTERS.length, duration: 1.6, ease: "power2.inOut" },
            `+=${i === 1 ? 0.6 : 0.7}`,
          );
        }
        tl.to({}, { duration: 0.7 });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="mestre"
      aria-labelledby="mestre-titulo"
      className="relative h-[620svh] bg-kimono text-kimono motion-reduce:h-auto"
    >
      <div className="sticky top-0 h-svh overflow-hidden perspective-[120svh] perspective-origin-[50%_40%] motion-reduce:static motion-reduce:h-auto motion-reduce:perspective-none">
        <h2
          id="mestre-titulo"
          data-title
          className="statement not-wide:text-[min(10.2vw,10svh)] absolute top-[calc(var(--logo)+2.25rem)] left-(--gutter) z-10 text-ink wide:top-(--gutter) wide:left-[calc(var(--logo)+var(--gutter)*2)] motion-reduce:static motion-reduce:px-(--gutter) motion-reduce:pt-40 motion-reduce:pb-12 motion-reduce:wide:pt-(--gutter) motion-reduce:wide:pl-[calc(var(--logo)+var(--gutter)*2)]"
        >
          <span className="block overflow-hidden pb-[0.2em]">
            <span data-title-line className="block">
              O tatame levou
            </span>
          </span>
          <span className="-mt-[0.2em] block overflow-hidden pb-[0.2em]">
            <span data-title-line className="block">
              o Buda longe.
            </span>
          </span>
        </h2>

        <div
          data-floor
          className="absolute inset-0 origin-bottom will-change-transform motion-reduce:static"
        >
          <div
            data-walk
            className="tatame relative flex h-full w-[300vw] motion-reduce:w-full motion-reduce:flex-col"
          >
            {CHAPTERS.map(({ title, text, photo, layout }) => {
              const across = layout === "across";
              return (
                <article
                  key={title}
                  className={`relative flex h-full w-screen flex-col gap-5 px-(--gutter) pt-[calc(var(--logo)+1.75rem)] pb-26 motion-reduce:h-auto motion-reduce:w-full motion-reduce:py-16 wide:pt-(--gutter) wide:pl-[calc(var(--logo)+var(--gutter)*2)] ${
                    across
                      ? "wide:gap-[clamp(1.25rem,2.2vw,2.5rem)] wide:pb-(--gutter) short:gap-3 short:pb-4"
                      : "wide:flex-row wide:gap-[clamp(2rem,4vw,5rem)] wide:pb-[calc(var(--gutter)+5.5rem)] short:pb-22"
                  }`}
                >
                  <div
                    className={`flex min-h-0 min-w-0 flex-1 items-end ${
                      across ? "" : "wide:order-2 wide:justify-end"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      width={photo.width}
                      height={photo.height}
                      loading="lazy"
                      className={`max-h-full w-full shadow-[0_2vw_4vw_-1vw_rgb(3_14_48/0.7)] motion-reduce:max-h-[80svh] ${
                        across
                          ? "h-auto object-cover object-[50%_70%] wide:h-full"
                          : "h-auto object-cover object-[50%_25%] wide:w-auto wide:max-w-full"
                      }`}
                    />
                  </div>
                  <div
                    className={`shrink-0 ${
                      across
                        ? "wide:pr-[calc(var(--cta)+1.5rem)]"
                        : "wide:flex wide:w-[36vw] wide:flex-col wide:justify-end"
                    }`}
                  >
                    <h3 className="chapter">{title}</h3>
                    <p className="mt-3 max-w-[36ch] text-base leading-snug font-medium text-pretty wide:mt-4 wide:max-w-[44ch] wide:text-[max(1.125rem,1.45vw)] short:mt-1.5 short:text-sm">
                      {text}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
