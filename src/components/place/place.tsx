"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { whatsapp } from "@/lib/whatsapp";
import { FROM_QUITANDINHA, INDEPENDENCIA, TO_CENTRO } from "./roads";

const WAZE = "https://waze.com/ul?ll=-22.5344571%2C-43.2061127&navigate=yes";
const GOOGLE_MAPS = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  "Können Academia, Estrada da Independência, 27, Petrópolis - RJ",
)}`;

const KNOT = { x: -150, y: -90, width: 340, height: 340 };

const BUTTON =
  "group flex h-13 items-center gap-2.5 rounded-full pr-5 pl-4 font-bold whitespace-nowrap tiny:h-12 tiny:gap-2 tiny:pr-4 tiny:pl-3 tiny:text-[0.9375rem] shadow-[0_8px_24px_-12px_rgb(0_0_0/0.5)] transition-[background-color,box-shadow] duration-500 ease-[cubic-bezier(.22,1,.36,1)] hover:shadow-[0_16px_34px_-14px_rgb(0_0_0/0.6)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink wide:h-14 wide:text-[max(1rem,1.05vw)] short:h-11 short:text-sm";
const ICON =
  "size-6 shrink-0 transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-115 group-hover:-rotate-8 motion-reduce:transition-none";

/**
 * The neighbourhood embroidered on the front of a gi. The two avenues are the
 * ends of a black belt: scrolling pulls them in and ties the knot on the gym.
 * Cloth, belt and embroidery share one frame, in metres from the gym.
 */
export function Place() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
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
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="onde"
      aria-labelledby="onde-titulo"
      className="relative h-[260svh] text-ink motion-reduce:h-svh"
    >
      <div className="sticky top-0 h-svh overflow-hidden bg-kimono">
        <div className="gi-frame kimono-cloth">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/kimono-lapela.svg"
            alt=""
            className="absolute inset-0 size-full"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/kimono-relevo.webp"
            alt=""
            className="absolute inset-0 size-full mix-blend-multiply"
          />
        </div>

        {/* The embroidery stops short of the text; the cloth does not. */}
        <div className="embroidery absolute inset-0">
          <div className="gi-frame">
            <div data-streets className="absolute inset-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/mapa-ruas.svg" alt="" className="size-full" />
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
                href="/brand/faixa-quitandinha.webp"
                x={-1250}
                y={-640}
                width={1280}
                height={700}
              />
            </g>
            <g mask="url(#puxa-right)">
              <image
                href="/brand/faixa-centro.webp"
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
            <image data-tail="left" href="/brand/no-ponta-e.webp" {...KNOT} />
            <image data-tail="right" href="/brand/no-ponta-d.webp" {...KNOT} />
            <image data-knot href="/brand/no-faixa.webp" {...KNOT} />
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

        <div className="cloth-veil absolute inset-x-0 bottom-0 px-(--gutter) pt-10 pb-6 tiny:pt-8 wide:right-auto wide:w-[52vw] wide:pt-40 wide:pr-0 wide:pb-(--gutter) short:pt-16 short:pb-4">
          <h2 id="onde-titulo" className="chapter">
            Fica na entrada da Independência.
          </h2>
          <address className="mt-3 text-base leading-snug font-medium not-italic wide:mt-5 wide:text-[max(1.125rem,1.45vw)] short:mt-2 short:text-sm">
            Estrada da Independência, 27
            <br />
            Academia Können, Petrópolis
          </address>
          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-3 tiny:mt-4 tiny:gap-x-2 short:mt-3">
            <a
              href={WAZE}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Abrir a rota no Waze"
              className={`${BUTTON} bg-[#33ccff] hover:bg-[#6adaff]`}
            >
              <WazeIcon />
              Waze
            </a>
            <a
              href={GOOGLE_MAPS}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Abrir a rota no Google Maps"
              className={`${BUTTON} bg-white`}
            >
              <GoogleMapsIcon />
              Google Maps
            </a>
            {/* On phones this shares its row with the fixed WhatsApp button. */}
            <a
              href={whatsapp("Oi, Buda! Quais são os horários das turmas?")}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-14 max-w-[calc(100%-11rem)] items-center leading-tight font-bold underline decoration-2 underline-offset-4 transition-colors duration-500 hover:text-red focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink wide:ml-3 wide:h-9 wide:max-w-none wide:px-2 wide:text-[max(1rem,1.05vw)] short:ml-0 short:text-sm"
            >
              Perguntar horários
            </a>
          </div>
        </div>

        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noopener noreferrer"
          className="absolute top-3 right-(--gutter) bg-kimono px-1.5 py-0.5 text-xs text-ink/80 underline-offset-2 hover:underline"
        >
          © OpenStreetMap
        </a>
      </div>
    </section>
  );
}

function WazeIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={`${ICON} fill-ink`}>
      <path d="M13.218 0C9.915 0 6.835 1.49 4.723 4.148c-1.515 1.913-2.31 4.272-2.31 6.706v1.739c0 .894-.62 1.738-1.862 1.813-.298.025-.547.224-.547.522-.05.82.82 2.31 2.012 3.502.82.844 1.788 1.515 2.832 2.036a3 3 0 0 0 2.955 3.528 2.966 2.966 0 0 0 2.931-2.385h2.509c.323 1.689 2.086 2.856 3.974 2.21 1.64-.546 2.36-2.409 1.763-3.924a12.84 12.84 0 0 0 1.838-1.465 10.73 10.73 0 0 0 3.18-7.65c0-2.882-1.118-5.589-3.155-7.625A10.899 10.899 0 0 0 13.218 0zm0 1.217c2.558 0 4.967.994 6.78 2.807a9.525 9.525 0 0 1 2.807 6.78A9.526 9.526 0 0 1 20 17.585a9.647 9.647 0 0 1-6.78 2.807h-2.46a3.008 3.008 0 0 0-2.93-2.41 3.03 3.03 0 0 0-2.534 1.367v.024a8.945 8.945 0 0 1-2.41-1.788c-.844-.844-1.316-1.614-1.515-2.11a2.858 2.858 0 0 0 1.441-.846 2.959 2.959 0 0 0 .795-2.036v-1.789c0-2.11.696-4.197 2.012-5.861 1.863-2.385 4.62-3.726 7.6-3.726zm-2.41 5.986a1.192 1.192 0 0 0-1.191 1.192 1.192 1.192 0 0 0 1.192 1.193A1.192 1.192 0 0 0 12 8.395a1.192 1.192 0 0 0-1.192-1.192zm7.204 0a1.192 1.192 0 0 0-1.192 1.192 1.192 1.192 0 0 0 1.192 1.193 1.192 1.192 0 0 0 1.192-1.193 1.192 1.192 0 0 0-1.192-1.192zm-7.377 4.769a.596.596 0 0 0-.546.845 4.813 4.813 0 0 0 4.346 2.757 4.77 4.77 0 0 0 4.347-2.757.596.596 0 0 0-.547-.845h-.025a.561.561 0 0 0-.521.348 3.59 3.59 0 0 1-3.254 2.061 3.591 3.591 0 0 1-3.254-2.061.64.64 0 0 0-.546-.348z" />
    </svg>
  );
}

function GoogleMapsIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={ICON}>
      <path
        fill="#34a853"
        d="M19.527 4.799c1.212 2.608.937 5.678-.405 8.173-1.101 2.047-2.744 3.74-4.098 5.614-.619.858-1.244 1.75-1.669 2.727-.141.325-.263.658-.383.992-.121.333-.224.673-.34 1.008-.109.314-.236.684-.627.687h-.007c-.466-.001-.579-.53-.695-.887-.284-.874-.581-1.713-1.019-2.525-.51-.944-1.145-1.817-1.79-2.671L19.527 4.799z"
      />
      <path
        fill="#fbbc04"
        d="M8.545 7.705l-3.959 4.707c.724 1.54 1.821 2.863 2.871 4.18.247.31.494.622.737.936l4.984-5.925-.029.01c-1.741.601-3.691-.291-4.392-1.987a3.377 3.377 0 0 1-.209-.716c-.063-.437-.077-.761-.004-1.198l.001-.007z"
      />
      <path
        fill="#ea4335"
        d="M5.492 3.149l-.003.004c-1.947 2.466-2.281 5.88-1.117 8.77l4.785-5.689-.058-.05-3.607-3.035z"
      />
      <path
        fill="#4285f4"
        d="M14.661.436l-3.838 4.563a.295.295 0 0 1 .027-.01c1.6-.551 3.403.15 4.22 1.626.176.319.323.683.377 1.045.068.446.085.773.012 1.22l-.003.016 3.836-4.561A8.382 8.382 0 0 0 14.67.439l-.009-.003z"
      />
      <path
        fill="#1a73e8"
        d="M9.466 5.868L14.162.285l-.047-.012A8.31 8.31 0 0 0 11.986 0a8.439 8.439 0 0 0-6.169 2.766l-.016.018 3.665 3.084z"
      />
    </svg>
  );
}
