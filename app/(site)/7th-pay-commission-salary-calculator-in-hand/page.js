import { Suspense } from 'react';
import SalaryCalculatorPage from './SalaryCalculatorPage';

export const metadata = {
  title: '7th Pay Commission Salary Calculator 2026 — In-Hand Salary Kitni Hogi | SarkariResultCorner',
  description: 'Free 7th Pay Commission Salary Calculator 2026. Pay Level 1-14 select karein, city class X/Y/Z chunein aur in-hand salary calculate karein. Basic Pay, DA, HRA, TA, NPS deduction sab kuch dekhen.',
  keywords: ['7th pay commission salary calculator', 'sarkari naukri salary calculator', 'in hand salary calculator government job', 'pay level salary calculator india', 'da hra ta calculator 7th cpc'],
  openGraph: {
    title: '7th Pay Commission Salary Calculator — In-Hand Salary Janein',
    description: 'Calculate your exact government job salary with 7th Pay Commission pay matrix.',
    url: 'https://sarkariresultcorner.com/7th-pay-commission-salary-calculator-in-hand',
    type: 'website',
  },
  alternates: {
    canonical: 'https://sarkariresultcorner.com/7th-pay-commission-salary-calculator-in-hand',
  },
};

export default function Page() {
  return (
    <Suspense fallback={<div style={{ color: 'white', textAlign: 'center', padding: '4rem' }}>Loading...</div>}>
      <SalaryCalculatorPage />
    </Suspense>
  );
}
