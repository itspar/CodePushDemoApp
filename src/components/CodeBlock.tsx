import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { mono, radius, spacing } from '../theme';
import { useTheme } from '../theme/useTheme';

export function CodeBlock({ lines }: { lines: string[] }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.wrap, { backgroundColor: colors.codeBg, borderColor: colors.border }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View>
          {lines.map((line, i) => (
            <Text key={i} style={[styles.line, { color: colors.text }]}>
              <Text style={{ color: colors.textFaint }}>$ </Text>
              {line}
            </Text>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.md,
  },
  line: { fontFamily: mono, fontSize: 11.5, lineHeight: 19 },
});
