import React from 'react';
import { useRouter } from 'expo-router';
import { MobilePrimaryButton } from '@nightbite/mobile-ui';
import { ScreenShell } from '../src/components/ScreenShell';
import { useMobileApp } from '../src/theme/MobileAppContext';

export default function HostelSelectScreen() {
  const router = useRouter();
  const { palette, setSelectedHostel } = useMobileApp();
  return (
    <ScreenShell title="Select Hostel Handover Point" subtitle="Approved gates and common handover points only">
      <MobilePrimaryButton
        label="BH13 — Main Security Gate Handover Point"
        theme={palette}
        onPress={() => {
          setSelectedHostel('BH13 Gate');
          router.back();
        }}
      />
    </ScreenShell>
  );
}
