import React from 'react';
import { LegalDocumentView } from '@/components/LegalDocumentView';

export default function RefundPolicyPage() {
  return (
    <LegalDocumentView
      title="Refund Policy"
      sections={[
        {
          heading: '1. Automatic Refunds for Failures & Rejections',
          body: 'If a payment succeeds after reservation expiry, a canteen partner rejects an order, or items are unavailable, a full or partial refund is initiated back to the original payment method.',
        },
        {
          heading: '2. Refund Timeline & Tracking',
          body: 'Approved refunds are processed via our payment aggregator (Razorpay/Cashfree) and typically reflect in 3–7 business days depending on the issuing bank/UPI handle.',
        },
      ]}
    />
  );
}
