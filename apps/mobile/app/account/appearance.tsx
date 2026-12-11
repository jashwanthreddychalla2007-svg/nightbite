import React from 'react';
import { MobilePrimaryButton } from '@nightbite/mobile-ui';
import { ScreenShell } from '../../src/components/ScreenShell';
import { useMobileApp } from '../../src/theme/MobileAppContext';

export default function MobileAppearanceScreen() {
  const { palette, setThemeMode } = useMobileApp();
  return (
    <ScreenShell title="Appearance" subtitle="Choose Midnight Premium, Modern Commerce, or System">
      <MobilePrimaryButton label="Midnight Premium (#101010)" theme={palette} onPress={() => setThemeMode('midnight')} />
      <MobilePrimaryButton label="Modern Commerce (#FFFFFF)" theme={palette} onPress={() => setThemeMode('modern')} />
      <MobilePrimaryButton label="Follow System" theme={palette} onPress={() => setThemeMode('system')} />
    </ScreenShell>
  );
}
