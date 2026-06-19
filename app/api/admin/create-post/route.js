import { supabaseAdmin } from '@/lib/supabase';
import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs';
import path from 'path';
import * as cheerio from 'cheerio';

// Helper to extract and format useful important links from scraped HTML
function extractImportantLinks(rawHtml) {
  if (!rawHtml) return '';
  try {
    const $ = cheerio.load(rawHtml);
    let linksTable = null;
    let maxLinksCount = 0;
    
    // Find the table containing "apply online" or "official website" or "important links", skipping FAQ table
    $('table').each((_, el) => {
      const $table = $(el);
      const text = $table.text().toLowerCase();
      
      // Skip the FAQ/Questions table
      if (text.includes('question:') || text.includes('answer:') || text.includes('important question')) {
        return;
      }
      
      if (text.includes('apply online') || text.includes('important links') || text.includes('official website')) {
        const linksCount = $table.find('a').length;
        if (linksCount > maxLinksCount) {
          maxLinksCount = linksCount;
          linksTable = $table;
        }
      }
    });

    if (!linksTable) return '';

    const linksList = [];
    linksTable.find('tr').each((_, tr) => {
      const cells = $(tr).find('td');
      if (cells.length >= 2) {
        const titleText = $(cells[0]).text().trim().replace(/[\:\-\»]/g, '').trim();
        let linkEl = null;
        let href = null;
        let linkText = 'Click Here';

        // Check cells from index 1 onwards for a link
        for (let i = 1; i < cells.length; i++) {
          const a = $(cells[i]).find('a').first();
          if (a.attr('href')) {
            linkEl = a;
            href = a.attr('href');
            linkText = a.text().trim() || 'Click Here';
            break;
          }
        }

        if (href && titleText && !titleText.toLowerCase().includes('click here') && !titleText.toLowerCase().includes('important link')) {
          linksList.push({
            title: titleText,
            href: href,
            text: linkText
          });
        }
      } else if (cells.length === 1) {
        // Handle cases where label and link are in the same cell or structured differently
        const text = $(cells[0]).text().trim();
        const a = $(cells[0]).find('a').first();
        const href = a.attr('href');
        if (href) {
          const linkText = a.text().trim() || 'Click Here';
          const titleText = text.replace(linkText, '').replace(/[\:\-\»]/g, '').trim();
          if (titleText && !titleText.toLowerCase().includes('click here') && !titleText.toLowerCase().includes('important link')) {
            linksList.push({
              title: titleText,
              href: href,
              text: linkText
            });
          }
        }
      }
    });

    if (linksList.length === 0) return '';

    let linksHtml = `
      <!-- Premium Important Links Section -->
      <div class="sarkari-links-section" style="margin: 35px 0; padding: 25px; background: rgba(15, 23, 42, 0.65); border: 1px solid rgba(59, 130, 246, 0.2); border-radius: 16px; box-shadow: 0 8px 32px rgba(0,0,0,0.3); font-family: system-ui, -apple-system, sans-serif;">
        <h3 style="margin: 0 0 20px 0; font-size: 1.25rem; font-weight: 800; color: #ffffff; display: flex; align-items: center; gap: 10px;">
          🔗 Useful Important Links
        </h3>
        <div style="display: flex; flex-direction: column; gap: 12px;">
    `;

    linksList.forEach(item => {
      linksHtml += `
        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; padding: 14px 20px; background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.05); border-radius: 12px; gap: 12px;">
          <strong style="color: #e2e8f0; font-size: 0.95rem; font-weight: 700;">${item.title}</strong>
          <a href="${item.href}" target="_blank" rel="nofollow noopener" style="display: inline-flex; align-items: center; gap: 6px; padding: 8px 18px; border-radius: 8px; background: linear-gradient(135deg, #3b82f6, #2563eb); color: #ffffff; font-size: 0.85rem; font-weight: 800; text-decoration: none; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2); transition: all 0.2s;">
            ${item.text.toLowerCase().includes('click here') ? 'Click Here 🚀' : item.text + ' 🚀'}
          </a>
        </div>
      `;
    });

    linksHtml += `
        </div>
      </div>
    `;

    return linksHtml;
  } catch (err) {
    console.error('[extractImportantLinks] Failed to extract links:', err.message);
    return '';
  }
}

// Helper to generate SEO content via Gemini with retries and fallback models
async function generateSeoContent(title, rawHtml) {
  const apiKey = process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.trim() : null;
  if (!apiKey) {
    console.log('[API create-post] GEMINI_API_KEY is not set. Skipping AI auto-content generation.');
    return rawHtml;
  }

  const modelsToTry = ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-1.5-flash-latest', 'gemini-1.5-flash'];
  let lastError = null;

  for (const modelName of modelsToTry) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        console.log(`[API create-post] Generating AI SEO content using ${modelName} (Attempt ${attempt}/3)...`);
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: modelName });

        const prompt = `
You are a top-tier SEO expert specializing in India's Government Job (Sarkari Result) niche.
We have a job post titled: "${title}".
The post contains the following raw details and tables:
"""
${rawHtml}
"""

Generate a complete, high-quality, and helpful SEO content section in friendly Hindi/Hinglish (like a helpful mentor or elder brother) that will be appended below the tables. The output must be formatted in clean, standard HTML (using <h2>, <p>, <ul>, <li>, and simple styled tables or FAQ grids).

Generate the following sections:
1. An introduction paragraph explaining the vacancy details and what makes this notification important.
2. A detailed guide: "Form Kaise Bharein? Step-by-Step Hindi Guide" (specific tips, live photo rules, signature specifications, double check payment status).
3. "Selection Process aur Exam Pattern" (break down Tier-1/Tier-2 or physical criteria if mentioned or generally applicable).
4. "Ghar Baithe Taiyari Kaise Karein? 3 Smart Tips" (practical tips for low-budget/self-study students).
5. A dynamic "Bachat Tip (Form Bharne Mein Paise Kaise Bachayein?)" box styled as a nice <div> with a border/light green background.
6. A "Frequently Asked Questions (FAQ)" section containing 4 highly searched questions and answers for this specific exam.

Formatting rules:
- Do NOT repeat the main title as an H1 (use <h2> for section headers).
- Keep the language simple, encouraging, and natural Hinglish.
- Do NOT wrap your output in markdown code blocks (like \`\`\`html). Output raw HTML directly so we can append it safely.
- Do NOT use placeholder text. Generate complete, specific, and realistic answers based on the exam.
`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const aiHtml = response.text().trim();

        // Clean any accidental markdown code block wrappers
        let cleanAiHtml = aiHtml;
        if (cleanAiHtml.startsWith('```html')) {
          cleanAiHtml = cleanAiHtml.substring(7);
        } else if (cleanAiHtml.startsWith('```')) {
          cleanAiHtml = cleanAiHtml.substring(3);
        }
        if (cleanAiHtml.endsWith('```')) {
          cleanAiHtml = cleanAiHtml.substring(0, cleanAiHtml.length - 3);
        }

        const linksHtml = extractImportantLinks(rawHtml);

        return `
          <!-- AI Generated SEO Content Start -->
          <div class="sarkari-seo-section" style="padding-top: 10px;">
            ${cleanAiHtml.trim()}
            ${linksHtml}
          </div>
          <!-- AI Generated SEO Content End -->
        `;
      } catch (err) {
        lastError = err;
        console.error(`[API create-post] Attempt ${attempt} failed with model ${modelName}:`, err.message);
        if (attempt < 3) {
          const delay = attempt * 1500;
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
  }

  console.error('[API create-post] All models and retries failed. Falling back to raw HTML.', lastError?.message);
  return rawHtml;
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { title, slug, htmlBody, category, rawPostJson } = body;

    if (!title || !slug) {
      return Response.json({ success: false, error: 'Title and slug are required' }, { status: 400 });
    }

    // Clean slug
    const cleanSlug = slug.startsWith('/') ? slug.slice(1) : slug;

    let finalTitle = title;
    let startDate = null;
    let lastDate = null;
    let states = [];
    let qualifications = [];
    let department = '';

    if (rawPostJson) {
      try {
        const parsed = JSON.parse(rawPostJson.trim());
        if (parsed.postName) finalTitle = parsed.postName;
        
        // Extract toolkit parameters for homepage badges
        if (parsed.toolkit) {
          if (parsed.toolkit.startDate) startDate = parsed.toolkit.startDate;
          if (parsed.toolkit.lastDate) lastDate = parsed.toolkit.lastDate;
          if (parsed.toolkit.states && Array.isArray(parsed.toolkit.states)) states = parsed.toolkit.states;
          if (parsed.toolkit.qualifications && Array.isArray(parsed.toolkit.qualifications)) qualifications = parsed.toolkit.qualifications;
          if (parsed.toolkit.department) department = parsed.toolkit.department;
        }
      } catch (e) {
        console.error('[API create-post] Failed to parse rawPostJson:', e.message);
      }
    }

    // Auto-generate rich SEO content via Gemini if htmlBody is provided and rawPostJson is not provided
    let finalHtmlBody = htmlBody;
    if (htmlBody && !rawPostJson) {
      finalHtmlBody = await generateSeoContent(finalTitle, htmlBody);
    }

    const doc = {
      title: finalTitle,
      slug: cleanSlug,
      sourceSlug: cleanSlug,
      htmlBody: finalHtmlBody,
      rawPostJson: rawPostJson || undefined,
      status: 'published',
      publishedAt: new Date().toISOString(),
      _createdAt: new Date().toISOString(),
      startDate,
      lastDate,
      states,
      qualifications,
      department,
      tracking: {
        enabled: true,
        sourceSlug: cleanSlug,
      }
    };

    // Save as local file (markdown scheme/local JSON)
    const postsDir = path.join(process.cwd(), 'posts');
    if (!fs.existsSync(postsDir)) {
      fs.mkdirSync(postsDir, { recursive: true });
    }

    const filePath = path.join(postsDir, `${cleanSlug}.json`);
    fs.writeFileSync(filePath, JSON.stringify(doc, null, 2));
    console.log(`[API create-post] Successfully saved local file for ${cleanSlug}.json`);

    // Supabase double-layer protection
    try {
      const sourceSlugVal = (body.sourceSlug || body.source_slug || body.sourceLink || body.source_link || cleanSlug).replace('https://sarkariresult.com.cm/', '').replace(/^\//, '').trim();
      const { error: dbError } = await supabaseAdmin
        .from('post_source_links')
        .upsert({
          id: sourceSlugVal,      // Stores the clean source slug as ID
          source_slug: cleanSlug   // Stores the main post slug (backend slug)
        });
      if (dbError) {
        console.error('[API create-post] Supabase source link upsert error:', dbError.message);
      } else {
        console.log(`[API create-post] Successfully synced sourceSlug directly to Supabase for ${cleanSlug}.`);
      }
    } catch (dbErr) {
      console.error('[API create-post] Supabase upsert exception:', dbErr.message);
    }

    return Response.json({
      success: true,
      id: cleanSlug,
      action: 'created_locally'
    });
  } catch (error) {
    console.error('[API create-post] Error:', error);
    return Response.json({
      success: false,
      error: error.message || 'Failed to create post locally'
    }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const slug = url.searchParams.get('slug');
    if (!slug) {
      return Response.json({ success: false, error: 'Slug is required' }, { status: 400 });
    }

    const cleanSlug = slug.replace(/^\//, '').trim();
    const postsDir = path.join(process.cwd(), 'posts');
    const filePath = path.join(postsDir, `${cleanSlug}.json`);
    const exists = fs.existsSync(filePath);

    let postData = null;
    if (exists) {
      try {
        const fileContent = fs.readFileSync(filePath, 'utf8');
        postData = JSON.parse(fileContent);
      } catch (err) {
        console.error('[API check-post] Parse error:', err.message);
      }
    }

    return Response.json({
      success: true,
      exists,
      post: postData
    });
  } catch (error) {
    console.error('[API check-post] Error:', error);
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
}
