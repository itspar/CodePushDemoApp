import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { radius, spacing, typography } from '../theme';
import { useTheme } from '../theme/useTheme';

type Variant = 'primary' | 'secondary' | 'ghost';

type Props = {
  label: string;
  onPress: () => void;
  icon?: string;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
};

export function Button({
  label,
  onPress,
  icon,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
}: Props) {
  const { colors } = useTheme();
  const inert = disabled || loading;

  const bg =
    variant === 'primary'
      ? colors.primary
      : variant === 'secondary'
      ? colors.surfaceAlt
      : 'transparent';

  const fg =
    variant === 'primary'
      ? colors.onPrimary
      : variant === 'secondary'
      ? colors.text
      : colors.primary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inert, busy: loading }}
      onPress={onPress}
      disabled={inert}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: bg,
          borderColor: variant === 'ghost' ? colors.border : 'transparent',
          borderWidth: variant === 'ghost' ? 1 : 0,
          opacity: inert ? 0.55 : pressed ? 0.82 : 1,
          transform: [{ scale: pressed && !inert ? 0.985 : 1 }],
        },
        style,
      ]}>
      <View style={styles.inner}>
        {loading ? (
          <ActivityIndicator size="small" color={fg} style={styles.leading} />
        ) : icon ? (
          <Text style={[styles.icon, styles.leading]}>{icon}</Text>
        ) : null}
        <Text style={[typography.bodyStrong, { color: fg, fontSize: 15 }]}>{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 50,
    borderRadius: radius.md,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  leading: { marginRight: spacing.sm },
  icon: { fontSize: 16 },
});
