import { index, voisins, estDansPlateau } from './boardUtils';
import { obtenirCaptures, appliquerCaptures, peutCapturer } from './moveUtils';
import { Plateau, Pos2, Coup, EtatMulti } from './types';

export function genererCoups(
  plateau: Plateau,
  joueur: number,
  etatMulti: EtatMulti = null
): Coup[] {
  const forceCapturer = peutCapturer(plateau, joueur);

  const pieces: Pos2[] = etatMulti
    ? [etatMulti.piece]
    : plateau.reduce((acc: Pos2[], val, i) => {
        if (val === joueur) {
          acc.push([Math.floor(i / 9), i % 9]);
        }
        return acc;
      }, []);

  const coups: Coup[] = [];

  for (const [ld, cd] of pieces) {
    for (const [nl, nc] of voisins(ld, cd).map(([a, b]) => [a, b])) {
      if (plateau[index(nl, nc)]) continue;
      if (etatMulti?.visites.some(([a, b]) => a === nl && b === nc)) continue;

      const { enApproche, enRetrait } = obtenirCaptures(plateau, ld, cd, nl, nc);
      const aCapture = enApproche.length || enRetrait.length;

      if ((forceCapturer || etatMulti) && !aCapture) continue;

      const base = [...plateau];
      base[index(nl, nc)] = joueur;
      base[index(ld, cd)] = 0;

      if (enApproche.length && enRetrait.length) {
        coups.push({
          plateau: appliquerCaptures(base, enApproche),
          ld,
          cd,
          la: nl,
          ca: nc,
          captures: enApproche,
        });
        coups.push({
          plateau: appliquerCaptures(base, enRetrait),
          ld,
          cd,
          la: nl,
          ca: nc,
          captures: enRetrait,
        });
      } else {
        const captures = enApproche.length ? enApproche : enRetrait;
        coups.push({
          plateau: aCapture ? appliquerCaptures(base, captures) : base,
          ld,
          cd,
          la: nl,
          ca: nc,
          captures,
        });
      }
    }
  }

  return coups;
}

export function destinationsValides(
  plateau: Plateau,
  l: number,
  c: number,
  em: EtatMulti | null,
  tourJoueur: number
): Pos2[] {
  const forceCapturer = peutCapturer(plateau, tourJoueur);

  return voisins(l, c)
    .map(([nl, nc]) => [nl, nc])
    .filter(([nl, nc]) => !plateau[index(nl, nc)])
    .filter(([nl, nc]) => {
      if (em?.visites.some(([a, b]) => a === nl && b === nc)) return false;
      const { enApproche, enRetrait } = obtenirCaptures(plateau, l, c, nl, nc);
      return (forceCapturer || em) ? (enApproche.length || enRetrait.length) : true;
    }) as Pos2[];
}