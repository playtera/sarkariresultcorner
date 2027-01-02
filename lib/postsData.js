import fs from 'fs';
import path from 'path';
import { parseMarkdown } from './markdown.js';
import { getJobStatus } from './dateUtils.js';

// Current portal reference date for static generation (avoids Next.js 16 dynamic prerender error)
const REFERENCE_TIME = new Date('2027-01-02T23:59:59Z').getTime();
const getNow = () => REFERENCE_TIME;

// Empty mock database - All posts come exclusively from real filesystem posts/*.md
export const mockPosts = [];

/**
 * Robust sanitizer for MDX rendering to prevent build/prerender crashes:
 * - Strips heading custom anchor IDs e.g. {#heading-id} or {#id-with-hindi}
 * - Fixes unclosed HTML void tags like <br>, <hr>, <img> to valid self-closing JSX <br />, <hr />, <img ... />
 */
export function sanitizeMdx(content) {
  if (!content) return '';
  let cleaned = content.replace(/\{#[^\}]+\}/g, '');
  cleaned = cleaned.replace(/<br\s*>/gi, '<br />');
  cleaned = cleaned.replace(/<hr\s*>/gi, '<hr />');
  cleaned = cleaned.replace(/<img([^>]*?)(?<!\/)>/gi, '<img$1 />');
  return cleaned;
}

/**
 * Automatically infers the category of a post based on its slug or keywords
 */
export function inferCategory(slug, title = '') {
  const checkStr = (slug + ' ' + title).toLowerCase();
  if (checkStr.includes('result') || checkStr.includes('cutoff') || checkStr.includes('merit')) {
    return 'result';
  }
  if (
    checkStr.includes('admit') ||
    checkStr.includes('hall-ticket') ||
    checkStr.includes('hall ticket') ||
    checkStr.includes('call-letter') ||
    checkStr.includes('call letter') ||
    checkStr.includes('exam-city') ||
    checkStr.includes('exam city') ||
    checkStr.includes('exam-date') ||
    checkStr.includes('exam date') ||
    checkStr.includes('mains exam') ||
    checkStr.includes('pre exam') ||
    checkStr.includes('exam schedule') ||
    checkStr.includes('intimation') ||
    checkStr.includes('pet-pst') ||
    checkStr.includes('pet/pst')
  ) {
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

        // Skip duplicates that have been redirected or superseded
        if (meta.isDuplicate === true) {
          return;
        }

        const isLongPost = Boolean(meta.isLongPost === true || meta.type === 'markdown');
        const isDirectLink = isLongPost ? false : Boolean(meta.isDirectLink || meta.directUrl);

        const post = {
          ...meta,
          title: meta.title || slug.replace(/-/g, ' '),
          slug,
          sourceSlug: meta.sourceSlug || '',
          category,
          rawContent: sanitizeMdx(parsed.rawBody || content),
          htmlBody: parsed.contentHtml || '',
          description: meta.description || '',
          publishedAt: meta.date || meta.publishedAt || '2026-09-01T00:00:00.000Z',
          isLongPost,
          isDirectLink,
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
          publishedAt: data.publishedAt || data._createdAt || '2026-09-01T00:00:00.000Z',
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
  const now = getNow();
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
        rawContent: sanitizeMdx(parsed.rawBody || content),
        htmlBody: parsed.contentHtml,
        description: meta.description || '',
        publishedAt: meta.date || meta.publishedAt || '2026-09-01T00:00:00.000Z'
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
        rawContent: sanitizeMdx(parsed.rawBody || content),
        htmlBody: parsed.contentHtml,
        description: meta.description || '',
        publishedAt: meta.date || meta.publishedAt || '2026-09-01T00:00:00.000Z'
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
      `;

      post = {
        ...mock,
        htmlBody
      };
    }
  }

  // Enrich with status
  if (post) {
    const now = getNow();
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

/**
 * Strips heavy markdown rawContent and compiled htmlBody strings from post objects.
 * Essential for Homepage, Listings, and Grid cards to prevent Next.js Flight JSON bloat.
 * Reduces serialized SSR HTML size from 1.2MB down to ~60KB.
 */
export function getListingPosts() {
  const posts = getMergedPosts();
  return posts.map(post => ({
    title: post.title,
    slug: post.slug,
    category: post.category,
    lastDate: post.lastDate || null,
    status: post.status || null,
    isNew: Boolean(post.isNew),
    isUrgent: Boolean(post.isUrgent),
    isDirectLink: Boolean(post.isDirectLink),
    isLongPost: Boolean(post.isLongPost),
    directUrl: post.directUrl || null,
    states: post.states || [],
    qualifications: post.qualifications || [],
    shortDetail: post.shortDetail || '',
    department: post.department || '',
    keywords: post.keywords || '',
    description: post.description || '',
  }));
}
