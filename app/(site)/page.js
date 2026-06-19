import { Suspense } from 'react';
import PersonalizedHomeDashboard from '@/components/PersonalizedHomeDashboard';
import HomeSEOContent from '@/components/HomeSEOContent';
import { CategorySkeleton } from '@/components/Skeleton';
import { supabaseAdmin } from '@/lib/supabase';
import { getLocalPosts } from '@/lib/posts';
import styles from './page.module.css';
import dashboardStyles from '@/components/HomeDashboard.module.css';

export const metadata = {
  title: 'Sarkari Result Corner 2026 - SarkariResultCorner | Latest Govt Jobs & Results Portal',
  description: 'Sarkari Result Corner 2026: Get live updates on Sarkari Results, Latest Online Forms, Admit Cards, and Answer Keys. India\'s trusted government job portal.',
  keywords: 'Sarkari Result, Sarkari Exam, Sarkari Result Corner, Latest Govt Jobs 2026, Admit Card, Answer Key, Online Form, Recruitment Result',
  openGraph: {
    title: 'Sarkari Result Corner 2026 - SarkariResultCorner | Latest Govt Jobs & Results Portal',
    description: 'Sarkari Result Corner 2026: Get live updates on Sarkari Results, Latest Online Forms, Admit Cards, and Answer Keys. India\'s trusted government job portal.',
    url: 'https://sarkariresultcorner.com',
    type: 'website',
    images: [{ url: 'https://sarkariresultcorner.com/og-image.jpg', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sarkari Result Corner 2026 - SarkariResultCorner | Latest Govt Jobs & Results Portal',
    description: 'Sarkari Result Corner 2026: Get live updates on Sarkari Results, Latest Online Forms, Admit Cards, and Answer Keys. India\'s trusted government job portal.',
    images: ['https://sarkariresultcorner.com/og-image.jpg'],
  },
  alternates: {
    canonical: 'https://sarkariresultcorner.com',
  }
};

function DashboardSkeleton() {
  return (
    <div className={dashboardStyles.dashboardGrid} style={{ marginTop: '2rem', minHeight: '980px' }}>
      {[...Array(6)].map((_, i) => (
        <CategorySkeleton key={i} />
      ))}
    </div>
  );
}

function parseToolkitData(post) {
  let startDate = post.startDate || null;
  let lastDate = post.lastDate || null;
  let states = post.states || [];
  let qualifications = post.qualifications || [];
  
  if (post.rawPostJson) {
    try {
      const data = JSON.parse(post.rawPostJson.trim());
      if (data.toolkit) {
        if (data.toolkit.startDate) startDate = data.toolkit.startDate;
        if (data.toolkit.lastDate) lastDate = data.toolkit.lastDate;
        if (data.toolkit.states && Array.isArray(data.toolkit.states)) states = data.toolkit.states;
        if (data.toolkit.qualifications && Array.isArray(data.toolkit.qualifications)) qualifications = data.toolkit.qualifications;
      }
    } catch (e) {
      console.error("Failed to parse rawPostJson in parseToolkitData on homepage:", e.message);
      const text = post.rawPostJson || "";
      const startMatch = text.match(/startDate["'\s:]+["']?(\d{4}-\d{2}-\d{2})["']?/i) || text.match(/start\s*date["'\s:]+["']?(\d{4}-\d{2}-\d{2})["']?/i);
      if (startMatch) startDate = startMatch[1];
      
      const lastMatch = text.match(/lastDate["'\s:]+["']?(\d{4}-\d{2}-\d{2})["']?/i) || text.match(/last\s*date["'\s:]+["']?(\d{4}-\d{2}-\d{2})["']?/i);
      if (lastMatch) lastDate = lastMatch[1];
    }
  }
  
  if (!startDate && !lastDate && post.toolkitJson) {
    try {
      const data = JSON.parse(post.toolkitJson.trim());
      if (data.startDate) startDate = data.startDate;
      if (data.lastDate) lastDate = data.lastDate;
      if (data.states && Array.isArray(data.states)) states = data.states;
      if (data.qualifications && Array.isArray(data.qualifications)) qualifications = data.qualifications;
    } catch (e) {
      const text = post.toolkitJson;
      const startMatch = text.match(/startDate["'\s:]+(\d{4}-\d{2}-\d{2})/i) || text.match(/start\s*date["'\s:]+(\d{4}-\d{2}-\d{2})/i);
      if (startMatch) startDate = startMatch[1];
      
      const lastMatch = text.match(/lastDate["'\s:]+(\d{4}-\d{2}-\d{2})/i) || text.match(/last\s*date["'\s:]+(\d{4}-\d{2}-\d{2})/i);
      if (lastMatch) lastDate = lastMatch[1];
      
      const stateList = ['All India', 'Delhi', 'Uttar Pradesh (UP)', 'Bihar', 'Rajasthan', 'Madhya Pradesh (MP)', 'Haryana', 'Punjab'];
      const foundStates = [];
      stateList.forEach(s => {
        const regex = new RegExp(s.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'), 'i');
        if (regex.test(text)) {
          foundStates.push(s);
        }
      });
      if (foundStates.length > 0) states = foundStates;
      
      const qualList = ['10th Pass', '12th Pass (10+2)', 'Graduate', 'Post Graduate', 'B.E. / B.Tech', 'Diploma', 'ITI'];
      const foundQuals = [];
      qualList.forEach(q => {
        const regex = new RegExp(q.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'), 'i');
        if (regex.test(text)) {
          foundQuals.push(q);
        }
      });
      if (foundQuals.length > 0) qualifications = foundQuals;
    }
  }
  
  return { startDate, lastDate, states, qualifications };
}

async function HomeDashboardWrapper() {
  // 1. Fetch active recruitment jobs from local JSON files
  let posts = [];
  try {
    posts = getLocalPosts().map(post => ({
      title: post.title,
      slug: post.slug || '',
      category: post.category || '',
      link: "/" + post.slug,
      _createdAt: post._createdAt || post.publishedAt,
      startDate: post.startDate || null,
      lastDate: post.lastDate || null,
      states: post.states || [],
      qualifications: post.qualifications || [],
      toolkitJson: post.toolkitJson || null,
      rawPostJson: post.rawPostJson || null,
      status: post.status || 'published'
    }));
  } catch (e) {
    console.error("Failed to fetch local posts for homepage:", e.message);
  }

  // 2. Fetch live updates dynamically from Supabase database
  let dbResults = [];
  let dbAdmitCards = [];
  let dbAnswerKeys = [];

  try {
    const { data, error } = await supabaseAdmin
      .from('results')
      .select('*')
      .order('date', { ascending: false })
      .limit(8);
    if (!error && data) dbResults = data;
  } catch (err) {
    console.error("Failed to fetch Supabase results for homepage:", err.message);
  }

  try {
    const { data, error } = await supabaseAdmin
      .from('admit_cards')
      .select('*')
      .order('date', { ascending: false })
      .limit(8);
    if (!error && data) dbAdmitCards = data;
  } catch (err) {
    console.error("Failed to fetch Supabase admit cards for homepage:", err.message);
  }

  try {
    const { data, error } = await supabaseAdmin
      .from('answer_keys')
      .select('*')
      .order('date', { ascending: false })
      .limit(8);
    if (!error && data) dbAnswerKeys = data;
  } catch (err) {
    console.error("Failed to fetch Supabase answer keys for homepage:", err.message);
  }
  
  // Group posts by category
  const categories = {
    "Pending Updates (Link Active Soon)": [],
    "Result": [],
    "Admit Card": [],
    "Latest Jobs": [],
    "Answer Key": [],
    "Admission": [],
    "Syllabus": []
  };

  // Map Supabase results
  dbResults.forEach(item => {
    const formattedTime = new Date(item.date).toLocaleTimeString('en-US', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
    const formattedDate = new Date(item.date).toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: 'numeric',
      month: 'short'
    });
    categories["Result"].push({
      title: item.title,
      link: item.link,
      _createdAt: item.created_at || item.date,
      date: `${formattedDate} (${formattedTime})`,
      lastDate: null,
      isClosed: false,
      isPending: item.is_upcoming,
      states: [],
      qualifications: [],
      links: item.links || []
    });
  });

  // Map Supabase admit cards
  dbAdmitCards.forEach(item => {
    const formattedTime = new Date(item.date).toLocaleTimeString('en-US', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
    const formattedDate = new Date(item.date).toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: 'numeric',
      month: 'short'
    });
    categories["Admit Card"].push({
      title: item.title,
      link: item.link,
      _createdAt: item.created_at || item.date,
      date: `${formattedDate} (${formattedTime})`,
      lastDate: null,
      isClosed: false,
      isPending: item.is_upcoming,
      states: [],
      qualifications: [],
      links: item.links || []
    });
  });

  // Map Supabase answer keys
  dbAnswerKeys.forEach(item => {
    const formattedTime = new Date(item.date).toLocaleTimeString('en-US', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
    const formattedDate = new Date(item.date).toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: 'numeric',
      month: 'short'
    });
    categories["Answer Key"].push({
      title: item.title,
      link: item.link,
      _createdAt: item.created_at || item.date,
      date: `${formattedDate} (${formattedTime})`,
      lastDate: null,
      isClosed: false,
      isPending: item.is_upcoming,
      states: [],
      qualifications: [],
      links: item.links || []
    });
  });
  
  posts.forEach(post => {
    let isPending = post.status === 'pending';

    if (post.rawPostJson) {
      try {
        const parsed = JSON.parse(post.rawPostJson.trim());
        if (parsed.postName) post.title = parsed.postName;
        if (parsed.status === 'pending' || parsed.status === 'coming_soon' || parsed.status === 'update_later') {
          isPending = true;
        }
      } catch (e) {
        console.error("Failed to parse rawPostJson postName on homepage:", e.message);
      }
    }
    const titleLower = (post.title || '').toLowerCase();
    const toolkit = parseToolkitData(post);
    
    let displayStartDate = "";
    if (toolkit.startDate) {
      const start = new Date(toolkit.startDate);
      const formattedStart = start.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
      displayStartDate = formattedStart;
    }
    
    let displayLastDate = "";
    let isClosed = false;
    if (toolkit.lastDate) {
      const today = new Date();
      today.setHours(0,0,0,0);
      const limitDate = new Date(toolkit.lastDate);
      limitDate.setHours(0,0,0,0);
      
      const formattedLimitDate = limitDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
      if (today > limitDate) {
        displayLastDate = `${formattedLimitDate} (Closed)`;
        isClosed = true;
      } else {
        const diffTime = Math.abs(limitDate - today);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        displayLastDate = `${formattedLimitDate} (${diffDays} din baqi)`;
      }
    }
    
    const mappedItem = {
      title: post.title,
      link: post.link,
      _createdAt: post._createdAt,
      date: displayStartDate || null,
      lastDate: displayLastDate || null,
      isClosed: isClosed,
      isPending: isPending,
      states: toolkit.states || [],
      qualifications: toolkit.qualifications || []
    };

    if (isPending) {
      categories["Pending Updates (Link Active Soon)"].push(mappedItem);
    } else {
      const getPostCategory = (p) => {
        const cat = (p.category || '').toLowerCase().trim();
        const slugStr = (p.slug || '').toLowerCase().trim();
        const titleStr = (p.title || '').toLowerCase().trim();
        
        if (cat.includes('admit') || cat === 'admit_card' ||
            slugStr.includes('admit') || slugStr.includes('card') || slugStr.includes('hall') || slugStr.includes('ticket') ||
            titleStr.includes('admit card') || titleStr.includes('hall ticket') || titleStr.includes('call letter')) {
          return "Admit Card";
        }
        
        if (cat.includes('answer') || cat === 'answer_key' ||
            slugStr.includes('answer') || slugStr.includes('key') ||
            titleStr.includes('answer key') || titleStr.includes('response sheet')) {
          return "Answer Key";
        }
        
        if (cat.includes('result') || slugStr.includes('result') || titleStr.includes('result')) {
          return "Result";
        }
        
        if (cat.includes('admission') || slugStr.includes('admission') || titleStr.includes('admission')) {
          return "Admission";
        }

        if (cat.includes('syllabus') || slugStr.includes('syllabus') || titleStr.includes('syllabus')) {
          return "Syllabus";
        }
        
        return "Latest Jobs";
      };

      const targetCategory = getPostCategory(post);
      if (categories[targetCategory]) {
        categories[targetCategory].push(mappedItem);
      } else {
        categories["Latest Jobs"].push(mappedItem);
      }
    }
  });
  
  // Format categories dynamically and sort items by date
  const formattedData = Object.entries(categories)
    .map(([title, items]) => ({
      title,
      items: items.sort((a, b) => new Date(b._createdAt) - new Date(a._createdAt))
    }))
    .filter(cat => cat.items.length > 0);

  return <PersonalizedHomeDashboard initialData={formattedData} />;
}

export default function Home() {
  return (
    <div className={styles.homeContainer}>
      <div className={styles.content}>
        <div className="lcp-hero">
          <h1 className="lcp-title">
            Sarkari Result Corner 2026: Your Gateway to <span className="text-gradient">Government Jobs</span>
          </h1>
          <p className="lcp-subtitle">
            Live updates on <strong>Sarkari Results</strong>, <strong>Admit Cards</strong>, and <strong>Latest Jobs</strong> directly extracted in real-time.
          </p>
        </div>

        <Suspense fallback={<DashboardSkeleton />}>
          <HomeDashboardWrapper />
        </Suspense>

        <Suspense fallback={null}>
          <HomeSEOContent />
        </Suspense>
      </div>
    </div>
  );
}
