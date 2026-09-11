import path from 'path';
import { generateJobBanner } from '../lib/bannerGenerator.js';

const samplePosts = [
  {
    title: 'Bank of Baroda LBO Recruitment 2026',
    slug: 'bank-of-baroda-lbo-recruitment-2026',
    department: 'Bank of Baroda (BOB)',
    totalPosts: '2,500 Posts',
    lastDate: '28 March 2026',
    category: 'job',
    qualification: 'Graduation in Any Stream'
  },
  {
    title: 'Railway RRB NTPC Recruitment 2026',
    slug: 'railway-rrb-ntpc-recruitment-2026',
    department: 'Railway Recruitment Boards (RRB)',
    totalPosts: '11,558 Posts',
    lastDate: '15 April 2026',
    category: 'job',
    qualification: '12th Pass / Graduate'
  },
  {
    title: 'SSC CGL 2026 Tier 1 Final Result Declared',
    slug: 'ssc-cgl-2026-tier-1-result',
    department: 'Staff Selection Commission (SSC)',
    totalPosts: '17,727 Posts',
    lastDate: 'Check Merit List',
    category: 'result',
    qualification: 'Graduate / Tier 1 Qualified'
  },
  {
    title: 'CTET July 2026 Official Answer Key Out',
    slug: 'ctet-july-2026-answer-key',
    department: 'Central Board of Secondary Education',
    totalPosts: 'Eligibility Test',
    lastDate: 'Raise Objection till 30 Mar',
    category: 'answer-key',
    qualification: 'B.Ed / D.El.Ed Qualified'
  },
  {
    title: 'ISRO Scientist & Engineer Recruitment 2026',
    slug: 'isro-scientist-engineer-recruitment-2026',
    department: 'Indian Space Research Organisation',
    totalPosts: '345 Posts',
    lastDate: '10 April 2026',
    category: 'job',
    qualification: 'B.E / B.Tech (ECE/CSE/Mech)'
  },
  {
    title: 'UPSC Civil Services IAS / IFS Prelims 2026',
    slug: 'upsc-civil-services-prelims-2026',
    department: 'Union Public Service Commission (UPSC)',
    totalPosts: '1,056 Posts',
    lastDate: '25 April 2026',
    category: 'job',
    qualification: 'Bachelor Degree in Any Stream'
  }
];

async function run() {
  console.log('Generating 6 diverse theme banners...\n');
  for (const post of samplePosts) {
    const res = await generateJobBanner(post);
    console.log(`[OK] Generated: ${res.webpFileName} -> Theme: ${res.theme.name}`);
  }
  console.log('\nAll 6 diverse sample banners generated successfully!');
}

run().catch(console.error);
