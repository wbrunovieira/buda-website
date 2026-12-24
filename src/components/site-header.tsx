"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { TeamBudaLogo } from "./team-buda-logo";

/** The two halves of the triangle close on each other, like the choke. */
export function SiteHeader() {
  const root = useRef<HTMLElement>(null);

  const { contextSafe } = useGSAP(
    () => {
      // The footer signs off with the name itself.
      gsap.to(root.current, {
        autoAlpha: 0,
        duration: 0.4,
        scrollTrigger: {
          trigger: document.getElementById("rodape"),
          start: "top 45%",
          toggleActions: "play none none reverse",
        },
      });
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const spin = { duration: 1, ease: "power4.inOut", svgOrigin: "750 640" };
        gsap
          .timeline({ delay: 0.3 })
          .from("[data-disc]", {
            scale: 0, svgOrigin: "750 750", duration: 0.7, ease: "back.out(1.6)",
          })
          .from("[data-base]", { ...spin, rotation: -140, scale: 0 }, 0.25)
          .from("[data-roof]", { ...spin, rotation: 140, scale: 0 }, 0.25)
          // Impact: the mark squeezes as it locks.
          .to("[data-mark]", {
            scale: 0.84, svgOrigin: "750 640", duration: 0.1, ease: "power2.in",
          }, 1.15)
          .to("[data-mark]", { scale: 1, duration: 0.9, ease: "elastic.out(1, 0.4)" })
          .from("[data-letter]", {
            y: 190, duration: 0.6, ease: "power4.out", stagger: 0.04,
          }, 1.25)
          .from("[data-sport]", { autoAlpha: 0, y: 24, duration: 0.4 }, 1.65)
          .from("[data-dot]", {
            scale: 0, transformOrigin: "50% 50%", duration: 0.5, ease: "back.out(4)",
          }, 1.8)
          .from("[data-flag]", {
            scaleX: 0, transformOrigin: "0% 50%", duration: 0.45,
            ease: "power3.out", stagger: 0.12,
          }, 1.85);
      });
    },
    { scope: root },
  );

  // On hover the halves open and lock again.
  const lock = contextSafe(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap
      .timeline({ defaults: { overwrite: "auto" } })
      .to("[data-half='base']", { x: -80, y: 45, duration: 0.25, ease: "power2.out" })
      .to("[data-half='roof']", { x: 80, y: -45, duration: 0.25, ease: "power2.out" }, 0)
      .to("[data-half]", { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.45)" });
  });

  return (
    <header
      ref={root}
      className="fixed top-3 left-(--gutter) z-50 wide:top-(--gutter) short:top-3"
    >
      <a
        href="#inicio"
        aria-label="Team Buda Jiu Jitsu, voltar ao início"
        onPointerEnter={lock}
        className="block rounded-full focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
      >
        <TeamBudaLogo className="size-(--logo) overflow-visible" />
      </a>
    </header>
  );
}
