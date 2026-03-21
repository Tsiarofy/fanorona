// app/_layout.tsx
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,                // pas de header par défaut
          contentStyle: { backgroundColor: '#0D0D0D' },
        }}
      >
        {/* Le groupe (sreens) sera automatiquement inclus */}
      </Stack>
    </>
  );
}