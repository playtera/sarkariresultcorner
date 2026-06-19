'use client';

import React, { useState } from 'react';

const EDU_RANK = { '8th Pass': 1, '10th Pass': 2, '12th Pass': 3, 'Graduation': 4, 'Post Graduation': 5 };

const EXAM_RULES = {
  'SSC CGL': {
    minAge: 18,
    maxAge: { UR: 32, OBC: 35, SC: 37, ST: 37, EWS: 32, ExSM: 37 },
    edu: 'Graduation',
    eduRank: 4,
    description: 'Graduate-level multi-post exam',
    icon: '📋',
    color: '#3b82f6',
    category: 'SSC',
    applyLink: 'https://ssc.gov.in',
  },
  'SSC CHSL': {
    minAge: 18,
    maxAge: { UR: 27, OBC: 30, SC: 32, ST: 32, EWS: 27, ExSM: 32 },
    edu: '12th Pass',
    eduRank: 3,
    description: 'Clerk, Data Entry Operator, Postal Asst',
    icon: '📄',
    color: '#3b82f6',
    category: 'SSC',
    applyLink: 'https://ssc.gov.in',
  },
  'SSC MTS': {
    minAge: 18,
    maxAge: { UR: 25, OBC: 28, SC: 30, ST: 30, EWS: 25, ExSM: 30 },
    edu: '10th Pass',
    eduRank: 2,
    description: 'Multi Tasking Staff (Non-Technical)',
    icon: '🔧',
    color: '#3b82f6',
    category: 'SSC',
    applyLink: 'https://ssc.gov.in',
  },
  'SSC GD Constable': {
    minAge: 18,
    maxAge: { UR: 25, OBC: 28, SC: 30, ST: 30, EWS: 25, ExSM: 30 },
    edu: '10th Pass',
    eduRank: 2,
    description: 'General Duty Constable in Paramilitary',
    icon: '🪖',
    color: '#3b82f6',
    category: 'SSC',
    applyLink: 'https://ssc.gov.in',
  },
  'Railway NTPC': {
    minAge: 18,
    maxAge: { UR: 36, OBC: 39, SC: 41, ST: 41, EWS: 36, ExSM: 41 },
    edu: '12th Pass',
    eduRank: 3,
    description: 'Non-Technical Popular Categories',
    icon: '🚂',
    color: '#f59e0b',
    category: 'Railway',
    applyLink: 'https://rrbapply.gov.in',
  },
  'Railway Group D': {
    minAge: 18,
    maxAge: { UR: 36, OBC: 39, SC: 41, ST: 41, EWS: 36, ExSM: 41 },
    edu: '10th Pass',
    eduRank: 2,
    description: 'Track Maintainer, Helper, Porter etc.',
    icon: '🛤️',
    color: '#f59e0b',
    category: 'Railway',
    applyLink: 'https://rrbapply.gov.in',
  },
  'UPSC IAS': {
    minAge: 21,
    maxAge: { UR: 32, OBC: 35, SC: 37, ST: 37, EWS: 32, ExSM: 37 },
    edu: 'Graduation',
    eduRank: 4,
    description: 'Civil Services — IAS, IPS, IFS etc.',
    icon: '⚖️',
    color: '#a855f7',
    category: 'UPSC',
    applyLink: 'https://upsc.gov.in',
  },
  'IBPS PO': {
    minAge: 20,
    maxAge: { UR: 30, OBC: 33, SC: 35, ST: 35, EWS: 30, ExSM: 35 },
    edu: 'Graduation',
    eduRank: 4,
    description: 'Probationary Officer in Public Banks',
    icon: '🏦',
    color: '#10b981',
    category: 'Banking',
    applyLink: 'https://ibps.in',
  },
  'IBPS Clerk': {
    minAge: 20,
    maxAge: { UR: 28, OBC: 31, SC: 33, ST: 33, EWS: 28, ExSM: 33 },
    edu: 'Graduation',
    eduRank: 4,
    description: 'Clerical Cadre in Public Banks',
    icon: '🏧',
    color: '#10b981',
    category: 'Banking',
    applyLink: 'https://ibps.in',
  },
};

const EXAM_KEYS = Object.keys(EXAM_RULES);

const CATEGORIES = ['UR', 'OBC', 'SC', 'ST', 'EWS', 'ExSM'];
const GENDERS = ['Male', 'Female', 'Transgender'];
const EDU_OPTIONS = ['8th Pass', '10th Pass', '12th Pass', 'Graduation', 'Post Graduation'];

const CAT_LABELS = {
  UR: 'General (UR)',
  OBC: 'OBC (Non-Creamy)',
  SC: 'SC',
  ST: 'ST',
  EWS: 'EWS',
  ExSM: 'Ex-Serviceman',
};

const STEP_LABELS = ['Exam Chunein', 'Details Bharein', 'Result Dekhein'];

export default function EligibilityCheckerPage() {
  const [step, setStep] = useState(1);
  const [selectedExam, setSelectedExam] = useState('');
  const [age, setAge] = useState('');
  const [education, setEducation] = useState('');
  const [category, setCategory] = useState('UR');
  const [gender, setGender] = useState('Male');
  const [result, setResult] = useState(null);

  const handleExamSelect = (exam) => {
    setSelectedExam(exam);
    setResult(null);
  };

  const handleCheck = () => {
    if (!selectedExam || !age || !education) return;
    const rules = EXAM_RULES[selectedExam];
    const numAge = parseInt(age, 10);
    const userEduRank = EDU_RANK[education] || 0;

    const maxAge = rules.maxAge[category] || rules.maxAge['UR'];
    const ageOk = numAge >= rules.minAge && numAge <= maxAge;
    const eduOk = userEduRank >= rules.eduRank;

    const isEligible = ageOk && eduOk;

    // Suggest alternate exams if not eligible
    const suggestions = [];
    if (!isEligible) {
      EXAM_KEYS.forEach(examKey => {
        if (examKey === selectedExam) return;
        const r = EXAM_RULES[examKey];
        const mxAge = r.maxAge[category] || r.maxAge['UR'];
        const aOk = numAge >= r.minAge && numAge <= mxAge;
        const eOk = userEduRank >= r.eduRank;
        if (aOk && eOk) suggestions.push(examKey);
      });
    }

    setResult({ ageOk, eduOk, isEligible, numAge, maxAge, rules, suggestions });
    setStep(3);
  };

  const reset = () => {
    setStep(1);
    setSelectedExam('');
    setAge('');
    setEducation('');
    setCategory('UR');
    setGender('Male');
    setResult(null);
  };

  const cardStyle = {
    background: 'rgba(30, 41, 59, 0.4)',
    backdropFilter: 'blur(16px)',
    borderRadius: '1.5rem',
    border: '1px solid rgba(255,255,255,0.05)',
    padding: '2.5rem',
    boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
  };

  const inputStyle = {
    width: '100%',
    padding: '1rem',
    borderRadius: '0.75rem',
    background: 'rgba(255,255,255,0.05)',
    color: 'white',
    border: '1px solid rgba(255,255,255,0.08)',
    outline: 'none',
    fontSize: '1rem',
    boxSizing: 'border-box',
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '0.5rem',
    fontSize: '0.9rem',
    fontWeight: 600,
    color: '#94a3b8',
  };

  const btnStyle = {
    background: '#3b82f6',
    color: 'white',
    fontWeight: 700,
    padding: '1rem 2rem',
    borderRadius: '0.75rem',
    border: 'none',
    cursor: 'pointer',
    boxShadow: '0 4px 15px rgba(59,130,246,0.4)',
    fontSize: '1rem',
    transition: 'all 0.2s ease',
  };

  return (
    <div className="sarkari-wrapper" style={{ padding: '3rem 1.5rem', minHeight: '100vh', background: '#0b0f19' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>

        {/* Hero */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <span style={{
            background: 'rgba(16,185,129,0.1)', color: '#34d399',
            padding: '0.5rem 1.25rem', borderRadius: '999px', fontWeight: 700,
            fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '8px',
            marginBottom: '1rem', border: '1px solid rgba(16,185,129,0.2)',
          }}>
            ✅ Free Eligibility Checker Tool
          </span>
          <h1 style={{
            fontSize: 'clamp(1.8rem, 5vw, 2.8rem)', fontWeight: 800, color: 'white',
            margin: '0.5rem 0', lineHeight: 1.2,
          }}>
            Sarkari Naukri Eligibility Checker 2026 —{' '}
            <span style={{ background: 'linear-gradient(135deg, #34d399, #10b981)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Online Check Karein
            </span>
          </h1>
          <p style={{ fontSize: '1.05rem', color: '#94a3b8', maxWidth: '600px', margin: '0.75rem auto 0', lineHeight: 1.6 }}>
            SSC, Railway, Bank, UPSC, Police — apna age, education aur category enter karo aur 10 second mein janein ki aap eligible hain ya nahi.
          </p>
        </div>

        {/* Step Indicator */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0', marginBottom: '2.5rem', flexWrap: 'wrap' }}>
          {STEP_LABELS.map((label, i) => {
            const sNum = i + 1;
            const isActive = step === sNum;
            const isDone = step > sNum;
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem',
                }}>
                  <div style={{
                    width: '40px', height: '40px', borderRadius: '50%', display: 'flex',
                    alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.95rem',
                    background: isDone ? '#10b981' : isActive ? '#3b82f6' : 'rgba(255,255,255,0.05)',
                    color: (isDone || isActive) ? 'white' : '#64748b',
                    border: `2px solid ${isDone ? '#10b981' : isActive ? '#3b82f6' : 'rgba(255,255,255,0.08)'}`,
                    transition: 'all 0.3s ease',
                  }}>
                    {isDone ? '✓' : sNum}
                  </div>
                  <span style={{ fontSize: '0.72rem', color: isActive ? 'white' : '#64748b', fontWeight: isActive ? 700 : 400, whiteSpace: 'nowrap' }}>
                    {label}
                  </span>
                </div>
                {i < 2 && (
                  <div style={{
                    width: '60px', height: '2px', margin: '0 0.5rem',
                    background: isDone ? '#10b981' : 'rgba(255,255,255,0.06)',
                    marginBottom: '1.25rem', transition: 'background 0.3s ease',
                  }} />
                )}
              </div>
            );
          })}
        </div>

        {/* STEP 1: Select Exam */}
        {step === 1 && (
          <div style={cardStyle}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'white', marginBottom: '0.5rem' }}>
              Step 1: Kaunsa Exam Check Karna Hai?
            </h2>
            <p style={{ color: '#64748b', marginBottom: '1.75rem', fontSize: '0.9rem' }}>
              Neeche diye exams mein se apna target exam choose karein:
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1rem' }}>
              {EXAM_KEYS.map(examKey => {
                const rule = EXAM_RULES[examKey];
                const isSelected = selectedExam === examKey;
                return (
                  <button
                    key={examKey}
                    onClick={() => handleExamSelect(examKey)}
                    style={{
                      padding: '1.1rem 1.25rem',
                      borderRadius: '1rem',
                      border: `2px solid ${isSelected ? rule.color : 'rgba(255,255,255,0.07)'}`,
                      background: isSelected ? `${rule.color}18` : 'rgba(255,255,255,0.03)',
                      color: 'white',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.75rem',
                      boxShadow: isSelected ? `0 0 0 1px ${rule.color}44` : 'none',
                    }}
                  >
                    <span style={{ fontSize: '1.6rem', lineHeight: 1, flexShrink: 0 }}>{rule.icon}</span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.2rem' }}>{examKey}</div>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8', lineHeight: 1.35 }}>{rule.description}</div>
                      <div style={{ marginTop: '0.4rem' }}>
                        <span style={{
                          fontSize: '0.68rem', padding: '0.15rem 0.5rem',
                          borderRadius: '999px', background: `${rule.color}22`, color: rule.color, fontWeight: 700,
                        }}>{rule.category}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
            <div style={{ marginTop: '2rem', textAlign: 'center' }}>
              <button
                onClick={() => selectedExam && setStep(2)}
                disabled={!selectedExam}
                style={{
                  ...btnStyle,
                  opacity: selectedExam ? 1 : 0.4,
                  cursor: selectedExam ? 'pointer' : 'not-allowed',
                }}
              >
                Aage Badhein → Step 2
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Enter Details */}
        {step === 2 && (
          <div style={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.75rem' }}>
              <span style={{ fontSize: '1.8rem' }}>{EXAM_RULES[selectedExam]?.icon}</span>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Selected Exam
                </div>
                <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'white', margin: 0 }}>
                  {selectedExam}
                </h2>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Age */}
              <div>
                <label style={labelStyle}>Aapki Umar (Age) — Varshon Mein</label>
                <input
                  type="number"
                  min="15"
                  max="55"
                  value={age}
                  onChange={e => setAge(e.target.value)}
                  placeholder="e.g. 24"
                  style={inputStyle}
                />
              </div>

              {/* Education */}
              <div>
                <label style={labelStyle}>Aapki Qualification (Shiksha)</label>
                <select value={education} onChange={e => setEducation(e.target.value)} style={inputStyle}>
                  <option value="" style={{ background: '#16161d' }}>-- Chunein --</option>
                  {EDU_OPTIONS.map(opt => (
                    <option key={opt} value={opt} style={{ background: '#16161d' }}>{opt}</option>
                  ))}
                </select>
              </div>

              {/* Category */}
              <div>
                <label style={labelStyle}>Aapki Category (Aarakshan)</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setCategory(cat)}
                      style={{
                        padding: '0.55rem 1rem',
                        borderRadius: '0.6rem',
                        border: `1px solid ${category === cat ? '#3b82f6' : 'rgba(255,255,255,0.08)'}`,
                        background: category === cat ? 'rgba(59,130,246,0.15)' : 'rgba(255,255,255,0.03)',
                        color: category === cat ? '#60a5fa' : '#94a3b8',
                        fontWeight: category === cat ? 700 : 500,
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      {CAT_LABELS[cat]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Gender */}
              <div>
                <label style={labelStyle}>Aapka Gender</label>
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                  {GENDERS.map(g => (
                    <button
                      key={g}
                      onClick={() => setGender(g)}
                      style={{
                        padding: '0.55rem 1rem',
                        borderRadius: '0.6rem',
                        border: `1px solid ${gender === g ? '#a855f7' : 'rgba(255,255,255,0.08)'}`,
                        background: gender === g ? 'rgba(168,85,247,0.12)' : 'rgba(255,255,255,0.03)',
                        color: gender === g ? '#c084fc' : '#94a3b8',
                        fontWeight: gender === g ? 700 : 500,
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem', flexWrap: 'wrap' }}>
              <button
                onClick={() => setStep(1)}
                style={{
                  ...btnStyle,
                  background: 'rgba(255,255,255,0.05)',
                  boxShadow: 'none',
                  color: '#94a3b8',
                  border: '1px solid rgba(255,255,255,0.08)',
                }}
              >
                ← Wapas Jao
              </button>
              <button
                onClick={handleCheck}
                disabled={!age || !education}
                style={{
                  ...btnStyle,
                  flex: 1,
                  opacity: (!age || !education) ? 0.4 : 1,
                  cursor: (!age || !education) ? 'not-allowed' : 'pointer',
                }}
              >
                ✅ Eligibility Check Karo
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Result */}
        {step === 3 && result && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Main Result Banner */}
            <div style={{
              ...cardStyle,
              border: `2px solid ${result.isEligible ? '#10b981' : '#ef4444'}`,
              background: result.isEligible ? 'rgba(16,185,129,0.06)' : 'rgba(239,68,68,0.06)',
              textAlign: 'center',
              padding: '2rem',
            }}>
              <div style={{ fontSize: '3.5rem', marginBottom: '0.5rem' }}>
                {result.isEligible ? '✅' : '❌'}
              </div>
              <h2 style={{
                fontSize: '1.8rem', fontWeight: 900, margin: '0 0 0.5rem',
                color: result.isEligible ? '#10b981' : '#ef4444',
              }}>
                {result.isEligible ? 'AAP ELIGIBLE HAIN!' : 'ABHI ELIGIBLE NAHI HAIN'}
              </h2>
              <p style={{ color: '#94a3b8', margin: 0, fontSize: '0.95rem' }}>
                <strong style={{ color: 'white' }}>{selectedExam}</strong> ke liye aapki eligibility result neeche hai
              </p>
            </div>

            {/* Checklist */}
            <div style={cardStyle}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'white', marginBottom: '1.25rem' }}>
                📋 Eligibility Checklist — Detail Mein
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {/* Age Check */}
                <div style={{
                  padding: '1rem 1.25rem', borderRadius: '0.75rem',
                  background: result.ageOk ? 'rgba(16,185,129,0.07)' : 'rgba(239,68,68,0.07)',
                  border: `1px solid ${result.ageOk ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}`,
                  display: 'flex', alignItems: 'flex-start', gap: '0.75rem',
                }}>
                  <span style={{ fontSize: '1.3rem', flexShrink: 0, marginTop: '1px' }}>
                    {result.ageOk ? '✅' : '❌'}
                  </span>
                  <div>
                    <div style={{ fontWeight: 700, color: 'white', fontSize: '0.95rem', marginBottom: '0.2rem' }}>
                      Umar (Age) — {result.ageOk ? 'Eligible ✓' : 'Not Eligible ✗'}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.5 }}>
                      Aapki umar: <strong style={{ color: 'white' }}>{result.numAge} saal</strong> |
                      Allowed range: <strong style={{ color: 'white' }}>{result.rules.minAge}–{result.maxAge} saal</strong> ({CAT_LABELS[category]} category)
                      {!result.ageOk && result.numAge > result.maxAge && (
                        <span style={{ color: '#ef4444', display: 'block', marginTop: '0.3rem' }}>
                          ⚠ Aapki umar maximum age limit se zyada hai.
                        </span>
                      )}
                      {!result.ageOk && result.numAge < result.rules.minAge && (
                        <span style={{ color: '#f59e0b', display: 'block', marginTop: '0.3rem' }}>
                          ⚠ Aapki umar abhi minimum age ({result.rules.minAge} saal) se kam hai.
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Education Check */}
                <div style={{
                  padding: '1rem 1.25rem', borderRadius: '0.75rem',
                  background: result.eduOk ? 'rgba(16,185,129,0.07)' : 'rgba(239,68,68,0.07)',
                  border: `1px solid ${result.eduOk ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}`,
                  display: 'flex', alignItems: 'flex-start', gap: '0.75rem',
                }}>
                  <span style={{ fontSize: '1.3rem', flexShrink: 0, marginTop: '1px' }}>
                    {result.eduOk ? '✅' : '❌'}
                  </span>
                  <div>
                    <div style={{ fontWeight: 700, color: 'white', fontSize: '0.95rem', marginBottom: '0.2rem' }}>
                      Shiksha (Education) — {result.eduOk ? 'Eligible ✓' : 'Not Eligible ✗'}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.5 }}>
                      Aapki qualification: <strong style={{ color: 'white' }}>{education}</strong> |
                      Zaroori minimum: <strong style={{ color: 'white' }}>{result.rules.edu}</strong>
                      {!result.eduOk && (
                        <span style={{ color: '#ef4444', display: 'block', marginTop: '0.3rem' }}>
                          ⚠ Is exam ke liye {result.rules.edu} zaroori hai.
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Category Benefits */}
                <div style={{
                  padding: '1rem 1.25rem', borderRadius: '0.75rem',
                  background: 'rgba(59,130,246,0.07)', border: '1px solid rgba(59,130,246,0.2)',
                  display: 'flex', alignItems: 'flex-start', gap: '0.75rem',
                }}>
                  <span style={{ fontSize: '1.3rem', flexShrink: 0, marginTop: '1px' }}>ℹ️</span>
                  <div>
                    <div style={{ fontWeight: 700, color: 'white', fontSize: '0.95rem', marginBottom: '0.2rem' }}>
                      Category Benefit ({CAT_LABELS[category]})
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.5 }}>
                      {category === 'UR' && 'General category mein koi reservation nahi hota, lekin aap merit ke basis par apply kar sakte hain.'}
                      {category === 'OBC' && `OBC (Non-Creamy Layer) ko ${result.rules.maxAge.OBC - result.rules.maxAge.UR} saal ki age relaxation milti hai. OBC reservation: 27%.`}
                      {category === 'SC' && `SC category ko ${result.rules.maxAge.SC - result.rules.maxAge.UR} saal ki age relaxation milti hai. SC reservation: 15%.`}
                      {category === 'ST' && `ST category ko ${result.rules.maxAge.ST - result.rules.maxAge.UR} saal ki age relaxation milti hai. ST reservation: 7.5%.`}
                      {category === 'EWS' && 'EWS (Economically Weaker Section) ko 10% reservation milta hai. Income certificate zaroori hai.'}
                      {category === 'ExSM' && 'Ex-Serviceman ko maximum age relaxation milti hai. Defence service certificate zaroori hai.'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Suggestions if not eligible */}
            {!result.isEligible && result.suggestions.length > 0 && (
              <div style={cardStyle}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#f59e0b', marginBottom: '1rem' }}>
                  💡 Ye Exams Abhi Aapke Liye Possible Hain!
                </h3>
                <p style={{ color: '#94a3b8', fontSize: '0.88rem', marginBottom: '1rem' }}>
                  Aap neeche diye exams ke liye currently eligible hain — in par focus karein:
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                  {result.suggestions.map(sug => {
                    const r = EXAM_RULES[sug];
                    return (
                      <div key={sug} style={{
                        padding: '0.6rem 1rem', borderRadius: '0.75rem',
                        background: `${r.color}15`, border: `1px solid ${r.color}33`,
                        color: r.color, fontWeight: 700, fontSize: '0.85rem',
                        display: 'flex', alignItems: 'center', gap: '0.4rem',
                      }}>
                        {r.icon} {sug}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {!result.isEligible && result.suggestions.length === 0 && (
              <div style={{ ...cardStyle, borderColor: 'rgba(245,158,11,0.2)', background: 'rgba(245,158,11,0.05)' }}>
                <p style={{ color: '#fbbf24', fontWeight: 600, margin: 0 }}>
                  ⚠ Abhi kisi bhi exam ke liye eligible nahi hain entered details ke hisaab se. Apni age ya education update karein ya phir qualification badhayein.
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              {result.isEligible && (
                <a
                  href={EXAM_RULES[selectedExam]?.applyLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    ...btnStyle,
                    flex: 1,
                    textDecoration: 'none',
                    textAlign: 'center',
                    background: '#10b981',
                    boxShadow: '0 4px 15px rgba(16,185,129,0.4)',
                    display: 'inline-block',
                    padding: '1rem',
                  }}
                >
                  Ab Apply Karein →
                </a>
              )}
              <button
                onClick={reset}
                style={{
                  ...btnStyle,
                  flex: 1,
                  background: 'rgba(59,130,246,0.12)',
                  boxShadow: 'none',
                  border: '1px solid rgba(59,130,246,0.3)',
                  color: '#60a5fa',
                }}
              >
                🔄 Doosra Exam Check Karein
              </button>
            </div>
          </div>
        )}

        {/* =================== SEO CONTENT =================== */}
        <div style={{
          marginTop: '4rem',
          background: 'rgba(30, 41, 59, 0.4)', backdropFilter: 'blur(16px)',
          borderRadius: '1.5rem', border: '1px solid rgba(255,255,255,0.05)',
          padding: '3rem 2.5rem', color: '#cbd5e1', lineHeight: 1.8, fontSize: '1.02rem',
          boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
        }}>

          <h2 style={{ fontSize: '1.9rem', fontWeight: 800, color: 'white', marginBottom: '1.25rem' }}>
            Sarkari Naukri Ke Liye Eligibility Kya Hoti Hai?
          </h2>
          <p>
            Sarkari naukri ke liye apply karne se pehle sabse zaroori cheez hoti hai — <strong style={{ color: 'white' }}>eligibility criteria ko samajhna</strong>. Agar aap eligible nahi hain aur form bharte hain, toh aapka pura time aur paisa dono waste ho jaate hain. India mein government job eligibility mainly teen chezon par depend karti hai: <strong style={{ color: '#60a5fa' }}>Age (Umar), Educational Qualification (Shiksha), aur Category (Aarakshan)</strong>.
          </p>
          <p>
            Har recruitment board apni eligibility conditions khud decide karta hai — SSC (Staff Selection Commission), RRB (Railway Recruitment Board), IBPS (banking exams), UPSC (Civil Services), aur State PSCs sab alag-alag rules follow karte hain. Yahi wajah hai ki ek hi aspirant SSC MTS ke liye eligible ho sakta hai lekin SSC CGL ke liye nahi.
          </p>
          <p>
            Hamare <strong style={{ color: 'white' }}>Online Eligibility Checker Tool</strong> ka use karke aap 10 seconds mein pata laga sakte hain ki aap kaunse exams ke liye eligible hain. Yeh tool real government rules par based hai — 7th Pay Commission aur official recruitment notifications se directly liya gaya data.
          </p>

          <hr style={{ border: 0, height: '1px', background: 'rgba(255,255,255,0.07)', margin: '2.5rem 0' }} />

          <h2 style={{ fontSize: '1.9rem', fontWeight: 800, color: 'white', marginBottom: '1.25rem' }}>
            SSC, Railway, Police — Har Exam Ki Eligibility Alag Kyun Hoti Hai?
          </h2>
          <p>
            Yeh ek bahut common confusion hai. Aspirants sochte hain ki ek baar graduation kar li toh sabhi sarkari naukri ke liye eligible ho gaye. Lekin aisa nahi hai. Reason yeh hai:
          </p>
          <ul style={{ paddingLeft: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
            <li><strong style={{ color: '#60a5fa' }}>Post ki nature alag hoti hai:</strong> SSC MTS ek basic clerical post hai jiski age limit 25 saal hai, jabki Railway NTPC mein 36 saal tak apply kar sakte hain kyunki posts alag level ke hain.</li>
            <li><strong style={{ color: '#60a5fa' }}>Pay level alag hota hai:</strong> Jitna zyada pay matrix level, utni zyada qualification zaroori. SSC GD (Level-3) ke liye 10th kaafi hai, lekin SSC CGL (Level 4-8) ke liye graduation chahiye.</li>
            <li><strong style={{ color: '#60a5fa' }}>Department requirement:</strong> Finance ministry, defence, home ministry — sab apne hisaab se candidates select karte hain. UPSC sirf graduate candidates ko lena chahta hai, Railway Group D mein 10th pass bhi rakh leta hai.</li>
            <li><strong style={{ color: '#60a5fa' }}>Competition level:</strong> Jitna chhota age limit, utna zyada competition kyunki fresh graduates apply karte hain. Jitna zyada age limit, utna zyada experienced candidates.</li>
          </ul>

          <hr style={{ border: 0, height: '1px', background: 'rgba(255,255,255,0.07)', margin: '2.5rem 0' }} />

          <h2 style={{ fontSize: '1.9rem', fontWeight: 800, color: 'white', marginBottom: '1.25rem' }}>
            Education Qualification — Kaun Si Degree Kitni Naukri Dilati Hai?
          </h2>
          <div style={{ overflowX: 'auto', borderRadius: '1rem', border: '1px solid rgba(255,255,255,0.08)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '500px' }}>
              <thead>
                <tr style={{ background: 'rgba(59,130,246,0.1)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                  <th style={{ padding: '1rem', color: '#60a5fa', fontWeight: 700, textAlign: 'left' }}>Qualification</th>
                  <th style={{ padding: '1rem', color: '#60a5fa', fontWeight: 700, textAlign: 'left' }}>Eligible Exams</th>
                  <th style={{ padding: '1rem', color: '#60a5fa', fontWeight: 700, textAlign: 'left' }}>Jobs Count</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { qual: '10th Pass (Matric)', exams: 'SSC MTS, SSC GD Constable, Railway Group D, Police Constable', jobs: '50,000+ vacancies/year' },
                  { qual: '12th Pass (Intermediate)', exams: 'SSC CHSL, Railway NTPC (some posts), NDA, Army GD', jobs: '80,000+ vacancies/year' },
                  { qual: 'Graduation (Any Stream)', exams: 'SSC CGL, IBPS PO/Clerk, UPSC IAS, UP Police SI, State PSC', jobs: '1,50,000+ vacancies/year' },
                  { qual: 'Post Graduation', exams: 'IES, NET/JRF, Lecturers, Specialist Officers, State PSC Mains', jobs: '30,000+ vacancies/year' },
                ].map((row, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '0.9rem 1rem', color: 'white', fontWeight: 600, fontSize: '0.9rem' }}>{row.qual}</td>
                    <td style={{ padding: '0.9rem 1rem', color: '#cbd5e1', fontSize: '0.85rem' }}>{row.exams}</td>
                    <td style={{ padding: '0.9rem 1rem', color: '#10b981', fontWeight: 700, fontSize: '0.85rem' }}>{row.jobs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <hr style={{ border: 0, height: '1px', background: 'rgba(255,255,255,0.07)', margin: '2.5rem 0' }} />

          <h2 style={{ fontSize: '1.9rem', fontWeight: 800, color: 'white', marginBottom: '1.25rem' }}>
            Age Relaxation Ka Fayda Kaise Uthayein?
          </h2>
          <p>
            Government of India ke Reserved Category aspirants ko age limit mein relaxation milti hai — yeh Constitutional provision hai. Iska sahi use karke aap apne eligible exam window ko kaafi extend kar sakte hain:
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
            {[
              { cat: 'OBC (Non-Creamy)', relax: '+3 Years', note: 'Valid OBC-NCL certificate zaroori hai (current financial year)', color: '#10b981' },
              { cat: 'SC / ST', relax: '+5 Years', note: 'Permanent reservation — SC/ST caste certificate zaroori hai', color: '#3b82f6' },
              { cat: 'EWS', relax: '+0 (Age same as UR)', note: 'Lekin 10% reservation milta hai. Income certificate required', color: '#f59e0b' },
              { cat: 'Ex-Serviceman', relax: '+3 to +5 Years', note: 'Depends on exam, service period aur discharge type', color: '#a855f7' },
              { cat: 'PWD (Divyang)', relax: '+10 Years', note: 'Disability certificate (40%+ disability) zaroori hai', color: '#ec4899' },
              { cat: 'J&K Domicile', relax: '+5 Years', note: 'Specific central exams mein — domicile certificate required', color: '#64748b' },
            ].map((item, i) => (
              <div key={i} style={{
                padding: '1.1rem', borderRadius: '0.85rem',
                background: `${item.color}10`, border: `1px solid ${item.color}25`,
              }}>
                <div style={{ fontWeight: 800, color: item.color, fontSize: '1.05rem', marginBottom: '0.25rem' }}>{item.relax}</div>
                <div style={{ fontWeight: 700, color: 'white', fontSize: '0.88rem', marginBottom: '0.35rem' }}>{item.cat}</div>
                <div style={{ color: '#94a3b8', fontSize: '0.78rem', lineHeight: 1.4 }}>{item.note}</div>
              </div>
            ))}
          </div>
          <p>
            <strong style={{ color: '#f59e0b' }}>Important:</strong> Age relaxation ka matlab sirf upper age limit barhna hai — lower age limit same rehti hai. Aur relaxation sirf un exams mein milti hai jahan government ki taraf se specifically mention ki gayi ho.
          </p>

          <hr style={{ border: 0, height: '1px', background: 'rgba(255,255,255,0.07)', margin: '2.5rem 0' }} />

          <h2 style={{ fontSize: '1.9rem', fontWeight: 800, color: 'white', marginBottom: '1.25rem' }}>
            FAQ — Eligibility Checker
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[
              {
                q: 'Kya main SSC CGL aur Railway NTPC dono ek saath apply kar sakta hoon?',
                a: 'Haan, bilkul! Dono exams ki eligibility alag-alag hoti hai lekin ek hi candidate simultaneously multiple exams ke liye apply kar sakta hai. Actually yahi recommended hai — zyada exams apply karo, zyada chances.',
              },
              {
                q: 'Graduation last year mein hoon — kya apply kar sakta hoon?',
                a: 'Zyada tar exams mein "graduation appearing" candidates bhi apply kar sakte hain, lekin document verification (DV) ke time original degree ya provisional certificate zaroori hoti hai. Notification carefully padhen.',
              },
              {
                q: 'OBC certificate kitne saal purana ho sakta hai?',
                a: 'OBC-NCL (Non-Creamy Layer) certificate current financial year ka hona chahiye — matlab 1 April ke baad issue hona chahiye. Purana certificate accept nahi hota. SC/ST certificates ki usually expiry nahi hoti.',
              },
              {
                q: 'Age mein ek saal bhi zyada ho toh koi chance nahi?',
                a: 'Agar aap strict age limit exceed kar lete hain, toh current exam cycle ke liye application rejected ho jayegi. Lekin agle notification mein phir try karein — khud ke skills develop karte rahein.',
              },
              {
                q: 'Kya private sector degree (open university) valid hoti hai?',
                a: 'Haan, UGC-recognized university ki degree valid hoti hai — chahe regular ho ya distance/open. IGNOU, VMOU, BRAOU jaise UGC approved universities ki degrees government exams mein valid hain.',
              },
            ].map((item, i) => (
              <div key={i} style={{
                padding: '1.25rem 1.5rem', borderRadius: '1rem',
                background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)',
              }}>
                <div style={{ fontWeight: 700, color: 'white', marginBottom: '0.5rem', fontSize: '0.95rem' }}>
                  Q{i + 1}. {item.q}
                </div>
                <div style={{ color: '#94a3b8', fontSize: '0.88rem', lineHeight: 1.6 }}>
                  <strong style={{ color: '#10b981' }}>Ans:</strong> {item.a}
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}
