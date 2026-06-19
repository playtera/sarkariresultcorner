import { Suspense } from 'react';
import AgeCalculatorPage from './AgeCalculatorPage';

export const metadata = {
  title: 'Sarkari Naukri Age Calculator 2026 — Railway, SSC, Police Age Limit Check Karein',
  description: 'Free Sarkari Naukri Age Calculator 2026. Railway, SSC CGL, CHSL, UP Police, UPSC ke liye apni date of birth se age check karein aur janein aap eligible hain ya nahi. UR, OBC, SC, ST age relaxation ke sath.',
  keywords: ['sarkari naukri age calculator', 'railway age limit check', 'ssc cgl age calculator', 'sarkari naukri ke liye age', 'age calculator government job india', 'government job age limit 2026'],
  openGraph: {
    title: 'Sarkari Naukri Age Calculator 2026 — Eligible Hain Ya Nahi?',
    description: 'Free age eligibility checker for Railway, SSC, Police, Bank, UPSC government jobs in India 2026.',
    url: 'https://sarkariresultcorner.com/sarkari-naukri-age-calculator-2026',
    type: 'website',
  },
  alternates: {
    canonical: 'https://sarkariresultcorner.com/sarkari-naukri-age-calculator-2026',
  },
};

export default function Page() {
  return (
    <Suspense fallback={<div style={{ color: 'white', textAlign: 'center', padding: '4rem' }}>Loading...</div>}>
      <AgeCalculatorPage />
    </Suspense>
  );
}
