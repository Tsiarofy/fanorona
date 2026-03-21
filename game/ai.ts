import { genererCoups } from './legalMoves';
import { evaluerPlateau } from './evaluation';
import { Coup, Plateau } from './types';
import { compterPieces } from './boardUtils';

function alphaBeta(
  plateau: Plateau,
  profondeur: number,
  alpha: number,
  beta: number,
  maximise: boolean,
  ia: number,
  limite: number
): number {
  if (Date.now() > limite || compterPieces(plateau, 1) === 0 || compterPieces(plateau, 2) === 0 || profondeur === 0) {
    return evaluerPlateau(plateau, ia);
  }

  const joueur = maximise ? ia : (ia === 1 ? 2 : 1);
  let coups = genererCoups(plateau, joueur);
  coups.sort((a, z) => z.captures.length - a.captures.length);

  if (coups.length === 0) {
    return maximise ? -900 : 900;
  }

  let meilleur = maximise ? -Infinity : Infinity;

  for (const coup of coups) {
    const peutContinuer =
      coup.captures.length > 0 &&
      genererCoups(coup.plateau, joueur, {
        piece: [coup.la, coup.ca],
        visites: [[coup.ld, coup.cd], [coup.la, coup.ca]],
        plateau: coup.plateau,
      }).length > 0;

    const valeur = peutContinuer
      ? alphaBeta(coup.plateau, profondeur, alpha, beta, maximise, ia, limite)
      : alphaBeta(coup.plateau, profondeur - 1, alpha, beta, !maximise, ia, limite);

    if (maximise) {
      meilleur = Math.max(meilleur, valeur);
      alpha = Math.max(alpha, meilleur);
    } else {
      meilleur = Math.min(meilleur, valeur);
      beta = Math.min(beta, meilleur);
    }

    if (beta <= alpha) break;
  }

  return meilleur;
}

export function calculerCoupIA(
  plateau: Plateau,
  ia: number,
  callback: (coup: Coup | null) => void
) {
  setTimeout(() => {
    let coups = genererCoups(plateau, ia);
    coups.sort((a, z) => z.captures.length - a.captures.length);

    if (coups.length === 0) {
      callback(null);
      return;
    }

    const limite = Date.now() + 1200; // ~1.2 secondes max
    let meilleurCoup: Coup = coups[0];
    let meilleurScore = -Infinity;

    for (const coup of coups) {
      const score = alphaBeta(coup.plateau, 2, -Infinity, Infinity, false, ia, limite);
      if (score > meilleurScore) {
        meilleurScore = score;
        meilleurCoup = coup;
      }
    }

    callback(meilleurCoup);
  }, 0);
}