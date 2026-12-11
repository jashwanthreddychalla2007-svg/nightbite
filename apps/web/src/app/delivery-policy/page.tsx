import React from 'react';
import { LegalDocumentView } from '@/components/LegalDocumentView';

export default function DeliveryPolicyPage() {
  return (
    <LegalDocumentView
      title="Delivery Policy"
      sections={[
        {
          heading: '1. Approved Handover Locations Only',
          body: 'Deliveries are fulfilled strictly to university-approved hostel gates or common handover points (proposed pilot: LPU BH13 Gate). Direct hostel room delivery is not promised unless explicitly authorized in writing.',
        },
        {
          heading: '2. Operating Hours',
          body: 'Proposed pilot operating window is 6:30 PM – 10:30 PM IST, configurable per campus and subject to university schedules and closures.',
        },
      ]}
    />
  );
}
