import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import Svg, { Line, Circle } from 'react-native-svg';

import { NB_LIGNES, NB_COLS, COULEURS, MARGE,DIRECTIONS } from '../game/constants';
import { Plateau, Pos2 } from '../game/types';
import { diagonaleValide, estDansPlateau, index } from '../game/boardUtils';



interface BoardProps {
  plateau: Plateau;
  selection: Pos2 | null;
  coupsPossibles: Pos2[];
  taille: number;
  onPress: (l: number, c: number) => void;
}

export default function Board({
  plateau,
  selection,
  coupsPossibles,
  taille,
  onPress,
}: BoardProps) {
  const cellule = (taille - MARGE * 2) / (NB_COLS - 1);
  const rayonPiece = Math.max(7, cellule * 0.36);
  const hauteur = cellule * (NB_LIGNES - 1) + MARGE * 2;

  const px = (c: number) => MARGE + c * cellule;
  const py = (l: number) => MARGE + l * cellule;
  const zoneTouche = Math.max(36, cellule * 0.9);

  // Lignes du plateau
  const lignes: React.JSX.Element[] = [];
  for (let l = 0; l < NB_LIGNES; l++) {
    for (let c = 0; c < NB_COLS; c++) {
      for (const [dl, dc] of DIRECTIONS) {
        if (dl < 0 || (dl === 0 && dc < 0) || !estDansPlateau(l + dl, c + dc)) continue;
        if (!diagonaleValide(l, c, dl, dc)) continue;

        lignes.push(
          <Line
            key={`${l}-${c}-${dl}-${dc}`}
            x1={px(c)}
            y1={py(l)}
            x2={px(c + dc)}
            y2={py(l + dl)}
            stroke={COULEURS.ligne}
            strokeWidth={1.5}
          />
        );
      }
    }
  }

  // Pièces + surbrillances + indicateurs vides
  const elements: React.JSX.Element[] = [];
  for (let l = 0; l < NB_LIGNES; l++) {
    for (let c = 0; c < NB_COLS; c++) {
      const valeur = plateau[index(l, c)];
      const x = px(c);
      const y = py(l);
      const estSelectionne = selection?.[0] === l && selection?.[1] === c;
      const estCoupPossible = coupsPossibles.some(([a, b]) => a === l && b === c);

      if (estSelectionne) {
        elements.push(
          <Circle
            key={`highlight-${l}-${c}`}
            cx={x}
            cy={y}
            r={rayonPiece + 7}
            fill={COULEURS.surbrillance}
            fillOpacity={0.12}
          />
        );
      }

      if (estCoupPossible && valeur === 0) {
        elements.push(
          <Circle
            key={`possible-${l}-${c}`}
            cx={x}
            cy={y}
            r={rayonPiece * 0.42}
            fill={COULEURS.j1}
            fillOpacity={0.8}
          />
        );
      }

      if (valeur !== 0) {
        const couleur = valeur === 1 ? COULEURS.j1 : COULEURS.j2;
        elements.push(
          <React.Fragment key={`piece-${l}-${c}`}>
            <Circle cx={x + 1} cy={y + 2} r={rayonPiece} fill="#000" fillOpacity={0.35} />
            <Circle
              cx={x}
              cy={y}
              r={rayonPiece}
              fill={couleur}
              stroke={estSelectionne ? COULEURS.surbrillance : '#0004'}
              strokeWidth={estSelectionne ? 2.5 : 1}
            />
            <Circle
              cx={x - rayonPiece * 0.28}
              cy={y - rayonPiece * 0.28}
              r={rayonPiece * 0.2}
              fill="#fff4"
            />
          </React.Fragment>
        );
      } else if (!estCoupPossible) {
        elements.push(
          <Circle key={`dot-${l}-${c}`} cx={x} cy={y} r={2.5} fill="#333" />
        );
      }
    }
  }

  // Zones tactiles
  const zones: React.JSX.Element[] = [];
  for (let l = 0; l < NB_LIGNES; l++) {
    for (let c = 0; c < NB_COLS; c++) {
      zones.push(
        <TouchableOpacity
          key={`touch-${l}-${c}`}
          activeOpacity={1}
          onPress={() => onPress(l, c)}
          style={{
            position: 'absolute',
            left: px(c) - zoneTouche / 2,
            top: py(l) - zoneTouche / 2,
            width: zoneTouche,
            height: zoneTouche,
          }}
        />
      );
    }
  }

  return (
    <View style={{ width: taille, height: hauteur }}>
      <Svg width={taille} height={hauteur} style={StyleSheet.absoluteFill}>
        {lignes}
        {elements}
      </Svg>
      {zones}
    </View>
  );
}