"use client";

import {
  type MouseEvent,
  type Ref,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import {
  GoogleMapsIcon,
  Icon,
  WazeIcon,
  WhatsAppIcon,
} from "@/components/icons";
import { Picture } from "@/components/picture";
import { TeamBudaLogo } from "@/components/team-buda-logo";
import { gsap } from "@/lib/gsap";
import { GOOGLE_MAPS, HOURS, INSTAGRAM, WAZE } from "@/lib/place";
import { focusOn, glideTo } from "@/lib/scroll";
import { whatsapp } from "@/lib/whatsapp";
import { STOPS } from "./stops";

/** White to black: the belts cross the screen in the order they are earned. */
const BELTS = ["#eeece6", "#1f56b8", "#5b2a86", "#5a3218", "#0a0a0c"];

const LINKS = [
  {
    label: "Instagram",
    href: INSTAGRAM,
    icon: <Icon name="instagram" className="size-5" />,
  },
  { label: "Waze", href: WAZE, icon: <WazeIcon className="size-5" /> },
  {
    label: "Google Maps",
    href: GOOGLE_MAPS,
    icon: <GoogleMapsIcon className="size-5" />,
  },
];

const WIDTHS = [160, 560, 1000];

const FOCUS =
  "focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-kimono";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Full screen menu. The logo and the WhatsApp button keep their places, so
 * only what is between them changes.
 */
export function Menu({
  ref,
  here,
}: {
  ref: Ref<{ open: () => void }>;
  /** Section on screen now, or -1. */
  here: number;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [picked, setPicked] = useState(0);
  const motion = useRef<gsap.core.Timeline>(null);
  const depth = useRef(1);
  const chosen = useRef<HTMLElement>(null);

  // Everything here runs from an event, so the targets are looked up then.
  const all = (selector: string) =>
    dialog.current?.querySelectorAll<HTMLElement>(selector) ?? [];

  const open = () => {
    dialog.current?.showModal();
    const first = Math.max(0, here);
    setPicked(first);
    document.documentElement.style.setProperty("overflow", "hidden");
    motion.current?.kill();
    gsap.set(all("[data-shot]"), { clipPath: "inset(0% 0 0 0)", zIndex: 0 });
    gsap.set(all(`[data-shot="${first}"]`), { zIndex: ++depth.current });
    const still = calm();
    motion.current = gsap
      .timeline()
      .fromTo(
        all("[data-layer]"),
        { xPercent: -101 },
        { xPercent: 0, duration: 0.8, ease: "power3.inOut", stagger: 0.075 },
      )
      .fromTo(
        all("[data-shots]"),
        { clipPath: "inset(0 0 0 100%)" },
        { clipPath: "inset(0 0 0 0%)", duration: 0.9, ease: "expo.out" },
        0.75,
      )
      .fromTo(
        all("[data-name]"),
        { yPercent: 115 },
        { yPercent: 0, duration: 0.8, ease: "expo.out", stagger: 0.05 },
        0.7,
      )
      .fromTo(
        all("[data-extra]"),
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.4 },
        0.95,
      );
    if (still) motion.current.progress(1);
  };

  const close = () => {
    const el = dialog.current;
    if (!el?.open) return;
    motion.current?.kill();
    motion.current = gsap
      .timeline({ onComplete: () => el.close() })
      .to(all("[data-extra]"), { autoAlpha: 0, duration: 0.2 }, 0)
      .to(
        all("[data-name]"),
        { yPercent: -115, duration: 0.35, ease: "power2.in", stagger: 0.02 },
        0,
      )
      .to(
        all("[data-shots]"),
        { clipPath: "inset(0 0 0 100%)", duration: 0.45, ease: "power3.in" },
        0,
      )
      // The black belt leaves first and uncovers the others.
      .to(
        all("[data-layer]"),
        {
          xPercent: 101,
          duration: 0.7,
          ease: "power3.inOut",
          stagger: { each: 0.06, from: "end" },
        },
        0.25,
      );
    if (calm()) motion.current.progress(1);
  };

  const pick = (index: number) => {
    if (index === picked) return;
    setPicked(index);
    gsap.set(all(`[data-shot="${index}"]`), { zIndex: ++depth.current });
    if (calm()) return;
    gsap.fromTo(
      all(`[data-shot="${index}"]`),
      { clipPath: "inset(100% 0 0 0)" },
      {
        clipPath: "inset(0% 0 0 0)",
        duration: 0.7,
        ease: "expo.out",
        overwrite: true,
      },
    );
    gsap.fromTo(
      all(`[data-shot="${index}"] img`),
      { scale: 1.18 },
      { scale: 1, duration: 1.1, ease: "expo.out", overwrite: true },
    );
  };

  useImperativeHandle(ref, () => ({ open }));

  // The belts uncover the page while it is still sliding to the section.
  const go = (event: MouseEvent, href: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    const target = document.getElementById(href.slice(1));
    if (!target) return;
    event.preventDefault();
    event.stopPropagation();
    chosen.current = target;
    close();
    glideTo(target, { covered: true });
  };

  return (
    <dialog
      ref={dialog}
      aria-label="Menu"
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClose={() => {
        motion.current?.kill();
        document.documentElement.style.removeProperty("overflow");
        if (chosen.current) focusOn(chosen.current);
        chosen.current = null;
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-transparent text-kimono backdrop:bg-transparent"
    >
      {BELTS.map((color) => (
        <span
          key={color}
          data-layer
          aria-hidden
          className="absolute inset-0"
          style={{ background: color }}
        />
      ))}

      <a
        href="#inicio"
        aria-label="Team Buda Jiu Jitsu, voltar ao início"
        onClick={(e) => go(e, "#inicio")}
        className={`absolute top-3 left-(--gutter) z-10 block rounded-full wide:top-(--gutter) short:top-3 ${FOCUS}`}
      >
        <TeamBudaLogo className="size-(--logo) overflow-visible" />
      </a>

      <button
        type="button"
        data-extra
        onClick={close}
        className={`menu-place absolute z-10 flex cursor-pointer items-center justify-center gap-2 rounded-[0.3rem] bg-kimono font-bold text-ink transition-colors duration-300 hover:bg-white short:gap-1 short:text-sm ${FOCUS}`}
      >
        Fechar
        <Icon name="close" className="size-4 short:size-3" />
      </button>

      <div className="absolute inset-0 flex flex-col px-(--gutter) pt-[calc(var(--logo)+1.75rem)] pb-26 wide:pt-(--gutter) wide:pr-[41vw] wide:pb-(--gutter) wide:pl-[calc(var(--logo)+var(--gutter)*2)] short:pt-3 short:pb-3">
        <nav aria-label="Menu" className="min-h-0 flex-1">
          <ul className="flex h-full flex-col">
            {STOPS.map(({ label, href, photo }, index) => (
              <li key={href} className="min-h-0 flex-1">
                <a
                  href={href}
                  aria-current={here === index ? "true" : undefined}
                  onClick={(e) => go(e, href)}
                  onPointerEnter={(e) =>
                    e.pointerType === "mouse" && pick(index)
                  }
                  onFocus={() => pick(index)}
                  className={`group flex h-full items-center justify-between gap-4 ${FOCUS}`}
                >
                  <span className="menu-name block overflow-y-clip py-[0.1em]">
                    <span data-name className="relative block">
                      {/* The red bar of the black belt marks the choice. */}
                      <span
                        aria-hidden
                        className={`menu-bar ${picked === index ? "scale-x-100" : "scale-x-0"}`}
                      >
                        <span />
                        <span />
                        <span />
                      </span>
                      <span
                        className={`block transition-[translate,color] duration-500 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none ${picked === index ? "wide:translate-x-[1.15em]" : "wide:text-kimono/60"}`}
                      >
                        {label}
                      </span>
                    </span>
                  </span>
                  <span
                    data-extra
                    className={`block h-[82%] max-h-18 shrink-0 overflow-hidden rounded-[0.3rem] wide:hidden ${here === index ? "outline-3 outline-red" : ""}`}
                  >
                    <Picture
                      base={photo}
                      widths={WIDTHS}
                      sizes="80px"
                      alt=""
                      loading="lazy"
                      className="aspect-square h-full object-cover"
                    />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div
          data-extra
          className="wide:mt-[3svh] wide:border-t-2 wide:border-kimono/25 wide:pt-[2svh] short:mt-1 short:pt-1"
        >
          <p className="hidden items-center gap-2 font-medium wide:flex short:hidden">
            <Icon name="clock" className="size-5" />
            {HOURS}
          </p>
          <ul className="absolute bottom-7 left-(--gutter) flex gap-2 wide:static wide:mt-2 wide:gap-6 short:mt-0">
            {LINKS.map(({ label, href, icon }) => (
              <li key={label} className="last:max-[22rem]:hidden">
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className={`flex size-11 items-center justify-center gap-2.5 rounded-full font-semibold underline-offset-4 hover:underline wide:w-auto wide:rounded-none short:h-9 short:text-sm ${FOCUS}`}
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-kimono text-ink wide:size-9 short:size-7">
                    {icon}
                  </span>
                  <span className="hidden whitespace-nowrap wide:inline">
                    {label}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div
        data-shots
        aria-hidden
        className="absolute inset-y-0 right-0 hidden w-[36vw] overflow-hidden wide:block"
      >
        {STOPS.map(({ photo }, index) => (
          <div
            key={photo}
            data-shot={index}
            className="absolute inset-0 overflow-hidden"
          >
            <Picture
              base={photo}
              widths={WIDTHS}
              sizes="max(36vw, 80svh)"
              alt=""
              loading="lazy"
              className="size-full object-cover"
            />
          </div>
        ))}
      </div>

      <a
        href={whatsapp("Oi, Buda! Vim pelo site e quero treinar.")}
        target="_blank"
        rel="noopener noreferrer"
        data-extra
        className={`absolute right-(--gutter) bottom-6 z-10 flex h-14 w-(--cta) items-center rounded-full bg-[#25d366] font-bold text-[#04210f] transition-colors duration-500 hover:bg-[#3be07a] wide:bottom-(--gutter) wide:h-16 wide:text-lg short:bottom-4 short:h-14 short:text-base ${FOCUS}`}
      >
        <span className="relative grid aspect-square h-full shrink-0 place-items-center">
          <span className="absolute inset-1.5 rounded-full bg-white" />
          <WhatsAppIcon className="relative size-[52%] text-[#25d366]" />
        </span>
        <span className="flex-1 pr-4 text-center whitespace-nowrap">
          <span className="max-[30rem]:hidden short:hidden">Chamar no </span>
          WhatsApp
        </span>
      </a>
    </dialog>
  );
}
