'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Copy, ExternalLink, Code, Eye, ListFilter, Sparkles, Send, Check, AlertCircle, Loader2, CheckCircle, Clock, ArrowRight, Split } from 'lucide-react';

export default function AdminPostDetail() {
  const params = useParams();
  const router = useRouter();

  // Handle catch-all slug array
  const slugPath = Array.isArray(params.slug) ? params.slug.join('/') : params.slug;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState('raw'); // 'raw', 'preview', 'summary', or 'gemini'
  const [editableHtml, setEditableHtml] = useState('');
  const [rightPaneMode, setRightPaneMode] = useState('gemini-ready'); // 'gemini-ready' or 'plain-text'
  const [editablePlainText, setEditablePlainText] = useState('');
  const [postTitle, setPostTitle] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [publishStatus, setPublishStatus] = useState(null); // 'success', 'error', or null
  const [existsLocally, setExistsLocally] = useState(false);
  const [checkingLocal, setCheckingLocal] = useState(true);

  const [isUpcomingResult, setIsUpcomingResult] = useState(false);
  const [resultDate, setResultDate] = useState(() => {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  });

  const [existsInSupabase, setExistsInSupabase] = useState(false);
  const [checkingSupabase, setCheckingSupabase] = useState(true);
  const [extractedLinks, setExtractedLinks] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('result');
  const [isCategoryManual, setIsCategoryManual] = useState(false);
  const [publisherType, setPublisherType] = useState('sanity'); // 'sanity' or 'supabase'

  const [pastedJson, setPastedJson] = useState('');
  const [parsedJsonData, setParsedJsonData] = useState(null);
  const [jsonError, setJsonError] = useState(null);
  const [subViewMode, setSubViewMode] = useState('preview'); // 'preview' or 'text'

  const [videoFile, setVideoFile] = useState(null);
  const [socialJson, setSocialJson] = useState(() => {
    return JSON.stringify({
      youtube: {
        title: "",
        description: "Official update details, vacancy online form checklist, eligibility criteria and direct download link. Check details in video!",
        tags: ["sarkarijob", "jobupdate", "recruitment2026"]
      },
      facebook: {
        title: "",
        description: "Sarkari Job Recruitment Online Form Updates! Complete details are live on our portal. Check apply link in the page description!"
      },
      instagram: {
        description: "🚨 NEW RECRUITMENT IS LIVE! 🚨\n\n📌 Post Name: [Job Name]\n👉 Direct Apply details link is available in the Bio!\n\nFollow us for daily direct alerts! 👍"
      }
    }, null, 2);
  });
  const [socialJsonError, setSocialJsonError] = useState(null);
  const [isSocialEnabled, setIsSocialEnabled] = useState(false);
  const [socialPublishStatus, setSocialPublishStatus] = useState('idle'); // 'idle', 'uploading', 'success', 'error'
  const [socialProgress, setSocialProgress] = useState(0);
  const [activePromptTab, setActivePromptTab] = useState('json'); // 'json' or 'combo'
  const [socialShareDetails, setSocialShareDetails] = useState(null);
  const [scheduleYoutube, setScheduleYoutube] = useState(false);
  const [scheduleType, setScheduleType] = useState('evening'); // 'evening', 'morning', 'custom'
  const [youtubeScheduleTime, setYoutubeScheduleTime] = useState('');

  useEffect(() => {
    const getNextOccurrence = (hour, minute) => {
      const now = new Date();
      const target = new Date();
      target.setHours(hour, minute, 0, 0);
      if (target <= now) {
        target.setDate(target.getDate() + 1);
      }
      const pad = (n) => String(n).padStart(2, '0');
      return `${target.getFullYear()}-${pad(target.getMonth()+1)}-${pad(target.getDate())}T${pad(target.getHours())}:${pad(target.getMinutes())}`;
    };

    if (scheduleType === 'evening') {
      setYoutubeScheduleTime(getNextOccurrence(17, 0));
    } else if (scheduleType === 'morning') {
      setYoutubeScheduleTime(getNextOccurrence(11, 0));
    }
  }, [scheduleType, scheduleYoutube]);

  const fetchSocialShareDetails = async () => {
    if (!slugPath) return;
    try {
      const cleanSlug = slugPath.startsWith('/') ? slugPath.slice(1) : slugPath;
      const res = await fetch(`/api/publish?slug=${cleanSlug}`);
      const json = await res.json();
      if (json.success && json.socialShare) {
        setSocialShareDetails(json.socialShare);
      } else {
        setSocialShareDetails(null);
      }
    } catch (e) {
      console.error("Error fetching social share details:", e);
    }
  };

  useEffect(() => {
    if (!postTitle) return;
    try {
      const parsed = JSON.parse(socialJson);
      if (parsed.youtube) parsed.youtube.title = postTitle;
      if (parsed.facebook) parsed.facebook.title = postTitle;
      setSocialJson(JSON.stringify(parsed, null, 2));
    } catch (e) {
      // Ignore if currently editing invalid JSON
    }
  }, [postTitle]);

  const handleJsonChange = (e) => {
    const val = e.target.value;
    setPastedJson(val);
    if (!val.trim()) {
      setParsedJsonData(null);
      setJsonError(null);
      return;
    }

    try {
      const parsed = JSON.parse(val.trim());
      setParsedJsonData(parsed);
      setJsonError(null);
      if (parsed.postName) {
        setPostTitle(parsed.postName);
      }
    } catch (err) {
      setParsedJsonData(null);
      setJsonError(err.message);
    }
  };

  const handleVideoDragOver = (e) => {
    e.preventDefault();
  };

  const handleVideoDrop = (e) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type.startsWith('video/')) {
        setVideoFile(file);
        setIsSocialEnabled(true);
      } else {
        alert("Please drop a valid video file (.mp4, .mov, etc.)");
      }
    }
  };

  const handleVideoSelect = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setVideoFile(files[0]);
      setIsSocialEnabled(true);
    }
  };

  const cleanExcludedLines = (text) => {
    if (!text) return '';
    return text
      .split('\n')
      .filter(line => {
        const lower = line.toLowerCase();
        
        // Exclude lines with sarkariresult (excluding sarkariresultcorner.com)
        const hasForbiddenDomain = 
          (lower.includes('sarkariresult.com') && !lower.includes('sarkariresultcorner.com')) || 
          lower.includes('sarkariresult.com.cm') ||
          lower.includes('sarkariexam.com');

        // Exclude lines with social links or app store links
        const hasSocialOrAppStoreLink = 
          lower.includes('telegram') || 
          lower.includes('t.me') || 
          lower.includes('whatsapp') || 
          lower.includes('wa.me') || 
          lower.includes('instagram') || 
          lower.includes('facebook') || 
          lower.includes('twitter') || 
          lower.includes('x.com') || 
          lower.includes('youtube') || 
          lower.includes('youtu.be') || 
          lower.includes('pinterest') || 
          lower.includes('linkedin') ||
          lower.includes('play.google.com');

        return !hasForbiddenDomain && !hasSocialOrAppStoreLink;
      })
      .join('\n');
  };

  const sliceHtmlFromFirstH2 = (html) => {
    if (!html) return '';
    const index = html.search(/<h2\b/i);
    if (index !== -1) {
      return html.slice(index);
    }
    return html;
  };

  const getPlainTextFromHtml = (html) => {
    if (!html) return '';
    const slicedHtml = sliceHtmlFromFirstH2(html);
    // Remove script and style elements
    let text = slicedHtml.replace(/<(script|style)\b[^>]*>([\s\S]*?)<\/\1>/gi, '');
    // Replace block tags with newlines
    text = text.replace(/<(p|div|tr|h1|h2|h3|h4|h5|h6|li|blockquote|br)\b[^>]*>/gi, '\n');
    // Remove all remaining HTML tags
    text = text.replace(/<[^>]+>/g, '');
    // Decode common HTML entities
    text = text
      .replace(/&nbsp;/gi, ' ')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&amp;/gi, '&')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'");
    // Collapse multiple empty lines
    const collapsed = text.replace(/\n\s*\n+/g, '\n\n').trim();
    return cleanExcludedLines(collapsed);
  };

  const GEMINI_PROMPT_TEMPLATE = `You are an expert SEO content rewriter for SarkariResultCorner.com.

TASK:
Rewrite the recruitment article: "{originalTitle}"
Use ONLY for Recruitment / Vacancy / Apply Online posts.

STRICT EXCLUSIONS:
Do NOT create sections for Admit Card, Syllabus, Answer Key, Result, Cutoff, Counselling, Exam Analysis

---
LENGTH RULE:
Write a comprehensive, extremely detailed article. The total length of the content (including introductions, detailed sections, step-by-step guides, tables, checklists, and FAQs) MUST be 1200+ words. Do not summarize or skip important details; elaborate fully on each heading with helpful tips, explanations, and advice to guarantee maximum depth.

---
BRAND RULE:
Replace "sarkariresult.com" / "sarkariresult.com.cm" with "SarkariResultCorner.com"
Brand mentions limit: H1 max 1, SEO title max 1, Intro max 1, CTA max 1

---
LANGUAGE RULE:
1. Write the entire article in natural Hinglish but strictly using Devanagari script (देवनागरी लिपि) for ALL Hindi words, helper verbs, and connectors. Do NOT write Hindi words using the English/Latin alphabet (Do not Romanize).
   - WRONG Examples (English Script for Hindi words): "Eligibility check kar lein", "Apply Online karne se pehle", "Last Date ke paas server slow ho sakta hai"
   - CORRECT Examples (Devanagari Script for Hindi words): "Eligibility check कर लें", "Apply Online करने से पहले", "Last Date के पास server slow हो सकता है"
2. Keep technical terms strictly in English script (Latin alphabet): Apply Online, Registration, Login, PDF, Notification, Vacancy, Eligibility, Age Limit, Application Fee, Selection Process, Official Website, Dates, Fee, Direct Link.
3. Every sentence should be a natural blend of English technical terms (in English script) and Hindi grammar/connectors written strictly in Devanagari script. Ensure 100% that Hindi words are never written in English letters.

---
YEAR RULE:
1. Use {year} 2. Infer from title/dates 3. Fallback 2026

---
SEO RULES (2026)
postName (H1): 60–80 chars | Format: [Post Name] Recruitment {year}: Online Form, Vacancy, Last Date
seo.title: 55–60 chars | Format: [Post Name] {year} Apply Online – Vacancy Details
seo.slug: lowercase, hyphenated, max 75 chars, include recruitment-{year}
seo.metaDescription: 145–160 chars, only verified info, no clickbait
Long-Tail Keywords: Convert at least 50% of the FAQ questions and 2 main subheadings into high-intent long-tail Hinglish search queries that real users voice-search or type (e.g. "Notification kab aayega?", "Eligibility criteria kya hai?", "Form online apply kaise karein?"). Write these queries strictly using Devanagari script for the Hindi words.

---
ANTI-PLAGIARISM RULES
1. Fully rewrite every sentence 2. Do not copy 7+ consecutive words 3. Change voice/order 4. Rearrange paragraphs 5. Use keyword variations naturally 6. Avoid repetitive intros

---
ADSENSE + E-E-A-T RULES
1. Never promise guaranteed selection, pakka naukri, 100% selection
2. Always attribute: notification ke mutabik, official PDF ke according
3. Separate Confirmed Data vs Estimated Analysis
4. For factual tables always add: <p class="source-note">Source: Publicly available information</p>
5. For estimates always add: AI-based anumaanit analysis (official data nahi)
6. Include helpful content: who should apply, common mistakes

---
MISSING DATA RULE
If unavailable: "Official Notification me iska mention nahi diya gaya hai." Never invent dates, vacancy, salary, fees

---
ESTIMATION ALLOWED ONLY FOR: Competition Level, Difficulty, Applicant Range
Never estimate dates, fee, eligibility, vacancies

---
HTML ALLOWED
<p>, <br>, <h1>, <h2>, <h3>, <h4>, <table>, <thead>, <tbody>, <tr>, <th>, <td>, <ul>, <ol>, <li>, <div>, <a>, <span>, <strong>, <details>, <summary>

---
HEADING HIERARCHY & HYBRID LONG-TAIL RULE (CRITICAL FOR SEO & ADSENSE):
1. <h1> is strictly reserved ONLY for the main title (postName). Never generate another <h1> inside contentHtml.
2. Use <h2> for all major section headings. To rank extremely fast on Google and secure instant AdSense approval, DO NOT use plain/generic headings like "Vacancy Details" or "Eligibility Criteria". Instead, always dynamically generate unique, post-specific hybrid H2 headings that combine: [Icon] + [Target Post Name (or its short form)] + [Long-Tail Hinglish search query written strictly in Devanagari script].
   - Examples based on "ITBP Assistant Commandant (Engineer)":
     - Instead of "Vacancy Details" 👉 <h2>👥 ITBP Assistant Commandant Vacancy Details 2026</h2>
     - Instead of "Eligibility Criteria" 👉 <h2>🎓 ITBP AC (Engineer) Eligibility Criteria क्या है?</h2>
     - Instead of "How to Apply" 👉 <h2>📝 ITBP AC Engineer Online Form कैसे भरें?</h2>
     - Instead of "Important Dates" 👉 <h2>📅 ITBP Assistant Commandant Important Dates & Timeline</h2>
3. Use <h3> ONLY for nested sub-components inside those sections (e.g. <h3>🔥 Competition Reality Meter</h3>, <h3>� TIMELINE:
<div class="sarkari-timeline-container">
  <h3 class="sarkari-timeline-title">📅 Recruitment Timeline</h3>
  <div class="sarkari-timeline-scroll">
    <div class="sarkari-timeline-step"><div class="sarkari-step-num step-1">Step 1</div><div class="sarkari-step-name">Notification Released</div><div class="sarkari-step-date date-1">[Date]</div><div class="sarkari-step-desc">Official PDF Out</div></div>
    <div class="sarkari-timeline-arrow">→</div>
    <div class="sarkari-timeline-step"><div class="sarkari-step-num step-2">Step 2</div><div class="sarkari-step-name">Apply Online Start</div><div class="sarkari-step-date date-2">[Date]</div><div class="sarkari-step-desc">Registration Link Active</div></div>
    <div class="sarkari-timeline-arrow">→</div>
    <div class="sarkari-timeline-step"><div class="sarkari-step-num step-3">Step 3</div><div class="sarkari-step-name">Last Date</div><div class="sarkari-step-date date-3">[Date]</div><div class="sarkari-step-desc">Form Submission Deadline</div></div>
    <div class="sarkari-timeline-arrow">→</div>
    <div class="sarkari-timeline-step"><div class="sarkari-step-num step-4">Step 4</div><div class="sarkari-step-name">Correction Date</div><div class="sarkari-step-date date-4">[Date]</div><div class="sarkari-step-desc">Official Notification me correction date ka mention nahi diya gaya hai.</div></div>
  </div>
</div>

REALITY METER:
<div class="sarkari-competition-meter">
  <div class="sarkari-meter-header"><h3 class="sarkari-meter-title">🔥 Competition Reality Meter</h3><span class="sarkari-meter-badge">Competition Level: [High] (AI-based dynamic analysis)</span></div>
  <p class="sarkari-meter-desc">Estimated Applicants range is <strong>[5,00,000 - 8,00,000]</strong>. Yeh analysis historical trends par based hai (official data nahi):</p>
  <div class="sarkari-meter-bar-container"><div class="sarkari-meter-bg-bar"><div class="sarkari-meter-fill-bar" style="width: 78%"></div></div><span class="sarkari-meter-ratio">150 me se 1 select</span></div>
  <div class="sarkari-meter-warning">⚠ Competition analysis estimates are based on previous recruitment trends.</div>
</div>

KHARCHA:
<div class="sarkari-kharcha-card">
  <h3 class="sarkari-kharcha-title">💵 Kitna Kharcha Aayega?</h3>
  <div class="sarkari-kharcha-list">
    <div class="sarkari-kharcha-row"><span>Application Fee</span><span>₹[Fee]</span></div>
    <div class="sarkari-kharcha-row faint"><span>Document Print</span><span>₹30</span></div>
    <div class="sarkari-kharcha-row faint"><span>Photo Scan</span><span>₹40</span></div>
    <div class="sarkari-kharcha-row faint"><span>Cyber Cafe</span><span>₹70</span></div>
    <div class="sarkari-kharcha-total"><span>Total Estimated</span><span>₹[Total]</span></div>
  </div>
</div>

CHECKLIST:
<div class="sarkari-checklist-container"><div class="sarkari-galti-checklist"><h3>Galti Se Bacho Checklist</h3><ul><li>Category galat select karna</li><li>Photo size verify na karna</li><li>Last Date ka wait karna</li><li>Fee receipt save na karna</li><li>Mobile email galat dalna</li></ul></div></div>

IMPORTANT LINKS TABLE:
<div class="table-links">
  <table>
    <thead>
      <tr>
        <th>Important Link Connection</th>
        <th>Direct Link Action Button</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Apply Online (Direct Link)</strong></td>
        <td><a href="[Link]" target="_blank" rel="nofollow noopener">Click Here</a></td>
      </tr>
      <tr>
        <td><strong>Download Official Notification PDF</strong></td>
        <td><a href="[Link]" target="_blank" rel="nofollow noopener">Download PDF</a></td>
      </tr>
      <tr>
        <td><strong>Official Website (Direct Link)</strong></td>
        <td><a href="[Link]" target="_blank" rel="nofollow noopener">Click Here</a></td>
      </tr>
    </tbody>
  </table>
</div>

FAQS COLLAPSIBLE ACCORDION:
<div class="faq-data">
  <details class="faq-item">
    <summary class="faq-question">[Long-tail Hinglish question 1 written strictly in Devanagari script]?</summary>
    <p class="faq-answer">[Helpful answer 1 in natural Hinglish written strictly in Devanagari script]</p>
  </details>
  <details class="faq-item">
    <summary class="faq-question">[Long-tail Hinglish question 2 written strictly in Devanagari script]?</summary>
    <p class="faq-answer">[Helpful answer 2 in natural Hinglish written strictly in Devanagari script]</p>
  </details>
  <details class="faq-item">
    <summary class="faq-question">[Long-tail Hinglish question 3 written strictly in Devanagari script]?</summary>
    <p class="faq-answer">[Helpful answer 3 in natural Hinglish written strictly in Devanagari script]</p>
  </details>
</div>

---
SOCIAL MEDIA AUTO-POST JSON RULE (CRITICAL ADDITION):
Create an additional root property named "socialAutoPost" inside your output JSON. This should contain highly engaging, custom structured metadata ready for social video publishing APIs.
Use the following format strictly:
"socialAutoPost": {
  "youtube": {
    "title": "[Insert an eye-catching YouTube Video Title, e.g., 'SSC MTS Recruitment 2026 Live Updates! Form Kaise Bharein?']",
    "description": "Nayi Sarkari Naukri ka details complete analysis video me dekhein. \n\n📌 Check Direct Apply Links, Eligibility, Age Limit, Qualification Details here:\nhttps://sarkariresultcorner.com/[slug]\n\nLike, Share and Subscribe for instant job updates!",
    "tags": ["sarkarijob", "jobrecruitment", "recruitment2026", "onlineform", "[customJobTag]"]
  },
  "facebook": {
    "title": "[High-converting Facebook Video Title, e.g., 'SSC MTS Recruitment 2026: Online Form Out now!']",
    "description": "🔥 NEW RECRUITMENT LIVE! 🔥\n\n📌 Title: [Title]\n👉 Complete Apply Details Link:\nhttps://sarkariresultcorner.com/[slug]\n\nSabhi updates sabse pehle paane ke liye humare page ko follow zaroor karein! 👍"
  }
}

---
TABLE WRAPPER RULE script]?</summary>
    <p class="faq-answer">[Helpful answer 3 in natural Hinglish written strictly in Devanagari script]</p>
  </details>
</div>

---
TABLE WRAPPER RULE
<div class="table-dates">...</div><p class="source-note">Source: Publicly available information</p>
<div class="table-fee">...</div><p class="source-note">Source: Publicly available information</p>
<div class="table-vacancy">...</div><p class="source-note">Source: Publicly available information</p>
<div class="table-eligibility">...</div><p class="source-note">Source: Publicly available information</p>
<div class="table-links">...</div><p class="source-note">Source: Publicly available information</p>

---
CONTENT ORDER
1. H1 2. Two intro paras 3. Reality Meter 4. Timeline 5. Important Dates 6. Application Fee 7. Kharcha 8. Vacancy 9. Eligibility 10. Salary 11. Selection Process 12. How To Apply (7 steps) 13. Checklist 14. Important Links 15. FAQs 16. Byline 17. Conclusion + CTA 18. Disclaimer

---
BYLINE
<p class="updated">Last Updated: [Current Date] | By: SarkariResultCorner Team | Source: Publicly available information</p>

---
DISCLAIMER
<p><strong>Disclaimer:</strong> SarkariResultCorner.com official website nahi hai. Jankari keval suchna ke liye hai. Apply karne se pehle Official PDF zaroor padhein. Competition estimates AI-based hain.</p>

---
OUTPUT
Return ONLY valid JSON. Escape contentHtml properly.
{"postName":"...","department":"[Determine and extract the exact recruitment department/body, e.g., 'Staff Selection Commission (SSC)', 'Railway Recruitment Board (RRB)', 'UP Police', etc. from the title or content]","seo":{"title":"...","metaDescription":"...","slug":"...","keywords":["..."]},"toolkit":{"startDate":"YYYY-MM-DD","lastDate":"YYYY-MM-DD","states":["..."],"qualifications":["..."]},"thumbnail":{"url":"","alt":"..."},"contentHtml":"..."}

Note for States and Qualifications:
- The primary options for States are: 'All India', 'Delhi', 'Uttar Pradesh (UP)', 'Bihar', 'Rajasthan', 'Madhya Pradesh (MP)', 'Haryana', 'Punjab'. If the job is from any of these states, use these exact spellings. If the job is from another state (e.g. 'Uttarakhand', 'Jharkhand', 'Gujarat', 'Maharashtra', 'West Bengal'), you are completely free to output that state name in the array.
- The primary options for Qualifications are: '10th Pass', '12th Pass (10+2)', 'Graduate', 'Post Graduate', 'B.E. / B.Tech', 'Diploma', 'ITI'. If the job matches any of these, use these exact names. If the job requires another qualification (e.g. 'B.Sc', 'M.Sc', 'B.Com', 'BCA', 'MBA', 'PhD', 'Nursing', 'Law'), you are completely free to output those custom qualifications in the array.`;

  const getFullGeminiPrompt = (title, content) => {
    const prompt = GEMINI_PROMPT_TEMPLATE.replace('{originalTitle}', title || 'the job post');
    return `${prompt}\n\n${content}`;
  };

  const getGeminiReadyHtml = (html) => {
    if (!html) return '';
    const slicedHtml = sliceHtmlFromFirstH2(html);
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = slicedHtml;

    const processNode = (node) => {
      // 1. Text Nodes: Return the text as is
      if (node.nodeType === 3) {
        return node.textContent;
      }

      // 2. Ignore non-content tags
      if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG'].includes(node.nodeName)) {
        return '';
      }

      // 3. Link Nodes: Return the FULL HTML for the link
      if (node.nodeName === 'A') {
        const text = node.textContent.trim();
        const href = node.getAttribute('href');
        if (!text || !href) return node.outerHTML; // Fallback to raw if problematic
        return `<a href="${href}">${text}</a>`;
      }

      // 4. Special handling for links inside simple containers
      if (['STRONG', 'B', 'I', 'EM', 'SPAN'].includes(node.nodeName)) {
        if (node.querySelector('a') && node.childNodes.length === 1) {
          return node.outerHTML;
        }
      }

      // 5. Recurse through children
      let content = '';
      node.childNodes.forEach(child => {
        content += processNode(child);
      });

      // 6. Block-level elements: add newlines to preserve structure
      const blockTags = ['P', 'DIV', 'TR', 'H1', 'H2', 'H3', 'H4', 'H5', 'LI', 'BLOCKQUOTE', 'BR', 'UL', 'OL'];
      if (blockTags.includes(node.nodeName)) {
        const trimmed = content.trim();
        return trimmed ? '\n' + trimmed + '\n' : '';
      }

      // 7. Table Cell handling
      if (node.nodeName === 'TD' || node.nodeName === 'TH') {
        return ' ' + content.trim() + ' | ';
      }

      return content;
    };

    let result = processNode(tempDiv);
    // Final cleanup: remove excessive newlines but keep paragraphs, fix table spacing
    const cleaned = result
      .replace(/\n\s*\n\s*\n+/g, '\n\n')
      .replace(/[ \t]+\|/g, ' |')
      .replace(/\|[ \t]+/g, '| ')
      .trim();
    return cleanExcludedLines(cleaned);
  };

  const getSimplifiedHtml = (fullHtml) => {
    if (!fullHtml) return '';
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = fullHtml;

    // Primary containers that hold meaningful context for links
    const containerSelectors = ['tr', 'li', 'p', 'h1', 'h2', 'h3', 'h4', 'h5'];
    const fragments = [];
    const processedContainers = new Set();

    // Find all anchors
    const anchors = tempDiv.querySelectorAll('a');

    anchors.forEach(a => {
      // Find the most appropriate container for this link
      let bestContainer = null;

      // We look for common block elements
      for (const selector of containerSelectors) {
        const found = a.closest(selector);
        if (found) {
          bestContainer = found;
          // If we found a TR or LI, those are usually the exact units we want
          if (selector === 'tr' || selector === 'li') break;
        }
      }

      const elementToCapture = bestContainer || a;

      if (!processedContainers.has(elementToCapture)) {
        fragments.push(elementToCapture.outerHTML);
        processedContainers.add(elementToCapture);
      }
    });

    return fragments.join('\n\n');
  };

  const extractLinksFromHtml = (html) => {
    if (!html) return [];
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      const anchorTags = doc.querySelectorAll('a');
      const links = [];
      const seenUrls = new Set();

      anchorTags.forEach(a => {
        let href = a.getAttribute('href');
        if (!href) return;
        
        if (href.startsWith('/')) {
          href = `https://sarkariresult.com.cm${href}`;
        }
        
        href = href.trim();
        if (!href || href.startsWith('#') || href.startsWith('javascript:')) return;
        
        if (seenUrls.has(href)) return;
        seenUrls.add(href);

        let text = '';
        
        // Traverse closest <tr> row to capture zone-wise, cutoff, or other cell details
        const parentTr = a.closest('tr');
        if (parentTr) {
          const cells = parentTr.querySelectorAll('td, th');
          const cellTexts = [];
          
          cells.forEach(cell => {
            if (cell.contains(a)) {
              // Use the link text itself for this cell
              const linkTxt = a.textContent.replace(/\s+/g, ' ').trim();
              if (linkTxt) cellTexts.push(linkTxt);
            } else {
              const cellText = cell.textContent.replace(/\s+/g, ' ').trim();
              if (cellText) cellTexts.push(cellText);
            }
          });
          
          let joined = cellTexts.join(' - ');
          
          // Clean up repetitive generic trailing link phrases safely
          joined = joined
            .replace(/\s*-\s*Click\s*Here/gi, '')
            .replace(/\s*-\s*Link\s*Active/gi, '')
            .replace(/\s*-\s*Download/gi, '')
            .trim();

          text = joined || a.textContent.replace(/\s+/g, ' ').trim() || 'Click Here';
        } else {
          // Fallback if not inside a table row
          text = a.textContent.replace(/\s+/g, ' ').trim() || 'Click Here';
        }

        const t = text.toLowerCase();
        const isImportant = t.includes('result') || t.includes('cutoff') || t.includes('score') || t.includes('merit') || t.includes('list') || t.includes('download') || t.includes('click') || t.includes('region') || t.includes('zone');

        links.push({
          text,
          url: href,
          selected: isImportant
        });
      });

      return links;
    } catch (err) {
      console.error("Error parsing html links", err);
      return [];
    }
  };

  const checkSupabaseAndAutofill = async (scrapedLinksList, fallback, cat) => {
    if (!slugPath) return;
    setCheckingSupabase(true);
    try {
      const res = await fetch(`/api/results?category=${cat}`);
      const json = await res.json();
      
      if (json.success && json.grouped) {
        const flatResults = [];
        
        if (json.grouped.today) flatResults.push(...json.grouped.today);
        if (json.grouped.yesterday) flatResults.push(...json.grouped.yesterday);
        if (json.grouped.older) {
          Object.values(json.grouped.older).forEach(arr => flatResults.push(...arr));
        }
        if (json.upcoming) flatResults.push(...json.upcoming);

        const publishedUrls = new Set(flatResults.map(r => r.link));
        
        // Register all sub-link URLs inside published results' links JSON arrays
        flatResults.forEach(r => {
          if (Array.isArray(r.links)) {
            r.links.forEach(sub => publishedUrls.add(sub.url));
          }
        });
        
        let anyPublished = false;
        
        const updatedLinks = scrapedLinksList.map(link => {
          const isPublished = publishedUrls.has(link.url);
          if (isPublished) {
            anyPublished = true;
          }
          return {
            ...link,
            selected: isPublished || link.selected
          };
        });

        setExtractedLinks(updatedLinks);

        const fallbackPublished = publishedUrls.has(fallback);
        if (fallbackPublished || anyPublished) {
          setExistsInSupabase(true);
          
          // Find specific matching results row (either matches main link or has matching sub-link)
          const matchedResult = flatResults.find(r => {
            if (r.link === fallback) return true;
            if (Array.isArray(r.links) && r.links.some(sub => scrapedLinksList.some(sl => sl.url === sub.url))) return true;
            return false;
          });

          if (matchedResult) {
            setIsUpcomingResult(matchedResult.is_upcoming);
            if (matchedResult.date) {
              const d = new Date(matchedResult.date);
              const pad = (n) => String(n).padStart(2, '0');
              setResultDate(`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`);
            }
          }
        } else {
          setExistsInSupabase(false);
        }
      }
    } catch (err) {
      console.error("Supabase check error", err);
    } finally {
      setCheckingSupabase(false);
    }
  };

  useEffect(() => {
    let scrapedLinks = [];
    const fallbackLink = `https://sarkariresult.com.cm/${slugPath}`;

    const isSupabaseTitle = (titleStr) => {
      const t = (titleStr || '').toLowerCase();
      return t.includes('result') || 
             t.includes('admit card') || t.includes('hall ticket') || t.includes('call letter') || 
             t.includes('answer key') || t.includes('answer-key') || 
             t.includes('admission') || t.includes('counseling') || t.includes('josaa') || t.includes('cuet');
    };

    async function fetchContent() {
      try {
        const res = await fetch(`/api/get-html?slug=${slugPath}`);
        const json = await res.json();
        if (json.success) {
          setData(json);
          setEditableHtml(json.html || '');
          const initialTitle = json.title || '';
          setPostTitle(initialTitle);
          scrapedLinks = extractLinksFromHtml(json.html);
          setExtractedLinks(scrapedLinks);
          
          const initialCat = getPublishCategoryFromTitle(initialTitle);
          setSelectedCategory(initialCat);
          
          if (isSupabaseTitle(initialTitle)) {
            setPublisherType('supabase');
            await checkSupabaseAndAutofill(scrapedLinks, fallbackLink, initialCat);
          } else {
            setPublisherType('sanity');
          }
        } else {
          setError(json.error || 'Failed to fetch content');
        }
      } catch (err) {
        console.error("Failed to fetch post HTML", err);
        setError("Error connecting to the API");
      } finally {
        setLoading(false);
      }
    }

    async function checkLocalPost() {
      if (!slugPath) return;
      setCheckingLocal(true);
      try {
        const cleanSlug = slugPath.startsWith('/') ? slugPath.slice(1) : slugPath;
        const res = await fetch(`/api/admin/create-post?slug=${cleanSlug}`);
        const json = await res.json();
        if (json.success) {
          setExistsLocally(json.exists);
          if (json.exists && json.post && json.post.rawPostJson) {
            setPastedJson(json.post.rawPostJson);
            try {
              const parsed = JSON.parse(json.post.rawPostJson);
              setParsedJsonData(parsed);
              if (parsed.postName) setPostTitle(parsed.postName);
            } catch (e) {}
          }
        }
      } catch (err) {
        console.error("Local post check error", err);
      } finally {
        setCheckingLocal(false);
      }
    }

    if (slugPath) {
      fetchContent();
      checkLocalPost();
      fetchSocialShareDetails();
    }
  }, [slugPath]);

  useEffect(() => {
    if (data && extractedLinks.length > 0) {
      const fallbackLink = `https://sarkariresult.com.cm/${slugPath}`;
      checkSupabaseAndAutofill(extractedLinks, fallbackLink, selectedCategory);
    }
  }, [selectedCategory]);

  useEffect(() => {
    const text = rightPaneMode === 'gemini-ready' 
      ? getGeminiReadyHtml(editableHtml) 
      : getPlainTextFromHtml(editableHtml);
    setEditablePlainText(text);
  }, [editableHtml, rightPaneMode]);

  const copyToClipboard = () => {
    let content = editableHtml;
    if (viewMode === 'summary') content = getSimplifiedHtml(editableHtml);
    if (viewMode === 'gemini') content = getFullGeminiPrompt(postTitle, editablePlainText);
    if (viewMode === 'split-edit') content = editablePlainText;

    if (content) {
      navigator.clipboard.writeText(content);
      alert("Content copied to clipboard!");
    }
  };


  const getPublishCategoryFromTitle = (titleStr) => {
    const t = (titleStr || '').toLowerCase();
    if (t.includes('admit card') || t.includes('hall ticket') || t.includes('call letter')) return 'admit-card';
    if (t.includes('answer key') || t.includes('answer-key')) return 'answer-key';
    if (t.includes('admission') || t.includes('counseling') || t.includes('josaa') || t.includes('cuet')) return 'admission';
    return 'result';
  };

  const isResultPost = selectedCategory === 'result';
  const isAdmitCardPost = selectedCategory === 'admit-card';
  const isAnswerKeyPost = selectedCategory === 'answer-key';
  const isAdmissionPost = selectedCategory === 'admission';
  const isSupabasePost = publisherType === 'supabase';

  const getAutoDepartment = () => {
    const t = postTitle.toLowerCase();
    if (t.includes('ssc') || t.includes('staff selection')) return 'SSC (Staff Selection Commission)';
    if (t.includes('rrb') || t.includes('railway')) return 'RRB (Railway Recruitment Board)';
    return 'Other / Central / State Department';
  };

  const publishSocialOnly = async () => {
    if (!videoFile) {
      alert("Please select a video file first.");
      return;
    }
    if (socialJsonError) {
      alert("Please fix the JSON format errors before publishing.");
      return;
    }

    setSocialPublishStatus('uploading');
    setSocialProgress(5);

    try {
      // 1. Get signed upload URL from backend
      const signRes = await fetch(`/api/social-publish?fileName=${encodeURIComponent(videoFile.name)}`);
      if (!signRes.ok) {
        const signData = await signRes.json();
        throw new Error(signData.error || 'Failed to generate signed upload URL.');
      }
      
      const { signedUrl, path: videoPath } = await signRes.json();
      
      // 2. Upload file directly to Supabase storage via signed URL using XHR to track progress
      setSocialProgress(10);
      
      await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('PUT', signedUrl);
        xhr.setRequestHeader('Content-Type', videoFile.type || 'video/mp4');
        
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const percent = (event.loaded / event.total) * 100;
            // Map 0-100% upload progress to 10-50% on progress bar
            setSocialProgress(10 + Math.round(percent * 0.40));
          }
        };
        
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve();
          } else {
            reject(new Error(`Storage upload failed with status ${xhr.status}`));
          }
        };
        
        xhr.onerror = () => reject(new Error('Network error during storage upload.'));
        xhr.send(videoFile);
      });

      // 3. Request backend to publish the post using the uploaded videoPath
      setSocialProgress(55);

      const formData = new FormData();
      formData.append('videoPath', videoPath);
      formData.append('metadata', socialJson);
      formData.append('slug', slugPath);
      
      if (scheduleYoutube && youtubeScheduleTime) {
        // Send as ISO-8601 string format
        formData.append('scheduledTime', new Date(youtubeScheduleTime).toISOString());
      }

      setSocialProgress(60);
      const res = await fetch('/api/social-publish', {
        method: 'POST',
        body: formData
      });

      setSocialProgress(85);
      const resData = await res.json();

      if (res.ok && resData.success) {
        setSocialPublishStatus('success');
        setSocialProgress(100);
        fetchSocialShareDetails(); // Refresh links from database!

        const platforms = [];
        const failures = [];
        if (resData.youtube?.success) {
          platforms.push(`YouTube (Watch: ${resData.youtube.link})`);
        } else if (resData.youtube) {
          failures.push(`YouTube: ${resData.youtube.error || 'Failed'}`);
        }
        
        if (resData.facebook?.success) {
          platforms.push(`Facebook Reel (Watch: ${resData.facebook.link})`);
        } else if (resData.facebook) {
          failures.push(`Facebook Reel: ${resData.facebook.error || 'Failed'}`);
        }
        
        if (resData.instagram?.success) {
          platforms.push(`Instagram Reel (Watch: ${resData.instagram.link})`);
        } else if (resData.instagram) {
          failures.push(`Instagram Reel: ${resData.instagram.error || 'Failed'}`);
        }

        let alertMsg = "";
        if (platforms.length > 0) {
          alertMsg += `✓ Video successfully published to:\n- ${platforms.join('\n- ')}\n\n`;
        }
        if (failures.length > 0) {
          alertMsg += `⚠️ Failed to publish to:\n- ${failures.join('\n- ')}`;
        }
        
        alert(alertMsg || '⚠️ Video processed, but no platforms were fully configured.');
      } else {
        setSocialPublishStatus('error');
        alert(`Social Auto-Post Error: ${resData.error || 'Unknown error occurred.'}`);
      }
    } catch (err) {
      setSocialPublishStatus('error');
      console.error('[Social Auto-Post] Error:', err);
      alert(`Social Auto-Post Network Error: ${err.message}`);
    }
  };

  const publishToSupabase = async () => {
    if (!postTitle) {
      alert("Please provide a title before publishing.");
      return;
    }

    setPublishing(true);
    setPublishStatus(null);

    const selectedLinks = extractedLinks.filter(l => l.selected).map(l => ({
      text: l.text,
      url: l.url
    }));

    const payload = {
      title: postTitle,
      link: `https://sarkariresult.com.cm/${slugPath}`,
      isUpcoming: isUpcomingResult,
      date: new Date(resultDate).toISOString(),
      links: selectedLinks, // Storing the list of direct links inside the single post row!
      category: selectedCategory
    };

    try {
      const res = await fetch('/api/results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (json.success) {
        setPublishStatus('success');
        setExistsInSupabase(true);
        setTimeout(() => setPublishStatus(null), 3000);
        
        const catLabel = isAdmitCardPost ? 'Admit Card' : isAnswerKeyPost ? 'Answer Key' : isAdmissionPost ? 'Admission' : 'Result';
        alert(selectedLinks.length > 0 
          ? `${catLabel} post with ${selectedLinks.length} direct link(s) successfully published to Supabase!` 
          : `${catLabel} successfully published to Supabase!`
        );
      } else {
        setPublishStatus('error');
        alert("Error publishing: " + json.error);
      }
    } catch (err) {
      console.error("Supabase publishing error", err);
      setPublishStatus('error');
      alert("Failed to connect to the publishing API.");
    } finally {
      setPublishing(false);
    }
  };

  const publishLocally = async (autoWithGemini = false) => {
    if (!postTitle) {
      alert("Please provide a title before publishing.");
      return;
    }

    setPublishing(true);
    setPublishStatus(null);

    const cleanSlug = slugPath.startsWith('/') ? slugPath.slice(1) : slugPath;

    let payload = {
      title: postTitle,
      slug: cleanSlug,
      category: 'job'
    };

    if (autoWithGemini) {
      payload.htmlBody = editableHtml;
    } else {
      if (!parsedJsonData) {
        alert("Please paste valid Gemini JSON first.");
        setPublishing(false);
        return;
      }
      payload.title = parsedJsonData.postName || postTitle;
      payload.htmlBody = parsedJsonData.contentHtml;
      payload.rawPostJson = pastedJson;
    }

    try {
      const res = await fetch('/api/admin/create-post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (json.success) {
        setPublishStatus('success');
        setExistsLocally(true);
        setTimeout(() => setPublishStatus(null), 3000);
        alert(autoWithGemini 
          ? "Post successfully created locally (AI generated content appended)!" 
          : "Post successfully created locally using pasted JSON!"
        );
      } else {
        setPublishStatus('error');
        alert("Error creating post locally: " + json.error);
      }
    } catch (err) {
      console.error("Local post creation error", err);
      setPublishStatus('error');
      alert("Failed to connect to the create-post API.");
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="admin-detail-container">
      <div className="header">
        <button className="back-btn" onClick={() => router.back()}>
          <ArrowLeft size={20} /> Back to Admin
        </button>
        <div className="actions">
          {isSupabasePost ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <button
                onClick={() => setPublisherType('sanity')}
                style={{
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  color: '#f87171',
                  padding: '0.5rem 1rem',
                  borderRadius: '0.75rem',
                  fontSize: '0.85rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  transition: 'all 0.2s',
                  height: '40px'
                }}
              >
                Switch to Job Mode (Local JSON)
              </button>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.2)', padding: '0.5rem 1rem', borderRadius: '0.75rem', fontSize: '0.85rem', fontWeight: '700', color: '#60a5fa', height: '40px' }}>
                <Sparkles size={16} /> {isAdmitCardPost ? 'Admit Card Mode' : isAnswerKeyPost ? 'Answer Key Mode' : isAdmissionPost ? 'Admission Mode' : 'Results Mode'}
              </div>
              {existsLocally && (
                <div className="status-badge exists" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.8rem', borderRadius: '2rem', fontSize: '0.85rem', fontWeight: '600', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                  <CheckCircle size={14} /> Already Saved Locally (JSON)
                </div>
              )}
              <div className="status-container">
                {checkingSupabase ? (
                  <div className="status-badge checking" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.8rem', borderRadius: '2rem', fontSize: '0.85rem', fontWeight: '600', background: 'rgba(148, 163, 184, 0.1)', color: '#94a3b8', border: '1px solid rgba(148, 163, 184, 0.2)' }}>
                    <Loader2 size={14} className="spin" /> Checking...
                  </div>
                ) : existsInSupabase ? (
                  <div className="status-badge exists" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.8rem', borderRadius: '2rem', fontSize: '0.85rem', fontWeight: '600', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                    <CheckCircle size={14} /> Already in Supabase
                  </div>
                ) : (
                  <div className="status-badge new" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.8rem', borderRadius: '2rem', fontSize: '0.85rem', fontWeight: '600', background: 'rgba(59, 130, 246, 0.1)', color: '#60a5fa', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
                    <Sparkles size={14} /> Available to Publish
                  </div>
                )}
              </div>
              <button
                onClick={publishToSupabase}
                disabled={publishing}
                style={{
                  background: publishStatus === 'success' ? '#10b981' : '#3b82f6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.75rem',
                  padding: '0.5rem 1.25rem',
                  fontWeight: '700',
                  fontSize: '0.875rem',
                  cursor: publishing ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'all 0.2s',
                  boxShadow: '0 4px 12px rgba(59, 130, 246, 0.2)',
                  height: '40px'
                }}
              >
                {publishing ? <Loader2 size={16} className="spin" /> : publishStatus === 'success' ? <Check size={16} /> : <Send size={16} />}
                {publishing ? (existsInSupabase ? 'Updating...' : 'Publishing...') : publishStatus === 'success' ? (existsInSupabase ? 'Updated!' : 'Published!') : existsInSupabase ? 'Update in Supabase' : 'Publish to Supabase'}
              </button>
            </div>
          ) : (
            <>
              <div className="view-mode-toggles">
                <button className={`toggle-btn ${viewMode === 'raw' ? 'active' : ''}`} onClick={() => setViewMode('raw')}>
                  <Code size={16} /> Raw HTML
                </button>
                <button className={`toggle-btn ${viewMode === 'split-edit' ? 'active' : ''}`} onClick={() => setViewMode('split-edit')}>
                  <Split size={16} /> Split Edit
                </button>
                <button className={`toggle-btn ${viewMode === 'gemini' ? 'active' : ''}`} onClick={() => setViewMode('gemini')}>
                  <Sparkles size={16} /> Gemini Ready
                </button>
                <button className={`toggle-btn ${viewMode === 'summary' ? 'active' : ''}`} onClick={() => setViewMode('summary')}>
                  <ListFilter size={16} /> Links Only
                </button>
                <button className={`toggle-btn ${viewMode === 'preview' ? 'active' : ''}`} onClick={() => setViewMode('preview')}>
                  <Eye size={16} /> Preview
                </button>
                <button className={`toggle-btn ${viewMode === 'paste-json' ? 'active' : ''}`} onClick={() => setViewMode('paste-json')}>
                  <Sparkles size={16} /> Paste JSON
                </button>
              </div>
              <button className="copy-btn" onClick={copyToClipboard}>
                <Copy size={16} /> Copy Content
              </button>

              {viewMode === 'paste-json' ? (
                <button 
                  className="publish-btn" 
                  onClick={() => publishLocally(false)} 
                  disabled={publishing || !parsedJsonData}
                  style={{
                    background: publishStatus === 'success' ? '#10b981' : '#f59e0b',
                    color: 'white',
                    boxShadow: '0 4px 12px rgba(245, 158, 11, 0.2)',
                    height: '40px'
                  }}
                >
                  {publishing ? <Loader2 size={16} className="spin" /> : publishStatus === 'success' ? <Check size={16} /> : <Send size={16} />}
                  {publishing ? 'Publishing...' : publishStatus === 'success' ? 'Published!' : 'Publish Pasted JSON'}
                </button>
              ) : (
                <button 
                  className="publish-btn" 
                  onClick={() => publishLocally(true)} 
                  disabled={publishing}
                  style={{
                    background: publishStatus === 'success' ? '#10b981' : '#3b82f6',
                    color: 'white',
                    boxShadow: '0 4px 12px rgba(59, 130, 246, 0.2)',
                    height: '40px'
                  }}
                >
                  {publishing ? <Loader2 size={16} className="spin" /> : publishStatus === 'success' ? <Check size={16} /> : <Sparkles size={16} />}
                  {publishing ? 'Generating...' : publishStatus === 'success' ? 'Published!' : 'Auto-Publish with Gemini'}
                </button>
              )}
            </>
          )}
        </div>
      </div>

      <div className="content-area glass-card">
        {isSupabasePost ? (
          <div className="supabase-editor-content">
            <div style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '1rem', marginBottom: '0.5rem' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#60a5fa', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles size={22} /> {isAdmitCardPost ? 'Sarkari Admit Cards Publisher' : isAnswerKeyPost ? 'Sarkari Answer Keys Publisher' : isAdmissionPost ? 'Sarkari Admissions Publisher' : 'Sarkari Results Publisher'}
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '0.9rem', margin: '0.25rem 0 0 0' }}>
                {isAdmitCardPost 
                  ? 'Publish hall tickets, exam call letters, and admit cards directly to Supabase Admit Cards Dashboard.' 
                  : isAnswerKeyPost 
                    ? 'Publish official exam answer keys, response sheets, and objections directly to Supabase Answer Keys Dashboard.' 
                    : isAdmissionPost
                      ? 'Publish college/university admissions, counseling procedures, and merit lists directly to Supabase Admissions Dashboard.'
                      : 'Publish exam scorecards, results, and merit lists directly to Supabase Results Dashboard.'}
              </p>
            </div>
            <div className="admin-grid-two-col">
              {/* Left Form */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: '600', color: '#cbd5e1' }}>Select Category (Manually Override if needed)</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => {
                      setSelectedCategory(e.target.value);
                      setIsCategoryManual(true);
                    }}
                    style={{
                      background: 'rgba(0, 0, 0, 0.3)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: '0.5rem',
                      padding: '0.75rem 1rem',
                      color: 'white',
                      fontSize: '0.95rem',
                      width: '100%',
                      outline: 'none',
                      cursor: 'pointer',
                      marginBottom: '0.5rem'
                    }}
                  >
                    <option value="result" style={{ background: '#1e293b', color: 'white' }}>Sarkari Result</option>
                    <option value="admit-card" style={{ background: '#1e293b', color: 'white' }}>Admit Card</option>
                    <option value="answer-key" style={{ background: '#1e293b', color: 'white' }}>Answer Key</option>
                    <option value="admission" style={{ background: '#1e293b', color: 'white' }}>Admission</option>
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: '600', color: '#cbd5e1' }}>{isAdmitCardPost ? 'Admit Card Title' : isAnswerKeyPost ? 'Answer Key Title' : isAdmissionPost ? 'Admission Title' : 'Result Title'}</label>
                  <input
                    type="text"
                    value={postTitle}
                    onChange={(e) => {
                      const newTitle = e.target.value;
                      setPostTitle(newTitle);
                      if (!isCategoryManual) {
                        const inferred = getPublishCategoryFromTitle(newTitle);
                        setSelectedCategory(inferred);
                      }
                    }}
                    style={{
                      background: 'rgba(0, 0, 0, 0.3)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: '0.5rem',
                      padding: '0.75rem 1rem',
                      color: 'white',
                      fontSize: '0.95rem',
                      width: '100%',
                      outline: 'none'
                    }}
                    placeholder={isAdmitCardPost ? 'Admit Card Title...' : isAnswerKeyPost ? 'Answer Key Title...' : isAdmissionPost ? 'Admission Title...' : 'Result Title...'}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: '600', color: '#cbd5e1' }}>Direct {isAdmitCardPost ? 'Admit Card' : isAnswerKeyPost ? 'Answer Key' : isAdmissionPost ? 'Admission' : 'Result'} / Notification Link</label>
                  <input
                    type="text"
                    value={`https://sarkariresult.com.cm/${slugPath}`}
                    disabled
                    style={{
                      background: 'rgba(255, 255, 255, 0.03)',
                      border: '1px solid rgba(255, 255, 255, 0.05)',
                      borderRadius: '0.5rem',
                      padding: '0.75rem 1rem',
                      color: '#64748b',
                      fontSize: '0.95rem',
                      cursor: 'not-allowed',
                      width: '100%'
                    }}
                  />
                </div>
                <div className="admin-grid-two-col-small">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: '600', color: '#cbd5e1' }}>Release Date & Time (IST)</label>
                    <input
                      type="datetime-local"
                      value={resultDate}
                      onChange={(e) => setResultDate(e.target.value)}
                      style={{
                        background: 'rgba(0, 0, 0, 0.3)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '0.5rem',
                        padding: '0.75rem 1rem',
                        color: 'white',
                        fontSize: '0.95rem',
                        width: '100%',
                        outline: 'none'
                      }}
                    />
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: '600', color: '#cbd5e1' }}>Auto-detected Department</label>
                    <div style={{
                      background: 'rgba(59, 130, 246, 0.08)',
                      border: '1px solid rgba(59, 130, 246, 0.2)',
                      borderRadius: '0.5rem',
                      padding: '0.75rem 1rem',
                      color: '#60a5fa',
                      fontSize: '0.9rem',
                      fontWeight: '600',
                      display: 'flex',
                      alignItems: 'center',
                      height: '46px'
                    }}>
                      {getAutoDepartment()}
                    </div>
                  </div>
                </div>

                {/* Important Links Extracted Block */}
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                  background: 'rgba(0, 0, 0, 0.2)',
                  border: '1px solid rgba(255, 255, 255, 0.05)',
                  borderRadius: '1rem',
                  padding: '1.25rem'
                }}>
                  <h4 style={{ margin: 0, fontSize: '0.9rem', color: '#eab308', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Sparkles size={14} style={{ color: '#eab308' }} /> Select Direct Links to Publish
                  </h4>
                  <p style={{ color: '#94a3b8', fontSize: '0.75rem', margin: 0, lineHeight: 1.4 }}>
                    Scraped post me se important links extract kiye gaye hain. Jin links ko aap check karenge, sirf wahi direct buttons bankar publish honge. Agar koi checked nahi hoga, to fallback scraped post URL hi publish hoga.
                  </p>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '180px', overflowY: 'auto', paddingRight: '0.25rem', marginTop: '0.25rem' }}>
                    {extractedLinks.length === 0 ? (
                      <p style={{ color: '#64748b', fontSize: '0.8rem', fontStyle: 'italic', margin: '0.5rem 0' }}>No external links found in HTML.</p>
                    ) : (
                      extractedLinks.map((item, index) => (
                        <div key={index} style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.6rem',
                          background: item.selected ? 'rgba(59, 130, 246, 0.05)' : 'rgba(255, 255, 255, 0.01)',
                          border: item.selected ? '1px solid rgba(59, 130, 246, 0.15)' : '1px solid rgba(255, 255, 255, 0.03)',
                          borderRadius: '0.5rem',
                          padding: '0.5rem 0.75rem',
                          transition: 'all 0.2s'
                        }}>
                          <input
                            type="checkbox"
                            checked={item.selected}
                            onChange={(e) => {
                              const updated = [...extractedLinks];
                              updated[index].selected = e.target.checked;
                              setExtractedLinks(updated);
                            }}
                            style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                          />
                          <div style={{ display: 'flex', flexDirection: 'column', width: '100%', overflow: 'hidden' }}>
                            <input
                              type="text"
                              value={item.text}
                              onChange={(e) => {
                                const updated = [...extractedLinks];
                                updated[index].text = e.target.value;
                                setExtractedLinks(updated);
                              }}
                              style={{
                                background: 'transparent',
                                border: 'none',
                                borderBottom: '1px dashed rgba(255,255,255,0.08)',
                                color: '#cbd5e1',
                                fontSize: '0.85rem',
                                fontWeight: '600',
                                padding: '0 0 1px 0',
                                width: '100%',
                                outline: 'none'
                              }}
                            />
                            <span style={{ fontSize: '0.7rem', color: '#64748b', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', marginTop: '1px' }}>
                              {item.url}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(249, 115, 22, 0.05)', border: '1px solid rgba(249, 115, 22, 0.15)', borderRadius: '0.75rem', padding: '1rem' }}>
                  <input
                    type="checkbox"
                    id="isUpcomingResult"
                    checked={isUpcomingResult}
                    onChange={(e) => setIsUpcomingResult(e.target.checked)}
                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label htmlFor="isUpcomingResult" style={{ fontSize: '0.9rem', fontWeight: '700', color: '#f97316', cursor: 'pointer' }}>
                      Mark as Upcoming {isAdmitCardPost ? 'Admit Card' : isAnswerKeyPost ? 'Answer Key' : isAdmissionPost ? 'Admission' : 'Result'} (Coming Soon)
                    </label>
                    <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                      Is option ko tick karne par {isAdmitCardPost ? 'admit card' : isAnswerKeyPost ? 'answer key' : isAdmissionPost ? 'admission' : 'result'} "Upcoming Section" me disabled link ke sath show hoga.
                    </span>
                  </div>
                </div>

                <button
                  onClick={publishToSupabase}
                  disabled={publishing}
                  style={{
                    background: publishStatus === 'success' ? '#10b981' : '#3b82f6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.75rem',
                    padding: '1rem',
                    fontWeight: '700',
                    fontSize: '1rem',
                    cursor: publishing ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    transition: 'all 0.2s',
                    boxShadow: '0 4px 12px rgba(59, 130, 246, 0.25)',
                    width: '100%'
                  }}
                >
                  {publishing ? <Loader2 size={20} className="spin" /> : publishStatus === 'success' ? <Check size={20} /> : <Send size={20} />}
                  {publishing 
                    ? (existsInSupabase ? 'Updating in Supabase...' : 'Publishing to Supabase...') 
                    : publishStatus === 'success' 
                      ? 'Published Successfully!' 
                      : existsInSupabase 
                        ? `Update ${isAdmitCardPost ? 'Admit Card' : isAnswerKeyPost ? 'Answer Key' : isAdmissionPost ? 'Admission' : 'Result'} in Supabase` 
                        : `Publish to Sarkari ${isAdmitCardPost ? 'Admit Cards' : isAnswerKeyPost ? 'Answer Keys' : isAdmissionPost ? 'Admissions' : 'Results'} Dashboard`}
                </button>
              </div>

              {/* Right Preview Card */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: '700', color: '#94a3b8', margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Live {isAdmitCardPost ? 'Admit Card' : isAnswerKeyPost ? 'Answer Key' : isAdmissionPost ? 'Admission' : 'Result'} Card Preview
                </h4>

                <div className="live-preview-card">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', maxWidth: '70%' }}>
                    <h3 style={{ margin: 0, fontSize: '1.025rem', fontWeight: '600', color: '#cbd5e1', lineHeight: '1.4' }}>
                      {postTitle || (isAdmitCardPost ? 'Example Admit Card Post Title 2026' : isAnswerKeyPost ? 'Example Answer Key Post Title 2026' : 'Example Result Post Title 2026')}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.75rem', color: '#64748b', fontWeight: '600' }}>
                      <span style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '0.1rem 0.4rem', borderRadius: '0.25rem' }}>
                        {postTitle.toLowerCase().includes('ssc') ? 'SSC' : postTitle.toLowerCase().includes('rrb') ? 'RRB' : 'OTHER'}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Clock size={12} /> {new Date(resultDate).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}
                      </span>
                      {isUpcomingResult && (
                        <span style={{ background: 'rgba(249, 115, 22, 0.1)', color: '#f97316', border: '1px solid rgba(249, 115, 22, 0.2)', padding: '0.1rem 0.4rem', borderRadius: '0.25rem' }}>
                          {isAdmitCardPost ? 'Release Soon' : isAnswerKeyPost ? 'Expected' : isAdmissionPost ? 'Open Soon' : 'Coming Soon'}
                        </span>
                      )}
                    </div>
                  </div>
                  {isUpcomingResult ? (
                    <button disabled className="preview-action-btn" style={{
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid rgba(255,255,255,0.05)',
                      color: '#475569',
                      cursor: 'not-allowed'
                    }}>
                      Link Inactive
                    </button>
                  ) : (
                    <div className="preview-action-btn" style={{
                      background: 'rgba(59, 130, 246, 0.1)',
                      border: '1px solid rgba(59, 130, 246, 0.2)',
                      color: '#60a5fa'
                    }}>
                      Check Now <ArrowRight size={14} />
                    </div>
                  )}
                </div>

                <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px dashed rgba(255, 255, 255, 0.08)', borderRadius: '1rem', padding: '1.25rem', color: '#94a3b8', fontSize: '0.85rem', lineHeight: 1.6 }}>
                  <h5 style={{ margin: '0 0 0.5rem 0', fontWeight: '700', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <AlertCircle size={14} style={{ color: '#eab308' }} /> AdSense & Verification Guidelines
                  </h5>
                  Apne {isAdmitCardPost ? 'admit cards' : isAnswerKeyPost ? 'answer keys' : isAdmissionPost ? 'admissions' : 'results'} ko direct dynamic page par render karne ke liye <strong>Publish to Sarkari {isAdmitCardPost ? 'Admit Cards' : isAnswerKeyPost ? 'Answer Keys' : isAdmissionPost ? 'Admissions' : 'Results'}</strong> button click karein. Ye database me data inject karega aur sitemap list me index safe configuration update kar dega, jisse AdSense approval rate optimal rahega.
                </div>

                {/* 📋 Gemini Social Prompt Generator Card */}
                <div style={{
                  background: 'rgba(30, 41, 59, 0.4)',
                  border: '1px dashed rgba(59, 130, 246, 0.3)',
                  borderRadius: '1.25rem',
                  padding: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem',
                  backdropFilter: 'blur(16px)',
                  boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.2)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '0.5rem' }}>
                    <Sparkles size={18} style={{ color: '#eab308' }} />
                    <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: '800', color: '#f8fafc' }}>
                      Gemini Social Video Prompt
                    </h4>
                  </div>
                  <p style={{ color: '#94a3b8', fontSize: '0.8rem', margin: 0, lineHeight: 1.4 }}>
                    Apni requirements ke according prompt choose karein aur Gemini me paste karein. Gemini standard guidelines ke according exact values dynamically compute karega:
                  </p>

                  {/* Tab Selector */}
                  <div style={{ display: 'flex', background: 'rgba(0, 0, 0, 0.2)', padding: '4px', borderRadius: '0.75rem', gap: '4px' }}>
                    <button
                      type="button"
                      onClick={() => setActivePromptTab('json')}
                      style={{
                        flex: 1,
                        background: activePromptTab === 'json' ? '#eab308' : 'transparent',
                        color: activePromptTab === 'json' ? '#0f172a' : '#94a3b8',
                        border: 'none',
                        borderRadius: '0.5rem',
                        padding: '0.5rem',
                        fontSize: '0.75rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      Social JSON Metadata Only
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePromptTab('combo')}
                      style={{
                        flex: 1,
                        background: activePromptTab === 'combo' ? '#eab308' : 'transparent',
                        color: activePromptTab === 'combo' ? '#0f172a' : '#94a3b8',
                        border: 'none',
                        borderRadius: '0.5rem',
                        padding: '0.5rem',
                        fontSize: '0.75rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      Video Script + JSON Combo
                    </button>
                  </div>
                  
                  <div style={{
                    background: 'rgba(0, 0, 0, 0.3)',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                    borderRadius: '0.75rem',
                    padding: '1rem',
                    maxHeight: '180px',
                    overflowY: 'auto',
                    fontSize: '0.75rem',
                    fontFamily: 'monospace',
                    color: '#cbd5e1',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-all',
                    lineHeight: '1.4'
                  }}>
                    {activePromptTab === 'json' ? (
                      "Write the perfect social media metadata JSON for the job post: \"" + (postTitle || 'Job Post Update') + "\".\n" +
                      "We have a video update about this post and want to publish it to our YouTube channel, Facebook Page, and Instagram Reels.\n" +
                      "Analyze the recruiting body (like SSC, Railway, UPSC, Banking, State Police, etc.) and generate 5+ highly relevant, trending hashtags/tags (e.g. #sscjobs, #ssccgl, #mts, #rrb, #railwayjobs, #policebharti, etc.) that will maximize the video's reach.\n\n" +
                      "Write three completely unique, separate descriptions/captions for YouTube, Facebook, and Instagram so they do not look generic or repetitive:\n" +
                      "- YouTube: Write a highly engaging Hinglish description (using Devanagari script for Hindi words and English letters for technical terms). It must highlight key details (eligibility, last date, etc.) and include the official direct link:\n" +
                      "  🔗 https://sarkariresultcorner.com/" + (slugPath || '') + "\n" +
                      "- Facebook: Write a short, punchy Facebook post in Hinglish with eye-catching emojis (🚨, 📌, 👉) and the direct clickable link:\n" +
                      "  https://sarkariresultcorner.com/" + (slugPath || '') + "\n" +
                      "- Instagram: Write an engaging caption with emojis. Since links are not clickable on Instagram, strictly tell the user to visit the Bio link: \"👉 Direct details links are available in our Bio! Visit @gk_current_affairs_quiz\"\n\n" +
                      "Output strictly in the following JSON format so I can copy-paste it directly into my JSON editor:\n" +
                      "{\n" +
                      "  \"youtube\": {\n" +
                      "    \"title\": \"[Insert an eye-catching YouTube Video Title, e.g., '" + (postTitle || 'Job') + " Recruitment 2026 Live Updates! Form Kaise Bharein?']\",\n" +
                      "    \"description\": \"[Highly engaging Hinglish description using Devanagari script for Hindi words, including direct link]\",\n" +
                      "    \"tags\": [\"sarkarijob\", \"jobupdate\", \"recruitment2026\", \"[trendingTag1]\", \"[trendingTag2]\", \"[customTag3]\"]\n" +
                      "  },\n" +
                      "  \"facebook\": {\n" +
                      "    \"title\": \"[High-converting Facebook Video Title, e.g., '" + (postTitle || 'Job') + " Recruitment 2026: Online Form Out now!']\",\n" +
                      "    \"description\": \"[Short punchy Hinglish post with emojis and direct link]\"\n" +
                      "  },\n" +
                      "  \"instagram\": {\n" +
                      "    \"description\": \"[Engaging caption with emojis telling user to visit link in Bio]\",\n" +
                      "    \"collaborators\": [\"govtjobsdetail\"]\n" +
                      "  }\n" +
                      "}\n\n" +
                      "Return ONLY this valid JSON object. Do not wrap it in markdown block, do not write any additional explanation before or after."
                    ) : (
                      "Write a highly engaging YouTube Short/Video recruitment script AND the social media metadata JSON for the job post: \"" + (postTitle || 'Job Post Update') + "\".\n\n" +
                      "PART 1: VIDEO SCRIPT\n" +
                      "Write an energetic, fast-paced video script in Hinglish (using Devanagari script for Hindi words and English letters for technical terms). Use an interactive style suitable for voiceover (under 60 seconds). Detail the post name, vacancy count, application starting & last dates, application fee, and eligibility checklist clearly.\n\n" +
                      "PART 2: SOCIAL METADATA JSON\n" +
                      "Analyze the recruiting body (like SSC, Railway, UPSC, State Police, etc.) and generate 5+ highly relevant, trending hashtags/tags that will maximize the video's reach.\n" +
                      "Write three completely unique, separate descriptions/captions for YouTube, Facebook, and Instagram so they do not look generic or repetitive:\n" +
                      "- YouTube: Write a highly engaging Hinglish description (using Devanagari script for Hindi words and English letters for technical terms). It must highlight key details (eligibility, last date, etc.) and include the official direct link:\n" +
                      "  🔗 https://sarkariresultcorner.com/" + (slugPath || '') + "\n" +
                      "- Facebook: Write a short, punchy Facebook post in Hinglish with eye-catching emojis (🚨, 📌, 👉) and the direct clickable link:\n" +
                      "  https://sarkariresultcorner.com/" + (slugPath || '') + "\n" +
                      "- Instagram: Write an engaging caption with emojis. Since links are not clickable on Instagram, strictly tell the user to visit the Bio link: \"👉 Direct details links are available in our Bio! Visit @gk_current_affairs_quiz\"\n\n" +
                      "Output the JSON strictly in the following format at the end of your response, wrapped inside a JSON code block:\n" +
                      "{\n" +
                      "  \"youtube\": {\n" +
                      "    \"title\": \"[Eye-catching YouTube Title]\",\n" +
                      "    \"description\": \"[Engaging Hinglish description with link]\",\n" +
                      "    \"tags\": [\"sarkarijob\", \"jobupdate\", \"recruitment2026\", \"[trendingTag1]\", \"[trendingTag2]\"]\n" +
                      "  },\n" +
                      "  \"facebook\": {\n" +
                      "    \"title\": \"[High-converting Facebook Title]\",\n" +
                      "    \"description\": \"[Short punchy Hinglish post with emojis and link]\"\n" +
                      "  },\n" +
                      "  \"instagram\": {\n" +
                      "    \"description\": \"[Engaging caption with emojis telling user to visit link in Bio]\"\n" +
                      "  }\n" +
                      "}"
                    )}
                  </div>
                  
                  <button
                    type="button"
                    onClick={() => {
                      const promptText = activePromptTab === 'json' 
                        ? ("Write the perfect social media metadata JSON for the job post: \"" + (postTitle || 'Job Post Update') + "\".\n" +
                           "We have a video update about this post and want to publish it to our YouTube channel, Facebook Page, and Instagram Reels.\n" +
                           "Analyze the recruiting body (like SSC, Railway, UPSC, Banking, State Police, etc.) and generate 5+ highly relevant, trending hashtags/tags (e.g. #sscjobs, #ssccgl, #mts, #rrb, #railwayjobs, #policebharti, etc.) that will maximize the video's reach.\n\n" +
                           "Write three completely unique, separate descriptions/captions for YouTube, Facebook, and Instagram so they do not look generic or repetitive:\n" +
                           "- YouTube: Write a highly engaging Hinglish description (using Devanagari script for Hindi words and English letters for technical terms). It must highlight key details (eligibility, last date, etc.) and include the official direct link:\n" +
                           "  🔗 https://sarkariresultcorner.com/" + (slugPath || '') + "\n" +
                           "- Facebook: Write a short, punchy Facebook post in Hinglish with eye-catching emojis (🚨, 📌, 👉) and the direct clickable link:\n" +
                           "  https://sarkariresultcorner.com/" + (slugPath || '') + "\n" +
                           "- Instagram: Write an engaging caption with emojis. Since links are not clickable on Instagram, strictly tell the user to visit the Bio link: \"👉 Direct details links are available in our Bio! Visit @gk_current_affairs_quiz\"\n\n" +
                           "Output strictly in the following JSON format so I can copy-paste it directly into my JSON editor:\n" +
                           "{\n" +
                           "  \"youtube\": {\n" +
                           "    \"title\": \"[Insert an eye-catching YouTube Video Title, e.g., '" + (postTitle || 'Job') + " Recruitment 2026 Live Updates! Form Kaise Bharein?']\",\n" +
                           "    \"description\": \"[Highly engaging Hinglish description using Devanagari script for Hindi words, including direct link]\",\n" +
                           "    \"tags\": [\"sarkarijob\", \"jobupdate\", \"recruitment2026\", \"[trendingTag1]\", \"[trendingTag2]\", \"[customTag3]\"]\n" +
                           "  },\n" +
                           "  \"facebook\": {\n" +
                           "    \"title\": \"[High-converting Facebook Video Title, e.g., '" + (postTitle || 'Job') + " Recruitment 2026: Online Form Out now!']\",\n" +
                           "    \"description\": \"[Short punchy Hinglish post with emojis and direct link]\"\n" +
                           "  },\n" +
                           "  \"instagram\": {\n" +
                           "    \"description\": \"[Engaging caption with emojis telling user to visit link in Bio]\"\n" +
                           "  }\n" +
                           "}\n\n" +
                           "Return ONLY this valid JSON object. Do not wrap it in markdown block, do not write any additional explanation before or after.")
                        : ("Write a highly engaging YouTube Short/Video recruitment script AND the social media metadata JSON for the job post: \"" + (postTitle || 'Job Post Update') + "\".\n\n" +
                           "PART 1: VIDEO SCRIPT\n" +
                           "Write an energetic, fast-paced video script in Hinglish (using Devanagari script for Hindi words and English letters for technical terms). Use an interactive style suitable for voiceover (under 60 seconds). Detail the post name, vacancy count, application starting & last dates, application fee, and eligibility checklist clearly.\n\n" +
                           "PART 2: SOCIAL METADATA JSON\n" +
                           "Analyze the recruiting body (like SSC, Railway, UPSC, State Police, etc.) and generate 5+ highly relevant, trending hashtags/tags that will maximize the video's reach.\n" +
                           "Write three completely unique, separate descriptions/captions for YouTube, Facebook, and Instagram so they do not look generic or repetitive:\n" +
                           "- YouTube: Write a highly engaging Hinglish description (using Devanagari script for Hindi words and English letters for technical terms). It must highlight key details (eligibility, last date, etc.) and include the official direct link:\n" +
                           "  🔗 https://sarkariresultcorner.com/" + (slugPath || '') + "\n" +
                           "- Facebook: Write a short, punchy Facebook post in Hinglish with eye-catching emojis (🚨, 📌, 👉) and the direct clickable link:\n" +
                           "  https://sarkariresultcorner.com/" + (slugPath || '') + "\n" +
                           "- Instagram: Write an engaging caption with emojis. Since links are not clickable on Instagram, strictly tell the user to visit the Bio link: \"👉 Direct details links are available in our Bio! Visit @gk_current_affairs_quiz\"\n\n" +
                           "Output the JSON strictly in the following format at the end of your response, wrapped inside a JSON code block:\n" +
                           "{\n" +
                           "  \"youtube\": {\n" +
                           "    \"title\": \"[Eye-catching YouTube Title]\",\n" +
                           "    \"description\": \"[Engaging Hinglish description with link]\",\n" +
                           "    \"tags\": [\"sarkarijob\", \"jobupdate\", \"recruitment2026\", \"[trendingTag1]\", \"[trendingTag2]\"]\n" +
                           "  },\n" +
                           "  \"facebook\": {\n" +
                           "    \"title\": \"[High-converting Facebook Title]\",\n" +
                           "    \"description\": \"[Short punchy Hinglish post with emojis and link]\"\n" +
                           "  },\n" +
                           "  \"instagram\": {\n" +
                           "    \"description\": \"[Engaging caption with emojis telling user to visit link in Bio]\"\n" +
                           "  }\n" +
                           "}");
                      navigator.clipboard.writeText(promptText);
                      alert(activePromptTab === 'json' ? "Gemini Social JSON Prompt copied!" : "Gemini Video Script + JSON Prompt copied!");
                    }}
                    style={{
                      background: 'rgba(234, 179, 8, 0.1)',
                      border: '1px solid rgba(234, 179, 8, 0.25)',
                      color: '#eab308',
                      borderRadius: '0.5rem',
                      padding: '0.5rem',
                      fontSize: '0.8rem',
                      fontWeight: '700',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '4px',
                      transition: 'all 0.2s'
                    }}
                  >
                    <Copy size={14} /> Copy Selected Prompt
                  </button>
                </div>
                
{/* 📱 Social Video Auto-Post Dashboard Card */}
                <div style={{
                  background: 'rgba(15, 23, 42, 0.4)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '1.25rem',
                  padding: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1.25rem',
                  backdropFilter: 'blur(16px)',
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'between', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Sparkles size={18} style={{ color: '#3b82f6' }} />
                      <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: '800', color: '#f8fafc' }}>
                        Social Video Auto-Post
                      </h4>
                    </div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', fontWeight: '700', color: isSocialEnabled ? '#10b981' : '#64748b', cursor: 'pointer', marginLeft: 'auto' }}>
                      <input
                        type="checkbox"
                        checked={isSocialEnabled}
                        onChange={(e) => setIsSocialEnabled(e.target.checked)}
                        style={{ cursor: 'pointer', width: '15px', height: '15px' }}
                      />
                      {isSocialEnabled ? 'Enabled' : 'Disabled'}
                    </label>
                  </div>

                  {/* Drag and Drop Zone */}
                  <div
                    onDragOver={handleVideoDragOver}
                    onDrop={handleVideoDrop}
                    onClick={() => document.getElementById('socialVideoInput').click()}
                    style={{
                      border: videoFile ? '1px solid rgba(16, 185, 129, 0.3)' : '2px dashed rgba(255, 255, 255, 0.15)',
                      borderRadius: '0.75rem',
                      padding: '1.5rem',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      background: videoFile ? 'rgba(16, 185, 129, 0.03)' : 'rgba(0, 0, 0, 0.2)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      textAlign: 'center'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#3b82f6';
                      e.currentTarget.style.background = 'rgba(59, 130, 246, 0.02)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = videoFile ? 'rgba(16, 185, 129, 0.3)' : 'rgba(255, 255, 255, 0.15)';
                      e.currentTarget.style.background = videoFile ? 'rgba(16, 185, 129, 0.03)' : 'rgba(0, 0, 0, 0.2)';
                    }}
                  >
                    <input
                      type="file"
                      id="socialVideoInput"
                      accept="video/*"
                      onChange={handleVideoSelect}
                      style={{ display: 'none' }}
                    />
                    {videoFile ? (
                      <>
                        <CheckCircle size={32} style={{ color: '#10b981' }} />
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#f1f5f9', wordBreak: 'break-all', padding: '0 0.5rem' }}>
                            {videoFile.name}
                          </span>
                          <span style={{ fontSize: '0.7rem', color: '#64748b' }}>
                            Size: {(videoFile.size / (1024 * 1024)).toFixed(2)} MB
                          </span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setVideoFile(null);
                            setIsSocialEnabled(false);
                          }}
                          style={{
                            background: 'rgba(239, 68, 68, 0.1)',
                            border: '1px solid rgba(239, 68, 68, 0.2)',
                            color: '#ef4444',
                            borderRadius: '0.5rem',
                            padding: '0.25rem 0.75rem',
                            fontSize: '0.75rem',
                            fontWeight: '700',
                            marginTop: '0.5rem',
                            cursor: 'pointer'
                          }}
                        >
                          Remove Video
                        </button>
                      </>
                    ) : (
                      <>
                        <Sparkles size={32} style={{ color: '#64748b' }} />
                        <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#cbd5e1' }}>
                          Drag & drop video here, or click to browse
                        </span>
                        <span style={{ fontSize: '0.7rem', color: '#64748b' }}>
                          Supports .mp4, .mov, .m4v up to 100MB
                        </span>
                      </>
                    )}
                  </div>

                  {/* JSON Metadata Editor */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'between' }}>
                      <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#cbd5e1' }}>
                        Social Media JSON Input Data
                      </label>
                      {socialJsonError && (
                        <span style={{ fontSize: '0.7rem', color: '#f87171', fontWeight: '600', marginLeft: 'auto' }}>
                          ⚠️ Invalid JSON format
                        </span>
                      )}
                    </div>
                    <textarea
                      value={socialJson}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSocialJson(val);
                        try {
                          JSON.parse(val);
                          setSocialJsonError(null);
                        } catch (err) {
                          setSocialJsonError(err.message);
                        }
                      }}
                      style={{
                        background: 'rgba(0, 0, 0, 0.4)',
                        border: socialJsonError ? '1px solid rgba(239, 68, 68, 0.4)' : '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '0.75rem',
                        padding: '0.75rem 1rem',
                        color: '#cbd5e1',
                        fontSize: '0.8rem',
                        fontFamily: 'monospace',
                        width: '100%',
                        height: '140px',
                        outline: 'none',
                        resize: 'none',
                        lineHeight: '1.4'
                      }}
                      placeholder="Enter JSON metadata..."
                    />
                  </div>

                  {/* YouTube Scheduling Controls */}
                  <div style={{
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                    borderRadius: '0.75rem',
                    padding: '1rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.75rem'
                  }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.85rem', color: '#cbd5e1', fontWeight: '700', margin: 0 }}>
                      <input
                        type="checkbox"
                        checked={scheduleYoutube}
                        onChange={(e) => setScheduleYoutube(e.target.checked)}
                        style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                      />
                      📅 Schedule YouTube Release
                    </label>
                    {scheduleYoutube && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.2rem' }}>
                        <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
                          <button
                            type="button"
                            onClick={() => setScheduleType('evening')}
                            style={{
                              flex: 1,
                              background: scheduleType === 'evening' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(0, 0, 0, 0.2)',
                              border: scheduleType === 'evening' ? '1px solid #3b82f6' : '1px solid rgba(255, 255, 255, 0.08)',
                              color: scheduleType === 'evening' ? '#60a5fa' : '#94a3b8',
                              padding: '0.45rem 0.5rem',
                              borderRadius: '0.5rem',
                              fontSize: '0.75rem',
                              fontWeight: '700',
                              cursor: 'pointer',
                              transition: 'all 0.2s'
                            }}
                          >
                            🌆 Evening (5 PM)
                          </button>
                          <button
                            type="button"
                            onClick={() => setScheduleType('morning')}
                            style={{
                              flex: 1,
                              background: scheduleType === 'morning' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(0, 0, 0, 0.2)',
                              border: scheduleType === 'morning' ? '1px solid #3b82f6' : '1px solid rgba(255, 255, 255, 0.08)',
                              color: scheduleType === 'morning' ? '#60a5fa' : '#94a3b8',
                              padding: '0.45rem 0.5rem',
                              borderRadius: '0.5rem',
                              fontSize: '0.75rem',
                              fontWeight: '700',
                              cursor: 'pointer',
                              transition: 'all 0.2s'
                            }}
                          >
                            🌅 Morning (11 AM)
                          </button>
                          <button
                            type="button"
                            onClick={() => setScheduleType('custom')}
                            style={{
                              flex: 1,
                              background: scheduleType === 'custom' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(0, 0, 0, 0.2)',
                              border: scheduleType === 'custom' ? '1px solid #3b82f6' : '1px solid rgba(255, 255, 255, 0.08)',
                              color: scheduleType === 'custom' ? '#60a5fa' : '#94a3b8',
                              padding: '0.45rem 0.5rem',
                              borderRadius: '0.5rem',
                              fontSize: '0.75rem',
                              fontWeight: '700',
                              cursor: 'pointer',
                              transition: 'all 0.2s'
                            }}
                          >
                            ⚙️ Custom
                          </button>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                          <span style={{ fontSize: '0.75rem', color: '#cbd5e1', fontWeight: '600' }}>
                            Will go live on: <span style={{ color: '#60a5fa' }}>{youtubeScheduleTime ? new Date(youtubeScheduleTime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'Select time'}</span>
                          </span>
                          {scheduleType === 'custom' && (
                            <input
                              type="datetime-local"
                              value={youtubeScheduleTime}
                              onChange={(e) => setYoutubeScheduleTime(e.target.value)}
                              style={{
                                background: 'rgba(0, 0, 0, 0.4)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: '0.5rem',
                                padding: '0.5rem 0.75rem',
                                color: 'white',
                                fontSize: '0.85rem',
                                width: '100%',
                                outline: 'none',
                                marginTop: '0.2rem'
                              }}
                            />
                          )}
                        </div>
                        <span style={{ fontSize: '0.7rem', color: '#64748b', lineHeight: '1.4' }}>
                          ℹ️ Scheduled posts will be uploaded as Private and released automatically at the selected time.
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Upload Progress Indicator */}
                  {socialPublishStatus !== 'idle' && (
                    <div style={{
                      background: 'rgba(0, 0, 0, 0.3)',
                      border: '1px solid rgba(255, 255, 255, 0.05)',
                      borderRadius: '0.75rem',
                      padding: '1rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: '700' }}>
                        <span style={{
                          color: socialPublishStatus === 'uploading' 
                            ? '#60a5fa' 
                            : socialPublishStatus === 'success' 
                              ? '#10b981' 
                              : '#f87171'
                        }}>
                          {socialPublishStatus === 'uploading' 
                            ? '🚀 Uploading Video to Social Channels...' 
                            : socialPublishStatus === 'success' 
                              ? '✓ Successfully Posted to Socials!' 
                              : '❌ Social Video Auto-Post Failed'}
                        </span>
                        <span style={{ color: '#94a3b8' }}>{socialProgress}%</span>
                      </div>
                      <div style={{ background: 'rgba(255, 255, 255, 0.05)', borderRadius: '999px', height: '6px', overflow: 'hidden' }}>
                        <div style={{
                          background: socialPublishStatus === 'success' 
                            ? 'linear-gradient(90deg, #10b981, #059669)' 
                            : socialPublishStatus === 'error'
                              ? '#ef4444'
                              : 'linear-gradient(90deg, #3b82f6, #60a5fa)',
                          width: `${socialProgress}%`,
                          height: '100%',
                          borderRadius: '999px',
                          transition: 'width 0.3s ease'
                        }} />
                      </div>
                    </div>
                  )}

                  {/* Publish Social Media Button */}
                  <button
                    onClick={publishSocialOnly}
                    disabled={!videoFile || socialJsonError || socialPublishStatus === 'uploading'}
                    style={{
                      background: socialPublishStatus === 'success' ? '#10b981' : '#3b82f6',
                      color: 'white',
                      border: 'none',
                      borderRadius: '0.75rem',
                      padding: '0.75rem 1.25rem',
                      fontWeight: '700',
                      fontSize: '0.9rem',
                      cursor: (!videoFile || socialJsonError || socialPublishStatus === 'uploading') ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      transition: 'all 0.2s',
                      width: '100%',
                      boxShadow: '0 4px 12px rgba(59, 130, 246, 0.2)',
                      marginTop: '0.5rem',
                      opacity: (!videoFile || socialJsonError) ? 0.6 : 1,
                      height: '42px'
                    }}
                  >
                    {socialPublishStatus === 'uploading' ? (
                      <>
                        <Loader2 size={16} className="spin" /> Publishing Video...
                      </>
                    ) : socialPublishStatus === 'success' ? (
                      <>
                        <Check size={16} /> Posted Successfully!
                      </>
                    ) : (
                      <>
                        <Send size={16} /> Publish to Social Media (Manual)
                      </>
                    )}
                  </button>

                  {/* Shared Platforms Links Display */}
                  {socialShareDetails && (
                    <div style={{
                      background: 'rgba(16, 185, 129, 0.05)',
                      border: '1px solid rgba(16, 185, 129, 0.2)',
                      borderRadius: '0.75rem',
                      padding: '1rem',
                      marginTop: '0.75rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem'
                    }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: '800', color: '#10b981', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <CheckCircle size={14} /> Shared Social Video Links
                      </span>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.2rem' }}>
                        {socialShareDetails.youtube_link && (
                          <a href={socialShareDetails.youtube_link} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: '#ff4444', textDecoration: 'none', fontWeight: '600' }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: '#ff000022', width: '18px', height: '18px', borderRadius: '4px', fontSize: '9px', fontWeight: '800' }}>YT</span>
                            YouTube Video <ExternalLink size={12} />
                          </a>
                        )}
                        {socialShareDetails.facebook_link && (
                          <a href={socialShareDetails.facebook_link} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: '#3b82f6', textDecoration: 'none', fontWeight: '600' }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: '#3b82f622', width: '18px', height: '18px', borderRadius: '4px', fontSize: '9px', fontWeight: '800' }}>FB</span>
                            Facebook Reel <ExternalLink size={12} />
                          </a>
                        )}
                        {socialShareDetails.instagram_link && (
                          <a href={socialShareDetails.instagram_link} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: '#ec4899', textDecoration: 'none', fontWeight: '600' }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: '#ec489922', width: '18px', height: '18px', borderRadius: '4px', fontSize: '9px', fontWeight: '800' }}>IG</span>
                            Instagram Reel <ExternalLink size={12} />
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="info-bar">
              <div className="title-edit">
                <input
                  type="text"
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  className="title-input"
                  placeholder="Post Title..."
                />
              </div>
              <div className="status-container">
                {existsInSupabase && (
                  <div className="status-badge exists" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                    <CheckCircle size={14} /> Already in Supabase
                  </div>
                )}
                {checkingLocal ? (
                  <div className="status-badge checking">
                    <Loader2 size={14} className="spin" /> Checking Local...
                  </div>
                ) : existsLocally ? (
                  <div className="status-badge exists">
                    <CheckCircle size={14} /> Already Saved Locally (JSON)
                  </div>
                ) : (
                  <div className="status-badge new">
                    <Sparkles size={14} /> Available to Publish Locally
                  </div>
                )}
              </div>
              <div className="right-controls" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <button
                  onClick={() => {
                    setPublisherType('supabase');
                    const fallbackLink = `https://sarkariresult.com.cm/${slugPath}`;
                    checkSupabaseAndAutofill(extractedLinks, fallbackLink, selectedCategory);
                  }}
                  style={{
                    background: 'rgba(59, 130, 246, 0.1)',
                    border: '1px solid rgba(59, 130, 246, 0.3)',
                    color: '#60a5fa',
                    padding: '0.6rem 1.2rem',
                    borderRadius: '0.75rem',
                    fontWeight: '700',
                    fontSize: '0.875rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    transition: 'all 0.2s',
                    height: '40px'
                  }}
                >
                  <Sparkles size={14} /> Result/Admit/Admission Mode
                </button>
                <a href={`https://sarkariresult.com.cm/${slugPath}`} target="_blank" rel="noopener noreferrer" className="external-link">
                  View original <ExternalLink size={14} />
                </a>
              </div>
            </div>

            {loading ? (
              <div className="state-msg">
                <div className="spinner"></div>
                <p>Fetching content...</p>
              </div>
            ) : error ? (
              <div className="state-msg error">
                <p>Error: {error}</p>
              </div>
            ) : (
              <div className="viewer-container">
                {viewMode === 'raw' ? (
                  <pre className="html-display">
                    <code>{editableHtml}</code>
                  </pre>
                ) : viewMode === 'split-edit' ? (
                  <div className="split-edit-container">
                    <div className="split-edit-pane">
                      <div className="split-pane-header">
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#60a5fa', fontWeight: '700' }}>
                          <Code size={14} /> SCRAPED HTML SOURCE (EDITABLE)
                        </span>
                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                          {editableHtml ? `${editableHtml.length} characters` : '0 characters'}
                        </span>
                      </div>
                      <div className="split-pane-content">
                        <textarea
                          className="split-edit-textarea"
                          value={editableHtml}
                          onChange={(e) => setEditableHtml(e.target.value)}
                          placeholder="Scraped HTML content goes here. You can edit this to clean up the content..."
                          spellCheck="false"
                        />
                      </div>
                    </div>
                    
                    <div className="split-edit-pane">
                      <div className="split-pane-header">
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#10b981', fontWeight: '700' }}>
                          <Sparkles size={14} /> PLAIN TEXT AUDIT (EDITABLE)
                        </span>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button 
                            className={`toggle-btn ${rightPaneMode === 'gemini-ready' ? 'active' : ''}`}
                            onClick={() => setRightPaneMode('gemini-ready')}
                            style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem', height: 'auto', borderRadius: '0.4rem' }}
                          >
                            Gemini Ready
                          </button>
                          <button 
                            className={`toggle-btn ${rightPaneMode === 'plain-text' ? 'active' : ''}`}
                            onClick={() => setRightPaneMode('plain-text')}
                            style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem', height: 'auto', borderRadius: '0.4rem' }}
                          >
                            Simple Text
                          </button>
                        </div>
                      </div>
                      <div className="split-pane-content">
                        <textarea
                          className="split-edit-textarea"
                          value={editablePlainText}
                          onChange={(e) => setEditablePlainText(e.target.value)}
                          placeholder="Plain text representation..."
                          spellCheck="false"
                          style={{ color: '#10b981' }}
                        />
                      </div>
                    </div>
                  </div>
                ) : viewMode === 'gemini' ? (
                  <pre className="html-display gemini">
                    <code>{getFullGeminiPrompt(postTitle, editablePlainText)}</code>
                  </pre>
                ) : viewMode === 'summary' ? (
                  <pre className="html-display summary">
                    <code>{getSimplifiedHtml(editableHtml)}</code>
                  </pre>
                ) : viewMode === 'paste-json' ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', padding: '1.5rem', height: '100%', overflowY: 'auto' }}>
                    <div>
                      <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: '#eab308', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
                        <Sparkles size={16} /> Paste Gemini output JSON:
                      </h3>
                      <textarea
                        value={pastedJson}
                        onChange={handleJsonChange}
                        placeholder='{"postName": "...", "seo": {...}, "contentHtml": "..."}'
                        style={{
                          width: '100%',
                          height: '140px',
                          background: 'rgba(0, 0, 0, 0.3)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          borderRadius: '0.75rem',
                          padding: '1rem',
                          color: 'white',
                          fontFamily: 'monospace',
                          fontSize: '0.85rem',
                          resize: 'none'
                        }}
                      />
                      {jsonError && (
                        <p style={{ color: '#ef4444', fontSize: '0.85rem', margin: '0.5rem 0 0 0', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <AlertCircle size={14} /> Invalid JSON: {jsonError}
                        </p>
                      )}
                    </div>

                    {parsedJsonData ? (
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem', minHeight: '300px' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '0.5rem' }}>
                          <button 
                            className={`toggle-btn ${subViewMode === 'preview' ? 'active' : ''}`} 
                            onClick={() => setSubViewMode('preview')}
                            style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', height: 'auto' }}
                          >
                            <Eye size={14} /> Live HTML Preview
                          </button>
                          <button 
                            className={`toggle-btn ${subViewMode === 'text' ? 'active' : ''}`} 
                            onClick={() => setSubViewMode('text')}
                            style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', height: 'auto' }}
                          >
                            <ListFilter size={14} /> Plain Text Audit
                          </button>
                        </div>

                        <div className="preview-container-box" style={{ 
                          flex: 1, 
                          background: 'rgba(15, 23, 42, 0.6)', 
                          border: '1px solid rgba(255, 255, 255, 0.05)', 
                          borderRadius: '0.75rem', 
                          padding: '1.5rem',
                          overflowY: 'auto'
                        }}>
                          {subViewMode === 'preview' ? (
                            <div 
                              className="preview-display" 
                              dangerouslySetInnerHTML={{ __html: parsedJsonData.contentHtml || '<p style="color:#666">No contentHtml in JSON.</p>' }} 
                            />
                          ) : (
                            <div style={{ color: '#cbd5e1', lineHeight: 1.7, fontSize: '0.95rem', whiteSpace: 'pre-wrap', fontFamily: 'system-ui, sans-serif' }}>
                              {getPlainTextFromHtml(parsedJsonData.contentHtml) || 'No text content.'}
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '0.75rem', color: '#64748b', fontSize: '0.9rem', minHeight: '200px' }}>
                        Paste a valid JSON block to view the live preview or plain text audit.
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="preview-display" dangerouslySetInnerHTML={{ __html: editableHtml }} />
                )}
              </div>
            )}
          </>
        )}
      </div>

      <style jsx>{`
        .admin-detail-container {
          min-height: 100vh;
          background: #0f172a;
          color: white;
          padding: 2rem;
          font-family: 'Outfit', sans-serif;
        }
        .header {
          max-width: 1200px;
          margin: 0 auto 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .back-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: white;
          padding: 0.6rem 1.2rem;
          border-radius: 0.75rem;
          cursor: pointer;
          transition: all 0.2s;
        }
        .back-btn:hover {
          background: rgba(255, 255, 255, 0.1);
        }
        .actions {
          display: flex;
          gap: 0.75rem;
        }
        .toggle-btn, .copy-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.6rem 1rem;
          border-radius: 0.75rem;
          cursor: pointer;
          border: 1px solid rgba(255, 255, 255, 0.1);
          background: rgba(255, 255, 255, 0.05);
          color: #94a3b8;
          transition: all 0.2s;
        }
        .toggle-btn.active {
          background: #3b82f6;
          color: white;
          border-color: #3b82f6;
        }
        .copy-btn {
          color: #10b981;
        }
        .copy-btn:hover {
          background: rgba(16, 185, 129, 0.1);
        }
        .content-area {
          max-width: 1200px;
          margin: 0 auto;
          background: rgba(30, 41, 59, 0.5);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 1.5rem;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          height: calc(100vh - 180px);
          min-height: 500px;
        }
        .info-bar {
          background: rgba(0, 0, 0, 0.2);
          padding: 1rem 1.5rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }
        .slug-badge {
          font-family: monospace;
          background: rgba(59, 130, 246, 0.1);
          color: #60a5fa;
          padding: 0.25rem 0.75rem;
          border-radius: 0.5rem;
        }
        .external-link {
          color: #94a3b8;
          text-decoration: none;
          font-size: 0.875rem;
          display: flex;
          align-items: center;
          gap: 0.4rem;
        }
        .external-link:hover {
          color: white;
        }
        .viewer-container {
          flex: 1;
          overflow: auto;
          background: #020617;
        }
        .split-edit-container {
          display: flex;
          height: 100%;
          background: #020617;
        }
        .split-edit-pane {
          flex: 1;
          display: flex;
          flex-direction: column;
          border-right: 1px solid rgba(255, 255, 255, 0.05);
          overflow: hidden;
        }
        .split-edit-pane:last-child {
          border-right: none;
        }
        .split-pane-header {
          background: rgba(15, 23, 42, 0.8);
          padding: 0.75rem 1.25rem;
          font-size: 0.8rem;
          font-weight: 700;
          color: #94a3b8;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          display: flex;
          justify-content: space-between;
          align-items: center;
          letter-spacing: 0.05em;
        }
        .split-pane-content {
          flex: 1;
          overflow: auto;
          position: relative;
          height: calc(100% - 37px);
        }
        .split-edit-textarea {
          width: 100%;
          height: 100%;
          background: #030712;
          color: #e2e8f0;
          font-family: 'Fira Code', 'Monaco', monospace;
          font-size: 0.85rem;
          line-height: 1.6;
          padding: 1.5rem;
          border: none;
          resize: none;
          outline: none;
        }
        .split-edit-textarea::placeholder {
          color: #4b5563;
        }
        .split-preview-pre {
          margin: 0;
          padding: 1.5rem;
          color: #cbd5e1;
          font-family: 'Fira Code', 'Monaco', monospace;
          font-size: 0.85rem;
          line-height: 1.6;
          white-space: pre-wrap;
          word-break: break-all;
        }
        .html-display {
          margin: 0;
          padding: 1.5rem;
          color: #cbd5e1;
          font-family: 'Fira Code', 'Monaco', monospace;
          font-size: 0.9rem;
          line-height: 1.5;
          white-space: pre-wrap;
          word-break: break-all;
        }
        .preview-display {
          padding: 2rem;
          background: white;
          color: #1e293b;
        }
        .state-msg {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          gap: 1rem;
          color: #94a3b8;
        }
        .state-msg.error {
          color: #ef4444;
        }
        .spinner {
          width: 40px;
          height: 40px;
          border: 3px solid rgba(255, 255, 255, 0.1);
          border-radius: 50%;
          border-top-color: #3b82f6;
          animation: spin 1s linear infinite;
        }
        .title-edit {
          display: flex;
          align-items: center;
          gap: 1rem;
          flex: 1;
        }
        .title-input {
          flex: 1;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 0.5rem;
          padding: 0.5rem 1rem;
          color: white;
          font-family: inherit;
          font-size: 1rem;
          font-weight: 500;
        }
        .title-input:focus {
          outline: none;
          border-color: #3b82f6;
          background: rgba(255, 255, 255, 0.08);
        }
        .right-controls {
          display: flex;
          align-items: center;
          gap: 1.5rem;
        }
        .status-container {
          display: flex;
          align-items: center;
        }
        .status-badge {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.4rem 0.8rem;
          border-radius: 2rem;
          font-size: 0.85rem;
          font-weight: 600;
        }
        .status-badge.checking {
          background: rgba(148, 163, 184, 0.1);
          color: #94a3b8;
          border: 1px solid rgba(148, 163, 184, 0.2);
        }
        .status-badge.exists {
          background: rgba(16, 185, 129, 0.1);
          color: #10b981;
          border: 1px solid rgba(16, 185, 129, 0.2);
        }
        .status-badge.new {
          background: rgba(59, 130, 246, 0.1);
          color: #60a5fa;
          border: 1px solid rgba(59, 130, 246, 0.2);
        }
        .publish-btn {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          background: #4f46e5;
          color: white;
          border: none;
          padding: 0.6rem 1.2rem;
          border-radius: 0.75rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }
        .publish-btn:hover:not(:disabled) {
          background: #4338ca;
          transform: translateY(-1px);
        }
        .publish-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }
        .publish-btn.success {
          background: #10b981;
        }
        .spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .admin-grid-two-col {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
        }
        .admin-grid-two-col-small {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }
        .view-mode-toggles {
          display: flex;
          gap: 0.5rem;
        }
        .supabase-editor-content {
          padding: 2rem;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          overflow-y: auto;
          height: 100%;
        }
        .live-preview-card {
          background: rgba(0, 0, 0, 0.4);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 1rem;
          padding: 1.5rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.5);
          gap: 1rem;
        }
        .preview-action-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.4rem;
          padding: 0.5rem 1rem;
          border-radius: 0.5rem;
          font-size: 0.85rem;
          font-weight: 600;
          text-align: center;
          white-space: nowrap;
        }
        .preview-display table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 1rem;
        }
        .preview-display th, .preview-display td {
          border: 1px solid rgba(255, 255, 255, 0.1);
          padding: 8px;
          text-align: left;
        }
        @media (max-width: 768px) {
          .admin-detail-container {
            padding: 1rem;
          }
          .header {
            flex-direction: column;
            align-items: stretch;
            gap: 1.25rem;
            margin-bottom: 1.5rem;
          }
          .actions {
            flex-direction: column;
            align-items: stretch;
            width: 100%;
            gap: 0.75rem;
          }
          .actions > div {
            flex-direction: column;
            align-items: stretch;
            width: 100%;
            gap: 0.75rem !important;
          }
          .actions > button, .actions > div, .actions > a {
            width: 100% !important;
            justify-content: center;
          }
          .view-mode-toggles {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            width: 100%;
            gap: 0.5rem;
          }
          .supabase-editor-content {
            padding: 1rem;
            gap: 1.25rem;
          }
          .live-preview-card {
            flex-direction: column;
            align-items: stretch;
            padding: 1.25rem;
            gap: 1.25rem;
          }
          .live-preview-card > div:first-child {
            max-width: 100% !important;
          }
          .split-edit-container {
            flex-direction: column;
            height: auto;
          }
          .split-edit-pane {
            border-right: none;
            border-bottom: 1px solid rgba(255, 255, 255, 0.05);
            height: 350px;
          }
          .split-edit-pane:last-child {
            border-bottom: none;
          }
          .content-area {
            height: auto;
            min-height: auto;
            border-radius: 1rem;
          }
          .admin-grid-two-col {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }
          .admin-grid-two-col-small {
            grid-template-columns: 1fr;
            gap: 1rem;
          }
          .info-bar {
            flex-direction: column;
            gap: 1rem;
            align-items: stretch;
          }
          .title-edit {
            flex-direction: column;
            align-items: stretch;
          }
          .right-controls {
            flex-direction: column;
            align-items: stretch;
            gap: 0.75rem;
            width: 100%;
          }
          .right-controls button, .right-controls a {
            width: 100% !important;
            justify-content: center;
            text-align: center;
          }
        }
      `}</style>
    </div>
  );
}
