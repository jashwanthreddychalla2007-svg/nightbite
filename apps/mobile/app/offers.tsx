import React from 'react';
import { Text } from 'react-native';
import { MobileSurfaceCard } from '@nightbite/mobile-ui';
import { ScreenShell } from '../src/components/ScreenShell';
import { useMobileApp } from '../src/theme/MobileAppContext';

export default function MobileOffersScreen() {
  const { palette } = useMobileApp();
  return (
    <ScreenShell title="Current Offers" subtitle="Transparent 30-day prior-price reductions">
      <MobileSurfaceCard theme={palette}>
        <Text style={{ color: palette.textPrimary, fontWeight: '700' }}>Kettle Masala Crunch Chips — ₹45 (30d prior: ₹50)</Text>
      </MobileSurfaceCard>
    </ScreenShell>
  );
}
