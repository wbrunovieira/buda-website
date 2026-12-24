"use client";

import { useRef } from "react";
import { WhatsAppIcon } from "@/components/icons";
import { gsap, useGSAP } from "@/lib/gsap";
import { whatsapp } from "@/lib/whatsapp";

/** Opens from the icon, follows the pointer a little, and rolls its label. */
export function WhatsAppLink() {
  const root = useRef<HTMLAnchorElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      // The footer has its own WhatsApp link where this button floats.
      gsap.to(el.parentElement, {
        autoAlpha: 0,
        duration: 0.4,
        scrollTrigger: {
          // An element, not a selector: selectors here only see this button.
          trigger: document.getElementById("rodape"),
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
      });
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ delay: 1.6 })
          .from(el, { scale: 0, duration: 0.8, ease: "power3.out" })
          .from(
            el,
            {
              width: () => el.offsetHeight,
              duration: 1.1,
              ease: "expo.inOut",
              clearProps: "width",
            },
            0.45,
          )
          .from(
            "[data-label]",
            { autoAlpha: 0, x: -12, duration: 0.7, ease: "power2.out" },
            1.05,
          )
          // Two slow ripples, then it rests.
          .fromTo(
            "[data-ripple]",
            { autoAlpha: 0.55, scale: 1 },
            {
              autoAlpha: 0,
              scale: 1.9,
              duration: 2.2,
              ease: "power2.out",
              repeat: 1,
            },
            1.7,
          );

        const x = gsap.quickTo(el, "x", { duration: 0.9, ease: "power3.out" });
        const y = gsap.quickTo(el, "y", { duration: 0.9, ease: "power3.out" });
        const move = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          const r = el.getBoundingClientRect();
          const cx = r.left + r.width / 2 - Number(gsap.getProperty(el, "x"));
          const cy = r.top + r.height / 2 - Number(gsap.getProperty(el, "y"));
          x((e.clientX - cx) * 0.14);
          y((e.clientY - cy) * 0.24);
        };
        const leave = () => {
          x(0);
          y(0);
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        return () => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        };
      });
    },
    { scope: root },
  );

  const label = (
    <>
      <span className="max-[30rem]:hidden short:hidden">Chamar no </span>
      WhatsApp
    </>
  );

  return (
    <div className="relative z-50">
      <a
        ref={root}
        href={whatsapp("Oi, Buda! Vim pelo site e quero treinar.")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chamar no WhatsApp"
        className="group fixed right-(--gutter) bottom-6 z-50 flex h-14 w-(--cta) items-center rounded-full bg-[#25d366] font-bold text-[#04210f] shadow-[0_8px_24px_-10px_rgb(0_0_0/0.5)] transition-[background-color,box-shadow] duration-700 ease-[cubic-bezier(.22,1,.36,1)] hover:bg-[#3be07a] hover:shadow-[0_18px_40px_-14px_rgb(0_0_0/0.6)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink wide:bottom-(--gutter) wide:h-16 wide:text-lg short:bottom-4 short:h-14 short:text-base"
      >
        <span className="relative grid aspect-square h-full shrink-0 place-items-center">
          <span
            data-ripple
            aria-hidden
            className="invisible absolute inset-1.5 rounded-full border-2 border-white"
          />
          <span
            aria-hidden
            className="absolute inset-1.5 rounded-full bg-white"
          />
          <WhatsAppIcon className="relative size-[52%] text-[#25d366] transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-110 group-hover:-rotate-12 motion-reduce:transition-none" />
        </span>
        <span
          data-label
          aria-hidden
          className="relative block flex-1 overflow-hidden pr-4 text-center leading-[1.5] whitespace-nowrap"
        >
          <span className="block transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-full motion-reduce:transition-none">
            {label}
          </span>
          <span className="absolute inset-0 block translate-y-full pr-4 transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-y-0 motion-reduce:transition-none">
            {label}
          </span>
        </span>
      </a>
    </div>
  );
}
