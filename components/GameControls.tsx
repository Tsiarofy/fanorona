import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';

import { COULEURS } from '../game/constants';
import { Mode, Phase } from '../game/types';

interface GameControlsProps {
  mode: Mode;
  phase: Phase;
  onNewGame: () => void;
  onPassTurn: () => void;       
}

export default function GameControls({
  mode,
  phase,
  onNewGame,
  onPassTurn,
}: GameControlsProps) {
  const showPassButton = phase === 'multi' && !(mode === 'jcia' &&  true);

  return (
    <View style={styles.piedDePage}>
      <TouchableOpacity style={styles.bouton} onPress={onNewGame}>
        <Text style={styles.txtBouton}>Nouvelle partie</Text>
      </TouchableOpacity>

      {showPassButton && (
        <TouchableOpacity
          style={[styles.bouton, styles.boutonSecondaire]}
          onPress={onPassTurn}
        >
          <Text style={styles.txtBouton}>Terminer le tour</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  piedDePage: {
    alignItems: 'center',
    paddingBottom: 12,
    paddingHorizontal: 16,
    width: '100%',
  },
  bouton: {
    width: '80%',
    maxWidth: 280,
    paddingVertical: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333',
    alignItems: 'center',
    backgroundColor: COULEURS.carte,
    marginBottom: 12,
  },
  boutonSecondaire: {
    backgroundColor: '#2a2a2a',
    borderColor: COULEURS.eteint,
  },
  txtBouton: {
    color: COULEURS.texte,
    fontWeight: '700',
    fontSize: 15,
    letterSpacing: 0.5,
  },
});