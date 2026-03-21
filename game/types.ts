export type Plateau = number[];

export type Pos2 = [number, number];

export type EtatMulti = {
  piece: Pos2;
  visites: Pos2[];
  plateau: Plateau;
} | null;

export type Coup = {
  plateau: Plateau;
  ld: number;
  cd: number;
  la: number;
  ca: number;
  captures: Pos2[];
};

export type Mode = "menu" | "jcj" | "jcia";
export type Phase = "sel" | "choix" | "multi";