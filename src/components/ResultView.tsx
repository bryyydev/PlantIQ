import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BookOpen, ChevronRight, Cpu, FileText, ShieldCheck, Sprout, Stethoscope, TriangleAlert } from 'lucide-react-native';
import { DISEASE_DISCLAIMER, SUPPORTED_PLANTS, getDiseaseById, getDiseaseByIndex } from '@/constants/diseases';
import { LOW_CONFIDENCE_THRESHOLD } from '@/constants/model';
import type { ScanRecord } from '@/types';
import { colors, radius, shadow, space } from '@/theme';
import { formatDateTime, formatPercent } from '@/utils/format';
import { ConfidenceBar, ConfidenceRing } from './ConfidenceIndicator';
import { DiseaseSection } from './DiseaseSection';
import { StatusChip, Tag } from './StatusChip';
import { Text } from './Text';
import { ViewfinderCorners } from './Viewfinder';

export interface ResultViewProps {
  record: ScanRecord;
  header: ReactNode;
  footer: ReactNode;
}

/**
 * The detection result laid out as a field specimen: the photographed leaf, a tag
 * with plant, condition and confidence, then the offline disease guidance.
 */
export function ResultView({ record, header, footer }: ResultViewProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const disease = getDiseaseById(record.labelId) ?? getDiseaseByIndex(record.labelIndex);
  const lowConfidence = record.confidence < LOW_CONFIDENCE_THRESHOLD;
  const others = record.topPredictions.slice(1).filter((p) => p.confidence >= 0.005);
  const imageSize = width - space.lg * 2;

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 120 + insets.bottom }} showsVerticalScrollIndicator={false}>
        {header}

        <View style={styles.specimen}>
          <View style={[styles.photo, { height: imageSize * 0.86 }]}>
            <Image source={{ uri: record.imageUri }} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} accessibilityLabel="Scanned leaf photo" />
            <ViewfinderCorners inset={space.md} color="rgba(255,255,255,0.9)" />
            <View style={styles.photoBadge}>
              <Cpu size={13} color={colors.white} strokeWidth={2.4} />
              <Text variant="micro" color={colors.white}>
                Analyzed on device in {Math.max(1, Math.round(record.inferenceMs))} ms
              </Text>
            </View>
          </View>

          <Animated.View entering={FadeInDown.duration(450).delay(120)} style={[styles.tag, shadow.raised]}>
            <View style={styles.tagText}>
              <Text variant="caption" color={colors.moss}>
                {disease.plant}
              </Text>
              <Text variant="heading" color={colors.canopy} style={styles.condition} accessibilityRole="header">
                {disease.isHealthy ? 'Healthy leaf' : disease.condition}
              </Text>
              <View style={styles.chips}>
                <StatusChip severity={disease.severity} isHealthy={disease.isHealthy} compact />
                {!disease.isHealthy ? <Tag label={disease.type} /> : null}
              </View>
            </View>
            <ConfidenceRing value={record.confidence} size={104} />
          </Animated.View>
        </View>

        <View style={styles.content}>
          {lowConfidence ? (
            <View style={styles.warning} accessible accessibilityRole="alert">
              <TriangleAlert size={20} color={colors.amber} strokeWidth={2.3} />
              <View style={{ flex: 1 }}>
                <Text variant="bodyStrong" color={colors.canopy}>
                  Uncertain result
                </Text>
                <Text variant="caption" color={colors.moss}>
                  The model is less than {Math.round(LOW_CONFIDENCE_THRESHOLD * 100)}% sure. Retake the photo in daylight with one
                  leaf filling the frame. The model only recognizes the {SUPPORTED_PLANTS.length} crops in the library.
                </Text>
              </View>
            </View>
          ) : null}

          {others.length > 0 ? (
            <View style={styles.block}>
              <Text variant="subheading" style={{ marginBottom: space.xs }}>
                Other possibilities
              </Text>
              {others.map((p) => {
                const d = getDiseaseByIndex(p.index);
                return (
                  <Pressable
                    key={p.index}
                    onPress={() => router.push({ pathname: '/library/[id]', params: { id: d.id } })}
                    accessibilityRole="button"
                    accessibilityLabel={`${d.plant} ${d.condition}, ${formatPercent(p.confidence)}. Open disease information`}
                    style={({ pressed }) => [styles.other, pressed && { opacity: 0.6 }]}
                  >
                    <View style={styles.otherRow}>
                      <Text variant="body" style={{ flex: 1 }} numberOfLines={1}>
                        {d.plant}: {d.condition}
                      </Text>
                      <Text variant="bodyStrong" color={colors.moss}>
                        {formatPercent(p.confidence)}
                      </Text>
                    </View>
                    <ConfidenceBar value={p.confidence} color={colors.faint} />
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          <View style={styles.block}>
            <DiseaseSection title={disease.isHealthy ? 'About this result' : 'About the disease'} icon={FileText} body={disease.description} />
            {disease.pathogen ? (
              <Text variant="caption" color={colors.moss} style={styles.pathogen}>
                Cause: {disease.pathogen}
              </Text>
            ) : null}
            <DiseaseSection title={disease.isHealthy ? 'Signs of a healthy leaf' : 'Common symptoms'} icon={Stethoscope} items={disease.symptoms} accent={colors.amber} />
            <DiseaseSection
              title={disease.isHealthy ? 'Keep it healthy' : 'Recommended management'}
              icon={Sprout}
              items={disease.management}
              accent={colors.forest}
            />
            <DiseaseSection title="Prevention tips" icon={ShieldCheck} items={disease.prevention} accent={colors.healthy} />

            <Pressable
              onPress={() => router.push({ pathname: '/library/[id]', params: { id: disease.id } })}
              accessibilityRole="link"
              style={({ pressed }) => [styles.libraryLink, pressed && { opacity: 0.7 }]}
            >
              <BookOpen size={18} color={colors.forest} />
              <Text variant="bodyStrong" color={colors.forest} style={{ flex: 1 }}>
                Open in disease library
              </Text>
              <ChevronRight size={18} color={colors.forest} />
            </Pressable>

            <Text variant="caption" color={colors.faint} style={styles.footnote}>
              Scanned {formatDateTime(record.createdAt)} from {record.source === 'camera' ? 'the camera' : 'your gallery'}.{' '}
              {DISEASE_DISCLAIMER}
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + space.sm }]}>{footer}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  specimen: { paddingHorizontal: space.lg },
  photo: { borderRadius: radius.xl, overflow: 'hidden', backgroundColor: colors.leafTint },
  photoBadge: {
    position: 'absolute',
    top: space.md + 10,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.overlay,
    paddingHorizontal: space.sm,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  tag: {
    marginTop: -56,
    marginHorizontal: space.sm,
    backgroundColor: colors.paper,
    borderRadius: radius.lg,
    padding: space.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  tagText: { flex: 1, gap: 2 },
  condition: { marginBottom: space.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  content: { paddingHorizontal: space.lg, paddingTop: space.lg, gap: space.md },
  warning: {
    flexDirection: 'row',
    gap: space.sm,
    backgroundColor: colors.amberSoft,
    borderRadius: radius.md,
    padding: space.md,
  },
  block: { backgroundColor: colors.paper, borderRadius: radius.lg, paddingHorizontal: space.lg, paddingVertical: space.md },
  other: { paddingVertical: space.xs },
  otherRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  pathogen: { marginTop: -space.sm, marginBottom: space.md, fontStyle: 'italic' },
  libraryLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: space.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  footnote: { paddingBottom: space.sm },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
    backgroundColor: 'rgba(241,245,239,0.96)',
    flexDirection: 'row',
    gap: space.sm,
  },
});
