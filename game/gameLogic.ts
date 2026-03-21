import { genererCoups } from './legalMoves';
import { appliquerCaptures, obtenirCaptures } from './moveUtils';
import { Coup, EtatMulti, Mode, Phase, Plateau, Pos2 } from './types';
import { calculerCoupIA } from './ai';
import { compterPieces, index} from './boardUtils';


export function executerCoup(
  plateau: Plateau,
  ld: number,
  cd: number,
  la: number,
  ca: number,
  etatMulti: EtatMulti | null,
  tourJoueur: number,
  mode: Mode,
  setPlateau: (p: Plateau) => void,
  setSelection: (s: Pos2 | null) => void,
  setCoupsPossibles: (c: Pos2[]) => void,
  setPhase: (ph: Phase) => void,
  setEnAttente: (e: any) => void,
  onFinaliser: (
    nouveauPlateau: Plateau,
    la: number,
    ca: number,
    ld: number,
    cd: number,
    captures: Pos2[],
    etatMulti: EtatMulti | null
  ) => void
) {
  const base = [...plateau];
  base[index(ld, cd)] = 0;         
  base[index(la, ca)] = tourJoueur;

  const { enApproche, enRetrait } = obtenirCaptures(plateau, ld, cd, la, ca);

  // Si deux directions possibles → on demande au joueur de choisir (sauf IA)
  if (enApproche.length > 0 && enRetrait.length > 0 && !(mode === "jcia" && tourJoueur === 2)) {
    setPlateau(base);
    setSelection([la, ca]);
    setCoupsPossibles([]);
    setPhase("choix");
    setEnAttente({ enApproche, enRetrait, base, la, ca, ld, cd });
    return;
  }

  // Sinon on choisit automatiquement (approche prioritaire)
  const captures = enApproche.length > 0 ? enApproche : enRetrait;
  const nouveauPlateau = captures.length > 0 ? appliquerCaptures(base, captures) : base;

  onFinaliser(nouveauPlateau, la, ca, ld, cd, captures, etatMulti);
}



export function finaliser(
  nouveauPlateau: Plateau,
  la: number,
  ca: number,
  ld: number,
  cd: number,
  captures: Pos2[],
  etatMultiPrecedent: EtatMulti | null,
  tourJoueur: number,
  mode: Mode,
  setPlateau: (p: Plateau) => void,
  setGagnant: (g: number | null) => void,
  setScores: React.Dispatch<React.SetStateAction<number[]>>,
  setEtatMulti: (em: EtatMulti | null) => void,
  setSelection: (s: Pos2 | null) => void,
  setCoupsPossibles: (c: Pos2[]) => void,
  setPhase: (ph: Phase) => void,
  declencherIA: () => void,
  onTerminerTour: (np: Plateau) => void
) {
  const adversaire = tourJoueur === 1 ? 2 : 1;

  // Victoire ?
  if (compterPieces(nouveauPlateau, adversaire) === 0) {
    setPlateau(nouveauPlateau);
    setGagnant(tourJoueur);
    setScores(s => {
      const n = [...s];
      n[tourJoueur - 1]++;
      return n;
    });
    setSelection(null);
    setCoupsPossibles([]);
    setEtatMulti(null);
    setPhase("sel");
    return;
  }

  // Multicapture possible ?
  if (captures.length > 0) {
    const visites = etatMultiPrecedent
      ? [...etatMultiPrecedent.visites, [la, ca] as Pos2]
      : [[ld, cd] as Pos2, [la, ca] as Pos2];

    const nouvelEtatMulti: EtatMulti = { piece: [la, ca], visites, plateau: nouveauPlateau };

    const coupsSuivants = genererCoups(nouveauPlateau, tourJoueur, nouvelEtatMulti);

    if (coupsSuivants.length > 0) {
      setPlateau(nouveauPlateau);
      setEtatMulti(nouvelEtatMulti);
      setSelection([la, ca]);
      setCoupsPossibles(coupsSuivants.map(c => [c.la, c.ca] as Pos2));
      setPhase("multi");

      // Si c'est l'IA qui joue, on relance immédiatement le calcul
      if (mode === "jcia" && tourJoueur === 2) {
        setTimeout(declencherIA, 50);
      }
      return;
    }
  }

  // Sinon → fin du tour
  onTerminerTour(nouveauPlateau);
}


export function terminerTour(
  nouveauPlateau: Plateau,
  setPlateau: (p: Plateau) => void,
  setTourJoueur: React.Dispatch<React.SetStateAction<number>>,
  setSelection: (s: Pos2 | null) => void,
  setCoupsPossibles: (c: Pos2[]) => void,
  setEtatMulti: (em: EtatMulti | null) => void,
  setEnAttente: (e: any) => void,
  setPhase: (ph: Phase) => void,
  mode: Mode,
  declencherIA: () => void
) {
  setPlateau(nouveauPlateau);

  setTourJoueur(prev => {
    const next = prev === 1 ? 2 : 1;

    // Déclenchement IA seulement si c'est maintenant son tour
    if (mode === "jcia" && next === 2) {
      setTimeout(declencherIA, 80); // léger délai pour laisser React rendre
    }

    return next;
  });

  setSelection(null);
  setCoupsPossibles([]);
  setEtatMulti(null);
  setEnAttente(null);
  setPhase("sel");
}