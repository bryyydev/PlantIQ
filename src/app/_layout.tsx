import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { isRunningInExpoGo } from 'expo';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { useHistoryStore } from '@/store/useHistoryStore';
import { colors } from '@/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});
// setOptions is unsupported in Expo Go (it only warns there). isRunningInExpoGo() is the
// same check expo-splash-screen uses internally; Constants.executionEnvironment is not.
if (!isRunningInExpoGo()) {
  SplashScreen.setOptions({ duration: 250, fade: true });
}

export default function RootLayout() {
  // Fonts are bundled with the app (no network); loading only registers them.
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });
  const loadHistory = useHistoryStore((s) => s.load);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hide();
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'slide_from_right',
            contentStyle: { backgroundColor: colors.mist },
          }}
        >
          <Stack.Screen name="index" options={{ animation: 'none' }} />
          <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
          <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
          <Stack.Screen name="scan/camera" options={{ animation: 'slide_from_bottom', contentStyle: { backgroundColor: '#07140D' } }} />
          <Stack.Screen name="scan/preview" />
          <Stack.Screen name="scan/analyzing" options={{ animation: 'fade', gestureEnabled: false, contentStyle: { backgroundColor: colors.canopy } }} />
          <Stack.Screen name="scan/result" options={{ animation: 'fade_from_bottom', gestureEnabled: false }} />
          <Stack.Screen name="history/[id]" />
          <Stack.Screen name="library/[id]" />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
