import { Pos2 } from './types';

export const NB_LIGNES = 5;
export const NB_COLS = 9;

export const DIRECTIONS: Pos2[] = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1],
];

export const COULEURS = {
  fond: "#0D0D0D",
  carte: "#181818",
  ligne: "#252525",
  j1: "#52B852",
  j2: "#D97B3A",
  surbrillance: "#FFF",
  eteint: "#444",
  texte: "#DDD",
};

export const MARGE = 18;