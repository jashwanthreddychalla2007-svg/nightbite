import React from 'react';
import { LegalDocumentView } from '@/components/LegalDocumentView';

export default function CancellationPolicyPage() {
  return (
    <LegalDocumentView
      title="Cancellation Policy"
      sections={[
        {
          heading: '1. Packaged Stock Items',
          body: 'Orders containing only packaged NIGHTBITE stock may be cancelled prior to rider dispatch.',
        },
        {
          heading: '2. Freshly Prepared Canteen Meals',
          body: 'Once an approved canteen partner accepts and begins preparing fresh food, cancellation is restricted to prevent food wastage unless an operational delay or quality failure occurs.',
        },
      ]}
    />
  );
}
