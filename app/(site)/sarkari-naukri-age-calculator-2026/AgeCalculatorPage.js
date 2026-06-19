'use client';

import React, { useState } from 'react';

// Reference date for age calculation: 01-07-2026
const REFERENCE_DATE = new Date('2026-07-01');

const EXAM_AGE_LIMITS = {
  'ssc-cgl': {
    name: 'SSC CGL (Graduate Level)',
    limits: { UR: { min: 18, max: 32 }, OBC: { min: 18, max: 35 }, SC: { min: 18, max: 37 }, ST: { min: 18, max: 37 }, EWS: { min: 18, max: 32 }, 'Ex-Serviceman': { min: 18, max: 47 } },
  },
  'ssc-chsl': {
    name: 'SSC CHSL (10+2 Level)',
    limits: { UR: { min: 18, max: 27 }, OBC: { min: 18, max: 30 }, SC: { min: 18, max: 32 }, ST: { min: 18, max: 32 }, EWS: { min: 18, max: 27 }, 'Ex-Serviceman': { min: 18, max: 42 } },
  },
  'ssc-mts': {
    name: 'SSC MTS (Multi Tasking Staff)',
    limits: { UR: { min: 18, max: 25 }, OBC: { min: 18, max: 28 }, SC: { min: 18, max: 30 }, ST: { min: 18, max: 30 }, EWS: { min: 18, max: 25 }, 'Ex-Serviceman': { min: 18, max: 40 } },
  },
  'ssc-gd': {
    name: 'SSC GD Constable',
    limits: { UR: { min: 18, max: 25 }, OBC: { min: 18, max: 28 }, SC: { min: 18, max: 30 }, ST: { min: 18, max: 30 }, EWS: { min: 18, max: 25 }, 'Ex-Serviceman': { min: 18, max: 40 } },
  },
  'railway-ntpc': {
    name: 'Railway NTPC (RRB NTPC)',
    limits: { UR: { min: 18, max: 36 }, OBC: { min: 18, max: 39 }, SC: { min: 18, max: 41 }, ST: { min: 18, max: 41 }, EWS: { min: 18, max: 36 }, 'Ex-Serviceman': { min: 18, max: 51 } },
  },
  'railway-groupd': {
    name: 'Railway Group D (Level-1)',
    limits: { UR: { min: 18, max: 36 }, OBC: { min: 18, max: 39 }, SC: { min: 18, max: 41 }, ST: { min: 18, max: 41 }, EWS: { min: 18, max: 36 }, 'Ex-Serviceman': { min: 18, max: 51 } },
  },
  'up-police': {
    name: 'UP Police Constable / SI',
    limits: { UR: { min: 18, max: 25 }, OBC: { min: 18, max: 28 }, SC: { min: 18, max: 30 }, ST: { min: 18, max: 30 }, EWS: { min: 18, max: 25 }, 'Ex-Serviceman': { min: 18, max: 40 } },
  },
  'ibps-po': {
    name: 'IBPS PO (Bank PO)',
    limits: { UR: { min: 20, max: 30 }, OBC: { min: 20, max: 33 }, SC: { min: 20, max: 35 }, ST: { min: 20, max: 35 }, EWS: { min: 20, max: 30 }, 'Ex-Serviceman': { min: 20, max: 45 } },
  },
  'ibps-clerk': {
    name: 'IBPS Clerk (Bank Clerk)',
    limits: { UR: { min: 20, max: 28 }, OBC: { min: 20, max: 31 }, SC: { min: 20, max: 33 }, ST: { min: 20, max: 33 }, EWS: { min: 20, max: 28 }, 'Ex-Serviceman': { min: 20, max: 43 } },
  },
  'upsc-ias': {
    name: 'UPSC IAS / Civil Services',
    limits: { UR: { min: 21, max: 32 }, OBC: { min: 21, max: 35 }, SC: { min: 21, max: 37 }, ST: { min: 21, max: 37 }, EWS: { min: 21, max: 32 }, 'Ex-Serviceman': { min: 21, max: 37 } },
  },
};

const CATEGORIES = ['UR', 'OBC', 'SC', 'ST', 'EWS', 'Ex-Serviceman'];

function calculateAge(dob) {
  const birth = new Date(dob);
  let years = REFERENCE_DATE.getFullYear() - birth.getFullYear();
  let months = REFERENCE_DATE.getMonth() - birth.getMonth();
  let days = REFERENCE_DATE.getDate() - birth.getDate();

  if (days < 0) {
    months--;
    const prevMonth = new Date(REFERENCE_DATE.getFullYear(), REFERENCE_DATE.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) {
    years--;
    months += 12;
  }
  return { years, months, days };
}

const inputStyle = {
  width: '100%',
  padding: '1rem',
  borderRadius: '0.75rem',
  background: 'rgba(255,255,255,0.05)',
  color: 'white',
  border: '1px solid rgba(255,255,255,0.08)',
  outline: 'none',
  fontSize: '1rem',
};

const labelStyle = {
  display: 'block',
  marginBottom: '0.5rem',
  fontSize: '0.9rem',
  fontWeight: 600,
  color: '#94a3b8',
};

const cardStyle = {
  background: 'rgba(30, 41, 59, 0.4)',
  backdropFilter: 'blur(16px)',
  borderRadius: '1.5rem',
  border: '1px solid rgba(255,255,255,0.05)',
  padding: '2.5rem',
  boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
};

export default function AgeCalculatorPage() {
  const [selectedExam, setSelectedExam] = useState('ssc-cgl');
  const [selectedCategory, setSelectedCategory] = useState('UR');
  const [dob, setDob] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleCalculate = (e) => {
    e.preventDefault();
    setError('');
    if (!dob) {
      setError('Kripya apni Date of Birth enter karein.');
      return;
    }

    const age = calculateAge(dob);
    const examData = EXAM_AGE_LIMITS[selectedExam];
    const limits = examData.limits[selectedCategory];

    const ageInYearsDecimal = age.years + age.months / 12 + age.days / 365;
    const isEligible = age.years >= limits.min && (age.years < limits.max || (age.years === limits.max && age.months === 0 && age.days === 0));

    let verdict = '';
    let verdictColor = '';
    let verdictEmoji = '';

    if (age.years < limits.min) {
      verdict = 'Abhi Aap Bahut Chhote Hain — Age Limit Poori Nahi Hui';
      verdictColor = '#f59e0b';
      verdictEmoji = '⏳';
    } else if (isEligible) {
      verdict = 'Badhaai Ho! Aap Is Exam Ke Liye ELIGIBLE Hain!';
      verdictColor = '#10b981';
      verdictEmoji = '✅';
    } else {
      verdict = 'Dukh Ki Baat — Age Limit Cross Ho Gayi Hai';
      verdictColor = '#ef4444';
      verdictEmoji = '❌';
    }

    const yearsLeft = isEligible ? (limits.max - age.years - (age.months > 0 || age.days > 0 ? 1 : 0)) : 0;

    setResult({
      age,
      limits,
      isEligible,
      verdict,
      verdictColor,
      verdictEmoji,
      examName: examData.name,
      yearsLeft: Math.max(0, yearsLeft),
      ageUnder: age.years < limits.min,
    });
  };

  return (
    <div className="sarkari-wrapper" style={{ padding: '2rem 1rem', minHeight: '100vh', background: '#0b0f19' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>

        {/* Hero */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <span style={{
            background: 'rgba(59,130,246,0.12)',
            color: '#60a5fa',
            padding: '0.5rem 1.25rem',
            borderRadius: '999px',
            fontWeight: 700,
            fontSize: '0.9rem',
            display: 'inline-block',
            marginBottom: '1rem',
            border: '1px solid rgba(59,130,246,0.2)',
          }}>
            🎂 Free Age Eligibility Tool
          </span>
          <h1 style={{
            fontSize: 'clamp(1.8rem, 5vw, 2.8rem)',
            fontWeight: 800,
            color: 'white',
            margin: '0.5rem 0',
            lineHeight: '1.2',
          }}>
            Sarkari Naukri{' '}
            <span style={{
              background: 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              Age Calculator 2026
            </span>
          </h1>
          <p style={{ fontSize: '1.05rem', color: '#94a3b8', maxWidth: '580px', margin: '0.75rem auto 0', lineHeight: '1.65' }}>
            Apni Date of Birth enter karein aur turant janein ki aap SSC, Railway, Police, Bank ya UPSC ke liye eligible hain ya nahi — category-wise age relaxation ke saath.
          </p>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.5rem' }}>
            📅 Reference Date: 01 July 2026 (Calculation automatically is date se hoti hai)
          </p>
        </div>

        {/* Main Tool Card */}
        <div style={cardStyle}>
          <h2 style={{ color: '#60a5fa', marginBottom: '2rem', fontSize: '1.3rem', fontWeight: 700 }}>
            🔍 Apna Exam aur DOB Select Karein
          </h2>

          <form onSubmit={handleCalculate}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>

              {/* Exam Select */}
              <div>
                <label style={labelStyle}>Exam Select Karein</label>
                <select
                  value={selectedExam}
                  onChange={(e) => { setSelectedExam(e.target.value); setResult(null); }}
                  style={inputStyle}
                >
                  {Object.entries(EXAM_AGE_LIMITS).map(([key, val]) => (
                    <option key={key} value={key} style={{ background: '#16161d', color: 'white' }}>
                      {val.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Category Select */}
              <div>
                <label style={labelStyle}>Apni Category Chunein</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => { setSelectedCategory(e.target.value); setResult(null); }}
                  style={inputStyle}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat} style={{ background: '#16161d', color: 'white' }}>
                      {cat === 'UR' ? 'UR / General (Unreserved)' :
                       cat === 'OBC' ? 'OBC (Other Backward Class)' :
                       cat === 'SC' ? 'SC (Scheduled Caste)' :
                       cat === 'ST' ? 'ST (Scheduled Tribe)' :
                       cat === 'EWS' ? 'EWS (Economically Weaker Section)' :
                       'Ex-Serviceman (Pūrva Sainik)'}
                    </option>
                  ))}
                </select>
              </div>

              {/* DOB Input */}
              <div>
                <label style={labelStyle}>Date of Birth (DOB) Darj Karein</label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => { setDob(e.target.value); setResult(null); }}
                  max="2026-07-01"
                  min="1970-01-01"
                  style={{ ...inputStyle, colorScheme: 'dark' }}
                />
              </div>
            </div>

            {error && (
              <p style={{ color: '#ef4444', marginBottom: '1rem', fontSize: '0.9rem' }}>⚠️ {error}</p>
            )}

            <button
              type="submit"
              style={{
                width: '100%',
                padding: '1.1rem',
                borderRadius: '0.75rem',
                background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                color: 'white',
                fontWeight: 700,
                fontSize: '1.1rem',
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 4px 20px rgba(59,130,246,0.4)',
                transition: 'transform 0.1s',
              }}
            >
              🎂 Age Calculate Karein — Abhi Check Karein
            </button>
          </form>

          {/* Result Card */}
          {result && (
            <div style={{
              marginTop: '2rem',
              background: 'rgba(255,255,255,0.03)',
              borderRadius: '1rem',
              border: `1px solid ${result.verdictColor}33`,
              padding: '2rem',
              animation: 'fadeIn 0.3s ease',
            }}>
              {/* Verdict Banner */}
              <div style={{
                background: `${result.verdictColor}18`,
                border: `1px solid ${result.verdictColor}44`,
                borderRadius: '0.75rem',
                padding: '1rem 1.5rem',
                marginBottom: '1.5rem',
                textAlign: 'center',
              }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>{result.verdictEmoji}</div>
                <div style={{ color: result.verdictColor, fontWeight: 800, fontSize: '1.15rem' }}>{result.verdict}</div>
                <div style={{ color: '#94a3b8', fontSize: '0.9rem', marginTop: '0.25rem' }}>
                  Exam: <strong style={{ color: 'white' }}>{result.examName}</strong> | Category: <strong style={{ color: '#60a5fa' }}>{selectedCategory}</strong>
                </div>
              </div>

              {/* Age Breakdown */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                <div style={{ background: 'rgba(59,130,246,0.08)', borderRadius: '0.75rem', padding: '1rem', textAlign: 'center', border: '1px solid rgba(59,130,246,0.15)' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: '#60a5fa' }}>{result.age.years}</div>
                  <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Saal (Years)</div>
                </div>
                <div style={{ background: 'rgba(59,130,246,0.08)', borderRadius: '0.75rem', padding: '1rem', textAlign: 'center', border: '1px solid rgba(59,130,246,0.15)' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: '#60a5fa' }}>{result.age.months}</div>
                  <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Maheene (Months)</div>
                </div>
                <div style={{ background: 'rgba(59,130,246,0.08)', borderRadius: '0.75rem', padding: '1rem', textAlign: 'center', border: '1px solid rgba(59,130,246,0.15)' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: '#60a5fa' }}>{result.age.days}</div>
                  <div style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Din (Days)</div>
                </div>
              </div>

              {/* Age Limit Info */}
              <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '0.75rem', padding: '1rem 1.5rem' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <tbody>
                    <tr>
                      <td style={{ color: '#94a3b8', padding: '0.4rem 0', fontSize: '0.9rem' }}>Minimum Age (Is Exam Ke Liye)</td>
                      <td style={{ color: 'white', fontWeight: 700, textAlign: 'right' }}>{result.limits.min} Saal</td>
                    </tr>
                    <tr>
                      <td style={{ color: '#94a3b8', padding: '0.4rem 0', fontSize: '0.9rem' }}>Maximum Age ({selectedCategory} Category)</td>
                      <td style={{ color: '#10b981', fontWeight: 700, textAlign: 'right' }}>{result.limits.max} Saal</td>
                    </tr>
                    <tr>
                      <td style={{ color: '#94a3b8', padding: '0.4rem 0', fontSize: '0.9rem' }}>Aapki Calculated Age</td>
                      <td style={{ color: '#60a5fa', fontWeight: 700, textAlign: 'right' }}>
                        {result.age.years} Saal {result.age.months} Maah {result.age.days} Din
                      </td>
                    </tr>
                    {result.isEligible && result.yearsLeft > 0 && (
                      <tr>
                        <td style={{ color: '#94a3b8', padding: '0.4rem 0', fontSize: '0.9rem' }}>Aur Kitne Saal Bache Hain?</td>
                        <td style={{ color: '#f59e0b', fontWeight: 700, textAlign: 'right' }}>~{result.yearsLeft} Saal</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <p style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '1rem', textAlign: 'center' }}>
                * Yeh calculation 01-07-2026 reference date par based hai. Official notification zaroor check karein.
              </p>
            </div>
          )}
        </div>

        {/* ========== SEO CONTENT SECTION ========== */}
        <div style={{ marginTop: '4rem', color: '#cbd5e1', lineHeight: '1.8', fontSize: '1rem' }}>

          {/* H2 #1 */}
          <section style={{ marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'white', marginBottom: '1rem', borderLeft: '4px solid #3b82f6', paddingLeft: '1rem' }}>
              Sarkari Naukri Ke Liye Age Calculator Kaise Use Karein? Step-by-Step Guide
            </h2>
            <p>
              Hamara <strong style={{ color: '#60a5fa' }}>Sarkari Naukri Age Calculator 2026</strong> bilkul free aur use karna bahut aasaan hai. Iska fayda uthane ke liye aapko koi registration ya login ki zaroorat nahi hai. Bas neeche diye gaye steps follow karein:
            </p>
            <ul style={{ paddingLeft: '1.5rem', marginTop: '0.75rem', lineHeight: '2' }}>
              <li><strong>Step 1:</strong> Pehle dropdown se apna target exam select karein — jaise SSC CGL, Railway NTPC, UP Police, IBPS PO ya UPSC IAS.</li>
              <li><strong>Step 2:</strong> Apni category chunein — UR (General), OBC, SC, ST, EWS ya Ex-Serviceman. Har category ke liye alag age relaxation hoti hai isliye sahi category chunna zaroori hai.</li>
              <li><strong>Step 3:</strong> Apni Date of Birth (DOB) date picker mein enter karein. Calculator automatically 01 July 2026 ko reference date maan ke aapki exact age calculate karta hai.</li>
              <li><strong>Step 4:</strong> "Age Calculate Karein" button par click karein aur second ke andar apna result dekhen.</li>
              <li><strong>Step 5:</strong> Result mein aapko milega — aapki exact age (saal, maheene, din mein), us exam ki age limit aapki category ke liye, aur ek clear verdict ki aap eligible hain ya nahi.</li>
            </ul>
            <p style={{ marginTop: '0.75rem' }}>
              Yeh tool specially UP, Bihar, Rajasthan, MP aur Uttarakhand ke un lakho students ke liye banaya gaya hai jo alag-alag exams mein baithe hain ya baithne ki soch rahe hain. Ab baar baar calculation karne ki zaroorat nahi — ek baar mein sabkuch pata chal jaayega.
            </p>
          </section>

          {/* H2 #2 — Table */}
          <section style={{ marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'white', marginBottom: '1rem', borderLeft: '4px solid #3b82f6', paddingLeft: '1rem' }}>
              Sabhi Major Exams Ki Age Limit 2026 — Category-Wise Poori List
            </h2>
            <p style={{ marginBottom: '1rem' }}>
              Neeche diye gaye table mein sabhi important government exams ki age limit (minimum aur maximum) har category ke liye clearly di gayi hai. Yeh data 2026 ke latest notifications par based hai:
            </p>
            <div style={{ overflowX: 'auto', borderRadius: '1rem', border: '1px solid rgba(255,255,255,0.07)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '700px' }}>
                <thead>
                  <tr style={{ background: 'rgba(59,130,246,0.15)' }}>
                    {['Exam', 'UR (Min-Max)', 'OBC (Min-Max)', 'SC/ST (Min-Max)', 'EWS (Min-Max)'].map(h => (
                      <th key={h} style={{ padding: '0.85rem 1rem', textAlign: 'left', color: '#60a5fa', fontWeight: 700, fontSize: '0.85rem', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['SSC CGL', '18-32', '18-35', '18-37', '18-32'],
                    ['SSC CHSL', '18-27', '18-30', '18-32', '18-27'],
                    ['SSC MTS', '18-25', '18-28', '18-30', '18-25'],
                    ['SSC GD Constable', '18-25', '18-28', '18-30', '18-25'],
                    ['Railway NTPC', '18-36', '18-39', '18-41', '18-36'],
                    ['Railway Group D', '18-36', '18-39', '18-41', '18-36'],
                    ['UP Police', '18-25', '18-28', '18-30', '18-25'],
                    ['IBPS PO', '20-30', '20-33', '20-35', '20-30'],
                    ['IBPS Clerk', '20-28', '20-31', '20-33', '20-28'],
                    ['UPSC IAS', '21-32', '21-35', '21-37', '21-32'],
                  ].map(([exam, ur, obc, scst, ews], i) => (
                    <tr key={exam} style={{ background: i % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'transparent' }}>
                      <td style={{ padding: '0.75rem 1rem', color: 'white', fontWeight: 600, fontSize: '0.9rem', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>{exam}</td>
                      <td style={{ padding: '0.75rem 1rem', color: '#94a3b8', fontSize: '0.85rem', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>{ur} Saal</td>
                      <td style={{ padding: '0.75rem 1rem', color: '#94a3b8', fontSize: '0.85rem', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>{obc} Saal</td>
                      <td style={{ padding: '0.75rem 1rem', color: '#94a3b8', fontSize: '0.85rem', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>{scst} Saal</td>
                      <td style={{ padding: '0.75rem 1rem', color: '#94a3b8', fontSize: '0.85rem', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>{ews} Saal</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p style={{ marginTop: '0.75rem', color: '#64748b', fontSize: '0.85rem' }}>
              * Upar di gayi age limits approximate hain. Final age limit official notification se confirm karein. Vibhinn states mein alag niyam ho sakte hain.
            </p>
          </section>

          {/* H2 #3 */}
          <section style={{ marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'white', marginBottom: '1rem', borderLeft: '4px solid #3b82f6', paddingLeft: '1rem' }}>
              Age Relaxation Kya Hoti Hai? OBC, SC, ST, EWS Ke Liye Complete Guide
            </h2>
            <p>
              <strong style={{ color: '#60a5fa' }}>Age Relaxation</strong> matlab yeh hai ki kuch reserved categories ko maximum age limit mein kuch saalon ki choot di jaati hai. Yeh Indian government ki ek special provision hai jo socially aur economically pichde vargon ko sarkari naukri mein equal opportunity deti hai.
            </p>
            <p style={{ marginTop: '0.75rem' }}>
              <strong style={{ color: 'white' }}>OBC (Other Backward Class):</strong> OBC candidates ko generally <strong style={{ color: '#10b981' }}>3 saal ki extra choot</strong> milti hai UR category ke upper age limit ke upar. Matlab agar UR ke liye max age 32 hai, toh OBC ke liye 35 hogi. Lekin OBC candidates ke paas valid NCL (Non-Creamy Layer) certificate hona chahiye. Creamy layer OBC ko yeh benefit nahi milta.
            </p>
            <p style={{ marginTop: '0.75rem' }}>
              <strong style={{ color: 'white' }}>SC/ST (Scheduled Caste / Scheduled Tribe):</strong> SC aur ST candidates ko <strong style={{ color: '#10b981' }}>5 saal ki extra choot</strong> milti hai UR ke upper age limit ke upar. Yeh sabse badi relaxation hai. Railway Group D mein yeh 18-41 saal tak pahuncha deti hai!
            </p>
            <p style={{ marginTop: '0.75rem' }}>
              <strong style={{ color: 'white' }}>EWS (Economically Weaker Section):</strong> EWS candidates ko UR ke barabar hi age limit milti hai — koi extra relaxation nahi hoti. Lekin reservation ke fayde zaroor milte hain vacancies mein. EWS ke liye 8 lakh se kam annual family income honi chahiye.
            </p>
            <p style={{ marginTop: '0.75rem' }}>
              <strong style={{ color: 'white' }}>Ex-Serviceman (Pūrva Sainik):</strong> Purv sainikon ko sabse zyada age relaxation milti hai — generally 3 saal plus military service years. Isliye kuch exams mein yeh 45-51 saal tak eligible hote hain.
            </p>
            <p style={{ marginTop: '0.75rem' }}>
              <strong style={{ color: 'white' }}>PWD (Divyang / Disabled Candidates):</strong> Divyang candidates ko bhi 10 saal ki relaxation milti hai UR category mein, aur SC/ST ko alag se bhi. Hamara calculator filhaal main categories cover karta hai. PWD ke liye official notification zaroor padhen.
            </p>
            <p style={{ marginTop: '0.75rem' }}>
              <strong>Yaad rakhein:</strong> Age relaxation sirf reserved category candidates ke liye hoti hai. General/UR candidates ke liye koi age relaxation nahi hoti — except widows aur divorced women ke kuch special cases mein.
            </p>
          </section>

          {/* H2 #4 */}
          <section style={{ marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'white', marginBottom: '1rem', borderLeft: '4px solid #ef4444', paddingLeft: '1rem' }}>
              Age Limit Cross Ho Gayi? Ab Kya Karein? Alternative Career Options
            </h2>
            <p>
              Agar aapki age kisi exam ke liye cross ho gayi hai toh ghabrane ki zaroorat nahi! Bahut saare options hain jinhe aap explore kar sakte hain:
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
              {[
                { title: '🏛️ State PSC Exams', desc: 'Kai states mein age limit 40-45 saal tak hoti hai. UP PSC, BPSC, RPSC, MPPSC explore karein — inki upper age limit federal exams se zyada hoti hai.' },
                { title: '🏦 RBI, SEBI, NABARD', desc: 'Kuch central financial institutions mein age limit thodi zyada hoti hai (35-40 saal). Agar finance background hai toh yeh try karein.' },
                { title: '📚 Teaching Jobs (TET/CTET)', desc: 'Teacher banने ke liye age limit alag hoti hai — kai states mein 40+ saal wale bhi eligible hote hain. CTET pass karke government school teacher ban sakte hain.' },
                { title: '🛡️ Para-Military Forces', desc: 'CISF, BSF, CRPF mein direct constable age limit 25-28 saal hai, lekin departmental promotion ke through age limit zyada hoti hai.' },
                { title: '💼 Railway (Departmental Quota)', desc: 'Agar aap already kisi sarkari department mein hain toh departmental candidates ke liye age limit 40-45 saal tak ho sakti hai.' },
                { title: '🏢 PSU Jobs (BHEL, ONGC, etc.)', desc: 'Public Sector Undertakings mein age limit usually 30-35 saal hoti hai aur yahan opportunities kaafi hain — salary bhi bahut achhi hoti hai.' },
              ].map(({ title, desc }) => (
                <div key={title} style={{ background: 'rgba(30,41,59,0.4)', borderRadius: '0.75rem', padding: '1rem 1.25rem', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ fontWeight: 700, color: 'white', marginBottom: '0.5rem' }}>{title}</div>
                  <div style={{ color: '#94a3b8', fontSize: '0.875rem', lineHeight: '1.6' }}>{desc}</div>
                </div>
              ))}
            </div>
            <p style={{ marginTop: '1rem' }}>
              Remember karo — bahut saare successful log 30+ age mein bhi sarkari naukri paate hain. Determinaion aur sahi strategy se abhi bhi bahut kuch possible hai. Age sirf ek number hai, aapka effort aur dedication zyada matter karta hai!
            </p>
          </section>

          {/* H2 #5 — FAQ */}
          <section style={{ marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'white', marginBottom: '1.5rem', borderLeft: '4px solid #3b82f6', paddingLeft: '1rem' }}>
              Frequently Asked Questions (FAQ) — Sarkari Naukri Age Limit
            </h2>
            {[
              {
                q: 'Railway ke liye age limit kya hai?',
                a: 'Railway NTPC aur Railway Group D dono ke liye age limit same hai — UR category mein 18 se 36 saal. OBC candidates ke liye 18-39 saal aur SC/ST ke liye 18-41 saal. EWS ke liye bhi UR jaise 18-36 saal hi hoti hai. Ex-servicemen ke liye yeh 51 saal tak ho sakti hai. Railway ki age limit anya SSC exams se thodi zyada hoti hai isliye jo CGL ya CHSL se age out ho gaye hain woh Railway ke liye try kar sakte hain.',
              },
              {
                q: 'OBC ko kitni age relaxation milti hai?',
                a: 'OBC candidates ko UR category se 3 saal ki extra relaxation milti hai. Matlab agar kisi exam mein UR ki upper age limit 32 saal hai, toh OBC ke liye 35 saal hogi. Lekin yeh relaxation sirf un OBC candidates ko milti hai jo Non-Creamy Layer (NCL) mein aate hain. Iske liye valid OBC-NCL certificate hona zaroori hai jo generally 3 saal ki validity rakhta hai. Agar aapki family income 8 lakh per annum se zyada hai toh aap Creamy Layer mein aate hain aur relaxation nahi milegi.',
              },
              {
                q: '35 saal mein kaunsi sarkari naukri milti hai?',
                a: '35 saal ki age mein abhi bhi kaafi options hain! Railway NTPC aur Group D ke liye OBC ke liye 39 aur SC/ST ke liye 41 saal tak eligible hain. SSC CGL mein bhi OBC ke liye 35 saal tak hai. UPSC IAS mein OBC ke liye 35 saal tak 6 attempts milte hain. Alag-alag state PSC exams mein age limit 40 saal ya zyada hoti hai. Bank exams mein IBPS PO ke liye SC/ST category mein 35 saal tak eligible hain. Teaching jobs jaise KVS, NVS mein bhi 35-40 saal walon ko mauka milta hai.',
              },
              {
                q: 'Age limit ki calculation kab se hoti hai?',
                a: 'Har exam ki apni reference date hoti hai jis din se age calculate ki jaati hai. Zyada tar sarkari exams mein yeh reference date notification issue hone ki date ya form bharne ki last date hoti hai. Kuch exams mein yeh fixed hoti hai — jaise 1 January ya 1 July. Hamara calculator 01-07-2026 ko reference date maan ke calculate karta hai. Official notification mein "Age as on" ya "Upper Age Limit" ke saath date likhi hoti hai — wahi final hoti hai. Isliye sirf hamara calculator dekh ke satisfied mat ho jaiye, official notification bhi zaroor padhen.',
              },
            ].map(({ q, a }, i) => (
              <div key={i} style={{
                background: 'rgba(30,41,59,0.35)',
                borderRadius: '0.75rem',
                border: '1px solid rgba(255,255,255,0.06)',
                padding: '1.25rem 1.5rem',
                marginBottom: '1rem',
              }}>
                <div style={{ color: '#60a5fa', fontWeight: 700, marginBottom: '0.5rem', fontSize: '1rem' }}>
                  ❓ {q}
                </div>
                <div style={{ color: '#94a3b8', lineHeight: '1.7', fontSize: '0.92rem' }}>{a}</div>
              </div>
            ))}
          </section>

          {/* Closing CTA */}
          <div style={{
            background: 'rgba(59,130,246,0.08)',
            border: '1px solid rgba(59,130,246,0.2)',
            borderRadius: '1rem',
            padding: '2rem',
            textAlign: 'center',
          }}>
            <h3 style={{ color: 'white', fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              🎯 Tayaar Hain? Apna Exam Select Karein Aur Age Check Karein!
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '0.95rem', marginBottom: '1rem' }}>
              Upar scroll karein aur tool mein apna DOB enter karein. Sabhi major 2026 exams ke liye age eligibility ek second mein check karein.
            </p>
            <p style={{ color: '#64748b', fontSize: '0.8rem' }}>
              SarkariResultCorner.com — Aapka Bharosa, Humara Vachan. Latest Sarkari Jobs, Results aur Age Eligibility — Ek Jagah Par.
            </p>
          </div>

        </div>
        {/* End SEO Content */}

      </div>
    </div>
  );
}
