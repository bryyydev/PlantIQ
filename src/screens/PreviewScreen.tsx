import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Camera, ImageUp, ScanSearch, TriangleAlert } from 'lucide-react-native';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { Header } from '@/components/Header';
import { QualityChecklist } from '@/components/QualityChecklist';
import { Text } from '@/components/Text';
import { ViewfinderCorners } from '@/components/Viewfinder';
import { useGalleryPick } from '@/hooks/useGalleryPick';
import { ROUTES } from '@/navigation/routes';
import { prepareImageForModel } from '@/services/imageProcessing/preprocess';
import { useScanStore } from '@/store/useScanStore';
import { colors, radius, space } from '@/theme';

/**
 * Shows the selected photo, cropped exactly as the model will see it, and runs the
 * image quality checks before the farmer starts classification.
 */
export default function PreviewScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const draft = useScanStore((s) => s.draft);
  const prepared = useScanStore((s) => s.prepared);
  const setPrepared = useScanStore((s) => s.setPrepared);
  const { pick, busy } = useGalleryPick({ replace: true });
  const [failure, setFailure] = useState<{ uri: string; message: string } | null>(null);
  const error = failure && failure.uri === draft?.uri ? failure.message : null;

  useEffect(() => {
    if (!draft) return;
    let alive = true;
    prepareImageForModel(draft.uri)
      .then((p) => alive && setPrepared({ tensor: p.tensor, quality: p.quality, preprocessMs: p.preprocessMs }))
      .catch((e: Error) => alive && setFailure({ uri: draft.uri, message: e.message }));
    return () => {
      alive = false;
    };
  }, [draft, setPrepared]);

  if (!draft) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top }]}>
        <Header title="Preview" />
        <EmptyState icon={ScanSearch} title="No photo selected" message="Take or choose a leaf photo to analyze." actionLabel="Open camera" onAction={() => router.replace(ROUTES.camera)} />
      </View>
    );
  }

  const size = width - space.lg * 2;
  const quality = prepared?.quality;
  const poor = quality?.level === 'poor';
  const retake = () => (draft.source === 'camera' ? router.replace(ROUTES.camera) : pick());

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <StatusBar style="dark" />
      <Header title="Check your photo" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: 160 + insets.bottom }}>
        <View style={[styles.photo, { width: size, height: size }]}>
          <Image source={{ uri: draft.uri }} style={StyleSheet.absoluteFill} contentFit="cover" accessibilityLabel="Selected leaf photo" />
          <ViewfinderCorners inset={space.md} color="rgba(255,255,255,0.9)" />
        </View>
        <Text variant="caption" color={colors.moss} align="center" style={{ marginTop: space.sm }}>
          The model analyzes this square area at 224 × 224 pixels.
        </Text>

        <View style={styles.panel}>
          <Text variant="subheading" style={{ marginBottom: space.md }}>
            Photo quality
          </Text>
          {error ? (
            <Text variant="body" color={colors.brick}>
              This image could not be processed: {error}
            </Text>
          ) : quality ? (
            <Animated.View entering={FadeIn}>
              <QualityChecklist report={quality} />
              {poor ? (
                <View style={styles.notice}>
                  <TriangleAlert size={18} color={colors.brick} />
                  <Text variant="caption" color={colors.brick} style={{ flex: 1 }}>
                    This photo may give an unreliable result. A retake is recommended.
                  </Text>
                </View>
              ) : null}
            </Animated.View>
          ) : (
            <Text variant="body" color={colors.moss}>
              Checking lighting, focus and framing…
            </Text>
          )}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + space.md }]}>
        <Button
          label={poor ? 'Analyze anyway' : 'Analyze leaf'}
          icon={ScanSearch}
          size="lg"
          fullWidth
          variant={poor ? 'secondary' : 'primary'}
          disabled={!prepared || !!error}
          loading={!prepared && !error}
          onPress={() => router.replace(ROUTES.analyzing)}
        />
        <Button
          label={draft.source === 'camera' ? 'Retake photo' : 'Choose another'}
          icon={draft.source === 'camera' ? Camera : ImageUp}
          variant={poor ? 'primary' : 'ghost'}
          fullWidth
          disabled={busy}
          onPress={retake}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  photo: { borderRadius: radius.xl, overflow: 'hidden', backgroundColor: colors.leafTint, alignSelf: 'center' },
  panel: { marginTop: space.lg, backgroundColor: colors.paper, borderRadius: radius.lg, padding: space.lg },
  notice: {
    flexDirection: 'row',
    gap: space.xs,
    alignItems: 'center',
    marginTop: space.md,
    padding: space.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.brickSoft,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    gap: space.xs,
    backgroundColor: 'rgba(241,245,239,0.97)',
  },
});
