import React from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import type { NightbiteThemePalette } from '@nightbite/design-tokens';

export function MobilePrimaryButton({
  label,
  onPress,
  theme,
  disabled = false,
  accessibilityHint,
}: {
  label: string;
  onPress: () => void;
  theme: NightbiteThemePalette;
  disabled?: boolean;
  accessibilityHint?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: theme.primary,
          opacity: disabled ? 0.5 : pressed ? 0.88 : 1,
        },
      ]}
    >
      <Text style={[styles.buttonText, { color: theme.onPrimary }]}>{label}</Text>
    </Pressable>
  );
}

export function MobileSurfaceCard({
  children,
  theme,
  style,
}: {
  children: React.ReactNode;
  theme: NightbiteThemePalette;
  style?: ViewStyle;
}) {
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  // Enforces Android >= 48dp minimum touch target
  button: {
    minHeight: 48,
    minWidth: 48,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '700',
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
});
