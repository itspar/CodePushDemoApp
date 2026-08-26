import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { radius, spacing, typography } from '../theme';
import { useTheme } from '../theme/useTheme';

/**
 * Brand header. A gradient is faked with soft overlapping blobs so the app
 * stays dependency-free (no react-native-linear-gradient).
 */
export function Hero({
  version,
  channel,
  platform,
}: {
  version: string;
  channel: string;
  platform: string;
}) {
  const { colors } = useTheme();

  return (
    <View style={[styles.hero, { backgroundColor: colors.heroFrom }]}>
      <View style={[styles.blob, styles.blobA, { backgroundColor: colors.heroTo }]} />
      <View style={[styles.blob, styles.blobB, { backgroundColor: colors.cyan }]} />

      <View style={styles.content}>
        <View style={styles.brandRow}>
          <View style={styles.logo}>
            <Text style={styles.logoMark}>IS</Text>
          </View>
          <View style={styles.brandText}>
            <Text style={styles.brand}>ItSpar CodePush</Text>
            <Text style={styles.tagline}>Self-hosted OTA updates for React Native</Text>
          </View>
        </View>

        <View style={styles.chips}>
          <Chip label={`v${version}`} />
          <Chip label={channel} />
          <Chip label={platform} />
        </View>
      </View>
    </View>
  );
}

function Chip({ label }: { label: string }) {
  return (
    <View style={styles.chip}>
      <Text style={styles.chipText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: radius.xl,
    overflow: 'hidden',
    marginBottom: spacing.lg,
  },
  blob: { position: 'absolute', borderRadius: 999, opacity: 0.45 },
  blobA: { width: 260, height: 260, top: -120, right: -70 },
  blobB: { width: 180, height: 180, bottom: -110, left: -50, opacity: 0.25 },
  content: { padding: spacing.xl },
  brandRow: { flexDirection: 'row', alignItems: 'center' },
  logo: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoMark: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  brandText: { marginLeft: spacing.md, flex: 1 },
  brand: { ...typography.title, color: '#FFFFFF' },
  tagline: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.78)',
    marginTop: 2,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing.lg, gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  chipText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
});
