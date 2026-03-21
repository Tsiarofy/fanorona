import { NB_LIGNES, NB_COLS } from './constants';
import { index } from './boardUtils';
import { Plateau } from './types';

export function creerPlateau(): Plateau {
  const plateau = new Array(NB_LIGNES * NB_COLS).fill(0);

  for (let c = 0; c < NB_COLS; c++) {
    plateau[index(0, c)] = 2;
    plateau[index(1, c)] = 2;
    plateau[index(3, c)] = 1;
    plateau[index(4, c)] = 1;
  }

  // Ligne centrale
  [2, 1, 2, 1, 0, 1, 2, 1, 2].forEach((val, c) => {
    plateau[index(2, c)] = val;
  });

  return plateau;
}