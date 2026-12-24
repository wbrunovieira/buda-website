"use client";

import { useRef } from "react";
import { Icon } from "@/components/icons";
import { gsap, useGSAP } from "@/lib/gsap";
import { AV1, av1 } from "@/lib/media";
import type { Photo } from "./photos";
import type { Rect } from "./ring";

const BUTTON =
  "flex h-12 cursor-pointer items-center gap-2 rounded-full bg-kimono px-4 font-bold text-ink transition-colors duration-300 hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-kimono short:h-10 short:px-4 short:text-sm";

const MEDIA =
  "h-auto max-h-[calc(100%-8.5rem)] w-auto max-w-full min-h-0 object-contain wide:max-h-[calc(100%-5rem)] short:max-h-[calc(100%-3.5rem)]";

/**
 * One photo or film, whole and large. It grows out of the place it had in the
 * room. Without onStep it stands alone, with nothing before or after it.
 */
export function Lightbox({
  photo,
  from,
  onStep,
  onClose,
}: {
  photo: Photo;
  from: Rect | null;
  onStep?: (by: 1 | -1) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const image = useRef<HTMLImageElement & HTMLVideoElement>(null);

  useGSAP(
    () => {
      dialog.current?.showModal();
      const { documentElement: page } = document;
      page.style.overflow = "hidden";
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const el = image.current;
      if (el && from && !calm) {
        const to = el.getBoundingClientRect();
        gsap.from(el, {
          x: from.x + from.width / 2 - (to.x + to.width / 2),
          y: from.y + from.height / 2 - (to.y + to.height / 2),
          scale: from.height / to.height,
          duration: 0.8,
          ease: "expo.out",
        });
        gsap.from("[data-chrome]", {
          opacity: 0,
          duration: 0.5,
          delay: 0.25,
        });
      }
      return () => {
        page.style.overflow = "";
      };
    },
    { scope: dialog },
  );

  return (
    <dialog
      ref={dialog}
      data-lenis-prevent
      aria-label={`${photo.loop ? "Vídeo" : "Foto"}: ${photo.caption}`}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") onStep?.(1);
        if (e.key === "ArrowLeft") onStep?.(-1);
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-transparent p-(--gutter) text-kimono backdrop:bg-black/90 open:flex open:flex-col open:items-center open:justify-center open:gap-5 short:open:gap-3"
    >
      {photo.loop ? (
        <video
          key={photo.src}
          ref={image}
          poster={photo.src}
          aria-label={photo.alt}
          width={photo.width}
          height={photo.height}
          autoPlay
          playsInline
          controls
          controlsList="nodownload"
          loop={!photo.talk}
          muted={!photo.talk}
          className={MEDIA}
        >
          <source src={av1(photo.talk?.src ?? photo.loop)} type={AV1} />
          <source src={photo.talk?.src ?? photo.loop} type="video/mp4" />
          {photo.talk && (
            <track
              default
              kind="captions"
              srcLang="pt-BR"
              label="Português"
              src={photo.talk.captions}
            />
          )}
        </video>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={photo.src}
          ref={image}
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          className={MEDIA}
        />
      )}
      <div
        data-chrome
        className="flex w-full max-w-4xl flex-wrap items-center justify-between gap-x-6 gap-y-3"
      >
        <p aria-live="polite" className="subhead w-full wide:w-auto">
          {photo.caption}
        </p>
        <div className="flex gap-2">
          {onStep && (
            <>
              <button
                type="button"
                className={BUTTON}
                onClick={() => onStep(-1)}
              >
                <Icon name="previous" className="size-5" />
                Anterior
              </button>
              <button
                type="button"
                className={BUTTON}
                onClick={() => onStep(1)}
              >
                Próxima
                <Icon name="next" className="size-5" />
              </button>
            </>
          )}
          <button
            type="button"
            className={BUTTON}
            onClick={() => dialog.current?.close()}
          >
            <Icon name="close" className="size-5" />
            Fechar
          </button>
        </div>
      </div>
    </dialog>
  );
}
