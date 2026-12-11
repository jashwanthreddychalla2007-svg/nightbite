import React from 'react';
import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MobilePrimaryButton, MobileSurfaceCard } from '@nightbite/mobile-ui';
import { ScreenShell } from '../src/components/ScreenShell';
import { useMobileApp } from '../src/theme/MobileAppContext';

export default function MobileCheckoutScreen() {
  const router = useRouter();
  const { palette, selectedHostel } = useMobileApp();
  return (
    <ScreenShell title="Checkout" subtitle="Server-authoritative totals · No hidden fees">
      <MobileSurfaceCard theme={palette}>
        <Text style={{ color: palette.textPrimary, fontWeight: '700', marginBottom: 6 }}>
          Handover: {selectedHostel}
        </Text>
        <Text style={{ color: palette.textSecondary, marginBottom: 12 }}>
          Offline checkout is blocked to prevent duplicate orders. Payments route through RBI-authorized native SDK / hosted checkout in sandbox mode.
        </Text>
        <MobilePrimaryButton label="Continue to Payment" theme={palette} onPress={() => router.push('/payment')} />
      </MobileSurfaceCard>
    </ScreenShell>
  );
}
