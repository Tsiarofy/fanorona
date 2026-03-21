import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { COULEURS } from '@/game/constants';
import { Mode } from '@/game/types';
import { useGame } from './GameContext';

export default function MenuScreen() {
  const { scores, setScores, setMode } = useGame();

  const handleStartGame = (mode: Mode) => {
    setMode(mode);
    router.push('/GameScreen');
  };

  const handleResetScores = () => {
    setScores([0, 0]);
  };

  return (
    <SafeAreaView style={styles.fond}>
      <StatusBar barStyle="light-content" backgroundColor={COULEURS.fond} />

      <View style={styles.centre}>
        <Text style={styles.titre}>FANORONA</Text>
        <Text style={styles.sousTitre}>jeu traditionnel malgache</Text>

        <View style={styles.ligneScores}>
          <Text style={[styles.numScore, { color: COULEURS.j1 }]}>{scores[0]}</Text>
          <Text style={styles.tiret}> — </Text>
          <Text style={[styles.numScore, { color: COULEURS.j2 }]}>{scores[1]}</Text>
        </View>

        <TouchableOpacity
          style={styles.bouton}
          onPress={() => handleStartGame('jcj')}
        >
          <Text style={styles.txtBouton}>Joueur vs Joueur</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.bouton, styles.boutonPlein]}
          onPress={() => handleStartGame('jcia')}
        >
          <Text style={[styles.txtBouton, { color: COULEURS.fond }]}>
            Joueur vs IA
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={handleResetScores}>
          <Text style={styles.reinitialiser}>remettre les scores à zéro</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fond: { flex: 1, backgroundColor: COULEURS.fond },
  centre: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  titre: {
    fontSize: 32,
    fontWeight: '900',
    color: COULEURS.surbrillance,
    letterSpacing: 6,
  },
  sousTitre: {
    fontSize: 11,
    color: COULEURS.eteint,
    letterSpacing: 2,
    marginTop: 4,
    marginBottom: 24,
  },
  ligneScores: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    marginBottom: 32,
  },
  numScore: { fontSize: 30, fontWeight: '900' },
  tiret: { fontSize: 18, color: COULEURS.eteint },
  bouton: {
    width: 220,
    paddingVertical: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#282828',
    alignItems: 'center',
    marginTop: 10,
  },
  boutonPlein: {
    backgroundColor: COULEURS.surbrillance,
    borderColor: COULEURS.surbrillance,
  },
  txtBouton: {
    color: COULEURS.texte,
    fontWeight: '700',
    fontSize: 13,
    letterSpacing: 0.5,
  },
  reinitialiser: {
    color: COULEURS.eteint,
    fontSize: 11,
    marginTop: 18,
    textDecorationLine: 'underline',
  },
});
