import { index, estDansPlateau, compterPieces, voisins} from './boardUtils';
import { Pos2, Plateau } from './types';
import { DIRECTIONS } from './constants';

export function obtenirCaptures(
  plateau: Plateau,
  ld: number,
  cd: number,
  la: number,
  ca: number
) {
  const dl = la - ld;
  const dc = ca - cd;
  const adversaire = plateau[index(ld, cd)] === 1 ? 2 : 1;
  const enApproche: Pos2[] = [];
  const enRetrait: Pos2[] = [];

  // Approche
  let nl = la + dl;
  let nc = ca + dc;
  while (estDansPlateau(nl, nc) && plateau[index(nl, nc)] === adversaire) {
    enApproche.push([nl, nc]);
    nl += dl;
    nc += dc;
  }

  // Retrait
  nl = ld - dl;
  nc = cd - dc;
  while (estDansPlateau(nl, nc) && plateau[index(nl, nc)] === adversaire) {
    enRetrait.push([nl, nc]);
    nl -= dl;
    nc -= dc;
  }

  return { enApproche, enRetrait };
}

export const appliquerCaptures = (plateau: Plateau, captures: Pos2[]): Plateau => {
  const nouveau = [...plateau];
  captures.forEach(([l, c]) => {
    nouveau[index(l, c)] = 0;
  });
  return nouveau;
};

export function peutCapturer(plateau: Plateau, joueur: number): boolean {
  for (let l = 0; l < 5; l++) {
    for (let c = 0; c < 9; c++) {
      if (plateau[index(l, c)] === joueur) {
        for (const [nl, nc] of voisins(l, c).map(([a, b]) => [a, b])) {
          if (!plateau[index(nl, nc)]) {
            const { enApproche, enRetrait } = obtenirCaptures(plateau, l, c, nl, nc);
            if (enApproche.length || enRetrait.length) return true;
          }
        }
      }
    }
  }
  return false;
}