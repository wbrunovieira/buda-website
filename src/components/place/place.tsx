"use client";

import { useRef } from "react";
import { GoogleMapsIcon, Icon, WazeIcon } from "@/components/icons";
import { gsap, useGSAP } from "@/lib/gsap";
import { useNear } from "@/lib/media";
import { GOOGLE_MAPS, HOURS, WAZE } from "@/lib/place";
import { whatsapp } from "@/lib/whatsapp";
import { FROM_QUITANDINHA, INDEPENDENCIA, TO_CENTRO } from "./roads";

const KNOT = { x: -150, y: -90, width: 340, height: 340 };

const BUTTON =
  "group flex h-13 items-center gap-2.5 rounded-full pr-5 pl-4 font-bold whitespace-nowrap tiny:h-12 tiny:gap-2 tiny:pr-4 tiny:pl-3 tiny:text-[0.9375rem] shadow-[0_8px_24px_-12px_rgb(0_0_0/0.5)] transition-[background-color,box-shadow] duration-500 ease-[cubic-bezier(.22,1,.36,1)] hover:shadow-[0_16px_34px_-14px_rgb(0_0_0/0.6)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink wide:h-14 wide:text-[max(1rem,1.05vw)] short:h-11 short:text-sm mini:gap-1.5 mini:pr-3.5 mini:pl-2.5 mini:text-[0.8rem]";
const ICON =
  "size-6 shrink-0 transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-115 group-hover:-rotate-8 motion-reduce:transition-none";

/**
 * The neighbourhood embroidered on the front of a gi. The two avenues are the
 * ends of a black belt: scrolling pulls them in and ties the knot on the gym.
 * Cloth, belt and embroidery share one frame, in metres from the gym.
 */
export function Place() {
  const root = useRef<HTMLElement>(null);
  const near = useNear(root);

  useGSAP(
    () => {
      if (!near) return;
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: root.current,
              start: "top 45%",
              end: "bottom bottom",
              scrub: true,
            },
          })
          .fromTo(
            "[data-streets]",
            { clipPath: "circle(4% at 50% 50%)" },
            {
              clipPath: "circle(60% at 50% 50%)",
              duration: 2.4,
              ease: "power1.in",
            },
            0,
          )
          .from(
            "[data-belt=left]",
            { strokeDashoffset: 1, duration: 2.2, ease: "power1.inOut" },
            0.5,
          )
          .from(
            "[data-belt=right]",
            { strokeDashoffset: -1, duration: 2.2, ease: "power1.inOut" },
            0.5,
          )
          .from("[data-belt-name]", { autoAlpha: 0, duration: 0.4 }, 2.3)
          .from(
            "[data-knot]",
            {
              scale: 0,
              svgOrigin: "0 0",
              duration: 0.5,
              ease: "back.out(1.4)",
            },
            2.6,
          )
          .from(
            "[data-tail=left]",
            {
              scale: 0,
              rotation: -40,
              svgOrigin: "0 0",
              duration: 0.7,
              ease: "power2.out",
            },
            2.75,
          )
          .from(
            "[data-tail=right]",
            {
              scale: 0,
              rotation: 40,
              svgOrigin: "0 0",
              duration: 0.7,
              ease: "power2.out",
            },
            2.85,
          )
          .from("[data-name]", { autoAlpha: 0, duration: 0.4 }, 2.9)
          .to({}, { duration: 0.6 });
      });
    },
    { dependencies: [near], scope: root },
  );

  return (
    <section
      ref={root}
      id="onde"
      aria-labelledby="onde-titulo"
      className="relative h-[260svh] text-ink motion-reduce:h-svh"
    >
      {/* The menu lands where the knot is already tied. */}
      <span id="chegar" className="absolute top-[159svh] motion-reduce:top-0" />
      <div className="sticky top-0 h-svh overflow-hidden bg-kimono">
        <div className="gi-frame kimono-cloth">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/kimono-lapela.svg"
            alt=""
            loading="lazy"
            className="absolute inset-0 size-full"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/kimono-relevo.webp"
            alt=""
            loading="lazy"
            className="absolute inset-0 size-full mix-blend-multiply"
          />
        </div>

        {/* The embroidery stops short of the text; the cloth does not. */}
        <div className="embroidery absolute inset-0">
          <div className="gi-frame">
            <div data-streets className="absolute inset-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/mapa-ruas.svg"
                alt=""
                loading="lazy"
                className="size-full"
              />
              <svg
                aria-hidden
                viewBox="-1250 -1000 2500 2000"
                className="absolute inset-0 size-full"
              >
                <path id="via-independencia" d={INDEPENDENCIA} fill="none" />
                <text dy="-24" className="road-label fill-red short:hidden">
                  <textPath
                    href="#via-independencia"
                    startOffset="68%"
                    textAnchor="end"
                  >
                    Estrada da Independência
                  </textPath>
                </text>
              </svg>
            </div>
          </div>
        </div>

        <div className="gi-frame">
          <svg
            role="img"
            aria-label="Mapa: a academia fica no encontro da Estrada da Independência com a avenida que liga o Quitandinha ao Centro"
            viewBox="-1250 -1000 2500 2000"
            className="absolute inset-0 size-full"
          >
            <defs>
              <path id="via-quitandinha" d={FROM_QUITANDINHA} />
              <path id="via-centro" d={TO_CENTRO} />
              {(["left", "right"] as const).map((side) => (
                <mask
                  key={side}
                  id={`puxa-${side}`}
                  maskUnits="userSpaceOnUse"
                  x={-1250}
                  y={-1000}
                  width={2500}
                  height={2000}
                >
                  <path
                    data-belt={side}
                    d={side === "left" ? FROM_QUITANDINHA : TO_CENTRO}
                    pathLength={1}
                    strokeDasharray="1 1"
                    fill="none"
                    stroke="#fff"
                    strokeWidth={110}
                  />
                </mask>
              ))}
            </defs>
            <g mask="url(#puxa-left)">
              <image
                href={near ? "/brand/faixa-quitandinha.webp" : undefined}
                x={-1250}
                y={-640}
                width={1280}
                height={700}
              />
            </g>
            <g mask="url(#puxa-right)">
              <image
                href={near ? "/brand/faixa-centro.webp" : undefined}
                x={-60}
                y={-950}
                width={1310}
                height={1010}
              />
            </g>
            <g data-belt-name className="belt-label fill-kimono">
              <text dy="9">
                <textPath
                  href="#via-quitandinha"
                  startOffset="96%"
                  textAnchor="end"
                >
                  Quitandinha
                </textPath>
              </text>
              <text dy="9">
                <textPath href="#via-centro" startOffset="7%">
                  Centro
                </textPath>
              </text>
            </g>
            <image
              data-tail="left"
              href={near ? "/brand/no-ponta-e.webp" : undefined}
              {...KNOT}
            />
            <image
              data-tail="right"
              href={near ? "/brand/no-ponta-d.webp" : undefined}
              {...KNOT}
            />
            <image
              data-knot
              href={near ? "/brand/no-faixa.webp" : undefined}
              {...KNOT}
            />
            <text data-name className="gym-label fill-ink">
              <tspan x="78" y="22">
                Academia
              </tspan>
              <tspan x="78" dy="34">
                Können
              </tspan>
            </text>
          </svg>
        </div>

        <div className="cloth-veil absolute inset-x-0 bottom-0 px-(--gutter) pt-10 pb-6 tiny:pt-8 wide:right-auto wide:w-[56vw] wide:pt-40 wide:pr-0 wide:pb-(--gutter) wide:pl-[calc(var(--logo)+var(--gutter)*2)] short:pt-16 short:pb-4 mini:w-[52vw]">
          <h2
            id="onde-titulo"
            className="chapter wide:text-[min(3.4vw,4.5rem)] mini:text-[1.2rem]"
          >
            Fica na entrada da Independência.
          </h2>
          <ul className="mt-4 grid gap-2 leading-snug font-medium wide:mt-6 wide:gap-3 wide:text-[max(1.0625rem,1.3vw)] short:mt-2 short:gap-1 short:text-sm mini:text-xs">
            <li className="flex gap-3">
              <Icon name="pin" className="size-[1.4em] text-red" />
              <address className="not-italic">
                Academia Können
                <br />
                Estrada da Independência, 27, Petrópolis
              </address>
            </li>
            <li className="flex gap-3 [@media(max-height:600px)]:not-wide:hidden">
              <Icon name="clock" className="size-[1.4em] text-red" />
              {HOURS}
            </li>
            <li className="flex gap-3 tiny:hidden short:hidden">
              <Icon name="car" className="size-[1.4em] text-red" />
              Estacionamento com manobrista
            </li>
          </ul>
          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-3 tiny:mt-4 tiny:gap-x-2 short:mt-3 mini:flex-nowrap mini:gap-x-2 mini:text-sm mini:whitespace-nowrap">
            <a
              href={WAZE}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Abrir a rota no Waze"
              className={`${BUTTON} bg-[#33ccff] hover:bg-[#6adaff]`}
            >
              <WazeIcon className={ICON} />
              Waze
            </a>
            <a
              href={GOOGLE_MAPS}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Abrir a rota no Google Maps"
              className={`${BUTTON} bg-white`}
            >
              <GoogleMapsIcon className={ICON} />
              Google Maps
            </a>
            {/* On phones this shares its row with the fixed WhatsApp button. */}
            <a
              href={whatsapp("Oi, Buda! Quais são os horários das turmas?")}
              target="_blank"
              rel="noopener noreferrer"
              className="flex mini:hidden h-14 max-w-[calc(100%-11rem)] items-center leading-tight font-bold underline decoration-2 underline-offset-4 transition-colors duration-500 hover:text-red focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink wide:ml-0 wide:h-9 wide:max-w-none wide:px-0 wide:text-[max(1rem,1.05vw)] short:ml-0 short:text-sm"
            >
              Perguntar horários
            </a>
          </div>
        </div>

        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noopener noreferrer"
          className="absolute top-20 right-(--gutter) bg-kimono wide:top-3 px-1.5 py-0.5 text-xs text-ink/80 underline-offset-2 hover:underline"
        >
          © OpenStreetMap
        </a>
      </div>
    </section>
  );
}
