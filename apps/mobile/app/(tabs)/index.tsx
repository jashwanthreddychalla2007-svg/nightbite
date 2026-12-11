import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MobilePrimaryButton, MobileSurfaceCard } from '@nightbite/mobile-ui';
import { formatInrPaise } from '@nightbite/localization';
import { ScreenShell } from '../../src/components/ScreenShell';
import { useMobileApp } from '../../src/theme/MobileAppContext';

export default function MobileHomeScreen() {
  const router = useRouter();
  const { palette, selectedCampus, selectedHostel, cart, addItem } = useMobileApp();

  return (
    <ScreenShell
      title="NIGHTBITE"
      subtitle={`EVERY CRAVING. ONE PLACE. · ${selectedCampus} (${selectedHostel})`}
    >
      <MobileSurfaceCard theme={palette}>
        <Text style={[styles.badge, { color: palette.primary }]}>PROPOSED PILOT · 6:30 PM – 10:30 PM IST</Text>
        <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>
          Snacks &amp; Fresh Canteen Meals in One Order
        </Text>
        <Text style={[styles.body, { color: palette.textSecondary }]}>
          Manual hostel selection only. Zero forced GPS permissions.
        </Text>
        <View style={styles.row}>
          <MobilePrimaryButton
            label="Change Hostel"
            theme={palette}
            onPress={() => router.push('/hostel-select')}
          />
          <MobilePrimaryButton
            label={`Cart (${cart.reduce((s, i) => s + i.quantity, 0)})`}
            theme={palette}
            onPress={() => router.push('/cart')}
          />
        </View>
      </MobileSurfaceCard>

      <MobileSurfaceCard theme={palette}>
        <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>Kettle Masala Crunch Chips (Demo)</Text>
        <Text style={[styles.body, { color: palette.textSecondary }]}>
          Ready Stock · 90g · {formatInrPaise(4500)} (MRP {formatInrPaise(5000)})
        </Text>
        <MobilePrimaryButton
          label="Add to Cart"
          theme={palette}
          onPress={() =>
            addItem({
              variantId: '66666666-6666-4666-8666-666666666601',
              sellerId: '11111111-1111-4111-8111-111111111101',
              partnerId: null,
              fulfillmentSource: 'NIGHTBITE_STOCK',
              title: 'Kettle Masala Crunch Chips (Demo)',
              quantity: 1,
              unitPricePaise: 4500,
              mrpPaise: 5000,
              gstRateBps: 1200,
              taxClassification: 'PACKAGED_GOODS_GST',
            })
          }
        />
      </MobileSurfaceCard>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  badge: { fontSize: 11, fontWeight: '800', marginBottom: 4 },
  cardTitle: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  body: { fontSize: 13, marginBottom: 10 },
  row: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
});
