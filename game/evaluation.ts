import { compterPieces, index } from './boardUtils';
import { Plateau } from './types';

export function evaluerPlateau(plateau: Plateau, ia: number): number {
  const adversaire = ia === 1 ? 2 : 1;
  const mesPieces = compterPieces(plateau, ia);
  const sesPieces = compterPieces(plateau, adversaire);

  if (sesPieces === 0) return 999;
  if (mesPieces === 0) return -999;

  let score = (mesPieces - sesPieces) * 10;

  for (let l = 0; l < 5; l++) {
    for (let c = 0; c < 9; c++) {
      const poids = Math.max(0, 3 - Math.abs(l - 2) - Math.abs(c - 4) / 2);
      if (plateau[index(l, c)] === ia) {
        score += poids;
      } else if (plateau[index(l, c)] === adversaire) {
        score -= poids;
      }
    }
  }

  return score;
}