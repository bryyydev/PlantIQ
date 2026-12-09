import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Camera, ChevronRight, ImageUp, Leaf, TriangleAlert } from 'lucide-react-native';
import { Button } from '@/components/Button';
import { LogoMark } from '@/components/Logo';
import { OfflineBadge } from '@/components/OfflineBadge';
import { ScanHistoryItem } from '@/components/ScanHistoryItem';
import { Text } from '@/components/Text';
import { ViewfinderCorners } from '@/components/Viewfinder';
import { DISEASES, DISEASE_COUNT, SUPPORTED_PLANTS } from '@/constants/diseases';
import { MODEL_SPEC } from '@/constants/model';
import { useGalleryPick } from '@/hooks/useGalleryPick';
import { ROUTES } from '@/navigation/routes';
import { useHistoryStore } from '@/store/useHistoryStore';
import { useModelStore } from '@/store/useModelStore';
import { colors, radius, space } from '@/theme';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scans = useHistoryStore((s) => s.scans);
  const modelStatus = useModelStore((s) => s.status);
  const { pick, busy } = useGalleryPick();
  const recent = scans.slice(0, 3);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingTop: insets.top + space.sm, paddingBottom: space.xxxl }}
      showsVerticalScrollIndicator={false}
    >
      <StatusBar style="dark" />
      <View style={styles.topBar}>
        <View style={styles.brand}>
          <LogoMark size={40} />
          <View>
            <Text variant="caption" color={colors.moss}>
              {greeting()}
            </Text>
            <Text variant="subheading" color={colors.canopy}>
              PlantIQ
            </Text>
          </View>
        </View>
        <OfflineBadge />
      </View>

      <Animated.View entering={FadeInDown.duration(500)} style={styles.hero}>
        <ViewfinderCorners inset={space.md} color="rgba(181,219,124,0.55)" length={26} />
        <View style={styles.heroInner}>
          <Text variant="title" color={colors.white}>
            Check a leaf for disease
          </Text>
          <Text variant="body" color="rgba(255,255,255,0.78)" style={styles.heroBody}>
            Results in about a second, even with no signal.
          </Text>
          <View style={styles.heroActions}>
            <Button label="Take photo" icon={Camera} variant="light" size="lg" onPress={() => router.push(ROUTES.camera)} style={{ flex: 1 }} />
            <Pressable
              onPress={pick}
              disabled={busy}
              accessibilityRole="button"
              accessibilityLabel="Upload from gallery"
              style={({ pressed }) => [styles.uploadBtn, pressed && { opacity: 0.7 }]}
            >
              <ImageUp size={24} color={colors.white} strokeWidth={2.2} />
            </Pressable>
          </View>
        </View>
      </Animated.View>

      {modelStatus === 'error' ? (
        <Pressable onPress={() => router.push(ROUTES.settings)} style={styles.modelError}>
          <TriangleAlert size={18} color={colors.brick} />
          <Text variant="caption" color={colors.brick} style={{ flex: 1 }}>
            The disease model could not be loaded. Open Settings for details.
          </Text>
        </Pressable>
      ) : null}

      <View style={styles.sectionHead}>
        <Text variant="subheading">Recent scans</Text>
        {scans.length > 0 ? (
          <Pressable onPress={() => router.push(ROUTES.history)} hitSlop={8} accessibilityRole="link">
            <Text variant="caption" color={colors.forest}>
              See all {scans.length}
            </Text>
          </Pressable>
        ) : null}
      </View>
      <View style={styles.sheet}>
        {recent.length === 0 ? (
          <View style={styles.emptyRecent}>
            <Leaf size={22} color={colors.forest} />
            <Text variant="caption" color={colors.moss} style={{ flex: 1 }}>
              Your scans will appear here. They are saved on this phone only.
            </Text>
          </View>
        ) : (
          recent.map((s, i) => (
            <ScanHistoryItem
              key={s.id}
              scan={s}
              last={i === recent.length - 1}
              onPress={() => router.push({ pathname: '/history/[id]', params: { id: s.id } })}
            />
          ))
        )}
      </View>

      <View style={styles.sectionHead}>
        <Text variant="subheading">Browse by crop</Text>
        <Pressable onPress={() => router.push(ROUTES.library)} hitSlop={8} accessibilityRole="link">
          <Text variant="caption" color={colors.forest}>
            Disease library
          </Text>
        </Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.crops}>
        {SUPPORTED_PLANTS.map((plant) => {
          const n = DISEASES.filter((d) => d.plant === plant && !d.isHealthy).length;
          return (
            <Pressable
              key={plant}
              onPress={() => router.push({ pathname: '/library', params: { plant } })}
              accessibilityRole="button"
              accessibilityLabel={`${plant}, ${n} diseases`}
              style={({ pressed }) => [styles.crop, pressed && { backgroundColor: colors.sproutSoft }]}
            >
              <Text variant="bodyStrong" color={colors.canopy}>
                {plant}
              </Text>
              <Text variant="micro" color={colors.moss}>
                {n === 0 ? 'Healthy check' : `${n} disease${n > 1 ? 's' : ''}`}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Pressable onPress={() => router.push(ROUTES.settings)} style={styles.modelNote} accessibilityRole="button">
        <View style={{ flex: 1 }}>
          <Text variant="bodyStrong" color={colors.canopy}>
            Works offline
          </Text>
          <Text variant="caption" color={colors.moss}>
            A {MODEL_SPEC.numClasses}-class MobileNetV2 model covering {DISEASE_COUNT} diseases runs entirely on this phone.
          </Text>
        </View>
        <ChevronRight size={18} color={colors.moss} />
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.lg,
    marginBottom: space.lg,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  hero: {
    marginHorizontal: space.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.forest,
    overflow: 'hidden',
  },
  heroInner: { padding: space.xl, paddingTop: space.xxl },
  heroBody: { marginTop: space.xs, marginBottom: space.xl },
  heroActions: { flexDirection: 'row', gap: space.sm },
  uploadBtn: {
    width: 58,
    height: 58,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  modelError: {
    flexDirection: 'row',
    gap: space.xs,
    alignItems: 'center',
    margin: space.lg,
    marginBottom: 0,
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: colors.brickSoft,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: space.lg,
    marginTop: space.xl,
    marginBottom: space.sm,
  },
  sheet: { marginHorizontal: space.lg, backgroundColor: colors.paper, borderRadius: radius.lg, overflow: 'hidden' },
  emptyRecent: { flexDirection: 'row', alignItems: 'center', gap: space.sm, padding: space.lg },
  crops: { paddingHorizontal: space.lg, gap: space.xs },
  crop: {
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.md,
    backgroundColor: colors.paper,
    minWidth: 110,
  },
  modelNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    marginHorizontal: space.lg,
    marginTop: space.xl,
    padding: space.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
  },
});
