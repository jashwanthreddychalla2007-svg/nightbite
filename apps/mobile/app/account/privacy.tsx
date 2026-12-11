import React from 'react';
import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MobilePrimaryButton, MobileSurfaceCard } from '@nightbite/mobile-ui';
import { ScreenShell } from '../../src/components/ScreenShell';
import { useMobileApp } from '../../src/theme/MobileAppContext';

export default function MobilePrivacyScreen() {
  const router = useRouter();
  const { palette } = useMobileApp();
  return (
    <ScreenShell title="Privacy Controls" subtitle="DPDP Act 2023 & MASVS-PRIVACY">
      <MobileSurfaceCard theme={palette}>
        <Text style={{ color: palette.textSecondary, marginBottom: 10 }}>
          Marketing consent and optional analytics are off by default. We never sell data or collect background GPS.
        </Text>
        <MobilePrimaryButton label="Account Deletion" theme={palette} onPress={() => router.push('/account/delete')} />
      </MobileSurfaceCard>
    </ScreenShell>
  );
}
