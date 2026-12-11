import React from 'react';
import { useRouter } from 'expo-router';
import { MobilePrimaryButton } from '@nightbite/mobile-ui';
import { ScreenShell } from '../src/components/ScreenShell';
import { useMobileApp } from '../src/theme/MobileAppContext';

export default function CampusSelectScreen() {
  const router = useRouter();
  const { palette } = useMobileApp();
  return (
    <ScreenShell title="Select Campus" subtitle="Manual selection (no GPS required)">
      <MobilePrimaryButton
        label="LPU Main Campus (Proposed Pilot)"
        theme={palette}
        onPress={() => router.push('/hostel-select')}
      />
    </ScreenShell>
  );
}
