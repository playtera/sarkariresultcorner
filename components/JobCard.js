'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Calendar, ChevronRight, MapPin, GraduationCap, Clock, ChevronDown, ChevronUp } from 'lucide-react';

const JobCard = ({ title, date, lastDate, link, isNew, isImportant, isClosed, isPending, states, qualifications, links = [], department, hideMeta = false, sanityExists, socialShare }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const hasLinks = links && links.length > 0;
  const isReallyClosed = isClosed || (lastDate && (lastDate.toLowerCase().includes('closed') || lastDate.toLowerCase().includes('khatam') || lastDate.toLowerCase().includes('over')));

  // 1. Dynamic Department Inference from Title if not provided
  let inferredDepartment = department;
  if (!hideMeta && !inferredDepartment) {
    const t = title.toLowerCase();
    const boards = [
      'upsssc', 'rsmssb', 'uppsc', 'uppolice', 'dsssb', 'drdo', 'isro', 'ibps', 
      'bpsc', 'bssc', 'rpsc', 'mppsc', 'hssc', 'hpsc', 'ppsc', 'ukpsc', 'cgpsc', 
      'gpsc', 'wbpsc', 'kpsc', 'tnpsc', 'apsc', 'mpsc', 'opsc', 'spsc', 'jkpsc',
      'ssc', 'upsc', 'rrb', 'railway', 'navy', 'army', 'airforce', 'iaf', 'sbi', 
      'rbi', 'lic', 'gail', 'ntpc', 'ongc', 'sail', 'bhel', 'hal', 'bel', 'coal india',
      'delhi police', 'police', 'post office', 'postal', 'ugc', 'csir', 'cbse', 'nta'
    ];
    for (const board of boards) {
      if (t.includes(board)) {
        if (board === 'railway') inferredDepartment = 'RRB';
        else if (board === 'postal' || board === 'post office') inferredDepartment = 'POSTS';
        else if (board === 'iaf') inferredDepartment = 'AIRFORCE';
        else inferredDepartment = board.toUpperCase();
        break;
      }
    }
    
    if (!inferredDepartment) {
      const acronymMatch = title.match(/\b([A-Z]{3,})\b/);
      if (acronymMatch) {
        inferredDepartment = acronymMatch[1];
      } else {
        inferredDepartment = 'GOVT';
      }
    }
  }

  // 2. Dynamic State Inference from Title if not provided
  let inferredStates = states;
  if (!hideMeta && (!inferredStates || inferredStates.length === 0)) {
    const t = title.toLowerCase();
    const stateMapping = [
      { key: 'delhi', label: 'Delhi' },
      { key: 'dsssb', label: 'Delhi' },
      { key: 'up ', label: 'Uttar Pradesh (UP)' },
      { key: 'uppolice', label: 'Uttar Pradesh (UP)' },
      { key: 'upsssc', label: 'Uttar Pradesh (UP)' },
      { key: 'uppsc', label: 'Uttar Pradesh (UP)' },
      { key: 'uttar pradesh', label: 'Uttar Pradesh (UP)' },
      { key: 'allahabad', label: 'Uttar Pradesh (UP)' },
      { key: 'bihar', label: 'Bihar' },
      { key: 'bpsc', label: 'Bihar' },
      { key: 'bssc', label: 'Bihar' },
      { key: 'patna', label: 'Bihar' },
      { key: 'rajasthan', label: 'Rajasthan' },
      { key: 'rpsc', label: 'Rajasthan' },
      { key: 'rsmssb', label: 'Rajasthan' },
      { key: 'jaipur', label: 'Rajasthan' },
      { key: 'mp ', label: 'Madhya Pradesh (MP)' },
      { key: 'mppsc', label: 'Madhya Pradesh (MP)' },
      { key: 'vyapam', label: 'Madhya Pradesh (MP)' },
      { key: 'bhopal', label: 'Madhya Pradesh (MP)' },
      { key: 'haryana', label: 'Haryana' },
      { key: 'hssc', label: 'Haryana' },
      { key: 'hpsc', label: 'Haryana' },
      { key: 'punjab', label: 'Punjab' },
      { key: 'ppsc', label: 'Punjab' },
      { key: 'psssb', label: 'Punjab' }
    ];
    
    const matched = [];
    stateMapping.forEach(s => {
      if (t.includes(s.key)) {
        if (!matched.includes(s.label)) matched.push(s.label);
      }
    });
    
    if (matched.length > 0) {
      inferredStates = matched;
    } else {
      const isCentral = t.includes('ssc') || t.includes('rrb') || t.includes('railway') || t.includes('upsc') || t.includes('navy') || t.includes('army') || t.includes('airforce') || t.includes('iaf') || t.includes('ibps') || t.includes('sbi') || t.includes('rbi') || t.includes('lic') || t.includes('cgl') || t.includes('chsl') || t.includes('nta') || t.includes('cuet');
      inferredStates = isCentral ? ['All India'] : ['All India']; // Default to All India for government alerts
    }
  }

  // 3. Dynamic Qualification Inference from Title if not provided
  let inferredQualifications = qualifications;
  if (!hideMeta && (!inferredQualifications || inferredQualifications.length === 0)) {
    const t = title.toLowerCase();
    const matchedQuals = [];
    
    if (t.includes('10th') || t.includes('matric') || t.includes('high school') || t.includes('highschool') || t.includes('mts') || t.includes('peon')) {
      matchedQuals.push('10th Pass');
    }
    if (t.includes('12th') || t.includes('10+2') || t.includes('inter') || t.includes('intermediate') || t.includes('chsl') || t.includes('stenographer')) {
      matchedQuals.push('12th Pass (10+2)');
    }
    if (t.includes('iti')) {
      matchedQuals.push('ITI');
    }
    if (t.includes('diploma') || t.includes('polytechnic')) {
      matchedQuals.push('Diploma');
    }
    if (t.includes('graduate') || t.includes('degree') || t.includes('cgl') || t.includes('ibps') || t.includes('sbi') || t.includes('upsc') || t.includes('officer') || t.includes('inspector') || t.includes('si ') || t.includes('sub inspector')) {
      matchedQuals.push('Graduate');
    }
    if (t.includes('post graduate') || t.includes('pg ') || t.includes('master') || t.includes('ma ') || t.includes('m.sc') || t.includes('mca') || t.includes('mba')) {
      matchedQuals.push('Post Graduate');
    }
    if (t.includes('b.e') || t.includes('b.tech') || t.includes('btech') || t.includes('engineering') || t.includes('engineer')) {
      matchedQuals.push('B.E. / B.Tech');
    }
    
    if (matchedQuals.length === 0) {
      if (t.includes('constable') || t.includes('guard') || t.includes('gd')) {
        matchedQuals.push('10th / 12th Pass');
      } else {
        matchedQuals.push('Graduate / Degree');
      }
    }
    inferredQualifications = matchedQuals;
  }

  const hasMetaData = !hideMeta && ((inferredStates && inferredStates.length > 0) || (inferredQualifications && inferredQualifications.length > 0));

  const cardContent = (
    <>
      {/* Badges Row */}
      <div className="job-card-header" style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center', fontSize: '0.75rem' }}>
        {isNew && !isReallyClosed && <span className="badge badge-new" style={{ background: '#3b82f6', color: 'white', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>New</span>}
        {isImportant && <span className="badge badge-hot" style={{ background: '#ef4444', color: 'white', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>Hot</span>}
        {isPending ? (
          <span className="badge badge-pending" style={{ background: 'rgba(234, 179, 8, 0.1)', color: '#eab308', border: '1px solid rgba(234, 179, 8, 0.2)', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>Coming Soon</span>
        ) : isReallyClosed ? (
          <span className="badge badge-closed" style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '2px 8px', borderRadius: '4px', fontWeight: 700 }}>Closed</span>
        ) : (
          <span className="badge badge-active" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>Active</span>
        )}
        {!hideMeta && inferredDepartment && (
          <span className="badge badge-dept" style={{ background: 'rgba(255, 255, 255, 0.08)', color: '#cbd5e1', border: '1px solid rgba(255, 255, 255, 0.12)', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>
            {inferredDepartment.toUpperCase()}
          </span>
        )}
      </div>
      
      {/* Job Title */}
      <h5 className="job-title" style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f8fafc', margin: '4px 0', lineHeight: '1.4', transition: 'color 0.2s', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        {title}
        {sanityExists && (
          <span className="badge badge-published" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '2px 8px', borderRadius: '4px', fontWeight: 700, fontSize: '0.7rem', display: 'inline-flex', alignItems: 'center', height: '18px', lineHeight: '1' }}>
            ✓ Added
          </span>
        )}
        {socialShare && (
          <span style={{ display: 'inline-flex', gap: '4px', alignItems: 'center' }}>
            {socialShare.youtube && (
              <span title="Shared to YouTube" style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '2px 6px', borderRadius: '4px', fontWeight: 800, fontSize: '0.65rem', display: 'inline-flex', alignItems: 'center', height: '18px', lineHeight: '1' }}>
                YT
              </span>
            )}
            {socialShare.facebook && (
              <span title="Shared to Facebook" style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6', border: '1px solid rgba(59, 130, 246, 0.3)', padding: '2px 6px', borderRadius: '4px', fontWeight: 800, fontSize: '0.65rem', display: 'inline-flex', alignItems: 'center', height: '18px', lineHeight: '1' }}>
                FB
              </span>
            )}
            {socialShare.instagram && (
              <span title="Shared to Instagram" style={{ background: 'rgba(236, 72, 153, 0.15)', color: '#ec4899', border: '1px solid rgba(236, 72, 153, 0.3)', padding: '2px 6px', borderRadius: '4px', fontWeight: 800, fontSize: '0.65rem', display: 'inline-flex', alignItems: 'center', height: '18px', lineHeight: '1' }}>
                IG
              </span>
            )}
          </span>
        )}
      </h5>

      {/* Dynamic Sublinks Badges (Collapsible Grid Panel) */}
      {hasLinks && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%', marginTop: '2px' }} onClick={(e) => e.stopPropagation()}>
          <div 
            style={{ 
              maxHeight: isExpanded ? '500px' : '0px', 
              opacity: isExpanded ? 1 : 0,
              overflow: 'hidden',
              transition: 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
              borderTop: isExpanded ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid transparent',
              paddingTop: isExpanded ? '0.5rem' : '0px',
              marginTop: isExpanded ? '2px' : '0px'
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', width: '100%' }}>
              {links.map((sublink, idx) => (
                <a key={idx} href={sublink.url} target="_blank" rel="noopener noreferrer" className="sublink-btn" onClick={(e) => e.stopPropagation()} style={{
                  background: 'rgba(59, 130, 246, 0.06)',
                  border: '1px solid rgba(59, 130, 246, 0.15)',
                  color: '#60a5fa',
                  padding: '0.25rem 0.5rem',
                  borderRadius: '4px',
                  fontSize: '0.725rem',
                  fontWeight: '600',
                  textDecoration: 'none',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '2px'
                }}>
                  {sublink.text}
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
      
      {/* Dynamic Metadata Block (States & Qualifications) */}
      {hasMetaData && (
        <div className="job-toolkit-meta" style={{ 
          display: 'flex', 
          flexWrap: 'wrap', 
          gap: '12px', 
          padding: '8px 0', 
          borderTop: '1px solid rgba(255, 255, 255, 0.03)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.03)',
          fontSize: '0.8rem', 
          color: '#94a3b8' 
        }}>
          {inferredStates && inferredStates.length > 0 && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <MapPin size={12} style={{ color: '#3b82f6' }} />
              <strong>State:</strong> {inferredStates.join(', ')}
            </span>
          )}
          {inferredQualifications && inferredQualifications.length > 0 && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <GraduationCap size={12} style={{ color: '#10b981' }} />
              <strong>Eligibility:</strong> {inferredQualifications.join(', ')}
            </span>
          )}
        </div>
      )}
      
      {/* Dates Row */}
      <div className="job-dates-row" style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        fontSize: '0.8rem', 
        marginTop: '4px'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          {date && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#64748b' }}>
              <Calendar size={12} />
              <span>Start: {date}</span>
            </span>
          )}
          {lastDate && (
            <span className="last-date" style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '4px', 
              color: isReallyClosed ? '#f87171' : '#10b981', 
              fontWeight: isReallyClosed ? 700 : 500 
            }}>
              <Clock size={12} />
              <span>Last Date: {lastDate}</span>
            </span>
          )}
        </div>
        
        {/* Toggle Indicator Icon in the Bottom Right */}
        {hasLinks ? (
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '4px', 
            color: '#60a5fa', 
            fontSize: '0.75rem', 
            fontWeight: '700',
            background: 'rgba(59, 130, 246, 0.08)',
            padding: '3px 8px',
            borderRadius: '6px',
            border: '1px solid rgba(59, 130, 246, 0.15)',
            transition: 'all 0.2s'
          }}>
            <span>{isExpanded ? 'Hide Links' : `Show Links (${links.length})`}</span>
            {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </div>
        ) : (
          <ChevronRight size={16} style={{ color: '#475569', transition: 'transform 0.2s' }} className="arrow-icon" />
        )}
      </div>
    </>
  );

  if (hasLinks) {
    return (
      <div 
        className={`job-card-item ${isImportant ? 'important' : ''} ${isReallyClosed ? 'closed' : ''} ${isPending ? 'pending' : ''}`} 
        onClick={() => setIsExpanded(!isExpanded)}
        style={{
          background: isReallyClosed 
            ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.04) 0%, rgba(30, 41, 59, 0.55) 100%)' 
            : 'rgba(30, 41, 59, 0.45)',
          border: isExpanded 
            ? '1px solid rgba(59, 130, 246, 0.25)' 
            : isReallyClosed 
              ? '1px solid rgba(239, 68, 68, 0.22)' 
              : '1px solid rgba(255, 255, 255, 0.05)',
          borderRadius: '12px',
          padding: '16px',
          marginBottom: '12px',
          transition: 'all 0.3s ease',
          position: 'relative',
          overflow: 'hidden',
          cursor: 'pointer'
        }}
      >
        {isReallyClosed && (
          <div style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: '4px',
            background: '#ef4444',
            boxShadow: '0 0 8px rgba(239, 68, 68, 0.6)'
          }} />
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {cardContent}
        </div>
      </div>
    );
  }

  return (
    <div className={`job-card-item ${isImportant ? 'important' : ''} ${isReallyClosed ? 'closed' : ''} ${isPending ? 'pending' : ''}`} style={{
      background: isReallyClosed 
        ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.04) 0%, rgba(30, 41, 59, 0.55) 100%)' 
        : 'rgba(30, 41, 59, 0.45)',
      border: isReallyClosed 
        ? '1px solid rgba(239, 68, 68, 0.22)' 
        : '1px solid rgba(255, 255, 255, 0.05)',
      borderRadius: '12px',
      padding: '16px',
      marginBottom: '12px',
      transition: 'all 0.3s ease',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {isReallyClosed && (
        <div style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: '4px',
          background: '#ef4444',
          boxShadow: '0 0 8px rgba(239, 68, 68, 0.6)'
        }} />
      )}
      <Link href={link} className="job-card-link" style={{ display: 'flex', flexDirection: 'column', gap: '8px', textDecoration: 'none' }}>
        {cardContent}
      </Link>
    </div>
  );
};

export default JobCard;
