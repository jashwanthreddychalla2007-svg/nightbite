import React from 'react';
import { Text } from 'react-native';
import { MobileSurfaceCard } from '@nightbite/mobile-ui';
import { ScreenShell } from '../src/components/ScreenShell';
import { useMobileApp } from '../src/theme/MobileAppContext';

export default function MobileLegalScreen() {
  const { palette } = useMobileApp();
  return (
    <ScreenShell title="Legal Policies" subtitle="Public HTML policies hosted at nightbite.example">
      <MobileSurfaceCard theme={palette}>
        <Text style={{ color: palette.textPrimary, fontWeight: '700' }}>Privacy Policy, Terms, Refunds, Delivery &amp; External Deletion</Text>
        <Text style={{ color: palette.textSecondary, marginTop: 6 }}>
          Public privacy policy: /privacy-policy · External deletion URL: /account-deletion
        </Text>
      </MobileSurfaceCard>
    </ScreenShell>
  );
}
