"use client";

import { type CSSProperties, type ReactNode, useRef } from "react";
import { type IconName, Patch, WhatsAppIcon } from "@/components/icons";
import { LoopVideo } from "@/components/loop-video";
import { Picture } from "@/components/picture";
import { gsap, useGSAP } from "@/lib/gsap";
import { useNear } from "@/lib/media";
import { HOURS } from "@/lib/place";
import { whatsapp } from "@/lib/whatsapp";

type Belt = { name: string; cloth: string };

const KIDS: Belt[] = [
  { name: "Branca", cloth: "#f3f1ea" },
  { name: "Cinza", cloth: "#8d9096" },
  { name: "Amarela", cloth: "#ffd21f" },
  { name: "Laranja", cloth: "#ef6c1a" },
  { name: "Verde", cloth: "#1f8a4c" },
];

const ADULTS: Belt[] = [
  { name: "Branca", cloth: "#f8f7f2" },
  { name: "Azul", cloth: "#2458c5" },
  { name: "Roxa", cloth: "#6d2f9c" },
  { name: "Marrom", cloth: "#5b3821" },
  { name: "Preta", cloth: "#17171a" },
];

const HALF = "(min-aspect-ratio: 6/5) 44vw, 100vw";
const FILL = "absolute inset-0 size-full object-cover";

const CLASSES: {
  id: string;
  name: string;
  icon: IconName;
  text: string;
  belts: { title: string; steps: Belt[] };
  message: string;
  skin: string;
  photo: ReactNode;
}[] = [
  {
    id: "turma-infantil",
    name: "Infantil",
    icon: "smile",
    text: "Disciplina, respeito e muita alegria. Cada faixa nova é uma conquista na frente da turma inteira.",
    belts: { title: "As faixas das crianças", steps: KIDS },
    message: "Oi, Buda! Quero saber da turma infantil.",
    skin: "bg-[#f7b500] text-ink",
    photo: (
      <Picture
        base="/local/turma-infantil"
        widths={[700, 1400]}
        sizes={HALF}
        alt="Professor ajoelhado amarra a faixa amarela na cintura de uma criança"
        width={1400}
        height={2100}
        loading="lazy"
        className={`${FILL} object-[50%_40%]`}
      />
    ),
  },
  {
    id: "turma-feminina",
    name: "Feminina",
    icon: "ponytail",
    text: "Força, confiança e defesa pessoal. Na foto, a faixa branca prestes a virar azul.",
    belts: { title: "Da branca à azul", steps: ADULTS.slice(0, 2) },
    message: "Oi, Buda! Quero saber da turma feminina.",
    skin: "bg-[#5b2a86] text-kimono",
    photo: (
      <Picture
        base="/local/turma-feminina"
        widths={[750, 1500]}
        sizes={HALF}
        alt="Aluna de faixa branca sorri abraçada ao mestre Buda na noite de graduação"
        width={1500}
        height={1492}
        loading="lazy"
        className={`${FILL} object-[36%_0%]`}
      />
    ),
  },
  {
    id: "turma-todos",
    name: "Todos os níveis",
    icon: "team",
    text: "Do primeiro treino à competição.",
    belts: { title: "As faixas dos adultos", steps: ADULTS },
    message: "Oi, Buda! Quero saber da turma para todos os níveis.",
    skin: "kimono-cloth text-ink",
    photo: (
      <LoopVideo
        src="/local/videos/guarda.mp4"
        poster="/local/videos/guarda.webp"
        label="Alunos deitados no tatame usam a faixa para treinar o movimento das pernas"
        width={800}
        height={1000}
        still={false}
        className={FILL}
      />
    ),
  },
];

/**
 * One full screen per class, stacked like a deck: the next one slides over the
 * last. The belts of that class grow from the edge, shortest to longest.
 */
export function Turmas() {
  const root = useRef<HTMLElement>(null);
  const near = useNear(root);

  useGSAP(
    () => {
      if (!near) return;
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-class]").forEach((panel, i) => {
          const mark = root.current?.querySelectorAll("[data-mark]")[i];
          const pick = gsap.utils.selector(panel);
          gsap
            .timeline({
              scrollTrigger: {
                trigger: mark,
                start: "top 45%",
                toggleActions: "play none none reverse",
              },
            })
            .from(pick("[data-word]"), {
              yPercent: 120,
              duration: 0.9,
              ease: "power4.out",
              stagger: 0.09,
            })
            .from(
              pick("[data-belt]"),
              { xPercent: -101, duration: 1, ease: "expo.out", stagger: 0.09 },
              0.15,
            )
            .from(
              pick("[data-copy]"),
              { autoAlpha: 0, y: 18, duration: 0.6, stagger: 0.08 },
              0.35,
            );
          // The photo settles while the screen slides in.
          gsap.fromTo(
            pick("[data-photo]"),
            { scale: 1.22 },
            {
              scale: 1,
              ease: "none",
              scrollTrigger: {
                trigger: mark,
                start: "top bottom",
                end: "top top",
                scrub: true,
              },
            },
          );
          // And the one underneath sinks.
          const next = root.current?.querySelectorAll("[data-mark]")[i + 1];
          if (next)
            gsap.to(pick("[data-sheet]"), {
              scale: 0.93,
              ease: "none",
              scrollTrigger: {
                trigger: next,
                start: "top bottom",
                end: "top top",
                scrub: true,
              },
            });
        });
      });
    },
    { dependencies: [near], scope: root },
  );

  return (
    <section
      ref={root}
      id="turmas"
      aria-labelledby="turmas-titulo"
      className="relative bg-ink"
    >
      <h2 id="turmas-titulo" className="sr-only">
        Turmas de jiu-jitsu em Petrópolis
      </h2>
      {CLASSES.map(
        ({ id, name, icon, text, belts, message, skin, photo }, i) => (
          <div key={id} className="contents">
            <span
              id={id}
              data-mark
              className="absolute left-0 h-svh w-px motion-reduce:hidden"
              style={{ top: `${i * 170}svh` }}
            />
            <article
              data-class
              aria-labelledby={`${id}-nome`}
              className="sticky top-0 h-svh overflow-hidden motion-reduce:relative"
            >
              <div
                data-sheet
                className={`flex h-full flex-col wide:flex-row-reverse ${skin}`}
              >
                <div className="relative h-[36svh] shrink-0 overflow-hidden tiny:h-[40svh] wide:h-full wide:w-[44vw]">
                  <div data-photo className="absolute inset-0">
                    {photo}
                  </div>
                </div>

                <div className="relative flex min-h-0 min-w-0 flex-1 flex-col px-(--gutter) pt-5 pb-24 wide:justify-between wide:pt-(--gutter) wide:pb-(--gutter) wide:pl-[calc(var(--logo)+var(--gutter)*2)] short:pt-4 short:pb-4">
                  <div>
                    <h3 id={`${id}-nome`} className="class-name">
                      {name.split(/ (?=níveis)/).map((line) => (
                        <span
                          key={line}
                          className="-mt-[0.14em] block overflow-hidden pt-[0.14em] pb-[0.16em] not-first:-mt-[0.2em]"
                        >
                          <span data-word className="block">
                            {line}
                          </span>
                        </span>
                      ))}
                    </h3>
                    <p
                      data-copy
                      className="mt-1 max-w-[34ch] leading-snug font-medium text-pretty wide:mt-[1.4svh] wide:text-[max(1.05rem,1.5vw)] short:text-sm"
                    >
                      {text}
                    </p>
                    <p
                      data-copy
                      className="mt-3 flex items-center gap-3 font-semibold wide:mt-[2.4svh] wide:text-[max(1rem,1.15vw)] tiny:hidden short:hidden"
                    >
                      <Patch
                        name={icon}
                        className="size-11 text-red wide:size-14"
                      />
                      <span>{HOURS}</span>
                    </p>
                    <a
                      data-copy
                      href={whatsapp(message)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group mt-4 inline-flex h-12 items-center gap-2.5 rounded-full bg-ink pr-6 pl-4 font-bold whitespace-nowrap text-kimono transition-colors duration-300 hover:bg-white hover:text-ink focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-current wide:mt-[2.8svh] wide:h-14 wide:text-lg short:mt-2.5 short:h-10 short:text-base mini:gap-2 mini:pr-4 mini:pl-3 mini:text-[0.8rem]"
                    >
                      <WhatsAppIcon className="size-6 text-[#25d366] transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-rotate-12 motion-reduce:transition-none" />
                      Perguntar os horários
                    </a>
                  </div>

                  <BeltStair {...belts} />
                </div>
              </div>
            </article>
            {/* Time to read before the next one arrives. */}
            <div className="h-[70svh] motion-reduce:hidden" />
          </div>
        ),
      )}
    </section>
  );
}

/** Belts coming in from the left edge, one step longer each time. */
function BeltStair({ title, steps }: { title: string; steps: Belt[] }) {
  return (
    <div className="mt-auto pt-4 [@media(max-height:800px)]:not-wide:hidden wide:pt-0 short:hidden">
      <p
        data-copy
        className="mb-2 font-bold wide:mb-3 wide:text-[max(1rem,1.15vw)]"
      >
        {title}
      </p>
      <ol className="-ml-(--gutter) grid gap-1 wide:-ml-[calc(var(--logo)+var(--gutter)*2)] wide:gap-1.5">
        {steps.map(({ name, cloth }, i) => (
          <li
            key={name}
            data-belt
            className={`belt-cloth relative flex items-center justify-end pr-7 shadow-[0_5px_10px_-4px_rgb(0_0_0/0.5)] ${steps.length > 2 ? "h-3.5 wide:h-[clamp(1.4rem,3.4svh,2.4rem)]" : "h-6 wide:h-[7svh]"} wide:pr-14`}
            style={
              {
                "--cloth": cloth,
                width: `${100 - (steps.length - 1 - i) * (steps.length > 2 ? 11 : 26)}%`,
              } as CSSProperties
            }
          >
            <span
              className={`text-[0.7rem] leading-none font-extrabold wide:text-[max(0.85rem,1vw)] ${
                ["Branca", "Amarela", "Laranja", "Cinza"].includes(name)
                  ? "text-ink"
                  : "text-white"
              }`}
            >
              {name}
            </span>
            {/* Black bar near the tip, red on a black belt. */}
            <span
              aria-hidden
              className={`absolute inset-y-0 right-2 w-3 wide:right-4 wide:w-7 ${name === "Preta" ? "bg-red" : "bg-ink"}`}
            />
          </li>
        ))}
      </ol>
    </div>
  );
}
