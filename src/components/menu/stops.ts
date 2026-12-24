import type { IconName } from "@/components/icons";

/** The sections of the page, in order. Photos come from scripts/media.mjs. */
export const STOPS: {
  label: string;
  icon: IconName;
  href: string;
  /** Id of the element that marks the visitor as being there. */
  section: string;
  /** Id of the last element of the stop, when it has more than one. */
  until?: string;
  photo: string;
}[] = [
  {
    label: "Mestre",
    icon: "medal",
    href: "#mestre",
    section: "mestre",
    until: "trajetoria",
    photo: "/local/menu/mestre",
  },
  {
    label: "Turmas",
    icon: "gi",
    href: "#turmas",
    section: "turmas",
    photo: "/local/menu/turmas",
  },
  {
    label: "Graduação",
    icon: "belt",
    href: "#graduacao",
    section: "graduacao",
    photo: "/local/menu/graduacao",
  },
  {
    label: "Galeria",
    icon: "photos",
    href: "#galeria",
    section: "galeria",
    photo: "/local/menu/galeria",
  },
  {
    label: "Equipe",
    icon: "team",
    href: "#equipe",
    section: "equipe",
    photo: "/local/menu/equipe",
  },
  {
    label: "Como chegar",
    icon: "pin",
    href: "#chegar",
    section: "onde",
    photo: "/local/menu/chegar",
  },
];
