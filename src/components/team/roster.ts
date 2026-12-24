export type Teacher = {
  name: string;
  degree: number;
  role: string;
  place: string;
  /** Made up to show the layout. Replace with real people before publishing. */
  example?: boolean;
};

const KONNEN = "Können, Quitandinha";
const CENTRO = "Rua do Imperador, 62, Centro";

/** Highest degree first: the belts get shorter down the wall. */
export const ROSTER: Teacher[] = [
  { name: "Mestre Buda", degree: 6, role: "Fundador", place: KONNEN },
  { name: "Simão", degree: 5, role: "Professor", place: CENTRO },
  { name: "Fuscão", degree: 4, role: "Professor", place: CENTRO },
  {
    name: "Carlos Mendes",
    degree: 3,
    role: "Turma infantil",
    place: KONNEN,
    example: true,
  },
  {
    name: "Ana Martins",
    degree: 2,
    role: "Turma feminina",
    place: KONNEN,
    example: true,
  },
  {
    name: "Rafael Lima",
    degree: 1,
    role: "Competição",
    place: KONNEN,
    example: true,
  },
];
