'use client';

import React, { useState, useEffect } from 'react';

// ==========================================
// SHARED PREMIUM GLASS DESIGN SYSTEM (INLINE STYLES)
// ==========================================
const WIDGET_CARD = {
  margin: '20px 0',
  padding: '22px',
  background: 'rgba(15, 23, 42, 0.45)',
  border: '1px solid rgba(255, 255, 255, 0.06)',
  borderRadius: '16px',
  backdropFilter: 'blur(12px)',
  boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.25)',
  fontFamily: 'system-ui, -apple-system, sans-serif',
  color: '#cbd5e1',
};

const WIDGET_HEADING = {
  margin: '0 0 16px 0',
  fontSize: '1.15rem',
  fontWeight: 800,
  color: '#ffffff',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
};

const inputContainerStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '6px',
  flex: 1,
};

const inputLabelStyle = {
  fontSize: '0.82rem',
  fontWeight: 600,
  color: '#94a3b8',
};

const selectStyle = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: '8px',
  background: 'rgba(255, 255, 255, 0.05)',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  color: '#ffffff',
  outline: 'none',
  fontSize: '0.9rem',
  cursor: 'pointer',
};

const buttonStyle = {
  width: '100%',
  padding: '12px',
  borderRadius: '8px',
  background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
  color: '#ffffff',
  border: 'none',
  fontSize: '0.92rem',
  fontWeight: 700,
  cursor: 'pointer',
  boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
  transition: 'all 0.2s',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '6px',
};

const badgeStyle = {
  padding: '3px 8px',
  borderRadius: '6px',
  fontSize: '0.72rem',
  fontWeight: 700,
  textTransform: 'uppercase',
  display: 'inline-block',
};

// ==========================================
// WIDGET 1: AGE CALCULATOR WIDGET
// ==========================================
export function AgeCalculatorWidget({ title = '', postData = null }) {
  const [dob, setDob] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  // Auto-detect age limits from job post title or postData
  const detectLimits = (postTitle) => {
    if (postData && postData.age && !postData.age.noLimit) {
      return {
        min: postData.age.min || 18,
        max: postData.age.max || 30,
        examLabel: postData.title || postTitle || 'Sarkari Naukri'
      };
    }
    const t = postTitle.toLowerCase();
    if (t.includes('railway') || t.includes('ntpc') || t.includes('alp') || t.includes('rrb')) {
      return { min: 18, max: 36, examLabel: 'Railway' };
    }
    if (t.includes('ssc cgl')) return { min: 18, max: 32, examLabel: 'SSC CGL' };
    if (t.includes('chsl')) return { min: 18, max: 27, examLabel: 'SSC CHSL' };
    if (t.includes('mts')) return { min: 18, max: 25, examLabel: 'SSC MTS' };
    if (t.includes('constable') || t.includes('gd') || t.includes('police')) {
      return { min: 18, max: 25, examLabel: 'Police/GD' };
    }
    if (t.includes('upsc') || t.includes('ias') || t.includes('pcs')) {
      return { min: 21, max: 32, examLabel: 'UPSC' };
    }
    if (t.includes('bank po') || t.includes('ibps po')) {
      return { min: 20, max: 30, examLabel: 'Bank PO' };
    }
    if (t.includes('bank clerk') || t.includes('clerk') || t.includes('ibps clerk')) {
      return { min: 20, max: 28, examLabel: 'Bank Clerk' };
    }
    return { min: 18, max: 30, examLabel: 'Sarkari Naukri' };
  };

  const handleCalculate = (e) => {
    e.preventDefault();
    setError('');
    if (!dob) {
      setError('Apni Date of Birth enter karein.');
      return;
    }

    const refDate = new Date('2026-07-01');
    const birthDate = new Date(dob);
    
    if (birthDate > refDate) {
      setError('Date of Birth 01-07-2026 se pehle ki honi chahiye.');
      return;
    }

    let years = refDate.getFullYear() - birthDate.getFullYear();
    let months = refDate.getMonth() - birthDate.getMonth();
    let days = refDate.getDate() - birthDate.getDate();

    if (days < 0) {
      months--;
      const prevMonth = new Date(refDate.getFullYear(), refDate.getMonth(), 0);
      days += prevMonth.getDate();
    }
    if (months < 0) {
      years--;
      months += 12;
    }

    const limits = detectLimits(title);
    const isEligible = years >= limits.min && years <= limits.max;

    setResult({
      years,
      months,
      days,
      isEligible,
      limits,
    });
  };

  const detected = detectLimits(title);

  return (
    <div style={WIDGET_CARD}>
      <h3 style={WIDGET_HEADING}>
        <span>🎂</span> Aapki Umar Check Karein — Eligible Hain Ya Nahi?
      </h3>
      <p style={{ fontSize: '0.85rem', color: '#94a3b8', margin: '-8px 0 16px 0', lineHeight: 1.4 }}>
        Exam Name: <strong style={{ color: '#60a5fa' }}>{detected.examLabel}</strong> (Age Limit: {detected.min}-{detected.max} saal)
      </p>

      <form onSubmit={handleCalculate} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={inputContainerStyle}>
          <label style={inputLabelStyle} htmlFor="age-dob-input">Apna Date of Birth chunein:</label>
          <input
            id="age-dob-input"
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            style={{ ...selectStyle, colorScheme: 'dark' }}
          />
        </div>

        {error && <p style={{ color: '#f87171', fontSize: '0.82rem', margin: 0 }}>⚠️ {error}</p>}

        <button type="submit" style={buttonStyle}>
          Age Check Karein
        </button>
      </form>

      {result && (
        <div style={{
          marginTop: '16px',
          padding: '14px',
          borderRadius: '8px',
          background: 'rgba(255,255,255,0.02)',
          border: '1px solid rgba(255,255,255,0.05)',
        }}>
          <p style={{ margin: '0 0 10px 0', fontSize: '0.9rem', color: 'white' }}>
            Aapki Umar (as on 01-07-2026): <strong>{result.years} Saal, {result.months} Mahine, {result.days} Din</strong>
          </p>

          {result.isEligible ? (
            <div style={{
              padding: '10px 14px',
              borderRadius: '8px',
              background: 'rgba(16, 185, 129, 0.12)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              color: '#34d399',
              fontSize: '0.88rem',
            }}>
              ✅ <strong>Badhai Ho!</strong> Aap eligible hain! Apply kar sakte hain.
            </div>
          ) : (
            <div style={{
              padding: '10px 14px',
              borderRadius: '8px',
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              color: '#f87171',
              fontSize: '0.88rem',
            }}>
              ❌ <strong>Aap eligible nahi hain.</strong> Is post ke liye age limit {result.limits.min}-{result.limits.max} saal hai.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ==========================================
// WIDGET 2: SALARY CALCULATOR WIDGET
// ==========================================
export function SalaryCalculatorWidget({ title = '', postData = null }) {
  const [payLevel, setPayLevel] = useState('6');
  const [cityClass, setCityClass] = useState('Z');
  const [result, setResult] = useState(null);

  // Auto-detect default pay level from title or postData
  useEffect(() => {
    if (postData && postData.salary && postData.salary.level) {
      setPayLevel(String(postData.salary.level));
      return;
    }
    const t = title.toLowerCase();
    if (t.includes('level 1') || t.includes('group d') || t.includes('peon') || t.includes('helper')) {
      setPayLevel('1');
    } else if (t.includes('level 2') || t.includes('mts') || t.includes('multi tasking')) {
      setPayLevel('2');
    } else if (t.includes('level 4') || t.includes('ldc') || t.includes('clerk')) {
      setPayLevel('4');
    } else if (t.includes('level 5') || t.includes('chsl') || t.includes('deo')) {
      setPayLevel('5');
    } else if (t.includes('level 7') || t.includes('inspector') || t.includes('sub inspector') || t.includes('si')) {
      setPayLevel('7');
    } else if (t.includes('level 6') || t.includes('cgl') || t.includes('assistant')) {
      setPayLevel('6');
    }
  }, [title, postData]);

  const PAY_MATRIX = {
    '1': { basic: 18000, label: 'Level 1 (Grade Pay 1800 — Group D)' },
    '2': { basic: 19900, label: 'Level 2 (Grade Pay 1900 — MTS/Clerk)' },
    '3': { basic: 21700, label: 'Level 3 (Grade Pay 2000 — Constable)' },
    '4': { basic: 25500, label: 'Level 4 (Grade Pay 2400 — LDC/Head Constable)' },
    '5': { basic: 29200, label: 'Level 5 (Grade Pay 2800 — Auditor/ASI)' },
    '6': { basic: 35400, label: 'Level 6 (Grade Pay 4200 — CGL Sub-Inspector/JE)' },
    '7': { basic: 44900, label: 'Level 7 (Grade Pay 4600 — CGL Inspector)' },
    '8': { basic: 47600, label: 'Level 8 (Grade Pay 4800 — Gazetted Group B)' },
    '9': { basic: 53100, label: 'Level 9 (Grade Pay 5400 — Section Officer)' },
    '10': { basic: 56100, label: 'Level 10 (Grade Pay 5400 — UPSC Group A)' },
    '11': { basic: 67700, label: 'Level 11 (Grade Pay 6600 — Deputy Director)' },
    '12': { basic: 78800, label: 'Level 12 (Grade Pay 7600 — Joint Director)' },
    '13': { basic: 123100, label: 'Level 13 (Grade Pay 8700 — Director)' },
    '14': { basic: 144200, label: 'Level 14 (Grade Pay 10000 — Joint Secretary)' },
  };

  const handleCalculate = (e) => {
    e.preventDefault();
    const basic = PAY_MATRIX[payLevel].basic;
    const da = Math.round(basic * 0.53); // DA: 53%
    
    // HRA: X=24%, Y=16%, Z=8%
    const hraPct = cityClass === 'X' ? 0.24 : cityClass === 'Y' ? 0.16 : 0.08;
    const hra = Math.round(basic * hraPct);

    // TA Allowance
    let baseTa = cityClass === 'X' ? 3600 : cityClass === 'Y' ? 1800 : 900;
    const taWithDa = Math.round(baseTa * 1.53); // TA + DA on TA

    const gross = basic + da + hra + taWithDa;
    const nps = Math.round((basic + da) * 0.1);
    const cghs = 250;
    const net = gross - nps - cghs;

    setResult({ basic, da, hra, ta: taWithDa, gross, nps, cghs, net });
  };

  return (
    <div style={WIDGET_CARD}>
      <h3 style={WIDGET_HEADING}>
        <span>💰</span> 7th Pay Commission Salary Calculator
      </h3>
      {postData && postData.salary && postData.salary.basic && (
        <p style={{ fontSize: '0.85rem', color: '#10b981', margin: '-8px 0 16px 0', lineHeight: 1.4 }}>
          Detected basic salary for this post: <strong>₹{postData.salary.basic.toLocaleString('en-IN')}</strong> (Level {postData.salary.level})
        </p>
      )}

      <form onSubmit={handleCalculate} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div style={inputContainerStyle}>
            <label style={inputLabelStyle} htmlFor="salary-pay-level">Pay Level:</label>
            <select
              id="salary-pay-level"
              value={payLevel}
              onChange={(e) => { setPayLevel(e.target.value); setResult(null); }}
              style={selectStyle}
            >
              {Object.entries(PAY_MATRIX).map(([lvl, info]) => (
                <option key={lvl} value={lvl} style={{ background: '#1e293b' }}>
                  L-{lvl} (₹{info.basic.toLocaleString('en-IN')})
                </option>
              ))}
            </select>
          </div>

          <div style={inputContainerStyle}>
            <label style={inputLabelStyle} htmlFor="salary-city-class">City Class:</label>
            <select
              id="salary-city-class"
              value={cityClass}
              onChange={(e) => { setCityClass(e.target.value); setResult(null); }}
              style={selectStyle}
            >
              <option value="X" style={{ background: '#1e293b' }}>X City (Delhi/Mumbai/Metros)</option>
              <option value="Y" style={{ background: '#1e293b' }}>Y City (State Capitals)</option>
              <option value="Z" style={{ background: '#1e293b' }}>Z City (Towns/Rural)</option>
            </select>
          </div>
        </div>

        <button type="submit" style={buttonStyle}>
          Salary Calculate Karein
        </button>
      </form>

      {result && (
        <div style={{
          marginTop: '16px',
          padding: '14px',
          borderRadius: '8px',
          background: 'rgba(255,255,255,0.02)',
          border: '1px solid rgba(255,255,255,0.05)',
        }}>
          <p style={{ margin: '0 0 12px 0', fontSize: '0.85rem', color: '#94a3b8', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '6px' }}>
            Basic Pay: <strong style={{ color: 'white' }}>₹{result.basic.toLocaleString('en-IN')}</strong> | City: <strong style={{ color: 'white' }}>{cityClass}-City</strong>
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.82rem', marginBottom: '14px' }}>
            <div>DA (53%): <span style={{ color: '#60a5fa' }}>₹{result.da.toLocaleString('en-IN')}</span></div>
            <div>HRA: <span style={{ color: '#60a5fa' }}>₹{result.hra.toLocaleString('en-IN')}</span></div>
            <div>TA + DA: <span style={{ color: '#60a5fa' }}>₹{result.ta.toLocaleString('en-IN')}</span></div>
            <div>Gross Salary: <span style={{ color: '#34d399' }}>₹{result.gross.toLocaleString('en-IN')}</span></div>
            <div>NPS (10%): <span style={{ color: '#f87171' }}>-₹{result.nps.toLocaleString('en-IN')}</span></div>
            <div>CGHS Scheme: <span style={{ color: '#f87171' }}>-₹{result.cghs}</span></div>
          </div>

          <div style={{
            background: 'rgba(245, 158, 11, 0.08)',
            border: '1px solid rgba(245, 158, 11, 0.2)',
            padding: '10px 14px',
            borderRadius: '8px',
            textAlign: 'center',
          }}>
            <span style={{ fontSize: '0.8rem', color: '#f59e0b', textTransform: 'uppercase', fontWeight: 700, display: 'block' }}>In-Hand Salary (Net Pay)</span>
            <span style={{ fontSize: '1.6rem', color: '#fbbf24', fontWeight: 800 }}>₹{result.net.toLocaleString('en-IN')}/-</span>
            <span style={{ fontSize: '0.72rem', color: '#94a3b8', display: 'block', marginTop: '4px' }}>* In-hand salary varies slightly by department and additional allowances.</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// WIDGET 3: EXAM COUNTDOWN WIDGET
// ==========================================
const EXAMS = [
  { name: 'UPSC IAS Prelims 2026', date: '2026-06-28', category: 'UPSC', color: '#a855f7' },
  { name: 'IBPS PO 2026 Apply Start', date: '2026-07-01', category: 'Banking', color: '#10b981' },
  { name: 'Bank of Baroda PO 2026', date: '2026-07-05', category: 'Banking', color: '#10b981' },
  { name: 'SSC CGL 2026 Notification', date: '2026-07-15', category: 'SSC', color: '#3b82f6' },
  { name: 'Bihar Police Constable 2026', date: '2026-07-25', category: 'State', color: '#ef4444' },
  { name: 'SSC CHSL 2026 Apply Last Date', date: '2026-08-10', category: 'SSC', color: '#3b82f6' },
  { name: 'UP Police SI 2026 Exam', date: '2026-08-20', category: 'State', color: '#ef4444' },
  { name: 'RRB NTPC 2026 Exam', date: '2026-09-01', category: 'Railway', color: '#f59e0b' },
  { name: 'UPSSSC PET 2026', date: '2026-09-14', category: 'State', color: '#ef4444' },
  { name: 'SSC GD Constable 2026', date: '2026-10-15', category: 'SSC', color: '#3b82f6' },
];

export function ExamCountdownWidget({ title = '', postData = null }) {
  const [milestones, setMilestones] = useState([]);
  const [timeLeft, setTimeLeft] = useState({});

  useEffect(() => {
    const list = [];
    const todayStr = new Date().toISOString().split('T')[0];

    if (postData && postData.dates) {
      if (postData.dates.applyStart && postData.dates.applyStart >= todayStr) {
        list.push({
          name: 'Application Apply Link Active',
          date: postData.dates.applyStart,
          category: 'Start Date',
          color: '#10b981'
        });
      }
      if (postData.dates.applyLast) {
        const isClosed = todayStr > postData.dates.applyLast;
        list.push({
          name: isClosed ? 'Application Registration Closed' : 'Form Submission Deadline',
          date: postData.dates.applyLast,
          category: 'Last Date',
          color: isClosed ? '#ef4444' : '#f59e0b'
        });
      }
      if (postData.dates.examDate) {
        const isPassed = todayStr > postData.dates.examDate;
        list.push({
          name: isPassed ? 'Written Exam Conducted' : 'Official Written Examination',
          date: postData.dates.examDate,
          category: 'Exam Date',
          color: isPassed ? '#10b981' : '#ef4444'
        });
      }
      if (postData.dates.admitCardDate) {
        list.push({
          name: 'Admit Card Download Date',
          date: postData.dates.admitCardDate,
          category: 'Admit Card',
          color: '#3b82f6'
        });
      } else if (postData.dates.examDate) {
        try {
          const examD = new Date(postData.dates.examDate);
          examD.setDate(examD.getDate() - 7);
          const estAdmitStr = examD.toISOString().split('T')[0];
          if (estAdmitStr >= todayStr) {
            list.push({
              name: 'Admit Card Release (Expected)',
              date: estAdmitStr,
              category: 'Admit Card (Est)',
              color: '#3b82f6'
            });
          }
        } catch (e) {}
      }
    }

    if (list.length === 0) {
      const fallbackExams = EXAMS.filter(e => e.date >= todayStr).slice(0, 3);
      setMilestones(fallbackExams.map(g => ({
        name: g.name,
        date: g.date,
        category: g.category,
        color: g.color
      })));
    } else {
      setMilestones(list);
    }
  }, [title, postData]);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const newTimeLeft = {};
      milestones.forEach((m) => {
        const diff = new Date(m.date).getTime() - new Date().getTime();
        if (diff <= 0) {
          newTimeLeft[m.name] = 'Date Arrived!';
        } else {
          const days = Math.floor(diff / (1000 * 60 * 60 * 24));
          const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
          const mins = Math.floor((diff / 1000 / 60) % 60);
          const secs = Math.floor((diff / 1000) % 60);
          newTimeLeft[m.name] = `${days} Din ${hours}:${mins}:${secs}`;
        }
      });
      setTimeLeft(newTimeLeft);
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [milestones]);

  return (
    <div style={WIDGET_CARD}>
      <h3 style={WIDGET_HEADING}>
        <span>⏳</span> Live Exam Countdown Timer
      </h3>
      <p style={{ fontSize: '0.85rem', color: '#94a3b8', margin: '-8px 0 16px 0', lineHeight: 1.4 }}>
        Target Post: <strong style={{ color: '#60a5fa' }}>{postData?.title || title}</strong>
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {milestones.map((m, idx) => (
          <div key={idx} style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '12px',
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.05)',
            borderRadius: '10px',
          }}>
            <div>
              <div style={{ fontSize: '0.9rem', color: 'white', fontWeight: 700 }}>{m.name}</div>
              <span style={{ ...badgeStyle, background: `${m.color}20`, color: m.color, marginTop: '4px' }}>
                {m.category}
              </span>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.98rem', fontWeight: 800, color: '#fbbf24', fontVariantNumeric: 'tabular-nums' }}>
                {timeLeft[m.name] || 'Loading...'}
              </div>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Target: {m.date}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// WIDGET 4: ELIGIBILITY CHECKER WIDGET
// ==========================================
const ELIGIBILITY_RULES = {
  'SSC CGL': { minAge: 18, maxAge: 32, edu: 'Graduation', ageRelax: { OBC: 3, SC: 5, ST: 5, EWS: 0, ExSM: 5 } },
  'SSC CHSL': { minAge: 18, maxAge: 27, edu: '12th Pass', ageRelax: { OBC: 3, SC: 5, ST: 5, EWS: 0, ExSM: 5 } },
  'Railway NTPC': { minAge: 18, maxAge: 36, edu: '12th Pass', ageRelax: { OBC: 3, SC: 5, ST: 5, EWS: 0, ExSM: 5 } },
  'Railway Group D': { minAge: 18, maxAge: 36, edu: '10th Pass', ageRelax: { OBC: 3, SC: 5, ST: 5, EWS: 0, ExSM: 5 } },
  'UP Police': { minAge: 18, maxAge: 25, edu: '12th Pass', ageRelax: { OBC: 3, SC: 5, ST: 5, EWS: 0, ExSM: 5 } },
  'IBPS PO': { minAge: 20, maxAge: 30, edu: 'Graduation', ageRelax: { OBC: 3, SC: 5, ST: 5, EWS: 0, ExSM: 5 } },
  'IBPS Clerk': { minAge: 20, maxAge: 28, edu: 'Graduation', ageRelax: { OBC: 3, SC: 5, ST: 5, EWS: 0, ExSM: 5 } },
  'UPSC IAS': { minAge: 21, maxAge: 32, edu: 'Graduation', ageRelax: { OBC: 3, SC: 5, ST: 5, EWS: 0, ExSM: 5 } },
  'SSC GD Constable': { minAge: 18, maxAge: 25, edu: '10th Pass', ageRelax: { OBC: 3, SC: 5, ST: 5, EWS: 0, ExSM: 5 } },
};

const EDU_RANK = { '8th Pass': 1, '10th Pass': 2, '12th Pass': 3, 'Graduation': 4, 'Post Graduation': 5 };

export function EligibilityCheckerWidget({ title = '', postData = null }) {
  const [step, setStep] = useState(1);
  const [age, setAge] = useState('');
  const [edu, setEdu] = useState('Graduation');
  const [category, setCategory] = useState('UR');
  const [result, setResult] = useState(null);

  const handleCheck = (e) => {
    e.preventDefault();
    if (!age || isNaN(age)) {
      alert('Valid Age enter karein.');
      return;
    }

    const ageNum = parseInt(age, 10);

    // Get limits from postData or title fallback
    let minAge = 18;
    let maxAge = 30;
    let reqEdu = '10th Pass';
    let reqRank = 2;

    if (postData) {
      if (postData.age) {
        minAge = postData.age.min || 18;
        maxAge = postData.age.max || 30;
      }
      if (postData.education) {
        reqEdu = postData.education.required || '10th Pass';
        reqRank = postData.education.rank || 2;
      }
    } else {
      const t = title.toLowerCase();
      let detectedExam = 'SSC CGL';
      if (t.includes('cgl')) detectedExam = 'SSC CGL';
      else if (t.includes('chsl')) detectedExam = 'SSC CHSL';
      else if (t.includes('ntpc')) detectedExam = 'Railway NTPC';
      else if (t.includes('group d')) detectedExam = 'Railway Group D';
      else if (t.includes('police')) detectedExam = 'UP Police';
      else if (t.includes('gd') || t.includes('constable')) detectedExam = 'SSC GD Constable';

      const rules = ELIGIBILITY_RULES[detectedExam] || ELIGIBILITY_RULES['SSC CGL'];
      minAge = rules.minAge;
      maxAge = rules.maxAge;
      reqEdu = rules.edu;
      reqRank = EDU_RANK[rules.edu] || 2;
    }

    let relaxation = 0;
    if (category === 'OBC') relaxation = 3;
    else if (category === 'SC' || category === 'ST') relaxation = 5;
    else if (category === 'ExSM') relaxation = 5;

    const finalMaxAge = maxAge + relaxation;
    const ageOk = ageNum >= minAge && ageNum <= finalMaxAge;

    const userRank = EDU_RANK[edu] || 0;
    const eduOk = userRank >= reqRank;

    let reason = '';
    if (!ageOk) {
      if (ageNum < minAge) {
        reason = `Aapki age ${ageNum} saal hai, lekin is vacancy ke liye minimum age limit ${minAge} saal hai.`;
      } else {
        reason = `Aapki age ${ageNum} saal hai, lekin is vacancy ke liye ${category} category ki maximum age limit ${finalMaxAge} saal hai (jisme +${relaxation} saal relaxation included hai).`;
      }
    } else if (!eduOk) {
      reason = `Aapki education qualification "${edu}" hai, lekin is vacancy ke liye minimum requirements "${reqEdu}" hai.`;
    }

    setResult({
      isEligible: ageOk && eduOk,
      reason,
      examName: postData?.title || title || 'Sarkari Job'
    });
    setStep(2);
  };

  return (
    <div style={WIDGET_CARD}>
      <h3 style={WIDGET_HEADING}>
        <span>✅</span> Eligibility Checker — Janein Eligible Hain Ya Nahi
      </h3>
      <p style={{ fontSize: '0.85rem', color: '#94a3b8', margin: '-8px 0 16px 0', lineHeight: 1.4 }}>
        Check eligibility for: <strong style={{ color: '#60a5fa' }}>{postData?.title || title}</strong>
      </p>

      {step === 1 ? (
        <form onSubmit={handleCheck} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px' }}>
            <div style={inputContainerStyle}>
              <label style={inputLabelStyle} htmlFor="eligibility-age">Aapki Umar (Saal):</label>
              <input
                id="eligibility-age"
                type="number"
                value={age}
                placeholder="e.g. 24"
                onChange={(e) => setAge(e.target.value)}
                style={selectStyle}
              />
            </div>

            <div style={inputContainerStyle}>
              <label style={inputLabelStyle} htmlFor="eligibility-category">Category:</label>
              <select
                id="eligibility-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={selectStyle}
              >
                <option value="UR" style={{ background: '#1e293b' }}>UR / General</option>
                <option value="OBC" style={{ background: '#1e293b' }}>OBC</option>
                <option value="SC" style={{ background: '#1e293b' }}>SC</option>
                <option value="ST" style={{ background: '#1e293b' }}>ST</option>
                <option value="EWS" style={{ background: '#1e293b' }}>EWS</option>
                <option value="ExSM" style={{ background: '#1e293b' }}>Ex-Serviceman</option>
              </select>
            </div>
          </div>

          <div style={inputContainerStyle}>
            <label style={inputLabelStyle} htmlFor="eligibility-edu">Qualification:</label>
            <select
              id="eligibility-edu"
              value={edu}
              onChange={(e) => setEdu(e.target.value)}
              style={selectStyle}
            >
              <option value="8th Pass" style={{ background: '#1e293b' }}>8th Pass</option>
              <option value="10th Pass" style={{ background: '#1e293b' }}>10th Pass</option>
              <option value="12th Pass" style={{ background: '#1e293b' }}>12th Pass</option>
              <option value="Graduation" style={{ background: '#1e293b' }}>Graduation (Graduate)</option>
              <option value="Post Graduation" style={{ background: '#1e293b' }}>Post Graduation (PG)</option>
            </select>
          </div>

          <button type="submit" style={buttonStyle}>
            Eligibility Check Karein
          </button>
        </form>
      ) : (
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {result.isEligible ? (
            <div style={{
              padding: '16px',
              borderRadius: '10px',
              background: 'rgba(16, 185, 129, 0.12)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              color: '#34d399',
            }}>
              <span style={{ fontSize: '2rem', display: 'block' }}>✅</span>
              <strong style={{ fontSize: '1.05rem', display: 'block', marginTop: '4px' }}>Badhai Ho!</strong>
              Aap is vacancy ke liye completely ELIGIBLE hain!
            </div>
          ) : (
            <div style={{
              padding: '16px',
              borderRadius: '10px',
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              color: '#f87171',
              fontSize: '0.9rem',
            }}>
              <span style={{ fontSize: '2rem', display: 'block' }}>❌</span>
              <strong style={{ fontSize: '1.05rem', display: 'block', marginTop: '4px', color: '#f87171' }}>Aap Eligible Nahi Hain</strong>
              <p style={{ margin: '8px 0 0 0', color: '#94a3b8', fontSize: '0.85rem', lineHeight: 1.4 }}>{result.reason}</p>
            </div>
          )}

          <button
            onClick={() => setStep(1)}
            style={{
              ...buttonStyle,
              background: 'transparent',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: 'white',
              boxShadow: 'none',
            }}
          >
            🔄 Dobara Check Karein
          </button>
        </div>
      )}
    </div>
  );
}

// ==========================================
// WIDGET 5: FEE CALCULATOR WIDGET
// ==========================================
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

export function FeeCalculatorWidget({ title = '', postData = null }) {
  const [category, setCategory] = useState('UR');
  const [result, setResult] = useState(null);

  const handleCalculate = (e) => {
    e.preventDefault();
    let examFee = 100;

    if (postData && postData.fees) {
      const catKey = category.toLowerCase();
      if (catKey === 'sc' || catKey === 'st' || catKey === 'exsm') {
        examFee = postData.fees.sc_st !== undefined ? postData.fees.sc_st : 0;
      } else if (catKey === 'ews') {
        examFee = postData.fees.ews !== undefined ? postData.fees.ews : (postData.fees.general || 100);
      } else if (catKey === 'obc') {
        examFee = postData.fees.obc !== undefined ? postData.fees.obc : (postData.fees.general || 100);
      } else {
        examFee = postData.fees.general !== undefined ? postData.fees.general : 100;
      }
    } else {
      const t = title.toLowerCase();
      let detectedExam = 'SSC CGL';
      if (t.includes('cgl')) detectedExam = 'SSC CGL';
      else if (t.includes('chsl')) detectedExam = 'SSC CHSL';
      else if (t.includes('mts')) detectedExam = 'SSC MTS';
      else if (t.includes('ntpc')) detectedExam = 'Railway NTPC';
      else if (t.includes('group d')) detectedExam = 'Railway Group D';
      else if (t.includes('police')) detectedExam = 'UP Police';

      examFee = FEE_DATA[detectedExam]?.[category] ?? 100;
    }
    const cafeCost = 70;
    const travelCost = 250;
    const bookCost = 500;
    const total = examFee + cafeCost + travelCost + bookCost;

    setResult({ examFee, cafeCost, travelCost, bookCost, total });
  };

  return (
    <div style={WIDGET_CARD}>
      <h3 style={WIDGET_HEADING}>
        <span>🧮</span> Application Fee & Travel Expense Calculator
      </h3>
      <p style={{ fontSize: '0.85rem', color: '#94a3b8', margin: '-8px 0 16px 0', lineHeight: 1.4 }}>
        Check fee for: <strong style={{ color: '#60a5fa' }}>{postData?.title || title}</strong>
      </p>

      <form onSubmit={handleCalculate} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={inputContainerStyle}>
          <label style={inputLabelStyle} htmlFor="fee-category">Apni Category Chunein:</label>
          <select
            id="fee-category"
            value={category}
            onChange={(e) => { setCategory(e.target.value); setResult(null); }}
            style={selectStyle}
          >
            <option value="UR" style={{ background: '#1e293b' }}>UR / General</option>
            <option value="OBC" style={{ background: '#1e293b' }}>OBC</option>
            <option value="EWS" style={{ background: '#1e293b' }}>EWS</option>
            <option value="SC" style={{ background: '#1e293b' }}>SC</option>
            <option value="ST" style={{ background: '#1e293b' }}>ST</option>
            <option value="ExSM" style={{ background: '#1e293b' }}>Ex-Serviceman</option>
          </select>
        </div>

        <button type="submit" style={buttonStyle}>
          Total Fee Estimate Dekhein
        </button>
      </form>

      {result && (
        <div style={{
          marginTop: '16px',
          padding: '14px',
          borderRadius: '8px',
          background: 'rgba(255,255,255,0.02)',
          border: '1px solid rgba(255,255,255,0.05)',
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.85rem', marginBottom: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Official Application Fee:</span>
              <strong style={{ color: 'white' }}>₹{result.examFee}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Cyber Cafe Online Charge (est.):</span>
              <span style={{ color: '#94a3b8' }}>₹{result.cafeCost}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Exam Center Travel Expense (est.):</span>
              <span style={{ color: '#94a3b8' }}>₹{result.travelCost}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Study Materials / Mock Tests (est.):</span>
              <span style={{ color: '#94a3b8' }}>₹{result.bookCost}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '6px', marginTop: '4px', fontSize: '0.92rem', color: '#10b981', fontWeight: 800 }}>
              <span>Total Estimated Expense:</span>
              <span>₹{result.total}</span>
            </div>
          </div>

          <div style={{
            background: 'rgba(59, 130, 246, 0.08)',
            border: '1px solid rgba(59, 130, 246, 0.2)',
            padding: '8px 12px',
            borderRadius: '6px',
            fontSize: '0.76rem',
            color: '#93c5fd',
            lineHeight: 1.4,
          }}>
            💡 <strong>Bachat Tip:</strong> Agar aap khud smartphone se form fill karte hain, toh ₹70 cyber cafe charge bacha sakte hain! Category certificate time pe banwaein, bohot se categories ke liye zero application fee hoti hai.
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// WIDGET 6: SARKARI CALENDAR WIDGET
// ==========================================
const CALENDAR_EVENTS = [
  { date: '2026-06-28', label: 'UPSC IAS Prelims 2026', color: '#a855f7' },
  { date: '2026-07-01', label: 'IBPS PO Apply Start', color: '#10b981' },
  { date: '2026-07-05', label: 'Bank of Baroda PO Exam', color: '#10b981' },
  { date: '2026-07-10', label: 'SSC CHSL 2026 Notify', color: '#3b82f6' },
  { date: '2026-07-15', label: 'SSC CGL Apply Start', color: '#3b82f6' },
  { date: '2026-07-20', label: 'UP Police SI Result', color: '#ef4444' },
  { date: '2026-07-25', label: 'Bihar Police Apply End', color: '#ef4444' },
  { date: '2026-08-01', label: 'Railway ALP Exam', color: '#f59e0b' },
  { date: '2026-08-10', label: 'SSC CHSL Last Date', color: '#3b82f6' },
  { date: '2026-08-15', label: 'UPSSSC Notice Out', color: '#ef4444' },
];

export function SarkariCalendarWidget() {
  const [upcomingEvents, setUpcomingEvents] = useState([]);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const filtered = CALENDAR_EVENTS.filter(ev => ev.date >= today).slice(0, 5);
    setUpcomingEvents(filtered);
  }, []);

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${d.getDate()} ${months[d.getMonth()]}`;
  };

  return (
    <div style={WIDGET_CARD}>
      <h3 style={WIDGET_HEADING}>
        <span>📅</span> Upcoming Sarkari Events — Job Calendar
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {upcomingEvents.length > 0 ? (
          upcomingEvents.map((ev, idx) => (
            <div key={idx} style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 12px',
              borderRadius: '8px',
              background: 'rgba(255,255,255,0.01)',
              border: '1px solid rgba(255,255,255,0.04)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  color: ev.color,
                  background: `${ev.color}15`,
                  padding: '4px 8px',
                  borderRadius: '6px',
                  minWidth: '60px',
                  textAlign: 'center',
                }}>
                  {formatDate(ev.date)}
                </span>
                <span style={{ fontSize: '0.88rem', color: '#e2e8f0', fontWeight: 600 }}>{ev.label}</span>
              </div>
              <span style={{ fontSize: '0.72rem', color: '#64748b' }}>2026</span>
            </div>
          ))
        ) : (
          <p style={{ fontSize: '0.85rem', color: '#64748b', textAlign: 'center', margin: '10px 0' }}>Koi upcoming events nahi mile.</p>
        )}
      </div>

      <div style={{ textAlign: 'center', marginTop: '14px' }}>
        <a
          href="/sarkari-exam-calendar-2026-upcoming-exams"
          style={{
            fontSize: '0.82rem',
            color: '#60a5fa',
            textDecoration: 'none',
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          Poora Calendar Dekhein <span style={{ transition: 'transform 0.2s' }}>→</span>
        </a>
      </div>
    </div>
  );
}

// ==========================================
// WIDGET 7: SARKARI JOB CANDIDATE TOOLKIT (TABBED CONTAINER)
// ==========================================
export function SarkariJobToolkit({ title = '', postData = null }) {
  const [activeTab, setActiveTab] = useState('age');

  const tabs = [
    { id: 'age', label: '🎂 Age Calculator', component: <AgeCalculatorWidget title={title} postData={postData} /> },
    { id: 'salary', label: '💰 Salary Calc', component: <SalaryCalculatorWidget title={title} postData={postData} /> },
    { id: 'eligibility', label: '✅ Eligibility', component: <EligibilityCheckerWidget title={title} postData={postData} /> },
    { id: 'fee', label: '🧮 Fee Calc', component: <FeeCalculatorWidget title={title} postData={postData} /> },
    { id: 'countdown', label: '⏳ Countdown', component: <ExamCountdownWidget title={title} postData={postData} /> },
    { id: 'calendar', label: '📅 Calendar', component: <SarkariCalendarWidget /> },
  ];

  return (
    <div style={{
      margin: '25px 0',
      padding: '20px',
      background: 'rgba(30, 41, 59, 0.3)',
      border: '1px solid rgba(255, 255, 255, 0.08)',
      borderRadius: '16px',
      backdropFilter: 'blur(16px)',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
    }}>
      <h3 style={{
        margin: '0 0 16px 0',
        fontSize: '1.15rem',
        fontWeight: 800,
        color: '#ffffff',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        paddingBottom: '12px'
      }}>
        🛠️ Sarkari Job Candidate Toolkit (Interactive Tools)
      </h3>

      {/* Tabs Headers */}
      <div style={{
        display: 'flex',
        gap: '8px',
        overflowX: 'auto',
        paddingBottom: '12px',
        marginBottom: '16px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
      }} className="custom-scrollbar">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              background: activeTab === tab.id ? 'rgba(59, 130, 246, 0.15)' : 'rgba(255, 255, 255, 0.02)',
              border: activeTab === tab.id ? '1px solid rgba(59, 130, 246, 0.4)' : '1px solid rgba(255, 255, 255, 0.05)',
              color: activeTab === tab.id ? '#60a5fa' : '#94a3b8',
              fontWeight: 700,
              fontSize: '0.82rem',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.2s',
              outline: 'none'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Active Tab Content */}
      <div>
        {tabs.find(t => t.id === activeTab)?.component}
      </div>
    </div>
  );
}

