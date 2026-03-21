import { NB_LIGNES, NB_COLS, DIRECTIONS } from './constants';

export const index = (l: number, c: number): number => l * NB_COLS + c;

export const estDansPlateau = (l: number, c: number): boolean =>
  l >= 0 && l < NB_LIGNES && c >= 0 && c < NB_COLS;

export const compterPieces = (plateau: number[], joueur: number): number =>
  plateau.reduce((total, val) => total + (val === joueur ? 1 : 0), 0);

export const diagonaleValide = (l: number, c: number, dl: number, dc: number): boolean =>
  !dl || !dc || (l + c) % 2 === 0;

export function voisins(l: number, c: number): [number, number, number, number][] {
  return DIRECTIONS
    .filter(([dl, dc]) => diagonaleValide(l, c, dl, dc) && estDansPlateau(l + dl, c + dc))
    .map(([dl, dc]) => [l + dl, c + dc, dl, dc] as [number, number, number, number]);
}