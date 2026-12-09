import type { ComponentType, ReactNode } from 'react';
import { useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Constants from 'expo-constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ChevronRight,
  Cpu,
  GraduationCap,
  Database,
  Info,
  Lock,
  RotateCcw,
  Trash2,
  WifiOff,
  type LucideProps,
} from 'lucide-react-native';
import { LogoMark } from '@/components/Logo';
import { Text } from '@/components/Text';
import { ACTIVITY, ACTIVITY_TITLE, APP_NAME, COURSE, INSTITUTION, INSTRUCTOR } from '@/constants/app';
import { DISEASE_COUNT, SUPPORTED_PLANTS } from '@/constants/diseases';
import { MODEL_SPEC } from '@/constants/model';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { ROUTES } from '@/navigation/routes';
import { getScanImagesSize } from '@/services/storage/imageStore';
import { settingsStorage } from '@/services/storage/settingsStorage';
import { getLoadedModelInfo } from '@/services/tensorflow/modelService';
import { useHistoryStore } from '@/store/useHistoryStore';
import { useModelStore } from '@/store/useModelStore';
import { colors, radius, space } from '@/theme';
import { formatBytes } from '@/utils/format';

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ marginTop: space.xl }}>
      <Text variant="caption" color={colors.moss} style={{ marginBottom: space.xs, marginLeft: space.xxs }}>
        {title}
      </Text>
      <View style={styles.group}>{children}</View>
    </View>
  );
}

function Row({
  icon: Icon,
  title,
  detail,
  onPress,
  danger,
  last,
  children,
}: {
  icon: ComponentType<LucideProps>;
  title: string;
  detail?: string;
  onPress?: () => void;
  danger?: boolean;
  last?: boolean;
  children?: ReactNode;
}) {
  const content = (
    <>
      <View style={[styles.rowIcon, danger && { backgroundColor: colors.brickSoft }]}>
        <Icon size={18} color={danger ? colors.brick : colors.forest} strokeWidth={2.2} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="bodyStrong" color={danger ? colors.brick : colors.ink}>
          {title}
        </Text>
        {detail ? (
          <Text variant="caption" color={colors.moss}>
            {detail}
          </Text>
        ) : null}
        {children}
      </View>
      {onPress ? <ChevronRight size={18} color={colors.faint} /> : null}
    </>
  );
  const style = [styles.row, !last && styles.divider];
  return onPress ? (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [...style, pressed && { backgroundColor: colors.mist }]}>
      {content}
    </Pressable>
  ) : (
    <View style={style}>{content}</View>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scans = useHistoryStore((s) => s.scans);
  const clear = useHistoryStore((s) => s.clear);
  const model = useModelStore();
  const { isOffline } = useNetworkStatus();
  const [storageBytes, setStorageBytes] = useState(0);

  useFocusEffect(
    useCallback(() => {
      try {
        setStorageBytes(scans.length > 0 ? getScanImagesSize() : 0);
      } catch {
        setStorageBytes(0);
      }
    }, [scans]),
  );

  const version = Constants.expoConfig?.version ?? '1.0.0';
  const build = Constants.expoConfig?.android?.versionCode;
  const native = useMemo(() => (model.status === 'ready' ? getLoadedModelInfo() : null), [model.status]);
  const fmt = (t?: { dataType: string; shape: number[] }) => (t ? `${t.dataType} [${t.shape.join(', ')}]` : 'Not loaded');

  const confirmClear = () => {
    if (scans.length === 0) {
      Alert.alert('History is empty', 'There are no saved scans to clear.');
      return;
    }
    Alert.alert('Clear scan history?', `All ${scans.length} saved scans and their photos will be deleted from this phone. This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear history',
        style: 'destructive',
        onPress: async () => {
          await clear();
          setStorageBytes(0);
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingTop: insets.top + space.sm, paddingHorizontal: space.lg, paddingBottom: 130 }}
      showsVerticalScrollIndicator={false}
    >
      <StatusBar style="dark" />
      <Text variant="title" color={colors.canopy} accessibilityRole="header">
        Settings
      </Text>

      <View style={styles.about}>
        <LogoMark size={56} />
        <View style={{ flex: 1 }}>
          <Text variant="subheading" color={colors.canopy}>
            {APP_NAME}
          </Text>
          <Text variant="caption" color={colors.moss}>
            On-device plant disease classification
          </Text>
          <Text variant="micro" color={colors.faint} style={{ marginTop: 2 }}>
            Version {version}
            {build ? ` (build ${build})` : ''}
          </Text>
        </View>
      </View>

      <Group title="Offline">
        <Row
          icon={WifiOff}
          title={isOffline ? 'You are offline, and everything still works' : 'Works without internet'}
          detail="Disease detection, the disease library and your scan history all run on this phone. No account or data connection is needed after installation."
          last
        />
      </Group>

      <Group title="AI model">
        <Row
          icon={Cpu}
          title={model.status === 'ready' ? 'Model loaded' : model.status === 'error' ? 'Model failed to load' : 'Loading model…'}
          detail={
            model.status === 'error'
              ? model.error ?? 'Unknown error'
              : `${MODEL_SPEC.name}. Trained on ${MODEL_SPEC.trainingData}. ${DISEASE_COUNT} diseases across ${SUPPORTED_PLANTS.length} crops.`
          }
          last={model.status !== 'ready'}
        />
        {model.status === 'ready' ? (
          <Row icon={Info} title="Tensor details" last>
            <Text variant="caption" color={colors.moss}>
              Input: {fmt(native?.inputs[0])}, RGB scaled to 0–1
            </Text>
            <Text variant="caption" color={colors.moss}>
              Output: {fmt(native?.outputs[0])}, softmax
            </Text>
            <Text variant="caption" color={colors.moss}>
              Runtime: TensorFlow Lite (CPU){model.loadMs ? `, loaded in ${Math.round(model.loadMs)} ms` : ''}
            </Text>
          </Row>
        ) : null}
      </Group>

      <Group title="Data">
        <Row icon={Database} title="Saved scans" detail={`${scans.length} scan${scans.length === 1 ? '' : 's'}, ${formatBytes(storageBytes)} of photos`} />
        <Row icon={Trash2} title="Clear scan history" detail="Delete all saved results and photos" danger onPress={confirmClear} last />
      </Group>

      <Group title="Privacy">
        <Row
          icon={Lock}
          title="Your photos stay on your phone"
          detail="Images are analyzed locally and stored in the app's private storage. PlantIQ has no servers, analytics or tracking, and sends nothing over the network. Uninstalling the app deletes all data."
          last
        />
      </Group>

      <Group title="Course activity">
        <Row icon={GraduationCap} title={`${ACTIVITY}: ${ACTIVITY_TITLE}`} detail={`${COURSE}. Instructor: ${INSTRUCTOR}.`} last />
      </Group>

      <Group title="Help">
        <Row
          icon={RotateCcw}
          title="Show introduction again"
          onPress={() => {
            settingsStorage.setOnboardingDone(false);
            router.replace(ROUTES.onboarding);
          }}
          last
        />
      </Group>

      <Text variant="caption" color={colors.faint} align="center" style={{ marginTop: space.xl }}>
        {COURSE}, {ACTIVITY}: {ACTIVITY_TITLE}.{'\n'}
        {INSTITUTION}. Instructor: {INSTRUCTOR}.{'\n'}
        Model by Rishit Dagli, Apache 2.0. PlantVillage dataset by Hughes & Salathé.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  about: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    marginTop: space.lg,
    padding: space.lg,
    backgroundColor: colors.paper,
    borderRadius: radius.lg,
  },
  group: { backgroundColor: colors.paper, borderRadius: radius.lg, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm, padding: space.md },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.sproutSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
