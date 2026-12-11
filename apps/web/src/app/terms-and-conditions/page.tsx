import React from 'react';
import { LegalDocumentView } from '@/components/LegalDocumentView';

export default function TermsPage() {
  return (
    <LegalDocumentView
      title="Terms and Conditions"
      sections={[
        {
          heading: '1. Marketplace & Owned Inventory Model',
          body: 'NIGHTBITE operates both direct packaged inventory and a campus marketplace connecting students with approved canteen partners. Pilot operations at LPU BH13 remain subject to written university permission and statutory FSSAI/GST registrations.',
        },
        {
          heading: '2. Pricing, Taxes & Transparent Disclosures',
          body: 'All prices are in INR. Packaged goods are sold at or below printed MRP. Discount references compare strictly against the lowest price offered in the preceding 30 days.',
        },
        {
          heading: '3. Handover & OTP Verification',
          body: 'Deliveries occur only at university-approved hostel handover points. Customers must present the 6-digit OTP to the runner at handover.',
        },
      ]}
    />
  );
}
