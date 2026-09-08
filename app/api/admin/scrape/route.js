import fs from 'fs';
import path from 'path';
import * as cheerio from 'cheerio';
import { NextResponse } from 'next/server';
import { parseMarkdown } from '@/lib/markdown';

function inferCategoryFromSlug(slug) {
  const s = (slug || '').toLowerCase();
  if (s.includes('result') || s.includes('merit') || s.includes('cutoff') || s.includes('marks')) {
    return 'result';
  }
  if (
    s.includes('admit') ||
    s.includes('hall-ticket') ||
    s.includes('city') ||
    s.includes('call-letter') ||
    s.includes('exam-date') ||
    s.includes('exam date') ||
    s.includes('mains exam') ||
    s.includes('exam schedule') ||
    s.includes('pet-pst') ||
    s.includes('intimation')
  ) {
    return 'admit-card';
  }
  if (s.includes('answer-key') || s.includes('key') || s.includes('objection')) {
    return 'answer-key';
  }
  if (s.includes('syllabus') || s.includes('pattern')) {
    return 'syllabus';
  }
  if (s.includes('admission') || s.includes('counseling') || s.includes('scholarship')) {
    return 'admission';
  }
  return 'job';
}

function formatTitleFromSlug(slug) {
  return (slug || '')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, l => l.toUpperCase())
    .trim();
}

function getLocalSlugsMap() {
  const postsDir = path.join(process.cwd(), 'posts');
  const map = new Map(); // sourceSlug (or localSlug) -> localSlug
  if (!fs.existsSync(postsDir)) return map;
  const files = fs.readdirSync(postsDir);
  for (const file of files) {
    if (!file.endsWith('.md') && !file.endsWith('.mdx')) continue;
    const localSlug = file.replace(/\.mdx?$/, '');
    map.set(localSlug.toLowerCase(), localSlug);
    try {
      const content = fs.readFileSync(path.join(postsDir, file), 'utf-8');
      const parsed = parseMarkdown(content);
      const meta = parsed.metadata || {};
      if (meta.sourceSlug) {
        map.set(String(meta.sourceSlug).trim().toLowerCase(), localSlug);
      }
      if (meta.slug && typeof meta.slug === 'string') {
        map.set(meta.slug.trim().toLowerCase(), localSlug);
      }
    } catch (e) {}
  }
  return map;
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');
  const target = searchParams.get('target'); // URL or slug

  try {
    // 1. SITEMAP FEED: Real-time chronological updates stream (Latest uploaded & modified first)
    if (type === 'sitemap' || (!target && type !== 'categories')) {
      console.log('[Admin Scraper] Fetching live sitemaps...');
      const [sitemap1Res, sitemap2Res] = await Promise.all([
        fetch('https://sarkariresult.com.cm/post-sitemap.xml', {
          headers: { 'User-Agent': 'Mozilla/5.0' },
          next: { revalidate: 0 }
        }),
        fetch('https://sarkariresult.com.cm/post-sitemap2.xml', {
          headers: { 'User-Agent': 'Mozilla/5.0' },
          next: { revalidate: 0 }
        })
      ]);

      const [xml1, xml2] = await Promise.all([sitemap1Res.text(), sitemap2Res.text()]);
      const localSlugsMap = getLocalSlugsMap();
      const sitemapItems = [];
      const seenLocs = new Set();
      const now = Date.now();

      const parseXml = (xmlContent) => {
        const $ = cheerio.load(xmlContent, { xmlMode: true });
        $('url').each((_, el) => {
          const loc = $(el).find('loc').text().trim();
          const lastmod = $(el).find('lastmod').text().trim();

          if (loc && !seenLocs.has(loc)) {
            seenLocs.add(loc);
            try {
              const urlObj = new URL(loc);
              const slug = urlObj.pathname.replace(/^\/|\/$/g, '');
              const modDate = lastmod ? new Date(lastmod) : new Date(0);
              const modTime = modDate.getTime();
              const isToday = (now - modTime) < 24 * 60 * 60 * 1000;
              const isRecent = (now - modTime) < 72 * 60 * 60 * 1000;

              const publishedSlug = localSlugsMap.get(slug.toLowerCase()) || null;
              const isAlreadyPublished = Boolean(publishedSlug);

              sitemapItems.push({
                loc,
                slug,
                title: formatTitleFromSlug(slug),
                category: inferCategoryFromSlug(slug),
                lastmod,
                modTime,
                isToday,
                isRecent,
                formattedDate: lastmod ? new Date(lastmod).toLocaleString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                }) : '',
                isAlreadyPublished,
                publishedSlug
              });
            } catch (e) {}
          }
        });
      };

      parseXml(xml1);
      parseXml(xml2);

      // Sort by newest modification timestamp first
      sitemapItems.sort((a, b) => b.modTime - a.modTime);

      return NextResponse.json({
        success: true,
        type: 'sitemap',
        totalCount: sitemapItems.length,
        todayCount: sitemapItems.filter(i => i.isToday).length,
        items: sitemapItems.slice(0, 100) // Top 100 most recent items
      });
    }

    // 2. HOMEPAGE CATEGORY VIEW (Old HTML grid)
    if (type === 'categories') {
      const sourceUrl = 'https://sarkariresult.com.cm/';
      const res = await fetch(sourceUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
        },
        next: { revalidate: 0 }
      });

      if (!res.ok) {
        throw new Error(`Failed to fetch source feed: ${res.status}`);
      }

      const html = await res.text();
      const $ = cheerio.load(html);
      const categories = [];
      const localSlugsMap = getLocalSlugsMap();

      $('.gb-inside-container').each((_, container) => {
        const headingText = $(container).find('.gb-headline').text().trim();
        if (!headingText) return;

        const items = [];
        $(container).find('a').each((_, a) => {
          const text = $(a).text().trim();
          let href = $(a).attr('href') || '';
          
          if (!text || text.length < 4 || text.toLowerCase().includes('view more')) return;
          if (href.includes('whatsapp') || href.includes('telegram') || href.includes('play.google')) return;

          let slug = href;
          try {
            const urlObj = new URL(href, sourceUrl);
            slug = urlObj.pathname.replace(/^\/|\/$/g, '');
          } catch (e) {}

          const cleanTitle = text.replace(/sarkariresult\.com\.cm/gi, '').replace(/sarkariresult/gi, '').trim();
          const publishedSlug = localSlugsMap.get(slug.toLowerCase()) || null;
          const isAlreadyPublished = Boolean(publishedSlug);

          items.push({
            title: cleanTitle,
            link: href,
            slug: slug,
            isAlreadyPublished,
            publishedSlug
          });
        });

        if (items.length > 0) {
          categories.push({
            category: headingText,
            items: items.slice(0, 15)
          });
        }
      });

      return NextResponse.json({
        success: true,
        type: 'categories',
        categories
      });
    }

    // 3. SCRAPE SPECIFIC POST / URL
    let targetUrl = target.trim();
    let cleanSlug = targetUrl;
    if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
      cleanSlug = targetUrl.replace(/^\/|\/$/g, '');
      targetUrl = `https://sarkariresult.com.cm/${cleanSlug}`;
    } else {
      try {
        cleanSlug = new URL(targetUrl).pathname.replace(/^\/|\/$/g, '');
      } catch (e) {}
    }

    console.log(`[Admin Scraper] Fetching: ${targetUrl} (SourceSlug: ${cleanSlug})`);

    const res = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9,hi;q=0.8'
      },
      next: { revalidate: 0 }
    });

    if (!res.ok) {
      return NextResponse.json({
        success: false,
        error: `Target page returned status ${res.status}: ${res.statusText}`,
        targetUrl
      }, { status: res.status });
    }

    const html = await res.text();
    const $ = cheerio.load(html);

    // 1. Extract Title FIRST before any removal
    const title = $('h1').first().text().trim() ||
      $('.entry-title').first().text().trim() ||
      $('title').text().replace(/[-|].*$/, '').trim();

    // 2. Remove script, style, nav, footer, header, sidebar
    $('script, style, nav, footer, header, #sidebar, .sidebar, .comments, iframe, noscript').remove();

    // 3. Find Main Container
    const mainContainer = $('.entry-content, .job-details, article, main, #content').first();
    const container = mainContainer.length > 0 ? mainContainer : $('body');

    // 4. Remove spam tables (WhatsApp/Telegram, Latest/Related Posts, You May Also Check)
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

    // 5. Remove spam paragraphs, banners, and social buttons inside container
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

    // 6. Strictly remove all source domain links (No source PDFs, no source pages, no social links)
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

    // 7. COMPREHENSIVE RECRUITMENT DETAILS EXTRACTION (Dates, Fees, Age, Vacancies, Links)
    const fullText = container.text().replace(/\s+/g, ' ');

    // 7a. Dates Extraction
    const dates = {
      startDate: '',
      lastDate: '',
      feeLastDate: '',
      examDate: '',
      mainsExamDate: '',
      admitCardDate: ''
    };

    const textLines = [];
    container.find('li, p, tr, h4, div').each((_, el) => {
      const t = $(el).text().trim().replace(/\s+/g, ' ');
      if (t.length > 5 && t.length < 250) textLines.push(t);
    });

    for (const line of textLines) {
      if (!dates.startDate && /(?:online\s+apply\s+start|application\s+begin|apply\s+start|starting\s+date)\s*(?:on|from)?\s*[:\-]?\s*([0-9]{1,2}\s+[A-Za-z]+\s+[0-9]{4}|[0-9]{1,2}[\/\-][0-9]{1,2}[\/\-][0-9]{4})/i.test(line)) {
        dates.startDate = line.match(/(?:online\s+apply\s+start|application\s+begin|apply\s+start|starting\s+date)\s*(?:on|from)?\s*[:\-]?\s*([0-9]{1,2}\s+[A-Za-z]+\s+[0-9]{4}|[0-9]{1,2}[\/\-][0-9]{1,2}[\/\-][0-9]{4})/i)[1];
      }
      if (!dates.lastDate && /(?:registration\s+last\s+date|last\s+date\s*(?:for\s*apply|to\s*apply|online)?|apply\s+last\s+date|closing\s+date)\s*[:\-]?\s*([0-9]{1,2}\s+[A-Za-z]+\s+[0-9]{4}|[0-9]{1,2}[\/\-][0-9]{1,2}[\/\-][0-9]{4})/i.test(line)) {
        dates.lastDate = line.match(/(?:registration\s+last\s+date|last\s+date\s*(?:for\s*apply|to\s*apply|online)?|apply\s+last\s+date|closing\s+date)\s*[:\-]?\s*([0-9]{1,2}\s+[A-Za-z]+\s+[0-9]{4}|[0-9]{1,2}[\/\-][0-9]{1,2}[\/\-][0-9]{4})/i)[1];
      }
      if (!dates.feeLastDate && /(?:fee\s+payment\s+last\s+date|pay\s+exam\s+fee\s+last\s+date)\s*[:\-]?\s*([0-9]{1,2}\s+[A-Za-z]+\s+[0-9]{4}|[0-9]{1,2}[\/\-][0-9]{1,2}[\/\-][0-9]{4})/i.test(line)) {
        dates.feeLastDate = line.match(/(?:fee\s+payment\s+last\s+date|pay\s+exam\s+fee\s+last\s+date)\s*[:\-]?\s*([0-9]{1,2}\s+[A-Za-z]+\s+[0-9]{4}|[0-9]{1,2}[\/\-][0-9]{1,2}[\/\-][0-9]{4})/i)[1];
      }
      if (!dates.examDate && /(?:pre\s+exam\s+date|exam\s+date|cbt\s+date)\s*[:\-]?\s*([0-9]{1,2}\s+[A-Za-z]+\s+[0-9]{4}|[0-9]{1,2}[\/\-][0-9]{1,2}[\/\-][0-9]{4}|[A-Za-z]+\s+[0-9]{4})/i.test(line)) {
        dates.examDate = line.match(/(?:pre\s+exam\s+date|exam\s+date|cbt\s+date)\s*[:\-]?\s*([0-9]{1,2}\s+[A-Za-z]+\s+[0-9]{4}|[0-9]{1,2}[\/\-][0-9]{1,2}[\/\-][0-9]{4}|[A-Za-z]+\s+[0-9]{4})/i)[1];
      }
      if (!dates.mainsExamDate && /(?:mains?\s+exam\s+date)\s*[:\-]?\s*([0-9]{1,2}\s+[A-Za-z]+\s+[0-9]{4}|[0-9]{1,2}[\/\-][0-9]{1,2}[\/\-][0-9]{4})/i.test(line)) {
        dates.mainsExamDate = line.match(/(?:mains?\s+exam\s+date)\s*[:\-]?\s*([0-9]{1,2}\s+[A-Za-z]+\s+[0-9]{4}|[0-9]{1,2}[\/\-][0-9]{1,2}[\/\-][0-9]{4})/i)[1];
      }
      if (!dates.admitCardDate && /admit\s+card\s*[:\-]?\s*([^\n\.,]+)/i.test(line)) {
        dates.admitCardDate = line.match(/admit\s+card\s*[:\-]?\s*([^\n\.,]+)/i)[1].trim();
      }
    }

    if (!dates.lastDate) {
      const m = fullText.match(/last\s+date[^0-9]{1,30}([0-9]{1,2}\s+[A-Za-z]+\s+[0-9]{4})/i);
      if (m) dates.lastDate = m[1];
    }

    // 7b. Application Fees
    const fees = {
      general: '',
      sc_st: '',
      paymentMode: 'Online: Net Banking, Debit Card, Credit Card, UPI',
      rawText: ''
    };

    const genMatch = fullText.match(/(?:General|OBC|EWS)[^₹0-9]{0,20}(?:₹|Rs\.?|INR)?\s*([0-9]+)\s*(?:\/\-)?/i);
    if (genMatch) fees.general = `₹ ${genMatch[1]}/-`;

    const scMatch = fullText.match(/(?:SC\s*\/\s*ST|SC\s*,\s*ST|Reserved|PWBD)[^₹0-9]{0,20}(?:₹|Rs\.?|INR)?\s*([0-9]+)\s*(?:\/\-)?/i);
    if (scMatch) fees.sc_st = `₹ ${scMatch[1]}/-`;

    if (fees.general || fees.sc_st) {
      fees.rawText = `General/OBC/EWS: ${fees.general || 'Exempted'} | SC/ST/PH: ${fees.sc_st || 'Exempted'}`;
    } else if (/no\s+application\s+fee|fee\s*:\s*0|exempted/i.test(fullText)) {
      fees.general = '₹ 0/- (No Fee)';
      fees.sc_st = '₹ 0/- (No Fee)';
      fees.rawText = 'No Application Fee for all candidates';
    }

    // 7c. Age Limit
    const age = {
      min: '',
      max: '',
      asOn: '',
      relaxation: 'Age Relaxation Extra as per Recruitment Rules',
      rawText: ''
    };

    const minAgeMatch = fullText.match(/minimum\s+age\s*[:\-]?\s*([0-9]{2})\s*years?/i);
    if (minAgeMatch) age.min = minAgeMatch[1];

    const maxAgeMatch = fullText.match(/maximum\s+age\s*[:\-]?\s*([0-9]{2})\s*years?/i);
    if (maxAgeMatch) age.max = maxAgeMatch[1];

    const asOnMatch = fullText.match(/as\s+on\s*[:\-]?\s*([0-9]{1,2}\s+[A-Za-z]+\s+[0-9]{4}|[0-9]{1,2}[\.\/\-][0-9]{1,2}[\.\/\-][0-9]{4})/i);
    if (asOnMatch) age.asOn = asOnMatch[1];

    if (age.min || age.max) {
      age.rawText = `Min: ${age.min || '18'} Yrs | Max: ${age.max || '30+'} Yrs${age.asOn ? ` (As on ${age.asOn})` : ''}`;
    }

    // 7d. Department / Board Name
    let department = '';
    const deptMatch = fullText.match(/([A-Z][A-Za-z0-9\s,\.\-&]{3,60}(?:Commission|Board|Corporation|Company|Authority|Bank|Limited|Ltd|Police|Ministry|Department))\b/);
    if (deptMatch) {
      department = deptMatch[1].trim();
    } else {
      const firstWord = title.split(' ')[0];
      if (firstWord && firstWord.length > 2 && firstWord === firstWord.toUpperCase()) {
        department = firstWord;
      }
    }

    // 7e. Total Posts & Vacancy Breakdown Table
    let totalPosts = '';
    const totalPostsMatch = fullText.match(/total\s*(?:post|vacancy|vacancies)\s*[:\-]?\s*([0-9,]+)/i);
    if (totalPostsMatch) totalPosts = totalPostsMatch[1];

    const vacancyRows = [];
    container.find('table').each((_, tbl) => {
      const tblText = $(tbl).text().toLowerCase();
      if (tblText.includes('post name') || tblText.includes('eligibility') || tblText.includes('qualification')) {
        $(tbl).find('tr').each((idx, tr) => {
          const cells = [];
          $(tr).find('th, td').each((_, td) => {
            cells.push($(td).text().trim().replace(/\s+/g, ' '));
          });
          if (cells.length >= 2) {
            const firstCol = cells[0].toLowerCase();
            if (firstCol.includes('post name') && cells.some(c => c.toLowerCase().includes('eligibility'))) {
              return; // Skip table header
            }
            if (cells.length >= 3) {
              vacancyRows.push({
                postName: cells[0],
                total: cells[1],
                eligibility: cells[2]
              });
            } else if (cells.length === 2) {
              vacancyRows.push({
                postName: cells[0],
                total: '',
                eligibility: cells[1]
              });
            }
          }
        });
      }
    });

    // 7f. Official Important Links (Strictly Official Links Only)
    const importantLinks = [];
    const rawTableLinks = [];

    container.find('table tr').each((_, tr) => {
      const rowLabel = $(tr).find('td, th').first().text().trim().replace(/\s+/g, ' ');
      // Filter out rows that are long paragraphs (>70 chars) or spam
      if (rowLabel.length > 70) return;

      $(tr).find('a').each((_, a) => {
        const linkText = $(a).text().trim();
        const href = $(a).attr('href') || '';
        if (!href || href.startsWith('#') || href.startsWith('javascript:')) return;
        const lowerHref = href.toLowerCase();
        if (lowerHref.includes('sarkariresult') || lowerHref.includes('whatsapp') || lowerHref.includes('telegram')) return;

        let label = rowLabel;
        if (!label || label.toLowerCase() === linkText.toLowerCase()) {
          label = linkText;
        } else if (linkText.toLowerCase() !== 'click here') {
          label = `${rowLabel} (${linkText})`;
        }

        if (!importantLinks.some(l => l.url === href) && !label.toLowerCase().includes('check sarkari result')) {
          importantLinks.push({ label, url: href });
          rawTableLinks.push({ label, url: href });
        }
      });
    });

    // Classify Links Accurately
    let applyOnlineLink = '';
    let notificationLink = '';
    let officialWebsite = '';

    for (const item of rawTableLinks) {
      const lLabel = item.label.toLowerCase();
      const lHref = item.url.toLowerCase();

      // Apply Online link
      if (!applyOnlineLink) {
        if (
          (lLabel.includes('apply') && !lLabel.includes('how to apply')) ||
          lHref.includes('ibpsreg') ||
          lHref.includes('registration') ||
          lHref.includes('onlineform') ||
          lHref.includes('apply.')
        ) {
          try {
            const u = new URL(item.url);
            if (u.pathname.length > 1 || lHref.includes('ibps')) {
              applyOnlineLink = item.url;
            }
          } catch (e) {
            applyOnlineLink = item.url;
          }
        }
      }

      // Notification PDF
      if (!notificationLink) {
        if (
          lHref.endsWith('.pdf') ||
          lHref.includes('/pdf/') ||
          lLabel.includes('notification') ||
          lLabel.includes('advt') ||
          lLabel.includes('advertisement')
        ) {
          notificationLink = item.url;
        }
      }

      // Official Website
      if (!officialWebsite) {
        if (
          lLabel.includes('official website') ||
          lLabel.includes('portal') ||
          (lLabel.includes('website') && !lLabel.includes('result'))
        ) {
          officialWebsite = item.url;
        }
      }
    }

    if (!applyOnlineLink) {
      const cand = rawTableLinks.find(i => i.label.toLowerCase().includes('apply'));
      if (cand) applyOnlineLink = cand.url;
    }
    if (!officialWebsite) {
      const cand = rawTableLinks.find(i => i.label.toLowerCase().includes('website'));
      if (cand) officialWebsite = cand.url;
    }

    // 8. Convert inline anchors inside container to markdown
    container.find('a').each((_, a) => {
      const linkText = $(a).text().trim();
      const href = $(a).attr('href') || '';
      if (href && linkText && !href.startsWith('#') && !href.startsWith('javascript:')) {
        $(a).replaceWith(` [${linkText}](${href}) `);
      }
    });

    // 9. Extract Tables as structured text with markdown links preserved
    const tablesText = [];
    container.find('table').each((i, tbl) => {
      const rows = [];
      $(tbl).find('tr').each((_, tr) => {
        const cells = [];
        $(tr).find('th, td').each((_, cell) => {
          cells.push($(cell).text().trim().replace(/\s+/g, ' '));
        });
        const rowStr = cells.join(' | ');
        if (rowStr && !rowStr.toLowerCase().includes('sarkari result') && !rowStr.toLowerCase().includes('sarkariresult')) {
          rows.push(rowStr);
        }
      });
      if (rows.length > 0) {
        tablesText.push(rows.join('\n'));
      }
      $(tbl).remove();
    });

    // 10. Extract raw clean text without promo garbage
    const cleanText = container.text()
      .replace(/\t/g, ' ')
      .replace(/\r/g, '')
      .replace(/download sarkariresult app now/gi, '')
      .replace(/sarkari\s*result\.com\.cm/gi, '')
      .replace(/sarkariresult\.com\.cm/gi, '')
      .replace(/sarkari\s*result/gi, '')
      .replace(/whatsapp\s*telegram/gi, '')
      .replace(/some useful important links/gi, '')
      .replace(/official website of sarkari result[^\n]*/gi, '')
      .replace(/\n\s*\n\s*\n/g, '\n\n')
      .trim();

    // Prepare Prompt Templates with Clean Context
    const linksSummary = importantLinks.length > 0
      ? importantLinks.map(l => `- **${l.label}**: ${l.url}`).join('\n')
      : 'Check notification for links';

    const contextData = `
========================================
SOURCE RECRUITMENT DETAILS (CLEANED)
========================================
TITLE: ${title}
SOURCE URL: ${targetUrl}

🔗 OFFICIAL IMPORTANT LINKS (USE IN IMPORTANT LINKS TABLE):
${linksSummary}

📊 TABLES & CRITERIA (WITH REAL LINKS):
${tablesText.join('\n\n---\n\n') || 'No tables found'}

📝 DETAILED RECRUITMENT SUMMARY:
${cleanText.slice(0, 3500)}
========================================
`.trim();

    // 1. Long Post Ready Prompt
    const promptLong = `
Write a complete, highly engaging Sarkari Result post in Markdown (.md) based on the recruitment details below.
Follow these rules strictly:
- Language: English technical terms (Apply Online, Eligibility, Vacancy, Fee, Date) + Devanagari Hindi grammar (को, करना, होगा, के लिए, आदि). NO Romanized Hinglish.
- Include YAML Frontmatter with:
  title: "${title}"
  slug: "[create-a-keyword-rich-long-seo-slug-2026]" # e.g. upsssc-pet-prelims-online-form-2026
  sourceSlug: "${cleanSlug}" # Original source slug for status tracking
  date: "${new Date().toISOString().split('T')[0]}"
  description: "[Meta description for Google 150-160 chars]"
  keywords: "[Keywords, Sarkari Result]"
  category: "job" # or result, admit-card, answer-key
- Do NOT include any WhatsApp, Telegram, or App Download links.
- Use the REAL official links provided in the context for Apply Online, Notification PDF, and Official Website.
- Sections required:
  1. H1 Title + Clean Intro
  2. Quick Navigation
  3. Status Tracker Table
  4. Eligibility Checker Table
  5. Documents Required Checklist
  6. Job Profile & Duty Hours
  7. Competition Meter
  8. Salary Breakdown Table
  9. Previous Year Cutoff Table
  10. Preparation Tips
  11. How to Apply Step-by-Step
  12. Skill Test / InteractiveQuiz widget:
      <InteractiveQuiz title="${title} Practice 2026" subtitle="General Awareness & Subject Questions" />
  13. 6 FAQs
  14. Important Links Table (Apply Online, Notification PDF, Official Website)
  15. Pro Tip
- Word count: 1200-1500 words.

${contextData}
`.trim();

    // 2. Short / Non-Trending Ready Prompt (No Slug, Direct Link)
    const promptShort = `
Create a Non-Trending Sarkari Post (Direct Link / Quick View) based on the details below:

---
title: "${title}"
category: "${inferCategoryFromSlug(cleanSlug)}"
slug: "${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 65)}"
sourceSlug: "${cleanSlug}"
date: "${new Date().toISOString().split('T')[0]}"
lastDate: "${dates.lastDate || ''}"
department: "${department || ''}"
directUrl: "${applyOnlineLink || targetUrl}"
notificationUrl: "${notificationLink || ''}"
officialWebsite: "${officialWebsite || ''}"
shortDetail: "${totalPosts ? totalPosts + ' Posts | ' : ''}${vacancyRows?.[0]?.eligibility ? vacancyRows[0].eligibility.slice(0, 50) + ' | ' : ''}${age?.rawText ? age.rawText + ' | ' : ''}Apply Online"
isDirectLink: true
---

${contextData}
`.trim();

    return NextResponse.json({
      success: true,
      title,
      sourceSlug: cleanSlug,
      targetUrl,
      importantLinks,
      rawText: `${contextData}`,
      tablesText,
      extractedDetails: {
        dates,
        fees,
        age,
        department,
        totalPosts,
        vacancyRows,
        applyOnlineLink: applyOnlineLink || targetUrl,
        notificationLink: notificationLink || '',
        officialWebsite: officialWebsite || ''
      },
      promptLong,
      promptShort
    });

  } catch (err) {
    console.error('[Admin Scraper Error]:', err);
    return NextResponse.json({
      success: false,
      error: err.message
    }, { status: 500 });
  }
}
