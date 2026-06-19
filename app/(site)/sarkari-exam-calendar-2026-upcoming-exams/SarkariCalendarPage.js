'use client';

import React, { useState, useMemo } from 'react';
import { Calendar, Clock, Filter, ChevronDown, ChevronUp, Star, TrendingUp, Users, MapPin, AlertCircle, CheckCircle2, BookOpen, Lightbulb, HelpCircle } from 'lucide-react';

// ─── DATA ───────────────────────────────────────────────────────────────────

const CATEGORIES = ['All', 'SSC', 'Railway', 'UPSC', 'Banking', 'State'];

const CATEGORY_COLORS = {
  SSC:     { bg: 'rgba(59,130,246,0.15)',  border: 'rgba(59,130,246,0.4)',  text: '#60a5fa',  badge: '#3b82f6'  },
  Railway: { bg: 'rgba(245,158,11,0.15)',  border: 'rgba(245,158,11,0.4)',  text: '#fbbf24',  badge: '#f59e0b'  },
  UPSC:    { bg: 'rgba(168,85,247,0.15)',  border: 'rgba(168,85,247,0.4)',  text: '#c084fc',  badge: '#a855f7'  },
  Banking: { bg: 'rgba(16,185,129,0.15)',  border: 'rgba(16,185,129,0.4)',  text: '#34d399',  badge: '#10b981'  },
  State:   { bg: 'rgba(239,68,68,0.15)',   border: 'rgba(239,68,68,0.4)',   text: '#f87171',  badge: '#ef4444'  },
};

// Each event has: date (numeric day), name, category, timestamp (for status logic)
const MONTHS_DATA = [
  {
    month: 'June 2026',
    shortMonth: 'Jun',
    year: 2026,
    monthNum: 6,
    events: [
      { day: 28, name: 'UPSC IAS Prelims 2026',              category: 'UPSC',    vacancies: '~1000+' },
      { day: 30, name: 'IBPS RRB 2026 Notification Expected',category: 'Banking', vacancies: '15000+' },
    ],
  },
  {
    month: 'July 2026',
    shortMonth: 'Jul',
    year: 2026,
    monthNum: 7,
    events: [
      { day: 1,  name: 'IBPS PO 2026 Apply Start',           category: 'Banking', vacancies: '4000+'  },
      { day: 5,  name: 'Bank of Baroda PO 2026',             category: 'Banking', vacancies: '2500+'  },
      { day: 10, name: 'SSC CHSL 2026 Notification Expected',category: 'SSC',     vacancies: '6000+'  },
      { day: 15, name: 'SSC CGL 2026 Apply Start',           category: 'SSC',     vacancies: '17000+' },
      { day: 20, name: 'UP Police SI Result 2026',           category: 'State',   vacancies: '3638'   },
      { day: 25, name: 'Bihar Police Constable Last Date',   category: 'State',   vacancies: '21391'  },
    ],
  },
  {
    month: 'August 2026',
    shortMonth: 'Aug',
    year: 2026,
    monthNum: 8,
    events: [
      { day: 1,  name: 'Railway ALP 2026 Exam',              category: 'Railway', vacancies: '9000+'  },
      { day: 10, name: 'SSC CHSL Apply Last Date',           category: 'SSC',     vacancies: '6000+'  },
      { day: 15, name: 'UPSSSC Notification Expected',       category: 'State',   vacancies: '8000+'  },
      { day: 20, name: 'UP Police SI Exam 2026',             category: 'State',   vacancies: '3638'   },
      { day: 25, name: 'RRB Group D Apply Start',            category: 'Railway', vacancies: '32000+' },
    ],
  },
  {
    month: 'September 2026',
    shortMonth: 'Sep',
    year: 2026,
    monthNum: 9,
    events: [
      { day: 1,  name: 'RRB NTPC 2026 Exam Start',          category: 'Railway', vacancies: '11558'  },
      { day: 10, name: 'SSC CGL Apply Last Date',            category: 'SSC',     vacancies: '17000+' },
      { day: 14, name: 'UPSSSC PET 2026',                    category: 'State',   vacancies: '—'      },
      { day: 20, name: 'IBPS PO Prelims 2026',               category: 'Banking', vacancies: '4000+'  },
      { day: 25, name: 'UPSC CAPF Apply Start',              category: 'UPSC',    vacancies: '506'    },
    ],
  },
  {
    month: 'October 2026',
    shortMonth: 'Oct',
    year: 2026,
    monthNum: 10,
    events: [
      { day: 5,  name: 'SSC MTS 2026 Notification',          category: 'SSC',     vacancies: '12000+' },
      { day: 15, name: 'SSC GD Constable 2026',              category: 'SSC',     vacancies: '45000+' },
      { day: 20, name: 'IBPS Clerk 2026 Apply Start',        category: 'Banking', vacancies: '6128'   },
      { day: 28, name: 'MP Police Constable Apply Start',    category: 'State',   vacancies: '7500+'  },
    ],
  },
  {
    month: 'November 2026',
    shortMonth: 'Nov',
    year: 2026,
    monthNum: 11,
    events: [
      { day: 5,  name: 'IBPS PO Mains 2026',                 category: 'Banking', vacancies: '4000+'  },
      { day: 15, name: 'Rajasthan Police Constable',         category: 'State',   vacancies: '3578'   },
      { day: 20, name: 'SSC CHSL Exam 2026',                 category: 'SSC',     vacancies: '6000+'  },
      { day: 25, name: 'UPSC CAPF Exam 2026',                category: 'UPSC',    vacancies: '506'    },
    ],
  },
  {
    month: 'December 2026',
    shortMonth: 'Dec',
    year: 2026,
    monthNum: 12,
    events: [
      { day: 10, name: 'IBPS Clerk Prelims',                 category: 'Banking', vacancies: '6128'   },
      { day: 15, name: 'SSC MTS Apply Last Date',            category: 'SSC',     vacancies: '12000+' },
      { day: 20, name: 'RRB Group D Exam Start',             category: 'Railway', vacancies: '32000+' },
    ],
  },
  {
    month: 'January 2027',
    shortMonth: 'Jan',
    year: 2027,
    monthNum: 1,
    events: [
      { day: 5,  name: 'UPSC IAS 2027 Notification',         category: 'UPSC',    vacancies: '~1000+' },
      { day: 10, name: 'SSC CGL Tier II Exam',               category: 'SSC',     vacancies: '17000+' },
      { day: 20, name: 'IBPS Clerk Mains',                   category: 'Banking', vacancies: '6128'   },
    ],
  },
];

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function getEventStatus(year, monthNum, day) {
  // Today is 13 June 2026 (per system time)
  const today = new Date(2026, 5, 13); // month is 0-indexed
  const eventDate = new Date(year, monthNum - 1, day);
  const diffDays = Math.floor((eventDate - today) / 86400000);

  if (diffDays < -3)  return { label: 'Registration Closed', color: '#64748b', bg: 'rgba(100,116,139,0.15)' };
  if (diffDays <= 7)  return { label: 'Apply Now',           color: '#10b981', bg: 'rgba(16,185,129,0.15)' };
  return                     { label: 'Upcoming',            color: '#3b82f6', bg: 'rgba(59,130,246,0.15)' };
}

function padDay(d) {
  return String(d).padStart(2, '0');
}

// ─── COMPONENTS ──────────────────────────────────────────────────────────────

function StatCard({ icon, label, value, color }) {
  return (
    <div style={{
      background: 'rgba(30,41,59,0.4)',
      backdropFilter: 'blur(16px)',
      border: '1px solid rgba(255,255,255,0.05)',
      borderRadius: '1.25rem',
      padding: '1.5rem',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '0.5rem',
      textAlign: 'center',
      flex: '1 1 180px',
    }}>
      <div style={{ fontSize: '2rem' }}>{icon}</div>
      <div style={{ fontSize: '1.6rem', fontWeight: 900, color: color || '#60a5fa' }}>{value}</div>
      <div style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 600 }}>{label}</div>
    </div>
  );
}

function CategoryChip({ category }) {
  const c = CATEGORY_COLORS[category] || CATEGORY_COLORS.SSC;
  return (
    <span style={{
      display: 'inline-block',
      padding: '0.15rem 0.65rem',
      borderRadius: '999px',
      fontSize: '0.72rem',
      fontWeight: 700,
      background: c.bg,
      color: c.text,
      border: `1px solid ${c.border}`,
      letterSpacing: '0.03em',
      whiteSpace: 'nowrap',
    }}>
      {category}
    </span>
  );
}

function StatusChip({ year, monthNum, day }) {
  const status = getEventStatus(year, monthNum, day);
  return (
    <span style={{
      display: 'inline-block',
      padding: '0.15rem 0.75rem',
      borderRadius: '999px',
      fontSize: '0.72rem',
      fontWeight: 700,
      background: status.bg,
      color: status.color,
      border: `1px solid ${status.color}33`,
      whiteSpace: 'nowrap',
    }}>
      {status.label}
    </span>
  );
}

function DateBadge({ day, category }) {
  const c = CATEGORY_COLORS[category] || CATEGORY_COLORS.SSC;
  return (
    <div style={{
      minWidth: '48px',
      height: '48px',
      borderRadius: '0.75rem',
      background: c.bg,
      border: `1px solid ${c.border}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: 900,
      fontSize: '1.1rem',
      color: c.text,
      flexShrink: 0,
    }}>
      {padDay(day)}
    </div>
  );
}

function EventRow({ event, year, monthNum }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '0.9rem',
      padding: '0.85rem 1rem',
      borderRadius: '0.875rem',
      background: 'rgba(255,255,255,0.02)',
      border: '1px solid rgba(255,255,255,0.04)',
      transition: 'background 0.2s',
      flexWrap: 'wrap',
    }}
    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
    onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
    >
      <DateBadge day={event.day} category={event.category} />
      <div style={{ flex: 1, minWidth: '150px' }}>
        <div style={{ fontWeight: 700, color: 'white', fontSize: '0.95rem', marginBottom: '0.25rem', lineHeight: 1.3 }}>
          {event.name}
        </div>
        <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
          Vacancies (est.): <strong style={{ color: '#cbd5e1' }}>{event.vacancies}</strong>
        </div>
      </div>
      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <CategoryChip category={event.category} />
        <StatusChip year={year} monthNum={monthNum} day={event.day} />
      </div>
    </div>
  );
}

function MonthCard({ monthData, activeFilter }) {
  const [collapsed, setCollapsed] = useState(false);

  const filtered = useMemo(() => {
    if (activeFilter === 'All') return monthData.events;
    return monthData.events.filter(e => e.category === activeFilter);
  }, [activeFilter, monthData.events]);

  if (filtered.length === 0) return null;

  const monthColors = {
    'June 2026':     '#3b82f6',
    'July 2026':     '#10b981',
    'August 2026':   '#f59e0b',
    'September 2026':'#a855f7',
    'October 2026':  '#ef4444',
    'November 2026': '#0ea5e9',
    'December 2026': '#f97316',
    'January 2027':  '#6366f1',
  };
  const accentColor = monthColors[monthData.month] || '#3b82f6';

  return (
    <div style={{
      background: 'rgba(30,41,59,0.4)',
      backdropFilter: 'blur(16px)',
      border: '1px solid rgba(255,255,255,0.05)',
      borderRadius: '1.5rem',
      overflow: 'hidden',
      boxShadow: '0 8px 32px rgba(0,0,0,0.25)',
    }}>
      {/* Month Header */}
      <button
        onClick={() => setCollapsed(c => !c)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1.25rem 1.75rem',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          borderBottom: collapsed ? 'none' : '1px solid rgba(255,255,255,0.05)',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '0.875rem',
            background: `${accentColor}22`,
            border: `1px solid ${accentColor}55`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Calendar size={20} color={accentColor} />
          </div>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'white' }}>{monthData.month}</div>
            <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.1rem' }}>
              {filtered.length} exam{filtered.length !== 1 ? 's' : ''} scheduled
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{
            padding: '0.2rem 0.75rem',
            borderRadius: '999px',
            background: `${accentColor}22`,
            color: accentColor,
            fontSize: '0.78rem',
            fontWeight: 700,
            border: `1px solid ${accentColor}44`,
          }}>
            {filtered.length} Events
          </span>
          {collapsed
            ? <ChevronDown size={18} color="#64748b" />
            : <ChevronUp size={18} color="#64748b" />
          }
        </div>
      </button>

      {/* Events */}
      {!collapsed && (
        <div style={{ padding: '1rem 1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {filtered.map((event, i) => (
            <EventRow
              key={i}
              event={event}
              year={monthData.year}
              monthNum={monthData.monthNum}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── SEO CONTENT ─────────────────────────────────────────────────────────────

function SeoContent() {
  const hr = (
    <hr style={{ border: '0', height: '1px', background: 'rgba(255,255,255,0.08)', margin: '2.5rem 0' }} />
  );

  const h2Style = {
    fontSize: 'clamp(1.3rem, 3vw, 1.9rem)',
    fontWeight: 800,
    color: 'white',
    marginBottom: '1.25rem',
    lineHeight: 1.3,
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
  };

  const pStyle = { marginBottom: '1rem', color: '#cbd5e1', lineHeight: '1.85' };

  const liStyle = { marginBottom: '0.6rem', color: '#cbd5e1', lineHeight: '1.8' };

  return (
    <div style={{
      background: 'rgba(30,41,59,0.4)',
      backdropFilter: 'blur(16px)',
      border: '1px solid rgba(255,255,255,0.05)',
      borderRadius: '1.5rem',
      padding: 'clamp(1.5rem, 5vw, 3rem)',
      marginTop: '3rem',
      boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
      fontSize: '1.05rem',
      lineHeight: '1.8',
    }}>

      {/* ─── H2 #1 ─── */}
      <h2 style={h2Style}>
        <Calendar size={24} color="#60a5fa" />
        Sarkari Exam Calendar 2026 Kyu Zaroori Hai? — Ek Saath Planning Karo
      </h2>
      <p style={pStyle}>
        Agar aap government job ki taiyari kar rahe hain — chahe aap UP ke Allahabad se hon, Bihar ke Patna se, Rajasthan ke Jaipur se, ya MP ke Bhopal se — toh ek baat tay hai: <strong style={{ color: 'white' }}>jis candidate ke paas sahi information sahi samay par hoti hai, wahi race mein aage rehta hai.</strong> Bahut saare aspirants aise hain jo ek exam miss kar dete hain kyunki unhe notification late pata chali, ya form bharne ki last date nikal gayi. Is problem ka solution hai — <em style={{ color: '#60a5fa' }}>SarkariResultCorner.com ka Sarkari Exam Calendar 2026</em>.
      </p>
      <p style={pStyle}>
        Ye calendar sirf dates ki ek list nahi hai. Ye ek <strong style={{ color: 'white' }}>comprehensive planning tool</strong> hai jo aapko SSC, Railway, UPSC, Banking, aur State-level exams ki month-wise schedule ek hi jagah deta hai. Aap isko bookmark karke apni preparation strategy bana sakte hain — kab apply karna hai, kab admit card download karna hai, kab exam hai, aur kab result aayega. Sab kuch ek jagah.
      </p>
      <p style={pStyle}>
        2026 mein government sector mein <strong style={{ color: '#10b981' }}>5 lakh se zyada vacancies</strong> ane ki expect hai — SSC CGL 2026 (17,000+ posts), SSC GD Constable (45,000+ posts), RRB Group D (32,000+ posts), IBPS RRB (15,000+ posts), Bihar Police Constable (21,391 posts) — ye sirf kuch udaaharan hain. Agar aap timely apply nahi karte, toh ye golden opportunity haath se nikal jaati hai. Isliye ek reliable, updated exam calendar ka hona aaj ke daur mein ek smart aspirant ki pehli zaroorat hai.
      </p>

      {hr}

      {/* ─── H2 #2 ─── */}
      <h2 style={h2Style}>
        <Star size={24} color="#60a5fa" />
        SSC Exam Calendar 2026 — Staff Selection Commission Schedule
      </h2>
      <p style={pStyle}>
        Staff Selection Commission (SSC) India ke sabse bade recruitment bodies mein se ek hai, jo lakhs of youth ko central government ki Grade B aur C posts par niyukt karta hai. 2026 mein SSC ka calendar kaafi busy rehne wala hai:
      </p>
      <ul style={{ paddingLeft: '1.5rem', marginBottom: '1.5rem' }}>
        <li style={liStyle}>
          <strong style={{ color: 'white' }}>SSC CGL 2026</strong>: Combined Graduate Level Exam July 2026 mein apply start hogi. Tier-I (Online Exam) October 2026 tak expected hai. Isme Group B aur C posts jaise Income Tax Inspector, Assistant Audit Officer, Sub Inspector (CBI), Statistical Investigator aadi ke liye <strong style={{ color: '#10b981' }}>17,000+ vacancies</strong> expected hain.
        </li>
        <li style={liStyle}>
          <strong style={{ color: 'white' }}>SSC CHSL 2026</strong>: Combined Higher Secondary Level (10+2) exam ke liye notification July 2026 mein aane ki ummeed hai, apply last date August 2026 tak hai. SSC CHSL mein LDC, JSA, PA/SA, DEO jaise posts ke liye bharti hoti hai.
        </li>
        <li style={liStyle}>
          <strong style={{ color: 'white' }}>SSC GD Constable 2026</strong>: October 2026 mein notification expected hai jisme BSF, CISF, CRPF, ITBP, SSB, SSF, NIA aur SSF ke liye <strong style={{ color: '#10b981' }}>45,000+ posts</strong> nikal sakti hain. Ye 10th pass candidates ke liye sabse bada SSC exam hai.
        </li>
        <li style={liStyle}>
          <strong style={{ color: 'white' }}>SSC MTS 2026</strong>: Multi Tasking Staff exam October 2026 mein notification ke saath aayega. Isme 12,000+ posts expected hain jo 10th pass candidates ke liye hain.
        </li>
      </ul>
      <p style={pStyle}>
        SSC exams ki taiyari ke liye aapko General Intelligence (Reasoning), Quantitative Aptitude, English Language, aur General Awareness ke 4 subjects par focus karna hoga. Previous years ke cut-offs dekh kar aap andaza laga sakte hain ki competition kitna tough hai.
      </p>

      {hr}

      {/* ─── H2 #3 ─── */}
      <h2 style={h2Style}>
        <TrendingUp size={24} color="#fbbf24" />
        Railway Recruitment Calendar 2026 — RRB Exams Schedule
      </h2>
      <p style={pStyle}>
        Indian Railways — duniya ka sabse bada employer network — 2026 mein bhi lakhs of vacancies leke aane wala hai. Railway Recruitment Boards (RRBs) ke through multiple exams conduct honge:
      </p>
      <ul style={{ paddingLeft: '1.5rem', marginBottom: '1.5rem' }}>
        <li style={liStyle}>
          <strong style={{ color: 'white' }}>RRB ALP (Assistant Loco Pilot) 2026</strong>: August 2026 mein exam expected hai. ALP ke liye ITI/Diploma qualification chahiye aur salary approximately ₹19,900/- per month (Level 2) hoti hai.
        </li>
        <li style={liStyle}>
          <strong style={{ color: 'white' }}>RRB NTPC 2026</strong>: Non-Technical Popular Categories (Clerk, Station Master, Goods Guard etc.) ke liye exam September 2026 mein start hone ki umeed hai, jisme <strong style={{ color: '#10b981' }}>11,558 vacancies</strong> expected hain.
        </li>
        <li style={liStyle}>
          <strong style={{ color: 'white' }}>RRB Group D 2026</strong>: August 2026 mein apply start hogi aur December 2026 mein exam. Group D mein Track Maintainer, Helper, Assistant Pointsman jaise posts hote hain — <strong style={{ color: '#10b981' }}>32,000+ vacancies</strong> expected hain. Ye 10th pass candidates ke liye sabse badi railway opportunity hai.
        </li>
      </ul>
      <p style={pStyle}>
        Railway exams ki khaasiyat ye hai ki inme negative marking hoti hai (-1/3 per wrong answer) aur competition lakhs mein hota hai. Isliye time management aur speed accuracy balance sabse important factors hain. Physics, Mathematics, aur General Science especially important subjects hain Railway exams ke liye.
      </p>

      {hr}

      {/* ─── H2 #4 ─── */}
      <h2 style={h2Style}>
        <BookOpen size={24} color="#34d399" />
        Banking Exam Calendar 2026 — IBPS, SBI Exams
      </h2>
      <p style={pStyle}>
        Banking sector 2026 mein bhi massive recruitment karने ka plan hai. IBPS (Institute of Banking Personnel Selection) ke through multiple exams honge:
      </p>
      <ul style={{ paddingLeft: '1.5rem', marginBottom: '1.5rem' }}>
        <li style={liStyle}>
          <strong style={{ color: 'white' }}>IBPS PO 2026</strong>: Probationary Officer ke liye apply July 2026 mein shuru hogi. Prelims September 2026 aur Mains November 2026 mein expect ki ja rahi hai. Isme 19 public sector banks ke liye <strong style={{ color: '#10b981' }}>4,000+ vacancies</strong> expected hain. Graduation required hai.
        </li>
        <li style={liStyle}>
          <strong style={{ color: 'white' }}>IBPS Clerk 2026</strong>: Clerk ke liye October 2026 mein applications aayengi, Prelims December 2026 aur Mains January 2027 mein expected hai. Ye banking aspirants ke liye entry-level position hai jisme <strong style={{ color: '#10b981' }}>6,128 vacancies</strong> expected hain.
        </li>
        <li style={liStyle}>
          <strong style={{ color: 'white' }}>IBPS RRB 2026</strong>: Regional Rural Banks ke Office Assistant aur Officer Scale-I/II/III ke liye notification June 2026 ke end mein expected hai. Isme <strong style={{ color: '#10b981' }}>15,000+ vacancies</strong> expected hain. Ye state-specific recruitment hoti hai jisme local language knowledge advantage deti hai.
        </li>
        <li style={liStyle}>
          <strong style={{ color: 'white' }}>Bank of Baroda PO 2026</strong>: July 2026 mein BOB PO recruitment expected hai. BOB ek Navratna CPSE bank hai jisme starting salary ₹41,000+ hoti hai.
        </li>
      </ul>
      <p style={pStyle}>
        Banking exams mein Quantitative Aptitude, Reasoning Ability, English Language, aur Banking/Financial Awareness key subjects hain. Computer Knowledge bhi increasingly important ho raha hai. SBI bhi 2026 mein independent recruitment kar sakti hai — SBI PO, SBI Clerk, aur SBI SO ke liye notifications ka wait karein.
      </p>

      {hr}

      {/* ─── H2 #5 ─── */}
      <h2 style={h2Style}>
        <MapPin size={24} color="#f87171" />
        State PSC aur Police Recruitment Calendar 2026
      </h2>
      <p style={pStyle}>
        Central government ke alawa state-level exams mein bhi 2026 mein bohot badi recruitments expected hain. Khaas taur par UP, Bihar, Rajasthan, aur MP ke candidates ke liye:
      </p>
      <ul style={{ paddingLeft: '1.5rem', marginBottom: '1.5rem' }}>
        <li style={liStyle}>
          <strong style={{ color: 'white' }}>UP Police SI 2026</strong>: Sub-Inspector result July 2026 mein expected hai jiske baad joining start hogi. Iske alawa new UP Police Constable recruitment bhi 2026 mein possible hai jisme 50,000+ posts ane ki ummeed hai.
        </li>
        <li style={liStyle}>
          <strong style={{ color: 'white' }}>Bihar Police Constable 2026</strong>: BPSSC dwara <strong style={{ color: '#10b981' }}>21,391 posts</strong> ke liye recruitment chal rahi hai jisme last date July 2026 hai. 12th pass candidates apply kar sakte hain.
        </li>
        <li style={liStyle}>
          <strong style={{ color: 'white' }}>UPSSSC PET 2026</strong>: Preliminary Eligibility Test September 2026 mein expected hai. Ye ek gateway exam hai jiske marks se UPSSSC ke different posts ke liye recruitment hoti hai — Lekhpal, Junior Engineer, Forest Guard aadi.
        </li>
        <li style={liStyle}>
          <strong style={{ color: 'white' }}>MP Police Constable 2026</strong>: Madhya Pradesh Police Constable ke liye October 2026 mein application expected hai — <strong style={{ color: '#10b981' }}>7,500+ posts</strong> expected hain.
        </li>
        <li style={liStyle}>
          <strong style={{ color: 'white' }}>Rajasthan Police Constable 2026</strong>: November 2026 mein exam expected hai — <strong style={{ color: '#10b981' }}>3,578 posts</strong> ke liye. Rajasthan Police mein physical efficiency test bhi hota hai.
        </li>
      </ul>
      <p style={pStyle}>
        State-level exams mein local language (Hindi) ka knowledge advantage deta hai. State PSC exams (UPPSC, BPSC, RPSC, MPPSC) bhi 2026 mein scheduled hain jinke liye alag calendars dekhte rahein. Har state ka apna recruitment portal hota hai — UPSSSC, BPSC, RPSC, MPSC — jinhe bookmark karna zaroori hai.
      </p>

      {hr}

      {/* ─── H2 #6 ─── */}
      <h2 style={h2Style}>
        <Lightbulb size={24} color="#fbbf24" />
        Multiple Exams Ek Saath Kaise Prepare Karein? — Expert Tips
      </h2>
      <p style={pStyle}>
        Bahut saare aspirants ek saath multiple government exams ki preparation karte hain — aur ye possible bhi hai aur advisable bhi, agar strategy sahi ho. Ye expert tips follow karein:
      </p>
      <ol style={{ paddingLeft: '1.5rem', marginBottom: '1.5rem' }}>
        <li style={liStyle}>
          <strong style={{ color: 'white' }}>Common Syllabus Pehle Master Karein:</strong> SSC, Railway, Banking, aur State exams mein bahut sara syllabus common hota hai — Reasoning, Mathematics, General Awareness. Ek baar ye strong kar lo, toh multiple exams mein kaam aata hai.
        </li>
        <li style={liStyle}>
          <strong style={{ color: 'white' }}>Exam Calendar Print Karke Wall Par Lagao:</strong> Ek visual reminder rakhna motivation maintain karta hai. Har exam ki apply date, exam date, aur result date mark karo.
        </li>
        <li style={liStyle}>
          <strong style={{ color: 'white' }}>Priority Based Study Plan Banao:</strong> Jo exam pehle hai, uski intensive preparation pehle karo. Lekin doosre exams ke liye maintenance study chhodo mat — daily 30-45 min sufficient hai revision ke liye.
        </li>
        <li style={liStyle}>
          <strong style={{ color: 'white' }}>Mock Tests Dono:</strong> Specific exam-pattern ke mock tests solve karo. Isse time management aur exam-specific tricks pata chalti hain.
        </li>
        <li style={liStyle}>
          <strong style={{ color: 'white' }}>Documents Pehle Se Ready Rakhein:</strong> Marksheets, Category Certificate, Income Certificate, Domicile, Passport Photo — sab kuch updated aur ready rakhein taaki last minute bhagadaud na ho.
        </li>
        <li style={liStyle}>
          <strong style={{ color: 'white' }}>SarkariResultCorner.com Bookmark Karein:</strong> Hum real-time notifications, official links, aur apply now buttons de rahe hain taaki aap koi bhi deadline miss na karein.
        </li>
      </ol>

      {hr}

      {/* ─── H2 #7 — FAQ ─── */}
      <h2 style={h2Style}>
        <HelpCircle size={24} color="#c084fc" />
        FAQ — Sarkari Exam Calendar 2026
      </h2>

      {[
        {
          q: '2026 mein sabse pehle kaunsa major exam hai?',
          a: 'June 2026 mein UPSC IAS Prelims 2026 (28 June) sabse prominent exam hai. Iske saath IBPS RRB 2026 ki notification bhi June end mein expected hai. Agar aap Civil Services aspirant hain toh UPSC IAS 2026 ka result December 2026 tak aayega, isliye abhi se mains aur interview ki taiyari shuru karein.',
        },
        {
          q: 'SSC CGL 2026 kab hoga?',
          a: 'SSC CGL 2026 ke liye applications July 15, 2026 se shuru honge aur apply last date September 10, 2026 expected hai. Tier-I exam October-November 2026 mein conduct hone ki ummeed hai. SSC CGL ek multi-tier exam hai jisme Tier-I (Objective), Tier-II (Objective + Descriptive), aur Skill Test/Document Verification stages hote hain. Isme 17,000+ vacancies expected hain jo Group B aur C grade posts ke liye hain.',
        },
        {
          q: 'Railway exam 2026 mein kab ayega?',
          a: 'Railway ke multiple exams 2026 mein hain: (1) Railway ALP 2026 — August 1, 2026 se exam; (2) RRB NTPC 2026 — September 1, 2026 se exam start; (3) RRB Group D — Apply August se, exam December 2026 se. Ye sabhi exams CBT (Computer Based Test) format mein honge. Railway ke exams mein Physics, Mathematics, General Science, aur Current Affairs important hote hain.',
        },
        {
          q: 'Ek saath kitne exams de sakte hain?',
          a: 'Aap ek saath jitnе chahein utne government exams de sakte hain — isme koi restriction nahi hai. Condition ye hai ki aap eligibility criteria (age, qualification) poori karte hon. Many successful aspirants ek saal mein SSC + Railway + Banking + State exams simultaneously qualify karte hain. Recommended approach ye hai ki overlapping exam dates ko avoid karein aur ek unified preparation strategy adopt karein jisme common subjects ek saath padhe jaayein.',
        },
      ].map((faq, i) => (
        <div key={i} style={{
          marginBottom: '1.5rem',
          padding: '1.25rem 1.5rem',
          background: 'rgba(255,255,255,0.02)',
          borderRadius: '1rem',
          border: '1px solid rgba(255,255,255,0.06)',
          borderLeft: '4px solid #3b82f6',
        }}>
          <div style={{ fontWeight: 800, color: 'white', marginBottom: '0.6rem', fontSize: '1rem' }}>
            ❓ {faq.q}
          </div>
          <div style={{ color: '#cbd5e1', lineHeight: '1.85' }}>{faq.a}</div>
        </div>
      ))}

      {hr}

      {/* Closing note */}
      <div style={{
        background: 'rgba(59,130,246,0.06)',
        border: '1px solid rgba(59,130,246,0.2)',
        borderRadius: '1rem',
        padding: '1.5rem',
        textAlign: 'center',
      }}>
        <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>📌</div>
        <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.95rem', lineHeight: 1.7 }}>
          <strong style={{ color: 'white' }}>SarkariResultCorner.com</strong> par aate rahein — hum regularly calendar update karte hain jab bhi koi official notification aati hai.
          Koi bhi deadline miss mat karein. Apne dosto ko bhi share karein — unki bhi zaroorat hai!
        </p>
      </div>
    </div>
  );
}

// ─── MAIN PAGE ───────────────────────────────────────────────────────────────

export default function SarkariCalendarPage() {
  const [activeFilter, setActiveFilter] = useState('All');

  const totalEvents = MONTHS_DATA.reduce((acc, m) => acc + m.events.length, 0);

  return (
    <div className="sarkari-wrapper" style={{ minHeight: '100vh', background: '#0a0a0f' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: 'clamp(1.5rem, 4vw, 3rem) clamp(1rem, 3vw, 2rem)' }}>

        {/* ── HERO ── */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: 'rgba(59,130,246,0.12)',
            border: '1px solid rgba(59,130,246,0.3)',
            borderRadius: '999px',
            padding: '0.4rem 1.2rem',
            fontSize: '0.85rem',
            fontWeight: 700,
            color: '#60a5fa',
            marginBottom: '1.5rem',
            letterSpacing: '0.03em',
          }}>
            📅 2026 Complete Schedule
          </div>

          <h1 style={{
            fontSize: 'clamp(1.75rem, 5vw, 3rem)',
            fontWeight: 900,
            color: 'white',
            lineHeight: 1.2,
            marginBottom: '1rem',
            letterSpacing: '-0.02em',
          }}>
            Sarkari Exam Calendar 2026{' '}
            <span style={{
              background: 'linear-gradient(135deg, #60a5fa 0%, #a855f7 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              — Poori Schedule Ek Jagah
            </span>
          </h1>

          <p style={{
            fontSize: 'clamp(0.95rem, 2vw, 1.15rem)',
            color: '#94a3b8',
            maxWidth: '700px',
            margin: '0 auto 2rem',
            lineHeight: 1.7,
          }}>
            SSC, Railway, UPSC, Banking, Police aur State PSC — sabhi major government exams ki complete month-wise schedule.
            Koi bhi exam miss mat karo, sab kuch ek hi jagah!
          </p>

          {/* Legend */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', justifyContent: 'center', marginBottom: '1rem' }}>
            {Object.entries(CATEGORY_COLORS).map(([cat, c]) => (
              <span key={cat} style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                padding: '0.2rem 0.8rem',
                borderRadius: '999px',
                background: c.bg, color: c.text, border: `1px solid ${c.border}`,
                fontSize: '0.78rem', fontWeight: 700,
              }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: c.badge, display: 'inline-block' }} />
                {cat}
              </span>
            ))}
          </div>
        </div>

        {/* ── STATS ── */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '3rem' }}>
          <StatCard icon="🗓️" label="Total Scheduled Events" value={`${totalEvents}+`}  color="#60a5fa" />
          <StatCard icon="💼" label="Est. Total Vacancies"   value="5,00,000+"          color="#10b981" />
          <StatCard icon="🇮🇳" label="States Covered"         value="All India"          color="#f59e0b" />
          <StatCard icon="📆" label="Time Period"             value="Jun 2026 – Jan 2027" color="#a855f7" />
        </div>

        {/* ── FILTER TABS ── */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.5rem',
          marginBottom: '2rem',
          background: 'rgba(30,41,59,0.4)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(255,255,255,0.05)',
          borderRadius: '1.25rem',
          padding: '0.6rem',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', fontSize: '0.85rem', fontWeight: 600, padding: '0 0.5rem' }}>
            <Filter size={14} />
            Filter:
          </div>
          {CATEGORIES.map(cat => {
            const isActive = activeFilter === cat;
            const c = CATEGORY_COLORS[cat];
            return (
              <button
                key={cat}
                onClick={() => setActiveFilter(cat)}
                style={{
                  padding: '0.45rem 1.1rem',
                  borderRadius: '0.75rem',
                  border: isActive
                    ? `1px solid ${c ? c.border : 'rgba(59,130,246,0.5)'}`
                    : '1px solid transparent',
                  background: isActive
                    ? (c ? c.bg : 'rgba(59,130,246,0.15)')
                    : 'transparent',
                  color: isActive ? (c ? c.text : '#60a5fa') : '#64748b',
                  fontWeight: 700,
                  fontSize: '0.875rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* ── MONTH CARDS ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '1.5rem' }}>
          {MONTHS_DATA.map((monthData, i) => (
            <MonthCard key={i} monthData={monthData} activeFilter={activeFilter} />
          ))}
        </div>

        {/* Empty state */}
        {MONTHS_DATA.every(m =>
          m.events.filter(e => activeFilter === 'All' || e.category === activeFilter).length === 0
        ) && (
          <div style={{
            textAlign: 'center',
            padding: '3rem',
            color: '#64748b',
            background: 'rgba(30,41,59,0.3)',
            borderRadius: '1.5rem',
            border: '1px solid rgba(255,255,255,0.05)',
          }}>
            <AlertCircle size={40} style={{ marginBottom: '1rem', opacity: 0.5 }} />
            <p>Koi exam nahi mila is category mein.</p>
          </div>
        )}

        {/* Status legend */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1rem',
          marginTop: '2rem',
          padding: '1.25rem 1.5rem',
          background: 'rgba(30,41,59,0.3)',
          borderRadius: '1rem',
          border: '1px solid rgba(255,255,255,0.05)',
          alignItems: 'center',
        }}>
          <span style={{ color: '#64748b', fontSize: '0.85rem', fontWeight: 600 }}>Status Legend:</span>
          {[
            { label: 'Apply Now',           color: '#10b981', bg: 'rgba(16,185,129,0.15)' },
            { label: 'Upcoming',            color: '#3b82f6', bg: 'rgba(59,130,246,0.15)' },
            { label: 'Registration Closed', color: '#64748b', bg: 'rgba(100,116,139,0.15)' },
          ].map(s => (
            <span key={s.label} style={{
              padding: '0.2rem 0.75rem',
              borderRadius: '999px',
              fontSize: '0.78rem',
              fontWeight: 700,
              background: s.bg,
              color: s.color,
              border: `1px solid ${s.color}33`,
            }}>
              {s.label}
            </span>
          ))}
          <span style={{ color: '#64748b', fontSize: '0.78rem', marginLeft: 'auto' }}>
            * Status automatically updates based on today&apos;s date
          </span>
        </div>

        {/* ── SEO CONTENT ── */}
        <SeoContent />

        {/* Disclaimer */}
        <div style={{
          marginTop: '2rem',
          padding: '1rem 1.25rem',
          background: 'rgba(245,158,11,0.05)',
          border: '1px solid rgba(245,158,11,0.2)',
          borderRadius: '0.875rem',
          fontSize: '0.8rem',
          color: '#94a3b8',
          lineHeight: 1.7,
        }}>
          <strong style={{ color: '#fbbf24' }}>📢 Disclaimer: </strong>
          Ye calendar tentative/expected dates par based hai. Official notification dates change ho sakti hain. Hamesha official websites — ssc.gov.in, indianrailways.gov.in, upsc.gov.in, ibps.in — check karein. SarkariResultCorner.com dates update karta rehta hai lekin hum 100% accuracy guarantee nahi karte.
        </div>

      </div>
    </div>
  );
}
