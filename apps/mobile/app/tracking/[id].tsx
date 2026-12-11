import React from 'react';
import { Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { MobileSurfaceCard } from '@nightbite/mobile-ui';
import { ScreenShell } from '../../src/components/ScreenShell';
import { useMobileApp } from '../../src/theme/MobileAppContext';

export default function MobileTrackingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { palette } = useMobileApp();
  const stages = [
    '1. Order Placed',
    '2. Payment Confirmed',
    '3. Order Accepted',
    '4. Preparation Started',
    '5. Ready for Rider Pickup',
    '6. Out for Delivery',
    '7. Delivered (OTP Verified)',
  ];
  return (
    <ScreenShell title="Order Tracking" subtitle={`Order Ref: ${id ?? 'demo'} · Status-based tracking`}>
      <MobileSurfaceCard theme={palette}>
        {stages.map((s) => (
          <Text key={s} style={{ color: palette.textPrimary, paddingVertical: 4 }}>{s}</Text>
        ))}
      </MobileSurfaceCard>
    </ScreenShell>
  );
}
