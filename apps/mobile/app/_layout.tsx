import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';
import { MobileAppProvider } from '../src/theme/MobileAppContext';

export default function RootLayout() {
  useEffect(() => {
    if (Platform.OS === 'android') {
      Notifications.setNotificationChannelAsync('orders', {
        name: 'Order & Delivery Updates',
        importance: Notifications.AndroidImportance.HIGH,
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PRIVATE,
      }).catch(() => {});
    }
  }, []);

  return (
    <SafeAreaProvider>
      <MobileAppProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </MobileAppProvider>
    </SafeAreaProvider>
  );
}
