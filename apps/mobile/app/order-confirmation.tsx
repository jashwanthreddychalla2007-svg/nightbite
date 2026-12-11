import React from 'react';
import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MobilePrimaryButton, MobileSurfaceCard } from '@nightbite/mobile-ui';
import { ScreenShell } from '../src/components/ScreenShell';
import { useMobileApp } from '../src/theme/MobileAppContext';

export default function MobileOrderConfirmationScreen() {
  const router = useRouter();
  const { palette } = useMobileApp();
  return (
    <ScreenShell title="Order Confirmed" subtitle="Sandbox test-mode confirmation">
      <MobileSurfaceCard theme={palette}>
        <Text style={{ color: palette.textPrimary, fontWeight: '700', marginBottom: 8 }}>
          Present your 6-digit OTP at the approved hostel gate handover counter.
        </Text>
        <MobilePrimaryButton label="Track Order Status" theme={palette} onPress={() => router.push('/tracking/demo-order')} />
      </MobileSurfaceCard>
    </ScreenShell>
  );
}
