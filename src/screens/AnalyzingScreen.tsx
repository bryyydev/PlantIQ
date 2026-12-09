import { useEffect, useRef, useState } from 'react';
import { BackHandler, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { CircleCheck, Circle, LoaderCircle } from 'lucide-react-native';
import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { ScanSweep, ViewfinderCorners } from '@/components/Viewfinder';
import { ROUTES } from '@/navigation/routes';
import { analyzeAndSave } from '@/services/scanService';
import { useHistoryStore } from '@/store/useHistoryStore';
import { useScanStore } from '@/store/useScanStore';
import { colors, radius, space } from '@/theme';

type Step = 'prepare' | 'infer' | 'save';
const STEPS: { key: Step; label: string }[] = [
  { key: 'prepare', label: 'Image resized and normalized' },
  { key: 'infer', label: 'Running TensorFlow Lite model' },
  { key: 'save', label: 'Saving to scan history' },
];

/** Keeps the animation visible long enough to read, without delaying the result much. */
const MIN_VISIBLE_MS = 1100;
/** Inference normally takes well under a second. After this long, offer a way out. */
const SLOW_ANALYSIS_MS = 30_000;

export default function AnalyzingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const draft = useScanStore((s) => s.draft);
  const prepared = useScanStore((s) => s.prepared);
  const reset = useScanStore((s) => s.reset);
  const addToHistory = useHistoryStore((s) => s.add);
  const [step, setStep] = useState<Step>('infer');
  const [error, setError] = useState<string | null>(null);
  const [slow, setSlow] = useState(false);
  const started = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    const timer = setTimeout(() => setSlow(true), SLOW_ANALYSIS_MS);
    return () => {
      mounted.current = false;
      clearTimeout(timer);
    };
  }, []);

  // Block hardware back while inference is running, so a half-finished result is never
  // shown. Once the analysis is unusually slow, leaving is allowed again.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => !error && !slow);
    return () => sub.remove();
  }, [error, slow]);

  useEffect(() => {
    if (started.current) return;
    if (!draft || !prepared) {
      router.replace(ROUTES.home);
      return;
    }
    started.current = true;
    const t0 = Date.now();
    (async () => {
      try {
        setStep('infer');
        const { record } = await analyzeAndSave({
          sourceUri: draft.uri,
          source: draft.source,
          tensor: prepared.tensor,
          quality: prepared.quality,
          preprocessMs: prepared.preprocessMs,
        });
        setStep('save');
        addToHistory(record);
        const wait = Math.max(0, MIN_VISIBLE_MS - (Date.now() - t0));
        setTimeout(() => {
          // If the farmer already left (slow analysis), the result is still saved in history.
          if (!mounted.current) return;
          reset();
          router.replace({ pathname: '/scan/result', params: { id: record.id } });
        }, wait);
      } catch (e) {
        setError((e as Error).message);
      }
    })();
  }, [draft, prepared, router, addToHistory, reset]);

  const size = Math.min(width - space.xxl * 2, 320);
  const order: Step[] = ['prepare', 'infer', 'save'];
  const current = order.indexOf(step);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + space.xxl, paddingBottom: insets.bottom + space.xl }]}>
      <StatusBar style="light" />
      <Animated.View entering={FadeIn.duration(300)} style={[styles.frame, { width: size, height: size }]}>
        {draft ? <Image source={{ uri: draft.uri }} style={StyleSheet.absoluteFill} contentFit="cover" /> : null}
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(18,53,36,0.25)' }]} />
        <ScanSweep height={size} active={!error} />
        <ViewfinderCorners inset={space.sm} color={colors.sprout} length={34} thickness={4} radius={18} />
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(150)} style={styles.textBlock}>
        <Text variant="heading" color={colors.white} align="center" accessibilityLiveRegion="polite">
          {error ? 'Analysis failed' : 'Analyzing leaf'}
        </Text>
        <Text variant="body" color="rgba(255,255,255,0.7)" align="center">
          {error ? error : 'Running on this phone. No internet needed.'}
        </Text>
      </Animated.View>

      {error ? (
        <View style={styles.actions}>
          <Button label="Try again" variant="light" size="lg" fullWidth onPress={() => router.replace(ROUTES.preview)} />
          <Button label="Back to home" variant="ghost" fullWidth onPress={() => router.dismissTo(ROUTES.home)} style={{ borderColor: 'rgba(255,255,255,0.3)' }} />
        </View>
      ) : (
        <View style={styles.steps}>
          {STEPS.map((s, i) => {
            const done = i < current;
            const active = i === current;
            const Icon = done ? CircleCheck : active ? LoaderCircle : Circle;
            return (
              <View key={s.key} style={styles.stepRow}>
                <Icon size={18} color={done ? colors.sprout : active ? colors.white : 'rgba(255,255,255,0.35)'} strokeWidth={2.4} />
                <Text variant="caption" color={done || active ? colors.white : 'rgba(255,255,255,0.45)'}>
                  {s.label}
                </Text>
              </View>
            );
          })}
          {slow ? (
            <View style={styles.slow}>
              <Text variant="caption" color="rgba(255,255,255,0.8)">
                This is taking longer than usual. You can go back; the result will still be saved to History when it finishes.
              </Text>
              <Button label="Go back" variant="light" size="sm" onPress={() => router.dismissTo(ROUTES.home)} />
            </View>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canopy, alignItems: 'center' },
  frame: { borderRadius: radius.xl, overflow: 'hidden', backgroundColor: colors.forest },
  textBlock: { marginTop: space.xxl, gap: space.xs, paddingHorizontal: space.xl },
  steps: { marginTop: 'auto', alignSelf: 'stretch', marginHorizontal: space.xl, gap: space.sm, padding: space.lg, borderRadius: radius.lg, backgroundColor: 'rgba(255,255,255,0.06)' },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  slow: { gap: space.sm, marginTop: space.xs, alignItems: 'flex-start' },
  actions: { marginTop: 'auto', alignSelf: 'stretch', paddingHorizontal: space.xl, gap: space.sm },
});
