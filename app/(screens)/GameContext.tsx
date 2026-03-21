import React, { createContext, useContext, useState } from 'react';
import { Mode } from '@/game/types';

interface GameContextType {
  scores: [number, number];
  setScores: (scores: [number, number]) => void;
  mode: Mode | null;
  setMode: (mode: Mode) => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [scores, setScores] = useState<[number, number]>([0, 0]);
  const [mode, setMode] = useState<Mode | null>(null);

  return (
    <GameContext.Provider value={{ scores, setScores, mode, setMode }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within GameProvider');
  }
  return context;
}
