"use client";

import { type RefObject, useEffect, useState } from "react";

export const AV1 = 'video/mp4; codecs="av01.0.05M.08"';
export const av1 = (src: string) => src.replace(/\.mp4$/, ".av1.mp4");

/** The lighter film where the browser can play it. */
export const bestFilm = (src: string) =>
  document.createElement("video").canPlayType(AV1) ? av1(src) : src;

export const variant = (src: string, name: "800" | "mini") =>
  src.replace(/\.webp$/, `-${name}.webp`);

/** AVIF where the browser can show it, or the WebP of the same width. */
export function loadPhoto(base: string, width: number) {
  const photo = new Image();
  photo.onerror = () => {
    photo.onerror = null;
    photo.src = `${base}-${width}.webp`;
  };
  photo.src = `${base}-${width}.avif`;
  return photo;
}

/**
 * Turns true two screens before the element arrives, and stays true. Sections
 * wait for it to set up their motion, so the page opens without that work.
 */
export function useNear(ref: RefObject<Element | null>) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "200% 0px" },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return near;
}
