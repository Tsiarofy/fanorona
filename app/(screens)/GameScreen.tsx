import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  useWindowDimensions,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { creerPlateau } from '@/game/initialBoard';
import { Mode, Phase, Plateau, Pos2, EtatMulti, Coup } from '@/game/types';
import { COULEURS } from '@/game/constants';
import { destinationsValides } from '@/game/legalMoves';
import { appliquerCaptures } from '@/game/moveUtils';
import { calculerCoupIA } from '@/game/ai';
import {
  executerCoup,
  finaliser,
  terminerTour,
} from '@/game/gameLogic';

import Board from '@/components/Board';
import PlayerCard from '@/components/PlayerCard';
import GameInfo from '@/components/GameInfo';
import GameControls from '@/components/GameControls';
import { index } from '@/game/boardUtils';
import { useGame } from './GameContext';

export default function GameScreen() {
  const { scores, setScores, mode } = useGame();
  
  // Si pas de mode sélectionné, retourner au menu
  // if (!mode) {
  //   router.replace('/MenuScreen');
  //   return null;
  // }

  const { width } = useWindowDimensions();
  const taillePlateau = Math.min(width - 24, 480);

  // ── États principaux ────────────────────────────────────────────────────────
  const [plateau, setPlateau] = useState<Plateau>(creerPlateau());
  const [tourJoueur, setTourJoueur] = useState(1);
  const [selection, setSelection] = useState<Pos2 | null>(null);
  const [coupsPossibles, setCoupsPossibles] = useState<Pos2[]>([]);
  const [phase, setPhase] = useState<Phase>('sel');
  const [etatMulti, setEtatMulti] = useState<EtatMulti>(null);
  const [enAttente, setEnAttente] = useState<any>(null); 
  const [gagnant, setGagnant] = useState<number | null>(null);
  const [occupe, setOccupe] = useState(false); // IA en calcul


  const rPlateau = useRef(plateau);
  const rEtatMulti = useRef<EtatMulti>(null);
  const rTour = useRef(tourJoueur);
  const rMode = useRef<Mode>(mode);
  const rGagnant = useRef<number | null>(null);

  useEffect(() => {
    rPlateau.current = plateau;
    rEtatMulti.current = etatMulti;
    rTour.current = tourJoueur;
    rMode.current = mode;
    rGagnant.current = gagnant;
  }, [plateau, etatMulti, tourJoueur, mode, gagnant]);

  const [tickIA, setTickIA] = useState(0);

  useEffect(() => {
    if (mode !== 'jcia' || tourJoueur !== 2 || gagnant || occupe) return;

    setOccupe(true);

    const currentPlateau = etatMulti?.plateau ?? plateau;

    calculerCoupIA(currentPlateau, 2, (coup: Coup | null) => {
      setOccupe(false);
      if (!coup) {
        terminerTour(
          currentPlateau,
          setPlateau,
          setTourJoueur,
          setSelection,
          setCoupsPossibles,
          setEtatMulti,
          setEnAttente,
          setPhase,
          mode,
          () => setTickIA(t => t + 1)
        );
        return;
      }

      executerCoup(
        currentPlateau,
        coup.ld,
        coup.cd,
        coup.la,
        coup.ca,
        etatMulti,
        tourJoueur,
        mode,
        setPlateau,
        setSelection,
        setCoupsPossibles,
        setPhase,
        setEnAttente,
        (np: Plateau, la: number, ca: number, ld: number, cd: number, cap: Pos2[], em: EtatMulti | null) =>
          finaliser(
            np,
            la,
            ca,
            ld,
            cd,
            cap,
            em,
            tourJoueur,
            mode,
            setPlateau,
            setGagnant,
            setScores,
            setEtatMulti,
            setSelection,
            setCoupsPossibles,
            setPhase,
            () => setTickIA(t => t + 1),
            (finalPlateau: Plateau) =>
              terminerTour(
                finalPlateau,
                setPlateau,
                setTourJoueur,
                setSelection,
                setCoupsPossibles,
                setEtatMulti,
                setEnAttente,
                setPhase,
                mode,
                () => setTickIA(t => t + 1)
              )
          )
      );
    });
  }, [tickIA]);

  const appuyer = (l: number, c: number) => {
    if (gagnant || occupe) return;
    if (mode === 'jcia' && tourJoueur === 2) return;

    const currentPlateau = etatMulti?.plateau ?? plateau;

    if (phase === 'choix' && enAttente) {
      const { enApproche, enRetrait, base, la, ca, ld, cd } = enAttente;
      let choix: Pos2[] | null = null;

      if (enApproche.some((pos: Pos2) => pos[0] === l && pos[1] === c)) {
        choix = enApproche;
      } else if (enRetrait.some((pos: Pos2) => pos[0] === l && pos[1] === c)) {
        choix = enRetrait;
      }

      if (choix) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
        const nouveauPlateau = appliquerCaptures(base, choix);
        finaliser(
          nouveauPlateau,
          la,
          ca,
          ld,
          cd,
          choix,
          null,
          tourJoueur,
          mode,
          setPlateau,
          setGagnant,
          setScores,
          setEtatMulti,
          setSelection,
          setCoupsPossibles,
          setPhase,
          () => setTickIA(t => t + 1),
          (finalPlateau: Plateau) =>
            terminerTour(
              finalPlateau,
              setPlateau,
              setTourJoueur,
              setSelection,
              setCoupsPossibles,
              setEtatMulti,
              setEnAttente,
              setPhase,
              mode,
              () => setTickIA(t => t + 1)
            )
        );
        setEnAttente(null);
      }
      return;
    }

    // Phase "multi" : continuer la capture avec la même pièce
    if (phase === 'multi' && etatMulti) {
      const [pl, pc] = etatMulti.piece;
      if (coupsPossibles.some(([al, ac]) => al === l && ac === c)) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        executerCoup(
          currentPlateau,
          pl,
          pc,
          l,
          c,
          etatMulti,
          tourJoueur,
          mode,
          setPlateau,
          setSelection,
          setCoupsPossibles,
          setPhase,
          setEnAttente,
          (np: Plateau, la: number, ca: number, ld: number, cd: number, cap: Pos2[], em: EtatMulti | null) =>
            finaliser(
              np,
              la,
              ca,
              ld,
              cd,
              cap,
              em,
              tourJoueur,
              mode,
              setPlateau,
              setGagnant,
              setScores,
              setEtatMulti,
              setSelection,
              setCoupsPossibles,
              setPhase,
              () => setTickIA(t => t + 1),
              (finalPlateau: Plateau) =>
                terminerTour(
                  finalPlateau,
                  setPlateau,
                  setTourJoueur,
                  setSelection,
                  setCoupsPossibles,
                  setEtatMulti,
                  setEnAttente,
                  setPhase,
                  mode,
                  () => setTickIA(t => t + 1)
                )
            )
        );
      }
      return;
    }

    // Sélection normale ou destination
    if (currentPlateau[index(l, c)] === tourJoueur) {
      Haptics.selectionAsync().catch(() => {});
      setSelection([l, c]);
      setCoupsPossibles(destinationsValides(currentPlateau, l, c, null, tourJoueur));
      return;
    }

    if (selection && coupsPossibles.some(([al, ac]) => al === l && ac === c)) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      executerCoup(
        currentPlateau,
        selection[0],
        selection[1],
        l,
        c,
        null,
        tourJoueur,
        mode,
        setPlateau,
        setSelection,
        setCoupsPossibles,
        setPhase,
        setEnAttente,
        (np: Plateau, la: number, ca: number, ld: number, cd: number, cap: Pos2[], em: EtatMulti | null) =>
          finaliser(
            np,
            la,
            ca,
            ld,
            cd,
            cap,
            em,
            tourJoueur,
            mode,
            setPlateau,
            setGagnant,
            setScores,
            setEtatMulti,
            setSelection,
            setCoupsPossibles,
            setPhase,
            () => setTickIA(t => t + 1),
            (finalPlateau: Plateau) =>
              terminerTour(
                finalPlateau,
                setPlateau,
                setTourJoueur,
                setSelection,
                setCoupsPossibles,
                setEtatMulti,
                setEnAttente,
                setPhase,
                mode,
                () => setTickIA(t => t + 1)
              )
          )
      );
      return;
    }

    // Clique ailleurs → désélection
    setSelection(null);
    setCoupsPossibles([]);
  };

  // ── Reset / nouvelle partie ─────────────────────────────────────────────────
  const resetGame = () => {
    setPlateau(creerPlateau());
    setTourJoueur(1);
    setSelection(null);
    setCoupsPossibles([]);
    setPhase('sel');
    setEtatMulti(null);
    setEnAttente(null);
    setGagnant(null);
    setOccupe(false);
    setTickIA(0);
  };

  // ── Fonction pour retourner au menu 
  const handleBackToMenu = () => {
    router.back();
  };

  // ── Rendu
  const adversaire = tourJoueur === 1 ? 2 : 1;
  const libelleGagnant = gagnant === 1 ? 'Joueur 1' : mode === 'jcia' ? 'IA' : 'Joueur 2';

  const infoPartie = gagnant
    ? `${libelleGagnant} gagne 🏆`
    : occupe
      ? 'IA réfléchit…'
      : phase === 'choix'
        ? 'Choisissez la direction'
        : phase === 'multi'
          ? `J${tourJoueur} — continuer ou passer`
          : `Tour de J${tourJoueur}`;

  return (
    <SafeAreaView style={styles.fond}>
      <StatusBar barStyle="light-content" backgroundColor={COULEURS.fond} />

      {/* Barre supérieure avec retour */}
      <View style={styles.barre}>
        <TouchableOpacity onPress={handleBackToMenu}>
          <Text style={styles.retour}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.titreBarre}>FANORONA</Text>
        <Text style={styles.scoresBarre}>
          <Text style={{ color: COULEURS.j1 }}>{scores[0]}</Text>
          {' – '}
          <Text style={{ color: COULEURS.j2 }}>{scores[1]}</Text>
        </Text>
      </View>

      {/* Info tour */}
      <GameInfo
        tourJoueur={tourJoueur}
        gagnant={gagnant}
        phase={phase}
        occupe={occupe}
        mode={mode!}
      />

      {/* Plateau */}
      <View style={styles.enveloppePlateau}>
        <Board
          plateau={plateau}
          selection={selection}
          coupsPossibles={coupsPossibles}
          taille={taillePlateau}
          onPress={appuyer}
        />
      </View>

      {/* Cartes joueurs */}
      <View style={styles.ligneJoueurs}>
        <PlayerCard
          joueur={1}
          tourJoueur={tourJoueur}
          gagnant={gagnant}
          mode={mode}
          plateau={plateau}
        />
        <PlayerCard
          joueur={2}
          tourJoueur={tourJoueur}
          gagnant={gagnant}
          mode={mode}
          plateau={plateau}
        />
      </View>

      {/* Contrôles bas */}
      <GameControls
        mode={mode}
        phase={phase}
        onNewGame={resetGame}
        onPassTurn={() =>
          etatMulti && terminerTour(
            etatMulti.plateau,
            setPlateau,
            setTourJoueur,
            setSelection,
            setCoupsPossibles,
            setEtatMulti,
            setEnAttente,
            setPhase,
            mode,
            () => setTickIA(t => t + 1)
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fond: { flex: 1, backgroundColor: COULEURS.fond },
  barre: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COULEURS.ligne,
  },
  retour: { fontSize: 20, color: COULEURS.surbrillance, fontWeight: '900' },
  titreBarre: {
    fontSize: 13,
    fontWeight: '900',
    color: COULEURS.surbrillance,
    letterSpacing: 4,
  },
  scoresBarre: { fontSize: 15, fontWeight: '700' },
  enveloppePlateau: { alignSelf: 'center', marginHorizontal: 12, marginVertical: 12 },
  ligneJoueurs: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
});
