import React from 'react';
import { Text } from 'react-native';
import { MobileSurfaceCard } from '@nightbite/mobile-ui';
import { ScreenShell } from '../src/components/ScreenShell';
import { useMobileApp } from '../src/theme/MobileAppContext';

export default function MobileFavoritesScreen() {
  const { palette } = useMobileApp();
  return (
    <ScreenShell title="Favorites" subtitle="Synced with your NIGHTBITE account">
      <MobileSurfaceCard theme={palette}>
        <Text style={{ color: palette.textSecondary }}>Tap the heart icon on any product to save it here.</Text>
      </MobileSurfaceCard>
    </ScreenShell>
  );
}
