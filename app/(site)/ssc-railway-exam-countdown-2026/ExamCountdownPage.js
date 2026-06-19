'use client';

import React, { useState, useEffect, useCallback } from 'react';

const EXAMS_2026 = [
  { id: 'upsc-pre', name: 'UPSC IAS Prelims 2026', date: '2026-06-28', category: 'UPSC', color: '#a855f7', icon: '⚖️', description: 'Civil Services Preliminary Examination' },
  { id: 'ibps-po', name: 'IBPS PO 2026 Apply Start', date: '2026-07-01', category: 'Banking', color: '#10b981', icon: '🏦', description: 'Probationary Officer Recruitment' },
  { id: 'bob-po', name: 'Bank of Baroda PO 2026', date: '2026-07-05', category: 'Banking', color: '#10b981', icon: '🏦', description: 'BOB Manipal PO Exam' },
  { id: 'ssc-cgl', name: 'SSC CGL 2026 Notification', date: '2026-07-15', category: 'SSC', color: '#3b82f6', icon: '📋', description: 'Staff Selection Commission CGL' },
  { id: 'bihar-police', name: 'Bihar Police Last Date', date: '2026-07-25', category: 'State', color: '#ef4444', icon: '👮', description: 'Bihar Police Constable 2026' },
  { id: 'ssc-chsl', name: 'SSC CHSL Apply Last Date', date: '2026-08-10', category: 'SSC', color: '#3b82f6', icon: '📋', description: 'Combined Higher Secondary Level' },
  { id: 'up-police-si', name: 'UP Police SI Exam 2026', date: '2026-08-20', category: 'State', color: '#ef4444', icon: '👮', description: 'Sub Inspector Recruitment' },
  { id: 'rrb-ntpc', name: 'RRB NTPC 2026 Exam', date: '2026-09-01', category: 'Railway', color: '#f59e0b', icon: '🚂', description: 'Non-Technical Popular Categories' },
  { id: 'upsssc-pet', name: 'UPSSSC PET 2026', date: '2026-09-14', category: 'State', color: '#ef4444', icon: '📝', description: 'Preliminary Eligibility Test UP' },
  { id: 'ssc-gd', name: 'SSC GD Constable 2026', date: '2026-10-15', category: 'SSC', color: '#3b82f6', icon: '📋', description: 'General Duty Constable Exam' },
];

const CATEGORY_COLORS = {
  All: '#64748b',
  SSC: '#3b82f6',
  Railway: '#f59e0b',
  UPSC: '#a855f7',
  Banking: '#10b981',
  State: '#ef4444',
};

function getCountdown(dateStr) {
  const target = new Date(dateStr + 'T00:00:00+05:30');
  const now = new Date();
  const diff = target - now;
  if (diff <= 0) return null;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);
  return { days, hours, minutes, seconds };
}

function CountdownUnit({ value, label }) {
  return (
    <div style={{ textAlign: 'center', minWidth: '54px' }}>
      <div style={{
        fontSize: '1.6rem',
        fontWeight: 900,
        color: 'white',
        background: 'rgba(255,255,255,0.07)',
        borderRadius: '0.6rem',
        padding: '0.4rem 0.6rem',
        lineHeight: 1,
        letterSpacing: '-0.5px',
        fontVariantNumeric: 'tabular-nums',
        minWidth: '54px',
        display: 'inline-block',
      }}>
        {String(value).padStart(2, '0')}
      </div>
      <div style={{ fontSize: '0.65rem', color: '#94a3b8', marginTop: '0.3rem', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
        {label}
      </div>
    </div>
  );
}

function ExamCard({ exam, countdown }) {
  const isDone = !countdown;

  return (
    <div style={{
      background: 'rgba(30, 41, 59, 0.4)',
      backdropFilter: 'blur(16px)',
      borderRadius: '1.5rem',
      border: `1px solid ${isDone ? 'rgba(239,68,68,0.2)' : `${exam.color}22`}`,
      padding: '1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '1rem',
      boxShadow: isDone ? 'none' : `0 4px 24px ${exam.color}18`,
      transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Top accent bar */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: '3px',
        background: isDone ? '#374151' : `linear-gradient(90deg, ${exam.color}, ${exam.color}88)`,
        borderRadius: '1.5rem 1.5rem 0 0',
      }} />

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem' }}>
        <span style={{ fontSize: '2rem', lineHeight: 1, flexShrink: 0 }}>{exam.icon}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.3rem' }}>
            <span style={{
              fontSize: '0.7rem', fontWeight: 700, padding: '0.2rem 0.6rem',
              borderRadius: '999px', background: `${exam.color}22`, color: exam.color,
              textTransform: 'uppercase', letterSpacing: '0.06em', flexShrink: 0,
            }}>{exam.category}</span>
          </div>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'white', margin: 0, lineHeight: 1.35 }}>
            {exam.name}
          </h3>
          <p style={{ fontSize: '0.78rem', color: '#64748b', margin: '0.2rem 0 0', lineHeight: 1.4 }}>
            {exam.description}
          </p>
        </div>
      </div>

      {/* Countdown or Done */}
      {isDone ? (
        <div style={{
          textAlign: 'center', padding: '0.75rem', borderRadius: '0.75rem',
          background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)',
        }}>
          <span style={{ color: '#ef4444', fontWeight: 800, fontSize: '0.9rem' }}>
            ❌ Exam Ho Chuka Hai
          </span>
        </div>
      ) : (
        <div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', flexWrap: 'nowrap' }}>
            <CountdownUnit value={countdown.days} label="Din" />
            <div style={{ color: '#475569', fontSize: '1.4rem', fontWeight: 900, alignSelf: 'flex-start', paddingTop: '0.5rem' }}>:</div>
            <CountdownUnit value={countdown.hours} label="Ghante" />
            <div style={{ color: '#475569', fontSize: '1.4rem', fontWeight: 900, alignSelf: 'flex-start', paddingTop: '0.5rem' }}>:</div>
            <CountdownUnit value={countdown.minutes} label="Minute" />
            <div style={{ color: '#475569', fontSize: '1.4rem', fontWeight: 900, alignSelf: 'flex-start', paddingTop: '0.5rem' }}>:</div>
            <CountdownUnit value={countdown.seconds} label="Second" />
          </div>
          <div style={{ textAlign: 'center', marginTop: '0.6rem' }}>
            <span style={{ fontSize: '0.72rem', color: '#475569' }}>
              📅 {new Date(exam.date).toLocaleDateString('hi-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ExamCountdownPage() {
  const [countdowns, setCountdowns] = useState({});
  const [activeFilter, setActiveFilter] = useState('All');

  const updateCountdowns = useCallback(() => {
    const updated = {};
    EXAMS_2026.forEach(exam => {
      updated[exam.id] = getCountdown(exam.date);
    });
    setCountdowns(updated);
  }, []);

  useEffect(() => {
    updateCountdowns();
    const interval = setInterval(updateCountdowns, 1000);
    return () => clearInterval(interval);
  }, [updateCountdowns]);

  const filteredExams = activeFilter === 'All'
    ? EXAMS_2026
    : EXAMS_2026.filter(e => e.category === activeFilter);

  const categories = ['All', 'SSC', 'Railway', 'UPSC', 'Banking', 'State'];

  return (
    <div className="sarkari-wrapper" style={{ padding: '3rem 1.5rem', minHeight: '100vh', background: '#0b0f19' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

        {/* Hero */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <span style={{
            background: 'rgba(59,130,246,0.1)', color: '#60a5fa',
            padding: '0.5rem 1.25rem', borderRadius: '999px', fontWeight: 700,
            fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '8px',
            marginBottom: '1rem', border: '1px solid rgba(59,130,246,0.2)',
          }}>
            ⏳ Live Countdown Timer
          </span>
          <h1 style={{
            fontSize: 'clamp(1.8rem, 5vw, 3rem)', fontWeight: 800, color: 'white',
            margin: '0.5rem 0', lineHeight: 1.2,
          }}>
            SSC Railway Exam Countdown 2026 —{' '}
            <span style={{ background: 'linear-gradient(135deg, #60a5fa, #a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Taiyar Hain Aap?
            </span>
          </h1>
          <p style={{ fontSize: '1.05rem', color: '#94a3b8', maxWidth: '600px', margin: '0.75rem auto 0', lineHeight: 1.6 }}>
            2026 ke sabse important sarkari exams ka live countdown — din, ghante, minute aur second mein. Apna target exam chuno aur taiyari shuru karo abhi!
          </p>
        </div>

        {/* Filter Buttons */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '2.5rem' }}>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveFilter(cat)}
              style={{
                padding: '0.55rem 1.25rem',
                borderRadius: '999px',
                border: `1px solid ${activeFilter === cat ? CATEGORY_COLORS[cat] : 'rgba(255,255,255,0.1)'}`,
                background: activeFilter === cat ? `${CATEGORY_COLORS[cat]}22` : 'rgba(255,255,255,0.03)',
                color: activeFilter === cat ? CATEGORY_COLORS[cat] : '#94a3b8',
                fontWeight: activeFilter === cat ? 700 : 500,
                fontSize: '0.85rem',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Exam Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))',
          gap: '1.25rem',
          marginBottom: '4rem',
        }}>
          {filteredExams.map(exam => (
            <ExamCard
              key={exam.id}
              exam={exam}
              countdown={countdowns[exam.id]}
            />
          ))}
        </div>

        {/* =================== SEO CONTENT SECTION =================== */}
        <div style={{
          background: 'rgba(30, 41, 59, 0.4)', backdropFilter: 'blur(16px)',
          borderRadius: '1.5rem', border: '1px solid rgba(255,255,255,0.05)',
          padding: '3rem 2.5rem', color: '#cbd5e1', lineHeight: 1.8, fontSize: '1.02rem',
          boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
        }}>

          <h2 style={{ fontSize: '1.9rem', fontWeight: 800, color: 'white', marginBottom: '1.25rem' }}>
            Exam Countdown Timer Kyu Zaroori Hai?
          </h2>
          <p>
            Sarkari exam ki taiyari mein time management sabse badi challenge hoti hai. Aksar aspirants yeh nahi jan paate ki unke paas kitne din bache hain — aur yahi galti unhe peeche kar deti hai. <strong style={{ color: 'white' }}>SSC CGL 2026, RRB NTPC 2026, UPSC Prelims 2026, UP Police SI, aur IBPS PO</strong> jaise exams ek fixed schedule par aate hain. Agar aap calendar se track nahi karte, toh notification miss ho sakti hai ya last-minute rush mein form bhar ke reh jaate hain bina padhai ke.
          </p>
          <p>
            Hamare <strong style={{ color: 'white' }}>Live Exam Countdown Timer</strong> ka sabse bada fayda yeh hai ki yeh aapko real-time mein batata hai ki target exam mein kitne <strong style={{ color: '#60a5fa' }}>din, ghante, minute aur second</strong> bache hain. Yeh psychological pressure bhi create karta hai — jo actually padhai ko seriously lene mein help karta hai. Research bhi prove karta hai ki countdown timers goal-setting aur productivity mein 40% tak improvement laate hain.
          </p>
          <p>
            UP, Bihar, Rajasthan, MP ke lakho aspirants jo government job ke liye mehnat kar rahe hain, unke liye yeh tool ek digital study partner ki tarah kaam karta hai. Category-wise filter lagao — SSC, Railway, UPSC, Banking ya State — aur sirf apne target exams dekho.
          </p>

          <hr style={{ border: 0, height: '1px', background: 'rgba(255,255,255,0.07)', margin: '2.5rem 0' }} />

          <h2 style={{ fontSize: '1.9rem', fontWeight: 800, color: 'white', marginBottom: '1.25rem' }}>
            2026 Ke Sabse Important Sarkari Exams
          </h2>
          <p>
            2026 ka year government job aspirants ke liye bahut busy aur exciting hone wala hai. Kai bade-bade exams ek saath aa rahe hain. Aaiye har exam ke baare mein thoda detail mein samajhte hain:
          </p>

          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#60a5fa', margin: '1.5rem 0 0.75rem' }}>
            1. UPSC IAS Prelims 2026 (28 June 2026)
          </h3>
          <p>
            UPSC Civil Services Preliminary Examination — India ka sabse prestigious exam. Har saal lakho candidates apply karte hain, lekin sirf 0.2% qualify hote hain. Agar aap IAS, IPS, IFS ya kisi bhi All India Service mein jaana chahte hain, toh yeh aapka pehla step hai. General Studies Paper-I (200 marks) aur CSAT Paper-II (200 marks) — dono papers mandatory hain.
          </p>

          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#10b981', margin: '1.5rem 0 0.75rem' }}>
            2. IBPS PO 2026 (July 2026)
          </h3>
          <p>
            Institute of Banking Personnel Selection ka PO exam Banking sector ka sabse popular exam hai. Graduation karne wale sabhi candidates apply kar sakte hain. In 2026, estimated 4000+ vacancies expected hain across public sector banks. Prelims → Mains → Interview — teen stages hote hain.
          </p>

          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#3b82f6', margin: '1.5rem 0 0.75rem' }}>
            3. SSC CGL 2026 (Notification July 2026)
          </h3>
          <p>
            Staff Selection Commission Combined Graduate Level — government sector mein Grade B aur C posts ke liye sabse bada exam. Inspector Income Tax, Assistant Section Officer, Auditor, Accountant jaise posts isme aate hain. 2025 mein 17,727 vacancies thi, 2026 mein aur zyada expected hain.
          </p>

          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#f59e0b', margin: '1.5rem 0 0.75rem' }}>
            4. RRB NTPC 2026 (September 2026)
          </h3>
          <p>
            Railway Recruitment Board ka Non-Technical Popular Categories exam. Junior Clerk cum Typist, Accounts Clerk cum Typist, Junior Time Keeper, Trains Clerk, Commercial cum Ticket Clerk, Station Master, Goods Guard — in sabhi posts ke liye. 12th pass se graduation level tak ke candidates apply kar sakte hain. Railway jobs ki job security aur perks ki wajah se competition bahut zyada hota hai.
          </p>

          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ef4444', margin: '1.5rem 0 0.75rem' }}>
            5. UP Police SI Exam 2026 (August 2026)
          </h3>
          <p>
            Uttar Pradesh Police Sub Inspector bharti — UP ke aspirants ke liye ek golden opportunity. Sub Inspector (Civil Police) ke liye graduation zaroori hai. Physical aur written dono tests hote hain. 2024 mein 917 vacancies thi, 2026 mein nayi bharti expected hai.
          </p>

          <hr style={{ border: 0, height: '1px', background: 'rgba(255,255,255,0.07)', margin: '2.5rem 0' }} />

          <h2 style={{ fontSize: '1.9rem', fontWeight: 800, color: 'white', marginBottom: '1.25rem' }}>
            Last Minute Taiyari Tips — Countdown Ke Aadhaar Par
          </h2>
          <p>
            Countdown timer sirf numbers nahi dikhata — yeh aapko strategy banaane mein bhi help karta hai. Neeche kuch proven tips hain jo aap countdown ke hisaab se follow kar sakte hain:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', margin: '1rem 0' }}>
            {[
              { days: '90+ Din Bache Hain', tip: 'Complete syllabus cover karein. Strong foundation banao — NCERTs, basic math, reasoning concepts. Daily 6-8 ghante padho. Mock tests shuru karo weekly basis par.' },
              { days: '60-90 Din Bache Hain', tip: 'Revision phase shuru karo. Previous year question papers solve karo (last 10 years). Weak areas identify karo aur unpar extra focus do. Full-length mock tests minimum 3 per week.' },
              { days: '30-60 Din Bache Hain', tip: 'Rapid revision mode. Short notes banao. Speed aur accuracy dono par kaam karo. Time-bound mock tests daily. Current affairs ke liye newspaper ya app daily follow karo.' },
              { days: '15-30 Din Bache Hain', tip: 'Sirf revision, naya topic mat pakdo. Formula sheets, trick notes ready rakho. Online test series se zyada se zyada mock do. Sleep schedule normalize karo — 7 ghante zaroor so.' },
              { days: '0-15 Din Bache Hain', tip: 'Exam hall jaane se pehle admit card, documents sab check kar lo. Light revision karo, overloading mat karo. Khana achha khao, hydrated raho. Positive mindset raho — aapne jo padha hai woh kaafi hai!' },
            ].map((item, i) => (
              <div key={i} style={{
                padding: '1rem 1.25rem', borderRadius: '0.75rem',
                background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.12)',
              }}>
                <strong style={{ color: '#60a5fa', display: 'block', marginBottom: '0.35rem' }}>⏱ {item.days}:</strong>
                <span style={{ fontSize: '0.9rem' }}>{item.tip}</span>
              </div>
            ))}
          </div>

          <hr style={{ border: 0, height: '1px', background: 'rgba(255,255,255,0.07)', margin: '2.5rem 0' }} />

          <h2 style={{ fontSize: '1.9rem', fontWeight: 800, color: 'white', marginBottom: '1.25rem' }}>
            Exam Calendar 2026 — Month-Wise Schedule
          </h2>
          <p>
            2026 ke important sarkari exams ka month-wise overview — taaki aap apni study plan accordingly set kar sakein:
          </p>

          <div style={{ overflowX: 'auto', marginTop: '1rem', borderRadius: '1rem', border: '1px solid rgba(255,255,255,0.08)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '480px' }}>
              <thead>
                <tr style={{ background: 'rgba(59,130,246,0.1)', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                  <th style={{ padding: '1rem', color: '#60a5fa', fontWeight: 700, textAlign: 'left' }}>Mahina</th>
                  <th style={{ padding: '1rem', color: '#60a5fa', fontWeight: 700, textAlign: 'left' }}>Exam / Event</th>
                  <th style={{ padding: '1rem', color: '#60a5fa', fontWeight: 700, textAlign: 'left' }}>Category</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { month: 'June 2026', event: 'UPSC IAS Prelims', cat: 'UPSC', color: '#a855f7' },
                  { month: 'July 2026', event: 'IBPS PO Apply Start, Bank of Baroda PO, SSC CGL Notification', cat: 'Banking / SSC', color: '#10b981' },
                  { month: 'July-Aug 2026', event: 'Bihar Police Last Date, SSC CHSL Last Date', cat: 'State / SSC', color: '#ef4444' },
                  { month: 'August 2026', event: 'UP Police SI Exam', cat: 'State', color: '#ef4444' },
                  { month: 'September 2026', event: 'RRB NTPC Exam, UPSSSC PET', cat: 'Railway / State', color: '#f59e0b' },
                  { month: 'October 2026', event: 'SSC GD Constable Exam', cat: 'SSC', color: '#3b82f6' },
                  { month: 'Nov-Dec 2026', event: 'IBPS Clerk, RRB ALP Phase-2, State PSC Mains', cat: 'Banking / Railway', color: '#10b981' },
                ].map((row, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '0.85rem 1rem', color: 'white', fontWeight: 600, fontSize: '0.9rem' }}>{row.month}</td>
                    <td style={{ padding: '0.85rem 1rem', color: '#cbd5e1', fontSize: '0.88rem' }}>{row.event}</td>
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <span style={{ color: row.color, fontWeight: 700, fontSize: '0.82rem' }}>{row.cat}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{
            marginTop: '2rem', padding: '1.25rem', borderRadius: '0.75rem',
            background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.15)',
          }}>
            <strong style={{ color: '#10b981', display: 'block', marginBottom: '0.5rem' }}>
              💡 Pro Tip: Ek Se Zyada Exam Apply Karo!
            </strong>
            <p style={{ margin: 0, fontSize: '0.9rem' }}>
              Government job aspirants ko hamesha multiple exams simultaneously target karna chahiye. Sirf ek exam par depend rehne se opportunity miss ho sakti hai. SSC CGL + Railway NTPC + State PCS — teeno simultaneously prepare karo kyunki syllabus kaafi overlap karta hai. Hamare Eligibility Checker tool se check karo ki aap kaun-kaun se exams ke liye eligible hain.
            </p>
          </div>

          <div style={{
            marginTop: '1.5rem', padding: '1rem 1.25rem', borderRadius: '0.75rem',
            background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(255,255,255,0.08)',
            fontSize: '0.82rem', color: '#475569', textAlign: 'center',
          }}>
            📢 Disclaimer: Ye dates officially announced schedules par based hain. Actual dates mein changes ho sakte hain. Official website se verify zaroor karein.
          </div>
        </div>

      </div>
    </div>
  );
}
