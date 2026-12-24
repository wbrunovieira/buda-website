"use client";

import { useEffect, useRef } from "react";
import { AV1, av1, useNear } from "@/lib/media";

/** Silent loop that plays only on screen; with reduced motion it stays a photo. */
export function LoopVideo({
  src,
  poster,
  label,
  width,
  height,
  still,
  className,
}: {
  src: string;
  poster: string;
  label: string;
  width: number;
  height: number;
  still: boolean;
  className?: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  // Browsers have no lazy loading for posters.
  const near = useNear(video);

  useEffect(() => {
    const el = video.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !still) el.play().catch(() => {});
      else el.pause();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [still]);

  return (
    <video
      ref={video}
      aria-label={label}
      poster={near ? poster : undefined}
      width={width}
      height={height}
      muted
      loop
      playsInline
      preload="none"
      className={className}
    >
      <source src={av1(src)} type={AV1} />
      <source src={src} type="video/mp4" />
    </video>
  );
}
