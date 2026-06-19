import EligibilityCheckerPage from './EligibilityCheckerPage';

export const metadata = {
  title: 'Sarkari Naukri Eligibility Checker 2026 — Online Check Karein Eligible Hain Ya Nahi',
  description: 'SSC, Railway, Police, Bank, UPSC ke liye online eligibility checker. Apna age, education, category enter karein aur 10 seconds mein janein aap eligible hain ya nahi. Free government job eligibility tool.',
  keywords: ['sarkari naukri eligibility checker', 'government job eligible hoon ya nahi', 'ssc eligibility check online', 'railway eligible hain ya nahi', 'sarkari naukri ke liye kya chahiye'],
  alternates: {
    canonical: 'https://sarkariresultcorner.com/sarkari-naukri-eligibility-checker-online',
  },
  openGraph: {
    title: 'Sarkari Naukri Eligibility Checker 2026 — Online Check Karein',
    description: 'SSC, Railway, Police, Bank, UPSC ke liye online eligibility check karein. Age, education, category enter karein aur 10 seconds mein jawaab paayein.',
    url: 'https://sarkariresultcorner.com/sarkari-naukri-eligibility-checker-online',
    siteName: 'SarkariResultCorner',
    locale: 'hi_IN',
    type: 'website',
  },
};

export default function Page() {
  return <EligibilityCheckerPage />;
}
