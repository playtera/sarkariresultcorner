import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { parseMarkdown } from '@/lib/markdown';

const postsDir = path.join(process.cwd(), 'posts');

function ensurePostsDir() {
  if (!fs.existsSync(postsDir)) {
    fs.mkdirSync(postsDir, { recursive: true });
  }
}

function injectOrUpdateFrontmatter(markdown, updates = {}) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    let fm = '---\n';
    for (const [key, val] of Object.entries(updates)) {
      if (val !== undefined && val !== null && val !== '') {
        fm += `${key}: ${JSON.stringify(val)}\n`;
      }
    }
    fm += '---\n\n' + markdown.trim();
    return fm;
  }

  let yamlContent = match[1];
  const bodyContent = match[2];

  for (const [key, val] of Object.entries(updates)) {
    if (val === undefined || val === null || val === '') continue;
    const regex = new RegExp(`^${key}:.*$`, 'm');
    if (regex.test(yamlContent)) {
      yamlContent = yamlContent.replace(regex, `${key}: ${JSON.stringify(val)}`);
    } else {
      yamlContent = `${yamlContent.trim()}\n${key}: ${JSON.stringify(val)}`;
    }
  }

  return `---\n${yamlContent.trim()}\n---\n\n${bodyContent.trim()}\n`;
}

// GET /api/admin/posts - List all posts or fetch single post
export async function GET(request) {
  try {
    ensurePostsDir();

    const { searchParams } = new URL(request?.url || 'http://localhost/api/admin/posts');
    const slugQuery = searchParams.get('slug');

    if (slugQuery) {
      const cleanSlug = slugQuery.replace(/\.mdx?$/, '');
      const filePath = path.join(postsDir, `${cleanSlug}.md`);
      if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, 'utf-8');
        const parsed = parseMarkdown(content);
        const meta = parsed.metadata || {};
        const isLongPost = Boolean(meta.isLongPost === true || meta.type === 'markdown');
        return NextResponse.json({
          success: true,
          post: {
            ...meta,
            slug: cleanSlug,
            isLongPost,
            rawContent: content
          }
        });
      }
      return NextResponse.json({ success: false, error: 'Post not found' }, { status: 404 });
    }

    const files = fs.readdirSync(postsDir);
    const mdFiles = files.filter(f => f.endsWith('.md') || f.endsWith('.mdx'));

    const posts = [];
    for (const file of mdFiles) {
      try {
        const filePath = path.join(postsDir, file);
        const content = fs.readFileSync(filePath, 'utf-8');
        const parsed = parseMarkdown(content);
        const meta = parsed.metadata || {};
        const slug = file.replace(/\.mdx?$/, '');

        const isLongPost = Boolean(meta.isLongPost === true || meta.type === 'markdown');
        const isDirectLink = isLongPost ? false : Boolean(meta.isDirectLink || meta.directUrl);

        posts.push({
          slug,
          filename: file,
          title: meta.title || slug,
          sourceSlug: meta.sourceSlug || '',
          category: meta.category || 'job',
          date: meta.date || meta.publishedAt || '',
          lastDate: meta.lastDate || '',
          department: meta.department || '',
          totalPosts: meta.totalPosts || '',
          jobLocation: meta.jobLocation || 'All India',
          isLongPost,
          isDirectLink,
          image: meta.image || `/images/posts/${slug}.webp`,
          directUrl: meta.directUrl || null,
          notificationUrl: meta.notificationUrl || null,
          officialWebsite: meta.officialWebsite || null,
          importantLinks: meta.importantLinks || [],
          shortDetail: meta.shortDetail || meta.detail || ''
        });
      } catch (err) {
        console.error(`Error parsing file ${file}:`, err.message);
      }
    }

    // Sort latest first
    posts.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

    const longCount = posts.filter(p => p.isLongPost).length;
    const shortCount = posts.filter(p => !p.isLongPost).length;

    return NextResponse.json({
      success: true,
      posts,
      stats: {
        total: posts.length,
        longCount,
        shortCount
      }
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// POST /api/admin/posts - Create or update a post
export async function POST(request) {
  try {
    ensurePostsDir();
    const body = await request.json();
    const { type } = body; // 'direct' or 'markdown'

    let filename = '';
    let fileContent = '';
    let replacedOldShortSlug = null;

    if (type === 'direct') {
      // Non-Trending Direct Link post
      const { 
        title, 
        category, 
        directUrl, 
        shortDetail, 
        department, 
        lastDate, 
        startDate,
        feeLastDate,
        examDate,
        date, 
        slug, 
        sourceSlug,
        notificationUrl,
        officialWebsite,
        importantLinks,
        fees,
        ageLimit,
        totalPosts,
        vacancies
      } = body;

      if (!title || !directUrl) {
        return NextResponse.json({ success: false, error: 'Title and Direct URL are required' }, { status: 400 });
      }

      // Generate or sanitize slug for filename
      let cleanSlug = (slug || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      if (!cleanSlug) {
        cleanSlug = title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')
          .slice(0, 60);
      }
      
      filename = `${cleanSlug}.md`;
      const postDate = date || new Date().toISOString().split('T')[0];

      // Build YAML for importantLinks
      let linksYaml = '';
      if (Array.isArray(importantLinks) && importantLinks.length > 0) {
        linksYaml = 'importantLinks:\n' + importantLinks.map(l => `  - label: ${JSON.stringify(l.label || 'Link')}\n    url: ${JSON.stringify(l.url || '')}`).join('\n') + '\n';
      }

      // Build YAML for fees
      let feesYaml = '';
      if (fees && typeof fees === 'object') {
        feesYaml = `fees:
  general: ${JSON.stringify(fees.general || '')}
  sc_st: ${JSON.stringify(fees.sc_st || '')}
  paymentMode: ${JSON.stringify(fees.paymentMode || '')}
  rawText: ${JSON.stringify(fees.rawText || '')}
`;
      }

      // Build YAML for ageLimit
      let ageYaml = '';
      if (ageLimit && typeof ageLimit === 'object') {
        ageYaml = `ageLimit:
  min: ${JSON.stringify(ageLimit.min || '')}
  max: ${JSON.stringify(ageLimit.max || '')}
  asOn: ${JSON.stringify(ageLimit.asOn || '')}
  relaxation: ${JSON.stringify(ageLimit.relaxation || '')}
  rawText: ${JSON.stringify(ageLimit.rawText || '')}
`;
      }

      // Build YAML for vacancies
      let vacanciesYaml = '';
      if (Array.isArray(vacancies) && vacancies.length > 0) {
        vacanciesYaml = 'vacancies:\n' + vacancies.map(v => 
          `  - postName: ${JSON.stringify(v.postName || '')}\n    total: ${JSON.stringify(v.total || '')}\n    eligibility: ${JSON.stringify(v.eligibility || '')}`
        ).join('\n') + '\n';
      }

      // Markdown Vacancy Table
      let vacancyMarkdownTable = '';
      if (Array.isArray(vacancies) && vacancies.length > 0) {
        vacancyMarkdownTable = vacancies.map(v => 
          `| ${v.postName || 'Post'} | ${v.total || '-'} | ${v.eligibility || 'Refer Notification'} |`
        ).join('\n');
      } else {
        vacancyMarkdownTable = `| ${title} | ${totalPosts || 'Refer Notification'} | Please check the official notification advertisement for eligibility conditions. |`;
      }

      fileContent = `---
title: ${JSON.stringify(title)}
category: "${category || 'job'}"
slug: "${cleanSlug}"
sourceSlug: "${(sourceSlug || '').trim()}"
date: "${postDate}"
startDate: "${startDate || ''}"
lastDate: "${lastDate || ''}"
feeLastDate: "${feeLastDate || ''}"
examDate: "${examDate || ''}"
department: ${JSON.stringify(department || '')}
totalPosts: "${totalPosts || ''}"
directUrl: "${directUrl}"
notificationUrl: "${notificationUrl || ''}"
officialWebsite: "${officialWebsite || ''}"
feeGeneral: ${JSON.stringify(fees?.general || '')}
feeScSt: ${JSON.stringify(fees?.sc_st || '')}
minAge: ${JSON.stringify(ageLimit?.min || '')}
maxAge: ${JSON.stringify(ageLimit?.max || '')}
ageAsOn: ${JSON.stringify(ageLimit?.asOn || '')}
ageRelaxation: ${JSON.stringify(ageLimit?.relaxation || '')}
${feesYaml}${ageYaml}${vacanciesYaml}${linksYaml}shortDetail: ${JSON.stringify(shortDetail || '')}
isDirectLink: true
---

# ${title}

${shortDetail ? `> **Summary:** ${shortDetail}\n` : ''}
## 📅 Important Dates
| Event | Date |
| :--- | :--- |
| Application Start Date | ${startDate || 'Available Now'} |
| Registration Last Date | **${lastDate || 'Refer Notification'}** |
| Fee Payment Last Date | ${feeLastDate || lastDate || 'Refer Notification'} |
| Exam Date | ${examDate || 'To be notified soon'} |

## 💰 Application Fee
- **General / OBC / EWS:** ${fees?.general || 'Refer Notification'}
- **SC / ST / PH / Reserved:** ${fees?.sc_st || 'Exempted'}
- **Payment Mode:** ${fees?.paymentMode || 'Online via Net Banking, Debit Card, Credit Card, UPI'}

## 🎂 Age Limit & Eligibility Criteria
- **Minimum Age:** ${ageLimit?.min ? ageLimit.min + ' Years' : '18 Years'}
- **Maximum Age:** ${ageLimit?.max ? ageLimit.max + ' Years' : 'As per norms'}
${ageLimit?.asOn ? `- **Calculation Date:** As on ${ageLimit.asOn}\n` : ''}- **Age Relaxation:** ${ageLimit?.relaxation || 'Extra as per recruitment board rules.'}

## 📋 Vacancy Details & Educational Qualifications
**Total Posts:** ${totalPosts || 'Refer Notification'}

| Post Name | Total Posts | Educational Qualification & Eligibility Criteria |
| :--- | :--- | :--- |
${vacancyMarkdownTable}

## 🔗 Official Important Links
- 🖊️ **[Apply Online / Registration Link](${directUrl})**
${notificationUrl ? `- 📄 **[Download Official Notification PDF](${notificationUrl})**\n` : ''}${officialWebsite ? `- 🌐 **[Official Department Website](${officialWebsite})**\n` : ''}
`;
    } else {
      // Full Markdown / MDX post
      const { slug, markdown, sourceSlug } = body;

      if (!markdown) {
        return NextResponse.json({ success: false, error: 'Markdown content is required' }, { status: 400 });
      }

      const parsed = parseMarkdown(markdown);
      const meta = parsed.metadata || {};

      // If slug is provided, use it; otherwise extract from frontmatter or title
      let targetSlug = (slug || meta.slug || '').trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      if (!targetSlug && meta.title) {
        targetSlug = meta.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')
          .slice(0, 70);
      }

      if (!targetSlug) {
        targetSlug = `post-${Date.now()}`;
      }

      const effectiveSourceSlug = (sourceSlug || meta.sourceSlug || '').trim();

      filename = `${targetSlug}.md`;
      fileContent = injectOrUpdateFrontmatter(markdown, {
        slug: targetSlug,
        sourceSlug: effectiveSourceSlug
      });

      // AUTO-REPLACE SHORT POST: If an existing short post exists with this same sourceSlug, automatically remove it!
      replacedOldShortSlug = null;
      if (effectiveSourceSlug) {
        try {
          const files = fs.readdirSync(postsDir);
          for (const file of files) {
            if ((file.endsWith('.md') || file.endsWith('.mdx')) && file !== filename) {
              const filePath = path.join(postsDir, file);
              const existingRaw = fs.readFileSync(filePath, 'utf-8');
              const parsedExisting = parseMarkdown(existingRaw);
              const metaExisting = parsedExisting.metadata || {};
              const exSourceSlug = (metaExisting.sourceSlug || '').trim().toLowerCase();
              const exSlug = file.replace(/\.mdx?$/, '');

              // If sourceSlug matches AND it's a short/direct post or an older version of this post
              if (
                exSourceSlug && 
                exSourceSlug === effectiveSourceSlug.toLowerCase() &&
                (metaExisting.isDirectLink || metaExisting.directUrl || exSlug !== targetSlug)
              ) {
                console.log(`[Auto-Replace] Deleting older short post "${file}" because new long post "${filename}" is now published.`);
                fs.unlinkSync(filePath);
                replacedOldShortSlug = exSlug;
              }
            }
          }
        } catch (e) {
          console.error('[Auto-Replace Error]:', e);
        }
      }
    }

    const targetPath = path.join(postsDir, filename);
    fs.writeFileSync(targetPath, fileContent, 'utf-8');

    return NextResponse.json({
      success: true,
      filename,
      replacedOldShortSlug,
      message: replacedOldShortSlug
        ? `Long article ${filename} published! Old short post (${replacedOldShortSlug}) was automatically replaced.`
        : `Post ${filename} saved successfully!`
    });

  } catch (error) {
    console.error('[API Admin Posts Error]:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// DELETE /api/admin/posts - Delete a post
export async function DELETE(request) {
  try {
    ensurePostsDir();
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get('slug');

    if (!slug) {
      return NextResponse.json({ success: false, error: 'Slug is required' }, { status: 400 });
    }

    const cleanSlug = slug.replace(/\.mdx?$/, '');
    const mdPath = path.join(postsDir, `${cleanSlug}.md`);
    const mdxPath = path.join(postsDir, `${cleanSlug}.mdx`);

    let deleted = false;
    if (fs.existsSync(mdPath)) {
      fs.unlinkSync(mdPath);
      deleted = true;
    } else if (fs.existsSync(mdxPath)) {
      fs.unlinkSync(mdxPath);
      deleted = true;
    }

    if (!deleted) {
      return NextResponse.json({ success: false, error: 'File not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: `Post ${cleanSlug} deleted successfully` });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
