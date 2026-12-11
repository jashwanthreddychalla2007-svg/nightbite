import React from 'react';
import { Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MobilePrimaryButton, MobileSurfaceCard } from '@nightbite/mobile-ui';
import { ScreenShell } from '../../src/components/ScreenShell';
import { useMobileApp } from '../../src/theme/MobileAppContext';

export default function MobileProductDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const { palette, addItem } = useMobileApp();

  return (
    <ScreenShell title="Product Details" subtitle={`SKU Slug: ${slug ?? 'demo'}`}>
      <MobileSurfaceCard theme={palette}>
        <Text style={{ color: palette.textPrimary, fontWeight: '700', marginBottom: 6 }}>
          Full Legal Metrology &amp; FSSAI Disclosures
        </Text>
        <Text style={{ color: palette.textSecondary, fontSize: 13, marginBottom: 12 }}>
          Unit price, MRP inclusive of all taxes, 30-day lowest prior price, country of origin, ingredients, and allergens loaded from /api/v1/products/{slug}.
        </Text>
        <MobilePrimaryButton
          label="Add to Cart"
          theme={palette}
          onPress={() => {
            addItem({
              variantId: '66666666-6666-4666-8666-666666666605',
              sellerId: '11111111-1111-4111-8111-111111111102',
              partnerId: '11111111-1111-4111-8111-111111111102',
              fulfillmentSource: 'CANTEEN_FRESH',
              title: 'Paneer Tikka Grilled Wrap (Demo)',
              quantity: 1,
              unitPricePaise: 11900,
              mrpPaise: 11900,
              gstRateBps: 500,
              taxClassification: 'ECO_SEC_9_5_RESTAURANT',
            });
            router.push('/cart');
          }}
        />
      </MobileSurfaceCard>
    </ScreenShell>
  );
}
