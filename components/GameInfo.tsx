import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import { COULEURS } from '../game/constants';
import { Mode, Phase } from '../game/types';

interface GameInfoProps {
  tourJoueur: number;
  gagnant: number | null;
  phase: Phase;
  occupe: boolean;           // vrai quand l'IA calcule
  mode: Mode;
}

export default function GameInfo({
  tourJoueur,
  gagnant,
  phase,
  occupe,
  mode,
}: GameInfoProps) {
  const couleurPoint =
    gagnant !== null
      ? COULEURS.surbrillance
      : tourJoueur === 1
        ? COULEURS.j1
        : COULEURS.j2;

  const libelleGagnant =
    gagnant === 1 ? 'Joueur 1' : mode === 'jcia' ? 'IA' : 'Joueur 2';

  let message = '';

  if (gagnant !== null) {
    message = `${libelleGagnant} gagne 🏆`;
  } else if (occupe) {
    message = 'IA réfléchit…';
  } else if (phase === 'choix') {
    message = 'Choisissez la direction';
  } else if (phase === 'multi') {
    message = `J${tourJoueur} — continuer ou passer`;
  } else {
    message = `Tour de J${tourJoueur}`;
  }

  return (
    <View style={styles.conteneur}>
      <View style={[styles.point, { backgroundColor: couleurPoint }]} />
      <Text style={styles.texte}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: COULEURS.fond,
  },
  point: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  texte: {
    fontSize: 13,
    color: COULEURS.texte,
    fontWeight: '600',
  },
});