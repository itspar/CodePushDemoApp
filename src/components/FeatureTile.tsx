import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { elevation, radius, spacing, typography } from '../theme';
import { useTheme } from '../theme/useTheme';

export function FeatureTile({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}) {
  const { scheme, colors } = useTheme();
  return (
    <View
      style={[styles.tile, { backgroundColor: colors.surface }, elevation(scheme, 1)]}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={[typography.bodyStrong, { color: colors.text, marginTop: spacing.sm }]}>
        {title}
      </Text>
      <Text style={[typography.caption, { color: colors.textMuted, marginTop: 4 }]}>
        {description}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flexGrow: 1,
    flexBasis: '47%',
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  icon: { fontSize: 20 },
});
