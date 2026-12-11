import React from 'react';
import { LegalDocumentView } from '@/components/LegalDocumentView';

export default function FaqPage() {
  return (
    <LegalDocumentView
      title="Frequently Asked Questions"
      sections={[
        { heading: 'Can I order snacks and fresh canteen food together?', body: 'Yes. During the pilot, one cart can combine NIGHTBITE-stocked snacks with fresh meals from up to 1 canteen partner (maximum 2 pickup points, 1 coordinated delivery).' },
        { heading: 'Where are orders delivered?', body: 'Only to university-approved hostel handover points (e.g., BH13 Main Security Gate) verified with a 6-digit OTP.' },
        { heading: 'Do I need to enable GPS location?', body: 'No. You select your campus and hostel manually.' },
      ]}
    />
  );
}
