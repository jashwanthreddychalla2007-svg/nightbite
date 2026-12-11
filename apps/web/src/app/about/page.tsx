import React from 'react';
import { LegalDocumentView } from '@/components/LegalDocumentView';

export default function AboutPage() {
  return (
    <LegalDocumentView
      title="About NIGHTBITE"
      sections={[
        { heading: 'Our Mission', body: 'NIGHTBITE — EVERY CRAVING. ONE PLACE. Built to unify campus-stocked packaged snacks, beverages, and freshly prepared meals from approved canteen partners into one coordinated hostel-gate delivery.' },
        { heading: 'Proposed Pilot', body: 'Proposed initial pilot at Lovely Professional University (BH13), Punjab, India, strictly subject to written university authorization and FSSAI/GST compliance.' },
      ]}
    />
  );
}
