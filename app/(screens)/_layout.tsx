// app/(screens)/_layout.tsx
import { Stack } from 'expo-router';
import { GameProvider } from './GameContext';

export default function ScreensLayout() {
  return (
    <GameProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="MenuScreen" options={{ title: 'Menu' }} />
        <Stack.Screen name="GameScreen" options={{ title: 'Fanorona' }} />
      </Stack>
    </GameProvider>
  );
}
