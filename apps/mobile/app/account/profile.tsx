import React from 'react';
import { Text } from 'react-native';
import { MobileSurfaceCard } from '@nightbite/mobile-ui';
import { ScreenShell } from '../../src/components/ScreenShell';
import { useMobileApp } from '../../src/theme/MobileAppContext';

export default function MobileProfileScreen() {
  const { palette, selectedCampus, selectedHostel } = useMobileApp();
  return (
    <ScreenShell title="Profile" subtitle="Minimal customer information">
      <MobileSurfaceCard theme={palette}>
        <Text style={{ color: palette.textPrimary, fontWeight: '700' }}>Campus: {selectedCampus}</Text>
        <Text style={{ color: palette.textSecondary, marginTop: 4 }}>Handover: {selectedHostel}</Text>
      </MobileSurfaceCard>
    </ScreenShell>
  );
}
