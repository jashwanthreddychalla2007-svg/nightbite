import React from 'react';
import { LegalDocumentView } from '@/components/LegalDocumentView';

export default function PrivacyPolicyPage() {
  return (
    <LegalDocumentView
      title="Privacy Policy (DPDP Act 2023 & Google Play Public URL)"
      sections={[
        {
          heading: '1. Data Fiduciary & Scope',
          body: 'NIGHTBITE ([LEGAL_ENTITY_PENDING_INCORPORATION]) collects only minimal personal data required for campus snack and meal fulfillment: name, verified email/phone, manually selected campus/hostel handover point, order history, payment gateway references, and support communications.',
        },
        {
          heading: '2. Permissions & Data We Do Not Collect',
          body: 'We do not require customer GPS permission, background location, contacts, SMS inbox, call logs, or installed app lists. We do not sell personal data or run third-party behavioral ad trackers.',
        },
        {
          heading: '3. Data Retention & Account Deletion',
          body: 'You may delete your account anytime inside the Android app, web Account > Delete Account, or publicly at /account-deletion. Personal identifiers, sessions, and FCM tokens are purged/anonymized immediately; statutory GST invoice totals are preserved without PII for 8 years under Indian tax law.',
        },
        {
          heading: '4. Children & Teen Privacy',
          body: 'University communities may include students under 18. We avoid collecting unnecessary date-of-birth documents, disable behavioral profiling, and apply verifiable parental consent controls where legally required.',
        },
        {
          heading: '5. Grievance Officer',
          body: 'Contact: [GRIEVANCE_OFFICER_PENDING_APPOINTMENT], grievance@nightbite.example. Complaints are acknowledged within 48 hours and resolved within 30 days.',
        },
      ]}
    />
  );
}
