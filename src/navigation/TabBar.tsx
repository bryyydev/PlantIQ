import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { BookOpen, History, House, ScanLine, Settings } from 'lucide-react-native';
import { Text } from '@/components/Text';
import { colors, radius, shadow, space } from '@/theme';
import { ROUTES } from './routes';

const TABS = {
  home: { label: 'Home', Icon: House },
  library: { label: 'Library', Icon: BookOpen },
  history: { label: 'History', Icon: History },
  settings: { label: 'Settings', Icon: Settings },
} as const;

type TabName = keyof typeof TABS;

/** Bottom tab bar with a raised Scan button in the middle (opens the camera). */
export function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const renderTab = (name: TabName) => {
    const index = state.routes.findIndex((r) => r.name === name);
    if (index < 0) return null;
    const route = state.routes[index];
    const focused = state.index === index;
    const { label, Icon } = TABS[name];
    const color = focused ? colors.forest : colors.faint;
    return (
      <Pressable
        key={name}
        accessibilityRole="tab"
        accessibilityState={{ selected: focused }}
        accessibilityLabel={label}
        onPress={() => {
          if (focused) return;
          Haptics.selectionAsync().catch(() => {});
          navigateToTab(route.key);
        }}
        style={styles.tab}
      >
        <View style={[styles.iconPill, focused && styles.iconPillActive]}>
          <Icon size={22} color={color} strokeWidth={focused ? 2.4 : 2} />
        </View>
        <Text variant="micro" color={color}>
          {label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View style={[styles.bar, shadow.raised, { paddingBottom: Math.max(insets.bottom, space.xs) }]}>
      {renderTab('home')}
      {renderTab('library')}
      <View style={styles.scanSlot}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Scan a plant"
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
            router.push(ROUTES.camera);
          }}
          style={({ pressed }) => [styles.scanBtn, shadow.raised, pressed && { transform: [{ scale: 0.95 }] }]}
        >
          <ScanLine size={28} color={colors.white} strokeWidth={2.3} />
        </Pressable>
      </View>
      {renderTab('history')}
      {renderTab('settings')}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.paper,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingTop: space.xs,
    paddingHorizontal: space.xs,
  },
  tab: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 4 },
  iconPill: { width: 52, height: 30, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  iconPillActive: { backgroundColor: colors.sproutSoft },
  scanSlot: { width: 76, alignItems: 'center' },
  scanBtn: {
    width: 64,
    height: 64,
    borderRadius: 24,
    marginTop: -26,
    backgroundColor: colors.forest,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: colors.mist,
  },
});
