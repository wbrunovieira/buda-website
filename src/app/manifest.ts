import type { MetadataRoute } from "next";
import { DESCRIPTION, NAME } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: NAME,
    short_name: "Team Buda",
    description: DESCRIPTION,
    lang: "pt-BR",
    start_url: "/",
    display: "standalone",
    background_color: "#c4161c",
    theme_color: "#c4161c",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icon-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
