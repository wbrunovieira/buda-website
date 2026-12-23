"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { whatsapp } from "@/lib/whatsapp";

const GLYPH =
  "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z";

/** Opens from the icon, follows the pointer a little, and rolls its label. */
export function WhatsAppLink() {
  const root = useRef<HTMLAnchorElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ delay: 1.6 })
          .from(el, { scale: 0, duration: 0.8, ease: "power3.out" })
          .from(el, {
            width: () => el.offsetHeight,
            duration: 1.1,
            ease: "expo.inOut",
            clearProps: "width",
          }, 0.45)
          .from("[data-label]", { autoAlpha: 0, x: -12, duration: 0.7, ease: "power2.out" }, 1.05)
          // Two slow ripples, then it rests.
          .fromTo("[data-ripple]",
            { autoAlpha: 0.55, scale: 1 },
            { autoAlpha: 0, scale: 1.9, duration: 2.2, ease: "power2.out", repeat: 1 },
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
        <span aria-hidden className="absolute inset-1.5 rounded-full bg-white" />
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="relative size-[52%] fill-[#25d366] transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-110 group-hover:-rotate-12 motion-reduce:transition-none"
        >
          <path d={GLYPH} />
        </svg>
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
  );
}
