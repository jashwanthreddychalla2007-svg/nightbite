import React from 'react';
import { Text } from 'react-native';
import { MobilePrimaryButton, MobileSurfaceCard } from '@nightbite/mobile-ui';
import { ScreenShell } from '../../src/components/ScreenShell';
import { useMobileApp } from '../../src/theme/MobileAppContext';

export default function MobileSecurityScreen() {
  const { palette, clearAccessToken } = useMobileApp();
  return (
    <ScreenShell title="Security" subtitle="Android Keystore-backed session storage">
      <MobileSurfaceCard theme={palette}>
        <Text style={{ color: palette.textSecondary, marginBottom: 12 }}>
          Access credentials are encrypted via expo-secure-store and Android Keystore, with automatic backup disabled.
        </Text>
        <MobilePrimaryButton label="Sign Out & Clear Secure Storage" theme={palette} onPress={clearAccessToken} />
      </MobileSurfaceCard>
    </ScreenShell>
  );
}
