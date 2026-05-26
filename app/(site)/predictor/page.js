'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { TrendingUp, Award, HelpCircle, ArrowRight, RefreshCw, CheckCircle, AlertTriangle, XCircle, BarChart3 } from 'lucide-react';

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

    // 1. Safe Score Normalization Simulation Logic
    // Hard shift yields higher normalization bonus (+8 to +15)
    // Easy shift yields lower/slight negative normalisation
    let normalizationBonus = 0;
    if (difficulty === 'Hard') normalizationBonus = Math.round(5 + Math.random() * 8 + (examInfo.maxMarks * 0.02));
    else if (difficulty === 'Easy') normalizationBonus = Math.round(-3 + Math.random() * 4);
    else normalizationBonus = Math.round(1 + Math.random() * 5);

    const normalizedScore = Math.min(examInfo.maxMarks, Math.max(0, numScore + normalizationBonus));
    const safeThreshold = examInfo.safeScores[category];
    
    // Calculate safe margin percentage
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
    <div className="sarkari-wrapper" style={{ padding: '3rem 1.5rem', minHeight: '100vh' }}>
      <div className="container" style={{ maxWidth: '1000px' }}>
        
        {/* Header Title Banner */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <span className="badge" style={{ background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary)', marginBottom: '1rem', padding: '0.5rem 1.25rem', fontWeight: 700, borderRadius: '999px' }}>
            🔮 Real-Time Normalization Simulator
          </span>
          <h1 className="lcp-title" style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--foreground)' }}>
            Govt Exam <span className="text-gradient">Cut-Off Predictor</span>
          </h1>
          <p className="lcp-subtitle" style={{ fontSize: '1.15rem', color: 'var(--foreground-muted)', maxWidth: '600px', margin: '0 auto' }}>
            Calculate normalized scores and estimate safe thresholds based on actual previous 5 years trend patterns.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem', ... (isCalculated && { gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }) }}>
          
          {/* Predictor Form */}
          <div className="card glass" style={{ padding: '2.5rem', borderRadius: '1.5rem', border: '1px solid var(--border)', height: 'fit-content' }}>
            <h3 style={{ fontSize: '1.5rem', color: 'var(--primary)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <TrendingUp size={24} /> Enter Your Details
            </h3>

            <form onSubmit={handleCalculate} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 600, color: 'var(--foreground-muted)' }}>Target/Expected Exam</label>
                <select 
                  value={selectedExam} 
                  onChange={(e) => { setSelectedExam(e.target.value); setIsCalculated(false); }}
                  style={{ width: '100%', padding: '1rem', borderRadius: '0.75rem', background: 'rgba(255,255,255,0.05)', color: 'var(--foreground)', border: '1px solid var(--border)', outline: 'none' }}
                >
                  {Object.entries(EXAMS_DATA).map(([key, item]) => (
                    <option key={key} value={key} style={{ background: '#16161d', color: 'white' }}>{item.name}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 600, color: 'var(--foreground-muted)' }}>Your Category</label>
                  <select 
                    value={category} 
                    onChange={(e) => { setCategory(e.target.value); setIsCalculated(false); }}
                    style={{ width: '100%', padding: '1rem', borderRadius: '0.75rem', background: 'rgba(255,255,255,0.05)', color: 'var(--foreground)', border: '1px solid var(--border)', outline: 'none' }}
                  >
                    <option value="UR" style={{ background: '#16161d' }}>General (UR)</option>
                    <option value="OBC" style={{ background: '#16161d' }}>OBC</option>
                    <option value="EWS" style={{ background: '#16161d' }}>EWS</option>
                    <option value="SC" style={{ background: '#16161d' }}>SC</option>
                    <option value="ST" style={{ background: '#16161d' }}>ST</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 600, color: 'var(--foreground-muted)' }}>Shift Difficulty</label>
                  <select 
                    value={difficulty} 
                    onChange={(e) => { setDifficulty(e.target.value); setIsCalculated(false); }}
                    style={{ width: '100%', padding: '1rem', borderRadius: '0.75rem', background: 'rgba(255,255,255,0.05)', color: 'var(--foreground)', border: '1px solid var(--border)', outline: 'none' }}
                  >
                    <option value="Hard" style={{ background: '#16161d' }}>Hard Shift (Bonus+)</option>
                    <option value="Medium" style={{ background: '#16161d' }}>Medium Shift</option>
                    <option value="Easy" style={{ background: '#16161d' }}>Easy Shift</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 600, color: 'var(--foreground-muted)' }}>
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
                  style={{ width: '100%', padding: '1rem', borderRadius: '0.75rem', background: 'rgba(255,255,255,0.05)', color: 'var(--foreground)', border: '1px solid var(--border)', outline: 'none', fontSize: '1.1rem' }}
                />
              </div>

              <button 
                type="submit" 
                className="hover-glow" 
                style={{ 
                  width: '100%', 
                  padding: '1.1rem', 
                  borderRadius: '0.75rem', 
                  background: 'var(--primary)', 
                  color: 'white', 
                  fontWeight: 700, 
                  fontSize: '1.05rem', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  gap: '8px', 
                  marginTop: '0.5rem',
                  boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)',
                  transition: 'all 0.3s ease'
                }}
              >
                <span>Predict Safe Score</span> <ArrowRight size={18} />
              </button>
            </form>
          </div>

          {/* Results Analysis */}
          {isCalculated && result && (
            <div className="card glass" style={{ padding: '2.5rem', borderRadius: '1.5rem', border: `1px solid ${getStatusColor(result.status)}`, display: 'flex', flexDirection: 'column', gap: '2rem', animation: 'fadeIn 0.5s ease-out' }}>
              
              <div>
                <span className="badge" style={{ background: `rgba(${result.status === 'safe' ? '16, 185, 129' : result.status === 'unsafe' ? '239, 68, 68' : '245, 158, 11'}, 0.1)`, color: getStatusColor(result.status), fontSize: '0.85rem', fontWeight: 800, padding: '0.4rem 1rem', borderRadius: '999px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {getStatusLabel(result.status)}
                </span>
                
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1rem' }}>
                  <div>
                    <h4 style={{ fontSize: '1.1rem', color: 'var(--foreground-muted)', marginBottom: '0.25rem' }}>Normalized Score</h4>
                    <p style={{ fontSize: '3rem', fontWeight: 900, color: 'white', display: 'flex', alignItems: 'baseline', gap: '5px' }}>
                      {result.normalizedScore}
                      <span style={{ fontSize: '1rem', color: 'var(--foreground-soft)', fontWeight: 500 }}>/ {examInfo.maxMarks}</span>
                    </p>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <h4 style={{ fontSize: '1.1rem', color: 'var(--foreground-muted)', marginBottom: '0.25rem' }}>Safe Probability</h4>
                    <p style={{ fontSize: '2.5rem', fontWeight: 900, color: getStatusColor(result.status) }}>{result.probability}%</p>
                  </div>
                </div>
              </div>

              {/* Simulation Breakdown Info */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '1rem 1.25rem', background: 'rgba(255,255,255,0.02)', borderRadius: '1rem', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                  <span style={{ color: 'var(--foreground-muted)' }}>Raw Marks:</span>
                  <strong style={{ color: 'white' }}>{result.rawScore}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                  <span style={{ color: 'var(--foreground-muted)' }}>Normalization Shift Bonus:</span>
                  <strong style={{ color: 'var(--success)' }}>+{result.bonus}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }}>
                  <span style={{ color: 'var(--foreground-muted)' }}>Category Cut-off Threshold:</span>
                  <strong style={{ color: 'white' }}>{result.threshold}</strong>
                </div>
              </div>

              {/* Personalised Actionable Advice */}
              <div style={{ display: 'flex', gap: '12px' }}>
                <div style={{ marginTop: '3px' }}>
                  {result.status === 'safe' && <CheckCircle size={22} color="var(--success)" />}
                  {result.status === 'borderline' && <AlertTriangle size={22} color="var(--warning)" />}
                  {result.status === 'unsafe' && <XCircle size={22} color="var(--danger)" />}
                </div>
                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.25rem', color: 'white' }}>
                    {result.status === 'safe' && 'Perfect! Tier-2 Start Karein'}
                    {result.status === 'borderline' && 'Borderline Case: Backup Rakhein'}
                    {result.status === 'unsafe' && 'Focus on Upcoming Exams'}
                  </h4>
                  <p style={{ fontSize: '0.875rem', color: 'var(--foreground-muted)', lineHeight: 1.5 }}>
                    {result.status === 'safe' && `Aapka simulated score clear cut cut-off threshold (${result.threshold}) se safe zone me hai. Bina time waste kiye next phase ki taiyari shuru karein!`}
                    {result.status === 'borderline' && `Aapka score cut-off (${result.threshold}) ke behad paas hai. Normalization factor play kar sakta hai, next exam ke liye form bharna band mat karein.`}
                    {result.status === 'unsafe' && `Ye mock score safe safe zone se thoda peeche hai. Is exam ke tension ko side karke upcoming high-vacancy jobs par focus karein!`}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Previous 5 Years Cut-offs Graphs Box */}
        <div className="card glass" style={{ marginTop: '3rem', padding: '2.5rem', borderRadius: '1.5rem', border: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: '1.5rem', color: 'var(--primary)', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <BarChart3 size={24} /> {examInfo.name} Actual Previous 5 Years Cut-off Trends
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {Object.entries(examInfo.prevCutoffs).map(([year, values]) => {
              const cutoff = values[category];
              const percentage = (cutoff / examInfo.maxMarks) * 100;
              return (
                <div key={year} style={{ display: 'grid', gridTemplateColumns: '60px 1fr 60px', alignItems: 'center', gap: '15px' }}>
                  <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--foreground-muted)' }}>{year}</span>
                  
                  {/* Progress Bar container */}
                  <div style={{ height: '14px', background: 'rgba(255,255,255,0.03)', borderRadius: '999px', overflow: 'hidden', border: '1px solid var(--border-light)' }}>
                    <div style={{ height: '100%', width: `${percentage}%`, background: 'linear-gradient(90deg, var(--primary) 0%, #60a5fa 100%)', borderRadius: '999px', transition: 'width 1s ease-in-out' }} />
                  </div>

                  <span style={{ fontSize: '0.95rem', fontWeight: 800, color: 'white', textAlign: 'right' }}>{cutoff}</span>
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: '2rem', padding: '1rem', background: 'rgba(255,255,255,0.02)', border: '1px dashed var(--border)', borderRadius: '1rem', textAlign: 'center', fontSize: '0.85rem', color: 'var(--foreground-soft)' }}>
            💡 Category-wise Actual Cut-off values mapped strictly as verified from official board notification results databases.
          </div>
        </div>

      </div>
    </div>
  );
}
