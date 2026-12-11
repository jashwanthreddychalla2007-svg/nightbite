import React from 'react';
import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MobilePrimaryButton, MobileSurfaceCard } from '@nightbite/mobile-ui';
import { ScreenShell } from '../src/components/ScreenShell';
import { useMobileApp } from '../src/theme/MobileAppContext';

export default function OnboardingScreen() {
  const router = useRouter();
  const { palette } = useMobileApp();
  return (
    <ScreenShell title="Welcome to NIGHTBITE" subtitle="EVERY CRAVING. ONE PLACE.">
      <MobileSurfaceCard theme={palette}>
        <Text style={{ color: palette.textSecondary, marginBottom: 12 }}>
          Browse packaged campus snacks and fresh canteen meals together. No mandatory registration or GPS required to browse.
        </Text>
        <MobilePrimaryButton label="Select Campus & Hostel" theme={palette} onPress={() => router.push('/campus-select')} />
      </MobileSurfaceCard>
    </ScreenShell>
  );
}
