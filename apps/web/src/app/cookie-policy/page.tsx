import React from 'react';
import { LegalDocumentView } from '@/components/LegalDocumentView';

export default function CookiePolicyPage() {
  return (
    <LegalDocumentView
      title="Cookie Policy"
      sections={[
        {
          heading: '1. Essential Functional Cookies',
          body: 'NIGHTBITE uses essential HttpOnly session cookies, CSRF protections, and local preference keys (nb_theme, nb_locale) so theme switching and cart state remain stable.',
        },
        {
          heading: '2. Zero Third-Party Advertising Trackers',
          body: 'We do not load third-party ad-tech cookies. Optional analytics remain disabled unless explicitly consented to in your Privacy Dashboard.',
        },
      ]}
    />
  );
}
