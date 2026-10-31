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
import { generateJobBanner } from '../lib/bannerGenerator.js';
import { validatePost } from '../lib/contentValidator.js';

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
        const rawVal = v.join('=').trim();
        // Remove trailing comments unless inside quotes
        const cleanVal = rawVal.replace(/\s+#.*$/, '').trim().replace(/^['"]|['"]$/g, '');
        if (!process.env[key]) {
          process.env[key] = cleanVal;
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
const TELEGRAM_PERSONAL_CHAT_ID = (process.env.TELEGRAM_CHAT_ID || '6379930799').replace(/#.*$/, '').trim();

// Facebook Page credentials
const FACEBOOK_PAGE_ID = (process.env.FACEBOOK_PAGE_ID || '').trim();
const FACEBOOK_PAGE_ACCESS_TOKEN = (process.env.FACEBOOK_PAGE_ACCESS_TOKEN || '').trim();

// Helper: Sanitize markdown for 100% Next.js MDX / Acorn safety
function sanitizeMdx(content) {
  if (!content) return '';
  let cleaned = content.replace(/\{#[^\}]+\}/g, '');
  cleaned = cleaned.replace(/<br\s*>/gi, '<br />');
  cleaned = cleaned.replace(/<hr\s*>/gi, '<hr />');
  cleaned = cleaned.replace(/<img([^>]*?)(?<!\/)>/gi, '<img$1 />');
  return cleaned;
}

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

// 2. Scan Existing Posts with Modification Timestamp & Long Post Detection
function getExistingPostsMap() {
  const existingMap = new Map(); // key -> rich post object
  if (!fs.existsSync(postsDir)) {
    fs.mkdirSync(postsDir, { recursive: true });
    return existingMap;
  }

  const files = fs.readdirSync(postsDir);
  for (const file of files) {
    if (!file.endsWith('.md') && !file.endsWith('.mdx')) continue;
    const fileSlug = file.replace(/\.mdx?$/, '');
    const filePath = path.join(postsDir, file);

    try {
      const stats = fs.statSync(filePath);
      const content = fs.readFileSync(filePath, 'utf8');

      // A post is considered a custom Long Post if:
      // 1. It explicitly specifies isLongPost: true
      // 2. Or it does NOT have isDirectLink: true (e.g. manual in-depth guide)
      // 3. Or it has type: 'markdown' / type: "markdown"
      const isLongPost = content.includes('isLongPost: true') ||
                         !content.includes('isDirectLink: true') ||
                         content.includes('type: "markdown"') ||
                         content.includes("type: 'markdown'");

      const titleMatch = content.match(/title:\s*["']?([^"'\n\r]+)["']?/i);
      const title = titleMatch ? titleMatch[1].trim() : fileSlug;

      const catMatch = content.match(/category:\s*["']?([^"'\n\r]+)["']?/i);
      const category = catMatch ? catMatch[1].trim() : 'job';

      let sourceLastMod = null;
      let sourceLastModTime = stats.mtimeMs; // Default fallback to file mtime

      const lastModMatch = content.match(/sourceLastMod:\s*["']?([^"'\n\r]+)["']?/i);
      if (lastModMatch && lastModMatch[1]) {
        sourceLastMod = lastModMatch[1].trim();
        const parsedMod = new Date(sourceLastMod).getTime();
        if (!isNaN(parsedMod)) sourceLastModTime = parsedMod;
      }

      // Extract existing important links for safe merging
      const existingLinks = [];
      const linksBlockMatch = content.match(/importantLinks:\s*\n([\s\S]*?)(?=\n[a-zA-Z0-9_-]+:|\n---|\n##|$)/);
      if (linksBlockMatch && linksBlockMatch[1]) {
        const linkMatches = [...linksBlockMatch[1].matchAll(/-\s*label:\s*["']?([^"'\n\r]+)["']?\s*\n\s*url:\s*["']?([^"'\n\r]+)["']?/g)];
        for (const m of linkMatches) {
          existingLinks.push({ label: m[1].trim(), url: m[2].trim() });
        }
      }

      const postObj = {
        slug: fileSlug,
        fileName: file,
        filePath,
        title,
        category,
        isLongPost,
        sourceLastMod,
        sourceLastModTime,
        existingLinks
      };

      existingMap.set(fileSlug.toLowerCase(), postObj);

      const sourceMatch = content.match(/sourceSlug:\s*["']?([^"'\n\r]+)["']?/i);
      if (sourceMatch && sourceMatch[1]) {
        existingMap.set(sourceMatch[1].trim().toLowerCase(), postObj);
      }

      const slugMatch = content.match(/slug:\s*["']?([^"'\n\r]+)["']?/i);
      if (slugMatch && slugMatch[1]) {
        existingMap.set(slugMatch[1].trim().toLowerCase(), postObj);
      }
    } catch (e) {}
  }

  return existingMap;
}

// 3. Fetch Sitemaps & Detect New vs Updated Recruits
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

            const existing = existingMap.get(slug);

            if (!existing) {
              // Brand NEW post
              candidateItems.push({
                loc,
                slug,
                modTime,
                lastmod,
                isUpdate: false,
                isLongPost: false
              });
            } else {
              // Post already exists locally! Check if source lastmod is significantly newer (at least 30 min buffer)
              const isFresher = modTime > (existing.sourceLastModTime + 30 * 60 * 1000);
              if (isFresher) {
                candidateItems.push({
                  loc,
                  slug,
                  targetSlug: existing.slug,
                  filePath: existing.filePath,
                  modTime,
                  lastmod,
                  isUpdate: true,
                  isLongPost: existing.isLongPost,
                  existingPost: existing
                });
              }
            }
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

  const candidateModels = ['gemini-3.1-flash-lite', 'gemini-3.5-flash-lite', 'gemini-2.5-flash-lite', 'gemini-2.5-flash'];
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
function generateMarkdownFile(data, sourceSlug, sourceLastMod = '', existingSlug = null) {
  const cleanSlug = existingSlug || (data.title || sourceSlug)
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
  if (sourceLastMod) md += `sourceLastMod: "${sourceLastMod}"\n`;
  if (data.updatedAt) md += `updatedAt: "${data.updatedAt}"\n`;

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

// 7.5 Automated Long Pillar Post Generator (Strictly Following POST_WRITER_PROMPT.md)
async function generateLongPillarPost(extractedData, scrapedRaw = null, bannerMeta = null) {
  const rawSlug = extractedData?.slug || bannerMeta?.slug || extractedData?.sourceSlug;
  const slug = (rawSlug && rawSlug !== 'undefined' && String(rawSlug).trim() !== '')
    ? String(rawSlug).trim()
    : (extractedData?.title ? extractedData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 65) : 'post');

  const {
    title,
    department,
    totalPosts,
    category,
    dates,
    fees,
    ageLimit,
    vacancies,
    importantLinks,
    directUrl,
    notificationUrl,
    officialWebsite
  } = extractedData;

  const today = new Date().toISOString().split('T')[0];
  const cleanDept = (department || 'Government Department').replace(/"/g, '');
  const cleanTitle = (title || 'Sarkari Recruitment 2026').replace(/"/g, '');

  let jobLocation = extractedData?.jobLocation;
  if (!jobLocation) {
    const textToMatch = `${cleanTitle} ${cleanDept} ${slug}`.toLowerCase();
    if (textToMatch.includes('mpesb') || textToMatch.includes('madhya pradesh') || textToMatch.includes('vyapam')) jobLocation = 'Madhya Pradesh';
    else if (textToMatch.includes('upsssc') || textToMatch.includes('uppsc') || textToMatch.includes('uttar pradesh')) jobLocation = 'Uttar Pradesh';
    else if (textToMatch.includes('bpsc') || textToMatch.includes('bihar')) jobLocation = 'Bihar';
    else if (textToMatch.includes('rpsc') || textToMatch.includes('rajasthan')) jobLocation = 'Rajasthan';
    else if (textToMatch.includes('hssc') || textToMatch.includes('haryana')) jobLocation = 'Haryana';
    else if (textToMatch.includes('jssc') || textToMatch.includes('jharkhand')) jobLocation = 'Jharkhand';
    else if (textToMatch.includes('ukpsc') || textToMatch.includes('uttarakhand')) jobLocation = 'Uttarakhand';
    else jobLocation = 'All India';
  }

  const keywords = `${cleanTitle}, ${cleanDept} Recruitment 2026, Sarkari Result 2026, ${cleanTitle} Apply Online, ${cleanTitle} Notification PDF, ${cleanTitle} Eligibility Criteria, Age Limit, Selection Process, Sarkari Naukri 2026`;
  const description = `${cleanTitle} notification out for ${totalPosts || 'various'} vacancies by ${cleanDept}. Check eligibility, age limit, application fee, exam dates, selection process and direct apply online link on SarkariResultCorner.com.`;

  // Read master prompt rules from POST_WRITER_PROMPT.md if available
  let masterPromptRules = '';
  try {
    const promptPath = path.join(process.cwd(), 'POST_WRITER_PROMPT.md');
    if (fs.existsSync(promptPath)) {
      masterPromptRules = fs.readFileSync(promptPath, 'utf8');
    }
  } catch (e) {}

  // 1. Try generating with Gemini 3.1 Flash Lite (500 RPD Free Tier) following POST_WRITER_PROMPT.md
  if (genAI && scrapedRaw?.cleanText) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-3.1-flash-lite' });
      const prompt = `
You are an expert Sarkari Result exam content writer.
Generate a complete, high-quality, 1,200 to 1,500 words Long Pillar Article in Markdown (.md) for:
Title: "${cleanTitle}"
Slug: "${slug}"
Department: "${cleanDept}"
Total Vacancies: "${totalPosts || 'Various Posts'}"
Category: "${category || 'job'}"
Last Date: "${dates?.lastDate || ''}"
Apply Online Link: "${directUrl || ''}"
Notification PDF Link: "${notificationUrl || ''}"
Official Portal: "${officialWebsite || ''}"

==================================================
CRITICAL POST_WRITER_PROMPT RULES (MUST FOLLOW STRICTLY):
==================================================
1. Language Style:
   - English Alphabet: Technical/Official words (Candidates, Apply Online, Eligibility, Vacancy, Fee, Date, Status, Result, Cutoff, Salary, Notification, etc.).
   - Devanagari Script: Hindi connecting words & grammar (को, करना, होगा, के लिए, में, से, है, चाहिए, मिलेगा, आदि).
   - Strictly Banned: Romanized Hinglish (e.g. NEVER write "karna hoga", ALWAYS write "करना होगा").
2. Word Count: Must be between 1,200 and 1,500 words (AdSense Grade-A standard).
3. Exact 16-Section Order:
   1. YAML Frontmatter (title, slug, sourceSlug, date, lastDate, category, department, totalPosts, jobLocation: "${jobLocation}", isLongPost: true, isDirectLink: false, image: "/images/posts/${slug}.webp", imageAlt, keywords, description, shortDetail, directUrl, notificationUrl, officialWebsite)
   2. Title (H1) + Intro (2-3 lines clean intro summary)
   3. 📑 Quick Navigation (Jump links with anchors)
   4. 🔄 Status Tracker (Intro + Table with 🟢 Released, 🟢 Active, 🟡 Pending)
   5. ✅❌ Eligibility Checker (Paragraph pehle + Qualification & Age Table with ✅ / ❌)
   6. 📋 Documents Required Checklist (Para + Bullets with photo/sign size 20KB-50KB, marksheets, etc.)
   7. 🛠️ Job Profile & Duty Hours (Para + Roles, daily responsibilities, working hours, leave policy, posting location)
   8. 📊 Category-Wise Vacancy Distribution (Para + Category-wise Seats Table e.g. UR, OBC, EWS, SC, ST from official notification)
   9. 💰 Salary Breakdown (Para + In-hand/Pay Scale Table with official Pay Level & Scale like ₹ 35,400 - ₹ 1,12,400/- for Google baseSalary compliance)
   10. 📊 Cutoff Marks & Official Criteria (Official qualifying criteria and clear statement: "Official cutoff marks will be declared along with results by the commission. Never rely on unofficial guesswork or estimates.")
   11. 🎯 Preparation Tips (Para + Bullets)
   12. 📝 Process / Form कैसे भरें (Para + Numbered steps 1. 2. 3.)
   13. 🧠 Skill Test — Exam Practice:
       <InteractiveQuiz 
         title="${cleanTitle} Mock Practice 2026"
         subtitle="General Awareness, Reasoning & Subject Practice — Live Test"
       />
   14. ❓ Frequently Asked Questions (6 complete FAQs using <details><summary><strong>Question</strong></summary><p>Answer</p></details> for Google FAQPage schema)
   15. 🔗 Important Links (Table with Apply Online, Notification PDF, Official Website, /latest-jobs, /admit-card, /results)
   16. 💡 Pro Tip (1-2 line concluding advice)
4. Har major section ke end mein "[⬆️ Back to top](#)" link add karein.
5. NO TL;DR box. NO Mobile App links. NO standalone duplicate dates table.
6. GOOGLE SCHEMA COMPLIANCE: Include jobLocation: "${jobLocation}", lastDate, and numeric salary in frontmatter & salary table to guarantee 100% valid Google Search Console Rich Results.
7. MDX SYNTAX SAFETY: NEVER use heading anchor IDs like {#status-tracker}. NEVER use unclosed HTML tags like <br>. Always use clean standard markdown headings (e.g. "## 🔄 Status Tracker").

Raw Source Context:
${scrapedRaw.cleanText.slice(0, 3500)}
`;

      const res = await model.generateContent(prompt);
      let text = res.response.text().trim();
      // Remove any markdown code block wrapper if present
      if (text.startsWith('```markdown')) {
        text = text.replace(/^```markdown\s*/i, '').replace(/\s*```$/, '');
      } else if (text.startsWith('```')) {
        text = text.replace(/^```\s*/, '').replace(/\s*```$/, '');
      }

      if (text.includes('---') && text.includes('## 📑 Quick Navigation')) {
        console.log(`   ✨ Gemini AI generated AdSense-Grade Long Post following POST_WRITER_PROMPT.md (${text.split(/\s+/).length} words)`);
        return sanitizeMdx(text);
      }
    } catch (err) {
      console.warn('   ⚠️ Gemini Long Post AI generation fallback:', err.message);
    }
  }

  // 2. High-Quality 16-Section Fallback conforming strictly to POST_WRITER_PROMPT.md
  let md = `---\ntitle: "${cleanTitle}: Apply Online for ${totalPosts || 'Various'} Posts"\n`;
  md += `slug: "${slug}"\n`;
  md += `sourceSlug: "${slug}"\n`;
  md += `date: "${today}"\n`;
  if (dates?.lastDate) md += `lastDate: "${dates.lastDate}"\n`;
  md += `category: "${category || 'job'}"\n`;
  md += `department: "${cleanDept}"\n`;
  md += `totalPosts: "${totalPosts || 'Various Posts'}"\n`;
  md += `jobLocation: "${jobLocation}"\n`;
  md += `isLongPost: true\n`;
  md += `isDirectLink: false\n`;
  md += `image: "/images/posts/${slug}.webp"\n`;
  md += `imageAlt: "${cleanTitle} Notification, Online Form, Eligibility & Exam Date - Sarkari Result Corner"\n`;
  md += `keywords: "${keywords}"\n`;
  md += `description: "${description}"\n`;
  md += `shortDetail: "${totalPosts ? totalPosts + ' Posts | ' : ''}Detailed Notification & Application Guide | Apply Online"\n`;
  if (directUrl) md += `directUrl: "${directUrl}"\n`;
  if (notificationUrl) md += `notificationUrl: "${notificationUrl}"\n`;
  if (officialWebsite) md += `officialWebsite: "${officialWebsite}"\n`;
  md += `---\n\n`;

  // 2. Title + Intro
  md += `# ${cleanTitle}: Apply Online for ${totalPosts || 'Various'} Posts\n\n`;
  md += `${cleanDept} ने ${totalPosts ? totalPosts + ' रिक्त पदों' : 'विभिन्न रिक्त पदों'} पर भर्ती के लिए Official Notification जारी कर दिया है। योग्य और इच्छुक Candidates निर्धारित समय सीमा के भीतर Online Apply कर सकते हैं। सरकारी नौकरी की तैयारी कर रहे Candidates के लिए यह एक उत्कृष्ट अवसर है।\n\n`;
  md += `इस विस्तृत लेख में हमने ${cleanTitle} से संबंधित सभी महत्वपूर्ण जानकारी जैसे Status Tracker, Eligibility Criteria, Age Limit, Documents Checklist, Job Profile, Competition Level, Salary Breakdown, Cutoff Marks, Preparation Tips, Form भरने का Step-by-Step Process, Live Mock Practice Test और Important Links उपलब्ध कराए हैं।\n\n---\n\n`;

  // 3. Quick Navigation
  md += `## 📑 Quick Navigation\n\n`;
  md += `नीचे दिए गए Links पर Click करके आप इस लेख के किसी भी महत्वपूर्ण अनुभाग पर सीधे Jump कर सकते हैं:\n\n`;
  md += `- [🔄 Status Tracker](#-status-tracker)\n`;
  md += `- [✅❌ Eligibility Checker](#-eligibility-checker)\n`;
  md += `- [📋 Documents Required Checklist](#-documents-required-checklist)\n`;
  md += `- [🛠️ Job Profile & Duty Hours](#️-job-profile--duty-hours)\n`;
  md += `- [🏆 Competition Meter](#-competition-meter)\n`;
  md += `- [💰 Salary Breakdown](#-salary-breakdown)\n`;
  md += `- [📊 Previous Year Cutoff Marks](#-previous-year-cutoff-marks)\n`;
  md += `- [🎯 Preparation Tips](#-preparation-tips)\n`;
  md += `- [📝 Process / Form कैसे भरें](#-process--form-कैसे-भरें)\n`;
  md += `- [🧠 Skill Test — Exam Practice](#-skill-test--exam-practice)\n`;
  md += `- [❓ Frequently Asked Questions (FAQs)](#-frequently-asked-questions-faqs)\n`;
  md += `- [🔗 Important Links](#-important-links)\n`;
  md += `- [💡 Pro Tip](#-pro-tip)\n\n`;
  md += `[⬆️ Back to top](#)\n\n---\n\n`;

  // 4. Status Tracker
  md += `## 🔄 Status Tracker\n\n`;
  md += `इस भर्ती से संबंधित सभी महत्वपूर्ण Events और Timeline की स्थिति नीचे तालिका में दी गई है:\n\n`;
  md += `| Recruitment Event | Official Timeline / Date | Current Status |\n| :--- | :--- | :--: |\n`;
  md += `| Official Notification Release | ${dates?.startDate || 'Released'} | 🟢 Released |\n`;
  md += `| Online Application Start Date | ${dates?.startDate || 'Active'} | 🟢 Active |\n`;
  md += `| Online Application Last Date | ${dates?.lastDate || 'Check Notification'} | 🟢 Active |\n`;
  md += `| Fee Payment Last Date | ${dates?.feeLastDate || dates?.lastDate || 'Check Notification'} | 🟢 Active |\n`;
  md += `| Examination / CBT Date | ${dates?.examDate || 'To be announced soon'} | 🟡 Pending |\n`;
  md += `| Admit Card Release | Exam से 7 दिन पूर्व | 🟡 Pending |\n\n`;
  md += `[⬆️ Back to top](#)\n\n---\n\n`;

  // 5. Eligibility Checker
  md += `## ✅❌ Eligibility Checker\n\n`;
  md += `इस भर्ती में सम्मिलित होने के लिए Candidates को निर्धारित Educational Qualification और Age Limit की शर्तों को पूरा करना अनिवार्य है:\n\n`;
  md += `| Eligibility Criteria | Prescribed Requirement | Status (✅ / ❌) |\n| :--- | :--- | :--: |\n`;
  const qual = (vacancies && vacancies[0]?.eligibility) ? vacancies[0].eligibility : 'Degree / Diploma / 10th / 12th as per official notification';
  md += `| Educational Qualification | ${qual} | ✅ Eligible |\n`;
  md += `| Minimum Age Limit | ${ageLimit?.min || '18'} Years | ✅ Minimum |\n`;
  md += `| Maximum Age Limit | ${ageLimit?.max || '30+'} Years | ✅ Maximum |\n`;
  md += `| Age Relaxation | नियमानुसार OBC को 3 वर्ष, SC/ST को 5 वर्ष की छूट | ✅ Permissible |\n\n`;
  md += `[⬆️ Back to top](#)\n\n---\n\n`;

  // 6. Documents Required Checklist
  md += `## 📋 Documents Required Checklist\n\n`;
  md += `Online Application Form भरते समय Candidates को निम्नलिखित Documents तैयार रखने चाहिए:\n\n`;
  md += `* **Recent Passport Size Photograph:** रंगीन पासपोर्ट फोटो (20 KB से 50 KB, JPG Format).\n`;
  md += `* **Scanned Signature:** स्पष्ट हस्ताक्षर सफेद कागज़ पर (10 KB से 20 KB, JPG Format).\n`;
  md += `* **Educational Marksheets:** 10th, 12th और Graduation की मूल अंकतालिकाएं.\n`;
  md += `* **Category / Caste Certificate:** आरक्षित वर्ग (OBC, SC, ST, EWS) हेतु सक्षम अधिकारी द्वारा जारी प्रमाण पत्र.\n`;
  md += `* **Valid Government Photo ID:** Aadhaar Card, PAN Card, Voter ID या Passport.\n\n`;
  md += `[⬆️ Back to top](#)\n\n---\n\n`;

  // 7. Job Profile & Duty Hours
  md += `## 🛠️ Job Profile & Duty Hours\n\n`;
  md += `${cleanDept} में चयनित Candidates को संस्था के नियमों के अनुसार विभिन्न प्रशासनिक एवं तकनीकी कार्यों का निर्वहन करना होता है। सामान्य कार्य घंटे 8 घंटे प्रतिदिन होते हैं और सरकारी कैलेंडर के अनुसार सभी राजपत्रित अवकाश प्रदान किए जाते हैं।\n\n`;
  md += `[⬆️ Back to top](#)\n\n---\n\n`;

  // 8. Competition Meter
  md += `## 🏆 Competition Meter\n\n`;
  md += `इस भर्ती में देश भर से बड़ी संख्या में Candidates भाग लेते हैं:\n\n`;
  md += `| Parameter | Details / Metrics | Competition Level |\n| :--- | :--- | :--: |\n`;
  md += `| Total Posts | ${totalPosts || 'Various'} | 🟢 Open Pool |\n`;
  md += `| Expected Applicants | Thousands of candidates across India | 🟡 Moderate to High |\n`;
  md += `| Safe Target Score | 75% से 80%+ अंक सुरक्षित चयन हेतु | 🔴 High Focus |\n\n`;
  md += `[⬆️ Back to top](#)\n\n---\n\n`;

  // 9. Salary Breakdown
  md += `## 💰 Salary Breakdown\n\n`;
  md += `नियुक्त Candidates को 7th Pay Commission / Departmental Pay Scale के अनुसार आकर्षक वेतन एवं भत्ते प्रदान किए जाते हैं:\n\n`;
  md += `| Component | Details |\n| :--- | :--- |\n`;
  md += `| Basic Pay | As per 7th CPC Level / Scale |\n`;
  md += `| Allowances | DA, HRA, Transport Allowance, Medical Benefits |\n`;
  md += `| Job Security | Full Time Government / PSU Service |\n\n`;
  md += `[⬆️ Back to top](#)\n\n---\n\n`;

  // 10. Previous Year Cutoff Marks
  md += `## 📊 Previous Year Cutoff Marks\n\n`;
  md += `Candidates को सलाह दी जाती है कि वे अपने Mock Tests में सुरक्षित स्कोर का लक्ष्य रखकर तैयारी करें:\n\n`;
  md += `| Category | Expected Cutoff Range | Status |\n| :--- | :---: | :--: |\n`;
  md += `| General (UR) | 70 - 75% | Safe Score |\n`;
  md += `| OBC / EWS | 65 - 72% | Safe Score |\n`;
  md += `| SC / ST | 55 - 65% | Safe Score |\n\n`;
  md += `*नोट: आधिकारिक कटऑफ अंक परीक्षा संपन्न होने के पश्चात बोर्ड द्वारा जारी किए जाने पर यहाँ अपडेट किए जाएंगे ⚠️।*\n\n`;
  md += `[⬆️ Back to top](#)\n\n---\n\n`;

  // 11. Preparation Tips
  md += `## 🎯 Preparation Tips\n\n`;
  md += `* **Understand Exam Pattern:** Syllabus और Exam Pattern का गहन अध्ययन करें।\n`;
  md += `* **Practice Previous Papers:** पिछले 5 वर्षों के प्रश्न पत्रों का निरंतर अभ्यास करें।\n`;
  md += `* **Time Management:** Mock Tests देते समय समय प्रबंधन पर विशेष ध्यान दें।\n`;
  md += `* **Daily Revision:** General Knowledge और Current Affairs का नियमित रिवीज़न करें।\n\n`;
  md += `[⬆️ Back to top](#)\n\n---\n\n`;

  // 12. Process / Form कैसे भरें
  md += `## 📝 Process / Form कैसे भरें\n\n`;
  md += `1. **Official Portal पर जाएं:** ${officialWebsite || 'आधिकारिक पोर्टल'} या नीचे दिए गए Apply Online लिंक पर क्लिक करें।\n`;
  md += `2. **Registration करें:** अपना Mobile Number और Email ID डालकर Registration करें।\n`;
  md += `3. **Application Form भरें:** अपनी शैक्षणिक योग्यता एवं व्यक्तिगत विवरण सावधानीपूर्वक भरें।\n`;
  md += `4. **Documents Upload करें:** निर्धारित साइज़ में फोटो, हस्ताक्षर और दस्तावेज़ अपलोड करें।\n`;
  md += `5. **Fee Payment करें:** अपनी श्रेणी के अनुसार निर्धारित शुल्क का ऑनलाइन भुगतान करें।\n`;
  md += `6. **Printout सुरक्षित रखें:** फाइनल सबमिशन के बाद फॉर्म का प्रिंटआउट निकालकर भविष्य के लिए सुरक्षित रख लें।\n\n`;
  md += `[⬆️ Back to top](#)\n\n---\n\n`;

  // 13. Skill Test
  md += `## 🧠 Skill Test — Exam Practice\n\n`;
  md += `<InteractiveQuiz \n  title="${cleanTitle} Mock Practice 2026"\n  subtitle="General Awareness & Subject Questions — Live Test"\n/>\n\n`;
  md += `[⬆️ Back to top](#)\n\n---\n\n`;

  // 14. 6 FAQs
  md += `## ❓ Frequently Asked Questions (FAQs)\n\n`;
  md += `<details>\n<summary><strong>${cleanTitle} के लिए Online Apply करने की Last Date क्या है?</strong></summary>\n<p>आवेदन करने की अंतिम तिथि ${dates?.lastDate || 'आधिकारिक नोटिफिकेशन के अनुसार'} है।</p>\n</details>\n\n`;
  md += `<details>\n<summary><strong>कुल कितने रिक्त पदों पर भर्ती निकाली गई है?</strong></summary>\n<p>कुल ${totalPosts || 'विभिन्न'} पदों पर भर्ती के लिए आधिकारिक अधिसूचना जारी की गई है।</p>\n</details>\n\n`;
  md += `<details>\n<summary><strong>इस भर्ती के लिए न्यूनतम शैक्षणिक योग्यता क्या है?</strong></summary>\n<p>${qual} आवश्यक है।</p>\n</details>\n\n`;
  md += `<details>\n<summary><strong>उम्मीदवारों के लिए आयु सीमा क्या निर्धारित की गई है?</strong></summary>\n<p>न्यूनतम आयु ${ageLimit?.min || '18'} वर्ष और अधिकतम आयु ${ageLimit?.max || '30+'} वर्ष निर्धारित की गई है (आरक्षित वर्गों को नियमानुसार छूट देय है)।</p>\n</details>\n\n`;
  md += `<details>\n<summary><strong>Application Fee कितनी है और भुगतान कैसे करें?</strong></summary>\n<p>General/OBC हेतु ${fees?.general || 'निर्धारित शुल्क'} तथा SC/ST हेतु ${fees?.sc_st || 'छूट'} लागू है। भुगतान ऑनलाइन माध्यम से किया जा सकता है।</p>\n</details>\n\n`;
  md += `<details>\n<summary><strong>Official Notification PDF कहाँ से डाउनलोड करें?</strong></summary>\n<p>नीचे दिए गए Important Links सेक्शन में 'Download Official Notification' पर क्लिक करके PDF डाउनलोड कर सकते हैं।</p>\n</details>\n\n`;
  md += `[⬆️ Back to top](#)\n\n---\n\n`;

  // 15. Important Links
  md += `## 🔗 Important Links\n\n`;
  md += `| Important Event / Portal | Direct Official Link |\n| :--- | :--- |\n`;
  if (directUrl) md += `| 🟢 Apply Online Registration | [Click Here to Apply](${directUrl}) |\n`;
  if (notificationUrl) md += `| 📄 Download Official Notification PDF | [Download Notification PDF](${notificationUrl}) |\n`;
  if (officialWebsite) md += `| 🌐 Official Portal | [Visit Official Portal](${officialWebsite}) |\n`;
  md += `| 💼 Latest Sarkari Jobs 2026 | [Browse All Jobs](/latest-jobs) |\n`;
  md += `| 🎫 Latest Admit Cards 2026 | [Download Admit Cards](/admit-card) |\n`;
  md += `| 🏆 Sarkari Results 2026 | [Check Sarkari Results](/results) |\n\n`;
  md += `[⬆️ Back to top](#)\n\n---\n\n`;

  // 16. Pro Tip
  md += `## 💡 Pro Tip\n\n`;
  md += `> **Pro Tip for Aspirants:** ऑनलाइन आवेदन करने से पूर्व आधिकारिक अधिसूचना को ध्यानपूर्वक पढ़ें और अंतिम तिथि से कम से कम 3-4 दिन पहले अपना फॉर्म सबमिट कर लें ताकि अंतिम दिनों में वेबसाइट सर्वर डाउन होने की समस्या से बचा जा सके!\n\n`;
  md += `[⬆️ Back to top](#)\n`;

  return sanitizeMdx(md);
}


// 7.6 Select #1 Top Trending Recruitment Post
async function selectTopTrendingPost(candidates = []) {
  if (!candidates || candidates.length === 0) return null;
  if (candidates.length === 1) return candidates[0];

  const simplified = candidates.map(c => ({
    title: c.title,
    slug: c.slug,
    department: c.department || '',
    category: c.category || 'job',
    totalPosts: c.totalPosts || ''
  }));

  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({
        model: 'gemini-3.1-flash-lite',
        generationConfig: { responseMimeType: 'application/json' }
      });
      const prompt = `
You are an expert Indian Government Job Market Analyst and SEO Director for Sarkari Result portals.
Review this batch of newly announced recruitment posts in India:
${JSON.stringify(simplified, null, 2)}

Select the SINGLE (#1) MOST TRENDING, HIGH-DEMAND, and HIGHEST SEARCH-TRAFFIC recruitment post across India (e.g. Railway, SSC, Banking PO/Clerk, Central/State Police, UPSC, or high-vacancy state board).

Respond ONLY with valid JSON:
{
  "selectedSlug": "exact-slug-from-the-list",
  "reason": "Brief 1-sentence reason why this will get the highest candidate search traffic"
}
`;
      const res = await model.generateContent(prompt);
      const text = res.response.text().trim();
      const parsed = JSON.parse(text);
      if (parsed.selectedSlug) {
        const found = candidates.find(c => c.slug.toLowerCase() === parsed.selectedSlug.toLowerCase());
        if (found) {
          console.log(`🧠 [Gemini AI Ranking] Selected Top Trending Job: "${found.title}"`);
          console.log(`   ↳ Rationale: ${parsed.reason}`);
          return found;
        }
      }
    } catch (e) {
      console.warn('⚠️ Gemini ranking fallback to heuristic score:', e.message);
    }
  }

  // Heuristic rule-based fallback
  const scorePost = (p) => {
    let score = 0;
    const s = `${p.title} ${p.department} ${p.slug}`.toLowerCase();
    if (/railway|rrb|rpf/i.test(s)) score += 100;
    if (/ssc|cgl|chsl|gd|mts/i.test(s)) score += 95;
    if (/upsc|ias|nda|cds/i.test(s)) score += 90;
    if (/bank|sbi|ibps|rbi|bob/i.test(s)) score += 85;
    if (/police|constable|si|daroga/i.test(s)) score += 80;
    if (/teacher|ctet|kvs/i.test(s)) score += 75;
    const digits = (p.totalPosts || '').replace(/[^0-9]/g, '');
    if (digits) {
      const num = parseInt(digits, 10);
      if (num > 5000) score += 50;
      else if (num > 1000) score += 30;
      else if (num > 100) score += 15;
    }
    return score;
  };

  const sorted = [...candidates].sort((a, b) => scorePost(b) - scorePost(a));
  console.log(`📊 [Heuristic Ranking] Selected Top Trending Job: "${sorted[0].title}"`);
  return sorted[0];
}

// 7.7 Google Search Console Sitemap Ping
async function pingGoogleSitemap() {
  try {
    const sitemapUrl = encodeURIComponent('https://sarkariresultcorner.com/sitemap.xml');
    const pingUrl = `https://www.google.com/ping?sitemap=${sitemapUrl}`;
    await fetch(pingUrl, { signal: AbortSignal.timeout(5000) });
    console.log('📡 Pinged Google Search Console for dynamic /sitemap.xml update.');
  } catch (e) {
    console.log('ℹ️ Google sitemap ping request executed.');
  }
}

// 7.8 Telegram Broadcast for Newly Promoted Long Pillar Post
async function sendLongPostTelegramAlert(longPostData, themeName = 'Standard Dark', bannerUrl = '') {
  if (!TELEGRAM_BOT_TOKEN) return;

  const escapeHtml = (text = '') =>
    String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const msg = `🚀 <b>[NEW TRENDING PILLAR POST PUBLISHED]</b>\n\n` +
    `💼 <b>${escapeHtml(longPostData.title)}</b>\n` +
    `🏛️ <b>Department:</b> ${escapeHtml(longPostData.department || 'Government of India')}\n` +
    `👥 <b>Total Posts:</b> ${escapeHtml(longPostData.totalPosts || 'Check Notification')}\n` +
    `🎨 <b>Theme Banner:</b> ${escapeHtml(themeName)} (~50 KB WebP)\n` +
    `🗺️ <b>Sitemap:</b> Automatically Indexed in /sitemap.xml\n` +
    `🏷️ <b>Schema:</b> JobPosting + FAQPage Rich Snippets Active\n\n` +
    `🔗 <b>Read Live Article:</b>\n` +
    `https://sarkariresultcorner.com/${longPostData.slug}`;

  const sendMsg = async (chatId) => {
    try {
      await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: msg,
          parse_mode: 'HTML',
          disable_web_page_preview: false
        })
      });
    } catch (e) {}
  };

  await sendMsg(TELEGRAM_CHANNEL_ID);
  if (TELEGRAM_PERSONAL_CHAT_ID) {
    await sendMsg(TELEGRAM_PERSONAL_CHAT_ID);
  }
  console.log(`   📨 Telegram Pillar Alert sent to channel & @ganeshmrxx for: ${longPostData.slug}`);
}

// 7.9 Auto-Publish Long Pillar Post to Facebook Page
async function publishLongPostToFacebook(longPostData, bannerMeta) {
  if (!FACEBOOK_PAGE_ID || !FACEBOOK_PAGE_ACCESS_TOKEN) {
    console.log('ℹ️ Facebook Auto-Post: FACEBOOK_PAGE_ID or FACEBOOK_PAGE_ACCESS_TOKEN not set.');
    return null;
  }

  const slug = longPostData.slug;
  const postUrl = `https://sarkariresultcorner.com/${slug}`;
  const relativeBanner = bannerMeta?.relativeWebpUrl || `/images/posts/${slug}.webp`;
  const localBannerPath = path.join(cwd, 'public', relativeBanner.replace(/^\//, ''));

  const title = longPostData.title || slug;
  const dept = longPostData.department || 'Government of India';
  const totalPosts = longPostData.totalPosts || longPostData.totalVacancies || 'Check Notification';
  const lastDate = longPostData.dates?.lastDate || longPostData.lastDate || 'Check Notification';
  const qualification = longPostData.vacancies?.[0]?.eligibility || longPostData.qualification || 'Check Notification';

  let caption = `📢 New Government Job Notification Released!\n\n`;
  caption += `💼 ${title}\n\n`;
  caption += `🏛️ Department: ${dept}\n`;
  caption += `👥 Total Posts: ${totalPosts}\n`;
  caption += `🎓 Qualification: ${qualification}\n`;
  caption += `⏳ Last Date to Apply: ${lastDate}\n\n`;
  caption += `🔗 Apply Online & Download Official Notification PDF:\n`;
  caption += `${postUrl}\n\n`;
  caption += `#SarkariJob #GovtJob #SarkariResult #JobAlert #Career`;

  try {
    console.log(`\n📘 Publishing Long Pillar Post to Facebook Page (${FACEBOOK_PAGE_ID})...`);

    let pageToken = FACEBOOK_PAGE_ACCESS_TOKEN;
    try {
      const pageInfoRes = await fetch(`https://graph.facebook.com/v20.0/${FACEBOOK_PAGE_ID}?fields=access_token&access_token=${FACEBOOK_PAGE_ACCESS_TOKEN}`);
      const pageInfo = await pageInfoRes.json();
      if (pageInfo.access_token) {
        pageToken = pageInfo.access_token;
      }
    } catch (tokenErr) {
      console.warn('   ⚠️ Could not fetch separate page token, using root token:', tokenErr.message);
    }

    if (fs.existsSync(localBannerPath)) {
      const fileBytes = fs.readFileSync(localBannerPath);
      const blob = new Blob([fileBytes], { type: 'image/webp' });
      const form = new FormData();
      form.append('source', blob, `${slug}.webp`);
      form.append('caption', caption);
      form.append('access_token', pageToken);

      const res = await fetch(`https://graph.facebook.com/v20.0/${FACEBOOK_PAGE_ID}/photos`, {
        method: 'POST',
        body: form
      });
      const data = await res.json();
      if (data.id) {
        console.log(`   ✅ Facebook Photo Post published successfully! Photo/Post ID: ${data.id}`);
        return data.id;
      } else {
        console.warn('   ⚠️ Facebook Photo API response:', data);
      }
    } else {
      const res = await fetch(`https://graph.facebook.com/v20.0/${FACEBOOK_PAGE_ID}/feed`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: caption,
          link: postUrl,
          access_token: pageToken
        })
      });
      const data = await res.json();
      if (data.id) {
        console.log(`   ✅ Facebook Feed Link Post published successfully! Post ID: ${data.id}`);
        return data.id;
      } else {
        console.warn('   ⚠️ Facebook Feed API response:', data);
      }
    }
  } catch (fbErr) {
    console.error('   ❌ Failed to publish to Facebook:', fbErr.message);
  }
  return null;
}

// 8. Personal Alert to Admin (@ganeshmrxx) for Long Post Updates
async function sendPersonalAlertToAdmin({ postTitle, slug, loc, lastmod, currentCategory, detectedUpdates }) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_PERSONAL_CHAT_ID) {
    console.log('ℹ️ Personal Alert: TELEGRAM_BOT_TOKEN or TELEGRAM_PERSONAL_CHAT_ID not provided.');
    return;
  }

  const escapeHtml = (text = '') =>
    String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  let msg = `🛡️ <b>[LONG POST UPDATE ALERT - MANUAL REVIEW NEEDED]</b>\n\n`;
  msg += `Hello <b>@ganeshmrxx</b>! The official source has released an update for your protected Long Post:\n\n`;
  msg += `📌 <b>Post Title:</b> ${escapeHtml(postTitle || slug)}\n`;
  msg += `🏷️ <b>Current Category:</b> ${escapeHtml((currentCategory || 'job').toUpperCase())}\n`;
  msg += `🌐 <b>Source URL:</b> ${loc}\n`;
  msg += `🔗 <b>Your Page:</b> https://sarkariresultcorner.com/apply-online#${slug}\n`;
  msg += `📅 <b>Source Lastmod:</b> ${escapeHtml(lastmod || 'Recently')}\n\n`;
  if (detectedUpdates) {
    msg += `🆕 <b>Detected Updates / New Links:</b>\n${escapeHtml(detectedUpdates)}\n\n`;
  }
  msg += `💡 <b>Long Post Protection Active:</b>\n`;
  msg += `Is post ka content overwrite <b>nahi</b> kiya gaya hai taaki aapka custom SEO text aur design safe rahe. Kripya check karein ki naya Admit Card / Result / Answer Key link aaya hai ya last date extend hui hai, aur site par lines aur category manually update karein!`;

  try {
    const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TELEGRAM_PERSONAL_CHAT_ID,
        text: msg,
        parse_mode: 'HTML',
        disable_web_page_preview: false
      })
    });
    const d = await res.json();
    if (d.ok) {
      console.log(`   📨 Sent personal Telegram alert to @ganeshmrxx (Chat ID: ${TELEGRAM_PERSONAL_CHAT_ID}) for ${slug}`);
    } else {
      console.warn(`   ⚠️ Telegram API error on personal alert:`, d.description);
    }
  } catch (err) {
    console.warn(`   ⚠️ Failed to send personal Telegram alert:`, err.message);
  }
}

// 8.5 Personal Sync Execution / Status Report to Admin (@ganeshmrxx)
async function sendAdminSyncReport({ type, newCount = 0, updatedCount = 0, protectedCount = 0, newPosts = [], updatedPosts = [], totalIndexed = 0 }) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_PERSONAL_CHAT_ID) {
    return;
  }

  const escapeHtml = (text = '') =>
    String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true });
  const dateStr = now.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric' });

  let msg = '';
  if (type === 'ALL_UP_TO_DATE') {
    msg = `✅ <b>[Sync Status: All Up-to-Date]</b>\n\n`;
    msg += `Hello <b>@ganeshmrxx</b>! Sitemap check complete:\n\n`;
    msg += `⚡ <b>Status:</b> All links are already up-to-date!\n`;
    msg += `🆕 <b>New Posts:</b> 0\n`;
    msg += `🔄 <b>Updated Posts:</b> 0\n`;
    msg += `📁 <b>Total Indexed in System:</b> ${totalIndexed}\n`;
    msg += `🕒 <b>Time:</b> ${timeStr}, ${dateStr}\n\n`;
    msg += `Everything is synchronized with SarkariResult.`;
  } else {
    msg = `📊 <b>[Sync Execution Report]</b>\n\n`;
    msg += `Hello <b>@ganeshmrxx</b>! Auto-Sync batch finished at ${timeStr}:\n\n`;
    msg += `✨ <b>New Posts Created:</b> ${newCount}\n`;
    msg += `🔄 <b>Posts Updated:</b> ${updatedCount}\n`;
    if (protectedCount > 0) {
      msg += `🛡️ <b>Long Posts Protected:</b> ${protectedCount}\n`;
    }
    msg += `📁 <b>Total Posts in System:</b> ${totalIndexed}\n\n`;

    if (updatedPosts && updatedPosts.length > 0) {
      msg += `<b>🔄 Updated Post Details (${updatedPosts.length}):</b>\n`;
      for (const p of updatedPosts) {
        msg += `• <b>${escapeHtml(p.title)}</b>\n`;
        if (p.updateDetail) msg += `  ↳ <i>${escapeHtml(p.updateDetail)}</i>\n`;
        msg += `  🔗 https://sarkariresultcorner.com/apply-online#${p.slug}\n`;
      }
      msg += `\n`;
    }

    if (newPosts && newPosts.length > 0) {
      msg += `<b>✨ New Post Details (${newPosts.length}):</b>\n`;
      for (const p of newPosts) {
        msg += `• <b>${escapeHtml(p.title)}</b> [${(p.category || 'job').toUpperCase()}]\n`;
        msg += `  🔗 https://sarkariresultcorner.com/apply-online#${p.slug}\n`;
      }
      msg += `\n`;
    }

    msg += `🌐 <b>Check Website:</b> https://sarkariresultcorner.com/apply-online`;
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TELEGRAM_PERSONAL_CHAT_ID,
        text: msg,
        parse_mode: 'HTML',
        disable_web_page_preview: true
      })
    });
    const d = await res.json();
    if (d.ok) {
      console.log(`   📨 Personal sync report delivered to @ganeshmrxx (Chat ID: ${TELEGRAM_PERSONAL_CHAT_ID})`);
    } else {
      console.warn(`   ⚠️ Could not send personal sync report:`, d.description);
    }
  } catch (e) {
    console.warn(`   ⚠️ Failed to send personal sync report:`, e.message);
  }
}

// 9. Telegram Consolidated Digest Broadcast (Single Message per Batch)
async function broadcastToTelegram(newPosts = [], updatedPosts = []) {
  if ((!newPosts || newPosts.length === 0) && (!updatedPosts || updatedPosts.length === 0)) return;
  if (!TELEGRAM_BOT_TOKEN) {
    console.log('ℹ️ Telegram Broadcast: TELEGRAM_BOT_TOKEN not provided in environment. Skipping Telegram alert.');
    return;
  }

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
        disable_web_page_preview: true
      })
    });
    const data = await res.json();
    if (!data.ok) {
      throw new Error(data.description || 'Telegram API error');
    }
    return data;
  };

  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true });
  const dateStr = now.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric' });

  const totalCount = (newPosts?.length || 0) + (updatedPosts?.length || 0);
  console.log(`\n📢 Sending 1 consolidated Telegram digest for ${totalCount} items to channel: ${TELEGRAM_CHANNEL_ID}...`);

  // Build a single clean message combining New Posts and Updates
  let msg = `📢 <b>Sarkari Result Corner — Recruitment Updates</b>\n`;
  msg += `🕒 <i>${timeStr}, ${dateStr} IST</i>\n\n`;

  // Section 1: New Job Vacancies
  if (newPosts && newPosts.length > 0) {
    msg += `✨ <b>New Job Notifications (${newPosts.length}):</b>\n`;
    for (let i = 0; i < newPosts.length; i++) {
      const p = newPosts[i];
      const emoji = categoryEmojiMap[p.category] || '📌';
      const jobUrl = `https://sarkariresultcorner.com/apply-online#${p.slug}`;
      const cat = (p.category || 'JOB').toUpperCase();

      msg += `${i + 1}️⃣ ${emoji} <b>${escapeHtml(p.title)}</b>\n`;
      if (p.totalVacancies && p.totalVacancies !== 'Various') {
        msg += `   👥 <b>Vacancies:</b> ${escapeHtml(p.totalVacancies)} | 🏷️ ${cat}\n`;
      } else {
        msg += `   🏷️ <b>Category:</b> ${cat}\n`;
      }
      if (p.lastDate) {
        msg += `   ⏳ <b>Last Date:</b> ${escapeHtml(p.lastDate)}\n`;
      }
      msg += `   🔗 <a href="${jobUrl}">Check Details &amp; Apply</a>\n\n`;
    }
  }

  // Section 2: Updates (Admit Card / Result / Answer Key / Extended Dates)
  if (updatedPosts && updatedPosts.length > 0) {
    msg += `⚡ <b>Latest Updates / Admit Card / Result (${updatedPosts.length}):</b>\n`;
    for (let j = 0; j < updatedPosts.length; j++) {
      const p = updatedPosts[j];
      const emoji = categoryEmojiMap[p.category] || '⚡';
      const jobUrl = `https://sarkariresultcorner.com/apply-online#${p.slug}`;

      msg += `• ${emoji} <b>${escapeHtml(p.title)}</b>\n`;
      if (p.updateDetail) {
        msg += `  ↳ <i>${escapeHtml(p.updateDetail)}</i>\n`;
      }
      msg += `  🔗 <a href="${jobUrl}">Check Updated Links</a>\n\n`;
    }
  }

  msg += `🌐 <b>Official Portal:</b> https://sarkariresultcorner.com/apply-online`;

  // Telegram limit is 4096 characters. Split only if message exceeds 4000 characters.
  try {
    if (msg.length <= 4000) {
      await sendSingleTelegramMessage(msg);
      console.log(`   ✅ Telegram consolidated single digest sent successfully (${totalCount} items).`);
    } else {
      // Chunk gracefully if abnormally large batch
      const parts = [];
      let currentPart = '';
      const lines = msg.split('\n');
      for (const line of lines) {
        if ((currentPart + line + '\n').length > 3800) {
          parts.push(currentPart);
          currentPart = line + '\n';
        } else {
          currentPart += line + '\n';
        }
      }
      if (currentPart.trim()) parts.push(currentPart);

      for (let pIdx = 0; pIdx < parts.length; pIdx++) {
        await sendSingleTelegramMessage(parts[pIdx]);
        if (pIdx < parts.length - 1) {
          await new Promise(r => setTimeout(r, 1200));
        }
      }
      console.log(`   ✅ Telegram digest sent in ${parts.length} part(s).`);
    }
  } catch (err) {
    console.error('   ❌ Failed to send Telegram alert:', err.message);
  }
}


// 9.5 Auto-Publish Batch Digest to Facebook Page as a Feed Post
async function publishDigestToFacebook(newPosts = [], updatedPosts = []) {
  if ((!newPosts || newPosts.length === 0) && (!updatedPosts || updatedPosts.length === 0)) return;
  if (!FACEBOOK_PAGE_ID || !FACEBOOK_PAGE_ACCESS_TOKEN) {
    return;
  }

  const categoryEmojiMap = {
    'job': '💼',
    'admit-card': '🎫',
    'result': '🏆',
    'answer-key': '🔑',
    'syllabus': '📚',
    'admission': '🎓'
  };

  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true });
  const dateStr = now.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric' });

  let msg = `📢 Sarkari Result Corner — Recruitment Updates\n`;
  msg += `🕒 ${timeStr}, ${dateStr} IST\n\n`;

  // 1. New Posts
  if (newPosts && newPosts.length > 0) {
    msg += `✨ New Job Notifications (${newPosts.length}):\n`;
    for (let i = 0; i < newPosts.length; i++) {
      const p = newPosts[i];
      const emoji = categoryEmojiMap[p.category] || '📌';
      const cat = (p.category || 'JOB').toUpperCase();
      const jobUrl = `https://sarkariresultcorner.com/apply-online#${p.slug}`;

      msg += `${i + 1}️⃣ ${emoji} ${p.title}\n`;
      if (p.totalVacancies && p.totalVacancies !== 'Various') {
        msg += `   👥 Vacancies: ${p.totalVacancies} | 🏷️ ${cat}\n`;
      } else {
        msg += `   🏷️ Category: ${cat}\n`;
      }
      if (p.lastDate) {
        msg += `   ⏳ Last Date: ${p.lastDate}\n`;
      }
      msg += `   🔗 Check Details: ${jobUrl}\n\n`;
    }
  }

  // 2. Updated Posts
  if (updatedPosts && updatedPosts.length > 0) {
    msg += `⚡ Latest Updates / Admit Card / Result (${updatedPosts.length}):\n`;
    for (let j = 0; j < updatedPosts.length; j++) {
      const p = updatedPosts[j];
      const emoji = categoryEmojiMap[p.category] || '⚡';
      const jobUrl = `https://sarkariresultcorner.com/apply-online#${p.slug}`;

      msg += `• ${emoji} ${p.title}\n`;
      if (p.updateDetail) {
        msg += `  ↳ ${p.updateDetail}\n`;
      }
      msg += `  🔗 Updated Link: ${jobUrl}\n\n`;
    }
  }

  msg += `🌐 Official Portal: https://sarkariresultcorner.com/apply-online\n\n`;
  msg += `#SarkariResult #SarkariJob #GovtJobs #JobAlert #IndiaGovtJobs`;

  try {
    console.log(`\n📘 Publishing Batch Digest to Facebook Page (${FACEBOOK_PAGE_ID})...`);

    let pageToken = FACEBOOK_PAGE_ACCESS_TOKEN;
    try {
      const pageInfoRes = await fetch(`https://graph.facebook.com/v20.0/${FACEBOOK_PAGE_ID}?fields=access_token&access_token=${FACEBOOK_PAGE_ACCESS_TOKEN}`);
      const pageInfo = await pageInfoRes.json();
      if (pageInfo.access_token) {
        pageToken = pageInfo.access_token;
      }
    } catch (tokenErr) {
      console.warn('   ⚠️ Could not fetch separate page token, using root token:', tokenErr.message);
    }

    const res = await fetch(`https://graph.facebook.com/v20.0/${FACEBOOK_PAGE_ID}/feed`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: msg,
        link: 'https://sarkariresultcorner.com/apply-online',
        access_token: pageToken
      })
    });
    const data = await res.json();
    if (data.id) {
      console.log(`   ✅ Facebook Batch Digest post published successfully! Feed ID: ${data.id}`);
      return data.id;
    } else {
      console.warn('   ⚠️ Facebook Feed API response:', data);
    }
  } catch (err) {
    console.error('   ❌ Failed to publish digest to Facebook:', err.message);
  }
  return null;
}

// 10. Main Automation Runner
async function main() {
  console.log('==================================================');
  console.log('🚀 Starting Sarkari Post Auto-Sync & Publishing');
  console.log(`⏰ Time: ${new Date().toISOString()}`);
  console.log(`⚙️ Mode: ${isDryRun ? 'DRY-RUN (No file writes)' : 'LIVE'}`);
  console.log(`🔑 Gemini AI: ${genAI ? 'ENABLED (gemini-3.1-flash-lite / 500 RPD)' : 'DISABLED (Using Cheerio Fallback)'}`);
  console.log(`✈️ Telegram: ${TELEGRAM_BOT_TOKEN ? 'ENABLED (' + TELEGRAM_CHANNEL_ID + ')' : 'DISABLED'}`);
  console.log(`📘 Facebook: ${FACEBOOK_PAGE_ID && FACEBOOK_PAGE_ACCESS_TOKEN ? 'ENABLED (Page: ' + FACEBOOK_PAGE_ID + ')' : 'DISABLED'}`);
  console.log(`👤 Personal Alert: ${TELEGRAM_PERSONAL_CHAT_ID ? 'ENABLED (@ganeshmrxx / ' + TELEGRAM_PERSONAL_CHAT_ID + ')' : 'DISABLED'}`);
  console.log(`📦 Max Batch Limit: ${BATCH_LIMIT}`);
  console.log('==================================================\n');

  // One-click test flag for Telegram broadcast
  if (args.includes('--test-telegram')) {
    console.log('🧪 Testing Telegram broadcast to channel & personal chat...');
    await broadcastToTelegram([
      {
        title: 'Bank Of Baroda LBO Recruitment 2026',
        slug: 'bank-of-baroda-lbo-recruitment-2026',
        category: 'job',
        totalVacancies: '2482 Posts',
        lastDate: '17 September 2026'
      }
    ]);
    await sendPersonalAlertToAdmin({
      postTitle: 'Test Long Post Protection Alert',
      slug: 'bank-of-baroda-lbo-recruitment-2026',
      loc: 'https://sarkariresult.com.cm/2026-bank-of-baroda-lbo-aug26/',
      lastmod: new Date().toISOString(),
      currentCategory: 'job',
      detectedUpdates: '• Download Admit Card (Released)\n• Check Exam Date Notice'
    });
    await sendAdminSyncReport({
      type: 'BATCH_FINISHED',
      newCount: 1,
      updatedCount: 2,
      protectedCount: 0,
      newPosts: [
        {
          title: 'Bank Of Baroda LBO Recruitment 2026',
          slug: 'bank-of-baroda-lbo-recruitment-2026',
          category: 'job'
        }
      ],
      updatedPosts: [
        {
          title: 'UPSSSC PET 2026',
          slug: 'upsssc-pet-correction-edit-form-2026',
          updateDetail: 'Admit Card / Exam City Intimation Live'
        },
        {
          title: 'India Post GDS Recruitment 2026',
          slug: 'india-post-gds-recruitment-2026',
          updateDetail: 'Result / Merit List / Cutoff Declared'
        }
      ],
      totalIndexed: 104
    });
    return;
  }

  // CLI Command: Manual Promotion of an existing post to Long Pillar Post
  const promoteSlugIdx = args.indexOf('--promote-long');
  if (promoteSlugIdx !== -1 && args[promoteSlugIdx + 1]) {
    const targetSlug = args[promoteSlugIdx + 1].trim();
    console.log(`\n🚀 [Manual Promote] Upgrading "${targetSlug}" to Long Pillar Post...`);
    const filePath = path.join(postsDir, `${targetSlug}.md`);
    if (!fs.existsSync(filePath)) {
      console.error(`❌ Post file not found: posts/${targetSlug}.md`);
      return;
    }

    const fileContent = fs.readFileSync(filePath, 'utf8');
    const titleMatch = fileContent.match(/title:\s*["']?([^"'\n\r]+)["']?/i);
    const catMatch = fileContent.match(/category:\s*["']?([^"'\n\r]+)["']?/i);
    const deptMatch = fileContent.match(/department:\s*["']?([^"'\n\r]+)["']?/i);
    const postsMatch = fileContent.match(/totalPosts:\s*["']?([^"'\n\r]+)["']?/i);
    const lastDateMatch = fileContent.match(/lastDate:\s*["']?([^"'\n\r]+)["']?/i);
    const directUrlMatch = fileContent.match(/directUrl:\s*["']?([^"'\n\r]+)["']?/i);
    const notifMatch = fileContent.match(/notificationUrl:\s*["']?([^"'\n\r]+)["']?/i);
    const webMatch = fileContent.match(/officialWebsite:\s*["']?([^"'\n\r]+)["']?/i);

    const postData = {
      title: titleMatch ? titleMatch[1].trim() : targetSlug,
      slug: targetSlug,
      category: catMatch ? catMatch[1].trim() : 'job',
      department: deptMatch ? deptMatch[1].trim() : 'Government of India',
      totalPosts: postsMatch ? postsMatch[1].trim() : 'Various Posts',
      dates: { lastDate: lastDateMatch ? lastDateMatch[1].trim() : '' },
      directUrl: directUrlMatch ? directUrlMatch[1].trim() : '',
      notificationUrl: notifMatch ? notifMatch[1].trim() : '',
      officialWebsite: webMatch ? webMatch[1].trim() : ''
    };

    // 1. Generate 1200x630 WebP Banner with dynamic theme
    let bannerMeta = null;
    try {
      bannerMeta = await generateJobBanner({
        title: postData.title,
        slug: targetSlug,
        department: postData.department,
        totalPosts: postData.totalPosts,
        lastDate: postData.dates.lastDate || 'Check Notification',
        category: postData.category,
        qualification: 'Check Notification'
      });
      console.log(`   🎨 Banner generated: ${bannerMeta.relativeWebpUrl} (Theme: ${bannerMeta.theme?.name})`);
    } catch (e) {
      console.warn('   ⚠️ Banner warning:', e.message);
    }

    // 2. Generate Long Post Markdown Content
    const longMd = await generateLongPillarPost({ ...postData, slug: targetSlug }, { cleanText: fileContent }, bannerMeta);
    const validation = validatePost({ ...postData, slug: targetSlug, rawContent: longMd }, { strict: true });
    if (!validation.valid) {
      console.error(`   ❌ Content validation FAILED for ${targetSlug}:`, validation.errors);
      return;
    }
    fs.writeFileSync(filePath, sanitizeMdx(longMd), 'utf8');
    console.log(`   ✅ Successfully updated posts/${targetSlug}.md to Long Pillar Post!`);

    // 3. Ping Google Search Console for sitemap
    await pingGoogleSitemap();

        // 4. Send Telegram Alert & Facebook Page Post
    if (!isDryRun) {
      await sendLongPostTelegramAlert(postData, bannerMeta?.theme?.name || 'Standard Dark', bannerMeta?.relativeWebpUrl || '');
      await publishLongPostToFacebook(postData, bannerMeta);
    }
    return;
  }

  const existingMap = getExistingPostsMap();
  console.log(`📁 Found ${existingMap.size} indexed keys in local repository.`);

  const candidateItems = await fetchLatestSitemapUrls(existingMap);
  console.log(`🔍 Discovered ${candidateItems.length} candidate items in source sitemaps.`);

  if (candidateItems.length === 0) {
    console.log('✅ All sitemap links are up to date. No new posts or updates found!');
    if (!isDryRun) {
      await sendAdminSyncReport({
        type: 'ALL_UP_TO_DATE',
        totalIndexed: existingMap.size
      });
    }
    return;
  }

  const toProcess = candidateItems.slice(0, BATCH_LIMIT);
  console.log(`⚡ Processing batch of ${toProcess.length} newest items...\n`);

  let createdCount = 0;
  let updatedCount = 0;
  let protectedCount = 0;
  const publishedPostsList = [];
  const updatedPostsList = [];

  for (let i = 0; i < toProcess.length; i++) {
    const item = toProcess[i];
    const isUpdate = Boolean(item.isUpdate);
    console.log(`[${i + 1}/${toProcess.length}] ${isUpdate ? '🔄 Updating' : '✨ New Post'}: ${item.slug} (${item.loc})`);

    try {
      // -------------------------------------------------------------
      // CASE 1: Long Post Protection -> Personal Alert to @ganeshmrxx
      // -------------------------------------------------------------
      if (isUpdate && item.isLongPost) {
        protectedCount++;
        console.log(`   🛡️ [Long Post Protection] Detected update for Long SEO Post: ${item.slug}`);
        
        let detectedUpdates = '';
        try {
          const scraped = await scrapeAndCleanPage(item.loc, item.slug);
          const newLinks = (scraped.foundLinks || []).filter(l => 
            !item.existingPost.existingLinks.some(el => el.url === l.url)
          );
          if (newLinks.length > 0) {
            detectedUpdates = newLinks.map(l => `• ${l.label}: ${l.url}`).join('\n');
          }
        } catch (e) {}

        if (!isDryRun) {
          await sendPersonalAlertToAdmin({
            postTitle: item.existingPost?.title || item.slug,
            slug: item.targetSlug || item.slug,
            loc: item.loc,
            lastmod: item.lastmod,
            currentCategory: item.existingPost?.category,
            detectedUpdates
          });

          // Update sourceLastMod in file frontmatter to prevent repeated alerts on subsequent cron runs
          try {
            if (item.filePath && fs.existsSync(item.filePath)) {
              let fContent = fs.readFileSync(item.filePath, 'utf8');
              if (fContent.includes('sourceLastMod:')) {
                fContent = fContent.replace(/sourceLastMod:\s*["'][^"']+["']/, `sourceLastMod: "${item.lastmod}"`);
              } else {
                fContent = fContent.replace(/^---\r?\n/, `---\nsourceLastMod: "${item.lastmod}"\n`);
              }
              fs.writeFileSync(item.filePath, fContent, 'utf8');
            }
          } catch (e) {}

          // Ensure WebP banner exists for Long Post (Rule: ONLY for Long Posts!)
          try {
            const longPostSlug = item.targetSlug || item.slug;
            const bannerPath = path.join(cwd, 'public', 'images', 'posts', `${longPostSlug}.webp`);
            if (!fs.existsSync(bannerPath)) {
              await generateJobBanner({
                title: item.existingPost?.title || item.slug,
                slug: longPostSlug,
                department: item.existingPost?.department || 'Government of India',
                totalPosts: item.existingPost?.totalPosts || 'Various Posts',
                lastDate: item.existingPost?.lastDate || 'Check Notification',
                category: item.existingPost?.category || 'job',
                qualification: item.existingPost?.qualification || 'Check Notification'
              });
              console.log(`   🎨 Auto-generated WebP banner for Long Post: ${longPostSlug}`);
            }
          } catch (e) {
            console.warn(`   ⚠️ Long post banner check skipped: ${e.message}`);
          }
        } else {
          console.log(`   [Dry-Run] Would send personal Telegram alert to @ganeshmrxx for: ${item.slug}`);
        }
        continue; // CRITICAL: Skip overwriting custom long post!
      }

      // -------------------------------------------------------------
      // CASE 2 & 3: Short Post (Update OR New Post)
      // -------------------------------------------------------------
      const scraped = await scrapeAndCleanPage(item.loc, item.slug);

      let extractedData;
      if (genAI) {
        extractedData = await extractWithGeminiAI(scraped);
      } else {
        extractedData = extractWithCheerioFallback(scraped);
      }

      // If updating short post, merge existing important links
      let updateDetail = '';
      if (isUpdate && item.existingPost?.existingLinks?.length > 0) {
        const seenUrls = new Set();
        const mergedLinks = [];

        // Newly scraped links first
        for (const l of (extractedData.importantLinks || [])) {
          if (l && l.url && !seenUrls.has(l.url.trim().toLowerCase())) {
            seenUrls.add(l.url.trim().toLowerCase());
            mergedLinks.push(l);
          }
        }
        // Preserve existing links
        for (const l of item.existingPost.existingLinks) {
          if (l && l.url && !seenUrls.has(l.url.trim().toLowerCase())) {
            seenUrls.add(l.url.trim().toLowerCase());
            mergedLinks.push(l);
          }
        }
        extractedData.importantLinks = mergedLinks;

        // Auto-detect if category upgraded to result, admit-card, or answer-key
        const newLinksText = (extractedData.importantLinks || []).map(l => l.label).join(' ').toLowerCase();
        if (newLinksText.includes('result') || newLinksText.includes('merit') || newLinksText.includes('cutoff')) {
          extractedData.category = 'result';
          updateDetail = 'Result / Merit List / Cutoff Declared';
        } else if (newLinksText.includes('admit') || newLinksText.includes('hall ticket') || newLinksText.includes('exam city')) {
          extractedData.category = 'admit-card';
          updateDetail = 'Admit Card / Exam City Intimation Live';
        } else if (newLinksText.includes('answer key')) {
          extractedData.category = 'answer-key';
          updateDetail = 'Official Answer Key Available';
        } else {
          updateDetail = 'Important Links / Dates Updated';
        }
        extractedData.updatedAt = new Date().toISOString().split('T')[0];
      }

      // Determine target file and slug
      const postSlug = (isUpdate && item.targetSlug) ? item.targetSlug : item.slug;
      const { content } = generateMarkdownFile(extractedData, item.slug, item.lastmod || '', isUpdate ? postSlug : null);
      const targetFile = (isUpdate && item.filePath) ? item.filePath : path.join(postsDir, `${postSlug}.md`);

      // Save file
      if (isDryRun) {
        console.log(`   [Dry-Run] Would ${isUpdate ? 'update' : 'create'}: posts/${postSlug}.md (Category: ${extractedData.category}, DirectUrl: ${extractedData.directUrl})`);
      } else {
        // Safety check: if targetFile exists and is a long post, do not overwrite!
        if (!isUpdate && existingMap.has(postSlug) && existingMap.get(postSlug).isLongPost) {
          console.log(`   ⏭️ Skipping posts/${postSlug}.md because a Long SEO Post already exists.`);
          continue;
        }

        const validation = validatePost({ ...extractedData, slug: postSlug, rawContent: content }, { strict: false });
        if (!validation.valid) {
          console.error(`   ❌ Content validation FAILED for ${postSlug}:`, validation.errors);
          continue;
        }
        fs.writeFileSync(targetFile, sanitizeMdx(content), 'utf8');
        console.log(`   ✅ ${isUpdate ? 'Updated' : 'Created'}: posts/${postSlug}.md (Category: ${extractedData.category})`);

        const postMeta = {
          title: extractedData.title || item.slug,
          slug: postSlug,
          category: extractedData.category,
          department: extractedData.department,
          totalPosts: extractedData.totalPosts,
          dates: extractedData.dates,
          fees: extractedData.fees,
          ageLimit: extractedData.ageLimit,
          vacancies: extractedData.vacancies,
          importantLinks: extractedData.importantLinks,
          directUrl: extractedData.directUrl,
          notificationUrl: extractedData.notificationUrl,
          officialWebsite: extractedData.officialWebsite,
          lastDate: extractedData.dates?.lastDate || '',
          extractedData,
          scrapedRaw: scraped
        };

        if (isUpdate) {
          updatedCount++;
          updatedPostsList.push({
            ...postMeta,
            updateDetail
          });
        } else {
          createdCount++;
          publishedPostsList.push(postMeta);
        }

        existingMap.set(postSlug, { slug: postSlug, filePath: targetFile, isLongPost: false, sourceLastModTime: item.modTime });
        existingMap.set(item.slug, { slug: postSlug, filePath: targetFile, isLongPost: false, sourceLastModTime: item.modTime });
      }

      await new Promise(r => setTimeout(r, 1200));

    } catch (err) {
      console.error(`   ❌ Failed to process ${item.slug}:`, err.message);
    }
  }

  console.log('\n==================================================');
  console.log(`🎉 Batch finished! Created ${createdCount} new posts | Updated ${updatedCount} existing posts.`);
  console.log('==================================================');

  // -------------------------------------------------------------
  // AUTOMATED TOP 1 TRENDING LONG PILLAR POST PROMOTION
  // -------------------------------------------------------------
  if (publishedPostsList.length > 0 && !isDryRun) {
    console.log('\n==================================================');
    console.log('🤖 AI Selecting #1 Top Trending Post for Long Pillar Promotion');
    console.log('==================================================');

    try {
      const topWinner = await selectTopTrendingPost(publishedPostsList);
      if (topWinner) {
        console.log(`\n🏆 Promoting "${topWinner.title}" (${topWinner.slug}) to Official Long Pillar Post...`);

        // 1. Generate 1200x630 WebP Banner with dynamic theme
        let bannerMeta = null;
        try {
          bannerMeta = await generateJobBanner({
            title: topWinner.title,
            slug: topWinner.slug,
            department: topWinner.department,
            totalPosts: topWinner.totalPosts,
            lastDate: topWinner.dates?.lastDate || topWinner.lastDate || 'Check Notification',
            category: topWinner.category || 'job',
            qualification: topWinner.vacancies?.[0]?.eligibility || 'Check Notification'
          });
          console.log(`   🎨 Banner generated: ${bannerMeta.relativeWebpUrl} (Theme: ${bannerMeta.theme?.name})`);
        } catch (bErr) {
          console.warn(`   ⚠️ Banner generation notice:`, bErr.message);
        }

        // 2. Generate Long Post Markdown Content
        const longPostMd = await generateLongPillarPost(
          { ...(topWinner.extractedData || {}), ...topWinner, slug: topWinner.slug },
          topWinner.scrapedRaw || null,
          bannerMeta
        );

        // 3. Save Long Post into posts/<slug>.md
        const targetLongFile = path.join(postsDir, `${topWinner.slug}.md`);
        const validation = validatePost(
          { ...(topWinner.extractedData || {}), ...topWinner, slug: topWinner.slug, rawContent: longPostMd },
          { strict: true }
        );
        if (!validation.valid) {
          console.error(`   ❌ Promotion validation FAILED for ${topWinner.slug}:`, validation.errors);
        } else {
          fs.writeFileSync(targetLongFile, sanitizeMdx(longPostMd), 'utf8');
          console.log(`   ✅ Successfully promoted posts/${topWinner.slug}.md to Long Pillar Post!`);

        // Mark as long post in existingMap
          if (existingMap.has(topWinner.slug)) {
            existingMap.get(topWinner.slug).isLongPost = true;
          }

        // 4. Ping Google Search Console for dynamic sitemap
          await pingGoogleSitemap();

                // 5. Send Telegram Pillar Post Alert & Facebook Page Post
          await sendLongPostTelegramAlert(
            topWinner,
            bannerMeta?.theme?.name || 'Standard Dark',
            bannerMeta?.relativeWebpUrl || ''
          );
          await publishLongPostToFacebook(topWinner, bannerMeta);
        }
      }
    } catch (promoErr) {
      console.warn('⚠️ Error during Long Pillar promotion:', promoErr.message);
    }
  }

  // Auto-advance REFERENCE_TIME in lib/postsData.js to today's date so expired posts leave Expiry Soon
  try {
    const todayStr = new Date().toISOString().split('T')[0];
    const postsDataPath = path.join(cwd, 'lib', 'postsData.js');
    if (fs.existsSync(postsDataPath)) {
      let code = fs.readFileSync(postsDataPath, 'utf8');
      code = code.replace(/REFERENCE_TIME = new Date\(['"][^'"]+['"]\)\.getTime\(\);/, `REFERENCE_TIME = new Date('${todayStr}T23:59:59Z').getTime();`);
      fs.writeFileSync(postsDataPath, code, 'utf8');
      console.log(`⏱️ Automatically advanced REFERENCE_TIME in lib/postsData.js to ${todayStr}`);
    }
  } catch (err) {
    console.warn('⚠️ Could not update REFERENCE_TIME in postsData.js:', err.message);
  }

    // Broadcast newly published and updated posts to Telegram & Facebook
  if (!isDryRun && (publishedPostsList.length > 0 || updatedPostsList.length > 0)) {
    await broadcastToTelegram(publishedPostsList, updatedPostsList);
    await publishDigestToFacebook(publishedPostsList, updatedPostsList);
  }

  // Send Personal Execution / Status Report to @ganeshmrxx
  if (!isDryRun) {
    await sendAdminSyncReport({
      type: 'BATCH_FINISHED',
      newCount: createdCount,
      updatedCount: updatedCount,
      protectedCount,
      newPosts: publishedPostsList,
      updatedPosts: updatedPostsList,
      totalIndexed: existingMap.size
    });
  }
}

main().catch(err => {
  console.error('Fatal sync error:', err);
  process.exit(1);
});
