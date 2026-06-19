import SarkariCalendarPage from './SarkariCalendarPage';

export const metadata = {
  title: 'Sarkari Exam Calendar 2026 — Upcoming Government Exams Date List | SarkariResultCorner',
  description:
    'Sarkari exam calendar 2026 — SSC, Railway, UPSC, Banking, Police, State PSC exams ki complete schedule. Month-wise upcoming government exam dates, apply dates, admit card, result dates ek jagah.',
  keywords: [
    'sarkari exam calendar 2026',
    'upcoming government exam 2026',
    'ssc railway exam schedule 2026',
    'government job exam date list',
    'sarkari naukri calendar 2026 india',
  ],
  openGraph: {
    title: 'Sarkari Exam Calendar 2026 — All Government Exams Schedule',
    description:
      'Complete month-wise calendar of all major government exams in India for 2026.',
    url: 'https://sarkariresultcorner.com/sarkari-exam-calendar-2026-upcoming-exams',
    type: 'website',
  },
  alternates: {
    canonical:
      'https://sarkariresultcorner.com/sarkari-exam-calendar-2026-upcoming-exams',
  },
};

export default function Page() {
  return <SarkariCalendarPage />;
}
