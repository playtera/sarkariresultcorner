'use client';

import React, { useState } from 'react';

const PAY_LEVELS = [
  { level: 1, basic: 18000, label: 'Level 1 — ₹18,000 (Peon / Helper / Group D)', post: 'Peon, MTS, Helper, Safaiwala' },
  { level: 2, basic: 19900, label: 'Level 2 — ₹19,900 (Junior Clerk / Chowkidar)', post: 'Junior Clerk, Chowkidar, Daftary' },
  { level: 3, basic: 21700, label: 'Level 3 — ₹21,700 (Constable / Skilled Worker)', post: 'Police Constable, Skilled Worker' },
  { level: 4, basic: 25500, label: 'Level 4 — ₹25,500 (LDC / Clerk / Stenographer Grade D)', post: 'LDC, Clerk, DEO, Steno Grade D' },
  { level: 5, basic: 29200, label: 'Level 5 — ₹29,200 (UDC / Steno Grade C)', post: 'UDC, Steno Grade C, JSA' },
  { level: 6, basic: 35400, label: 'Level 6 — ₹35,400 (SSC CGL Graduate — Junior Assistant)', post: 'SSC CGL Grade B, Junior Assistant, Tax Assistant' },
  { level: 7, basic: 44900, label: 'Level 7 — ₹44,900 (Inspector / Sub-Inspector / Auditor)', post: 'Inspector, Sub Inspector, Section Officer' },
  { level: 8, basic: 47600, label: 'Level 8 — ₹47,600 (Senior Auditor / Accountant)', post: 'Senior Auditor, Senior Accountant' },
  { level: 9, basic: 53100, label: 'Level 9 — ₹53,100 (Senior Section Officer / AEE)', post: 'Senior Section Officer, AEE, JE Grade I' },
  { level: 10, basic: 56100, label: 'Level 10 — ₹56,100 (Group A Junior Scale)', post: 'DSP, Assistant Engineer, Section Officer Grade I' },
  { level: 11, basic: 67700, label: 'Level 11 — ₹67,700 (Gazetted Group A)', post: 'Gazetted Officer, IRS, IRTS Junior Scale' },
  { level: 12, basic: 78800, label: 'Level 12 — ₹78,800 (Senior Scale Gazetted)', post: 'IAS/IPS Senior Scale, Deputy Secretary' },
  { level: 13, basic: 123100, label: 'Level 13 — ₹1,23,100 (Joint Secretary Level)', post: 'IAS Joint Secretary, Director Level' },
  { level: 14, basic: 144200, label: 'Level 14 — ₹1,44,200 (Additional Secretary)', post: 'Additional Secretary, Principal Chief Engineer' },
];

const CITY_CLASSES = [
  {
    key: 'X',
    label: 'Class X — Metro Cities',
    desc: 'Delhi, Mumbai, Chennai, Kolkata, Bangalore, Hyderabad',
    hra: 0.24,
    ta: 5508,
  },
  {
    key: 'Y',
    label: 'Class Y — State Capitals / A-Category Cities',
    desc: 'Lucknow, Patna, Jaipur, Chandigarh, Bhopal, Bhubaneswar, etc.',
    hra: 0.16,
    ta: 2754,
  },
  {
    key: 'Z',
    label: 'Class Z — Other Towns & Cities',
    desc: 'Sabhi chhote shahar aur kasbe (Gorakhpur, Muzaffarpur, etc.)',
    hra: 0.08,
    ta: 1377,
  },
];

const DA_RATE = 0.53; // 53% as of 2026
const CGHS = 250;
const NPS_RATE = 0.10; // 10% of Basic + DA

function formatINR(amount) {
  return '₹' + Math.round(amount).toLocaleString('en-IN');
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

export default function SalaryCalculatorPage() {
  const [selectedLevel, setSelectedLevel] = useState('6');
  const [selectedCity, setSelectedCity] = useState('X');
  const [result, setResult] = useState(null);

  const handleCalculate = (e) => {
    e.preventDefault();

    const levelData = PAY_LEVELS.find((l) => l.level === parseInt(selectedLevel));
    const cityData = CITY_CLASSES.find((c) => c.key === selectedCity);

    if (!levelData || !cityData) return;

    const basic = levelData.basic;
    const da = Math.round(basic * DA_RATE);
    const hra = Math.round(basic * cityData.hra);
    const ta = cityData.ta;
    const gross = basic + da + hra + ta;
    const nps = Math.round((basic + da) * NPS_RATE);
    const inHand = gross - nps - CGHS;

    setResult({
      basic,
      da,
      hra,
      hraPercent: Math.round(cityData.hra * 100),
      ta,
      gross,
      nps,
      cghs: CGHS,
      inHand,
      levelData,
      cityData,
    });
  };

  return (
    <div className="sarkari-wrapper" style={{ padding: '2rem 1rem', minHeight: '100vh', background: '#0b0f19' }}>
      <div style={{ maxWidth: '960px', margin: '0 auto' }}>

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
            border: '1px solid rgba(16,185,129,0.25)',
          }}>
            💰 7th CPC Pay Matrix Tool — 2026 Updated
          </span>
          <h1 style={{
            fontSize: 'clamp(1.7rem, 5vw, 2.7rem)',
            fontWeight: 800,
            color: 'white',
            margin: '0.5rem 0',
            lineHeight: '1.2',
          }}>
            7th Pay Commission{' '}
            <span style={{
              background: 'linear-gradient(135deg, #34d399 0%, #10b981 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              Salary Calculator
            </span>
            {' '}— In-Hand Salary Janein
          </h1>
          <p style={{ fontSize: '1.05rem', color: '#94a3b8', maxWidth: '600px', margin: '0.75rem auto 0', lineHeight: '1.65' }}>
            Apna Pay Level (1-14) aur city class chunein aur turant jaanein ki aapko kitni in-hand salary milegi — Basic Pay, DA 53%, HRA, TA aur NPS deduction ke saath.
          </p>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.5rem' }}>
            DA Rate: 53% (Jan 2026 ke basis par) | NPS: 10% of Basic+DA | CGHS: ₹250/month
          </p>
        </div>

        {/* Main Tool Card */}
        <div style={cardStyle}>
          <h2 style={{ color: '#34d399', marginBottom: '2rem', fontSize: '1.3rem', fontWeight: 700 }}>
            💼 Pay Level aur City Select Karein
          </h2>

          <form onSubmit={handleCalculate}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>

              {/* Pay Level */}
              <div>
                <label style={labelStyle}>Pay Level (7th CPC Pay Matrix)</label>
                <select
                  value={selectedLevel}
                  onChange={(e) => { setSelectedLevel(e.target.value); setResult(null); }}
                  style={inputStyle}
                >
                  {PAY_LEVELS.map((l) => (
                    <option key={l.level} value={l.level} style={{ background: '#16161d', color: 'white' }}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* City Class */}
              <div>
                <label style={labelStyle}>City Class (HRA ke liye)</label>
                <select
                  value={selectedCity}
                  onChange={(e) => { setSelectedCity(e.target.value); setResult(null); }}
                  style={inputStyle}
                >
                  {CITY_CLASSES.map((c) => (
                    <option key={c.key} value={c.key} style={{ background: '#16161d', color: 'white' }}>
                      {c.label}
                    </option>
                  ))}
                </select>
                {selectedCity && (
                  <p style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '0.4rem' }}>
                    📍 {CITY_CLASSES.find((c) => c.key === selectedCity)?.desc}
                  </p>
                )}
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
                boxShadow: '0 4px 20px rgba(16,185,129,0.35)',
              }}
            >
              💰 Salary Calculate Karein — In-Hand Amount Dekhein
            </button>
          </form>

          {/* Result */}
          {result && (
            <div style={{ marginTop: '2rem', animation: 'fadeIn 0.3s ease' }}>

              {/* Result Header */}
              <div style={{
                background: 'rgba(16,185,129,0.08)',
                border: '1px solid rgba(16,185,129,0.2)',
                borderRadius: '1rem',
                padding: '1.25rem 1.5rem',
                marginBottom: '1.5rem',
                textAlign: 'center',
              }}>
                <div style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '0.25rem' }}>
                  {result.levelData.post} | {result.cityData.desc.split(',')[0]} (Class {result.cityData.key})
                </div>
                <div style={{ color: '#34d399', fontWeight: 800, fontSize: '1.1rem' }}>
                  Pay Level {result.levelData.level} — Basic ₹{result.basic.toLocaleString('en-IN')}
                </div>
              </div>

              {/* Salary Breakdown */}
              <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '1rem', border: '1px solid rgba(255,255,255,0.06)', overflow: 'hidden' }}>

                {/* Earnings */}
                <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ color: '#10b981', fontWeight: 700, fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: '1rem', letterSpacing: '0.05em' }}>
                    ✅ Earnings (Jo Milta Hai)
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: '#cbd5e1', fontSize: '1rem' }}>Basic Pay</span>
                      <span style={{ color: 'white', fontWeight: 800, fontSize: '1.2rem' }}>{formatINR(result.basic)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: '#cbd5e1', fontSize: '0.95rem' }}>+ DA (Dearness Allowance — 53%)</span>
                      <span style={{ color: '#60a5fa', fontWeight: 700 }}>{formatINR(result.da)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: '#cbd5e1', fontSize: '0.95rem' }}>+ HRA (House Rent — {result.hraPercent}%, Class {result.cityData.key})</span>
                      <span style={{ color: '#60a5fa', fontWeight: 700 }}>{formatINR(result.hra)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: '#cbd5e1', fontSize: '0.95rem' }}>+ TA (Transport Allowance + DA, Class {result.cityData.key})</span>
                      <span style={{ color: '#60a5fa', fontWeight: 700 }}>{formatINR(result.ta)}</span>
                    </div>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      borderTop: '1px solid rgba(255,255,255,0.08)',
                      paddingTop: '0.85rem',
                      marginTop: '0.25rem',
                    }}>
                      <span style={{ color: 'white', fontWeight: 700, fontSize: '1.05rem' }}>= Gross Salary</span>
                      <span style={{ color: '#10b981', fontWeight: 800, fontSize: '1.3rem' }}>{formatINR(result.gross)}</span>
                    </div>
                  </div>
                </div>

                {/* Deductions */}
                <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ color: '#ef4444', fontWeight: 700, fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: '1rem', letterSpacing: '0.05em' }}>
                    ❌ Deductions (Jo Katta Hai)
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: '#cbd5e1', fontSize: '0.95rem' }}>− NPS (National Pension Scheme — 10% of Basic+DA)</span>
                      <span style={{ color: '#ef4444', fontWeight: 700 }}>−{formatINR(result.nps)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: '#cbd5e1', fontSize: '0.95rem' }}>− CGHS (Central Govt Health Scheme)</span>
                      <span style={{ color: '#ef4444', fontWeight: 700 }}>−{formatINR(result.cghs)}</span>
                    </div>
                  </div>
                </div>

                {/* In-Hand */}
                <div style={{
                  padding: '1.75rem 1.5rem',
                  background: 'rgba(245,158,11,0.06)',
                  textAlign: 'center',
                }}>
                  <div style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                    🏠 Estimated Monthly In-Hand Salary
                  </div>
                  <div style={{
                    color: '#f59e0b',
                    fontWeight: 900,
                    fontSize: 'clamp(2rem, 6vw, 3rem)',
                    textShadow: '0 0 30px rgba(245,158,11,0.5)',
                    letterSpacing: '-0.02em',
                  }}>
                    {formatINR(result.inHand)}
                  </div>
                  <div style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '0.5rem' }}>
                    Per Month (Gross {formatINR(result.gross)} − Deductions {formatINR(result.nps + result.cghs)})
                  </div>
                </div>

              </div>

              {/* Mini breakdown cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.75rem', marginTop: '1.25rem' }}>
                {[
                  { label: 'Basic Pay', value: formatINR(result.basic), color: '#60a5fa' },
                  { label: 'DA (53%)', value: formatINR(result.da), color: '#60a5fa' },
                  { label: `HRA (${result.hraPercent}%)`, value: formatINR(result.hra), color: '#60a5fa' },
                  { label: 'TA', value: formatINR(result.ta), color: '#60a5fa' },
                  { label: 'Gross', value: formatINR(result.gross), color: '#10b981' },
                  { label: 'NPS Cut', value: '−' + formatINR(result.nps), color: '#ef4444' },
                  { label: 'In-Hand', value: formatINR(result.inHand), color: '#f59e0b' },
                ].map(({ label, value, color }) => (
                  <div key={label} style={{ background: 'rgba(30,41,59,0.5)', borderRadius: '0.65rem', padding: '0.75rem', textAlign: 'center', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ color: '#64748b', fontSize: '0.7rem', marginBottom: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</div>
                    <div style={{ color, fontWeight: 700, fontSize: '0.95rem' }}>{value}</div>
                  </div>
                ))}
              </div>

              <p style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '1rem', textAlign: 'center' }}>
                ⚠️ Yeh estimated calculation hai. Actual salary department-wise, posting city aur seniority ke hisab se alag ho sakti hai. Income Tax cut nahi count kiya gaya (professional tax bhi alag hoga). Official pay slip ke liye apne DDO se sampark karein.
              </p>
            </div>
          )}
        </div>

        {/* ========== SEO CONTENT SECTION ========== */}
        <div style={{ marginTop: '4rem', color: '#cbd5e1', lineHeight: '1.8', fontSize: '1rem' }}>

          {/* H2 #1 */}
          <section style={{ marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'white', marginBottom: '1rem', borderLeft: '4px solid #10b981', paddingLeft: '1rem' }}>
              7th Pay Commission Kya Hai? Complete Hindi Guide
            </h2>
            <p>
              <strong style={{ color: '#34d399' }}>7th Pay Commission (7th CPC)</strong> India ki central government dwara gai gayi ek commission hai jo sarkari employees ki salary, allowances aur service conditions determine karti hai. Har dasak mein ek naya Pay Commission gathan kiya jaata hai jo pichle commission ki taqqon ko review karta hai aur nayi recommendations deta hai.
            </p>
            <p style={{ marginTop: '0.75rem' }}>
              7th Pay Commission ka gathan 28 February 2014 ko Justice A.K. Mathur ki adhyakshata mein hua tha. Iske recommendations January 2016 se lagu hue — matlab January 2016 se sarkari employees ki salary is naye structure ke hisab se calculate hone lagi. Is commission ne <strong style={{ color: 'white' }}>Pay Matrix</strong> concept introduce kiya jo pehle se use hone wale Grade Pay system se kaafi alag tha.
            </p>
            <p style={{ marginTop: '0.75rem' }}>
              7th CPC ne pay band aur grade pay system ko ek simple <strong>Pay Level aur Cell</strong> structure se replace kar diya. Ab har employee ka ek "Level" hota hai (1 se 18 tak) jo unki post ko define karta hai, aur ek "Cell" hota hai jo unka current basic pay batata hai. Promotion par level aur cell dono change ho sakte hain.
            </p>
            <p style={{ marginTop: '0.75rem' }}>
              Is waqt 8th Pay Commission ki charcha chal rahi hai jo January 2026 mein announce hua hai aur 2027 se implement hone ki ummed hai. Lekin tab tak, 7th CPC hi sarkari employees ki salary ka aadhar hai. Hamara calculator 2026 ke liye valid DA rate (53%) aur current HRA structure use karta hai.
            </p>
          </section>

          {/* H2 #2 — Table */}
          <section style={{ marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'white', marginBottom: '1rem', borderLeft: '4px solid #10b981', paddingLeft: '1rem' }}>
              Pay Level 1 Se 14 Tak — Kaun Sa Post Kaunse Level Par Hai?
            </h2>
            <p style={{ marginBottom: '1rem' }}>
              Neeche di gayi table mein har Pay Level ka basic pay, typical post name aur kaunsa exam us level par hota hai — sab ek jagah:
            </p>
            <div style={{ overflowX: 'auto', borderRadius: '1rem', border: '1px solid rgba(255,255,255,0.07)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '650px' }}>
                <thead>
                  <tr style={{ background: 'rgba(16,185,129,0.12)' }}>
                    {['Pay Level', 'Basic Pay', 'Typical Post', 'Kaise Milta Hai'].map(h => (
                      <th key={h} style={{ padding: '0.85rem 1rem', textAlign: 'left', color: '#34d399', fontWeight: 700, fontSize: '0.85rem', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Level 1', '₹18,000', 'MTS, Peon, Safaiwala, Helper', 'SSC MTS, Railway Group D'],
                    ['Level 2', '₹19,900', 'Junior Clerk, Chowkidar', 'SSC MTS (kuch posts), Railway'],
                    ['Level 3', '₹21,700', 'Constable, Skilled Worker', 'SSC GD, UP Police Constable'],
                    ['Level 4', '₹25,500', 'LDC, Clerk, DEO, Steno Grade D', 'SSC CHSL, Railway NTPC (kuch posts)'],
                    ['Level 5', '₹29,200', 'UDC, Steno Grade C, JSA', 'SSC CHSL, IBPS Clerk'],
                    ['Level 6', '₹35,400', 'Tax Assistant, Junior Accountant', 'SSC CGL (Tier I-II)'],
                    ['Level 7', '₹44,900', 'Inspector, Sub-Inspector, Auditor', 'SSC CGL (Inspector posts), SI Exam'],
                    ['Level 8', '₹47,600', 'Senior Auditor, Senior Accountant', 'SSC CGL (kuch posts), Railway'],
                    ['Level 9', '₹53,100', 'Senior Section Officer, AEE', 'SSC CGL (Senior Technical)'],
                    ['Level 10', '₹56,100', 'Group A Junior Scale', 'UPSC CSE, State PCS Junior Scale'],
                    ['Level 11', '₹67,700', 'Gazetted Officer, IRS, IRTS', 'UPSC CSE (IRS/IRTS)'],
                    ['Level 12', '₹78,800', 'IAS/IPS Senior Scale', 'UPSC CSE (IAS/IPS Senior)'],
                    ['Level 13', '₹1,23,100', 'Joint Secretary Level', 'UPSC IAS (Senior Promotion)'],
                    ['Level 14', '₹1,44,200', 'Additional Secretary', 'UPSC IAS (HAG Level)'],
                  ].map(([level, basic, post, exam], i) => (
                    <tr key={level} style={{ background: i % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'transparent' }}>
                      <td style={{ padding: '0.7rem 1rem', color: '#34d399', fontWeight: 700, fontSize: '0.85rem', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>{level}</td>
                      <td style={{ padding: '0.7rem 1rem', color: 'white', fontWeight: 700, fontSize: '0.9rem', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>{basic}</td>
                      <td style={{ padding: '0.7rem 1rem', color: '#cbd5e1', fontSize: '0.85rem', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>{post}</td>
                      <td style={{ padding: '0.7rem 1rem', color: '#94a3b8', fontSize: '0.8rem', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>{exam}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* H2 #3 */}
          <section style={{ marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'white', marginBottom: '1rem', borderLeft: '4px solid #10b981', paddingLeft: '1rem' }}>
              DA, HRA, TA Kya Hote Hain? Aasaan Bhasha Mein Samjhein
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))', gap: '1rem' }}>
              {[
                {
                  title: '📈 DA — Dearness Allowance (Mehangi Bhatta)',
                  color: '#60a5fa',
                  content: 'DA sarkari employees ko inflation (mehngi) se bachane ke liye diya jaata hai. Jab desh mein cheezein mehngi hoti hain toh DA badhta hai. Abhi DA 53% hai (January 2026 ke anusar). Matlab agar aapki basic pay ₹35,400 hai toh DA hoga ₹35,400 × 53% = ₹18,762. DA hamesha basic pay par calculate hota hai aur har 6 mahine mein (January aur July mein) revise hota hai. Jab DA 50% se upar jaata hai toh HRA bhi revise hota hai.',
                },
                {
                  title: '🏠 HRA — House Rent Allowance (Makan Kiraya Bhatta)',
                  color: '#10b981',
                  content: 'HRA sarkari employees ko apne makan ka kiraya dene mein madad ke liye diya jaata hai. Yeh city class ke hisab se alag-alag hota hai. Metro cities (Class X) mein 24%, state capitals (Class Y) mein 16%, aur chote shahar (Class Z) mein 8% of basic pay milta hai. Agar aap govt. quarter mein rehte hain toh HRA nahi milta, uski jagah nominal license fee katti hai. HRA basic pay par calculate hota hai, DA par nahi.',
                },
                {
                  title: '🚌 TA — Transport Allowance (Yatayat Bhatta)',
                  color: '#f59e0b',
                  content: 'TA employees ko office aane-jaane ke kharch ke liye diya jaata hai. Yeh bhi city class par depend karta hai. TA par bhi DA ka component add hota hai isliye actual TA alag hota hai. Class X cities mein ₹3,600 + DA = ~₹5,508, Class Y mein ₹1,800 + DA = ~₹2,754, aur Class Z mein ₹900 + DA = ~₹1,377 milta hai. Apahij (Divyang) employees ko double TA milta hai.',
                },
                {
                  title: '💊 CGHS — Central Govt Health Scheme',
                  color: '#ef4444',
                  content: 'CGHS ek monthly deduction hai jo sarkari employees ke parivaar ke medical expenses cover karta hai. Yeh level ke hisab se alag hota hai — Level 1-5 ke liye ₹250 per month, Level 6-9 ke liye ₹450, aur Level 10+ ke liye ₹650 per month. CGHS card se aap empanelled hospitals mein cashless treatment le sakte hain. Yeh ek bahut valuable benefit hai jo private sector mein nahi milta.',
                },
              ].map(({ title, color, content }) => (
                <div key={title} style={{ background: 'rgba(30,41,59,0.4)', borderRadius: '0.75rem', padding: '1.25rem', border: `1px solid ${color}22` }}>
                  <div style={{ fontWeight: 700, color, marginBottom: '0.5rem', fontSize: '0.95rem' }}>{title}</div>
                  <div style={{ color: '#94a3b8', fontSize: '0.875rem', lineHeight: '1.7' }}>{content}</div>
                </div>
              ))}
            </div>
          </section>

          {/* H2 #4 */}
          <section style={{ marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'white', marginBottom: '1rem', borderLeft: '4px solid #10b981', paddingLeft: '1rem' }}>
              In-Hand Salary vs Gross Salary — Kya Antar Hai?
            </h2>
            <p>
              Yeh confusion bahut common hai — Gross Salary aur In-Hand Salary mein kya fark hota hai? Samjhein aasaan shabdon mein:
            </p>
            <p style={{ marginTop: '0.75rem' }}>
              <strong style={{ color: 'white' }}>Gross Salary</strong> woh total amount hai jo aapko dene ka commitment hota hai — Basic Pay + DA + HRA + TA + sab allowances. Yeh woh amount hai jo aapke salary slip mein "Total Earnings" ke roop mein show hota hai.
            </p>
            <p style={{ marginTop: '0.75rem' }}>
              <strong style={{ color: 'white' }}>In-Hand Salary (Take Home Pay)</strong> woh actual paisa hai jo aapke bank account mein credit hota hai. Gross salary mein se NPS contribution (10% of Basic+DA), CGHS premium, income tax (TDS), professional tax (agar applicable ho) aur koi bhi loan EMI katne ke baad jo bachi, wahi in-hand salary hai.
            </p>
            <p style={{ marginTop: '0.75rem' }}>
              <strong style={{ color: '#f59e0b' }}>Example:</strong> Level 6 (₹35,400) employee Class X city mein — Gross Salary ₹65,473 hogi lekin in-hand salary sirf ₹47,269 ke aaspaas hogi. Yani lagbhag ₹18,000 different allowances aur deductions ke kaaran antar aa jaata hai.
            </p>
          </section>

          {/* H2 #5 */}
          <section style={{ marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'white', marginBottom: '1rem', borderLeft: '4px solid #10b981', paddingLeft: '1rem' }}>
              City Class X, Y, Z Kya Hai? Apna City Kaise Jaanein?
            </h2>
            <p>
              Government ne India ke sabhi shahar aur kasbon ko population aur HRA structure ke hisab se teen categories mein divide kiya hai:
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
              {[
                {
                  class: 'Class X — Metro Cities',
                  hra: '24% HRA',
                  cities: 'Delhi, Mumbai, Chennai, Kolkata, Bengaluru, Hyderabad',
                  color: '#60a5fa',
                  note: '50 lakh+ abaadi wale 6 major metros',
                },
                {
                  class: 'Class Y — A-Category Cities',
                  hra: '16% HRA',
                  cities: 'Lucknow, Patna, Jaipur, Chandigarh, Bhopal, Indore, Pune, Ahmedabad, Surat, etc.',
                  color: '#10b981',
                  note: '5-50 lakh abaadi wale shahar',
                },
                {
                  class: 'Class Z — Other Towns',
                  hra: '8% HRA',
                  cities: 'Gorakhpur, Muzaffarpur, Varanasi, Agra, Meerut, Dehradun aur baaki sabhi shahar',
                  color: '#f59e0b',
                  note: '5 lakh se kam abaadi wale town',
                },
              ].map(({ class: cls, hra, cities, color, note }) => (
                <div key={cls} style={{ background: 'rgba(30,41,59,0.4)', borderRadius: '0.75rem', padding: '1.25rem', border: `1px solid ${color}25` }}>
                  <div style={{ fontWeight: 800, color, marginBottom: '0.25rem' }}>{cls}</div>
                  <div style={{ color: '#10b981', fontWeight: 700, marginBottom: '0.5rem' }}>{hra}</div>
                  <div style={{ color: '#94a3b8', fontSize: '0.85rem', lineHeight: '1.6' }}>{cities}</div>
                  <div style={{ color: '#64748b', fontSize: '0.75rem', marginTop: '0.5rem' }}>({note})</div>
                </div>
              ))}
            </div>
            <p style={{ marginTop: '0.75rem', color: '#94a3b8', fontSize: '0.9rem' }}>
              Agar aapki posting Class X ya Y city mein hai toh HRA bahut zyada hoga. Z class cities mein HRA kam hota hai lekin rent bhi kam hoti hai. Kisi bhi doubt ke liye apne department ke accounts section se confirm karein.
            </p>
          </section>

          {/* H2 #6 */}
          <section style={{ marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'white', marginBottom: '1rem', borderLeft: '4px solid #10b981', paddingLeft: '1rem' }}>
              Promotions Ke Baad Salary Kaise Badhti Hai? Increment System Samjhein
            </h2>
            <p>
              Sarkari naukri mein salary do tarah se badhti hai — <strong style={{ color: '#34d399' }}>Annual Increment</strong> aur <strong style={{ color: '#34d399' }}>Promotion</strong>. Dono ko samjhein:
            </p>
            <p style={{ marginTop: '0.75rem' }}>
              <strong style={{ color: 'white' }}>Annual Increment:</strong> Har saal 1 July ko sarkari employees ki basic pay mein 3% ka increment add hota hai (7th CPC ke anusar). Matlab agar aaj aapki basic pay ₹35,400 hai, toh agale saal 1 July ko yeh ₹36,500 (approx) ho jaayegi. Yeh increment tab milta hai jab performance good ho aur koi major disciplinary action na hua ho. Continuous increment se 10-15 saalon mein same level par basic pay significantly badh jaati hai.
            </p>
            <p style={{ marginTop: '0.75rem' }}>
              <strong style={{ color: 'white' }}>Promotion (Level Change):</strong> Promotion ke waqt aapka Pay Level badalta hai — jaise Level 6 se Level 7. Promotion par new level mein sabse pehla cell chunate hain jo promoted employee ki basic pay se kum se kum 3% zyada ho. Isliye promotion ke baad substantial salary increase hoti hai. Jab level hi change ho jaata hai toh basic pay, DA, HRA sab badh jaate hain.
            </p>
            <p style={{ marginTop: '0.75rem' }}>
              <strong style={{ color: 'white' }}>MACP (Modified Assured Career Progression):</strong> Agar promotion time par na ho toh employees ko MACP ke through financial upgradation milta hai — 10 saal, 20 saal aur 30 saal ki service par teen baar. Yeh promotion nahi hoti lekin pay level badh jaata hai, isliye salary badh jaati hai.
            </p>
          </section>

          {/* H2 #7 — FAQ */}
          <section style={{ marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'white', marginBottom: '1.5rem', borderLeft: '4px solid #10b981', paddingLeft: '1rem' }}>
              FAQ — 7th Pay Commission Salary Se Jude Sawaal
            </h2>
            {[
              {
                q: 'Group D (Railway / SSC MTS) ki in-hand salary kitni hoti hai?',
                a: 'Group D ya MTS employees Pay Level 1 par hote hain jahan basic pay ₹18,000 hoti hai. Class X city mein unki gross salary lagbhag ₹33,066 hogi (₹18,000 + ₹9,540 DA + ₹4,320 HRA + ₹3,240 TA lag-bhag). NPS aur CGHS katne ke baad in-hand salary ₹22,000 se ₹24,000 ke beech hogi. Class Y city mein thodi kam aur Class Z mein aur bhi kam. Lekin job security, pension (NPS), free medical (CGHS) aur promotions ke saath long-term mein yeh bahut valuable hai.',
              },
              {
                q: 'SSC CGL ke baad kitni salary milegi?',
                a: 'SSC CGL ke through bharti hone wali posts ki range Level 4 se Level 8 tak hoti hai. Jo sabse popular posts hain jaise Tax Assistant aur Junior Accountant Level 6 par hain (Basic ₹35,400). Inspector Income Tax, Inspector Central Excise jaisi posts Level 7 par (Basic ₹44,900). Class X city mein Tax Assistant ki in-hand salary ₹47,000 se ₹50,000 ke aaspaas hogi jabki Inspector ki ₹60,000 se ₹65,000 ke aaspaas. Yeh starting salary hai — increments aur promotions se har saal badhti jaati hai.',
              },
              {
                q: 'DA kab badhta hai? 2026 mein kya update hai?',
                a: 'DA (Dearness Allowance) saal mein do baar revise hota hai — January aur July mein. Har revision mein AICPI (All India Consumer Price Index) data dekha jaata hai aur accordingly DA percentage fix hoti hai. January 2026 ke anusar DA 53% hai. July 2026 revision mein iska 2-4% badhne ka chance hai. Jab bhi DA badhta hai toh employees ka HRA bhi revise ho sakta hai (special thresholds par). DA dono — serving employees aur pensioners — ko milta hai. DA announcement usually cabinet meeting mein hoti hai aur arrears bhi di jaati hai.',
              },
            ].map(({ q, a }, i) => (
              <div key={i} style={{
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
            background: 'rgba(16,185,129,0.07)',
            border: '1px solid rgba(16,185,129,0.2)',
            borderRadius: '1rem',
            padding: '2rem',
            textAlign: 'center',
          }}>
            <h3 style={{ color: 'white', fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              💰 Apni Sarkari Naukri Ki Salary Abhi Calculate Karein!
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '0.95rem', marginBottom: '1rem' }}>
              Upar scroll karein, apna Pay Level aur City Class select karein aur dekhen ki aapko kitni in-hand salary milegi. 7th Pay Commission ka poora faayda janein!
            </p>
            <p style={{ color: '#64748b', fontSize: '0.8rem' }}>
              SarkariResultCorner.com — Sarkari Naukri Ki Poori Jankari Hindi Mein. Age Calculator, Salary Calculator, Cutoff Predictor — Sab Ek Jagah.
            </p>
          </div>

        </div>
        {/* End SEO Content */}

      </div>
    </div>
  );
}
