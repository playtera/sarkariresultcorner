'use client';

import React, { useState } from 'react';
import { Calendar, RefreshCw, Sparkles } from 'lucide-react';

export default function AgeCalculator() {
  const [dob, setDob] = useState('');
  const [refDate, setRefDate] = useState('2026-07-01'); // Standard reference date for 2026
  const [result, setResult] = useState(null);

  const calculateAge = (e) => {
    e.preventDefault();
    if (!dob || !refDate) return;

    const birthDate = new Date(dob);
    const targetDate = new Date(refDate);

    if (birthDate > targetDate) {
      alert('Birth Date cannot be after the Target Date!');
      return;
    }

    let years = targetDate.getFullYear() - birthDate.getFullYear();
    let months = targetDate.getMonth() - birthDate.getMonth();
    let days = targetDate.getDate() - birthDate.getDate();

    if (days < 0) {
      months--;
      // Get number of days in the previous month of targetDate
      const prevMonth = new Date(targetDate.getFullYear(), targetDate.getMonth(), 0);
      days += prevMonth.getDate();
    }

    if (months < 0) {
      years--;
      months += 12;
    }

    setResult({ years, months, days });
  };

  const resetCalculator = () => {
    setDob('');
    setRefDate('2026-07-01');
    setResult(null);
  };

  return (
    <div className="card glass-calculator p-6 rounded-2xl relative overflow-hidden">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 bg-primary/10 rounded-xl text-primary">
          <Calendar size={20} />
        </div>
        <div>
          <h3 className="text-lg font-bold text-foreground mb-0">Age Calculator for Govt Jobs</h3>
          <p className="text-xs text-foreground-muted">Verify your exact age for exam eligibility criteria.</p>
        </div>
      </div>

      <form onSubmit={calculateAge} className="flex flex-col gap-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* DOB input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-foreground-muted">Date of Birth (DOB)</label>
            <input
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              required
              className="bg-card-light border border-border rounded-xl p-3 text-sm text-foreground focus:outline-none focus:border-primary transition-colors cursor-pointer"
            />
          </div>

          {/* Reference Date input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-foreground-muted">Calculate Age as on (Reference Date)</label>
            <input
              type="date"
              value={refDate}
              onChange={(e) => setRefDate(e.target.value)}
              required
              className="bg-card-light border border-border rounded-xl p-3 text-sm text-foreground focus:outline-none focus:border-primary transition-colors cursor-pointer"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-2">
          <button
            type="submit"
            className="flex-1 bg-primary hover:bg-primary-hover text-white font-semibold text-sm py-3 px-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 hover:scale-[1.02]"
          >
            <Sparkles size={16} /> Calculate Age
          </button>
          
          <button
            type="button"
            onClick={resetCalculator}
            className="p-3 bg-card-light hover:bg-border-light border border-border text-foreground-muted hover:text-primary rounded-xl transition-all flex items-center justify-center"
            title="Reset"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </form>

      {result && (
        <div className="result-box mt-6 p-4 rounded-xl border border-primary/20 bg-primary/5 flex flex-col items-center gap-3 animate-fade-in">
          <div className="text-xs text-foreground-muted font-medium">Your Exact Age is</div>
          <div className="flex items-center justify-center gap-4 text-center">
            
            <div className="flex flex-col">
              <span className="text-3xl font-extrabold text-primary font-outfit">{result.years}</span>
              <span className="text-[10px] uppercase font-bold text-foreground-muted tracking-wider">Years</span>
            </div>
            
            <div className="text-xl text-border-light font-light">|</div>

            <div className="flex flex-col">
              <span className="text-3xl font-extrabold text-primary font-outfit">{result.months}</span>
              <span className="text-[10px] uppercase font-bold text-foreground-muted tracking-wider">Months</span>
            </div>

            <div className="text-xl text-border-light font-light">|</div>

            <div className="flex flex-col">
              <span className="text-3xl font-extrabold text-primary font-outfit">{result.days}</span>
              <span className="text-[10px] uppercase font-bold text-foreground-muted tracking-wider">Days</span>
            </div>

          </div>
          
          {/* Eligibility checklist helper */}
          <div className="w-full border-t border-border/40 mt-2 pt-3 text-center text-xs text-foreground-muted leading-relaxed">
            {result.years < 18 ? (
              <span className="text-danger font-medium">⚠️ Under 18 Years: Ineligible for most regular notifications.</span>
            ) : result.years <= 23 ? (
              <span className="text-success font-medium">✅ Eligible for SSC GD, Defense & Constable level posts.</span>
            ) : result.years <= 35 ? (
              <span className="text-success font-medium">✅ Eligible for RO/ARO, Clerk, Officer & general PSC posts.</span>
            ) : (
              <span className="text-warning font-medium">⚠️ Over 35 Years: Age relaxation benefits (SC/ST/OBC) may be required.</span>
            )}
          </div>
        </div>
      )}

      <style jsx>{`
        .glass-calculator {
          border: 1px solid var(--border);
          background: var(--card);
        }
        .bg-card-light {
          background: rgba(255, 255, 255, 0.02);
        }
        [data-theme='light'] .bg-card-light {
          background: #f1f5f9;
        }
        .animate-fade-in {
          animation: fadeIn 0.4s ease forwards;
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
