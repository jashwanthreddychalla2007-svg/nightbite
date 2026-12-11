import React from 'react';
import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MobilePrimaryButton, MobileSurfaceCard } from '@nightbite/mobile-ui';
import { ScreenShell } from '../src/components/ScreenShell';
import { useMobileApp } from '../src/theme/MobileAppContext';

export default function MobilePaymentScreen() {
  const router = useRouter();
  const { palette } = useMobileApp();
  return (
    <ScreenShell title="Payment (Sandbox Mode)" subtitle="PCI DSS SAQ A boundary · Physical goods">
      <MobileSurfaceCard theme={palette}>
        <Text style={{ color: palette.textSecondary, marginBottom: 12 }}>
          Card numbers and UPI PINs are handled exclusively by the official Razorpay/Cashfree SDK when merchant KYC is active.
        </Text>
        <MobilePrimaryButton label="Complete Sandbox Payment" theme={palette} onPress={() => router.replace('/order-confirmation')} />
      </MobileSurfaceCard>
    </ScreenShell>
  );
}
