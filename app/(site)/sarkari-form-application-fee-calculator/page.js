import FeeCalculatorPage from './FeeCalculatorPage';

export const metadata = {
  title: 'Sarkari Form Application Fee Calculator 2026 — SSC Railway Police Bank Fee Kitni Lagegi',
  description: 'SSC CGL, CHSL, Railway NTPC, Group D, UP Police, IBPS PO 2026 application fee calculator. UR, OBC, SC, ST, EWS, Ex-Serviceman category wise fee check karein plus total cost estimate payen.',
  keywords: ['sarkari form fee calculator', 'ssc application fee 2026', 'railway form fee kitni hai', 'government exam fee check', 'sarkari naukri form bharne mein kitna kharcha'],
  alternates: {
    canonical: 'https://sarkariresultcorner.com/sarkari-form-application-fee-calculator',
  },
  openGraph: {
    title: 'Sarkari Form Application Fee Calculator 2026 — SSC Railway Police Bank',
    description: 'Category-wise application fee check karein. SC/ST free fee, EWS benefits, aur total annual cost estimate ek click mein payen.',
    url: 'https://sarkariresultcorner.com/sarkari-form-application-fee-calculator',
    siteName: 'SarkariResultCorner',
    locale: 'hi_IN',
    type: 'website',
  },
};

export default function Page() {
  return <FeeCalculatorPage />;
}
