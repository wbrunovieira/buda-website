"use client";

import { useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { Icon, type IconName } from "./icons";

const STOPS: {
  label: string;
  icon: IconName;
  href: string;
  section: string;
}[] = [
  { label: "Mestre", icon: "medal", href: "#mestre", section: "mestre" },
  { label: "Turmas", icon: "gi", href: "#turmas", section: "turmas" },
  {
    label: "Graduação",
    icon: "belt",
    href: "#graduacao",
    section: "graduacao",
  },
  { label: "Galeria", icon: "photos", href: "#galeria", section: "galeria" },
  { label: "Equipe", icon: "team", href: "#equipe", section: "equipe" },
  { label: "Como chegar", icon: "pin", href: "#chegar", section: "onde" },
];

/**
 * The menu is a black belt: a strip under the logo on wide screens, a row in
 * the top corner on phones. The red bar marks where the visitor is.
 */
export function SectionNav() {
  const root = useRef<HTMLElement>(null);
  const [here, setHere] = useState(-1);

  useGSAP(
    () => {
      const show = gsap.fromTo(
        root.current,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.4, paused: true },
      );
      // Elements, not selectors: selectors here only see the menu itself.
      ScrollTrigger.create({
        trigger: document.getElementById("comece"),
        start: "top 30%",
        endTrigger: document.getElementById("rodape"),
        end: "top 45%",
        onToggle: ({ isActive }) => (isActive ? show.play() : show.reverse()),
      });
      STOPS.forEach(({ section }, index) =>
        ScrollTrigger.create({
          trigger: document.getElementById(section),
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
    <nav
      ref={root}
      aria-label="Seções"
      className="invisible fixed top-6 right-(--gutter) z-40 wide:top-[calc(var(--gutter)+var(--logo)+1.25rem)] wide:right-auto wide:left-[calc(var(--gutter)+var(--logo)/2-1.75rem)] short:hidden"
    >
      <ul className="flex rounded-[0.3rem] bg-ink text-kimono shadow-[0_10px_28px_-12px_rgb(0_0_0/0.7)] ring-1 ring-white/15 wide:flex-col">
        {STOPS.map(({ label, icon, href }, index) => (
          <li key={href}>
            <a
              href={href}
              aria-label={label}
              aria-current={here === index ? "true" : undefined}
              className={`group relative grid h-11 w-9 place-items-center transition-colors duration-500 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-red max-[24rem]:w-[calc((100vw-var(--logo)-var(--gutter)*2-0.75rem)/6)] wide:size-[min(3.5rem,8svh)] ${here === index ? "belt-bar" : "hover:bg-white/12"}`}
            >
              <Icon name={icon} className="size-5 wide:size-6.5" />
              <span
                aria-hidden
                className="pointer-events-none absolute left-full ml-3 hidden -translate-x-2 rounded-[0.3rem] bg-ink px-3 py-1.5 font-bold whitespace-nowrap opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 wide:block"
              >
                {label}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
