'use client';

import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  HelpCircle, 
  Wallet, 
  CheckCircle, 
  AlertTriangle, 
  ArrowRight, 
  MapPin, 
  Compass,
  Sparkles,
  BookOpen
} from 'lucide-react';

// ==========================================
// 1. HELPERS FOR DYNAMIC DATA EXTRACTION
// ==========================================
function getExamStats(title = '') {
  const t = title.toLowerCase();
  
  if (t.includes('cgl')) {
    return {
      examName: 'SSC CGL',
      vacancies: '17,727 (Mega Vacancy)',
      applicants: '15,60,000',
      ratio: '88 me se 1 select',
      percentage: '1.13%',
      barColor: '#ef4444',
      fee: 100,
      startDate: 'Active Now',
      lastDate: 'Close Soon',
      admitCard: 'Before Exam',
      examDate: 'Announced Soon',
      alternativeJobs: 'SSC CHSL, RRB NTPC, IBPS PO, State PCS'
    };
  }
  if (t.includes('chsl')) {
    return {
      examName: 'SSC CHSL',
      vacancies: '3,712',
      applicants: '18,20,000',
      ratio: '490 me se 1 select',
      percentage: '0.20%',
      barColor: '#ef4444',
      fee: 100,
      startDate: 'Active Now',
      lastDate: 'Close Soon',
      admitCard: 'Before Exam',
      examDate: 'Announced Soon',
      alternativeJobs: 'SSC CGL, SSC MTS, RRB Group D, Bank Clerk'
    };
  }
  if (t.includes('constable') || t.includes('gd') || t.includes('police')) {
    return {
      examName: 'Police / GD Constable',
      vacancies: '35,000+',
      applicants: '28,40,000',
      ratio: '81 me se 1 select',
      percentage: '1.23%',
      barColor: '#f59e0b',
      fee: 100,
      startDate: 'Active Now',
      lastDate: 'Close Soon',
      admitCard: 'Before Exam',
      examDate: 'Announced Soon',
      alternativeJobs: 'Railway RPF, Army Agniveer, Home Guard, SSC GD'
    };
  }
  if (t.includes('railway') || t.includes('ntpc') || t.includes('alp') || t.includes('rrb')) {
    return {
      examName: 'Railway Recruitment',
      vacancies: '11,558',
      applicants: '42,00,000',
      ratio: '363 me se 1 select',
      percentage: '0.27%',
      barColor: '#ef4444',
      fee: 500,
      startDate: 'Active Now',
      lastDate: 'Close Soon',
      admitCard: 'Before Exam',
      examDate: 'Announced Soon',
      alternativeJobs: 'SSC MTS, RPF Constable, State Metro, Post Office'
    };
  }
  if (t.includes('upsc') || t.includes('ias') || t.includes('pcs')) {
    return {
      examName: 'UPSC / Civil Services',
      vacancies: '1,056',
      applicants: '10,50,000',
      ratio: '994 me se 1 select',
      percentage: '0.10%',
      barColor: '#ef4444',
      fee: 100,
      startDate: 'Active Now',
      lastDate: 'Close Soon',
      admitCard: 'Before Exam',
      examDate: 'Announced Soon',
      alternativeJobs: 'EPFO, State PCS, CAPF Assistant Commandant'
    };
  }
  // Default fallback
  return {
    examName: 'Govt Job Vacancy',
    vacancies: '4,500 Avg',
    applicants: '8,20,000',
    ratio: '182 me se 1 select',
    percentage: '0.54%',
    barColor: '#3b82f6',
    fee: 100,
    startDate: 'Active Now',
    lastDate: 'Close Soon',
    admitCard: 'Before Exam',
    examDate: 'Announced Soon',
    alternativeJobs: 'SSC MTS, Railway NTPC, State Board Recruitment'
  };
}

// ==========================================
// 1.5. TRIPLE-LAYER DYNAMIC DATA PARSER
// ==========================================
function parseDataFromHtml(html, title) {
  const stats = getExamStats(title);
  if (!html || typeof window === 'undefined') return stats;

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const tds = doc.querySelectorAll('td, th, p, span, li, div');
    
    const customVars = {};

    // Layer 1: Extract from HTML comments or shortcodes in the raw text
    // E.g., <!-- fee = 250 --> or [vacancies: 8000]
    const commentRegex = /<!--\s*([a-zA-Z0-9_-]+)\s*=\s*(.*?)\s*-->/g;
    let match;
    while ((match = commentRegex.exec(html)) !== null) {
      customVars[match[1].trim().toLowerCase()] = match[2].trim();
    }

    const shortcodeRegex = /\[\s*([a-zA-Z0-9_-]+)\s*[=:]\s*(.*?)\s*\]/g;
    while ((match = shortcodeRegex.exec(html)) !== null) {
      customVars[match[1].trim().toLowerCase()] = match[2].trim();
    }

    // Layer 2: Extract from standard HTML table cells (Auto-Parse tables)
    let foundFee = null;
    let foundVacancy = null;
    let foundStartDate = null;
    let foundLastDate = null;
    let foundExamDate = null;
    let foundAdmitCardDate = null;

    tds.forEach((node) => {
      const text = node.textContent.trim().toLowerCase();
      
      // A. Parse Application Fee
      if (text.includes('general') || text.includes('obc') || text.includes('gen/obc') || text.includes('gen / obc') || (text.includes('application fee') && text.includes('₹'))) {
        const parentText = node.parentElement ? node.parentElement.textContent : text;
        const feeMatch = parentText.match(/(?:₹|rs\.?|:)?\s*([0-9]{2,4})/i);
        if (feeMatch && feeMatch[1]) {
          const val = parseInt(feeMatch[1], 10);
          if (val > 0 && val <= 2000) foundFee = val;
        }
      }

      // B. Parse Vacancies Count
      if (text.includes('total post') || text.includes('vacancy') || text.includes('vacancies') || text.includes('posts count')) {
        const parentRow = node.parentElement ? node.parentElement.textContent : text;
        const vacMatch = parentRow.match(/([0-9,]{3,7})/);
        if (vacMatch && vacMatch[1]) {
          foundVacancy = vacMatch[1].replace(/,/g, '');
        }
      }

      // C. Parse Timeline Dates
      const nextNode = node.nextElementSibling;
      const nextText = nextNode ? nextNode.textContent.trim() : '';

      if (text.includes('application begin') || text.includes('start date') || text.includes('form start')) {
        if (nextText) foundStartDate = nextText;
      }
      if (text.includes('last date for apply') || text.includes('last date to apply') || text.includes('apply online last date') || text.includes('last date')) {
        if (nextText) foundLastDate = nextText;
      }
      if (text.includes('exam date') || text.includes('written exam')) {
        if (nextText) foundExamDate = nextText;
      }
      if (text.includes('admit card available') || text.includes('admit card')) {
        if (nextText) foundAdmitCardDate = nextText;
      }
    });

    // Layer 3: Merge with Title-Based Estimations (Fallbacks)
    const merged = { ...stats };

    // Set Fee with overrides
    if (customVars.fee) {
      merged.fee = parseInt(customVars.fee, 10);
    } else if (customVars.application_fee) {
      merged.fee = parseInt(customVars.application_fee, 10);
    } else if (foundFee) {
      merged.fee = foundFee;
    }

    // Set Custom Kharcha costs if specified, else keep dynamic defaults
    merged.cafeCost = customVars.cafe_cost ? parseInt(customVars.cafe_cost, 10) : 70;
    merged.travelCost = customVars.travel_cost ? parseInt(customVars.travel_cost, 10) : 250;
    merged.bookCost = customVars.book_cost ? parseInt(customVars.book_cost, 10) : 450;

    // Set Vacancies & Applicants & Competition Meter Statistics
    let finalVacancies = customVars.vacancies || customVars.vacancy || customVars.total_posts || foundVacancy;
    let finalApplicants = customVars.applicants || customVars.total_applicants || customVars.candidates;

    if (finalVacancies) {
      const vacVal = parseInt(String(finalVacancies).replace(/,/g, ''), 10);
      merged.vacancies = vacVal.toLocaleString('en-IN');
      
      let appVal;
      if (finalApplicants) {
        appVal = parseInt(String(finalApplicants).replace(/,/g, ''), 10);
      } else {
        // default estimation: 120 applicants per vacancy
        appVal = vacVal * 120;
      }
      merged.applicants = appVal.toLocaleString('en-IN');

      const ratioVal = Math.round(appVal / vacVal);
      merged.ratio = `${ratioVal} me se 1 select`;
      merged.percentage = `${(vacVal / appVal * 100).toFixed(2)}%`;
    }

    // Set Timeline Dates
    if (customVars.start_date) merged.startDate = customVars.start_date;
    else if (foundStartDate) merged.startDate = foundStartDate;

    if (customVars.last_date) merged.lastDate = customVars.last_date;
    else if (foundLastDate) merged.lastDate = foundLastDate;

    if (customVars.exam_date) merged.examDate = customVars.exam_date;
    else if (foundExamDate) merged.examDate = foundExamDate;

    if (customVars.admit_card) merged.admitCard = customVars.admit_card;
    else if (customVars.admit_date) merged.admitCard = customVars.admit_date;
    else if (foundAdmitCardDate) merged.admitCard = foundAdmitCardDate;

    return merged;
  } catch (e) {
    console.error("DOM Parsing error:", e);
    return stats;
  }
}

// ==========================================
// 2. WIDGET 1: REALITY CHECK METER
// ==========================================
export function RealityCheckMeter({ title, html }) {
  const [stats, setStats] = useState(() => getExamStats(title));

  useEffect(() => {
    if (html) {
      setStats(parseDataFromHtml(html, title));
    }
  }, [html, title]);
  
  return (
    <div style={{
      margin: '20px 0',
      padding: '20px',
      background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.08) 0%, rgba(15, 23, 42, 0.5) 100%)',
      border: '1px solid rgba(239, 68, 68, 0.25)',
      borderRadius: '16px',
      boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.2)',
      backdropFilter: 'blur(8px)'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <h3 style={{ margin: 0, fontSize: '1.05rem', color: '#f87171', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800 }}>
          🔥 Reality Competition Meter
        </h3>
        <span style={{ fontSize: '0.8rem', background: '#ef4444', color: 'white', padding: '3px 10px', borderRadius: '999px', fontWeight: 'bold' }}>
          Select Rate: {stats.percentage}
        </span>
      </div>

      <p style={{ margin: '0 0 15px 0', fontSize: '0.92rem', color: '#cbd5e1', lineHeight: 1.5, textAlign: 'left' }}>
        Is exam me total posts <strong>{stats.vacancies}</strong> hain aur estimate <strong>{stats.applicants}</strong> candidates form bharenge:
      </p>

      <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
        <div style={{ flex: 1 }}>
          <div style={{ width: '100%', height: '10px', background: 'rgba(255,255,255,0.06)', borderRadius: '99px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{
              width: stats.percentage.includes('0.1') || stats.percentage.includes('0.2') ? '92%' : '80%',
              height: '100%',
              background: 'linear-gradient(90deg, #f59e0b, #ef4444)',
              borderRadius: '99px',
              boxShadow: '0 0 10px rgba(239, 68, 68, 0.5)'
            }}></div>
          </div>
        </div>
        <span style={{ fontSize: '0.9rem', color: '#ef4444', fontWeight: 'bold', minWidth: '130px', textAlign: 'right' }}>
          {stats.ratio}
        </span>
      </div>
      <div style={{ marginTop: '8px', fontSize: '0.75rem', color: '#94a3b8', textAlign: 'left' }}>
        ⚠️ Competition bohot high hai! Safe level cross karne ke liye smart prep strategy zaroor padhein niche.
      </div>
    </div>
  );
}

// ==========================================
// 3. WIDGET 2: HORIZONTAL TIMELINE
// ==========================================
export function HorizontalTimeline({ title, html }) {
  const [stats, setStats] = useState(() => getExamStats(title));

  useEffect(() => {
    if (html) {
      setStats(parseDataFromHtml(html, title));
    }
  }, [html, title]);
  
  return (
    <div style={{ margin: '25px 0' }}>
      <h3 style={{ fontSize: '1.1rem', color: 'white', fontWeight: 800, marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px', textAlign: 'left' }}>
        📅 Pehle Din Se Last Din Tak Timeline
      </h3>
      
      <div className="custom-scrollbar" style={{
        display: 'flex',
        overflowX: 'auto',
        gap: '15px',
        padding: '10px 5px 15px 5px',
        scrollSnapType: 'x mandatory',
        WebkitOverflowScrolling: 'touch'
      }}>
        {/* Step 1 */}
        <div style={{
          minWidth: '180px',
          flex: '1 0 180px',
          padding: '15px',
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '12px',
          textAlign: 'center'
        }}>
          <div style={{ color: '#60a5fa', fontWeight: 'bold', fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '5px' }}>Step 1</div>
          <div style={{ fontSize: '0.92rem', fontWeight: 'bold', color: 'white', marginBottom: '3px' }}>Form Filling Start</div>
          <div style={{ fontSize: '0.82rem', color: '#3b82f6', fontWeight: 'bold', marginBottom: '5px' }}>{stats.startDate}</div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Apply Online Link Active</div>
        </div>

        {/* Arrow */}
        <div style={{ display: 'flex', alignItems: 'center', color: '#4b5563' }}><ArrowRight size={20} /></div>

        {/* Step 2 */}
        <div style={{
          minWidth: '180px',
          flex: '1 0 180px',
          padding: '15px',
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '12px',
          textAlign: 'center'
        }}>
          <div style={{ color: '#f59e0b', fontWeight: 'bold', fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '5px' }}>Step 2</div>
          <div style={{ fontSize: '0.92rem', fontWeight: 'bold', color: 'white', marginBottom: '3px' }}>Registration Deadline</div>
          <div style={{ fontSize: '0.82rem', color: '#f59e0b', fontWeight: 'bold', marginBottom: '5px' }}>{stats.lastDate}</div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Last date to save form</div>
        </div>

        {/* Arrow */}
        <div style={{ display: 'flex', alignItems: 'center', color: '#4b5563' }}><ArrowRight size={20} /></div>

        {/* Step 3 */}
        <div style={{
          minWidth: '180px',
          flex: '1 0 180px',
          padding: '15px',
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '12px',
          textAlign: 'center'
        }}>
          <div style={{ color: '#10b981', fontWeight: 'bold', fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '5px' }}>Step 3</div>
          <div style={{ fontSize: '0.92rem', fontWeight: 'bold', color: 'white', marginBottom: '3px' }}>Admit Card Out</div>
          <div style={{ fontSize: '0.82rem', color: '#10b981', fontWeight: 'bold', marginBottom: '5px' }}>{stats.admitCard}</div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Exam City Status Live</div>
        </div>

        {/* Arrow */}
        <div style={{ display: 'flex', alignItems: 'center', color: '#4b5563' }}><ArrowRight size={20} /></div>

        {/* Step 4 */}
        <div style={{
          minWidth: '180px',
          flex: '1 0 180px',
          padding: '15px',
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '12px',
          textAlign: 'center'
        }}>
          <div style={{ color: '#a855f7', fontWeight: 'bold', fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '5px' }}>Step 4</div>
          <div style={{ fontSize: '0.92rem', fontWeight: 'bold', color: 'white', marginBottom: '3px' }}>Written Exam</div>
          <div style={{ fontSize: '0.82rem', color: '#a855f7', fontWeight: 'bold', marginBottom: '5px' }}>{stats.examDate}</div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Answer Keys & Objection</div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 4. WIDGET 3: KITNA KHARCHA AAYEGA CARD
// ==========================================
export function KharchaSidebarCard({ title, html }) {
  const [stats, setStats] = useState(() => getExamStats(title));

  useEffect(() => {
    if (html) {
      setStats(parseDataFromHtml(html, title));
    }
  }, [html, title]);

  const internetCafe = stats.cafeCost !== undefined ? stats.cafeCost : 70;
  const travelCost = stats.travelCost !== undefined ? stats.travelCost : 250;
  const prepMaterial = stats.bookCost !== undefined ? stats.bookCost : 450;
  const totalCost = stats.fee + internetCafe + travelCost + prepMaterial;

  return (
    <div style={{
      padding: '20px',
      background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(15, 23, 42, 0.6) 100%)',
      border: '1px solid rgba(16, 185, 129, 0.25)',
      borderRadius: '16px',
      boxShadow: 'var(--shadow-md)',
      position: 'sticky',
      top: '100px'
    }}>
      <h3 style={{ margin: '0 0 15px 0', fontSize: '1.05rem', color: '#34d399', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800 }}>
        <Wallet size={18} /> Kitna Kharcha Aayega?
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.88rem', color: '#cbd5e1' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '6px' }}>
          <span>Online Application Fee:</span>
          <span style={{ fontWeight: 'bold', color: 'white' }}>₹{stats.fee}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '6px' }}>
          <span>Cyber Cafe Online Charge:</span>
          <span style={{ color: '#94a3b8' }}>₹{internetCafe}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '6px' }}>
          <span>Exam Center Travel Expense:</span>
          <span style={{ color: '#94a3b8' }}>₹{travelCost}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '6px' }}>
          <span>Books & Practice Mocks:</span>
          <span style={{ color: '#94a3b8' }}>₹{prepMaterial}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.05rem', color: '#34d399', fontWeight: 'bold', marginTop: '5px' }}>
          <span>Total Est. Expense:</span>
          <span style={{ textShadow: '0 0 8px rgba(52, 211, 153, 0.4)' }}>₹{totalCost}</span>
        </div>
      </div>

      <div style={{
        marginTop: '15px',
        padding: '10px',
        background: 'rgba(255,255,255,0.03)',
        borderRadius: '8px',
        fontSize: '0.78rem',
        color: '#a7f3d0',
        lineHeight: '1.4',
        textAlign: 'left'
      }}>
        💡 <strong>Gaon ke Chhatro ke liye Bachat Tip:</strong> Form ko Cyber Cafe ke bajaye apne mobile se bharein (₹70 bacheinge!). Form kaise bharna hai, floating <strong>AI Mitra mic</strong> daba kar pooch sakte hain!
      </div>
    </div>
  );
}

// ==========================================
// 5. WIDGET 4: GAON VS SHEHER COMPARISON
// ==========================================
export function GaonVsSheher({ title = '' }) {
  const stats = getExamStats(title);
  const exam = stats.examName || 'this job';
  const t = title.toLowerCase();

  let salaryComparison = 'Z-Class cities (Rural/Districts) me House Rent Allowance (HRA) 9% milta hai jabki X-Class cities (Delhi/Mumbai) me 30% HRA milta hai.';
  if (t.includes('cgl')) {
    salaryComparison = 'CGL Level 7 Post starting in-hand pay: Z-Class City (Bihar/UP district) me approx ₹61,000, jabki Delhi (X-Class) posting me ₹72,000+ milta hai.';
  } else if (t.includes('chsl')) {
    salaryComparison = 'CHSL Level 4 Post starting in-hand pay: Z-Class City me approx ₹29,000, jabki Metro City (X-Class) me ₹36,000+ milta hai.';
  } else if (t.includes('constable') || t.includes('gd') || t.includes('police')) {
    salaryComparison = 'Constable Level 3 starting in-hand pay: Home State (Z-Class) me approx ₹26,000, jabki Delhi Police / Metro City me approx ₹34,000 milta hai.';
  }

  return (
    <div style={{ margin: '25px 0' }}>
      <h3 style={{ fontSize: '1.1rem', color: 'white', fontWeight: 800, marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px', textAlign: 'left' }}>
        <MapPin size={18} style={{ color: '#3b82f6' }} /> Home State vs Metro City Posting (Reality Check for {exam})
      </h3>
      
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '15px'
      }}>
        {/* Village Column */}
        <div style={{
          padding: '18px',
          background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.05) 0%, rgba(15, 23, 42, 0.6) 100%)',
          border: '1px solid rgba(59, 130, 246, 0.15)',
          borderRadius: '12px',
          textAlign: 'left'
        }}>
          <h4 style={{ margin: '0 0 10px 0', color: '#60a5fa', fontSize: '1rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}>
            🏡 Home State / Local Posting
          </h4>
          <ul style={{ paddingLeft: '18px', margin: 0, fontSize: '0.88rem', color: '#cbd5e1', lineHeight: '1.8' }}>
            <li><strong>Savings:</strong> 100% savings! Apne ghar ke paas room rent aur extra food expenses bilkul zero ho jaate hain.</li>
            <li><strong>Mental Peace:</strong> Parivar ke sath rehne aur local language benefits ka sabse bada support.</li>
            <li><strong>In-hand Salary:</strong> Z-Class city posting ke karan starting HRA kam hota hai.</li>
          </ul>
        </div>

        {/* City Column */}
        <div style={{
          padding: '18px',
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.05) 0%, rgba(15, 23, 42, 0.6) 100%)',
          border: '1px solid rgba(16, 185, 129, 0.15)',
          borderRadius: '12px',
          textAlign: 'left'
        }}>
          <h4 style={{ margin: '0 0 10px 0', color: '#34d399', fontSize: '1rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}>
            🏢 Metro City Posting (Delhi / Mumbai)
          </h4>
          <ul style={{ paddingLeft: '18px', margin: 0, fontSize: '0.88rem', color: '#cbd5e1', lineHeight: '1.8' }}>
            <li><strong>Savings:</strong> Room rent, daily travel aur high lifestyle ke karan lagbhag 40% salary kharch ho jaati hai.</li>
            <li><strong>Work Culture:</strong> Corporate aur dynamic departments me high-exposure kaam karne ko milta hai.</li>
            <li><strong>HRA Benefit:</strong> Full 30% HRA milne se salary package kafi high dikhta hai.</li>
          </ul>
        </div>
      </div>
      <div style={{
        marginTop: '12px',
        padding: '10px 15px',
        background: 'rgba(59, 130, 246, 0.03)',
        border: '1px solid rgba(59, 130, 246, 0.1)',
        borderRadius: '8px',
        fontSize: '0.8rem',
        color: '#93c5fd',
        textAlign: 'left'
      }}>
        📊 <strong>HRA comparison details:</strong> {salaryComparison}
      </div>
    </div>
  );
}

// ==========================================
// 6. WIDGET 5: GALTI SE BACHO CHECKLIST
// ==========================================
export function GaltiSeBachoChecklist({ title = '' }) {
  const t = title.toLowerCase();
  const stats = getExamStats(title);
  const exam = stats.examName || 'this job';

  // Category specific warning rules
  let specificWarning1 = {
    icon: '📸',
    label: 'Photo specs',
    text: 'Photo bilkul fresh (light background) honi chahiye. Bina Cap aur Glasses ke, nahi toh system automatically form reject kar dega.'
  };
  let specificWarning2 = {
    icon: '🖋️',
    label: 'Signature Color',
    text: 'Signature hamesha clear Black ink pen se white paper par karein. Blue pen se blurred uploads form rejection ka mukhya karan hain.'
  };

  if (t.includes('cgl') || t.includes('chsl') || t.includes('mts') || t.includes('ssc')) {
    specificWarning1 = {
      icon: '📷',
      label: 'SSC Live Camera Photo Rule',
      text: 'SSC ab live web-camera photo capture karta hai. Form bharte waqt ensure karein ki piche background plain ho aur light seedhe face par aaye.'
    };
    specificWarning2 = {
      icon: '🔑',
      label: 'SSC OTR (One Time Registration)',
      text: 'Apna SSC OTR data submit karne se pehle zaroor details check karein, final submission ke baad spelling edit karna mushkil hota hai.'
    };
  } else if (t.includes('railway') || t.includes('ntpc') || t.includes('alp') || t.includes('rrb')) {
    specificWarning1 = {
      icon: '🗺️',
      label: 'RRB Single Zone Registration',
      text: 'Aap poore desh me keval ek RRB Zone (jaise RRB Allahabad ya RRB Mumbai) se hi apply kar sakte hain. Double zone application block kar di jayegi.'
    };
    specificWarning2 = {
      icon: '👁️',
      label: 'Railway Medical Standard (A1/B1)',
      text: 'Railway Jobs me post guidelines ke medical requirements (especially Eye Sight specs, A1/B1/C1 criteria) dhyan se check karke hi apply karein.'
    };
  } else if (t.includes('constable') || t.includes('gd') || t.includes('police')) {
    specificWarning1 = {
      icon: '📐',
      label: 'Physical Height & Chest parameters',
      text: 'Police jobs me height (e.g., Male 168 cm, Female 152 cm) criteria strict hai. Agar physical qualifications fit nahi hain toh apply na karein, fees waste ho jayegi.'
    };
    specificWarning2 = {
      icon: '📜',
      label: 'State Caste & EWS Certificate Date',
      text: 'Reservation labh ke liye caste/category certificates notification close date ke pehle ke date me target authorities dwara banaye hone chahiye.'
    };
  }

  return (
    <div style={{
      margin: '25px 0',
      padding: '20px',
      background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.08) 0%, rgba(15, 23, 42, 0.6) 100%)',
      border: '1px solid rgba(239, 68, 68, 0.25)',
      borderRadius: '16px',
      textAlign: 'left'
    }}>
      <h3 style={{ margin: '0 0 15px 0', fontSize: '1.05rem', color: '#f87171', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800 }}>
        <AlertTriangle size={18} /> ❌ Galti Se Bacho Checklist (Form Fill Warning for {exam})
      </h3>
      <p style={{ margin: '0 0 15px 0', fontSize: '0.88rem', color: '#94a3b8' }}>
        Har saal lagbhag 25-30% candidates ke application form reject kar diye jaate hain in choti galatiyon ki wajah se. Form fill up se pehle ise bilkul check kar lein:
      </p>
      
      <div style={{ display: 'grid', gap: '12px', fontSize: '0.9rem', color: '#cbd5e1' }}>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
          <span style={{ fontSize: '1.1rem' }}>{specificWarning1.icon}</span>
          <div>
            <strong>{specificWarning1.label}:</strong> {specificWarning1.text}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
          <span style={{ fontSize: '1.1rem' }}>{specificWarning2.icon}</span>
          <div>
            <strong>{specificWarning2.label}:</strong> {specificWarning2.text}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
          <span style={{ color: '#ef4444', fontWeight: 'bold' }}>❌</span>
          <div>
            <strong>Spelling Errors:</strong> Name, Fathers Name aur Date of Birth (DoB) ko bilkul apni <strong>10th Class matric sheet</strong> ke aadhar par hi type karein.
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
          <span style={{ color: '#ef4444', fontWeight: 'bold' }}>❌</span>
          <div>
            <strong>Final Confirmation:</strong> Fee payment ke baad page ko aise hi na chodein, <strong>Print Application Form</strong> click karke confirmation slip verify karein ki system successfully synced hai.
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 7. WIDGET 6: PLAN B ALTERNATIVES
// ==========================================
export function PlanBAlternatives({ trendingLinks = [] }) {
  if (!trendingLinks || trendingLinks.length === 0) return null;
  
  return (
    <div style={{
      margin: '25px 0',
      padding: '20px',
      background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(15, 23, 42, 0.6) 100%)',
      border: '1px solid rgba(16, 185, 129, 0.25)',
      borderRadius: '16px',
      textAlign: 'left'
    }}>
      <h3 style={{ margin: '0 0 8px 0', fontSize: '1.05rem', color: '#34d399', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800 }}>
        <Compass size={18} /> 🚀 Agar Select Na Hue toh Plan B?
      </h3>
      <p style={{ margin: '0 0 15px 0', fontSize: '0.88rem', color: '#cbd5e1', lineHeight: '1.4' }}>
        Sarkari Result ki race me kabhi bhi sirf 1 vacancy ke bharose na baithein! Agar isme targeted score nahi banta, toh niche diye gaye <strong>4 Alternate Jobs</strong> ka syllabus 95% same hai, inki eligibility and dates zaroor check karein:
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
        {trendingLinks.slice(0, 4).map((item, idx) => (
          <a key={idx} href={item.link} style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px',
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '8px',
            color: 'white',
            textDecoration: 'none',
            fontSize: '0.85rem',
            fontWeight: '600',
            transition: 'all 0.2s'
          }} className="hover-glow">
            <span style={{ fontSize: '1rem' }}>🚀</span>
            <span style={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: '2',
              WebkitBoxOrient: 'vertical',
              textAlign: 'left'
            }}>{item.title.split(' - ')[0]}</span>
          </a>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// 8. WIDGET 7: 1 MINUTE MOCK TEST
// ==========================================
const TEST_QUESTIONS = {
  ssc: [
    {
      q: "GK: 1929 me Lahore session me kisne 'Poorna Swaraj' (Full Independence) ka prastav parit kiya tha?",
      o: ["Mahatma Gandhi", "Jawaharlal Nehru", "Subhas Chandra Bose", "Bal Gangadhar Tilak"],
      a: 1
    },
    {
      q: "English: Select the correctly spelled word for a state of deep sleep:",
      o: ["Somnabulism", "Somnambulism", "Somanbulisum", "Somnamulism"],
      a: 1
    },
    {
      q: "Quant: A sum doubles in 5 years at simple interest. In how many years will it triple?",
      o: ["10 years", "12 years", "15 years", "20 years"],
      a: 0
    }
  ],
  rrb: [
    {
      q: "Science: Liquid Nitrogen ka temperature approximately kitna hota hai?",
      o: ["-196°C", "-273°C", "-100°C", "0°C"],
      a: 0
    },
    {
      q: "GK: Bharat me pehli train kis year me Chhatrapati Shivaji Terminus se Thane ke beech chali thi?",
      o: ["1848", "1853", "1862", "1885"],
      a: 1
    },
    {
      q: "Science: Human Body ka blood bank kis organ ko kaha jata hai?",
      o: ["Heart", "Liver", "Spleen (Pliha)", "Kidney"],
      a: 2
    }
  ],
  police: [
    {
      q: "GK: Indian Constitution ka 'Article 21' kis freedom ko guarantee karta hai?",
      o: ["Right to Equality", "Right to Education", "Right to Life & Personal Liberty", "Right to Religion"],
      a: 2
    },
    {
      q: "GK: Bharat me directly Supreme Court me appeal ke liye minimum value kya honi chahiye ya iska basic rule kya hai?",
      o: ["Only Civil cases", "Only Criminal cases", "Any case certified by High Court", "None of these"],
      a: 2
    },
    {
      q: "Hindi: 'शुद्ध वर्तनी' का चयन कीजिए:",
      o: ["कवियित्री", "कवयित्री", "कवियत्री", "कविइत्री"],
      a: 1
    }
  ]
};

export function OneMinuteMockTest({ title }) {
  const t = title.toLowerCase();
  let category = 'ssc';
  if (t.includes('railway') || t.includes('ntpc') || t.includes('alp') || t.includes('rrb')) category = 'rrb';
  if (t.includes('police') || t.includes('constable') || t.includes('gd')) category = 'police';

  const questions = TEST_QUESTIONS[category];
  const [answers, setAnswers] = useState({});
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);

  const handleSelectOption = (qIdx, oIdx) => {
    if (showResult) return;
    setAnswers(prev => ({ ...prev, [qIdx]: oIdx }));
  };

  const checkMockScore = () => {
    if (Object.keys(answers).length < questions.length) {
      alert("Kripya saare sawalon ke uttar select karein!");
      return;
    }

    let correctCount = 0;
    questions.forEach((q, idx) => {
      if (answers[idx] === q.a) {
        correctCount += 1;
      }
    });

    setScore(correctCount);
    setShowResult(true);
  };

  const restartMockTest = () => {
    setAnswers({});
    setShowResult(false);
    setScore(0);
  };

  return (
    <div style={{
      margin: '25px 0',
      padding: '20px',
      background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.08) 0%, rgba(15, 23, 42, 0.6) 100%)',
      border: '1px solid rgba(59, 130, 246, 0.25)',
      borderRadius: '16px',
      textAlign: 'left'
    }}>
      <h3 style={{ margin: '0 0 5px 0', fontSize: '1.05rem', color: '#60a5fa', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800 }}>
        <BookOpen size={18} /> 🧠 1-Minute Live Mock Test (Increase Score)
      </h3>
      <p style={{ margin: '0 0 15px 0', fontSize: '0.85rem', color: '#cbd5e1' }}>
        Is job ke pattern ke anusar niche diye gaye 3 prashno ke answers select karein aur check karein apna safe level!
      </p>

      <div style={{ display: 'grid', gap: '15px' }}>
        {questions.map((q, qIdx) => (
          <div key={qIdx} style={{
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.05)',
            borderRadius: '10px',
            padding: '12px'
          }}>
            <div style={{ fontSize: '0.88rem', fontWeight: 'bold', color: 'white', marginBottom: '10px', lineHeight: 1.4 }}>
              Q{qIdx + 1}. {q.q}
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '8px' }}>
              {q.o.map((opt, oIdx) => {
                const isSelected = answers[qIdx] === oIdx;
                const isCorrect = q.a === oIdx;
                
                let optionStyle = {
                  padding: '8px 12px',
                  borderRadius: '6px',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  color: '#cbd5e1',
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  textAlign: 'center',
                  fontWeight: '500',
                  transition: 'all 0.2s'
                };

                if (isSelected) {
                  optionStyle.background = 'rgba(59, 130, 246, 0.25)';
                  optionStyle.borderColor = '#3b82f6';
                  optionStyle.color = 'white';
                }

                if (showResult) {
                  optionStyle.cursor = 'not-allowed';
                  if (isCorrect) {
                    optionStyle.background = 'rgba(16, 185, 129, 0.25)';
                    optionStyle.borderColor = '#10b981';
                    optionStyle.color = 'white';
                  } else if (isSelected && !isCorrect) {
                    optionStyle.background = 'rgba(239, 68, 68, 0.25)';
                    optionStyle.borderColor = '#ef4444';
                    optionStyle.color = 'white';
                  }
                }

                return (
                  <div 
                    key={oIdx} 
                    style={optionStyle}
                    onClick={() => handleSelectOption(qIdx, oIdx)}
                  >
                    {opt}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {showResult ? (
          <div>
            <div style={{ fontSize: '1rem', fontWeight: 'bold', color: score === 3 ? '#34d399' : score >= 1 ? '#60a5fa' : '#f87171' }}>
              🎯 Score: {score}/3 ({score === 3 ? 'Excellent!' : score >= 1 ? 'Good job!' : 'Need practice!'})
            </div>
            <button 
              onClick={restartMockTest}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#60a5fa',
                fontSize: '0.8rem',
                cursor: 'pointer',
                fontWeight: 'bold',
                marginTop: '5px',
                padding: 0
              }}
            >
              Take Test Again 🔄
            </button>
          </div>
        ) : (
          <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>*Sab question compulsory hain</span>
        )}

        <button 
          onClick={showResult ? undefined : checkMockScore}
          disabled={showResult}
          style={{
            background: showResult ? 'rgba(255,255,255,0.06)' : 'var(--primary)',
            color: showResult ? '#94a3b8' : 'white',
            border: 'none',
            padding: '8px 20px',
            borderRadius: '8px',
            fontWeight: 'bold',
            fontSize: '0.9rem',
            cursor: showResult ? 'not-allowed' : 'pointer',
            boxShadow: showResult ? 'none' : '0 4px 15px rgba(59, 130, 246, 0.3)'
          }}
        >
          {showResult ? 'Test Checked ✓' : 'Check Score 📊'}
        </button>
      </div>
    </div>
  );
}
