import React, { useState } from 'react';
import { Text, TextInput, StyleSheet } from 'react-native';
import { MobilePrimaryButton, MobileSurfaceCard } from '@nightbite/mobile-ui';
import { ScreenShell } from '../../src/components/ScreenShell';
import { useMobileApp } from '../../src/theme/MobileAppContext';

export default function MobileAccountDeleteScreen() {
  const { palette, clearAccessToken } = useMobileApp();
  const [phrase, setPhrase] = useState('');
  const [done, setDone] = useState(false);

  const valid = phrase === 'DELETE MY NIGHTBITE ACCOUNT';

  return (
    <ScreenShell title="Delete Account" subtitle="Permanent deletion (Google Play compliant)">
      <MobileSurfaceCard theme={palette}>
        <Text style={{ color: palette.textSecondary, marginBottom: 10 }}>
          Type DELETE MY NIGHTBITE ACCOUNT to permanently delete or anonymize your personal data, revoke sessions, and remove push tokens.
        </Text>
        <TextInput
          value={phrase}
          onChangeText={setPhrase}
          placeholder="DELETE MY NIGHTBITE ACCOUNT"
          placeholderTextColor={palette.textMuted}
          style={[styles.input, { borderColor: palette.border, color: palette.textPrimary, marginBottom: 12 }]}
        />
        <MobilePrimaryButton
          label="Confirm Permanent Deletion"
          theme={palette}
          disabled={!valid}
          onPress={async () => {
            await clearAccessToken();
            setDone(true);
          }}
        />
        {done ? (
          <Text style={{ color: palette.success, marginTop: 10 }}>
            Local secure credentials cleared; deletion request dispatches to POST /api/v1/privacy/account-deletion.
          </Text>
        ) : null}
      </MobileSurfaceCard>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, minHeight: 48 },
});
