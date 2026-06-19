import Image from 'next/image'
import PrintButton from '../../../components/PrintButton'
import * as cheerio from 'cheerio'
import { connection } from 'next/server'
import { notFound } from 'next/navigation'
import JobComments from '@/components/JobComments'
import { 
  SarkariJobToolkit,
  AgeCalculatorWidget, 
  SalaryCalculatorWidget, 
  EligibilityCheckerWidget, 
  FeeCalculatorWidget, 
  ExamCountdownWidget, 
  SarkariCalendarWidget 
} from '@/components/SarkariTools'
import { getLocalPost } from '@/lib/posts'
import { parsePostData } from '@/lib/post-parser'

function getExamParamFromTitle(title) {
  const t = title.toLowerCase();
  if (t.includes('chsl')) return 'chsl';
  if (t.includes('cgl')) return 'cgl';
  if (t.includes('constable') || t.includes('gd')) return 'gd';
  if (t.includes('police')) return 'uppolice';
  if (t.includes('railway') || t.includes('ntpc') || t.includes('alp') || t.includes('rrb')) return 'rrb';
  return 'chsl';
}

function CutOffCTABanner({ title }) {
  const examKey = getExamParamFromTitle(title);
  return (
    <div className="card glass hover-glow" style={{
      margin: '20px',
      padding: '25px',
      borderRadius: '16px',
      border: '1px solid rgba(59, 130, 246, 0.3)',
      background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.08), rgba(37, 99, 235, 0.02))',
      display: 'flex',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: '20px'
    }}>
      <div style={{ flex: '1 1 300px', textAlign: 'left' }}>
        <h3 style={{ fontSize: '1.25rem', color: 'white', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
          🔮 Safe Score & Expected Cut-Off?
        </h3>
        <p style={{ fontSize: '0.9rem', color: 'var(--foreground-muted)', marginTop: '5px', lineHeight: 1.5, margin: 0, textAlign: 'left' }}>
          Apne expected raw marks enter karein aur dynamic shift difficulty normalisation ke sath safe score check karein!
        </p>
      </div>
      <a 
        href={`/sarkari-rank-predictor?exam=${examKey}`}
        className="hover-glow"
        style={{
          padding: '0.85rem 1.75rem',
          borderRadius: '999px',
          background: 'var(--primary)',
          color: 'white',
          fontWeight: 700,
          fontSize: '0.9rem',
          boxShadow: '0 4px 15px rgba(59, 130, 246, 0.3)',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px'
        }}
      >
        Predict Safe Score Now →
      </a>
    </div>
  );
}

function RecruitmentActionCenter({ postData }) {
  if (!postData) return null;

  const todayStr = new Date().toISOString().split('T')[0];
  
  // Calculate status
  const hasApplyStart = !!postData.dates.applyStart;
  const hasApplyLast = !!postData.dates.applyLast;
  const hasExamDate = !!postData.dates.examDate;
  const hasAdmitCard = !!postData.dates.admitCardDate;
  const hasResult = !!postData.dates.resultDate;

  const isApplyActive = hasApplyLast ? (todayStr <= postData.dates.applyLast) : true;
  const isApplyUpcoming = hasApplyStart ? (todayStr < postData.dates.applyStart) : false;

  let applyStatus = 'Active';
  if (isApplyUpcoming) applyStatus = 'Upcoming';
  else if (!isApplyActive) applyStatus = 'Closed';

  let admitStatus = 'Awaiting';
  if (hasAdmitCard) admitStatus = 'Released';
  else if (hasExamDate && !isApplyActive) admitStatus = 'Releasing Soon';

  let examStatus = 'Announced Soon';
  if (hasExamDate) {
    const isExamPassed = todayStr > postData.dates.examDate;
    examStatus = isExamPassed ? 'Conducted' : postData.dates.examDate;
  }

  let resultStatus = 'Awaited';
  if (hasResult) resultStatus = 'Declared';
  else if (hasExamDate && todayStr > postData.dates.examDate) resultStatus = 'Expected Soon';

  return (
    <div className="recruitment-action-center glass" style={{
      margin: '25px 15px',
      padding: '24px',
      background: 'rgba(15, 23, 42, 0.65)',
      border: '1px solid rgba(59, 130, 246, 0.15)',
      borderRadius: '16px',
      boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.4), inset 0 1px 1px rgba(255,255,255,0.05)',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      {/* HEADER SECTION */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '16px', marginBottom: '20px', gap: '15px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#3b82f6', background: 'rgba(59, 130, 246, 0.15)', padding: '4px 8px', borderRadius: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              ⚡ Quick Summary
            </span>
            {postData.department && (
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#10b981', background: 'rgba(16, 185, 129, 0.1)', padding: '4px 8px', borderRadius: '6px' }}>
                🏫 {postData.department}
              </span>
            )}
          </div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#ffffff', margin: '10px 0 4px 0', textAlign: 'left', lineHeight: 1.3 }}>
            {postData.title}
          </h2>
        </div>

        {/* Timeline Dates summary */}
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
          {postData.dates.applyStart && (
            <div style={{ minWidth: '90px' }}>
              <span style={{ fontSize: '0.72rem', color: '#94a3b8', display: 'block', fontWeight: 600 }}>Start Date</span>
              <strong style={{ fontSize: '0.9rem', color: '#10b981' }}>{postData.dates.applyStart}</strong>
            </div>
          )}
          <div style={{ minWidth: '90px' }}>
            <span style={{ fontSize: '0.72rem', color: '#94a3b8', display: 'block', fontWeight: 600 }}>Apply Last Date</span>
            <strong style={{ fontSize: '0.9rem', color: applyStatus === 'Active' ? '#f59e0b' : applyStatus === 'Upcoming' ? '#3b82f6' : '#ef4444' }}>
              {postData.dates.applyLast || "Check Table"}
            </strong>
          </div>
        </div>
      </div>

      {/* RECRUITMENT PROGRESS FLOW TIMELINE */}
      <div className="recruitment-flow" style={{ marginBottom: '25px', padding: '10px 0', overflowX: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', width: '100%', minWidth: '500px', paddingBottom: '5px' }}>
          {/* Background progress line */}
          <div style={{ position: 'absolute', top: '15px', left: '5%', right: '5%', height: '3px', background: 'rgba(255, 255, 255, 0.08)', zIndex: 1 }} />
          
          {/* Step 1: Notification */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2, flex: 1 }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff', fontSize: '0.85rem', fontWeight: 700, border: '3px solid rgba(15, 23, 42, 0.9)' }}>✓</div>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#ffffff', marginTop: '6px', textAlign: 'center' }}>Notification</span>
            <span style={{ fontSize: '0.65rem', color: '#10b981', fontWeight: 600 }}>Released</span>
          </div>

          {/* Step 2: Apply */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2, flex: 1 }}>
            <div style={{ 
              width: '32px', height: '32px', borderRadius: '50%', 
              background: applyStatus === 'Active' ? '#3b82f6' : applyStatus === 'Closed' ? '#10b981' : '#1e293b', 
              display: 'flex', alignItems: 'center', justifyContent: 'center', 
              color: '#ffffff', fontSize: '0.85rem', fontWeight: 700, 
              border: '3px solid rgba(15, 23, 42, 0.9)',
              boxShadow: applyStatus === 'Active' ? '0 0 15px rgba(59, 130, 246, 0.5)' : 'none'
            }}>
              {applyStatus === 'Closed' ? '✓' : '2'}
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: applyStatus !== 'Upcoming' ? '#ffffff' : '#64748b', marginTop: '6px', textAlign: 'center' }}>Apply Online</span>
            <span style={{ 
              fontSize: '0.65rem', 
              color: applyStatus === 'Active' ? '#60a5fa' : applyStatus === 'Closed' ? '#10b981' : '#64748b',
              fontWeight: 600 
            }}>{applyStatus}</span>
          </div>

          {/* Step 3: Admit Card */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2, flex: 1 }}>
            <div style={{ 
              width: '32px', height: '32px', borderRadius: '50%', 
              background: admitStatus === 'Released' ? '#10b981' : admitStatus === 'Releasing Soon' ? '#f59e0b' : '#1e293b', 
              display: 'flex', alignItems: 'center', justifyContent: 'center', 
              color: '#ffffff', fontSize: '0.85rem', fontWeight: 700, 
              border: '3px solid rgba(15, 23, 42, 0.9)' 
            }}>
              {admitStatus === 'Released' ? '✓' : '3'}
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: admitStatus !== 'Awaiting' ? '#ffffff' : '#64748b', marginTop: '6px', textAlign: 'center' }}>Admit Card</span>
            <span style={{ 
              fontSize: '0.65rem', 
              color: admitStatus === 'Released' ? '#10b981' : admitStatus === 'Releasing Soon' ? '#f59e0b' : '#64748b',
              fontWeight: 600 
            }}>{admitStatus}</span>
          </div>

          {/* Step 4: Exam Date */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2, flex: 1 }}>
            <div style={{ 
              width: '32px', height: '32px', borderRadius: '50%', 
              background: examStatus === 'Conducted' ? '#10b981' : hasExamDate ? '#f59e0b' : '#1e293b', 
              display: 'flex', alignItems: 'center', justifyContent: 'center', 
              color: '#ffffff', fontSize: '0.85rem', fontWeight: 700, 
              border: '3px solid rgba(15, 23, 42, 0.9)' 
            }}>
              {examStatus === 'Conducted' ? '✓' : '4'}
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: hasExamDate ? '#ffffff' : '#64748b', marginTop: '6px', textAlign: 'center' }}>Exam Date</span>
            <span style={{ 
              fontSize: '0.65rem', 
              color: examStatus === 'Conducted' ? '#10b981' : hasExamDate ? '#f59e0b' : '#64748b',
              fontWeight: 600 
            }}>{hasExamDate ? (examStatus === 'Conducted' ? 'Done' : 'Scheduled') : 'Awaiting'}</span>
          </div>

          {/* Step 5: Result */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2, flex: 1 }}>
            <div style={{ 
              width: '32px', height: '32px', borderRadius: '50%', 
              background: resultStatus === 'Declared' ? '#10b981' : resultStatus === 'Expected Soon' ? '#f59e0b' : '#1e293b', 
              display: 'flex', alignItems: 'center', justifyContent: 'center', 
              color: '#ffffff', fontSize: '0.85rem', fontWeight: 700, 
              border: '3px solid rgba(15, 23, 42, 0.9)' 
            }}>
              {resultStatus === 'Declared' ? '✓' : '5'}
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: resultStatus !== 'Awaited' ? '#ffffff' : '#64748b', marginTop: '6px', textAlign: 'center' }}>Result</span>
            <span style={{ 
              fontSize: '0.65rem', 
              color: resultStatus === 'Declared' ? '#10b981' : resultStatus === 'Expected Soon' ? '#f59e0b' : '#64748b',
              fontWeight: 600 
            }}>{resultStatus}</span>
          </div>
        </div>
      </div>

      {/* ACTION DASHBOARD GRID */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
        {/* Box 1: Apply Info */}
        <div style={{ 
          background: 'rgba(255, 255, 255, 0.02)', 
          border: '1px solid rgba(255, 255, 255, 0.05)', 
          padding: '18px', 
          borderRadius: '12px', 
          display: 'flex', 
          flexDirection: 'column', 
          justifyContent: 'space-between',
          transition: 'transform 0.2s',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
        }} className="hover-glow-card">
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <h3 style={{ fontSize: '0.92rem', fontWeight: 800, color: '#e2e8f0', margin: 0 }}>📋 Apply Online</h3>
              <span style={{ 
                fontSize: '0.68rem', 
                fontWeight: 800, 
                padding: '3px 8px', 
                borderRadius: '4px', 
                background: applyStatus === 'Active' ? 'rgba(16, 185, 129, 0.15)' : applyStatus === 'Upcoming' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(239, 68, 68, 0.15)', 
                color: applyStatus === 'Active' ? '#34d399' : applyStatus === 'Upcoming' ? '#60a5fa' : '#f87171',
                letterSpacing: '0.05em'
              }}>
                {applyStatus.toUpperCase()}
              </span>
            </div>
            <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: '0 0 16px 0', lineHeight: 1.4, textAlign: 'left' }}>
              {applyStatus === 'Active' 
                ? `Online apply link active hai. Last date: ${postData.dates.applyLast || "check table"}. Server down se bachne ke liye jaldi fill karein.`
                : applyStatus === 'Upcoming' 
                  ? `Application form ${postData.dates.applyStart || "soon"} se start hoga. Apne documents ready rakhein.`
                  : "Is recruitment ka application form submit karne ki date nikal chuki hai."}
            </p>
          </div>
          {postData.links.applyOnline && applyStatus === 'Active' ? (
            <a href={postData.links.applyOnline} target="_blank" rel="nofollow noopener" style={{ 
              display: 'block', 
              textAlign: 'center', 
              padding: '12px', 
              background: 'linear-gradient(135deg, #10b981, #059669)', 
              color: 'white', 
              borderRadius: '8px', 
              fontSize: '0.85rem', 
              fontWeight: 800, 
              textDecoration: 'none', 
              boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)',
            }} className="action-btn-pulse">
              Apply Online Karein 🚀
            </a>
          ) : postData.links.applyOnline ? (
            <a href={postData.links.applyOnline} target="_blank" rel="nofollow noopener" style={{ 
              display: 'block', 
              textAlign: 'center', 
              padding: '12px', 
              background: 'rgba(255,255,255,0.05)', 
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#94a3b8', 
              borderRadius: '8px', 
              fontSize: '0.85rem', 
              fontWeight: 700, 
              textDecoration: 'none'
            }}>
              Official Apply Link
            </a>
          ) : (
            <span style={{ display: 'block', textAlign: 'center', padding: '12px', background: 'rgba(255,255,255,0.02)', color: '#64748b', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 700 }}>
              Apply Link Inactive
            </span>
          )}
        </div>

        {/* Box 2: Admit Card */}
        <div style={{ 
          background: 'rgba(255, 255, 255, 0.02)', 
          border: '1px solid rgba(255, 255, 255, 0.05)', 
          padding: '18px', 
          borderRadius: '12px', 
          display: 'flex', 
          flexDirection: 'column', 
          justifyContent: 'space-between',
          transition: 'transform 0.2s',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
        }} className="hover-glow-card">
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <h3 style={{ fontSize: '0.92rem', fontWeight: 800, color: '#e2e8f0', margin: 0 }}>🪪 Admit Card</h3>
              <span style={{ 
                fontSize: '0.68rem', 
                fontWeight: 800, 
                padding: '3px 8px', 
                borderRadius: '4px', 
                background: admitStatus === 'Released' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)', 
                color: admitStatus === 'Released' ? '#34d399' : '#fbbf24',
                letterSpacing: '0.05em'
              }}>
                {admitStatus.toUpperCase()}
              </span>
            </div>
            <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: '0 0 16px 0', lineHeight: 1.4, textAlign: 'left' }}>
              {admitStatus === 'Released' 
                ? "Admit Card release ho chuka hai! Niche link se turant download karein."
                : examStatus !== 'Announced Soon'
                  ? `Admit Card exam date (${examStatus}) se 7-10 din pehle release kiya jayega.`
                  : "Application process end hone ke baad, exam schedule release hote hi admit card ka status yahan active hoga."}
            </p>
          </div>
          {postData.links.downloadNotification ? (
            <a href={postData.links.downloadNotification} target="_blank" rel="nofollow noopener" style={{ 
              display: 'block', 
              textAlign: 'center', 
              padding: '12px', 
              background: 'rgba(255, 255, 255, 0.05)', 
              border: '1px solid rgba(255, 255, 255, 0.1)', 
              color: '#e2e8f0', 
              borderRadius: '8px', 
              fontSize: '0.85rem', 
              fontWeight: 800, 
              textDecoration: 'none',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}>
              Download Notification PDF 📄
            </a>
          ) : (
            <span style={{ display: 'block', textAlign: 'center', padding: '12px', background: 'rgba(255,255,255,0.02)', color: '#64748b', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 700 }}>
              Admit Card Awaited
            </span>
          )}
        </div>

        {/* Box 3: Result / Answer Key */}
        <div style={{ 
          background: 'rgba(255, 255, 255, 0.02)', 
          border: '1px solid rgba(255, 255, 255, 0.05)', 
          padding: '18px', 
          borderRadius: '12px', 
          display: 'flex', 
          flexDirection: 'column', 
          justifyContent: 'space-between',
          transition: 'transform 0.2s',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
        }} className="hover-glow-card">
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <h3 style={{ fontSize: '0.92rem', fontWeight: 800, color: '#e2e8f0', margin: 0 }}>🏆 Result & Cut-off</h3>
              <span style={{ 
                fontSize: '0.68rem', 
                fontWeight: 800, 
                padding: '3px 8px', 
                borderRadius: '4px', 
                background: resultStatus === 'Declared' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(148, 163, 184, 0.15)', 
                color: resultStatus === 'Declared' ? '#34d399' : '#94a3b8',
                letterSpacing: '0.05em'
              }}>
                {resultStatus.toUpperCase()}
              </span>
            </div>
            <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: '0 0 16px 0', lineHeight: 1.4, textAlign: 'left' }}>
              {resultStatus === 'Declared' 
                ? "Exam result and merit list declare ho chuka hai. Niche button se cut-off list check karein."
                : resultStatus === 'Expected Soon'
                  ? "Exam complete ho chuka hai! Official answer key and merit cutoff list jald hi update ki jayegi."
                  : "Exam conduct hone ke baad official answer key aur marks normalisation details ke sath result link link active kiya jayega."}
            </p>
          </div>
          <a href={`/sarkari-rank-predictor?exam=${getExamParamFromTitle(postData.title)}`} style={{ 
            display: 'block', 
            textAlign: 'center', 
            padding: '12px', 
            background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(37, 99, 235, 0.05))', 
            border: '1px solid rgba(59, 130, 246, 0.25)', 
            color: '#60a5fa', 
            borderRadius: '8px', 
            fontSize: '0.85rem', 
            fontWeight: 800, 
            textDecoration: 'none'
          }}>
            Check Safe Score & Rank 📊
          </a>
        </div>
      </div>
    </div>
  );
}

function renderBodyWithInlineWidgets(htmlBody, title, postData, className = "scraped-tables") {
  if (!htmlBody) return null;

  // Split tokens list
  const tokens = [
    { token: '###WIDGET_COUNTDOWN###', getWidget: (key) => <ExamCountdownWidget key={key} title={title} postData={postData} /> },
    { token: '###WIDGET_FEE###', getWidget: (key) => <FeeCalculatorWidget key={key} title={title} postData={postData} /> },
    { token: '###WIDGET_AGE###', getWidget: (key) => <AgeCalculatorWidget key={key} title={title} postData={postData} /> },
    { token: 'token: ###WIDGET_ELIGIBILITY###', getWidget: (key) => <EligibilityCheckerWidget key={key} title={title} postData={postData} /> },
    { token: '###WIDGET_ELIGIBILITY###', getWidget: (key) => <EligibilityCheckerWidget key={key} title={title} postData={postData} /> },
    { token: '###WIDGET_SALARY###', getWidget: (key) => <SalaryCalculatorWidget key={key} title={title} postData={postData} /> }
  ];

  // We will split the HTML recursively by tokens and construct an array of React elements
  let elements = [htmlBody];

  tokens.forEach(({ token, getWidget }) => {
    const newElements = [];
    elements.forEach(part => {
      if (typeof part === 'string') {
        if (part.includes(token)) {
          const splitParts = part.split(token);
          for (let i = 0; i < splitParts.length; i++) {
            if (splitParts[i]) {
              newElements.push(splitParts[i]);
            }
            if (i < splitParts.length - 1) {
              const uniqueKey = `widget-${token}-${i}`;
              newElements.push(getWidget(uniqueKey));
            }
          }
        } else {
          newElements.push(part);
        }
      } else {
        newElements.push(part);
      }
    });
    elements = newElements;
  });

  return (
    <div className={className}>
      {elements.map((el, idx) => {
        if (typeof el === 'string') {
          return <div key={idx} dangerouslySetInnerHTML={{ __html: el }} style={{ display: 'contents' }} />;
        }
        return el;
      })}
    </div>
  );
}



export async function generateMetadata({ params }) {
  const { slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug).trim().toLowerCase().replace(/\s+/g, '-');
  try {
    const post = getLocalPost(slug);
    if (post) {
      const cleanSlug = slug.replace(/^\/+/, '').replace(/\/+$/, '');
      const titleFromSlug = post.title || slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      const shareImage = 'https://sarkariresultcorner.com/og-image.jpg';

      return {
        title: `${titleFromSlug} - SarkariResultCorner | Vacancy, Eligibility & Result Details`,
        description: post.description || `Sarkari Result Corner: Get latest ${titleFromSlug} updates, vacancy details, eligibility, and direct application links. Verified government job portal 2026.`,
        keywords: post.keywords || `${titleFromSlug}, Sarkari Result, Govt Jobs 2026, ${titleFromSlug} Notification, Eligibility, Exam Date`,
        alternates: {
          canonical: `https://sarkariresultcorner.com/${cleanSlug}`,
        },
        openGraph: {
          title: `${titleFromSlug} - SarkariResultCorner | Vacancy, Eligibility & Result Details`,
          description: post.description || `Sarkari Result Corner: Get latest ${titleFromSlug} updates, vacancy details, eligibility, and direct application links.`,
          url: `https://sarkariresultcorner.com/${cleanSlug}`,
          type: 'article',
          siteName: 'SarkariResultCorner',
          images: [{ url: shareImage, width: 1200, height: 630 }],
        },
        twitter: {
          card: 'summary_large_image',
          title: `${titleFromSlug} - SarkariResultCorner | Vacancy, Eligibility & Result Details`,
          description: post.description || `Sarkari Result Corner: Get latest ${titleFromSlug} updates, vacancy details, eligibility, and direct application links.`,
          images: [shareImage],
        }
      };
    }
  } catch (e) {
    console.error('[METADATA ERROR] Failed to generate local metadata:', e);
  }

  const cleanSlug = typeof slug === 'string' ? slug.replace(/^\/+/, '').replace(/\/+$/, '') : '';
  return { 
    title: 'Notification Details - SarkariResultCorner | Latest Govt Jobs',
    alternates: {
      canonical: `https://sarkariresultcorner.com/${cleanSlug}`,
    }
  };
}

// Helper to intelligently analyze and tag table content based on word density
function enhanceScrapedHtml(html, inlineLink, allLinks, trendingLinks, mainImageUrl, title, disableWidgets = false) {
  if (!html) return html;
  try {
    const $ = cheerio.load(html, null, false); // Load as fragment

    // Inject centered main image after the first paragraph (if mainImageUrl is provided)
    if (mainImageUrl) {
      const imgHtml = `
        <div class="in-post-thumbnail" style="text-align: center; margin: 25px auto; width: 100%; max-width: 800px; padding: 0 15px;">
          <img 
            src="${mainImageUrl}" 
            alt="${title || 'Post Image'}" 
            style="max-width: 100%; height: auto; border-radius: 12px; border: 1px solid var(--border); box-shadow: var(--shadow-sm); display: inline-block;"
          />
        </div>
      `;
      const firstP = $('p').first();
      if (firstP.length > 0) {
        firstP.after(imgHtml);
      } else {
        $.root().prepend(imgHtml);
      }
    }

    // 0. Convert any scraped <h1> tags to <h2> to avoid multiple H1 tags on the page (SEO Best Practice)
    $('h1').each((_, el) => {
      const $el = $(el);
      const attrs = $el.attr() || {};
      const $h2 = $('<h2></h2>').html($el.html());
      for (const [key, val] of Object.entries(attrs)) {
        $h2.attr(key, val);
      }
      $el.replaceWith($h2);
    });

    // 1. Dynamic Contextual Keyword Linking (AdSense-Safe)
    const keywordMap = [
      { words: ['sarkari result', 'sarakari result', 'sarkariresult', 'sarakariresult'], link: '/' },
      { words: ['latest jobs'], link: '/latest-jobs' },
      { words: ['admit card'], link: '/admit-cards' },
      { words: ['result 2026'], link: '/sarkari-result-2026' }
    ];

    // Only link the very top recruitment boards to keep it clean
    const trendingTerms = ['ssc', 'upsc', 'railway', 'bank', 'navy', 'army'];
    if (allLinks && allLinks.length > 0) {
      trendingTerms.forEach(term => {
        const matchingPost = allLinks.find(p => p.title.toLowerCase().includes(term));
        if (matchingPost) keywordMap.push({ words: [term], link: matchingPost.link });
      });
    }

    $('p, td, .sarkari-short-info').each((_, container) => {
      // Create a set to track which keywords we've already linked in this specific container
      const linkedInThisBlock = new Set();

      $(container).contents().each((_, node) => {
        if (node.nodeType === 3) { // Text node
          let text = $(node).text();
          let replaced = false;

          // Sort keywordMap by word length (descending) to match "Sarkari Result" before "Result"
          const sortedMap = [...keywordMap].sort((a, b) => b.words[0].length - a.words[0].length);

          sortedMap.forEach(kw => {
            kw.words.forEach(word => {
              if (linkedInThisBlock.has(kw.link)) return; // Already linked this category in this block

              const regex = new RegExp(`\\b(${word})\\b`, 'i'); // Non-global: only first match

              // Verify we aren't already inside a link or heading
              const $parent = $(node).parent();
              const isInsideForbidden = $parent.closest('a, h1, h2, h3, h4, h5, h6, script, style').length > 0;

              if (!isInsideForbidden && text.match(regex)) {
                text = text.replace(regex, `<a href="${kw.link}" class="contextual-link">$1</a>`);
                replaced = true;
                linkedInThisBlock.add(kw.link); // Mark as linked
              }
            });
          });

          if (replaced) $(node).replaceWith(text);
        }
      });
    });

    // 0. Inject Inline Suggestion after the first table if provided
    if (inlineLink && inlineLink.length > 0) {
      const item = inlineLink[0];
      const suggestionHtml = `
        <div class="related-links-box">
          <h3 class="related-title">
            <span class="icon">📌</span> May Have You Like To This Jobs Also:
          </h3>
          <div class="links-grid">
            <a href="${item.link}" class="related-link-item">
              <span class="arrow">»</span>
              <span class="text">${item.title}</span>
            </a>
          </div>
        </div>
      `;

      const firstTable = $('.table-wrapper').first();
      if (firstTable.length > 0) {
        firstTable.after(suggestionHtml);
      } else {
        // Fallback if no table wrapper exists
        $('table').first().after(suggestionHtml);
      }
    }

    // 1. Remove common WordPress blocks and specific classes for related/latest posts
    $('.wp-block-latest-posts, .related-posts, .wp-block-latest-posts__list, .sharedaddy, .author-box').remove();

    // 2. Remove any headings or sections that contain "Latest Posts", "Related Posts", or social CTAs (Safe Removal)
    $('h2, h3, h4, p, div, strong, td, th, a').each((_, el) => {
      const text = $(el).text().trim().toLowerCase();
      const unwantedKeywords = [
        'latest posts',
        'related posts',
        'you may also like',
        'join our whatsapp channel',
        'join our telegram channel',
        'follow now'
      ];

      if (unwantedKeywords.some(keyword => text.includes(keyword))) {
        // NEVER remove table or elements inside a table cell
        if ($(el).closest('td, th, table').length > 0) {
          return; // Skip table cells entirely to preserve important dates, fees, and links
        }
        
        const $table = $(el).closest('table');
        if ($table.length > 0) $table.remove();
        else {
          const $container = $(el).closest('div, section, aside, ul, p');
          if ($container.length > 0) $container.remove();
          else $(el).remove();
        }
      }
    });

    // 3. TRANSFORM faq-data to structured format if it's just paragraphs
    $('.faq-data').each((_, faqDiv) => {
      const $faqDiv = $(faqDiv);
      
      // If the FAQ section already contains details tags, it is a modern interactive accordion. Skip transformation!
      if ($faqDiv.find('details').length > 0) {
        return;
      }

      const paragraphs = $faqDiv.find('p');
      let newHtml = '';
      let currentItem = null;

      paragraphs.each((_, p) => {
        const $p = $(p);
        const text = $p.text().trim();
        if (!text) return;

        if (text.match(/^(Question|Q):/i)) {
          if (currentItem) newHtml += currentItem + '</div>';
          currentItem = `<div class="faq-item"><h4 class="faq-question">${text.replace(/^(Question|Q):\s*/i, '')}</h4>`;
        } else if (text.match(/^(Answer|A):/i)) {
          if (currentItem) {
            currentItem += `<p class="faq-answer">${text.replace(/^(Answer|A):\s*/i, '')}</p>`;
          }
        } else if (currentItem) {
          currentItem += `<p class="faq-answer">${text}</p>`;
        }
      });

      if (currentItem) newHtml += currentItem + '</div>';
      if (newHtml) {
        $faqDiv.html(newHtml);
        $faqDiv.attr('style', ''); // Clear all forced inline styles
        $faqDiv.addClass('is-structured');
      }
    });

    // 4. SPECIAL FIX FOR "Important Question" and Q/A sections (Symmetry & Flattening)
    $('h2, h3, h4, div, strong, span').each((_, el) => {
      const $el = $(el);
      const text = $el.text().trim().toLowerCase();

      // Don't apply this centering logic to structured faq-data
      if ($el.hasClass('faq-data') || $el.closest('.faq-data').length > 0) return;

      // Target headings and specific Q&A markers
      if (text.includes('important question') || text.includes('faq') || text.match(/question:|answer:/i)) {
        // Find the block container (div, ul, or the element itself if it's a heading)
        const $block = $el.is('h2, h3, h4') ? $el : $el.closest('div, section, ul');

        if ($block.length > 0) {
          // Apply symmetric centering and flatten indentation only for this block/section
          $block.css({
            'text-align': 'center',
            'width': '100%',
            'margin-left': '0',
            'padding-left': '0'
          });

          // Flatten all children within this specific section to prevent staircase effect
          $block.find('div, p, ul, li, blockquote').css({
            'margin-left': '0',
            'padding-left': '0',
            'text-align': 'center',
            'list-style': 'none' // Remove default bullets to ensure symmetry
          });

          // If it's a heading, ensure it's centered and has no left margin
          if ($el.is('h2, h3, h4')) {
            $el.css({
              'text-align': 'center',
              'margin-left': 'auto',
              'margin-right': 'auto',
              'display': 'block'
            });
          }
        }
      }
    });

    $('tr').each((_, tr) => {
      const $tr = $(tr);
      const cells = $tr.find('td');
      const cellCount = cells.length;
      if (cellCount === 0) return;

      // Calculate word counts for each cell
      const wordCounts = cells.map((_, cell) => {
        const text = $(cell).text().trim();
        return text ? text.split(/\s+/).filter(w => w.length > 0).length : 0;
      }).get();

      const totalWords = wordCounts.reduce((a, b) => a + b, 0);
      const maxWords = Math.max(...wordCounts);

      // Tag the row with its cell count for CSS targeting
      $tr.addClass(`cell-count-${cellCount}`);

      cells.each((i, cell) => {
        const words = wordCounts[i];

        // Logic for "Heavy Content":
        // 1. If more than 25 words (roughly 2-3 lines)
        // 2. If it's significantly larger than the other cells in the same row
        const isSignificantlyLarger = cellCount > 1 && words > (totalWords - words) * 1.5 && words > 10;

        if (words > 25 || isSignificantlyLarger) {
          $(cell).addClass('content-heavy');
          $tr.addClass('has-heavy-content');
        }
      });
    });

    // 5. Inject "Plan B Alternatives" right before the FAQ section if trendingLinks is provided
    if (trendingLinks && trendingLinks.length > 0) {
      const planBLinks = trendingLinks.slice(0, 4);
      let planBHtml = `
        <div class="sarkari-planb-card" style="margin: 30px 0;">
          <h3 class="sarkari-planb-title"><span style="font-size: 1.2rem; margin-right: 5px;">🚀</span> Agar Select Na Hue toh Plan B?</h3>
          <p class="sarkari-planb-desc">
            Sarkari Result ki race me kabhi bhi sirf 1 vacancy ke bharose na baithein! Agar isme targeted score nahi banta, toh niche diye gaye <strong>Alternate Jobs</strong> ka syllabus lagbhag same hai, inki details zaroor check karein:
          </p>
          <div class="sarkari-planb-grid">
      `;

      planBLinks.forEach(item => {
        const cleanTitle = item.title.split(' - ')[0];
        planBHtml += `
          <a href="${item.link}" class="sarkari-planb-item">
            <span>🚀</span>
            <span style="overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; text-align: left;">${cleanTitle}</span>
          </a>
        `;
      });

      planBHtml += `
          </div>
        </div>
      `;

      // Find the FAQ section container (.faq-data, or h3:contains("FAQ"), etc.)
      const faqSection = $('.faq-data, h3:contains("FAQ"), h3:contains("Frequently Asked Questions"), h2:contains("FAQ"), .visible-faq-section').first();
      if (faqSection.length > 0) {
        faqSection.before(planBHtml);
      } else {
        // Fallback: Append before the last child or after the last table
        const lastTable = $('table').last().closest('.table-wrapper');
        if (lastTable.length > 0) {
          lastTable.after(planBHtml);
        } else {
          $.root().append(planBHtml);
        }
      }
    }

    const injectedTokens = new Set();
    const allTokensList = [
      '###WIDGET_COUNTDOWN###',
      '###WIDGET_FEE###',
      '###WIDGET_AGE###',
      '###WIDGET_ELIGIBILITY###',
      '###WIDGET_SALARY###'
    ];
    allTokensList.forEach(t => {
      if (html.includes(t)) {
        injectedTokens.add(t);
      }
    });

    const injectTokenAfterSection = (keyword, token) => {
      if (injectedTokens.has(token)) return true;

      const header = $('h2, h3, h4, h5, h6, strong, p').filter((_, el) => {
        const text = $(el).text().toLowerCase();
        return text.includes(keyword) && !$(el).closest('table').length;
      }).first();

      if (header.length > 0) {
        let next = header.next();
        if (next.length === 0) {
          next = header.parent().next();
        }
        if (next.is('table, ul, ol, div') || next.hasClass('table-wrapper')) {
          next.after(token);
        } else {
          header.after(token);
        }
        injectedTokens.add(token);
        return true;
      }
      return false;
    };

    const injectTokenBeforeSection = (keyword, token) => {
      if (injectedTokens.has(token)) return true;

      const header = $('h2, h3, h4, h5, h6, strong').filter((_, el) => {
        const text = $(el).text().toLowerCase();
        return text.includes(keyword) && !$(el).closest('table').length;
      }).first();

      if (header.length > 0) {
        header.before(token);
        injectedTokens.add(token);
        return true;
      }
      return false;
    };

    if (!disableWidgets) {
      // 1. Countdown Widget: Inject after first paragraph of Hinglish guide or first paragraph generally
      if (!injectedTokens.has('###WIDGET_COUNTDOWN###')) {
        const firstSeoP = $('.sarkari-seo-section p').first();
        if (firstSeoP.length > 0) {
          firstSeoP.after('###WIDGET_COUNTDOWN###');
          injectedTokens.add('###WIDGET_COUNTDOWN###');
        } else {
          const firstAnyP = $('p').first();
          if (firstAnyP.length > 0 && !firstAnyP.closest('table').length) {
            firstAnyP.after('###WIDGET_COUNTDOWN###');
            injectedTokens.add('###WIDGET_COUNTDOWN###');
          } else {
            injectTokenAfterSection('important dates', '###WIDGET_COUNTDOWN###');
          }
        }
      }

      // 2. Fee Calculator Widget
      injectTokenAfterSection('bachat tip', '###WIDGET_FEE###');
      injectTokenAfterSection('paise kaise bachayein', '###WIDGET_FEE###');
      injectTokenAfterSection('form kaise bharein', '###WIDGET_FEE###');
      injectTokenAfterSection('application fee', '###WIDGET_FEE###');

      // 3. Age Calculator Widget
      injectTokenAfterSection('age limit', '###WIDGET_AGE###');
      injectTokenAfterSection('age relaxation', '###WIDGET_AGE###');
      injectTokenAfterSection('umr limit', '###WIDGET_AGE###');
      injectTokenAfterSection('umr', '###WIDGET_AGE###');
      injectTokenAfterSection('form kaise bharein', '###WIDGET_AGE###');
      injectTokenAfterSection('eligibility', '###WIDGET_AGE###');

      // 4. Eligibility Checker Widget
      injectTokenAfterSection('selection process', '###WIDGET_ELIGIBILITY###');
      injectTokenAfterSection('exam pattern', '###WIDGET_ELIGIBILITY###');
      injectTokenAfterSection('chayan prakriya', '###WIDGET_ELIGIBILITY###');
      injectTokenAfterSection('yogyata', '###WIDGET_ELIGIBILITY###');
      injectTokenAfterSection('qualification', '###WIDGET_ELIGIBILITY###');
      injectTokenAfterSection('eligibility', '###WIDGET_ELIGIBILITY###');
      injectTokenAfterSection('vacancy details', '###WIDGET_ELIGIBILITY###');

      // 5. Salary Calculator Widget
      injectTokenAfterSection('salary', '###WIDGET_SALARY###');
      injectTokenAfterSection('vetan', '###WIDGET_SALARY###');
      injectTokenAfterSection('pay scale', '###WIDGET_SALARY###');
      injectTokenAfterSection('pay commission', '###WIDGET_SALARY###');
      injectTokenAfterSection('selection process', '###WIDGET_SALARY###');
    }

    let finalHtml = $.html();

    if (!disableWidgets) {
      const allTokens = [
        '###WIDGET_COUNTDOWN###',
        '###WIDGET_FEE###',
        '###WIDGET_AGE###',
        '###WIDGET_ELIGIBILITY###',
        '###WIDGET_SALARY###'
      ];

      allTokens.forEach(token => {
        if (!injectedTokens.has(token)) {
          finalHtml += `\n${token}\n`;
        }
      });
    }

    return finalHtml;
  } catch (e) {
    console.error("Error enhancing HTML:", e);
    return html;
  }
}

export default async function PostPage({ params }) {
  await connection();
  const { slug: rawSlug } = await params
  // Normalize slug: Remove %20 and spaces, convert to hyphens for matching source site
  const slug = decodeURIComponent(rawSlug).trim().toLowerCase().replace(/\s+/g, '-');

  // Prevent catching admin routes if for some reason they fall through
  if (slug === 'adminpost' || slug === 'admin') {
    return null; // Or you could return notFound() if you want to be stricter
  }

  // 1. TRY TO FETCH FROM LOCAL POSTS (Priority 1)
  let post = getLocalPost(slug);

  // 2. FALLBACK TO SCRAPED DATA (Cached) - Temporarily disabled for AdSense Review
  // if (!post) {
  //   const { getSlugScrapedData } = await import('../../../lib/data-fetcher');
  //   post = await getSlugScrapedData(slug);
  // }

  // 3. FETCH HOMEPAGE DATA FOR INTERNAL LINKING (AdSense Recommendation)
  const { getScrapedData } = await import('../../../lib/data-fetcher');
  const homepageData = await getScrapedData();
  // Flatten and filter current slug
  const allLinks = (homepageData || []).flatMap(cat => cat.items || []);
  const availableLinks = allLinks.filter(item => item.link && !item.link.includes(slug));

  // 1 high-impact link for the middle of the post
  const inlineLink = availableLinks.sort(() => 0.5 - Math.random()).slice(0, 1);
  // 8 trending links for the bottom
  const trendingLinks = availableLinks.sort(() => 0.5 - Math.random()).slice(0, 8);

  if (!post) {
    notFound();
  }

  // Parse rawPostJson if present
  if (post.rawPostJson) {
    try {
      const parsed = JSON.parse(post.rawPostJson.trim());
      if (parsed.postName) {
        post.title = parsed.postName;
      }
      if (parsed.contentHtml) {
        post.htmlBody = parsed.contentHtml;
      }
      if (parsed.toolkit) {
        post.toolkit = parsed.toolkit;
      }
    } catch (e) {
      console.error("Failed to parse rawPostJson in PostPage:", e);
    }
  }

  let mainImageUrl = null;
  if (post.mainImage) {
    mainImageUrl = typeof post.mainImage === 'string' ? post.mainImage : null;
  }

  // Parse HTML tables dynamically into structured postData
  const postData = parsePostData(post.htmlBody, post.title);

  // Merge explicitly defined fields from the local JSON post if available
  if (post.startDate) postData.dates.applyStart = post.startDate;
  if (post.lastDate) postData.dates.applyLast = post.lastDate;
  if (post.department) postData.department = post.department;
  
  if (post.fees) {
    postData.fees = { ...postData.fees, ...post.fees };
  }
  if (post.age) {
    postData.age = { ...postData.age, ...post.age };
  }
  if (post.salary) {
    postData.salary = { ...postData.salary, ...post.salary };
  }
  if (post.links) {
    postData.links = { ...postData.links, ...post.links };
  }
  if (post.education) {
    postData.education = { ...postData.education, ...post.education };
  }

  // Merge any fields from post.toolkit if they exist (they might come from Gemini)
  if (post.toolkit) {
    if (post.toolkit.startDate) postData.dates.applyStart = post.toolkit.startDate;
    if (post.toolkit.lastDate) postData.dates.applyLast = post.toolkit.lastDate;
    if (post.toolkit.department) postData.department = post.toolkit.department;
    if (post.toolkit.qualifications && Array.isArray(post.toolkit.qualifications)) {
      postData.education.required = post.toolkit.qualifications[0] || '10th Pass';
    }
  }

  // Transform HTML body to add smart layout classes and inject internal links
  if (post.htmlBody) {
    post.htmlBody = enhanceScrapedHtml(post.htmlBody, inlineLink, allLinks, trendingLinks, mainImageUrl, post.title, post.disableWidgets || post.disableTools || post.disable_widgets || post.disable_tools);
  }

  return <LocalPostUI post={post} slug={slug} inlineLink={inlineLink} trendingLinks={trendingLinks} postData={postData} />;
}

// ==========================================
// 1. UI FOR LOCAL JSON POSTS
// ==========================================
function LocalPostUI({ post, slug, inlineLink, trendingLinks, postData }) {
  const publishedAt = post.publishedAt || post._createdAt || new Date().toISOString();
  const modifiedAt = post._updatedAt || publishedAt;
  const authorName = post.author || 'TeamSRC';
  const pageUrl = `https://sarkariresultcorner.com/${slug}`;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "headline": post.title,
    "name": post.title,
    "description": post.description || `Get the latest updates, vacancy details, eligibility, and application links for ${post.title}.`,
    "image": post.mainImage ? [post.mainImage] : ["https://sarkariresultcorner.com/og-image.jpg"],
    "datePublished": publishedAt,
    "dateModified": modifiedAt,
    "author": {
      "@type": "Person",
      "name": authorName,
      "worksFor": { "@type": "Organization", "name": "SarkariResultCorner", "url": "https://sarkariresultcorner.com" }
    },
    "publisher": {
      "@type": "Organization",
      "name": "SarkariResultCorner",
      "logo": { "@type": "ImageObject", "url": "https://sarkariresultcorner.com/og-image.jpg" }
    },
    "mainEntityOfPage": { "@type": "WebPage", "@id": pageUrl },
    "inLanguage": "en-IN",
    "keywords": post.keywords || "Sarkari Result, Government Jobs, Recruitment 2026, India"
  };

  const jobPostingSchema = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    "title": post.title,
    "description": post.description || `Apply online for ${post.title}. Check eligibility, vacancy details, important dates, and application fee at SarkariResultCorner.com.`,
    "datePosted": publishedAt,
    "validThrough": (() => {
      if (post.lastDate) {
        try {
          return new Date(post.lastDate).toISOString();
        } catch (e) {}
      }
      const d = new Date(publishedAt);
      d.setDate(d.getDate() + 90);
      return d.toISOString();
    })(),
    "hiringOrganization": {
      "@type": "Organization",
      "name": post.department || "Government of India / State Governments",
      "sameAs": "https://india.gov.in"
    },
    "jobLocation": {
      "@type": "Place",
      "address": {
        "@type": "PostalAddress",
        "addressCountry": "IN",
        "addressLocality": "India"
      }
    },
    "employmentType": "FULL_TIME",
    "jobBenefits": "Government job with pension, job security, allowances as per 7th Pay Commission",
    "industry": "Government / Public Sector",
    "occupationalCategory": "Government Jobs",
    "url": pageUrl,
    "directApply": false,
    "applicantLocationRequirements": {
      "@type": "Country",
      "name": "India"
    }
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://sarkariresultcorner.com" },
      { "@type": "ListItem", "position": 2, "name": "Latest Jobs", "item": "https://sarkariresultcorner.com/latest-jobs" },
      { "@type": "ListItem", "position": 3, "name": post.title }
    ]
  };

  return (
    <div className="sarkari-wrapper">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jobPostingSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <div className="sarkari-card">
        {/* Main Header Title Box */}
        <header className="sarkari-title-box" style={{ background: 'var(--primary)' }}>
          <h1>{post.title}</h1>
        </header>

        {/* Navigation Breadcrumbs */}
        <div style={{ textAlign: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)', fontSize: '0.9rem' }}>
          <a href="/" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>Home</a>
          <span style={{ margin: '0 8px', color: 'var(--foreground-soft)' }}>»</span>
          <span style={{ color: 'var(--foreground-muted)' }}>Latest Jobs</span>
          <span style={{ margin: '0 8px', color: 'var(--foreground-soft)' }}>»</span>
          <span style={{ color: 'var(--danger)', fontWeight: 'bold' }}>{post.title}</span>
        </div>

        {/* Short Information Section */}
        {post.description && (
          <div className="sarkari-short-info" style={{ padding: '20px', borderBottom: '1px solid var(--border)', color: 'var(--foreground)' }}>
            <strong>Short Information: </strong>
            <p style={{ display: 'inline', fontSize: '0.9rem', color: 'var(--foreground-muted)' }}>
              {post.description}
            </p>
          </div>
        )}

        {/* Main Content Area (Tables / HTML) */}
        <div className={post.disableWidgets || post.disableTools || post.disable_widgets || post.disable_tools ? "custom-post-content-area" : "sarkari-content-area"} style={{ padding: '0' }}>
          {post.htmlBody && renderBodyWithInlineWidgets(post.htmlBody, post.title, postData, "local-post-tables")}

          {/* Safe Score Predictor Banner CTA */}
          <CutOffCTABanner title={post.title} />

          {/* Verified Comments Discussion Section */}
          <JobComments slug={slug} />

          {/* AdSense Compliance: Bottom Trending Section */}
          <TrendingSection links={trendingLinks} />
        </div>

      </div>
    </div>
  );
}

// ==========================================
// 2. INTERNAL LINKING COMPONENT (AdSense)
// ==========================================
function RelatedLinks({ links }) {
  if (!links || links.length === 0) return null;
  return (
    <div className="related-links-box">
      <h3 className="related-title">
        <span className="icon">📌</span> May Have You Like To This Jobs Also:
      </h3>
      <div className="links-grid">
        {links.map((item, idx) => (
          <a key={idx} href={item.link} className="related-link-item">
            <span className="arrow">»</span>
            <span className="text">{item.title}</span>
          </a>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// 3. BOTTOM TRENDING SECTION (AdSense)
// ==========================================
function TrendingSection({ links }) {
  if (!links || links.length === 0) return null;
  return (
    <div className="trending-section">
      <div className="trending-header">
        <h3 className="trending-title">🔥 Trending Now: Latest Job Updates</h3>
        <p className="trending-subtitle">Check out these recently published government recruitment notifications.</p>
      </div>
      <div className="trending-grid">
        {links.map((item, idx) => (
          <a key={idx} href={item.link} className="trending-item">
            <span className="trending-icon">🚀</span>
            <span className="trending-text">{item.title}</span>
          </a>
        ))}
      </div>
    </div>
  );
}

