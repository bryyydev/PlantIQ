import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { LogoMark } from '@/components/Logo';
import { Text } from '@/components/Text';
import { ROUTES } from '@/navigation/routes';
import { settingsStorage } from '@/services/storage/settingsStorage';
import { useModelStore } from '@/store/useModelStore';
import { colors, space } from '@/theme';

const MIN_SPLASH_MS = 1300;

/**
 * Branded launch screen. It matches the native splash color so the hand-off is
 * seamless, and stays up while the TFLite model loads into memory.
 */
export default function SplashScreen() {
  const router = useRouter();
  const status = useModelStore((s) => s.status);
  const warmUp = useModelStore((s) => s.warmUp);
  const startedAt = useRef(0);
  const navigated = useRef(false);

  useEffect(() => {
    startedAt.current = Date.now();
    warmUp();
  }, [warmUp]);

  useEffect(() => {
    if (navigated.current || (status !== 'ready' && status !== 'error')) return;
    const wait = Math.max(0, MIN_SPLASH_MS - (Date.now() - startedAt.current));
    const t = setTimeout(() => {
      navigated.current = true;
      router.replace(settingsStorage.isOnboardingDone() ? ROUTES.home : ROUTES.onboarding);
    }, wait);
    return () => clearTimeout(t);
  }, [status, router]);

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <Animated.View entering={ZoomIn.duration(500).springify().damping(14)}>
        <LogoMark size={96} background={colors.forest} bracket={colors.white} leaf={colors.sprout} />
      </Animated.View>
      <Animated.View entering={FadeInDown.duration(500).delay(200)} style={styles.text}>
        <Text variant="display" color={colors.white} align="center">
          PlantIQ
        </Text>
        <Text variant="body" color="rgba(255,255,255,0.75)" align="center">
          Plant disease detection, on your phone
        </Text>
      </Animated.View>
      <Animated.View entering={FadeIn.delay(700)} style={styles.footer}>
        <Text variant="caption" color="rgba(255,255,255,0.6)" align="center">
          {status === 'error' ? 'Model failed to load. Details in Settings.' : 'Loading on-device model…'}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.forest, alignItems: 'center', justifyContent: 'center' },
  text: { marginTop: space.lg, gap: space.xxs },
  footer: { position: 'absolute', bottom: 56, left: 0, right: 0 },
});
