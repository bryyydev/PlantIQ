import { useCallback, useRef, useState } from 'react';
import { FlatList, StyleSheet, View, useWindowDimensions, type ListViewToken } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { Camera, Cpu, Sprout, type LucideProps } from 'lucide-react-native';
import type { ComponentType } from 'react';
import { Button } from '@/components/Button';
import { LogoMark } from '@/components/Logo';
import { ACTIVITY, ACTIVITY_TITLE, APP_NAME } from '@/constants/app';
import { Text } from '@/components/Text';
import { ViewfinderCorners } from '@/components/Viewfinder';
import { DISEASE_COUNT, SUPPORTED_PLANTS } from '@/constants/diseases';
import { ROUTES } from '@/navigation/routes';
import { settingsStorage } from '@/services/storage/settingsStorage';
import { colors, radius, space } from '@/theme';

interface Slide {
  key: string;
  Icon: ComponentType<LucideProps>;
  title: string;
  body: string;
}

const SLIDES: Slide[] = [
  {
    key: 'capture',
    Icon: Camera,
    title: 'Photograph a leaf',
    body: 'Take a photo or choose one from your gallery. Fill the frame with a single leaf in natural light.',
  },
  {
    key: 'detect',
    Icon: Cpu,
    title: 'AI checks it on your phone',
    body: `A TensorFlow Lite model checks the leaf for ${DISEASE_COUNT} diseases across ${SUPPORTED_PLANTS.length} crops. Your photos never leave the device.`,
  },
  {
    key: 'act',
    Icon: Sprout,
    title: 'Know what to do next',
    body: 'See symptoms, treatment and prevention for each disease, even in the field with no signal.',
  },
];

function Dot({ active }: { active: boolean }) {
  const style = useAnimatedStyle(() => ({
    width: withTiming(active ? 24 : 8),
    backgroundColor: withTiming(active ? colors.forest : colors.line),
  }));
  return <Animated.View style={[styles.dot, style]} />;
}

export default function OnboardingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const listRef = useRef<FlatList<Slide>>(null);
  const isLast = index === SLIDES.length - 1;

  const finish = () => {
    settingsStorage.setOnboardingDone(true);
    router.replace(ROUTES.home);
  };

  const onViewable = useCallback(({ viewableItems }: { viewableItems: ListViewToken[] }) => {
    if (viewableItems[0]?.index != null) setIndex(viewableItems[0].index);
  }, []);

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom + space.lg }]}>
      <StatusBar style="dark" />
      <View style={styles.topRow}>
        <View style={styles.brand}>
          <LogoMark size={32} />
          <View style={{ flex: 1 }}>
            <Text variant="bodyStrong" color={colors.canopy}>
              {APP_NAME}
            </Text>
            <Text variant="micro" color={colors.moss} numberOfLines={2}>
              {ACTIVITY}: {ACTIVITY_TITLE}
            </Text>
          </View>
        </View>
        {!isLast ? <Button label="Skip" variant="ghost" size="sm" onPress={finish} /> : <View style={{ height: 40 }} />}
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        keyExtractor={(s) => s.key}
        onViewableItemsChanged={onViewable}
        viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <View style={styles.art}>
              <ViewfinderCorners color={colors.forest} length={36} thickness={4} radius={18} />
              <View style={styles.artInner}>
                <item.Icon size={64} color={colors.forest} strokeWidth={1.6} />
              </View>
            </View>
            <Text variant="title" align="center" color={colors.canopy}>
              {item.title}
            </Text>
            <Text variant="body" align="center" color={colors.moss} style={styles.body}>
              {item.body}
            </Text>
          </View>
        )}
      />

      <View style={styles.dots}>
        {SLIDES.map((s, i) => (
          <Dot key={s.key} active={i === index} />
        ))}
      </View>
      <View style={styles.actions}>
        <Button
          label={isLast ? 'Get started' : 'Next'}
          size="lg"
          fullWidth
          onPress={() => (isLast ? finish() : listRef.current?.scrollToIndex({ index: index + 1 }))}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.lg, paddingTop: space.xs },
  brand: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.xs },
  slide: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xxl },
  art: { width: 220, height: 220, marginBottom: space.xxl, padding: space.lg },
  artInner: {
    flex: 1,
    borderRadius: radius.xl,
    backgroundColor: colors.sproutSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { marginTop: space.sm, maxWidth: 320 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginBottom: space.lg },
  dot: { height: 8, borderRadius: 4 },
  actions: { paddingHorizontal: space.lg },
});
