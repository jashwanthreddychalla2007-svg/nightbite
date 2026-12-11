import React, { useState } from 'react';
import { TextInput, StyleSheet } from 'react-native';
import { MobilePrimaryButton } from '@nightbite/mobile-ui';
import { ScreenShell } from '../../src/components/ScreenShell';
import { useMobileApp } from '../../src/theme/MobileAppContext';

export default function MobileSearchScreen() {
  const { palette } = useMobileApp();
  const [query, setQuery] = useState('');
  return (
    <ScreenShell title="Search" subtitle="Typo-tolerant PostgreSQL FTS search">
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search chips, cold brew, Maggi, wraps..."
        placeholderTextColor={palette.textMuted}
        accessibilityLabel="Search NIGHTBITE products"
        style={[styles.input, { borderColor: palette.border, color: palette.textPrimary, backgroundColor: palette.surface }]}
      />
      <MobilePrimaryButton label="Search Catalogue" theme={palette} onPress={() => {}} />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, minHeight: 48, fontSize: 15 },
});
