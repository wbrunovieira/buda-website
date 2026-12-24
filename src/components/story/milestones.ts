import type { IconName } from "@/components/icons";

type Milestone = {
  year: string;
  title: string;
  text: string;
  /** A medal cut out of its photo, or a patch where there is none. */
  medal?: { src: string; alt: string; width: number; height: number };
  icon?: IconName;
};

/**
 * Only what a certificate, a medal or the master himself confirms. The black
 * belt year comes from "30 anos só de faixa preta", said in August 2026, and
 * from a certificate of October 1996 that still has him as a brown belt.
 */
export const BROWN: Milestone[] = [
  {
    year: "1994",
    title: "Vice-campeão brasileiro",
    text: "De faixa marrom, na categoria pesado.",
    medal: {
      src: "/local/medalhas/m1994",
      alt: "Medalha de vice-campeão do Campeonato Brasileiro de 1994",
      width: 674,
      height: 789,
    },
  },
  {
    year: "1995",
    title: "Medalha no Brasileiro",
    text: "O segundo ano seguido com medalha no campeonato nacional.",
    medal: {
      src: "/local/medalhas/m1995",
      alt: "Medalha do Campeonato Brasileiro de Jiu-Jitsu de 1995",
      width: 737,
      height: 840,
    },
  },
  {
    year: "1996",
    title: "Quarto lugar no primeiro Mundial",
    text: "O Rio de Janeiro recebeu o primeiro Mundial de Jiu-Jitsu, e o Buda estava lá, no meio-pesado.",
    medal: {
      src: "/local/medalhas/m1996",
      alt: "Medalha do primeiro Campeonato Mundial de Jiu-Jitsu, de 1996",
      width: 888,
      height: 1032,
    },
  },
];

export const BLACK: Milestone[] = [
  {
    year: "1996",
    title: "Faixa preta",
    text: "No fim do mesmo ano, das mãos do seu mestre, Crezio de Souza.",
    icon: "belt",
  },
  {
    year: "2004",
    title: "Medalha no Brasileiro",
    text: "Dez anos depois do vice-campeonato, agora de faixa preta.",
    medal: {
      src: "/local/medalhas/m2004",
      alt: "Medalha dourada do Campeonato Brasileiro de Jiu-Jitsu de 2004",
      width: 552,
      height: 552,
    },
  },
  {
    year: "2013",
    title: "Medalha no Rio Open",
    text: "Na primeira etapa do ranking do Rio.",
    medal: {
      src: "/local/medalhas/m2013",
      alt: "Medalha do Circuito Rio Open, primeira etapa do ranking de 2013",
      width: 761,
      height: 775,
    },
  },
  {
    year: "2023",
    title: "Prêmio Denoni Pereira Alves",
    text: "Da Câmara Municipal, pelos serviços à educação física e ao esporte de Petrópolis.",
    icon: "medal",
  },
  {
    year: "Hoje",
    title: "Seis graus na preta",
    text: "São as riscas brancas na ponta da faixa.",
  },
];
