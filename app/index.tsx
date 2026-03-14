/**
 * Fanorona Sivy — Expo
 * npx expo install react-native-svg expo-haptics
 */
import React, { useState, useEffect, useRef } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet,
  StatusBar, useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Line, Circle } from "react-native-svg";
import * as Haptics from "expo-haptics";

// ─── Types ────────────────────────────────────────────────────────────────────
type Plateau   = number[];
type Pos2      = [number, number];
type EtatMulti = { piece: Pos2; visites: Pos2[]; plateau: Plateau } | null;
type Coup      = { plateau: Plateau; ld: number; cd: number; la: number; ca: number; captures: Pos2[] };
type Mode      = "menu" | "jcj" | "jcia";
type Phase     = "sel" | "choix" | "multi";

// ─── Constantes ───────────────────────────────────────────────────────────────
const NB_LIGNES = 5, NB_COLS = 9;
const DIRECTIONS: Pos2[] = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const COULEURS = {
  fond: "#0D0D0D",
  carte: "#181818",
  ligne: "#252525",
  j1: "#52B852",
  j2: "#D97B3A",
  surbrillance: "#FFF",
  eteint: "#444",
  texte: "#DDD",
};

// ─── Logique du plateau ───────────────────────────────────────────────────────

/** Calcule l'index linéaire d'une case à partir de sa ligne et colonne */
const index = (l: number, c: number) => l * NB_COLS + c;

/** Vérifie si une position est dans les limites du plateau */
const estDansPlateau = (l: number, c: number) => l >= 0 && l < NB_LIGNES && c >= 0 && c < NB_COLS;

/** Compte le nombre de pièces d'un joueur sur le plateau */
const compterPieces = (plateau: Plateau, joueur: number) =>
  plateau.reduce((total, val) => total + (val === joueur ? 1 : 0), 0);

/** Détermine si une diagonale est valide selon la parité de la case */
const diagonaleValide = (l: number, c: number, dl: number, dc: number) =>
  !dl || !dc || (l + c) % 2 === 0;

/** Retourne la liste des voisins accessibles depuis une case */
const voisins = (l: number, c: number) =>
  DIRECTIONS
    .filter(([dl, dc]) => diagonaleValide(l, c, dl, dc) && estDansPlateau(l + dl, c + dc))
    .map(([dl, dc]) => [l + dl, c + dc, dl, dc] as [number, number, number, number]);

/** Calcule les pièces capturables en approche et en retrait lors d'un mouvement */
function obtenirCaptures(plateau: Plateau, ld: number, cd: number, la: number, ca: number) {
  const dl = la - ld, dc = ca - cd;
  const adversaire = plateau[index(ld, cd)] === 1 ? 2 : 1;
  const enApproche: Pos2[] = [], enRetrait: Pos2[] = [];

  // Pièces en approche (dans le sens du mouvement)
  let nl = la + dl, nc = ca + dc;
  while (estDansPlateau(nl, nc) && plateau[index(nl, nc)] === adversaire) {
    enApproche.push([nl, nc]); nl += dl; nc += dc;
  }
  // Pièces en retrait (dans le sens inverse)
  nl = ld - dl; nc = cd - dc;
  while (estDansPlateau(nl, nc) && plateau[index(nl, nc)] === adversaire) {
    enRetrait.push([nl, nc]); nl -= dl; nc -= dc;
  }
  return { enApproche, enRetrait };
}

/** Applique les captures en supprimant les pièces du plateau */
const appliquerCaptures = (plateau: Plateau, captures: Pos2[]) => {
  const nouveau = [...plateau];
  captures.forEach(([l, c]) => nouveau[index(l, c)] = 0);
  return nouveau;
};

/** Vérifie si un joueur peut effectuer au moins une capture */
function peutCapturer(plateau: Plateau, joueur: number): boolean {
  for (let l = 0; l < NB_LIGNES; l++)
    for (let c = 0; c < NB_COLS; c++)
      if (plateau[index(l, c)] === joueur)
        for (const [nl, nc] of voisins(l, c))
          if (!plateau[index(nl, nc)]) {
            const { enApproche, enRetrait } = obtenirCaptures(plateau, l, c, nl, nc);
            if (enApproche.length || enRetrait.length) return true;
          }
  return false;
}

/** Crée le plateau initial avec les pièces en position de départ */
function creerPlateau(): Plateau {
  const plateau = new Array(NB_LIGNES * NB_COLS).fill(0);
  for (let c = 0; c < NB_COLS; c++) {
    plateau[index(0, c)] = 2;
    plateau[index(1, c)] = 2;
    plateau[index(3, c)] = 1;
    plateau[index(4, c)] = 1;
  }
  // Ligne centrale avec disposition alternée
  [2, 1, 2, 1, 0, 1, 2, 1, 2].forEach((val, c) => plateau[index(2, c)] = val);
  return plateau;
}

/** Génère tous les coups légaux pour un joueur, en tenant compte des multicaptures */
function genererCoups(plateau: Plateau, joueur: number, etatMulti: EtatMulti = null): Coup[] {
  const forceCapturer = peutCapturer(plateau, joueur);
  const pieces: Pos2[] = etatMulti
    ? [etatMulti.piece]
    : plateau.reduce((acc, val, i) =>
        val === joueur ? [...acc, [Math.floor(i / NB_COLS), i % NB_COLS] as Pos2] : acc, [] as Pos2[]);

  const coups: Coup[] = [];
  for (const [ld, cd] of pieces) {
    for (const [nl, nc] of voisins(ld, cd)) {
      if (plateau[index(nl, nc)]) continue;
      if (etatMulti?.visites.some(([a, b]) => a === nl && b === nc)) continue;

      const { enApproche, enRetrait } = obtenirCaptures(plateau, ld, cd, nl, nc);
      const aCapture = enApproche.length || enRetrait.length;
      if ((forceCapturer || etatMulti) && !aCapture) continue;

      const base = [...plateau];
      base[index(nl, nc)] = joueur;
      base[index(ld, cd)] = 0;

      // Si les deux directions de capture sont possibles, on génère deux coups distincts
      if (enApproche.length && enRetrait.length) {
        coups.push({ plateau: appliquerCaptures(base, enApproche), ld, cd, la: nl, ca: nc, captures: enApproche });
        coups.push({ plateau: appliquerCaptures(base, enRetrait),  ld, cd, la: nl, ca: nc, captures: enRetrait });
      } else {
        const captures = enApproche.length ? enApproche : enRetrait;
        coups.push({ plateau: aCapture ? appliquerCaptures(base, captures) : base, ld, cd, la: nl, ca: nc, captures });
      }
    }
  }
  return coups;
}

// ─── Intelligence Artificielle ────────────────────────────────────────────────

/** Évalue la qualité d'une position pour l'IA (score heuristique) */
function evaluerPlateau(plateau: Plateau, ia: number): number {
  const adversaire = ia === 1 ? 2 : 1;
  const mespieces = compterPieces(plateau, ia);
  const sespieces = compterPieces(plateau, adversaire);
  if (!sespieces) return 999;
  if (!mespieces) return -999;

  let score = (mespieces - sespieces) * 10;
  // Bonus de position : les cases centrales valent plus
  for (let l = 0; l < NB_LIGNES; l++)
    for (let c = 0; c < NB_COLS; c++) {
      const poids = Math.max(0, 3 - Math.abs(l - 2) - Math.abs(c - 4) / 2);
      if (plateau[index(l, c)] === ia) score += poids;
      else if (plateau[index(l, c)] === adversaire) score -= poids;
    }
  return score;
}

/** Algorithme alpha-bêta pour explorer l'arbre de jeu en profondeur */
function alphaBeta(
  plateau: Plateau, profondeur: number,
  alpha: number, beta: number,
  maximise: boolean, ia: number, limite: number
): number {
  if (Date.now() > limite || !compterPieces(plateau, 1) || !compterPieces(plateau, 2) || profondeur === 0)
    return evaluerPlateau(plateau, ia);

  const joueur = maximise ? ia : (ia === 1 ? 2 : 1);
  const coups = genererCoups(plateau, joueur).sort((a, z) => z.captures.length - a.captures.length);
  if (!coups.length) return maximise ? -900 : 900;

  let meilleur = maximise ? -Infinity : Infinity;
  for (const coup of coups) {
    // Si multicapture possible, on continue sans changer de joueur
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

    meilleur = maximise ? Math.max(meilleur, valeur) : Math.min(meilleur, valeur);
    if (maximise) alpha = Math.max(alpha, meilleur);
    else          beta  = Math.min(beta, meilleur);
    if (beta <= alpha) break;
  }
  return meilleur;
}

/** Lance le calcul du coup de l'IA de façon asynchrone (via setTimeout) pour ne pas bloquer l'UI */
function calculerCoupIA(plateau: Plateau, ia: number, callback: (coup: Coup | null) => void) {
  setTimeout(() => {
    const coups = genererCoups(plateau, ia).sort((a, z) => z.captures.length - a.captures.length);
    if (!coups.length) { callback(null); return; }

    const limite = Date.now() + 1200;
    let meilleurCoup = coups[0], meilleurScore = -Infinity;
    for (const coup of coups) {
      const score = alphaBeta(coup.plateau, 2, -Infinity, Infinity, false, ia, limite);
      if (score > meilleurScore) { meilleurScore = score; meilleurCoup = coup; }
    }
    callback(meilleurCoup);
  }, 0);
}

// ─── Composant Plateau ────────────────────────────────────────────────────────
const MARGE = 18;

/** Affiche le plateau de jeu avec les pièces, les lignes et les zones cliquables */
function ComposantPlateau({
  plateau, selection, coupsPossibles, taille, appuyer,
}: {
  plateau: Plateau;
  selection: Pos2 | null;
  coupsPossibles: Pos2[];
  taille: number;
  appuyer: (l: number, c: number) => void;
}) {
  const cellule  = (taille - MARGE * 2) / (NB_COLS - 1);
  const rayonPiece = Math.max(7, cellule * 0.36);
  const hauteur  = cellule * (NB_LIGNES - 1) + MARGE * 2;
  const px = (c: number) => MARGE + c * cellule;
  const py = (l: number) => MARGE + l * cellule;
  const zoneTouche = Math.max(36, cellule * 0.9);

  // Génération des lignes du plateau
  const lignes: React.ReactElement[] = [];
  for (let l = 0; l < NB_LIGNES; l++)
    for (let c = 0; c < NB_COLS; c++)
      for (const [dl, dc] of DIRECTIONS) {
        if (dl < 0 || (dl === 0 && dc < 0) || !diagonaleValide(l, c, dl, dc) || !estDansPlateau(l + dl, c + dc)) continue;
        lignes.push(
          <Line key={`${l}${c}${dl}${dc}`}
            x1={px(c)} y1={py(l)} x2={px(c + dc)} y2={py(l + dl)}
            stroke={COULEURS.ligne} strokeWidth={1.5} />
        );
      }

  // Génération des pièces et indicateurs visuels
  const elements: React.ReactElement[] = [];
  for (let l = 0; l < NB_LIGNES; l++)
    for (let c = 0; c < NB_COLS; c++) {
      const valeur = plateau[index(l, c)];
      const x = px(c), y = py(l);
      const estSelectionne  = selection?.[0] === l && selection?.[1] === c;
      const estCoupPossible = coupsPossibles.some(([a, b]) => a === l && b === c);

      if (estSelectionne)
        elements.push(<Circle key={`h${l}${c}`} cx={x} cy={y} r={rayonPiece + 7} fill={COULEURS.surbrillance} fillOpacity={.12} />);

      if (estCoupPossible && !valeur)
        elements.push(<Circle key={`v${l}${c}`} cx={x} cy={y} r={rayonPiece * .42} fill={COULEURS.j1} fillOpacity={.8} />);

      if (valeur) {
        const couleur = valeur === 1 ? COULEURS.j1 : COULEURS.j2;
        elements.push(
          <React.Fragment key={`p${l}${c}`}>
            <Circle cx={x + 1} cy={y + 2} r={rayonPiece} fill="#000" fillOpacity={.35} />
            <Circle cx={x} cy={y} r={rayonPiece} fill={couleur}
              stroke={estSelectionne ? COULEURS.surbrillance : "#0004"}
              strokeWidth={estSelectionne ? 2.5 : 1} />
            <Circle cx={x - rayonPiece * .28} cy={y - rayonPiece * .28} r={rayonPiece * .2} fill="#fff4" />
          </React.Fragment>
        );
      } else if (!estCoupPossible) {
        elements.push(<Circle key={`d${l}${c}`} cx={x} cy={y} r={2.5} fill="#333" />);
      }
    }

  // Zones tactiles transparentes par-dessus le SVG
  const zonesAppui: React.ReactElement[] = [];
  for (let l = 0; l < NB_LIGNES; l++)
    for (let c = 0; c < NB_COLS; c++)
      zonesAppui.push(
        <TouchableOpacity key={`t${l}${c}`} activeOpacity={1} onPress={() => appuyer(l, c)}
          style={{ position: "absolute", left: px(c) - zoneTouche / 2, top: py(l) - zoneTouche / 2, width: zoneTouche, height: zoneTouche }} />
      );

  return (
    <View style={{ width: taille, height: hauteur }}>
      <Svg width={taille} height={hauteur} style={{ position: "absolute" }}>
        {lignes}{elements}
      </Svg>
      {zonesAppui}
    </View>
  );
}

// ─── Application principale ───────────────────────────────────────────────────
export default function App() {
  const { width } = useWindowDimensions();
  const taillePlateau = Math.min(width - 24, 480);

  const [mode,          setMode]          = useState<Mode>("menu");
  const [plateau,       setPlateau]       = useState<Plateau>(creerPlateau);
  const [tourJoueur,    setTourJoueur]    = useState(1);
  const [selection,     setSelection]     = useState<Pos2 | null>(null);
  const [coupsPossibles,setCoupsPossibles]= useState<Pos2[]>([]);
  const [phase,         setPhase]         = useState<Phase>("sel");
  const [etatMulti,     setEtatMulti]     = useState<EtatMulti>(null);
  const [enAttente,     setEnAttente]     = useState<any>(null);
  const [gagnant,       setGagnant]       = useState<number | null>(null);
  const [occupe,        setOccupe]        = useState(false);
  const [scores,        setScores]        = useState([0, 0]);

  // ── Refs "frais" pour éviter les closures périmées dans les callbacks async ──
  const rPlateau    = useRef(plateau);
  const rEtatMulti  = useRef<EtatMulti>(null);
  const rTour       = useRef(1);
  const rMode       = useRef<Mode>("menu");
  const rOccupe     = useRef(false);
  const rGagnant    = useRef<number | null>(null);

  rPlateau.current   = plateau;
  rEtatMulti.current = etatMulti;
  rTour.current      = tourJoueur;
  rMode.current      = mode;
  rOccupe.current    = occupe;
  rGagnant.current   = gagnant;

  // ── Tick IA : forcer le re-déclenchement même en multicapture (tour=2 inchangé) ──
  const [tickIA, setTickIA] = useState(0);

  /** Effet déclenché à chaque changement de tickIA pour lancer le calcul de l'IA */
  useEffect(() => {
    if (rMode.current !== "jcia" || rTour.current !== 2 || rGagnant.current || rOccupe.current) return;
    setOccupe(true);
    calculerCoupIA(rEtatMulti.current?.plateau ?? rPlateau.current, 2, (coup) => {
      setOccupe(false);
      if (!coup) { terminerTour(rEtatMulti.current?.plateau ?? rPlateau.current); return; }
      executerCoup(
        rEtatMulti.current?.plateau ?? rPlateau.current,
        coup.ld, coup.cd, coup.la, coup.ca,
        rEtatMulti.current
      );
    });
  }, [tickIA]);

  // ── Helpers ──────────────────────────────────────────────────────────────────
  const adversaire = (t: number) => t === 1 ? 2 : 1;

  /** Incrémente le tick pour déclencher le tour de l'IA */
  function declencherIA() {
    setTickIA(n => n + 1);
  }

  /** Calcule les destinations valides pour une pièce sélectionnée */
  function destinationsValides(plateau: Plateau, l: number, c: number, em: EtatMulti): Pos2[] {
    const forceCapturer = peutCapturer(plateau, rTour.current);
    return voisins(l, c)
      .filter(([nl, nc]) =>
        !plateau[index(nl, nc)] &&
        !em?.visites.some(([a, b]) => a === nl && b === nc)
      )
      .filter(([nl, nc]) => {
        const { enApproche, enRetrait } = obtenirCaptures(plateau, l, c, nl, nc);
        return (forceCapturer || em) ? (enApproche.length || enRetrait.length) : true;
      })
      .map(([nl, nc]) => [nl, nc] as Pos2);
  }

  // ── Gestion des appuis ────────────────────────────────────────────────────────

  /** Gère le toucher d'une case par le joueur humain */
  function appuyer(l: number, c: number) {
    if (rGagnant.current || rOccupe.current) return;
    if (rMode.current === "jcia" && rTour.current === 2) return;
    const p = rEtatMulti.current?.plateau ?? rPlateau.current;

    // Phase de choix de direction de capture
    if (phase === "choix") {
      const { enApproche, enRetrait, base, la, ca, ld, cd } = enAttente;
      const choix =
        enApproche.some(([a, b]: Pos2) => a === l && b === c) ? enApproche :
        enRetrait.some(([a, b]: Pos2) => a === l && b === c)  ? enRetrait  : null;
      if (!choix) return;
      try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); } catch {}
      finaliser(appliquerCaptures(base, choix), la, ca, ld, cd, choix, null);
      return;
    }

    // Phase de multicapture
    if (phase === "multi") {
      const [pl, pc] = etatMulti!.piece;
      if (coupsPossibles.some(([a, b]) => a === l && b === c)) {
        try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {}
        executerCoup(p, pl, pc, l, c, etatMulti);
      }
      return;
    }

    // Phase de sélection normale
    if (p[index(l, c)] === rTour.current) {
      try { Haptics.selectionAsync(); } catch {}
      setSelection([l, c]);
      setCoupsPossibles(destinationsValides(p, l, c, null));
      return;
    }
    if (selection && coupsPossibles.some(([a, b]) => a === l && b === c)) {
      try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {}
      executerCoup(p, selection[0], selection[1], l, c, null);
      return;
    }
    setSelection(null);
    setCoupsPossibles([]);
  }

  /** Exécute un mouvement et détermine s'il faut choisir la direction de capture */
  function executerCoup(plateau: Plateau, ld: number, cd: number, la: number, ca: number, emPrecedent: EtatMulti) {
    const joueur = rTour.current;
    const base = [...plateau];
    base[index(la, ca)] = joueur;
    base[index(ld, cd)] = 0;

    const { enApproche, enRetrait } = obtenirCaptures(plateau, ld, cd, la, ca);

    // Le joueur humain doit choisir sa direction si les deux sont disponibles
    if (enApproche.length && enRetrait.length && !(rMode.current === "jcia" && joueur === 2)) {
      setPlateau(base);
      setSelection([la, ca]);
      setCoupsPossibles([]);
      setPhase("choix");
      setEnAttente({ enApproche, enRetrait, base, la, ca, ld, cd });
      return;
    }

    // L'IA ou un seul choix : on prend l'approche par défaut si les deux existent
    const captures = enApproche.length ? enApproche : enRetrait;
    finaliser(appliquerCaptures(base, captures), la, ca, ld, cd, captures, emPrecedent);
  }

  /** Finalise un coup, vérifie la victoire et gère la multicapture ou le changement de tour */
  function finaliser(
    nouveauPlateau: Plateau,
    la: number, ca: number,
    ld: number, cd: number,
    captures: Pos2[],
    emPrecedent: EtatMulti
  ) {
    const joueur = rTour.current;
    const adv = adversaire(joueur);

    // Vérifier la victoire
    if (!compterPieces(nouveauPlateau, adv)) {
      setPlateau(nouveauPlateau);
      setGagnant(joueur);
      setScores(s => { const n = [...s]; n[joueur - 1]++; return n; });
      setSelection(null); setCoupsPossibles([]); setEtatMulti(null); setPhase("sel");
      return;
    }

    if (captures.length) {
      try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy); } catch {}

      // Construire l'historique des cases visitées pour la multicapture
      const visites: Pos2[] = emPrecedent
        ? [...emPrecedent.visites, [la, ca]]
        : [[ld, cd], [la, ca]];

      const nouvelEtat: EtatMulti = { piece: [la, ca], visites, plateau: nouveauPlateau };
      const coupsSuivants = genererCoups(nouveauPlateau, joueur, nouvelEtat);

      if (coupsSuivants.length) {
        setPlateau(nouveauPlateau);
        setEtatMulti(nouvelEtat);
        setSelection([la, ca]);
        setCoupsPossibles(coupsSuivants.map(c => [c.la, c.ca]));
        setPhase("multi");

        // Si c'est le tour de l'IA, on déclenche après le render pour avoir les refs à jour
        if (rMode.current === "jcia" && joueur === 2) {
          requestAnimationFrame(() => declencherIA());
        }
        return;
      }
    }
    terminerTour(nouveauPlateau);
  }

  /** Termine le tour du joueur courant et passe la main à l'adversaire */
  function terminerTour(nouveauPlateau: Plateau) {
    const joueur = rTour.current;
    const adv = adversaire(joueur);
    setPlateau(nouveauPlateau);
    setTourJoueur(adv);
    setSelection(null); setCoupsPossibles([]); setEtatMulti(null); setEnAttente(null); setPhase("sel");
    if (rMode.current === "jcia" && adv === 2) {
      requestAnimationFrame(() => declencherIA());
    }
  }

  /** Lance ou relance une partie dans le mode choisi */
  function demarrer(m: Mode) {
    setMode(m); setPlateau(creerPlateau()); setTourJoueur(1);
    setSelection(null); setCoupsPossibles([]); setPhase("sel");
    setEtatMulti(null); setEnAttente(null); setGagnant(null); setOccupe(false); setTickIA(0);
  }

  // ─── Écran Menu ───────────────────────────────────────────────────────────────
  if (mode === "menu") return (
    <SafeAreaView style={st.fond}>
      <StatusBar barStyle="light-content" backgroundColor={COULEURS.fond} />
      <View style={st.centre}>
        <Text style={st.titre}>FANORONA</Text>
        <Text style={st.sousTitre}>jeu traditionnel malgache</Text>
        <View style={st.ligneScores}>
          <Text style={[st.numScore, { color: COULEURS.j1 }]}>{scores[0]}</Text>
          <Text style={st.tiret}>—</Text>
          <Text style={[st.numScore, { color: COULEURS.j2 }]}>{scores[1]}</Text>
        </View>
        <TouchableOpacity style={st.bouton} onPress={() => demarrer("jcj")}>
          <Text style={st.txtBouton}>Joueur  vs  Joueur</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[st.bouton, st.boutonPlein]} onPress={() => demarrer("jcia")}>
          <Text style={[st.txtBouton, { color: COULEURS.fond }]}>Joueur  vs  IA</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setScores([0, 0])}>
          <Text style={st.reinitialiser}>remettre à zéro</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );

  // ─── Écran de Jeu ─────────────────────────────────────────────────────────────
  const libelleGagnant = gagnant === 1 ? "Joueur 1" : mode === "jcia" ? "IA" : "Joueur 2";
  const infoPartie = gagnant         ? `${libelleGagnant} gagne 🏆`
    : occupe                         ? "IA réfléchit…"
    : phase === "choix"              ? "Choisissez la direction"
    : phase === "multi"              ? `J${tourJoueur} — continuer ou passer`
    : `Tour de J${tourJoueur}`;

  return (
    <SafeAreaView style={st.fond}>
      <StatusBar barStyle="light-content" backgroundColor={COULEURS.fond} />

      {/* Barre de navigation */}
      <View style={st.barre}>
        <TouchableOpacity hitSlop={{ top: 12, bottom: 12, left: 16, right: 16 }} onPress={() => demarrer("menu" as Mode)}>
          <Text style={st.retour}>←</Text>
        </TouchableOpacity>
        <Text style={st.titreBarre}>FANORONA</Text>
        <Text style={st.scoresBarre}>
          <Text style={{ color: COULEURS.j1 }}>{scores[0]}</Text>
          <Text style={{ color: COULEURS.eteint }}> – </Text>
          <Text style={{ color: COULEURS.j2 }}>{scores[1]}</Text>
        </Text>
      </View>

      {/* Indicateur de tour */}
      <View style={st.ligneInfo}>
        <View style={[st.point, { backgroundColor: gagnant ? COULEURS.surbrillance : tourJoueur === 1 ? COULEURS.j1 : COULEURS.j2 }]} />
        <Text style={st.txtInfo}>{infoPartie}</Text>
      </View>

      {/* Plateau de jeu */}
      <View style={st.enveloppePlateau}>
        <ComposantPlateau
          plateau={plateau}
          selection={selection}
          coupsPossibles={coupsPossibles}
          taille={taillePlateau}
          appuyer={appuyer}
        />
      </View>

      {/* Cartes joueurs */}
      <View style={st.ligneJoueurs}>
        {([1, 2] as const).map(j => {
          const couleur = j === 1 ? COULEURS.j1 : COULEURS.j2;
          const actif = tourJoueur === j && !gagnant;
          return (
            <View key={j} style={[st.carteJoueur, actif && { borderColor: couleur }]}>
              <View style={[st.pointJoueur, { backgroundColor: couleur }]} />
              <View style={{ flex: 1 }}>
                <Text style={st.nomJoueur}>{j === 1 ? "Joueur 1" : mode === "jcia" ? "IA" : "Joueur 2"}</Text>
                <Text style={[st.compteurPieces, { color: couleur }]}>{compterPieces(plateau, j)}</Text>
              </View>
              {actif && !gagnant && <View style={[st.indicateurActif, { backgroundColor: couleur }]} />}
            </View>
          );
        })}
      </View>

      {/* Boutons de bas de page */}
      <View style={st.piedDePage}>
        <TouchableOpacity style={st.bouton} onPress={() => demarrer(mode)}>
          <Text style={st.txtBouton}>Nouvelle partie</Text>
        </TouchableOpacity>
        {phase === "multi" && !(mode === "jcia" && tourJoueur === 2) && (
          <TouchableOpacity style={[st.bouton, { marginTop: 8 }]} onPress={() => terminerTour(etatMulti!.plateau)}>
            <Text style={st.txtBouton}>Terminer le tour</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const st = StyleSheet.create({
  fond:             { flex: 1, backgroundColor: COULEURS.fond },
  centre:           { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 24 },
  titre:            { fontSize: 32, fontWeight: "900", color: COULEURS.surbrillance, letterSpacing: 6 },
  sousTitre:        { fontSize: 11, color: COULEURS.eteint, letterSpacing: 2, marginTop: 4, marginBottom: 24 },
  ligneScores:      { flexDirection: "row", alignItems: "center", gap: 18, marginBottom: 32 },
  numScore:         { fontSize: 30, fontWeight: "900" },
  tiret:            { fontSize: 18, color: COULEURS.eteint },
  bouton:           { width: 220, paddingVertical: 12, borderRadius: 6, borderWidth: 1, borderColor: "#282828", alignItems: "center", marginTop: 10 },
  boutonPlein:      { backgroundColor: COULEURS.surbrillance, borderColor: COULEURS.surbrillance },
  txtBouton:        { color: COULEURS.texte, fontWeight: "700", fontSize: 13, letterSpacing: .5 },
  reinitialiser:    { color: COULEURS.eteint, fontSize: 11, marginTop: 18, textDecorationLine: "underline" },
  barre:            { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COULEURS.ligne },
  retour:           { fontSize: 20, color: COULEURS.surbrillance, fontWeight: "900" },
  titreBarre:       { fontSize: 13, fontWeight: "900", color: COULEURS.surbrillance, letterSpacing: 4 },
  scoresBarre:      { fontSize: 15, fontWeight: "700" },
  ligneInfo:        { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 16, paddingVertical: 8 },
  point:            { width: 7, height: 7, borderRadius: 4 },
  txtInfo:          { fontSize: 13, color: COULEURS.texte, fontWeight: "600" },
  enveloppePlateau: { alignSelf: "center", marginHorizontal: 12, marginBottom: 12 },
  ligneJoueurs:     { flexDirection: "row", gap: 10, paddingHorizontal: 12, marginBottom: 10 },
  carteJoueur:      { flex: 1, flexDirection: "row", alignItems: "center", gap: 8, padding: 11, backgroundColor: COULEURS.carte, borderRadius: 8, borderWidth: 1, borderColor: "#1A1A1A" },
  pointJoueur:      { width: 9, height: 9, borderRadius: 5 },
  nomJoueur:        { fontSize: 11, color: COULEURS.texte, fontWeight: "700" },
  compteurPieces:   { fontSize: 13, fontWeight: "900", marginTop: 1 },
  indicateurActif:  { width: 6, height: 6, borderRadius: 3 },
  piedDePage:       { alignItems: "center", paddingBottom: 6 },
});
