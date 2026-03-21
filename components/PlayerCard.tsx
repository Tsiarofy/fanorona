import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import { COULEURS } from '../game/constants';
import { Mode, Plateau } from '../game/types';
import { compterPieces } from '../game/boardUtils';

interface PlayerCardProps {
  joueur: 1 | 2;              
  tourJoueur: number;
  gagnant: number | null;
  mode: Mode;
  plateau: Plateau;
}

export default function PlayerCard({
  joueur,
  tourJoueur,
  gagnant,
  mode,
  plateau,
}: PlayerCardProps) {
  const couleur = joueur === 1 ? COULEURS.j1 : COULEURS.j2;
  const estActif = tourJoueur === joueur && gagnant === null;
  const nom = joueur === 1 ? 'Joueur 1' : mode === 'jcia' ? 'IA' : 'Joueur 2';
  const nbPieces = compterPieces(plateau, joueur);

  return (
    <View style={[styles.carte, estActif && { borderColor: couleur }]}>
      <View style={[styles.point, { backgroundColor: couleur }]} />

      <View style={styles.contenu}>
        <Text style={styles.nom}>{nom}</Text>
        <Text style={[styles.compteur, { color: couleur }]}>{nbPieces}</Text>
      </View>

      {estActif && gagnant === null && (
        <View style={[styles.indicateurActif, { backgroundColor: couleur }]} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  carte: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 11,
    backgroundColor: COULEURS.carte,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#1A1A1A',
  },
  point: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  contenu: {
    flex: 1,
  },
  nom: {
    fontSize: 11,
    color: COULEURS.texte,
    fontWeight: '700',
  },
  compteur: {
    fontSize: 13,
    fontWeight: '900',
    marginTop: 1,
  },
  indicateurActif: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});