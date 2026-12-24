export type Photo = {
  src: string;
  width: number;
  height: number;
  caption: string;
  alt: string;
  /** Silent loop whose first frame is the photo itself. */
  loop?: string;
  /** Longer cut with sound, for the enlarged view. */
  talk?: { src: string; captions: string };
};

const photo = (
  file: string,
  width: number,
  height: number,
  caption: string,
  alt: string,
): Photo => ({
  src: `/local/galeria/${file}.webp`,
  width,
  height,
  caption,
  alt,
});

const film = (
  file: string,
  width: number,
  height: number,
  caption: string,
  alt: string,
): Photo => ({
  src: `/local/videos/${file}.webp`,
  loop: `/local/videos/${file}.mp4`,
  width,
  height,
  caption,
  alt,
});

/** Buda introduces himself and the team, in his own words. */
export const TALK: Photo = {
  ...film(
    "mestre",
    720,
    1280,
    "Mestre Buda",
    "Mestre Buda fala para a câmera, de kimono preto e faixa preta, em pé no tatame azul",
  ),
  talk: { src: "/local/videos/mestre-fala.mp4", captions: "/mestre-fala.vtt" },
};

export const PHOTOS: Photo[] = [
  photo(
    "podio",
    1383,
    1296,
    "VI Copa Queimados, 2026",
    "Equipe Team Buda reunida com medalhas e a bandeira do time na Copa Queimados de Jiu-Jitsu",
  ),
  photo(
    "emblema",
    1158,
    1500,
    "O emblema nas costas",
    "Praticante sentada no tatame, de costas, com o emblema Team Buda no kimono branco",
  ),
  film(
    "treino",
    1280,
    720,
    "Treino na Können",
    "Duplas treinando no tatame azul da academia",
  ),
  photo(
    "azul",
    1417,
    1500,
    "Graduação",
    "Mestre Buda ajusta a faixa azul na cintura de uma aluna, diante dos professores",
  ),
  photo(
    "medalha",
    1175,
    1500,
    "Medalha no peito",
    "Atleta de kimono azul sorri sentada no pódio, com a medalha na mão",
  ),
  film(
    "seminario",
    852,
    480,
    "Seminário em Connecticut",
    "Mestre Buda demonstra uma técnica diante dos alunos americanos",
  ),
  photo(
    "turma",
    1408,
    1056,
    "A turma depois do treino",
    "Dezenove alunos em duas fileiras posam no tatame da academia",
  ),
  TALK,
  photo(
    "abraco",
    1530,
    1500,
    "Abraço de graduação",
    "Mestre Buda abraça um aluno que acaba de receber a faixa azul, com Team Buda nas costas do kimono",
  ),
  photo(
    "piscina",
    1080,
    678,
    "Equipe reunida na Können",
    "Grande grupo de alunos de kimono em fila atrás da piscina da academia",
  ),
  photo(
    "imperio",
    1385,
    1500,
    "Medalha no Império",
    "Faixa preta da equipe sorri com a medalha do Império Jiu-Jitsu no pescoço",
  ),
  photo(
    "pretas",
    1600,
    1066,
    "Os faixas-pretas",
    "Mestre Buda ao lado de seis faixas-pretas, todos abraçados",
  ),
  photo(
    "tecnica",
    1408,
    792,
    "Cada detalhe importa",
    "Mestre Buda explica uma chave de braço enquanto os alunos observam",
  ),
  film(
    "guarda",
    800,
    1000,
    "Aula de guarda",
    "Alunos deitados no tatame usam a faixa para treinar o movimento das pernas",
  ),
  film(
    "tatame",
    1280,
    720,
    "Treino em pé",
    "Dupla disputa a pegada em pé enquanto a turma observa",
  ),
];
