import { GOOGLE_MAPS, INSTAGRAM } from "./place";
import { PHONE } from "./whatsapp";

export const SITE = "https://budajiujitsu.com.br";
export const NAME = "Team Buda Jiu-Jitsu";
export const TITLE = "Jiu-jitsu em Petrópolis com o mestre Buda | Team Buda";
export const DESCRIPTION =
  "Treine jiu-jitsu em Petrópolis com o mestre Buda, faixa preta 6º grau. Turmas infantil, feminina e para todos os níveis na Academia Können. Chame no WhatsApp.";

const id = (name: string) => ({ "@id": `${SITE}/#${name}` });

/** What search engines read. Only facts that are also visible on the page. */
export const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SportsActivityLocation",
      ...id("academia"),
      name: NAME,
      alternateName: ["Team Buda", "Buda Jiu-Jitsu"],
      description: DESCRIPTION,
      url: `${SITE}/`,
      logo: `${SITE}/icon-512.png`,
      image: `${SITE}/opengraph-image.jpg`,
      telephone: PHONE,
      address: {
        "@type": "PostalAddress",
        streetAddress: "Estrada da Independência, 27, Academia Können",
        addressLocality: "Petrópolis",
        addressRegion: "RJ",
        addressCountry: "BR",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: -22.5344571,
        longitude: -43.2061127,
      },
      hasMap: GOOGLE_MAPS,
      areaServed: { "@type": "City", name: "Petrópolis" },
      sameAs: [INSTAGRAM],
      founder: id("buda"),
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Turmas de jiu-jitsu",
        itemListElement: [
          "Jiu-jitsu infantil",
          "Jiu-jitsu feminino",
          "Jiu-jitsu para todos os níveis",
        ].map((name) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name },
        })),
      },
    },
    {
      "@type": "Person",
      ...id("buda"),
      name: "Adalberto de Souza",
      alternateName: "Mestre Buda",
      jobTitle: "Mestre de jiu-jitsu, faixa preta 6º grau",
      worksFor: id("academia"),
      sameAs: [INSTAGRAM],
    },
    {
      "@type": "WebSite",
      ...id("site"),
      url: `${SITE}/`,
      name: NAME,
      inLanguage: "pt-BR",
      publisher: id("academia"),
    },
    {
      "@type": "VideoObject",
      ...id("video"),
      name: "Mestre Buda apresenta a Team Buda Jiu-Jitsu",
      description:
        "O mestre Buda fala de sua trajetória, das turmas e da estrutura da equipe em Petrópolis.",
      thumbnailUrl: `${SITE}/local/videos/mestre.webp`,
      contentUrl: `${SITE}/local/videos/mestre-fala.mp4`,
      uploadDate: "2026-08-22T00:00:00-03:00",
      duration: "PT1M3S",
      inLanguage: "pt-BR",
      publisher: id("academia"),
    },
  ],
};
