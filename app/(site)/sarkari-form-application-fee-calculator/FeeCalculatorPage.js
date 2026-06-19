'use client';

import React, { useState } from 'react';

const FEE_DATA = {
  'SSC CGL': { UR: 100, OBC: 100, EWS: 100, SC: 0, ST: 0, ExSM: 0 },
  'SSC CHSL': { UR: 100, OBC: 100, EWS: 100, SC: 0, ST: 0, ExSM: 0 },
  'SSC MTS': { UR: 100, OBC: 100, EWS: 100, SC: 0, ST: 0, ExSM: 0 },
  'SSC GD Constable': { UR: 100, OBC: 100, EWS: 100, SC: 0, ST: 0, ExSM: 0 },
  'Railway NTPC': { UR: 500, OBC: 500, EWS: 250, SC: 250, ST: 250, ExSM: 250 },
  'Railway Group D': { UR: 500, OBC: 500, EWS: 250, SC: 250, ST: 250, ExSM: 250 },
  'UPSC IAS': { UR: 100, OBC: 100, EWS: 100, SC: 0, ST: 0, ExSM: 0 },
  'IBPS PO': { UR: 850, OBC: 850, EWS: 850, SC: 175, ST: 175, ExSM: 175 },
  'IBPS Clerk': { UR: 850, OBC: 850, EWS: 850, SC: 175, ST: 175, ExSM: 175 },
  'UP Police': { UR: 400, OBC: 400, EWS: 400, SC: 400, ST: 400, ExSM: 0 },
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

export default function FeeCalculatorPage() {
  const [selectedExam, setSelectedExam] = useState('SSC CGL');
  const [selectedCategory, setSelectedCategory] = useState('UR');
  const [examCount, setExamCount] = useState(3);
  const [result, setResult] = useState(null);

  const handleCalculate = (e) => {
    e.preventDefault();
    const examFee = FEE_DATA[selectedExam]?.[selectedCategory] ?? 100;
    const cafeCost = 70;
    const photoCost = 50;
    const travelCost = 300;
    const bookCost = 500;
    const perExamCost = examFee + cafeCost + photoCost + travelCost + bookCost;
    const totalAnnualCost = perExamCost * examCount;

    setResult({
      examFee,
      cafeCost,
      photoCost,
      travelCost,
      bookCost,
      perExamCost,
      totalAnnualCost,
      examCount,
    });
  };

  return (
    <div className="sarkari-wrapper" style={{ padding: '2rem 1rem', minHeight: '100vh', background: '#0b0f19' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        
        {/* Hero */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <span style={{
            background: 'rgba(16,185,129,0.12)',
            color: '#34d399',
            padding: '0.5rem 1.25rem',
            borderRadius: '999px',
            fontWeight: 700,
            fontSize: '0.9rem',
            display: 'inline-block',
            marginBottom: '1rem',
            border: '1px solid rgba(16,185,129,0.2)',
          }}>
            🧮 Free Fee & Prep Cost Tool
          </span>
          <h1 style={{
            fontSize: 'clamp(1.8rem, 5vw, 2.8rem)',
            fontWeight: 800,
            color: 'white',
            margin: '0.5rem 0',
            lineHeight: '1.2',
          }}>
            Sarkari Form{' '}
            <span style={{
              background: 'linear-gradient(135deg, #34d399 0%, #10b981 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              Application Fee Calculator
            </span>
          </h1>
          <p style={{ fontSize: '1.05rem', color: '#94a3b8', maxWidth: '600px', margin: '0.75rem auto 0', lineHeight: '1.65' }}>
            Apna targeted exam aur category select karke check karein ki total kitna official aur extra hidden kharcha (cyber cafe, travel, books) aane wala hai.
          </p>
        </div>

        {/* Main Tool Card */}
        <div style={cardStyle}>
          <h2 style={{ color: '#34d399', marginBottom: '2rem', fontSize: '1.3rem', fontWeight: 700 }}>
            🔍 Fee and Cost Estimate Check Karein
          </h2>

          <form onSubmit={handleCalculate}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
              
              {/* Exam Selection */}
              <div>
                <label style={labelStyle} htmlFor="exam-select">Exam Name</label>
                <select
                  id="exam-select"
                  value={selectedExam}
                  onChange={(e) => { setSelectedExam(e.target.value); setResult(null); }}
                  style={inputStyle}
                >
                  {Object.keys(FEE_DATA).map(ex => (
                    <option key={ex} value={ex} style={{ background: '#16161d', color: 'white' }}>
                      {ex}
                    </option>
                  ))}
                </select>
              </div>

              {/* Category Selection */}
              <div>
                <label style={labelStyle} htmlFor="category-select">Apni Category Chunein</label>
                <select
                  id="category-select"
                  value={selectedCategory}
                  onChange={(e) => { setSelectedCategory(e.target.value); setResult(null); }}
                  style={inputStyle}
                >
                  <option value="UR" style={{ background: '#16161d', color: 'white' }}>General / Unreserved (UR)</option>
                  <option value="OBC" style={{ background: '#16161d', color: 'white' }}>OBC (Other Backward Class)</option>
                  <option value="EWS" style={{ background: '#16161d', color: 'white' }}>EWS (Economically Weaker)</option>
                  <option value="SC" style={{ background: '#16161d', color: 'white' }}>SC (Scheduled Caste)</option>
                  <option value="ST" style={{ background: '#16161d', color: 'white' }}>ST (Scheduled Tribe)</option>
                  <option value="ExSM" style={{ background: '#16161d', color: 'white' }}>Ex-Serviceman (ExSM)</option>
                </select>
              </div>
            </div>

            {/* Slider for Annual Exams count */}
            <div style={{ marginBottom: '2rem' }}>
              <label style={labelStyle} htmlFor="exam-slider-range">
                Ek saal mein aap lagbhag kitne exams ka form bharenge? (Annual Target): <strong style={{ color: '#34d399' }}>{examCount} Exams</strong>
              </label>
              <input
                id="exam-slider-range"
                type="range"
                min="1"
                max="10"
                value={examCount}
                onChange={(e) => { setExamCount(parseInt(e.target.value, 10)); setResult(null); }}
                style={{ width: '100%', accentColor: '#34d399', cursor: 'pointer', height: '6px', borderRadius: '3px' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#64748b', marginTop: '4px' }}>
                <span>1 Exam</span>
                <span>5 Exams</span>
                <span>10 Exams</span>
              </div>
            </div>

            <button
              type="submit"
              style={{
                width: '100%',
                padding: '1.1rem',
                borderRadius: '0.75rem',
                background: 'linear-gradient(135deg, #10b981, #059669)',
                color: 'white',
                fontWeight: 700,
                fontSize: '1.1rem',
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 4px 20px rgba(16,185,129,0.3)',
                transition: 'transform 0.1s',
              }}
            >
              🧮 Estimate Calculate Karein
            </button>
          </form>

          {/* Result Area */}
          {result && (
            <div style={{
              marginTop: '2.5rem',
              background: 'rgba(255,255,255,0.03)',
              borderRadius: '1rem',
              border: '1px solid rgba(16,185,129,0.2)',
              padding: '2rem',
            }}>
              <h3 style={{ color: 'white', fontWeight: 800, fontSize: '1.15rem', marginBottom: '1.25rem', textAlign: 'center' }}>
                💰 Cost Breakdown for {selectedExam} ({selectedCategory} Category)
              </h3>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', color: '#cbd5e1', fontSize: '0.92rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                      <th style={{ textAlign: 'left', padding: '0.75rem', color: '#34d399' }}>Kharcha Ka Naam (Expense Head)</th>
                      <th style={{ textAlign: 'right', padding: '0.75rem', color: '#34d399' }}>Estimated Cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td style={{ padding: '0.75rem' }}>Official Application Fee</td>
                      <td style={{ padding: '0.75rem', textAlign: 'right', fontWeight: 700, color: 'white' }}>₹{result.examFee}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td style={{ padding: '0.75rem' }}>Cyber Cafe Online Apply Charge</td>
                      <td style={{ padding: '0.75rem', textAlign: 'right', color: '#94a3b8' }}>₹{result.cafeCost}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td style={{ padding: '0.75rem' }}>Passport Photos & Document Scan</td>
                      <td style={{ padding: '0.75rem', textAlign: 'right', color: '#94a3b8' }}>₹{result.photoCost}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td style={{ padding: '0.75rem' }}>Exam Center Travel & Food</td>
                      <td style={{ padding: '0.75rem', textAlign: 'right', color: '#94a3b8' }}>₹{result.travelCost}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                      <td style={{ padding: '0.75rem' }}>Books, Mock Tests & Syllabus Material</td>
                      <td style={{ padding: '0.75rem', textAlign: 'right', color: '#94a3b8' }}>₹{result.bookCost}</td>
                    </tr>
                    <tr style={{ background: 'rgba(16,185,129,0.05)' }}>
                      <td style={{ padding: '0.85rem', fontWeight: 700, color: 'white' }}>Total Cost (Per Exam)</td>
                      <td style={{ padding: '0.85rem', textAlign: 'right', fontWeight: 800, color: '#34d399', fontSize: '1.1rem' }}>₹{result.perExamCost}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {result.examCount > 1 && (
                <div style={{
                  marginTop: '1.5rem',
                  padding: '1.25rem',
                  borderRadius: '0.75rem',
                  background: 'rgba(245, 158, 11, 0.08)',
                  border: '1px solid rgba(245, 158, 11, 0.2)',
                  textAlign: 'center',
                }}>
                  <div style={{ color: '#f59e0b', fontSize: '0.82rem', textTransform: 'uppercase', fontWeight: 700 }}>
                    Estimated Annual Expense ({result.examCount} Exams target)
                  </div>
                  <div style={{ color: '#fbbf24', fontSize: '1.75rem', fontWeight: 800, marginTop: '4px' }}>
                    ₹{result.totalAnnualCost.toLocaleString('en-IN')}/-
                  </div>
                  <div style={{ color: '#94a3b8', fontSize: '0.78rem', marginTop: '4px' }}>
                    * Is kharche mein coaching fee shamil nahi hai. Aap offline/online coaching bacha kar isse kam kar sakte hain.
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ========== SEO CONTENT SECTION ========== */}
        <div style={{ marginTop: '4rem', color: '#cbd5e1', lineHeight: '1.8', fontSize: '1rem' }}>

          {/* Section 1 */}
          <section style={{ marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'white', marginBottom: '1rem', borderLeft: '4px solid #10b981', paddingLeft: '1rem' }}>
              Sarkari Form Fee Kyu Lagti Hai? Complete Guide in Hindi
            </h2>
            <p>
              Bharat mein jab bhi koi recruitment agency (jaise SSC, RRB, IBPS ya state level police boards) kisi post ke liye notification nikalti hai, toh recruitment operations ko finance karne ke liye candidates se <strong style={{ color: '#34d399' }}>Application Fee</strong> li jaati hai. 
            </p>
            <p style={{ marginTop: '0.75rem' }}>
              Yeh fee exam server management, offline centres rent, invigilator charges, answer sheets printing, security aur normalisation system control karne ke liye use hoti hai. Haalaanki, central government aur local state governments reserved class aur female candidates ko is kharche mein badi relief dete hain taaki har class ka candidate form bhar sake.
            </p>
          </section>

          {/* Section 2 */}
          <section style={{ marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'white', marginBottom: '1rem', borderLeft: '4px solid #10b981', paddingLeft: '1rem' }}>
              Sabhi Major Exams Ki Official Form Fee List (Category-Wise)
            </h2>
            <p style={{ marginBottom: '1rem' }}>
              Humne sabhi popular examinations ki current (2026) active applications form charges niche diye table me summarize kiye hain:
            </p>
            <div style={{ overflowX: 'auto', borderRadius: '1rem', border: '1px solid rgba(255,255,255,0.07)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '600px' }}>
                <thead>
                  <tr style={{ background: 'rgba(16,185,129,0.15)' }}>
                    {['Exam Name', 'UR / General', 'OBC Category', 'EWS Category', 'SC / ST Class', 'Ex-Serviceman'].map(h => (
                      <th key={h} style={{ padding: '0.85rem 1rem', textAlign: 'left', color: '#34d399', fontWeight: 700, fontSize: '0.85rem', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['SSC CGL / CHSL / MTS / GD', '₹100', '₹100', '₹100', 'Free (₹0)', 'Free (₹0)'],
                    ['Railway NTPC / Group D', '₹500', '₹500', '₹250', '₹250', '₹250'],
                    ['UPSC Civil Services (IAS)', '₹100', '₹100', '₹100', 'Free (₹0)', 'Free (₹0)'],
                    ['IBPS PO / Clerk', '₹850', '₹850', '₹850', '₹175', '₹175'],
                    ['UP Police Constable / SI', '₹400', '₹400', '₹400', '₹400', 'Free (₹0)'],
                  ].map(([name, ur, obc, ews, scst, ex], idx) => (
                    <tr key={name} style={{ background: idx % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'transparent' }}>
                      <td style={{ padding: '0.75rem 1rem', color: 'white', fontWeight: 600, fontSize: '0.9rem', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>{name}</td>
                      <td style={{ padding: '0.75rem 1rem', color: '#94a3b8', fontSize: '0.85rem', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>{ur}</td>
                      <td style={{ padding: '0.75rem 1rem', color: '#94a3b8', fontSize: '0.85rem', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>{obc}</td>
                      <td style={{ padding: '0.75rem 1rem', color: '#94a3b8', fontSize: '0.85rem', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>{ews}</td>
                      <td style={{ padding: '0.75rem 1rem', color: '#94a3b8', fontSize: '0.85rem', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>{scst}</td>
                      <td style={{ padding: '0.75rem 1rem', color: '#94a3b8', fontSize: '0.85rem', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>{ex}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p style={{ marginTop: '0.75rem', color: '#64748b', fontSize: '0.85rem' }}>
              * Note: Railway exams mein ₹500 fee li jaati hai lekin CBT Phase-I exam dene par general categories ko ₹400 refund ho jaate hain. SC/ST/EWS/Female candidates ko complete ₹250 refund milta hai.
            </p>
          </section>

          {/* Section 3 */}
          <section style={{ marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'white', marginBottom: '1rem', borderLeft: '4px solid #10b981', paddingLeft: '1rem' }}>
              SC/ST/EWS aur Female Candidates Ko Free Fee Ka Fayda Kaise Milta Hai?
            </h2>
            <p>
              Bharat sarkar reservation rules ke rules ke anusaar, socially disadvantaged classes ko support dene ke liye relaxation deti hai. Is benefits ko claim karne ke liye aapko kuch rules follow karne hote hain:
            </p>
            <ul style={{ paddingLeft: '1.5rem', marginTop: '0.75rem', lineHeight: '2' }}>
              <li><strong>SC / ST Category:</strong> SSC, UPSC and State Level jobs mein fully exempted fees aati hai. Form submit karte waqt central or state formats ka schedule certificate number fill karna hota hai.</li>
              <li><strong>EWS Category:</strong> Haalaanki central exams mein age/fee direct free nahi milti, lekin kuch states (jaise Maharashtra PSC aur local exams) EWS candidates ko 30-50% ki fee discount dete hain.</li>
              <li><strong>Female (Mahila) candidates:</strong> SSC, UPSC and Banking levels ke lagbhag 80% exams mein sabhi categories ki mahilaon ke liye form check value zero hoti hai.</li>
            </ul>
          </section>

          {/* Section 4 */}
          <section style={{ marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'white', marginBottom: '1rem', borderLeft: '4px solid #ef4444', paddingLeft: '1rem' }}>
              Form Bharne Ka Total Kharcha Kaise Kam Karein? 5 Smart Tips
            </h2>
            <p style={{ marginBottom: '1rem' }}>
              Ek saal mein multi-exams fill karne se students ka annual budget 5000 se 10,000 tak chal jata hai. Paise bachane ke liye hamare professional tips follow karein:
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
              {[
                { title: '📱 Smartphone Se Form Fill-up', desc: 'Sarkari notifications desktop browser setup smartphone par Chrome in Desktop View open karke khud se bharein — Cyber cafe ka ₹70 bachayein.' },
                { title: '🖨️ Document Scanner App Use Karein', desc: 'Passport photo, thumb impressions aur signature ke photo clicks phone se lekar Adobe Scan se compressed size banayein, photo scan fee bachayen.' },
                { title: '🚍 Exam Travel Pooling', desc: 'Apne friends ke sath local centres travel pool karein taaki individual petrol aur train travel charges share ho sakein.' },
                { title: '📚 Free Practice Material', desc: 'Hard books ke bajaye free online mock exams, Youtube playlists aur PDFs ka sahara lekar study resources cost kam karein.' },
                { title: '💼 Select Only Target Exams', desc: 'Bina preparation ke har exam ka form na bharein. Sirf usi exam ka form bharein jiski taiyari 70% se upar ho, taki fees waste na ho.' },
              ].map(({ title, desc }) => (
                <div key={title} style={{ background: 'rgba(30,41,59,0.4)', borderRadius: '0.75rem', padding: '1.25rem', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ fontWeight: 700, color: 'white', marginBottom: '0.5rem' }}>{title}</div>
                  <div style={{ color: '#94a3b8', fontSize: '0.875rem', lineHeight: '1.6' }}>{desc}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Section 5 — FAQ */}
          <section style={{ marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'white', marginBottom: '1.5rem', borderLeft: '4px solid #10b981', paddingLeft: '1rem' }}>
              FAQ — Sarkari Job Application Form Fees
            </h2>
            {[
              {
                q: 'Kya EWS category ke liye form fee kam hoti hai?',
                a: 'Central level par SSC aur UPSC ke exams mein EWS candidates ke liye koi form fee relaxation nahi hoti, unhe General/OBC candidates ki tarah ₹100 hi dene padte hain. Lekin Railway, IBPS aur kuch State Level Boards mein EWS category ke candidates ko fee mein discount diya jaata hai.',
              },
              {
                q: 'Mobile se form bharne par kitne paise bachte hain?',
                a: 'Mobile se form bharne par aap Cyber Cafe ka convenience charge (jo lagbhag ₹50 se ₹100 per form hota hai) bacha sakte hain. Iske sath hi cafe aane-jane ka travel cost aur time bhi bachta hai.',
              },
              {
                q: 'SC/ST ke liye application fee zero kyu hoti hai?',
                a: 'Government reservation criteria ke mutabik socially and economically backward classes (SC/ST) ko education aur employment opportunities badhane ke liye central aur state recruitment agencies standard application fee se completely waive-off (choote) karti hain.',
              },
              {
                q: 'Form reject hone par application fee wapas milti hai?',
                a: 'Nahi, kisi bhi recruitment body (SSC, Railway, Bank) mein agar application incomplete verification or invalid photo/signature ki wajah se reject hoti hai toh payment refund nahi hota. Fee is non-refundable hoti hai.',
              },
            ].map(({ q, a }, idx) => (
              <div key={idx} style={{
                background: 'rgba(30,41,59,0.35)',
                borderRadius: '0.75rem',
                border: '1px solid rgba(255,255,255,0.06)',
                padding: '1.25rem 1.5rem',
                marginBottom: '1rem',
              }}>
                <div style={{ color: '#34d399', fontWeight: 700, marginBottom: '0.5rem', fontSize: '1rem' }}>
                  ❓ {q}
                </div>
                <div style={{ color: '#94a3b8', lineHeight: '1.7', fontSize: '0.92rem' }}>{a}</div>
              </div>
            ))}
          </section>

          {/* Closing CTA */}
          <div style={{
            background: 'rgba(16,185,129,0.08)',
            border: '1px solid rgba(16,185,129,0.2)',
            borderRadius: '1rem',
            padding: '2rem',
            textAlign: 'center',
          }}>
            <h3 style={{ color: 'white', fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              🎯 Taiyar Hain? Fee Estimate check karein!
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '0.95rem', marginBottom: '1rem' }}>
              Upar scroll karein, apna targeted exam select karein aur check karein ki aapka total kharcha kitna aayega.
            </p>
            <p style={{ color: '#64748b', fontSize: '0.8rem' }}>
              SarkariResultCorner.com — Smart Sarkari Aspirants Ka Sabse Behtareen Helper.
            </p>
          </div>

        </div>

      </div>
    </div>
  );
}
