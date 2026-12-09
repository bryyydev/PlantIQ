import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useIsFocused } from 'expo-router/react-navigation';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Camera as CameraIcon, Flashlight, FlashlightOff, ImageUp, X } from 'lucide-react-native';
import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { ViewfinderCorners } from '@/components/Viewfinder';
import { useGalleryPick } from '@/hooks/useGalleryPick';
import { ROUTES } from '@/navigation/routes';
import { captureFromCamera } from '@/services/camera/imageSource';
import { useScanStore } from '@/store/useScanStore';
import { colors, radius, space } from '@/theme';

/**
 * Live camera. The preview is shown at the sensor's 4:3 ratio and the bright
 * square marks the exact center crop that preprocessing sends to the model.
 */
export default function CameraScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isFocused = useIsFocused();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [ready, setReady] = useState(false);
  const [torch, setTorch] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const setDraft = useScanStore((s) => s.setDraft);
  const { pick, busy } = useGalleryPick({ replace: true });

  const previewHeight = (width * 4) / 3;
  const squareTop = (previewHeight - width) / 2;

  const capture = async () => {
    if (!cameraRef.current || !ready || capturing) return;
    setCapturing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    try {
      const img = await captureFromCamera(cameraRef.current);
      if (img) {
        setDraft({ ...img, source: 'camera' });
        router.replace(ROUTES.preview);
      }
    } catch (e) {
      Alert.alert('Could not take photo', (e as Error).message);
    } finally {
      setCapturing(false);
    }
  };

  if (!permission) {
    return (
      <View style={[styles.screen, styles.center]}>
        <ActivityIndicator color={colors.white} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={[styles.screen, styles.center, { paddingHorizontal: space.xl }]}>
        <StatusBar style="light" />
        <View style={styles.permIcon}>
          <CameraIcon size={32} color={colors.sprout} />
        </View>
        <Text variant="heading" color={colors.white} align="center">
          Camera access needed
        </Text>
        <Text variant="body" color="rgba(255,255,255,0.7)" align="center" style={{ marginTop: space.xs, marginBottom: space.xl }}>
          PlantIQ uses the camera to photograph leaves. Photos are analyzed on this phone and never uploaded.
        </Text>
        {permission.canAskAgain ? (
          <Button label="Allow camera" variant="light" size="lg" onPress={requestPermission} />
        ) : (
          <Button label="Open settings" variant="light" size="lg" onPress={() => Linking.openSettings()} />
        )}
        <Button label="Choose from gallery instead" variant="ghost" onPress={pick} style={{ marginTop: space.sm, borderColor: 'transparent' }} />
        <Pressable onPress={() => router.back()} style={[styles.close, { top: insets.top + space.sm }]} accessibilityLabel="Close camera">
          <X size={22} color={colors.white} />
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <View style={[styles.topBar, { paddingTop: insets.top + space.xs }]}>
        <Pressable onPress={() => router.back()} style={styles.roundBtn} accessibilityRole="button" accessibilityLabel="Close camera">
          <X size={22} color={colors.white} />
        </Pressable>
        <Text variant="bodyStrong" color={colors.white}>
          Scan a leaf
        </Text>
        <Pressable
          onPress={() => setTorch((t) => !t)}
          style={[styles.roundBtn, torch && { backgroundColor: colors.sprout }]}
          accessibilityRole="switch"
          accessibilityState={{ checked: torch }}
          accessibilityLabel="Flashlight"
        >
          {torch ? <Flashlight size={20} color={colors.canopy} /> : <FlashlightOff size={20} color={colors.white} />}
        </Pressable>
      </View>

      <View style={{ width, height: previewHeight }}>
        {isFocused ? (
          <CameraView
            ref={cameraRef}
            style={StyleSheet.absoluteFill}
            facing="back"
            ratio="4:3"
            enableTorch={torch}
            animateShutter
            onCameraReady={() => setReady(true)}
            onMountError={(e) => Alert.alert('Camera unavailable', e.message)}
          />
        ) : null}
        {/* Dim everything outside the square the model will see. */}
        <View pointerEvents="none" style={[styles.shade, { top: 0, height: squareTop }]} />
        <View pointerEvents="none" style={[styles.shade, { bottom: 0, height: squareTop }]} />
        <View pointerEvents="none" style={{ position: 'absolute', top: squareTop, left: 0, width, height: width }}>
          <ViewfinderCorners inset={space.lg} color={colors.sprout} length={40} thickness={4} radius={20} />
        </View>
        <View pointerEvents="none" style={[styles.hint, { top: squareTop - 40 }]}>
          <Text variant="caption" color={colors.white} align="center">
            Fill the square with one leaf
          </Text>
        </View>
      </View>

      <View style={[styles.controls, { paddingBottom: insets.bottom + space.lg }]}>
        <Pressable onPress={pick} disabled={busy} style={styles.sideBtn} accessibilityRole="button" accessibilityLabel="Choose from gallery">
          <ImageUp size={24} color={colors.white} />
          <Text variant="micro" color="rgba(255,255,255,0.8)">
            Gallery
          </Text>
        </Pressable>
        <Pressable
          onPress={capture}
          disabled={!ready || capturing}
          accessibilityRole="button"
          accessibilityLabel="Take photo"
          style={({ pressed }) => [styles.shutter, (pressed || capturing) && { transform: [{ scale: 0.92 }] }, !ready && { opacity: 0.5 }]}
        >
          <View style={styles.shutterInner}>{capturing ? <ActivityIndicator color={colors.forest} /> : null}</View>
        </Pressable>
        <View style={styles.sideBtn}>
          <Text variant="micro" color="rgba(255,255,255,0.6)" align="center">
            Daylight works best
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#07140D' },
  center: { alignItems: 'center', justifyContent: 'center' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.lg,
    paddingBottom: space.sm,
  },
  roundBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shade: { position: 'absolute', left: 0, right: 0, backgroundColor: 'rgba(7,20,13,0.55)' },
  hint: { position: 'absolute', left: 0, right: 0 },
  controls: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: space.lg,
  },
  sideBtn: { width: 76, alignItems: 'center', gap: 4 },
  shutter: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  permIcon: {
    width: 72,
    height: 72,
    borderRadius: radius.xl,
    backgroundColor: 'rgba(181,219,124,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.lg,
  },
  close: {
    position: 'absolute',
    left: space.lg,
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
