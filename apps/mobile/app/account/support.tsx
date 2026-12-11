import React from 'react';
import { Text } from 'react-native';
import { MobileSurfaceCard } from '@nightbite/mobile-ui';
import { ScreenShell } from '../../src/components/ScreenShell';
import { useMobileApp } from '../../src/theme/MobileAppContext';

export default function MobileSupportScreen() {
  const { palette } = useMobileApp();
  return (
    <ScreenShell title="Support & Grievances" subtitle="48-hour acknowledgement SLA">
      <MobileSurfaceCard theme={palette}>
        <Text style={{ color: palette.textPrimary, fontWeight: '700' }}>Grievance Officer: [PENDING_APPOINTMENT]</Text>
        <Text style={{ color: palette.textSecondary, marginTop: 4 }}>
          Use Android System Photo Picker when attaching order photos (no broad storage permission required).
        </Text>
      </MobileSurfaceCard>
    </ScreenShell>
  );
}
