import fs from 'fs';
import path from 'path';
import { parseMarkdown } from './markdown';

// Static reference time to avoid dynamic date checks during static pre-rendering
const REFERENCE_TIME = new Date('2026-06-24T12:00:00Z').getTime();

// Shared mock database of updates to populate the portal with realistic entries
export const mockPosts = [
  // LATEST RESULTS
  {
    title: 'UP Police Constable Re-Exam Result 2026',
    slug: 'up-police-constable-result-2026',
    category: 'result',
    publishedAt: '2026-06-23T12:00:00.000Z',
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
    title: 'CBSE Class 10th & 12th Board Result 2026',
    slug: 'cbse-class-10-12-result-2026',
    category: 'result',
    publishedAt: '2026-05-15T09:00:00.000Z',
    lastDate: '',
    department: 'CBSE Board',
    states: ['All India'],
    qualifications: ['10th Pass', '12th Pass'],
    description: 'Central Board of Secondary Education (CBSE) has declared Class 10th & 12th Board Exam Results. Enter Roll Number and School Code to download marksheet.'
  },
  {
    title: 'UPSC Civil Services Prelims Result 2026',
    slug: 'upsc-civil-services-prelims-result-2026',
    category: 'result',
    publishedAt: '2026-06-20T10:00:00.000Z',
    lastDate: '',
    department: 'Union Public Service Commission',
    states: ['All India'],
    qualifications: ['Graduation'],
    description: 'UPSC has announced the results for Civil Services Prelims Exam 2026. Successful candidates are eligible to apply online for IAS Mains 2026.'
  },
  
  // ADMIT CARDS
  {
    title: 'SSC CHSL 10+2 Tier 1 Admit Card 2026',
    slug: 'ssc-chsl-admit-card-2026',
    category: 'admit-card',
    publishedAt: '2026-06-24T08:00:00.000Z',
    lastDate: '',
    department: 'Staff Selection Commission (SSC)',
    states: ['All India'],
    qualifications: ['12th Pass'],
    description: 'Staff Selection Commission (SSC) has uploaded the regional Tier 1 Admit Card and Status for Combined Higher Secondary Level (10+2) Exam 2026.',
    fees: { general: 100, sc_st: 0, rawText: 'General/OBC: ₹100 | SC/ST/Female: ₹0' },
    age: { min: 18, max: 27, rawText: '18-27 Years' },
    salary: { basic: 19900, level: 2, rawText: 'LDC/JSA: ₹19,900 - ₹63,200 | DEO: ₹29,200 - ₹92,300' },
    links: { applyOnline: 'https://ssc.gov.in', downloadNotification: 'https://ssc.gov.in', officialWebsite: 'https://ssc.gov.in' }
  },
  {
    title: 'RRB NTPC Phase 1 Exam Admit Card 2026',
    slug: 'rrb-ntpc-stage-1-admit-card-2026',
    category: 'admit-card',
    publishedAt: '2026-06-22T08:00:00.000Z',
    lastDate: '',
    department: 'Railway Recruitment Board',
    states: ['All India'],
    qualifications: ['Graduation', '12th Pass'],
    description: 'Railway Recruitment Board (RRB) has released the City Intimation and Admit Card download links for NTPC Phase 1 online examinations.'
  },

  // LATEST JOBS
  {
    title: 'UPPSC RO ARO Recruitment 2026 Online Form',
    slug: 'uppsc-ro-aro-online-form-2026',
    category: 'job',
    publishedAt: '2026-06-10T08:00:00.000Z',
    lastDate: '2026-07-15',
    department: 'UPPSC (Uttar Pradesh)',
    states: ['Uttar Pradesh'],
    qualifications: ['Graduation'],
    description: 'Uttar Pradesh Public Service Commission (UPPSC) invites online applications for Review Officer (RO) and Assistant Review Officer (ARO) positions.',
    fees: { general: 125, sc_st: 65, rawText: 'Gen/OBC: ₹125 | SC/ST: ₹65 | PH: ₹25' },
    age: { min: 21, max: 40, rawText: '21-40 Years' },
    salary: { basic: 47600, level: 8, rawText: 'RO: Pay Level 8 (₹47,600 - ₹1,51,100) | ARO: Pay Level 7' },
    links: { applyOnline: 'https://uppsc.up.nic.in', downloadNotification: 'https://uppsc.up.nic.in', officialWebsite: 'https://uppsc.up.nic.in' }
  },
  {
    title: 'Railway RRB Assistant Loco Pilot ALP Bharti 2026',
    slug: 'railway-rrb-alp-bharti-2026',
    category: 'job',
    publishedAt: '2026-06-18T08:00:00.000Z',
    lastDate: '2026-07-28',
    department: 'Railway Recruitment Board',
    states: ['All India'],
    qualifications: ['IT Pass', 'Diploma', 'BE/BTech'],
    description: 'Railway Recruitment Boards (RRB) invite online forms for Assistant Loco Pilot (ALP) posts. Interested candidates can apply online at RRB regional portals.'
  },
  {
    title: 'SBI PO 2000+ Posts Recruitment 2026 Online Form',
    slug: 'sbi-po-online-form-2026',
    category: 'job',
    publishedAt: '2026-06-21T08:00:00.000Z',
    lastDate: '2026-07-20',
    department: 'State Bank of India',
    states: ['All India'],
    qualifications: ['Graduation'],
    description: 'State Bank of India (SBI) has released the notification for probationary officer (PO) vacancies. Apply online for 2000+ bank manager jobs.'
  },

  // ANSWER KEYS
  {
    title: 'CTET January Exam Answer Key 2026',
    slug: 'ctet-january-answer-key-2026',
    category: 'answer-key',
    publishedAt: '2026-06-14T08:00:00.000Z',
    lastDate: '',
    department: 'CBSE / Central TET',
    states: ['All India'],
    qualifications: ['BEd', 'DElEd', 'Graduation'],
    description: 'Central Board of Secondary Education (CBSE) has released the Paper 1 & 2 provisional OMR Sheet Answer Keys for CTET Exam. File objections before last date.'
  },

  // SYLLABUS
  {
    title: 'UP Police Constable Exam Syllabus & Pattern PDF',
    slug: 'up-police-constable-syllabus-pdf',
    category: 'syllabus',
    publishedAt: '2026-06-01T08:00:00.000Z',
    lastDate: '',
    department: 'UPPRPB',
    states: ['Uttar Pradesh'],
    qualifications: ['12th Pass'],
    description: 'Download PDF of detailed exam syllabus and written examination pattern for UP Police Constable (General Duty) recruitment. Covers GK, Math, Hindi & Reasoning.'
  },
  {
    title: 'SSC CGL Tier 1 & 2 New Syllabus PDF',
    slug: 'ssc-cgl-syllabus-pdf',
    category: 'syllabus',
    publishedAt: '2026-06-05T08:00:00.000Z',
    lastDate: '',
    department: 'Staff Selection Commission',
    states: ['All India'],
    qualifications: ['Graduation'],
    description: 'Detailed section-wise exam pattern and PDF syllabus for SSC CGL Tier 1 and Tier 2 examination. Highly recommended for 2026 aspirants.'
  },

  // ADMISSIONS
  {
    title: 'NTA NEET UG 2026 Online Counselling Form',
    slug: 'neet-ug-admission-form-2026',
    category: 'admission',
    publishedAt: '2026-06-23T08:00:00.000Z',
    lastDate: '2026-07-10',
    department: 'National Testing Agency / MCC',
    states: ['All India'],
    qualifications: ['12th Pass'],
    description: 'Medical Counselling Committee (MCC) starts registration for NEET UG 15% All India Quota MBBS, BDS, and Ayush admission counselling.'
  },
  {
    title: 'UP B.Ed Joint Entrance Exam JEE Admission Online Form',
    slug: 'up-bed-joint-entrance-exam-2026',
    category: 'admission',
    publishedAt: '2026-06-20T08:00:00.000Z',
    lastDate: '2026-07-25',
    department: 'Bundelkhand University Jhansi',
    states: ['Uttar Pradesh'],
    qualifications: ['Graduation', 'Post Graduation'],
    description: 'Online registration is active for Uttar Pradesh B.Ed Entrance Exam. Enroll in B.Ed degree course in government and private colleges of UP.'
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
          category,
          rawContent: parsed.rawBody || content,
          htmlBody: parsed.contentHtml || '',
          description: meta.description || '',
          publishedAt: meta.date || meta.publishedAt || new Date().toISOString()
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
      if (processedSlugs.has(slug)) return; // prioritize markdown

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

  // Combine and sort by date (newest first)
  const combined = [...filesystemPosts, ...filteredMocks];
  const now = REFERENCE_TIME;
  const enriched = combined.map(post => {
    const publishedTime = new Date(post.publishedAt || post._createdAt || now).getTime();
    const isNew = (now - publishedTime) < 7 * 24 * 60 * 60 * 1000;
    
    let isUrgent = false;
    if (post.lastDate) {
      const lastDateTime = new Date(post.lastDate).getTime();
      isUrgent = lastDateTime > now && (lastDateTime - now) < 5 * 24 * 60 * 60 * 1000;
    }

    return {
      ...post,
      isNew,
      isUrgent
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

  // 3. Fallback to mock posts database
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
              <a href="${mock.links?.applyOnline || '#'}" target="_blank" rel="noopener noreferrer" style="padding: 5px 12px; background: var(--primary); color: white; border-radius: 8px; text-decoration: none; font-size:12px; font-weight:600;">Apply Now</a>
            </div>
            <div class="link-row" style="display:flex; justify-content:space-between; align-items:center;">
              <span>🌐 Official Board Website</span>
              <a href="${mock.links?.officialWebsite || '#'}" target="_blank" rel="noopener noreferrer" style="padding: 5px 12px; background: var(--primary); color: white; border-radius: 8px; text-decoration: none; font-size:12px; font-weight:600;">Visit Portal</a>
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

  // If we found a post, enrich with server-computed date flags
  if (post) {
    const now = REFERENCE_TIME;
    const publishedTime = new Date(post.publishedAt || post._createdAt || now).getTime();
    const isNew = (now - publishedTime) < 7 * 24 * 60 * 60 * 1000;
    
    let isUrgent = false;
    if (post.lastDate) {
      const lastDateTime = new Date(post.lastDate).getTime();
      isUrgent = lastDateTime > now && (lastDateTime - now) < 5 * 24 * 60 * 60 * 1000;
    }

    return {
      ...post,
      isNew,
      isUrgent
    };
  }

  return null;
}

