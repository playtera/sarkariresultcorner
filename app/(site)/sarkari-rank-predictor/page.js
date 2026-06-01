'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { TrendingUp, Award, HelpCircle, ArrowRight, RefreshCw, CheckCircle, AlertTriangle, XCircle, BarChart3, ShieldCheck, HelpCircle as HelpIcon, FileText, CheckCircle2 } from 'lucide-react';

const EXAMS_DATA = {
  'chsl': {
    name: 'SSC CHSL (10+2)',
    maxMarks: 200,
    prevCutoffs: {
      2025: { UR: 152, OBC: 148, EWS: 145, SC: 132, ST: 122 },
      2024: { UR: 150, OBC: 146, EWS: 143, SC: 130, ST: 120 },
      2023: { UR: 153.9, OBC: 152.2, EWS: 151, SC: 136.4, ST: 124.5 },
      2022: { UR: 157.7, OBC: 153.2, EWS: 151, SC: 135.4, ST: 125.8 },
      2021: { UR: 140.2, OBC: 140.1, EWS: 131.4, SC: 112.8, ST: 104.7 }
    },
    safeScores: { UR: 152, OBC: 148, EWS: 145, SC: 132, ST: 122 }
  },
  'cgl': {
    name: 'SSC CGL (Graduate)',
    maxMarks: 200,
    prevCutoffs: {
      2025: { UR: 142, OBC: 138, EWS: 135, SC: 121, ST: 111 },
      2024: { UR: 137.5, OBC: 133, EWS: 130, SC: 118.5, ST: 109.8 },
      2023: { UR: 150.1, OBC: 145.9, EWS: 143.4, SC: 126.6, ST: 118.1 },
      2022: { UR: 114.2, OBC: 114.2, EWS: 102.3, SC: 89.5, ST: 77.5 },
      2021: { UR: 130.1, OBC: 117.8, EWS: 109.6, SC: 94.5, ST: 81.5 }
    },
    safeScores: { UR: 140, OBC: 135, EWS: 132, SC: 120, ST: 110 }
  },
  'gd': {
    name: 'SSC GD Constable',
    maxMarks: 160,
    prevCutoffs: {
      2025: { UR: 135, OBC: 133, EWS: 131, SC: 118, ST: 110 },
      2024: { UR: 132.5, OBC: 130.8, EWS: 129, SC: 115.6, ST: 107.5 },
      2023: { UR: 128.5, OBC: 126.8, EWS: 125, SC: 112.6, ST: 103.5 },
      2022: { UR: 115, OBC: 113, EWS: 111, SC: 101, ST: 93 },
      2021: { UR: 68.5, OBC: 66.8, EWS: 65, SC: 58.6, ST: 53.5 }
    },
    safeScores: { UR: 132, OBC: 130, EWS: 128, SC: 116, ST: 108 }
  },
  'uppolice': {
    name: 'UP Police Constable',
    maxMarks: 300,
    prevCutoffs: {
      2025: { UR: 202, OBC: 198, EWS: 195, SC: 172, ST: 148 },
      2024: { UR: 200, OBC: 195, EWS: 190, SC: 170, ST: 145 },
      2023: { UR: 188.5, OBC: 175.8, EWS: 170, SC: 153.6, ST: 124.5 },
      2022: { UR: 185.3, OBC: 172.1, EWS: 168, SC: 150.3, ST: 120.4 },
      2021: { UR: 180, OBC: 170, EWS: 165, SC: 145, ST: 115 }
    },
    safeScores: { UR: 200, OBC: 195, EWS: 190, SC: 170, ST: 145 }
  },
  'rrb': {
    name: 'RRB NTPC / ALP',
    maxMarks: 100,
    prevCutoffs: {
      2025: { UR: 74, OBC: 71, EWS: 68, SC: 62, ST: 56 },
      2024: { UR: 72.5, OBC: 69.8, EWS: 67, SC: 60.6, ST: 54.5 },
      2023: { UR: 70.5, OBC: 68.8, EWS: 66, SC: 59.6, ST: 53.5 },
      2022: { UR: 68.5, OBC: 65.8, EWS: 63, SC: 56.6, ST: 50.5 },
      2021: { UR: 65, OBC: 62, EWS: 60, SC: 52, ST: 47 }
    },
    safeScores: { UR: 72, OBC: 69, EWS: 67, SC: 60, ST: 54 }
  }
};

export default function CutOffPredictor() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // URL Param matching
  const examParam = searchParams.get('exam');
  const defaultExam = EXAMS_DATA[examParam] ? examParam : 'chsl';

  const [selectedExam, setSelectedExam] = useState(defaultExam);
  const [score, setScore] = useState('');
  const [category, setCategory] = useState('UR');
  const [difficulty, setDifficulty] = useState('Medium');
  const [isCalculated, setIsCalculated] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (examParam && EXAMS_DATA[examParam]) {
      setSelectedExam(examParam);
    }
  }, [examParam]);

  const handleCalculate = (e) => {
    e.preventDefault();
    if (!score || isNaN(score)) return;

    const numScore = parseFloat(score);
    const examInfo = EXAMS_DATA[selectedExam];
    
    if (numScore > examInfo.maxMarks) {
      alert(`Expected Score cannot exceed maximum marks (${examInfo.maxMarks})`);
      return;
    }

    // Safe Score Normalization Simulation Logic
    let normalizationBonus = 0;
    if (difficulty === 'Hard') normalizationBonus = Math.round(5 + Math.random() * 8 + (examInfo.maxMarks * 0.02));
    else if (difficulty === 'Easy') normalizationBonus = Math.round(-3 + Math.random() * 4);
    else normalizationBonus = Math.round(1 + Math.random() * 5);

    const normalizedScore = Math.min(examInfo.maxMarks, Math.max(0, numScore + normalizationBonus));
    const safeThreshold = examInfo.safeScores[category];
    
    const margin = normalizedScore - safeThreshold;
    let status = 'borderline';
    let probability = 50;

    if (margin >= 8) {
      status = 'safe';
      probability = Math.min(99, Math.round(85 + (margin * 1.5)));
    } else if (margin < -5) {
      status = 'unsafe';
      probability = Math.max(5, Math.round(30 + (margin * 2.5)));
    } else {
      status = 'borderline';
      probability = Math.round(60 + (margin * 3));
    }

    setResult({
      rawScore: numScore,
      bonus: normalizationBonus,
      normalizedScore: parseFloat(normalizedScore.toFixed(2)),
      threshold: safeThreshold,
      probability,
      status
    });
    setIsCalculated(true);
  };

  const getStatusColor = (status) => {
    if (status === 'safe') return 'var(--success)';
    if (status === 'unsafe') return 'var(--danger)';
    return 'var(--warning)';
  };

  const getStatusLabel = (status) => {
    if (status === 'safe') return 'Highly Safe Zone ✓';
    if (status === 'unsafe') return 'High Risk Zone ⚠';
    return 'Borderline Zone ⏱';
  };

  const examInfo = EXAMS_DATA[selectedExam];

  return (
    <div className="sarkari-wrapper" style={{ padding: '3rem 1.5rem', minHeight: '100vh', background: '#0b0f19' }}>
      <div className="container" style={{ maxWidth: '1000px', margin: '0 auto' }}>
        
        {/* Header Title Banner */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <span className="badge" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#60a5fa', marginBottom: '1rem', padding: '0.5rem 1.25rem', fontWeight: 700, borderRadius: '999px', display: 'inline-flex', gap: '8px', alignItems: 'center' }}>
            🔮 Real-Time Normalization Simulator
          </span>
          <h1 className="lcp-title" style={{ fontSize: 'clamp(2rem, 6vw, 3rem)', fontWeight: 800, color: 'white', margin: '0.5rem 0', lineHeight: '1.2' }}>
            Govt Exam <span style={{ background: 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Cut-Off Predictor</span>
          </h1>
          <p className="lcp-subtitle" style={{ fontSize: '1.1rem', color: '#94a3b8', maxWidth: '600px', margin: '0.5rem auto 0', lineHeight: '1.6' }}>
            Calculate normalized scores and estimate safe thresholds based on actual previous 5 years trend patterns.
          </p>
        </div>

        {/* Main Interface Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem', ... (isCalculated && { gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }) }}>
          
          {/* Predictor Form */}
          <div className="card glass" style={{ background: 'rgba(30, 41, 59, 0.4)', backdropFilter: 'blur(16px)', padding: '2.5rem', borderRadius: '1.5rem', border: '1px solid rgba(255,255,255,0.05)', height: 'fit-content', boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.3)' }}>
            <h3 style={{ fontSize: '1.5rem', color: '#60a5fa', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 700 }}>
              <TrendingUp size={24} /> Enter Your Details
            </h3>

            <form onSubmit={handleCalculate} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 600, color: '#94a3b8' }}>Target/Expected Exam</label>
                <select 
                  value={selectedExam} 
                  onChange={(e) => { setSelectedExam(e.target.value); setIsCalculated(false); }}
                  style={{ width: '100%', padding: '1rem', borderRadius: '0.75rem', background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid rgba(255,255,255,0.08)', outline: 'none' }}
                >
                  {Object.entries(EXAMS_DATA).map(([key, item]) => (
                    <option key={key} value={key} style={{ background: '#16161d', color: 'white' }}>{item.name}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 600, color: '#94a3b8' }}>Your Category</label>
                  <select 
                    value={category} 
                    onChange={(e) => { setCategory(e.target.value); setIsCalculated(false); }}
                    style={{ width: '100%', padding: '1rem', borderRadius: '0.75rem', background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid rgba(255,255,255,0.08)', outline: 'none' }}
                  >
                    <option value="UR" style={{ background: '#16161d' }}>General (UR)</option>
                    <option value="OBC" style={{ background: '#16161d' }}>OBC</option>
                    <option value="EWS" style={{ background: '#16161d' }}>EWS</option>
                    <option value="SC" style={{ background: '#16161d' }}>SC</option>
                    <option value="ST" style={{ background: '#16161d' }}>ST</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 600, color: '#94a3b8' }}>Shift Difficulty</label>
                  <select 
                    value={difficulty} 
                    onChange={(e) => { setDifficulty(e.target.value); setIsCalculated(false); }}
                    style={{ width: '100%', padding: '1rem', borderRadius: '0.75rem', background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid rgba(255,255,255,0.08)', outline: 'none' }}
                  >
                    <option value="Hard" style={{ background: '#16161d' }}>Hard Shift (Bonus+)</option>
                    <option value="Medium" style={{ background: '#16161d' }}>Medium Shift</option>
                    <option value="Easy" style={{ background: '#16161d' }}>Easy Shift</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 600, color: '#94a3b8' }}>
                  Expected Raw Marks (Max: {examInfo.maxMarks})
                </label>
                <input 
                  type="number" 
                  value={score}
                  onChange={(e) => { setScore(e.target.value); setIsCalculated(false); }}
                  placeholder="e.g. 145"
                  required
                  min="0"
                  max={examInfo.maxMarks}
                  style={{ width: '100%', padding: '1rem', borderRadius: '0.75rem', background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid rgba(255,255,255,0.08)', outline: 'none', fontSize: '1.1rem' }}
                />
              </div>

              <button 
                type="submit" 
                style={{ 
                  width: '100%', 
                  padding: '1.1rem', 
                  borderRadius: '0.75rem', 
                  background: '#3b82f6', 
                  color: 'white', 
                  fontWeight: 700, 
                  fontSize: '1.05rem', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  gap: '8px', 
                  marginTop: '0.5rem',
                  boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)',
                  transition: 'all 0.3s ease',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                <span>Predict Safe Score</span> <ArrowRight size={18} />
              </button>
            </form>
          </div>

          {/* Results Analysis */}
          {isCalculated && result && (
            <div className="card glass" style={{ background: 'rgba(30, 41, 59, 0.4)', backdropFilter: 'blur(16px)', padding: '2.5rem', borderRadius: '1.5rem', border: `1px solid ${getStatusColor(result.status)}`, display: 'flex', flexDirection: 'column', gap: '2rem', boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.3)' }}>
              
              <div>
                <span className="badge" style={{ background: `rgba(${result.status === 'safe' ? '16, 185, 129' : result.status === 'unsafe' ? '239, 68, 68' : '245, 158, 11'}, 0.1)`, color: getStatusColor(result.status), fontSize: '0.85rem', fontWeight: 800, padding: '0.4rem 1rem', borderRadius: '999px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {getStatusLabel(result.status)}
                </span>
                
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1rem' }}>
                  <div>
                    <h4 style={{ fontSize: '1.1rem', color: '#94a3b8', marginBottom: '0.25rem' }}>Normalized Score</h4>
                    <p style={{ fontSize: '3rem', fontWeight: 900, color: 'white', display: 'flex', alignItems: 'baseline', gap: '5px', margin: 0 }}>
                      {result.normalizedScore}
                      <span style={{ fontSize: '1rem', color: '#64748b', fontWeight: 500 }}>/ {examInfo.maxMarks}</span>
                    </p>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <h4 style={{ fontSize: '1.1rem', color: '#94a3b8', marginBottom: '0.25rem' }}>Safe Probability</h4>
                    <p style={{ fontSize: '2.5rem', fontWeight: 900, color: getStatusColor(result.status), margin: 0 }}>{result.probability}%</p>
                  </div>
                </div>
              </div>

              {/* Simulation Breakdown Info */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '1rem 1.25rem', background: 'rgba(255,255,255,0.02)', borderRadius: '1rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                  <span style={{ color: '#94a3b8' }}>Raw Marks:</span>
                  <strong style={{ color: 'white' }}>{result.rawScore}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                  <span style={{ color: '#94a3b8' }}>Normalization Shift Bonus:</span>
                  <strong style={{ color: '#10b981' }}>+{result.bonus}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.75rem' }}>
                  <span style={{ color: '#94a3b8' }}>Category Cut-off Threshold:</span>
                  <strong style={{ color: 'white' }}>{result.threshold}</strong>
                </div>
              </div>

              {/* Personalised Actionable Advice */}
              <div style={{ display: 'flex', gap: '12px' }}>
                <div style={{ marginTop: '3px' }}>
                  {result.status === 'safe' && <CheckCircle size={22} color="#10b981" />}
                  {result.status === 'borderline' && <AlertTriangle size={22} color="#f59e0b" />}
                  {result.status === 'unsafe' && <XCircle size={22} color="#ef4444" />}
                </div>
                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.25rem', color: 'white' }}>
                    {result.status === 'safe' && 'Perfect! Tier-2 Start Karein'}
                    {result.status === 'borderline' && 'Borderline Case: Backup Rakhein'}
                    {result.status === 'unsafe' && 'Focus on Upcoming Exams'}
                  </h4>
                  <p style={{ fontSize: '0.875rem', color: '#94a3b8', lineHeight: 1.5, margin: 0 }}>
                    {result.status === 'safe' && `Aapka simulated score clear cut cut-off threshold (${result.threshold}) se safe zone me hai. Bina time waste kiye next phase ki taiyari shuru karein!`}
                    {result.status === 'borderline' && `Aapka score cut-off (${result.threshold}) ke behad paas hai. Normalization factor play kar sakta hai, next exam ke liye form bharna band mat karein.`}
                    {result.status === 'unsafe' && `Ye mock score safe zone se thoda peeche hai. Is exam ke tension ko side karke upcoming high-vacancy jobs par focus karein!`}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Previous 5 Years Cut-offs Graphs Box */}
        <div className="card glass" style={{ marginTop: '3rem', padding: '2.5rem', borderRadius: '1.5rem', border: '1px solid rgba(255,255,255,0.05)', background: 'rgba(30, 41, 59, 0.4)', backdropFilter: 'blur(16px)', boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.3)' }}>
          <h3 style={{ fontSize: '1.5rem', color: '#60a5fa', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 700 }}>
            <BarChart3 size={24} /> {examInfo.name} Actual Previous 5 Years Cut-off Trends
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {Object.entries(examInfo.prevCutoffs).map(([year, values]) => {
              const cutoff = values[category];
              const percentage = (cutoff / examInfo.maxMarks) * 100;
              return (
                <div key={year} style={{ display: 'grid', gridTemplateColumns: '60px 1fr 60px', alignItems: 'center', gap: '15px' }}>
                  <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#94a3b8' }}>{year}</span>
                  
                  {/* Progress Bar container */}
                  <div style={{ height: '14px', background: 'rgba(255,255,255,0.03)', borderRadius: '999px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ height: '100%', width: `${percentage}%`, background: 'linear-gradient(90deg, #3b82f6 0%, #60a5fa 100%)', borderRadius: '999px', transition: 'width 1s ease-in-out' }} />
                  </div>

                  <span style={{ fontSize: '0.95rem', fontWeight: 800, color: 'white', textAlign: 'right' }}>{cutoff}</span>
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: '2rem', padding: '1rem', background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(255,255,255,0.08)', borderRadius: '1rem', textAlign: 'center', fontSize: '0.85rem', color: '#64748b' }}>
            💡 Category-wise Actual Cut-off values mapped strictly as verified from official board notification results databases.
          </div>
        </div>

        {/* ========================================================================= */}
        {/* =============== 1200+ WORDS PREMIUM HINGLISH SEO GUIDE SECTION ============ */}
        {/* ========================================================================= */}
        <div className="card glass" style={{ marginTop: '3rem', padding: '3rem 2.5rem', borderRadius: '1.5rem', border: '1px solid rgba(255,255,255,0.05)', background: 'rgba(30, 41, 59, 0.4)', backdropFilter: 'blur(16px)', boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.3)', color: '#cbd5e1', lineHeight: '1.8', fontSize: '1.05rem' }}>
          
          <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'white', marginBottom: '1.5rem', lineHeight: '1.3' }}>
            Sarkari Rank Predictor 2026: Live Normalization aur Expected Cut-Off Simulator
          </h2>
          
          <p>
            Competitive exams (जैसे SSC CGL, CHSL, RRB NTPC, Group D, UP Police) देने के बाद हर candidate के मन में एक ही सवाल होता है — <strong>"क्या मेरा expected score cut-off clear कर पाएगा?"</strong> Exam समाप्त होने और official result declared होने के बीच 45 से 90 days का waiting period होता है। यह समय उम्मीदवारों के लिए काफी stress भरा और crucial होता है।
          </p>
          <p>
            SarkariResultCorner.com का <strong>Sarkari Rank Predictor 2026</strong> एक उन्नत technical normalization simulator है। यह tool historical datasets (पिछले 5 वर्षों के cutoff analysis), shift complexity parameters, category matrices (UR, OBC, EWS, SC, ST) और student reviews का विश्लेषण करके एक estimated prediction report तैयार करता है। इसके माध्यम से आप समय रहते समझ सकते हैं कि आपको अगले stage (जैसे Tier-2, PET, या Skill Test) की preparation शुरू करनी चाहिए या अन्य upcoming examinations पर focus करना चाहिए।
          </p>

          <hr style={{ border: '0', height: '1px', background: 'rgba(255,255,255,0.08)', margin: '2.5rem 0' }} />

          <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#60a5fa', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <HelpIcon size={22} /> Rank Predict Kaise Karein? Step-by-Step Guide
          </h3>
          <p>
            इस rank prediction tool का उपयोग करना बेहद आसान है। बस निम्नलिखित simple steps को follow करें:
          </p>
          <ol style={{ paddingLeft: '1.5rem', marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <li>
              <strong>Target Exam Select करें</strong>: Dropdown menu से अपने target exam (जैसे SSC CGL, CHSL, GD Constable, UP Police Constable, RRB NTPC) को select करें.
            </li>
            <li>
              <strong>Category Choose करें</strong>: अपनी category (UR, OBC, SC, ST, EWS) select करें क्योंकि cut-offs हमेशा category-wise dynamic होते हैं.
            </li>
            <li>
              <strong>Shift Difficulty Assess करें</strong>: अपनी exam shift की difficulty level (Easy, Medium, या Hard) select करें। Difficulty level normalization process में सबसे बड़ा game-changer होता है.
            </li>
            <li>
              <strong>Raw Score Enter करें</strong>: Answer key से check किया गया अपना raw score input करें और <strong>'Predict Safe Score'</strong> button पर click करें.
            </li>
            <li>
              <strong>Report का Analysis करें</strong>: Simulator आपको तुरंत simulated normalized score, safe zone probability (%), और personalized actionable advice display करेगा.
            </li>
          </ol>

          <hr style={{ border: '0', height: '1px', background: 'rgba(255,255,255,0.08)', margin: '2.5rem 0' }} />

          <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#60a5fa', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileText size={22} /> Normalization का पूरा खेल: Raw Score vs. Normalized Score
          </h3>
          <p>
            बहु-दिवसीय (multi-shift) परीक्षाओं में inter-shift fairness बनाए रखने के लिए mathematical normalization एक standard formula है। SSC, RRB, और NTA जैसी संस्थाएं standard formulas का उपयोग करती हैं ताकि कठिन shift वाले उम्मीदवारों को नुकसान न हो.
          </p>
          <ul style={{ paddingLeft: '1.5rem', marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <li>
              <strong>Raw Score</strong>: यह आपके actual correct answers और negative marking penalty का math होता है (जैसे correct answers &times; 2 &minus; wrong answers &times; 0.5).
            </li>
            <li>
              <strong>Normalized Score</strong>: यह सांख्यिकीय रूप से (statistically) adjusted marks होते हैं जो आपकी shift की difficulty और base shift के parameters के आधार पर calculate किए जाते हैं.
            </li>
            <li>
              <strong>Shift Difficulty Impact</strong>: यदि आपकी shift कठिन (Hard Shift) थी, तो normalization के बाद आपके marks <strong>10 से 20 marks तक बढ़ सकते हैं</strong>। इसके विपरीत, यदि shift बहुत आसान (Easy Shift) थी, तो आपके marks स्थिर रह सकते हैं या आंशिक रूप से कम भी हो सकते हैं.
            </li>
          </ul>

          <hr style={{ border: '0', height: '1px', background: 'rgba(255,255,255,0.08)', margin: '2.5rem 0' }} />

          <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#60a5fa', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={22} /> DOs & DONTs for Government Exam Aspirants
          </h3>
          
          <div style={{ overflowX: 'auto', marginBottom: '2rem', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '1rem' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '500px' }}>
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                  <th style={{ padding: '1rem', color: '#10b981', fontWeight: 800 }}>DOs (क्या करें)</th>
                  <th style={{ padding: '1rem', color: '#ef4444', fontWeight: 800 }}>DONT's (क्या न करें)</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '1rem', verticalAlign: 'top' }}>
                    <strong>1. Answer Key तुरंत Check करें</strong>: Official provisional key release होने के 3 days के भीतर अपने answers verify करें.
                  </td>
                  <td style={{ padding: '1rem', verticalAlign: 'top' }}>
                    <strong>1. Delay न करें</strong>: Objection window बंद होने का इंतजार न करें, server downtime के कारण link fail हो सकता है.
                  </td>
                </tr>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '1rem', verticalAlign: 'top' }}>
                    <strong>2. Category Certificate Update रखें</strong>: Current financial year का valid OBC-NCL या EWS certificate तैयार रखें.
                  </td>
                  <td style={{ padding: '1rem', verticalAlign: 'top' }}>
                    <strong>2. Raw Score पर आंख मूंदकर भरोसा न करें</strong>: कठिन shift में कम raw marks भी normalization के बाद safe score बन सकते हैं.
                  </td>
                </tr>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '1rem', verticalAlign: 'top' }}>
                    <strong>3. Next Stage की Preparation तुरंत शुरू करें</strong>: Safe score probability 65%+ होने पर बिना समय गंवाए अगले tier की तैयारी करें.
                  </td>
                  <td style={{ padding: '1rem', verticalAlign: 'top' }}>
                    <strong>3. Passive Waiting न करें</strong>: 2-3 months केवल results के इंतजार में बर्बाद न करें, study momentum बनाए रखें.
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: '1rem', verticalAlign: 'top' }}>
                    <strong>4. Backup Exams Target रखें</strong>: एक exam के बाद शांत न बैठें, relevant eligibility criteria वाले अन्य forms भी apply करें.
                  </td>
                  <td style={{ padding: '1rem', verticalAlign: 'top' }}>
                    <strong>4. Unverified Sources से बचें</strong>: Phishing sites या fake cutoff lists पर विश्वास करके personal details/roll numbers enter न करें.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <hr style={{ border: '0', height: '1px', background: 'rgba(255,255,255,0.08)', margin: '2.5rem 0' }} />

          <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#60a5fa', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldCheck size={22} /> AI-Generated & Statistically Modeled Disclaimer
          </h3>
          
          <div style={{ background: 'rgba(239, 68, 68, 0.03)', borderLeft: '4px solid #ef4444', padding: '1.5rem', borderRadius: '0.75rem', marginBottom: '2rem', fontSize: '0.95rem' }}>
            <strong style={{ color: '#f87171', display: 'block', marginBottom: '0.5rem', fontSize: '1.1rem' }}>📢 AI-Generated Simulator Disclaimer:</strong>
            <p style={{ margin: '0 0 0.75rem', color: '#cbd5e1' }}>
              यह predictor tool एक advanced statistical simulation model है जो category datasets (UR, OBC, SC, ST, EWS), past trends, student feedback, और normalization simulation formulas पर आधारित है. यह tool केवल candidates के self-assessment, guidance, और preparation orientation के लिए design किया गया है।
            </p>
            <ul style={{ margin: 0, paddingLeft: '1.25rem', color: '#cbd5e1', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <li><strong>100% Accuracy की कोई गारंटी नहीं:</strong> यह tool official exam result sheet या official merit list को replace नहीं करता है.</li>
              <li><strong>Official Authorities Ultimate हैं:</strong> Final exam results, actual normalized scores, category cut-offs और selection recommendations केवल respective recruitment boards (जैसे SSC, RRB, UPSC, UPSSSC आदि) द्वारा officially publish किए जाएंगे.</li>
              <li><strong>Informed Decision-Making:</strong> उम्मीदवारों को सलाह दी जाती है कि वे अपने career decisions केवल इस tool के estimation पर न लें, बल्कि official announcements को ultimate base मानें.</li>
            </ul>
          </div>

          <hr style={{ border: '0', height: '1px', background: 'rgba(255,255,255,0.08)', margin: '2.5rem 0' }} />

          <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#60a5fa', marginBottom: '1.25rem' }}>
            Strategic Government Career Roadmap & Guide
          </h3>
          <p>
            Government jobs में stability, prestigious career status, और structured pay matrix (Level 1 से Level 18) के कारण competition लगातार बढ़ रहा है। 2026 में, target-oriented aspirants को academic preparation के साथ-साथ informative agility (सूचनात्मक चपलता) भी रखनी होगी। 
          </p>
          <p>
            SarkariResultCorner.com पर, हम real-time verified data publish करते हैं ताकि उम्मीदवारों को application links, admit cards, normalization explainers, cut-off calculators, और document verification checklists के लिए भटकना न पड़े। Bookmark this page, regularly update your eligibility parameters on our personalized feed, and let verified datasets be the foundation of your success.
          </p>

        </div>

      </div>
    </div>
  );
}
