import React from 'react';
import { Text } from 'react-native';
import * as Notifications from 'expo-notifications';
import { MobilePrimaryButton, MobileSurfaceCard } from '@nightbite/mobile-ui';
import { ScreenShell } from '../src/components/ScreenShell';
import { useMobileApp } from '../src/theme/MobileAppContext';

export default function MobileNotificationsScreen() {
  const { palette } = useMobileApp();
  const requestOptionalPush = async () => {
    await Notifications.requestPermissionsAsync();
  };
  return (
    <ScreenShell title="Notifications" subtitle="Optional permission · Shopping works if denied">
      <MobileSurfaceCard theme={palette}>
        <Text style={{ color: palette.textSecondary, marginBottom: 12 }}>
          Enable optional order status notifications. Lock-screen previews never expose private personal or order details.
        </Text>
        <MobilePrimaryButton label="Allow Optional Notifications" theme={palette} onPress={requestOptionalPush} />
      </MobileSurfaceCard>
    </ScreenShell>
  );
}
