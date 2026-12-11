import React from 'react';
import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MobilePrimaryButton, MobileSurfaceCard } from '@nightbite/mobile-ui';
import { ScreenShell } from '../../src/components/ScreenShell';
import { useMobileApp } from '../../src/theme/MobileAppContext';

export default function MobileOrdersScreen() {
  const router = useRouter();
  const { palette } = useMobileApp();
  return (
    <ScreenShell title="Orders" subtitle="Order history & status-based tracking">
      <MobileSurfaceCard theme={palette}>
        <Text style={{ color: palette.textSecondary, marginBottom: 10 }}>
          Completed and active campus orders appear here with OTP handover status.
        </Text>
        <MobilePrimaryButton label="Track Sample Order" theme={palette} onPress={() => router.push('/tracking/demo-order')} />
      </MobileSurfaceCard>
    </ScreenShell>
  );
}
