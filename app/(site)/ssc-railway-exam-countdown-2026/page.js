import ExamCountdownPage from './ExamCountdownPage';

export const metadata = {
  title: 'SSC Railway Exam Countdown 2026 — Exam Me Kitne Din Bache Hain? | SarkariResultCorner',
  description: 'SSC CGL, Railway NTPC, UPSC, UP Police 2026 exams me kitne din bache hain? Live countdown timer dekhen. Aaj se exam tak ke din, ghante, minute aur second janein.',
  keywords: ['ssc cgl exam countdown 2026', 'railway exam countdown timer', 'sarkari exam date 2026', 'kitne din bache exam mein', 'upcoming government exam date india'],
  alternates: {
    canonical: 'https://sarkariresultcorner.com/ssc-railway-exam-countdown-2026',
  },
  openGraph: {
    title: 'SSC Railway Exam Countdown 2026 — Exam Me Kitne Din Bache Hain?',
    description: 'Live countdown timer — SSC CGL, RRB NTPC, UPSC, UP Police aur Banking exams ki remaining days, ghante, minute, second dekhein.',
    url: 'https://sarkariresultcorner.com/ssc-railway-exam-countdown-2026',
    siteName: 'SarkariResultCorner',
    locale: 'hi_IN',
    type: 'website',
  },
};

export default function Page() {
  return <ExamCountdownPage />;
}
