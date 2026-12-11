import React from 'react';
import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MobilePrimaryButton, MobileSurfaceCard } from '@nightbite/mobile-ui';
import { ScreenShell } from '../../src/components/ScreenShell';
import { useMobileApp } from '../../src/theme/MobileAppContext';

export default function MobileBrowseScreen() {
  const router = useRouter();
  const { palette } = useMobileApp();
  return (
    <ScreenShell title="Browse Catalogue" subtitle="Packaged snacks & freshly prepared canteen meals">
      <MobileSurfaceCard theme={palette}>
        <Text style={{ color: palette.textPrimary, fontWeight: '700', marginBottom: 8 }}>Paneer Tikka Grilled Wrap (Demo Canteen)</Text>
        <MobilePrimaryButton label="View Product Details" theme={palette} onPress={() => router.push('/product/paneer-tikka-grilled-wrap')} />
      </MobileSurfaceCard>
      <MobilePrimaryButton label="View Current Offers" theme={palette} onPress={() => router.push('/offers')} />
      <MobilePrimaryButton label="Saved Favorites" theme={palette} onPress={() => router.push('/favorites')} />
    </ScreenShell>
  );
}
