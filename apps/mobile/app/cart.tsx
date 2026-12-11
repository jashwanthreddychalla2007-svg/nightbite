import React from 'react';
import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { MobilePrimaryButton, MobileSurfaceCard } from '@nightbite/mobile-ui';
import { calculateAuthoritativeOrderTotals } from '@nightbite/business-rules';
import { formatInrPaise } from '@nightbite/localization';
import { ScreenShell } from '../src/components/ScreenShell';
import { useMobileApp } from '../src/theme/MobileAppContext';

export default function MobileCartScreen() {
  const router = useRouter();
  const { palette, cart } = useMobileApp();
  const pricing = cart.length > 0
    ? calculateAuthoritativeOrderTotals({ items: cart, deliveryFeePaise: 1500, discountPaise: 0 })
    : null;

  return (
    <ScreenShell title="Unified Cart" subtitle="Owned stock + max 1 canteen partner">
      {cart.length === 0 || !pricing ? (
        <MobileSurfaceCard theme={palette}>
          <Text style={{ color: palette.textSecondary }}>Your cart is empty.</Text>
        </MobileSurfaceCard>
      ) : (
        <MobileSurfaceCard theme={palette}>
          {cart.map((i) => (
            <Text key={i.variantId} style={{ color: palette.textPrimary, marginBottom: 4 }}>
              {i.quantity} × {i.title} — {formatInrPaise(i.unitPricePaise * i.quantity)}
            </Text>
          ))}
          <Text style={{ color: palette.primary, fontWeight: '800', marginVertical: 10 }}>
            Total (incl. ₹15 delivery): {formatInrPaise(pricing.totalPayablePaise)}
          </Text>
          <MobilePrimaryButton label="Proceed to Checkout" theme={palette} onPress={() => router.push('/checkout')} />
        </MobileSurfaceCard>
      )}
    </ScreenShell>
  );
}
