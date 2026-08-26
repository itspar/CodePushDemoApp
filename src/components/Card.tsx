import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { elevation, radius, spacing, typography } from '../theme';
import { useTheme } from '../theme/useTheme';

type Props = {
  title?: string;
  subtitle?: string;
  icon?: string;
  accent?: string;
  footer?: React.ReactNode;
  style?: ViewStyle;
  children?: React.ReactNode;
};

export function Card({ title, subtitle, icon, accent, footer, style, children }: Props) {
  const { scheme, colors } = useTheme();

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface },
        elevation(scheme, 1),
        accent ? { borderLeftWidth: 3, borderLeftColor: accent } : null,
        style,
      ]}>
      {(title || subtitle) && (
        <View style={styles.header}>
          {icon ? (
            <View style={[styles.iconWrap, { backgroundColor: (accent ?? colors.primary) + '1F' }]}>
              <Text style={styles.icon}>{icon}</Text>
            </View>
          ) : null}
          <View style={styles.headerText}>
            {title ? (
              <Text style={[typography.heading, { color: colors.text }]}>{title}</Text>
            ) : null}
            {subtitle ? (
              <Text style={[typography.caption, { color: colors.textMuted, marginTop: 2 }]}>
                {subtitle}
              </Text>
            ) : null}
          </View>
        </View>
      )}
      {children}
      {footer ? (
        <View style={[styles.footer, { borderTopColor: colors.border }]}>{footer}</View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  icon: { fontSize: 18 },
  headerText: { flex: 1 },
  footer: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
