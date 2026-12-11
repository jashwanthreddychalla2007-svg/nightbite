import React from 'react';
import { LegalDocumentView } from '@/components/LegalDocumentView';

export default function ContactPage() {
  return (
    <LegalDocumentView
      title="Contact & Grievance Officer"
      sections={[
        { heading: 'Customer Support', body: 'Email: support@nightbite.example · Support Portal: /support/tickets (48-hour acknowledgement SLA).' },
        { heading: 'Grievance Officer', body: 'Name: [GRIEVANCE_OFFICER_PENDING_APPOINTMENT] · Email: grievance@nightbite.example · Address: [REGISTERED_OFFICE_PENDING], Phagwara, Punjab, India.' },
      ]}
    />
  );
}
