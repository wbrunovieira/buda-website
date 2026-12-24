"use client";

import { useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { Icon } from "./icons";
import { Menu } from "./menu/menu";
import { STOPS } from "./menu/stops";

/**
 * The end of a black belt opens the menu. On wide screens a strip of icons
 * hangs under it, and its red bar marks where the visitor is.
 */
export function SectionNav() {
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const strip = useRef<HTMLElement>(null);
  const menu = useRef<{ open: () => void }>(null);
  const [here, setHere] = useState(-1);

  useGSAP(
    () => {
      // Elements, not selectors: selectors here only see the menu itself.
      const footer = document.getElementById("rodape");
      gsap.to(root.current, {
        autoAlpha: 0,
        duration: 0.4,
        scrollTrigger: {
          trigger: footer,
          start: "top 45%",
          toggleActions: "play none none reverse",
        },
      });
      gsap.from(strip.current, {
        autoAlpha: 0,
        duration: 0.4,
        scrollTrigger: {
          trigger: document.getElementById("comece"),
          start: "top 30%",
          toggleActions: "play none none reverse",
        },
      });
      // On phones the master's name has this corner on the first screen.
      gsap.matchMedia().add("(max-aspect-ratio: 119/100)", () => {
        gsap.from(button.current, {
          autoAlpha: 0,
          y: -16,
          duration: 0.4,
          scrollTrigger: {
            start: () => innerHeight * 0.5,
            toggleActions: "play none none reverse",
          },
        });
      });
      STOPS.forEach(({ section, until }, index) =>
        ScrollTrigger.create({
          trigger: document.getElementById(section),
          endTrigger: document.getElementById(until ?? section),
          start: "top center",
          end: "bottom center",
          onToggle: ({ isActive }) =>
            setHere((now) => (isActive ? index : now === index ? -1 : now)),
        }),
      );
    },
    { scope: root },
  );

  return (
    <>
      <div ref={root} className="relative z-40">
        <button
          ref={button}
          type="button"
          aria-haspopup="dialog"
          onClick={() => menu.current?.open()}
          className="menu-place menu-button group fixed focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-kimono"
        >
          Menu
          <span
            aria-hidden
            className="menu-button-bar w-6 group-hover:w-10 short:w-4 short:group-hover:w-5"
          >
            <span />
            <span />
          </span>
        </button>
        <nav
          ref={strip}
          aria-label="Seções"
          className="fixed top-[calc(var(--gutter)+var(--logo)+4.75rem)] left-[calc(var(--gutter)+var(--logo)/2-1.75rem)] hidden wide:block short:hidden"
        >
          <ul className="rounded-[0.3rem] bg-ink text-kimono shadow-[0_10px_28px_-12px_rgb(0_0_0/0.7)] ring-1 ring-white/15">
            {STOPS.map(({ label, icon, href }, index) => (
              <li key={href}>
                <a
                  href={href}
                  aria-label={label}
                  aria-current={here === index ? "true" : undefined}
                  className={`group relative grid size-[min(3.5rem,8svh)] place-items-center transition-colors duration-500 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-red ${here === index ? "belt-bar" : "hover:bg-white/12"}`}
                >
                  <Icon name={icon} className="size-6.5" />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute left-full ml-3 -translate-x-2 rounded-[0.3rem] bg-ink px-3 py-1.5 font-bold whitespace-nowrap opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
                  >
                    {label}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <Menu ref={menu} here={here} />
    </>
  );
}
