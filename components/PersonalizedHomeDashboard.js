'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { User, ShieldCheck, MapPin, GraduationCap, Calendar, Sliders, ChevronDown, Check, RefreshCw, Sparkles, Filter, X, Briefcase } from 'lucide-react';
import CategoryList from '@/components/CategoryList';
import styles from './HomeDashboard.module.css';

const STATES = ['All India', 'Delhi', 'Uttar Pradesh (UP)', 'Bihar', 'Rajasthan', 'Madhya Pradesh (MP)', 'Haryana', 'Punjab', 'Jharkhand', 'Uttarakhand', 'Chhattisgarh', 'West Bengal'];
const QUALIFICATIONS = ['10th Pass', '12th Pass (10+2)', 'Graduate', 'Post Graduate', 'B.E. / B.Tech', 'Diploma', 'ITI'];
const CATEGORIES = ['General (UR)', 'OBC', 'SC', 'ST', 'EWS'];
const DEPARTMENTS = ['All Departments', 'SSC', 'Railway (RRB)', 'UPSC', 'Banking (IBPS/SBI)', 'Defense (Navy/Army/Airforce)', 'State Police', 'Teaching / Education', 'Other'];

export default function PersonalizedHomeDashboard({ initialData }) {
  const [profile, setProfile] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form States
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [state, setState] = useState('All India');
  const [qualification, setQualification] = useState('Graduate');
  const [category, setCategory] = useState('General (UR)');
  const [department, setDepartment] = useState('All Departments');
  const [dob, setDob] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all'); // 'all' or 'matched'

  // Load Profile from LocalStorage
  useEffect(() => {
    const savedProfile = localStorage.getItem('src_user_profile');
    if (savedProfile) {
      try {
        const parsed = JSON.parse(savedProfile);
        setProfile(parsed);
        setName(parsed.name || '');
        setMobile(parsed.mobile || '');
        setState(parsed.state || 'All India');
        setQualification(parsed.qualification || 'Graduate');
        setCategory(parsed.category || 'General (UR)');
        setDepartment(parsed.department || 'All Departments');
        setDob(parsed.dob || '');
        setActiveTab('matched'); // Default to personalized if logged in!
      } catch (e) {
        console.error("Failed to parse local profile:", e);
      }
    }
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsLoading(true);

    const userProfile = {
      name: name.trim(),
      mobile: mobile.trim() || 'local_user',
      state,
      qualification,
      category,
      department,
      dob
    };

    // Save to LocalStorage instantly
    localStorage.setItem('src_user_profile', JSON.stringify(userProfile));
    setProfile(userProfile);

    // Synchronize to MongoDB Cloud in background if mobile is provided
    if (mobile.trim() && mobile.trim() !== 'local_user') {
      try {
        await fetch('/api/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'sync',
            ...userProfile
          })
        });
      } catch (err) {
        console.warn("Failed to sync profile to cloud database:", err.message);
      }
    }

    setIsLoading(false);
    setIsModalOpen(false);
    setActiveTab('matched');
  };

  const handleLogout = () => {
    localStorage.removeItem('src_user_profile');
    setProfile(null);
    setName('');
    setMobile('');
    setState('All India');
    setQualification('Graduate');
    setCategory('General (UR)');
    setDepartment('All Departments');
    setDob('');
    setActiveTab('all');
  };

  // Helper keyword matcher
  const isJobMatching = (item, userProfile) => {
    if (!userProfile) return true;
    
    // 1. Domicile State Filter
    const userState = userProfile.state;
    let matchesState = true;
    
    if (item.states && item.states.length > 0) {
      matchesState = item.states.includes('All India') || item.states.includes(userState);
    } else {
      // Fallback to title fuzzy match for backward compatibility
      const title = (item.title || '').toLowerCase();
      const st = userState.toLowerCase();
      if (st.includes('all india')) {
        matchesState = true;
      } else {
        const stateKeywords = {
          'delhi': ['delhi', 'dsssb', 'drdo', 'drtc'],
          'uttar pradesh (up)': ['up ', 'upsssc', 'uppsc', 'uttar pradesh', 'allahabad'],
          'bihar': ['bihar', 'bssc', 'bpsc', 'patna'],
          'rajasthan': ['rajasthan', 'rpsc', 'rsmssb', 'jaipur'],
          'madhya pradesh (mp)': ['mp ', 'mppsc', 'vyapam', 'bhopal'],
          'haryana': ['haryana', 'hssc', 'hpsc'],
          'punjab': ['punjab', 'psssb', 'ppsc']
        };
        const cleanStateName = st.replace(/\(up\)|\(mp\)/g, '').trim();
        const keywords = stateKeywords[st] || [cleanStateName];
        
        // Central/National institutions and exams match for everyone
        const isCentralJob = title.includes('ssc') || title.includes('railway') || title.includes('rrb') || title.includes('upsc') || title.includes('navy') || title.includes('army') || title.includes('airforce') || title.includes('ibps') || title.includes('sbi') || title.includes('lic') || title.includes('cgl') || title.includes('chsl');
        matchesState = keywords.some(kw => title.includes(kw)) || isCentralJob;
      }
    }

    // 2. Qualification Filter
    const userQual = userProfile.qualification;
    let matchesQual = true;
    
    if (item.qualifications && item.qualifications.length > 0) {
      matchesQual = item.qualifications.includes(userQual);
    } else {
      // Fallback to title fuzzy match for backward compatibility
      const title = (item.title || '').toLowerCase();
      const q = userQual.toLowerCase();
      if (q.includes('10th')) {
        matchesQual = title.includes('10th') || title.includes('matric') || title.includes('high school') || title.includes('constable') || title.includes('gd');
      } else if (q.includes('12th') || q.includes('10+2') || q.includes('inter')) {
        matchesQual = title.includes('12th') || title.includes('10+2') || title.includes('inter') || title.includes('constable') || title.includes('ssc gd') || title.includes('chsl') || title.includes('stenographer') || title.includes('matric') || title.includes('10th');
      } else {
        // Graduates & higher are eligible for almost everything!
        matchesQual = true;
      }
    }

    // 3. Preferred Department Filter
    const userDept = userProfile.department || 'All Departments';
    let matchesDept = true;
    
    if (userDept !== 'All Departments') {
      const title = (item.title || '').toLowerCase();
      const deptLower = userDept.toLowerCase();
      
      if (deptLower.includes('ssc')) {
        matchesDept = title.includes('ssc') || title.includes('staff selection') || item.department === 'ssc';
      } else if (deptLower.includes('railway') || deptLower.includes('rrb')) {
        matchesDept = title.includes('railway') || title.includes('rrb') || item.department === 'rrb';
      } else if (deptLower.includes('upsc')) {
        matchesDept = title.includes('upsc') || title.includes('union public') || item.department === 'upsc';
      } else if (deptLower.includes('banking') || deptLower.includes('ibps') || deptLower.includes('sbi')) {
        matchesDept = title.includes('bank') || title.includes('ibps') || title.includes('sbi') || title.includes('clerk') || title.includes('po ');
      } else if (deptLower.includes('defense') || deptLower.includes('navy') || deptLower.includes('army')) {
        matchesDept = title.includes('navy') || title.includes('army') || title.includes('airforce') || title.includes('defence') || title.includes('nda') || title.includes('cds');
      } else if (deptLower.includes('police')) {
        matchesDept = title.includes('police') || title.includes('constable') || title.includes(' si ') || title.includes('sub inspector');
      } else if (deptLower.includes('teaching') || deptLower.includes('education')) {
        matchesDept = title.includes('teacher') || title.includes('teaching') || title.includes('school') || title.includes('tgt') || title.includes('pgt') || title.includes('b.ed') || title.includes('d.el.ed');
      } else {
        matchesDept = true;
      }
    }

    return matchesState && matchesQual && matchesDept;
  };

  // Filter Categories & Items based on match criteria
  const processedCategories = useMemo(() => {
    if (!initialData || !Array.isArray(initialData)) return [];
    if (!profile || activeTab === 'all') return initialData;

    return initialData.map(category => {
      const filteredItems = (category.items || []).filter(item => isJobMatching(item, profile));
      return {
        ...category,
        items: filteredItems
      };
    }).filter(cat => cat.items.length > 0);
  }, [initialData, profile, activeTab]);

  // Calculate count of matched jobs
  const matchedJobsCount = useMemo(() => {
    if (!profile || !initialData) return 0;
    let count = 0;
    initialData.forEach(cat => {
      if (cat.items) {
        cat.items.forEach(item => {
          if (isJobMatching(item, profile)) count++;
        });
      }
    });
    return count;
  }, [initialData, profile]);

  const getLinkForCategory = (title) => {
    const t = title.toLowerCase().trim();
    if (t === 'latest jobs') return '/latest-jobs';
    if (t === 'result' || t === 'results') return '/sarkari-result-2026';
    if (t === 'admit card' || t === 'admit cards') return '/admit-cards';
    if (t === 'answer key') return '/answer-key';
    if (t === 'admission') return '/admission';
    return "/" + t.replace(/\s+/g, '-');
  };

  const latestJobs = processedCategories.find(c => c.title === "Latest Jobs");
  const pendingUpdates = processedCategories.find(c => c.title === "Pending Updates (Link Active Soon)");
  const results = processedCategories.find(c => c.title === "Result");
  const admitCards = processedCategories.find(c => c.title === "Admit Card");
  const answerKeys = processedCategories.find(c => c.title === "Answer Key");
  const others = processedCategories.filter(c => 
    c.title !== "Latest Jobs" && 
    c.title !== "Pending Updates (Link Active Soon)" && 
    c.title !== "Result" && 
    c.title !== "Admit Card" && 
    c.title !== "Answer Key"
  );

  return (
    <div className={styles.dashboardWrapper}>
      
      {/* Personalized Greeting Header or Onboarding Callout Banner */}
      {profile ? (
        <div className="card glass" style={{ padding: '1.5rem 2rem', borderRadius: '1.25rem', marginBottom: '2rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem', border: '1px solid rgba(16, 185, 129, 0.2)', background: 'linear-gradient(90deg, rgba(16,185,129,0.03), transparent)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '999px', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShieldCheck size={24} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.2rem', margin: 0, color: 'white', fontWeight: 800 }}>
                Welcome, {profile.name}! 🌟
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--foreground-muted)', display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '2px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><GraduationCap size={14} /> {profile.qualification}</span>
                <span>•</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><MapPin size={14} /> {profile.state}</span>
                <span>•</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Briefcase size={14} /> {profile.department}</span>
                <span>•</span>
                <span style={{ color: 'var(--success)', fontWeight: 'bold' }}>{matchedJobsCount} Relevant Job Alerts Matching Profile</span>
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button 
              onClick={() => setIsModalOpen(true)}
              style={{ padding: '0.6rem 1.2rem', borderRadius: '999px', background: 'rgba(255,255,255,0.05)', color: 'white', fontSize: '0.85rem', fontWeight: 600, border: '1px solid var(--border)' }}
            >
              Edit Profile ⚙
            </button>
            <button 
              onClick={handleLogout}
              style={{ padding: '0.6rem 1.2rem', borderRadius: '999px', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', fontSize: '0.85rem', fontWeight: 600 }}
            >
              Reset/Logout
            </button>
          </div>
        </div>
      ) : (
        <div className="card glass hover-glow" style={{ padding: '2rem', borderRadius: '1.25rem', marginBottom: '2rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem', border: '1px solid rgba(59, 130, 246, 0.2)', background: 'linear-gradient(90deg, rgba(59, 130, 246, 0.05), transparent)' }}>
          <div style={{ flex: '1 1 350px' }}>
            <h3 style={{ fontSize: '1.35rem', margin: 0, color: 'white', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
              🎯 Personalize Homepage: Noise Khatam Karein!
            </h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--foreground-muted)', marginTop: '4px', lineHeight: 1.5 }}>
              Select details (Qualification & State) to instantly filter out irrelevant listings and view only the jobs you can actually apply for!
            </p>
          </div>

          <button 
            onClick={() => setIsModalOpen(true)}
            className="hover-glow"
            style={{ padding: '1rem 2rem', borderRadius: '999px', background: 'var(--primary)', color: 'white', fontSize: '0.95rem', fontWeight: 700, boxShadow: '0 4px 12px rgba(59,130,246,0.3)' }}
          >
            Filter My Feed Now
          </button>
        </div>
      )}

      {/* Toggle View Options (All vs Personalized) */}
      {profile && (
        <div style={{ display: 'flex', gap: '10px', marginBottom: '1.5rem' }}>
          <button 
            onClick={() => setActiveTab('matched')}
            style={{ 
              padding: '0.6rem 1.5rem', 
              borderRadius: '999px', 
              fontWeight: 700,
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              border: activeTab === 'matched' ? '1px solid var(--success)' : '1px solid transparent',
              background: activeTab === 'matched' ? 'rgba(16,185,129,0.1)' : 'rgba(255,255,255,0.02)',
              color: activeTab === 'matched' ? 'var(--success)' : 'var(--foreground-muted)'
            }}
          >
            <Filter size={16} /> My Filtered Feed ({matchedJobsCount} Jobs)
          </button>
          
          <button 
            onClick={() => setActiveTab('all')}
            style={{ 
              padding: '0.6rem 1.5rem', 
              borderRadius: '999px', 
              fontWeight: 700,
              fontSize: '0.9rem',
              border: activeTab === 'all' ? '1px solid var(--primary)' : '1px solid transparent',
              background: activeTab === 'all' ? 'rgba(59,130,246,0.1)' : 'rgba(255,255,255,0.02)',
              color: activeTab === 'all' ? 'var(--primary)' : 'var(--foreground-muted)'
            }}
          >
            All Portal Updates (Standard Grid)
          </button>
        </div>
      )}

      {/* Full-Width Top Section: Latest Jobs */}
      {latestJobs && (
        <div style={{ width: '100%', marginBottom: '2.5rem' }}>
          <CategoryList
            title={latestJobs.title}
            icon={<Sliders size={18} />}
            items={latestJobs.items.slice(0, 8)}
            viewMoreLink={getLinkForCategory(latestJobs.title)}
            color="primary"
            isFullWidth={true}
          />
        </div>
      )}

      {/* Full-Width Top Section: Pending Updates */}
      {pendingUpdates && (
        <div style={{ width: '100%', marginBottom: '2rem' }}>
          <CategoryList
            title={pendingUpdates.title}
            icon={<Sparkles size={18} />}
            items={pendingUpdates.items.slice(0, 8)}
            viewMoreLink={getLinkForCategory(pendingUpdates.title)}
            color="warning"
            isFullWidth={true}
          />
        </div>
      )}

      {/* Bottom Grid display: 3 columns for Admit Card, Answer Key, and Results */}
      <div className={styles.dashboardGrid}>
        {admitCards && (
          <CategoryList
            title={admitCards.title}
            icon={<Sparkles size={18} />}
            items={admitCards.items.slice(0, 8)}
            viewMoreLink={getLinkForCategory(admitCards.title)}
            color="warning"
            hideMeta={true}
          />
        )}
        {answerKeys && (
          <CategoryList
            title={answerKeys.title}
            icon={<Sparkles size={18} />}
            items={answerKeys.items.slice(0, 8)}
            viewMoreLink={getLinkForCategory(answerKeys.title)}
            color="info"
            hideMeta={true}
          />
        )}
        {results && (
          <CategoryList
            title={results.title}
            icon={<Sparkles size={18} />}
            items={results.items.slice(0, 8)}
            viewMoreLink={getLinkForCategory(results.title)}
            color="success"
            hideMeta={true}
          />
        )}
        
        {/* Render any other categories inside the bottom grid */}
        {others.map((category, index) => (
          <CategoryList
            key={index}
            title={category.title}
            icon={<Sparkles size={18} />}
            items={category.items.slice(0, 8)}
            viewMoreLink={getLinkForCategory(category.title)}
            color="primary"
          />
        ))}
      </div>

      {processedCategories.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem 1.5rem', background: 'var(--card)', border: '1px dashed var(--border)', borderRadius: '1rem', marginTop: '1rem' }}>
          <p style={{ color: 'var(--foreground-soft)' }}>
            No jobs match your specific profile parameters right now. Try switching to &quot;All Portal Updates&quot; tab above or adjusting your profile filters!
          </p>
        </div>
      )}

      {/* Beautiful Modal Card for Profile input */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div className="card glass" style={{ width: '100%', maxWidth: '500px', padding: '2.5rem', borderRadius: '1.5rem', border: '1px solid var(--border)', position: 'relative', background: '#0f172a' }}>
            <button 
              onClick={() => setIsModalOpen(false)}
              style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', color: 'var(--foreground-soft)', padding: '0.25rem' }}
            >
              <X size={22} />
            </button>

            <h3 style={{ fontSize: '1.5rem', color: 'white', fontWeight: 800, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              🎯 Personalize Your Feed
            </h3>
 
            <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--foreground-muted)' }}>Enter Name</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  required
                  style={{ width: '100%', padding: '0.85rem', borderRadius: '0.75rem', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', color: 'white', outline: 'none' }}
                />
              </div>
 
              <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--foreground-muted)' }}>Mobile Number (Optional - for cloud sync)</label>
                <input 
                  type="tel" 
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="e.g. 9876543210"
                  style={{ width: '100%', padding: '0.85rem', borderRadius: '0.75rem', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', color: 'white', outline: 'none' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--foreground-muted)' }}>Qualification</label>
                  <select 
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    style={{ width: '100%', padding: '0.85rem', borderRadius: '0.75rem', background: '#16161d', border: '1px solid var(--border)', color: 'white', outline: 'none' }}
                  >
                    {QUALIFICATIONS.map(q => <option key={q} value={q}>{q}</option>)}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--foreground-muted)' }}>Domicile State</label>
                  <select 
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    style={{ width: '100%', padding: '0.85rem', borderRadius: '0.75rem', background: '#16161d', border: '1px solid var(--border)', color: 'white', outline: 'none' }}
                  >
                    {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--foreground-muted)' }}>Category</label>
                  <select 
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    style={{ width: '100%', padding: '0.85rem', borderRadius: '0.75rem', background: '#16161d', border: '1px solid var(--border)', color: 'white', outline: 'none' }}
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--foreground-muted)' }}>Preferred Dept</label>
                  <select 
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    style={{ width: '100%', padding: '0.85rem', borderRadius: '0.75rem', background: '#16161d', border: '1px solid var(--border)', color: 'white', outline: 'none' }}
                  >
                    {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
              </div>

              <button 
                type="submit" 
                className="hover-glow"
                disabled={isLoading}
                style={{ width: '100%', padding: '1rem', borderRadius: '0.75rem', background: 'var(--primary)', color: 'white', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', border: 'none', cursor: 'pointer', marginTop: '0.5rem', boxShadow: '0 4px 15px rgba(59,130,246,0.3)' }}
              >
                {isLoading ? <RefreshCw className={styles.spinner} size={18} /> : <Check size={18} />}
                <span>Save and Filter Feed</span>
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
