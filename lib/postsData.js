import fs from 'fs';
import path from 'path';
import { parseMarkdown } from './markdown.js';
import { getJobStatus } from './dateUtils.js';

// Reference time aligned with active September 2026 portal timeline
const REFERENCE_TIME = new Date('2026-09-08T12:00:00Z').getTime();

// Shared mock database of updates to populate the portal with realistic entries
export const mockPosts = [
  // ================= LATEST RESULTS =================
  {
    title: 'UP Police Constable Re-Exam Result 2026',
    slug: 'up-police-constable-result-2026',
    category: 'result',
    publishedAt: '2026-09-06T12:00:00.000Z',
    lastDate: '',
    department: 'UPPRPB (Uttar Pradesh)',
    states: ['Uttar Pradesh'],
    qualifications: ['12th Pass'],
    description: 'Uttar Pradesh Police Recruitment Board (UPPRPB) has declared the written re-exam results for Constable posts. Check merit list and cutoff details.',
    fees: { general: 0, sc_st: 0, rawText: 'No Fee for checking results' },
    age: { min: 18, max: 25, rawText: '18-25 Years' },
    salary: { basic: 21700, level: 3, rawText: 'Pay Matrix Level-3 (~₹30,000 In-Hand)' },
    links: { applyOnline: '#', downloadNotification: '#', officialWebsite: 'https://uppbpb.gov.in' }
  },
  {
    title: 'SSC GD Constable 2026 Final Result & Merit List',
    slug: 'ssc-gd-constable-final-result-2026',
    category: 'result',
    publishedAt: '2026-09-04T10:00:00.000Z',
    lastDate: '',
    department: 'Staff Selection Commission (SSC)',
    states: ['All India'],
    qualifications: ['10th Pass'],
    description: 'Staff Selection Commission has uploaded the Final Result & Force Allocation list for Constable (GD) in CAPFs, SSF, and Rifleman in Assam Rifles.',
    isDirectLink: true,
    directUrl: 'https://ssc.gov.in',
    shortDetail: 'Final Merit List & Cutoff PDF Released | Check Roll No'
  },
  {
    title: 'UPSC Civil Services Prelims Result 2026',
    slug: 'upsc-civil-services-prelims-result-2026',
    category: 'result',
    publishedAt: '2026-09-02T10:00:00.000Z',
    lastDate: '',
    department: 'Union Public Service Commission',
    states: ['All India'],
    qualifications: ['Graduation'],
    description: 'UPSC has announced the results for Civil Services Prelims Exam 2026. Successful candidates are eligible to apply online for IAS Mains 2026.'
  },
  {
    title: 'CBSE Class 10th & 12th Board Result 2026',
    slug: 'cbse-class-10-12-result-2026',
    category: 'result',
    publishedAt: '2026-08-25T09:00:00.000Z',
    lastDate: '',
    department: 'CBSE Board',
    states: ['All India'],
    qualifications: ['10th Pass', '12th Pass'],
    description: 'Central Board of Secondary Education (CBSE) has declared Class 10th & 12th Board Exam Results. Enter Roll Number and School Code to download marksheet.'
  },
  
  // ================= ADMIT CARDS =================
  {
    title: 'SSC CGL Tier 1 Admit Card 2026',
    slug: 'ssc-cgl-tier-1-admit-card-2026',
    category: 'admit-card',
    publishedAt: '2026-09-07T08:00:00.000Z',
    lastDate: '',
    department: 'Staff Selection Commission (SSC)',
    states: ['All India'],
    qualifications: ['Graduation'],
    description: 'Staff Selection Commission (SSC) has uploaded the regional Tier 1 Admit Card and Application Status for Combined Graduate Level Exam 2026.',
    isDirectLink: true,
    directUrl: 'https://ssc.gov.in',
    shortDetail: 'All Regions CR, NR, ER, WR, MPR Status & Hall Ticket Active'
  },
  {
    title: 'IBPS Clerk Prelims Exam Admit Card 2026',
    slug: 'ibps-clerk-prelims-admit-card-2026',
    category: 'admit-card',
    publishedAt: '2026-09-05T08:00:00.000Z',
    lastDate: '',
    department: 'IBPS',
    states: ['All India'],
    qualifications: ['Graduation'],
    description: 'Institute of Banking Personnel Selection has released Call Letters for Clerk 14th Common Recruitment Process preliminary online examinations.',
    isDirectLink: true,
    directUrl: 'https://ibps.in',
    shortDetail: 'Download Online Call Letter using Reg No & DOB'
  },
  {
    title: 'RRB NTPC Phase 1 Exam Admit Card 2026',
    slug: 'rrb-ntpc-stage-1-admit-card-2026',
    category: 'admit-card',
    publishedAt: '2026-09-03T08:00:00.000Z',
    lastDate: '',
    department: 'Railway Recruitment Board',
    states: ['All India'],
    qualifications: ['Graduation', '12th Pass'],
    description: 'Railway Recruitment Board (RRB) has released the City Intimation slip and Admit Card download links for NTPC Phase 1 online examinations.'
  },
  {
    title: 'UPSSSC PET 2026 Revised Admit Card',
    slug: 'upsssc-pet-admit-card-2026',
    category: 'admit-card',
    publishedAt: '2026-09-01T08:00:00.000Z',
    lastDate: '',
    department: 'UPSSSC',
    states: ['Uttar Pradesh'],
    qualifications: ['10th Pass'],
    description: 'UPSSSC has released the exam hall ticket for Preliminary Eligibility Test (PET 2026). Check test center & roll number.'
  },

  // ================= LATEST JOBS (ACTIVE SEPTEMBER 2026) =================
  // 1. SSC CHSL (Latest + Live)
  {
    title: 'SSC CHSL 10+2 Recruitment 2026 Online Form',
    slug: 'ssc-chsl-10-plus-2-recruitment-2026',
    category: 'job',
    publishedAt: '2026-09-07T11:13:00.000Z',
    lastDate: '2026-10-07',
    department: 'Staff Selection Commission (SSC)',
    states: ['All India'],
    qualifications: ['12th Pass'],
    description: 'Staff Selection Commission (SSC) has released notification for Combined Higher Secondary Level (10+2) Examination 2026 for 2536 positions.',
    isDirectLink: true,
    directUrl: 'https://ssc.gov.in',
    shortDetail: '2536 Posts | 10+2 Intermediate | Age: 18-27 | Apply Online',
    importantLinks: [
      { title: 'Apply Online', url: 'https://ssc.gov.in' },
      { title: 'Download Notification', url: 'https://ssc.gov.in' },
      { title: 'Official SSC Portal', url: 'https://ssc.gov.in' }
    ]
  },

  // 2. IBPS PO (Latest + Live)
  {
    title: 'IBPS PO 3955 Posts Recruitment 2026 Online Form',
    slug: 'ibps-po-recruitment-2026',
    category: 'job',
    publishedAt: '2026-09-05T08:00:00.000Z',
    lastDate: '2026-09-28',
    department: 'Institute of Banking Personnel Selection',
    states: ['All India'],
    qualifications: ['Graduation'],
    description: 'IBPS invites online application for Probationary Officer / Management Trainee in participating nationalized banks. 3955 vacancies announced.',
    isDirectLink: true,
    directUrl: 'https://ibps.in',
    shortDetail: '3955 Posts | Any Graduate | Age: 20-30 | Apply Online'
  },

  // 3. Railway RPF (Latest + Live)
  {
    title: 'Railway RPF SI & Constable Bharti 2026 Online Form',
    slug: 'railway-rpf-si-constable-bharti-2026',
    category: 'job',
    publishedAt: '2026-09-03T08:00:00.000Z',
    lastDate: '2026-09-30',
    department: 'Railway Protection Force / RRB',
    states: ['All India'],
    qualifications: ['10th Pass', 'Graduation'],
    description: 'Railway Recruitment Boards invite applications for 4660 Sub-Inspector and Constable posts in Railway Protection Force.',
    isDirectLink: true,
    directUrl: 'https://rrbapply.gov.in',
    shortDetail: '4660 Posts | 10th / Graduate | Age: 18-28 | Apply Online'
  },

  // 4. BPSC 70th CCE (Latest + Live)
  {
    title: 'BPSC 70th CCE Pre 2026 Online Form',
    slug: 'bpsc-70th-cce-online-form-2026',
    category: 'job',
    publishedAt: '2026-09-06T08:00:00.000Z',
    lastDate: '2026-10-05',
    department: 'Bihar Public Service Commission',
    states: ['Bihar'],
    qualifications: ['Graduation'],
    description: 'Bihar Public Service Commission (BPSC) invites online application for 70th Combined Competitive Examination for 1957 Officer vacancies.',
    isDirectLink: true,
    directUrl: 'https://bpsc.bih.nic.in',
    shortDetail: '1957 Posts | SDM, DSP & State Officers | Apply Online'
  },

  // 5. UPSSSC Junior Assistant (EXPIRING SOON - 4 days left!)
  {
    title: 'UPSSSC Junior Assistant & Typist Bharti 2026',
    slug: 'upsssc-junior-assistant-recruitment-2026',
    category: 'job',
    publishedAt: '2026-08-20T08:00:00.000Z',
    lastDate: '2026-09-12',
    department: 'UPSSSC (Uttar Pradesh)',
    states: ['Uttar Pradesh'],
    qualifications: ['12th Pass'],
    description: 'Uttar Pradesh Subordinate Services Selection Commission (UPSSSC) Junior Assistant recruitment online window is closing soon.',
    isDirectLink: true,
    directUrl: 'https://upsssc.gov.in',
    shortDetail: '1850 Posts | 12th + Typing | ⏳ Last Date 12 Sep 2026'
  },

  // 6. Army Agniveer Rally (EXPIRING SOON - 2 days left!)
  {
    title: 'Join Indian Army Agniveer Rally 2026 Online Form',
    slug: 'army-agniveer-rally-online-form-2026',
    category: 'job',
    publishedAt: '2026-08-15T08:00:00.000Z',
    lastDate: '2026-09-10',
    department: 'Indian Army',
    states: ['All India'],
    qualifications: ['8th Pass', '10th Pass', '12th Pass'],
    description: 'Join Indian Army registration for Agniveer General Duty, Technical, Clerk, and Tradesmen rally closes in 2 days.',
    isDirectLink: true,
    directUrl: 'https://joinindianarmy.nic.in',
    shortDetail: 'GD, Tech, Tradesman | Age: 17.5-21 | ⏳ Last Date 10 Sep'
  },

  // 7. Air Force Agniveer Vayu (EXPIRING SOON - 6 days left!)
  {
    title: 'Air Force Agniveer Vayu Intake 01/2026 Online Form',
    slug: 'air-force-agniveer-vayu-01-2026',
    category: 'job',
    publishedAt: '2026-08-18T08:00:00.000Z',
    lastDate: '2026-09-14',
    department: 'Indian Air Force',
    states: ['All India'],
    qualifications: ['12th Pass', 'Diploma'],
    description: 'Indian Air Force invites unmarried Indian male & female candidates for Agniveer Vayu Intake 01/2026. Closing shortly.',
    isDirectLink: true,
    directUrl: 'https://agnipathvayu.cdac.in',
    shortDetail: 'Agniveer Vayu | 12th PCM / Any Stream | ⏳ Last Date 14 Sep'
  },

  // 8. UPSC NDA & NA (II) 2026 (Live)
  {
    title: 'UPSC NDA & NA (II) Examination 2026 Online Form',
    slug: 'upsc-nda-na-ii-online-form-2026',
    category: 'job',
    publishedAt: '2026-08-28T08:00:00.000Z',
    lastDate: '2026-09-24',
    department: 'Union Public Service Commission',
    states: ['All India'],
    qualifications: ['12th Pass'],
    description: 'UPSC invites online applications for admission to Army, Navy and Air Force wings of National Defence Academy and Naval Academy.',
    isDirectLink: true,
    directUrl: 'https://upsconline.nic.in',
    shortDetail: '404 Posts | 12th Appeared / Passed | Online Registration'
  },

  // 9. OUTDATED JOB (Explicitly outdated to verify it is filtered out completely from active tabs!)
  {
    title: 'DSSSB PGT TGT Teacher Bharti 2026 Online Form',
    slug: 'dsssb-teacher-bharti-2026',
    category: 'job',
    publishedAt: '2026-07-10T08:00:00.000Z',
    lastDate: '2026-08-20',
    department: 'DSSSB (Delhi)',
    states: ['Delhi'],
    qualifications: ['BEd', 'Post Graduation'],
    description: 'Delhi Subordinate Services Selection Board application closed on 20 August 2026.',
    isDirectLink: true,
    directUrl: 'https://dsssbonline.nic.in'
  },

  // ================= ANSWER KEYS =================
  {
    title: 'SSC GD Constable 2026 Answer Key & Objection Link',
    slug: 'ssc-gd-constable-answer-key-2026',
    category: 'answer-key',
    publishedAt: '2026-09-05T08:00:00.000Z',
    lastDate: '',
    department: 'Staff Selection Commission',
    states: ['All India'],
    qualifications: ['10th Pass'],
    description: 'Staff Selection Commission has uploaded tentative answer keys along with candidate response sheets for GD Constable examination.'
  },
  {
    title: 'CTET July Exam Answer Key 2026',
    slug: 'ctet-july-answer-key-2026',
    category: 'answer-key',
    publishedAt: '2026-08-28T08:00:00.000Z',
    lastDate: '',
    department: 'CBSE / Central TET',
    states: ['All India'],
    qualifications: ['BEd', 'DElEd', 'Graduation'],
    description: 'Central Board of Secondary Education (CBSE) has released Paper 1 & 2 provisional OMR Sheet Answer Keys for CTET Exam.'
  },

  // ================= SYLLABUS =================
  {
    title: 'SSC CHSL 10+2 Tier 1 & 2 Revised Syllabus & Exam Pattern',
    slug: 'ssc-chsl-syllabus-2026-pdf',
    category: 'syllabus',
    publishedAt: '2026-09-07T08:00:00.000Z',
    lastDate: '',
    department: 'Staff Selection Commission',
    states: ['All India'],
    qualifications: ['12th Pass'],
    description: 'Download section-wise exam pattern, negative marking scheme, and topic list for SSC CHSL Tier 1 & 2 examination 2026.'
  },
  {
    title: 'UP Police Constable Exam Syllabus & Pattern PDF',
    slug: 'up-police-constable-syllabus-pdf',
    category: 'syllabus',
    publishedAt: '2026-08-15T08:00:00.000Z',
    lastDate: '',
    department: 'UPPRPB',
    states: ['Uttar Pradesh'],
    qualifications: ['12th Pass'],
    description: 'Detailed exam syllabus and written examination pattern for UP Police Constable (General Duty) recruitment. Covers GK, Math, Hindi & Reasoning.'
  },

  // ================= ADMISSIONS =================
  {
    title: 'NTA NEET UG 2026 Online Counselling Form',
    slug: 'neet-ug-admission-form-2026',
    category: 'admission',
    publishedAt: '2026-09-02T08:00:00.000Z',
    lastDate: '2026-09-25',
    department: 'National Testing Agency / MCC',
    states: ['All India'],
    qualifications: ['12th Pass'],
    description: 'Medical Counselling Committee (MCC) starts round registration for NEET UG 15% All India Quota MBBS, BDS, and Ayush admission counselling.'
  }
];

/**
 * Automatically infers the category of a post based on its slug or keywords
 */
export function inferCategory(slug, title = '') {
  const checkStr = (slug + ' ' + title).toLowerCase();
  if (checkStr.includes('result') || checkStr.includes('cutoff') || checkStr.includes('merit')) {
    return 'result';
  }
  if (checkStr.includes('admit') || checkStr.includes('hall-ticket') || checkStr.includes('call-letter')) {
    return 'admit-card';
  }
  if (checkStr.includes('answer-key') || checkStr.includes('key') || checkStr.includes('objection')) {
    return 'answer-key';
  }
  if (checkStr.includes('syllabus') || checkStr.includes('pattern')) {
    return 'syllabus';
  }
  if (checkStr.includes('admission') || checkStr.includes('counsel') || checkStr.includes('scholarship')) {
    return 'admission';
  }
  return 'job'; // Default to Job / Online Form
}

/**
 * Reads local posts from the filesystem, parses them, and merges them with mock posts
 */
export function getMergedPosts() {
  const postsDir = path.join(process.cwd(), 'posts');
  let filesystemPosts = [];

  if (fs.existsSync(postsDir)) {
    const files = fs.readdirSync(postsDir);
    
    // Process markdown (.md and .mdx) files directly
    const mdFiles = files.filter(f => f.endsWith('.md') || f.endsWith('.mdx'));
    mdFiles.forEach(file => {
      const isMdx = file.endsWith('.mdx');
      const slug = isMdx ? file.replace('.mdx', '') : file.replace('.md', '');
      const filePath = path.join(postsDir, file);

      try {
        const content = fs.readFileSync(filePath, 'utf-8');
        const parsed = parseMarkdown(content);
        const meta = parsed.metadata || {};

        let category = meta.category;
        if (!category && Array.isArray(meta.categories) && meta.categories.length > 0) {
          category = meta.categories[0];
        }
        if (!category) {
          category = inferCategory(slug, meta.title || '');
        }

        const post = {
          ...meta,
          title: meta.title || slug.replace(/-/g, ' '),
          slug,
          sourceSlug: meta.sourceSlug || '',
          category,
          rawContent: parsed.rawBody || content,
          htmlBody: parsed.contentHtml || '',
          description: meta.description || '',
          publishedAt: meta.date || meta.publishedAt || new Date().toISOString(),
          isDirectLink: Boolean(meta.isDirectLink || meta.directUrl),
          directUrl: meta.directUrl || null,
          notificationUrl: meta.notificationUrl || null,
          officialWebsite: meta.officialWebsite || null,
          importantLinks: meta.importantLinks || [],
          shortDetail: meta.shortDetail || meta.detail || ''
        };

        filesystemPosts.push(post);
      } catch (err) {
        console.error(`Error reading markdown post ${file}:`, err);
      }
    });

    // Also support any legacy .json files if present
    const jsonFiles = files.filter(f => f.endsWith('.json'));
    const processedSlugs = new Set(filesystemPosts.map(p => p.slug));

    jsonFiles.forEach(file => {
      const slug = file.replace('.json', '');
      if (processedSlugs.has(slug)) return;

      const filePath = path.join(postsDir, file);
      try {
        const rawContent = fs.readFileSync(filePath, 'utf-8');
        const data = JSON.parse(rawContent);
        filesystemPosts.push({
          ...data,
          slug,
          category: data.category || inferCategory(slug, data.title || ''),
          publishedAt: data.publishedAt || data._createdAt || new Date().toISOString(),
          htmlBody: data.htmlBody || '',
          rawContent: data.htmlBody || ''
        });
      } catch (err) {
        console.error(`Error reading json post ${file}:`, err);
      }
    });
  }

  // Deduplicate: If filesystem post has same slug as mock post, keep the filesystem one!
  const fsSlugs = new Set(filesystemPosts.map(p => p.slug));
  const filteredMocks = mockPosts.filter(p => !fsSlugs.has(p.slug));

  // Combine and enrich with job status
  const combined = [...filesystemPosts, ...filteredMocks];
  const now = REFERENCE_TIME;
  const enriched = combined.map(post => {
    const status = getJobStatus(post, now);

    return {
      ...post,
      isNew: status.isLatest,
      isUrgent: status.isExpiringSoon,
      status
    };
  });

  enriched.sort((a, b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0));
  return enriched;
}

/**
 * Retrieves a single post (parsed) from the filesystem or mock database by slug
 */
export function getPostBySlug(slug) {
  const postsDir = path.join(process.cwd(), 'posts');
  const mdxPath = path.join(postsDir, `${slug}.mdx`);
  const mdPath = path.join(postsDir, `${slug}.md`);
  const jsonPath = path.join(postsDir, `${slug}.json`);
  let post = null;

  // 1. Check if MDX file exists
  if (fs.existsSync(mdxPath)) {
    try {
      const content = fs.readFileSync(mdxPath, 'utf-8');
      const parsed = parseMarkdown(content);
      const meta = parsed.metadata || {};
      post = {
        ...meta,
        title: meta.title || slug.replace(/-/g, ' '),
        slug,
        category: meta.category || inferCategory(slug, meta.title || ''),
        rawContent: parsed.rawBody || content,
        htmlBody: parsed.contentHtml,
        description: meta.description || '',
        publishedAt: meta.date || meta.publishedAt || new Date().toISOString()
      };
    } catch (e) {
      console.error(`Error parsing MDX for ${slug}:`, e);
    }
  }

  // 2. Check if Markdown file exists
  if (!post && fs.existsSync(mdPath)) {
    try {
      const content = fs.readFileSync(mdPath, 'utf-8');
      const parsed = parseMarkdown(content);
      const meta = parsed.metadata || {};
      post = {
        ...meta,
        title: meta.title || slug.replace(/-/g, ' '),
        slug,
        category: meta.category || inferCategory(slug, meta.title || ''),
        rawContent: parsed.rawBody || content,
        htmlBody: parsed.contentHtml,
        description: meta.description || '',
        publishedAt: meta.date || meta.publishedAt || new Date().toISOString()
      };
    } catch (e) {
      console.error(`Error parsing Markdown for ${slug}:`, e);
    }
  }

  // 3. Fallback to legacy JSON
  if (!post && fs.existsSync(jsonPath)) {
    try {
      const data = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
      post = {
        ...data,
        slug,
        category: data.category || inferCategory(slug, data.title || ''),
        htmlBody: data.htmlBody || '',
        rawContent: data.htmlBody || ''
      };
    } catch (e) {
      console.error(`Error parsing JSON for ${slug}:`, e);
    }
  }

  // 4. Fallback to mock posts database
  if (!post) {
    const mock = mockPosts.find(p => p.slug === slug);
    if (mock) {
      const htmlBody = mock.htmlBody || `
        <div class="section">
          <div class="sec-hd"><span class="sec-icon">📝</span><span class="sec-title">Recruitment Details</span></div>
          <div class="sec-body">
            <p>${mock.description || 'Details will be updated soon.'}</p>
          </div>
        </div>
        
        <div class="section">
          <div class="sec-hd"><span class="sec-icon">📅</span><span class="sec-title">Application Timeline</span></div>
          <div class="sec-body" style="padding:0">
            <table style="width:100%; border-collapse:collapse;">
              <tr><th style="padding:8px; border-bottom:1px solid var(--border); text-align:left;">Event</th><th style="padding:8px; border-bottom:1px solid var(--border); text-align:left;">Date</th></tr>
              <tr><td style="padding:8px; border-bottom:1px solid var(--border);">Start Date</td><td style="padding:8px; border-bottom:1px solid var(--border);">${mock.startDate || 'Available Now'}</td></tr>
              <tr><td style="padding:8px; border-bottom:1px solid var(--border);">Last Date to Apply</td><td style="padding:8px; border-bottom:1px solid var(--border);"><strong style="color:var(--primary);">${mock.lastDate || 'Refer Notification'}</strong></td></tr>
              <tr><td style="padding:8px; border-bottom:1px solid var(--border);">Exam Date</td><td style="padding:8px; border-bottom:1px solid var(--border);">Notify Later</td></tr>
            </table>
          </div>
        </div>

        <div class="section">
          <div class="sec-hd"><span class="sec-icon">💰</span><span class="sec-title">Application Fee Details</span></div>
          <div class="sec-body">
            <p>${mock.fees?.rawText || 'Refer to the official advertisement.'}</p>
          </div>
        </div>

        <div class="section">
          <div class="sec-hd"><span class="sec-icon">🎂</span><span class="sec-title">Age Limit & Required Education</span></div>
          <div class="sec-body">
            <p style="margin-bottom:10px;"><strong>Age Limits:</strong> ${mock.age?.rawText || 'As per government norms.'}</p>
            <p><strong>Required Education:</strong> ${mock.qualifications?.join(', ') || 'Graduation'}</p>
          </div>
        </div>

        <div class="section">
          <div class="sec-hd"><span class="sec-icon">🔗</span><span class="sec-title">Important Links</span></div>
          <div class="sec-body">
            <div class="link-row" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
              <span>🖊️ Apply Online Link</span>
              <a href="${mock.links?.applyOnline || mock.directUrl || '#'}" target="_blank" rel="noopener noreferrer" style="padding: 5px 12px; background: var(--primary); color: white; border-radius: 8px; text-decoration: none; font-size:12px; font-weight:600;">Apply Now</a>
            </div>
            <div class="link-row" style="display:flex; justify-content:space-between; align-items:center;">
              <span>🌐 Official Board Website</span>
              <a href="${mock.links?.officialWebsite || mock.officialWebsite || '#'}" target="_blank" rel="noopener noreferrer" style="padding: 5px 12px; background: var(--primary); color: white; border-radius: 8px; text-decoration: none; font-size:12px; font-weight:600;">Visit Portal</a>
            </div>
          </div>
        </div>
      `;

      post = {
        ...mock,
        htmlBody
      };
    }
  }

  // Enrich with status
  if (post) {
    const now = REFERENCE_TIME;
    const status = getJobStatus(post, now);

    return {
      ...post,
      isNew: status.isLatest,
      isUrgent: status.isExpiringSoon,
      status
    };
  }

  return null;
}
