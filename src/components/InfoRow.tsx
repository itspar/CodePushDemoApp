import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { mono, spacing, typography } from '../theme';
import { useTheme } from '../theme/useTheme';

export function InfoRow({
  label,
  value,
  monospace = false,
  last = false,
}: {
  label: string;
  value: string;
  monospace?: boolean;
  last?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.row,
        !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
      ]}>
      <Text style={[typography.caption, { color: colors.textMuted }]}>{label}</Text>
      <Text
        style={[
          typography.caption,
          styles.value,
          { color: colors.text, fontWeight: '600' },
          monospace && { fontFamily: mono, fontSize: 11 },
        ]}
        numberOfLines={1}
        ellipsizeMode="middle">
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md - 2,
  },
  value: { flexShrink: 1, marginLeft: spacing.lg, textAlign: 'right' },
});
