import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { radius, spacing, typography } from '../theme';
import { useTheme } from '../theme/useTheme';

export function Step({
  index,
  title,
  description,
  last = false,
}: {
  index: number;
  title: string;
  description: string;
  last?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <View style={styles.rail}>
        <View style={[styles.bullet, { backgroundColor: colors.primarySoft }]}>
          <Text style={[styles.bulletText, { color: colors.primary }]}>{index}</Text>
        </View>
        {!last ? <View style={[styles.line, { backgroundColor: colors.border }]} /> : null}
      </View>
      <View style={[styles.body, last && { paddingBottom: 0 }]}>
        <Text style={[typography.bodyStrong, { color: colors.text }]}>{title}</Text>
        <Text style={[typography.caption, { color: colors.textMuted, marginTop: 2 }]}>
          {description}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  rail: { alignItems: 'center', width: 34 },
  bullet: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bulletText: { fontSize: 12, fontWeight: '800' },
  line: { width: 2, flex: 1, marginVertical: 4, borderRadius: 1 },
  body: { flex: 1, paddingBottom: spacing.lg, paddingLeft: spacing.sm },
});
