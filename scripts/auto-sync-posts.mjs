#!/usr/bin/env node

/**
 * Automated Sarkari Post Sync & Publishing Script
 * ----------------------------------------------------
 * 1. Scans existing posts in posts/*.md to prevent duplicates.
 * 2. Fetches latest entries from source sitemaps.
 * 3. Scrapes recruitment details & cleans external spam.
 * 4. Extracts structured data using Gemini 1.5 Flash (or Cheerio fallback).
 * 5. Generates standardized short post .md files.
 */

import fs from 'fs';
import path from 'path';
import * as cheerio from 'cheerio';
import { GoogleGenerativeAI } from '@google/generative-ai';

// 1. Setup paths & environment
const cwd = process.cwd();
const postsDir = path.join(cwd, 'posts');
const args = process.argv.slice(2);
const isDryRun = args.includes('--dry-run');
const limitArgIdx = args.indexOf('--limit');
const BATCH_LIMIT = limitArgIdx !== -1 && args[limitArgIdx + 1] ? parseInt(args[limitArgIdx + 1], 10) : 10;

// Load local .env if available
function loadEnv() {
  const envFiles = ['.env.local', '.env'];
  for (const f of envFiles) {
    const full = path.join(cwd, f);
    if (fs.existsSync(full)) {
      const lines = fs.readFileSync(full, 'utf8').split('\n');
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) continue;
        const [k, ...v] = trimmed.split('=');
        const key = k.trim();
        const val = v.join('=').trim().replace(/^['"]|['"]$/g, '');
        if (!process.env[key]) {
          process.env[key] = val;
        }
      }
    }
  }
}
loadEnv();

const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || '').trim();
const genAI = (GEMINI_API_KEY && GEMINI_API_KEY.length > 20) ? new GoogleGenerativeAI(GEMINI_API_KEY) : null;

// Telegram channel credentials
const TELEGRAM_BOT_TOKEN = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
const TELEGRAM_CHANNEL_ID = (process.env.TELEGRAM_CHANNEL_ID || '-1003985356532').trim();

// Helper: Infer Category from slug/title
function inferCategory(str) {
  const s = (str || '').toLowerCase();
  if (s.includes('result') || s.includes('merit') || s.includes('cutoff') || s.includes('score-card') || s.includes('marks')) {
    return 'result';
  }
  if (
    s.includes('admit') ||
    s.includes('hall-ticket') ||
    s.includes('hall ticket') ||
    s.includes('call-letter') ||
    s.includes('call letter') ||
    s.includes('exam-city') ||
    s.includes('exam city') ||
    s.includes('exam-date') ||
    s.includes('exam date') ||
    s.includes('mains exam') ||
    s.includes('pre exam') ||
    s.includes('exam schedule') ||
    s.includes('intimation') ||
    s.includes('pet-pst') ||
    s.includes('pet/pst')
  ) {
    return 'admit-card';
  }
  if (s.includes('answer-key') || s.includes('answer key') || s.includes('key') || s.includes('objection')) {
    return 'answer-key';
  }
  if (s.includes('syllabus') || s.includes('pattern')) {
    return 'syllabus';
  }
  if (s.includes('admission') || s.includes('counseling') || s.includes('entrance') || s.includes('scholarship')) {
    return 'admission';
  }
  return 'job';
}

// 2. Scan Existing Posts
function getExistingPostsMap() {
  const existingMap = new Map(); // key -> { slug, isLongPost }
  if (!fs.existsSync(postsDir)) {
    fs.mkdirSync(postsDir, { recursive: true });
    return existingMap;
  }

  const files = fs.readdirSync(postsDir);
  for (const file of files) {
    if (!file.endsWith('.md') && !file.endsWith('.mdx')) continue;
    const fileSlug = file.replace(/\.mdx?$/, '');
    existingMap.set(fileSlug.toLowerCase(), { slug: fileSlug, isLongPost: false });

    try {
      const content = fs.readFileSync(path.join(postsDir, file), 'utf8');
      const isLongPost = content.includes('type: "markdown"') || content.includes("type: 'markdown'") || content.length > 2000;
      
      const sourceMatch = content.match(/sourceSlug:\s*["']?([^"'\n\r]+)["']?/i);
      if (sourceMatch && sourceMatch[1]) {
        existingMap.set(sourceMatch[1].trim().toLowerCase(), { slug: fileSlug, isLongPost });
      }

      const slugMatch = content.match(/slug:\s*["']?([^"'\n\r]+)["']?/i);
      if (slugMatch && slugMatch[1]) {
        existingMap.set(slugMatch[1].trim().toLowerCase(), { slug: fileSlug, isLongPost });
      }
    } catch (e) {}
  }

  return existingMap;
}

// 3. Fetch Sitemaps
async function fetchLatestSitemapUrls(existingMap) {
  console.log('📡 Fetching source sitemaps...');
  const sitemapUrls = [
    'https://sarkariresult.com.cm/post-sitemap.xml',
    'https://sarkariresult.com.cm/post-sitemap2.xml'
  ];

  const candidateItems = [];
  const seenLocs = new Set();

  for (const sUrl of sitemapUrls) {
    try {
      const res = await fetch(sUrl, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
      });
      if (!res.ok) {
        console.warn(`[Warn] Could not fetch ${sUrl}: status ${res.status}`);
        continue;
      }
      const xml = await res.text();
      const $ = cheerio.load(xml, { xmlMode: true });

      $('url').each((_, el) => {
        const loc = $(el).find('loc').text().trim();
        const lastmod = $(el).find('lastmod').text().trim();

        if (loc && !seenLocs.has(loc)) {
          seenLocs.add(loc);
          try {
            const urlObj = new URL(loc);
            const slug = urlObj.pathname.replace(/^\/|\/$/g, '').toLowerCase();
            const modDate = lastmod ? new Date(lastmod) : new Date(0);
            const modTime = modDate.getTime();

            // Safety Cutoff: Ignore anything modified before September 1, 2026 to prevent expired historical archives
            const CUTOFF_DATE = new Date('2026-09-01T00:00:00Z').getTime();
            if (modTime > 0 && modTime < CUTOFF_DATE) return;

            // Skip if already in existingMap
            if (existingMap.has(slug)) return;

            candidateItems.push({
              loc,
              slug,
              modTime,
              lastmod
            });
          } catch (e) {}
        }
      });
    } catch (err) {
      console.warn(`[Warn] Error parsing sitemap ${sUrl}:`, err.message);
    }
  }

  // Sort freshest first
  candidateItems.sort((a, b) => b.modTime - a.modTime);
  return candidateItems;
}

// 4. Scrape & Clean HTML Content
async function scrapeAndCleanPage(targetUrl, slug) {
  const res = await fetch(targetUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9,hi;q=0.8'
    }
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${res.statusText}`);
  }

  const html = await res.text();
  const $ = cheerio.load(html);

  // 1. Title
  const title = $('h1').first().text().trim() ||
    $('.entry-title').first().text().trim() ||
    $('title').text().replace(/[-|].*$/, '').trim();

  // 2. Remove script, style, nav, footer, header, sidebar
  $('script, style, nav, footer, header, #sidebar, .sidebar, .comments, iframe, noscript').remove();

  // 3. Find Main Content
  const container = $('.entry-content, .job-details, article, main, #content').first().length > 0
    ? $('.entry-content, .job-details, article, main, #content').first()
    : $('body');

  // 4. Remove spam tables (WhatsApp/Telegram/App)
  container.find('table').each((_, tbl) => {
    const text = $(tbl).text().toLowerCase();
    if (
      text.includes('whatsapp') ||
      text.includes('telegram') ||
      text.includes('latest posts') ||
      text.includes('related posts') ||
      text.includes('you may also check')
    ) {
      $(tbl).remove();
    }
  });

  // 5. Remove promo paragraphs & social links
  container.find('p, h2, h3, h4, li, div > span').each((_, el) => {
    const text = $(el).text().trim().toLowerCase();
    if (
      text.includes('download sarkariresult app') ||
      text.includes('download app now') ||
      text.includes('whatsapp') ||
      text.includes('telegram') ||
      text.startsWith('you may also check') ||
      text.startsWith('disclaimer:') ||
      text.includes('trademark applications for') ||
      text.includes('controller general of patents') ||
      text === 'sarkariresult.com.cm'
    ) {
      $(el).remove();
    }
  });

  container.find('a').each((_, a) => {
    const href = ($(a).attr('href') || '').toLowerCase();
    if (
      href.includes('whatsapp') ||
      href.includes('telegram') ||
      href.includes('t.me') ||
      href.includes('play.google') ||
      href.includes('sarkariresult.com.cm') ||
      href.includes('sarkariresult')
    ) {
      $(a).remove();
    }
  });

  // 6. Extract Raw Tables
  const rawTables = [];
  container.find('table').each((_, tbl) => {
    const rows = [];
    $(tbl).find('tr').each((_, tr) => {
      const cells = [];
      $(tr).find('th, td').each((_, cell) => {
        cells.push($(cell).text().trim().replace(/\s+/g, ' '));
      });
      if (cells.length > 0) rows.push(cells);
    });
    if (rows.length > 0) rawTables.push(rows);
  });

  // 7. Extract Real Candidate Links from Tables
  const foundLinks = [];
  container.find('table tr').each((_, tr) => {
    const rowLabel = $(tr).find('td, th').first().text().trim().replace(/\s+/g, ' ');
    if (rowLabel.length > 70) return;

    $(tr).find('a').each((_, a) => {
      const linkText = $(a).text().trim();
      const href = $(a).attr('href') || '';
      if (!href || href.startsWith('#') || href.startsWith('javascript:')) return;
      if (href.toLowerCase().includes('sarkariresult') || href.toLowerCase().includes('whatsapp')) return;

      let label = rowLabel;
      if (!label || label.toLowerCase() === linkText.toLowerCase()) {
        label = linkText;
      } else if (linkText.toLowerCase() !== 'click here') {
        label = `${rowLabel} (${linkText})`;
      }

      if (!foundLinks.some(l => l.url === href)) {
        foundLinks.push({ label, url: href });
      }
    });
  });

  const cleanText = container.text().replace(/\s+/g, ' ').trim();

  return {
    title: title.replace(/sarkariresult\.com\.cm/gi, '').replace(/sarkariresult/gi, '').trim(),
    cleanText,
    rawTables,
    foundLinks,
    targetUrl,
    slug
  };
}

// 5. Fallback Heuristic Extractor (Cheerio + Regex)
function extractWithCheerioFallback(scraped) {
  const { title, cleanText, rawTables, foundLinks, targetUrl, slug } = scraped;
  const category = inferCategory(slug + ' ' + title);

  // Dates
  const dates = { startDate: '', lastDate: '', feeLastDate: '', examDate: '', admitCardDate: '' };
  const startMatch = cleanText.match(/(?:application\s+begin|apply\s+start|starting\s+date)\s*[:\-]?\s*([0-9]{1,2}\s+[A-Za-z]+\s+[0-9]{4}|[0-9]{1,2}[\/\-][0-9]{1,2}[\/\-][0-9]{4})/i);
  if (startMatch) dates.startDate = startMatch[1];

  const lastMatch = cleanText.match(/(?:registration\s+last\s+date|last\s+date\s*(?:for\s*apply|to\s*apply|online)?|apply\s+last\s+date|closing\s+date)\s*[:\-]?\s*([0-9]{1,2}\s+[A-Za-z]+\s+[0-9]{4}|[0-9]{1,2}[\/\-][0-9]{1,2}[\/\-][0-9]{4})/i);
  if (lastMatch) dates.lastDate = lastMatch[1];

  const feeMatch = cleanText.match(/(?:fee\s+payment\s+last\s+date|pay\s+exam\s+fee\s+last\s+date)\s*[:\-]?\s*([0-9]{1,2}\s+[A-Za-z]+\s+[0-9]{4}|[0-9]{1,2}[\/\-][0-9]{1,2}[\/\-][0-9]{4})/i);
  if (feeMatch) dates.feeLastDate = feeMatch[1];

  const examMatch = cleanText.match(/(?:exam\s+date|cbt\s+date)\s*[:\-]?\s*([0-9]{1,2}\s+[A-Za-z]+\s+[0-9]{4}|[A-Za-z]+\s+[0-9]{4})/i);
  if (examMatch) dates.examDate = examMatch[1];

  // Fees
  let feeGen = '';
  let feeSc = '';
  const genM = cleanText.match(/(?:General|OBC|EWS)[^₹0-9]{0,20}(?:₹|Rs\.?|INR)?\s*([0-9]+)\s*(?:\/\-)?/i);
  if (genM) feeGen = `₹ ${genM[1]}/-`;
  const scM = cleanText.match(/(?:SC\s*\/\s*ST|SC\s*,\s*ST|Reserved|PWBD)[^₹0-9]{0,20}(?:₹|Rs\.?|INR)?\s*([0-9]+)\s*(?:\/\-)?/i);
  if (scM) feeSc = `₹ ${scM[1]}/-`;
  if (!feeGen && !feeSc && /no\s+application\s+fee|exempted/i.test(cleanText)) {
    feeGen = '₹ 0/- (No Fee)';
    feeSc = '₹ 0/- (No Fee)';
  }

  // Age
  let minAge = '';
  let maxAge = '';
  let asOn = '';
  const minM = cleanText.match(/minimum\s+age\s*[:\-]?\s*([0-9]{2})\s*years?/i);
  if (minM) minAge = minM[1];
  const maxM = cleanText.match(/maximum\s+age\s*[:\-]?\s*([0-9]{2})\s*years?/i);
  if (maxM) maxAge = maxM[1];
  const asOnM = cleanText.match(/as\s+on\s*[:\-]?\s*([0-9]{1,2}\s+[A-Za-z]+\s+[0-9]{4}|[0-9]{1,2}[\.\/\-][0-9]{1,2}[\.\/\-][0-9]{4})/i);
  if (asOnM) asOn = asOnM[1];

  // Total Posts
  let totalPosts = '';
  const tpM = cleanText.match(/total\s*(?:post|vacancy|vacancies)\s*[:\-]?\s*([0-9,]+)/i);
  if (tpM) totalPosts = tpM[1];

  // Department
  let department = '';
  const deptM = cleanText.match(/([A-Z][A-Za-z0-9\s,\.\-&]{3,60}(?:Commission|Board|Corporation|Company|Authority|Bank|Limited|Ltd|Police|Ministry|Department))\b/);
  if (deptM) department = deptM[1].trim();

  // Vacancies Rows
  const vacancies = [];
  for (const table of rawTables) {
    const isVacancyTbl = table.some(row => row.some(c => /post|eligibility|qualification/i.test(c)));
    if (isVacancyTbl) {
      for (const row of table) {
        if (row.some(c => /post name|eligibility/i.test(c))) continue; // header
        if (row.length >= 3) {
          vacancies.push({ postName: row[0], total: row[1], eligibility: row[2] });
        } else if (row.length === 2) {
          vacancies.push({ postName: row[0], total: '', eligibility: row[1] });
        }
      }
    }
  }

  // Classify Links
  let directUrl = '';
  let notificationUrl = '';
  let officialWebsite = '';

  for (const item of foundLinks) {
    const lLabel = item.label.toLowerCase();
    const lHref = item.url.toLowerCase();

    if (!directUrl) {
      if (
        (category === 'result' && (lLabel.includes('result') || lLabel.includes('marks') || lLabel.includes('score'))) ||
        (category === 'admit-card' && (lLabel.includes('admit') || lLabel.includes('hall ticket') || lLabel.includes('city'))) ||
        (lLabel.includes('apply') || lHref.includes('registration') || lHref.includes('ibps') || lHref.includes('onlineform'))
      ) {
        directUrl = item.url;
      }
    }

    if (!notificationUrl && (lHref.endsWith('.pdf') || lLabel.includes('notification') || lLabel.includes('advt'))) {
      notificationUrl = item.url;
    }

    if (!officialWebsite && (lLabel.includes('official website') || lLabel.includes('portal'))) {
      officialWebsite = item.url;
    }
  }

  if (!directUrl && foundLinks.length > 0) directUrl = foundLinks[0].url;
  if (!directUrl) directUrl = targetUrl;

  const shortDetail = `${totalPosts ? totalPosts + ' Posts | ' : ''}${minAge || maxAge ? 'Age ' + (minAge || '18') + '-' + (maxAge || '30+') + ' | ' : ''}${category.toUpperCase()}`;

  return {
    title,
    category,
    department,
    totalPosts,
    dates,
    fees: {
      general: feeGen || 'Check Notification',
      sc_st: feeSc || 'Check Notification',
      paymentMode: 'Online Payment (Debit/Credit, Net Banking, UPI)',
      rawText: feeGen || feeSc ? `General/OBC: ${feeGen || 'Exempted'} | SC/ST: ${feeSc || 'Exempted'}` : 'As per Notification'
    },
    ageLimit: {
      min: minAge,
      max: maxAge,
      asOn: asOn,
      relaxation: 'Age Relaxation Extra as per Recruitment Rules',
      rawText: minAge || maxAge ? `Min: ${minAge || '18'} Yrs | Max: ${maxAge || '30+'} Yrs${asOn ? ' (As on ' + asOn + ')' : ''}` : 'As per Rules'
    },
    vacancies: vacancies.slice(0, 10),
    importantLinks: foundLinks.slice(0, 5),
    directUrl,
    notificationUrl,
    officialWebsite,
    shortDetail
  };
}

// 6. Gemini 1.5 Flash AI Extractor
async function extractWithGeminiAI(scraped) {
  if (!genAI) {
    return extractWithCheerioFallback(scraped);
  }

  const { title, cleanText, rawTables, foundLinks, targetUrl, slug } = scraped;
  const inferredCat = inferCategory(slug + ' ' + title);

  const prompt = `
You are an expert government job data extractor for Sarkari Result portal.
Extract structured recruitment/result details from the provided text and tables.
Return ONLY valid JSON with no markdown backticks, matching this exact schema:

{
  "title": "${title}",
  "category": "${inferredCat}",
  "department": "Name of Exam/Recruitment Authority (e.g. SSC, UPSC, NTA, IBPS)",
  "totalPosts": "Total vacancies count or empty string if result/admit card",
  "dates": {
    "startDate": "Application begin date or empty",
    "lastDate": "Last date to apply or empty",
    "feeLastDate": "Last date for fee payment or empty",
    "examDate": "Exam / CBT date or empty",
    "admitCardDate": "Admit card release date or empty"
  },
  "fees": {
    "general": "₹ XXX/- or ₹ 0/- or Exempted",
    "sc_st": "₹ XXX/- or Exempted",
    "paymentMode": "Online mode or Exempted",
    "rawText": "Brief summary of fees"
  },
  "ageLimit": {
    "min": "Minimum age number or empty",
    "max": "Maximum age number or empty",
    "asOn": "Date of age calculation or empty",
    "relaxation": "Age Relaxation Extra as per Rules",
    "rawText": "Brief summary of age criteria"
  },
  "vacancies": [
    { "postName": "Post name", "total": "Vacancies count", "eligibility": "Qualification details" }
  ],
  "directUrl": "Direct portal URL for Apply Online / Download Result / Download Admit Card",
  "notificationUrl": "Official PDF URL if present",
  "officialWebsite": "Official Department Website URL",
  "importantLinks": [
    { "label": "Action label", "url": "URL" }
  ],
  "shortDetail": "One-line summary e.g. 225 Posts | Degree Required | Age 21-30 | Apply Online"
}

=======================================
RECRUITMENT INFORMATION TO EXTRACT:
=======================================
SOURCE URL: ${targetUrl}
DEFAULT TITLE: ${title}

OFFICIAL LINKS FOUND:
${foundLinks.map(l => `- ${l.label}: ${l.url}`).join('\n')}

TABLES DATA:
${rawTables.map(t => t.map(r => r.join(' | ')).join('\n')).join('\n---\n')}

CONTENT TEXT:
${cleanText.slice(0, 3500)}
`;

  const candidateModels = ['gemini-3.1-flash-lite', 'gemini-3.5-flash-lite', 'gemini-2.5-flash', 'gemini-flash-latest'];
  let lastError = null;

  for (const modelName of candidateModels) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: { responseMimeType: 'application/json' }
      });

      const result = await model.generateContent(prompt);
      const responseText = result.response.text();
      const parsed = JSON.parse(responseText);

      // Merge fallback links if Gemini missed directUrl
      if (!parsed.directUrl && foundLinks.length > 0) {
        parsed.directUrl = foundLinks[0].url;
      }
      if (!parsed.directUrl) parsed.directUrl = targetUrl;
      if (!parsed.importantLinks || parsed.importantLinks.length === 0) {
        parsed.importantLinks = foundLinks.slice(0, 5);
      }

      return parsed;
    } catch (err) {
      lastError = err;
    }
  }

  console.warn(`[Gemini Error for ${slug}]: ${lastError?.message}. Using Cheerio fallback...`);
  return extractWithCheerioFallback(scraped);
}

// 7. Generate Markdown Content
function generateMarkdownFile(data, sourceSlug) {
  const cleanSlug = (data.title || sourceSlug)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 65);

  const today = new Date().toISOString().split('T')[0];

  // Format Frontmatter
  let md = `---\n`;
  md += `title: "${(data.title || '').replace(/"/g, '\\"')}"\n`;
  md += `category: "${data.category || 'job'}"\n`;
  md += `slug: "${cleanSlug}"\n`;
  md += `sourceSlug: "${sourceSlug}"\n`;
  md += `date: "${today}"\n`;

  if (data.dates?.startDate) md += `startDate: "${data.dates.startDate}"\n`;
  if (data.dates?.lastDate) md += `lastDate: "${data.dates.lastDate}"\n`;
  if (data.dates?.feeLastDate) md += `feeLastDate: "${data.dates.feeLastDate}"\n`;
  if (data.dates?.examDate) md += `examDate: "${data.dates.examDate}"\n`;
  if (data.department) md += `department: "${(data.department || '').replace(/"/g, '\\"')}"\n`;
  if (data.totalPosts) md += `totalPosts: "${data.totalPosts}"\n`;

  md += `directUrl: "${data.directUrl || ''}"\n`;
  if (data.notificationUrl) md += `notificationUrl: "${data.notificationUrl}"\n`;
  if (data.officialWebsite) md += `officialWebsite: "${data.officialWebsite}"\n`;

  if (data.fees?.general) md += `feeGeneral: "${data.fees.general}"\n`;
  if (data.fees?.sc_st) md += `feeScSt: "${data.fees.sc_st}"\n`;
  if (data.ageLimit?.min) md += `minAge: "${data.ageLimit.min}"\n`;
  if (data.ageLimit?.max) md += `maxAge: "${data.ageLimit.max}"\n`;
  if (data.ageLimit?.asOn) md += `ageAsOn: "${data.ageLimit.asOn}"\n`;

  // Fees block
  if (data.fees) {
    md += `fees:\n`;
    md += `  general: "${data.fees.general || 'Exempted'}"\n`;
    md += `  sc_st: "${data.fees.sc_st || 'Exempted'}"\n`;
    md += `  paymentMode: "${data.fees.paymentMode || 'Online Payment'}"\n`;
    md += `  rawText: "${data.fees.rawText || ''}"\n`;
  }

  // Age block
  if (data.ageLimit) {
    md += `ageLimit:\n`;
    md += `  min: "${data.ageLimit.min || ''}"\n`;
    md += `  max: "${data.ageLimit.max || ''}"\n`;
    md += `  asOn: "${data.ageLimit.asOn || ''}"\n`;
    md += `  relaxation: "${data.ageLimit.relaxation || 'Age Relaxation Extra as per Rules'}"\n`;
    md += `  rawText: "${data.ageLimit.rawText || ''}"\n`;
  }

  // Vacancies list
  if (Array.isArray(data.vacancies) && data.vacancies.length > 0) {
    md += `vacancies:\n`;
    for (const v of data.vacancies) {
      md += `  - postName: "${(v.postName || '').replace(/"/g, '\\"')}"\n`;
      if (v.total) md += `    total: "${v.total}"\n`;
      if (v.eligibility) md += `    eligibility: "${(v.eligibility || '').replace(/"/g, '\\"')}"\n`;
    }
  }

  // Important links list
  if (Array.isArray(data.importantLinks) && data.importantLinks.length > 0) {
    md += `importantLinks:\n`;
    for (const l of data.importantLinks) {
      if (!l.url) continue;
      md += `  - label: "${(l.label || 'Direct Link').replace(/"/g, '\\"')}"\n`;
      md += `    url: "${l.url}"\n`;
    }
  }

  let cleanSummary = (data.shortDetail || '').trim();
  if (!cleanSummary || cleanSummary === 'ADMIT-CARD' || cleanSummary === 'RESULT' || cleanSummary === 'JOB') {
    if (data.category === 'admit-card') {
      cleanSummary = `${data.dates?.examDate ? 'Exam Date: ' + data.dates.examDate + ' | ' : ''}Download Hall Ticket / Admit Card`;
    } else if (data.category === 'result') {
      cleanSummary = `Result Declared | Check Cutoff & Merit List`;
    } else {
      cleanSummary = `${data.totalPosts ? data.totalPosts + ' Posts | ' : ''}${data.ageLimit?.min || data.ageLimit?.max ? 'Age ' + (data.ageLimit.min || '18') + '-' + (data.ageLimit.max || '30+') + ' | ' : ''}Apply Online`;
    }
  }

  md += `shortDetail: "${cleanSummary.replace(/"/g, '\\"')}"\n`;
  md += `isDirectLink: true\n`;
  md += `---\n\n`;

  // Markdown Body
  md += `# ${data.title}\n\n`;
  if (cleanSummary) {
    md += `> **Summary:** ${cleanSummary}\n\n`;
  }

  // Dates Table
  if (data.dates && (data.dates.startDate || data.dates.lastDate || data.dates.examDate)) {
    md += `## 📅 Important Dates\n`;
    md += `| Event | Date |\n| :--- | :--- |\n`;
    if (data.dates.startDate) md += `| Application Start Date | ${data.dates.startDate} |\n`;
    if (data.dates.lastDate) md += `| Registration Last Date | **${data.dates.lastDate}** |\n`;
    if (data.dates.feeLastDate) md += `| Fee Payment Last Date | ${data.dates.feeLastDate} |\n`;
    if (data.dates.examDate) md += `| Exam Date | ${data.dates.examDate} |\n`;
    if (data.dates.admitCardDate) md += `| Admit Card Available | ${data.dates.admitCardDate} |\n`;
    md += `\n`;
  }

  // Fees Table
  if (data.fees && (data.fees.general || data.fees.sc_st)) {
    md += `## 💳 Application Fee\n`;
    md += `| Category | Fee |\n| :--- | :--- |\n`;
    md += `| General / OBC / EWS | ${data.fees.general || 'Exempted'} |\n`;
    md += `| SC / ST / PH | ${data.fees.sc_st || 'Exempted'} |\n`;
    md += `| Payment Mode | ${data.fees.paymentMode || 'Online'} |\n\n`;
  }

  // Age Limit Table
  if (data.ageLimit && (data.ageLimit.min || data.ageLimit.max)) {
    md += `## 👤 Age Limit Criteria\n`;
    md += `| Criteria | Details |\n| :--- | :--- |\n`;
    if (data.ageLimit.min) md += `| Minimum Age | ${data.ageLimit.min} Years |\n`;
    if (data.ageLimit.max) md += `| Maximum Age | ${data.ageLimit.max} Years |\n`;
    if (data.ageLimit.asOn) md += `| Calculate Age As On | ${data.ageLimit.asOn} |\n`;
    md += `| Age Relaxation | ${data.ageLimit.relaxation || 'As per Rules'} |\n\n`;
  }

  // Vacancy Table
  if (Array.isArray(data.vacancies) && data.vacancies.length > 0) {
    md += `## 📊 Vacancy Details & Eligibility\n`;
    md += `| Post Name | Total Posts | Eligibility Criteria |\n| :--- | :--- | :--- |\n`;
    for (const v of data.vacancies) {
      md += `| ${v.postName || '-'} | ${v.total || '-'} | ${v.eligibility || 'Check Notification'} |\n`;
    }
    md += `\n`;
  }

  // Important Links Table
  if (Array.isArray(data.importantLinks) && data.importantLinks.length > 0) {
    md += `## 🔗 Official Important Links\n`;
    md += `| Important Link | Direct Official Access |\n| :--- | :--- |\n`;
    for (const l of data.importantLinks) {
      if (!l.url) continue;
      md += `| ${l.label} | [Click Here to Access](${l.url}) |\n`;
    }
    md += `\n`;
  }

  return { slug: cleanSlug, content: md };
}

// 8. Telegram Broadcast Helper
async function broadcastToTelegram(newPosts = []) {
  if (!newPosts || newPosts.length === 0) return;
  if (!TELEGRAM_BOT_TOKEN) {
    console.log('ℹ️ Telegram Broadcast: TELEGRAM_BOT_TOKEN not provided in environment. Skipping Telegram alert.');
    return;
  }

  console.log(`\n📢 Sending Telegram alert for ${newPosts.length} new post(s) to channel: ${TELEGRAM_CHANNEL_ID}...`);

  const escapeHtml = (text = '') =>
    String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const categoryEmojiMap = {
    'job': '💼',
    'admit-card': '🎫',
    'result': '🏆',
    'answer-key': '🔑',
    'syllabus': '📚',
    'admission': '🎓'
  };

  const sendSingleTelegramMessage = async (htmlText) => {
    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHANNEL_ID,
        text: htmlText,
        parse_mode: 'HTML',
        disable_web_page_preview: false
      })
    });
    const data = await res.json();
    if (!data.ok) {
      throw new Error(data.description || 'Telegram API error');
    }
    return data;
  };

  try {
    if (newPosts.length === 1) {
      // Single post detailed card
      const p = newPosts[0];
      const emoji = categoryEmojiMap[p.category] || '📌';
      const catLabel = (p.category || 'Job').toUpperCase();
      const jobUrl = `https://sarkariresultcorner.com/apply-online#${p.slug}`;

      let msg = `📢 <b>New Update Published!</b>\n\n`;
      msg += `${emoji} <b>${escapeHtml(p.title)}</b>\n\n`;
      msg += `🏷️ <b>Category:</b> ${catLabel}\n`;
      if (p.totalVacancies) msg += `👥 <b>Total Posts:</b> ${escapeHtml(p.totalVacancies)}\n`;
      if (p.lastDate) msg += `⏳ <b>Last Date:</b> ${escapeHtml(p.lastDate)}\n`;
      msg += `\n🔗 <b>Check Full Details & Official Links:</b>\n`;
      msg += `${jobUrl}`;

      await sendSingleTelegramMessage(msg);
      console.log(`   ✅ Telegram alert sent successfully for: ${p.title}`);
    } else {
      // Grouped digest for multiple posts
      let msg = `📢 <b>New Recruitment Updates (${newPosts.length})</b>\n\n`;
      const chunks = [];

      for (let i = 0; i < newPosts.length; i++) {
        const p = newPosts[i];
        const emoji = categoryEmojiMap[p.category] || '📌';
        const jobUrl = `https://sarkariresultcorner.com/apply-online#${p.slug}`;

        let itemText = `${i + 1}️⃣ ${emoji} <b>${escapeHtml(p.title)}</b>\n`;
        if (p.totalVacancies && p.totalVacancies !== 'Various') {
          itemText += `   👥 ${escapeHtml(p.totalVacancies)} | `;
        } else {
          itemText += `   🏷️ ${(p.category || 'Job').toUpperCase()} | `;
        }
        itemText += `⏳ Last Date: ${escapeHtml(p.lastDate || 'Check Details')}\n`;
        itemText += `   🔗 ${jobUrl}\n\n`;

        if ((msg + itemText).length > 3800) {
          chunks.push(msg);
          msg = `📢 <b>New Updates (Continued)</b>\n\n` + itemText;
        } else {
          msg += itemText;
        }
      }
      chunks.push(msg);

      for (let c = 0; c < chunks.length; c++) {
        await sendSingleTelegramMessage(chunks[c]);
        if (c < chunks.length - 1) {
          await new Promise(r => setTimeout(r, 1200));
        }
      }
      console.log(`   ✅ Telegram digest sent successfully (${newPosts.length} posts).`);
    }
  } catch (err) {
    console.error('   ❌ Failed to send Telegram alert:', err.message);
  }
}

// 9. Main Automation Runner
async function main() {
  console.log('==================================================');
  console.log('🚀 Starting Sarkari Post Auto-Sync & Publishing');
  console.log(`⏰ Time: ${new Date().toISOString()}`);
  console.log(`⚙️ Mode: ${isDryRun ? 'DRY-RUN (No file writes)' : 'LIVE'}`);
  console.log(`🔑 Gemini AI: ${genAI ? 'ENABLED (gemini-3.1-flash-lite / 500 RPD)' : 'DISABLED (Using Cheerio Fallback)'}`);
  console.log(`✈️ Telegram: ${TELEGRAM_BOT_TOKEN ? 'ENABLED (' + TELEGRAM_CHANNEL_ID + ')' : 'DISABLED'}`);
  console.log(`📦 Max Batch Limit: ${BATCH_LIMIT}`);
  console.log('==================================================\n');

  // One-click test flag for Telegram broadcast
  if (args.includes('--test-telegram')) {
    console.log('🧪 Testing Telegram broadcast to channel...');
    await broadcastToTelegram([
      {
        title: 'Bank Of Baroda LBO Recruitment 2026',
        slug: 'bank-of-baroda-lbo-recruitment-2026',
        category: 'job',
        totalVacancies: '2482 Posts',
        lastDate: '17 September 2026'
      }
    ]);
    return;
  }

  const existingMap = getExistingPostsMap();
  console.log(`📁 Found ${existingMap.size} existing posts in local index.`);

  const candidateItems = await fetchLatestSitemapUrls(existingMap);
  console.log(`🔍 Discovered ${candidateItems.length} unposted items in source sitemaps.`);

  if (candidateItems.length === 0) {
    console.log('✅ All sitemap links are already posted. Everything is up to date!');
    return;
  }

  const toProcess = candidateItems.slice(0, BATCH_LIMIT);
  console.log(`⚡ Processing batch of ${toProcess.length} newest items...\n`);

  let createdCount = 0;
  const publishedPostsList = [];

  for (let i = 0; i < toProcess.length; i++) {
    const item = toProcess[i];
    console.log(`[${i + 1}/${toProcess.length}] Fetching: ${item.slug} (${item.loc})`);

    try {
      // 1. Scrape & Clean
      const scraped = await scrapeAndCleanPage(item.loc, item.slug);

      // 2. Extract Data (Gemini AI or Cheerio)
      let extractedData;
      if (genAI) {
        extractedData = await extractWithGeminiAI(scraped);
      } else {
        extractedData = extractWithCheerioFallback(scraped);
      }

      // 3. Generate Markdown
      const { slug: postSlug, content } = generateMarkdownFile(extractedData, item.slug);
      const targetFile = path.join(postsDir, `${postSlug}.md`);

      // 4. Save file
      if (isDryRun) {
        console.log(`   [Dry-Run] Would create: posts/${postSlug}.md (Category: ${extractedData.category}, DirectUrl: ${extractedData.directUrl})`);
      } else {
        // Safety: Do not overwrite if file already exists as long post
        if (existingMap.has(postSlug) && existingMap.get(postSlug).isLongPost) {
          console.log(`   ⏭️ Skipping posts/${postSlug}.md because a Long SEO Post already exists.`);
          continue;
        }

        fs.writeFileSync(targetFile, content, 'utf8');
        console.log(`   ✅ Created: posts/${postSlug}.md (Category: ${extractedData.category})`);
        existingMap.set(postSlug, { slug: postSlug, isLongPost: false });
        existingMap.set(item.slug, { slug: postSlug, isLongPost: false });
        createdCount++;
        publishedPostsList.push({
          title: extractedData.title || item.slug,
          slug: postSlug,
          category: extractedData.category,
          totalVacancies: extractedData.totalVacancies || '',
          lastDate: extractedData.lastDate || ''
        });
      }

      // Polite delay between requests to avoid rate limits
      await new Promise(r => setTimeout(r, 1200));

    } catch (err) {
      console.error(`   ❌ Failed to process ${item.slug}:`, err.message);
    }
  }

  console.log('\n==================================================');
  console.log(`🎉 Batch finished! Created ${createdCount} new posts.`);
  console.log('==================================================');

  // Auto-advance REFERENCE_TIME in lib/postsData.js to today's date so expired posts leave Expiry Soon
  try {
    const postsDataPath = path.join(__dirname, '..', 'lib', 'postsData.js');
    if (fs.existsSync(postsDataPath)) {
      let code = fs.readFileSync(postsDataPath, 'utf8');
      code = code.replace(/REFERENCE_TIME = new Date\(['"][^'"]+['"]\)\.getTime\(\);/, `REFERENCE_TIME = new Date('${todayStr}T23:59:59Z').getTime();`);
      fs.writeFileSync(postsDataPath, code, 'utf8');
      console.log(`⏱️ Automatically advanced REFERENCE_TIME in lib/postsData.js to ${todayStr}`);
    }
  } catch (err) {
    console.warn('⚠️ Could not update REFERENCE_TIME in postsData.js:', err.message);
  }

  // Broadcast newly published posts to Telegram
  if (!isDryRun && publishedPostsList.length > 0) {
    await broadcastToTelegram(publishedPostsList);
  }
}

main().catch(err => {
  console.error('Fatal sync error:', err);
  process.exit(1);
});
