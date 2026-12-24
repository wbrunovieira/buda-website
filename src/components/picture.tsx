import type { ComponentProps } from "react";

/** AVIF, then WebP, at the width the screen needs. See scripts/media.mjs. */
export function Picture({
  base,
  widths,
  sizes,
  ...img
}: {
  /** Path without width or extension: /local/hero-graded */
  base: string;
  widths: number[];
  sizes: string;
} & Omit<ComponentProps<"img">, "src" | "srcSet">) {
  const set = (type: string) =>
    widths.map((w) => `${base}-${w}.${type} ${w}w`).join(", ");
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      {/* eslint-disable-next-line jsx-a11y/alt-text */}
      <img
        {...img}
        src={`${base}-${widths[widths.length - 1]}.webp`}
        srcSet={set("webp")}
        sizes={sizes}
      />
    </picture>
  );
}
