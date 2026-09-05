import fs from 'fs';
import path from 'path';
import { parseMarkdown } from './markdown.js';

const postsDir = path.join(process.cwd(), 'posts');

// Helper to ensure the posts directory exists
function ensurePostsDir() {
  if (!fs.existsSync(postsDir)) {
    fs.mkdirSync(postsDir, { recursive: true });
  }
}

export function getLocalPosts() {
  ensurePostsDir();
  const files = fs.readdirSync(postsDir);
  const posts = [];

  for (const file of files) {
    try {
      const filePath = path.join(postsDir, file);
      const content = fs.readFileSync(filePath, 'utf8');
      let post = null;

      if (file.endsWith('.json')) {
        post = JSON.parse(content);
      } else if (file.endsWith('.md')) {
        const { metadata, contentHtml } = parseMarkdown(content);
        post = {
          ...metadata,
          htmlBody: contentHtml,
          slug: metadata.slug || file.replace('.md', '')
        };
      }

      if (post) {
        // Ensure some basic default fields if missing
        if (post.slug && typeof post.slug === 'object') {
          post.slug = post.slug.current;
        }
        posts.push(post);
      }
    } catch (e) {
      console.error(`[lib/posts] Error reading local post file ${file}:`, e.message);
    }
  }

  // Sort by publishedAt/createdAt/date descending
  return posts.sort((a, b) => new Date(b.date || b.publishedAt || b._createdAt || 0) - new Date(a.date || a.publishedAt || a._createdAt || 0));
}

export function getLocalPost(slug) {
  ensurePostsDir();
  const cleanSlug = slug.replace(/^\/+/, '').replace(/\/+$/, '');
  
  // Try MD first
  const mdPath = path.join(postsDir, `${cleanSlug}.md`);
  if (fs.existsSync(mdPath)) {
    try {
      const content = fs.readFileSync(mdPath, 'utf8');
      const { metadata, contentHtml } = parseMarkdown(content);
      return {
        ...metadata,
        htmlBody: contentHtml,
        slug: cleanSlug
      };
    } catch (e) {
      console.error(`[lib/posts] Error reading MD file ${cleanSlug}.md:`, e.message);
    }
  }

  // Fallback to JSON
  const jsonPath = path.join(postsDir, `${cleanSlug}.json`);
  if (fs.existsSync(jsonPath)) {
    try {
      const content = fs.readFileSync(jsonPath, 'utf8');
      const post = JSON.parse(content);
      if (post && post.slug && typeof post.slug === 'object') {
        post.slug = post.slug.current;
      }
      return post;
    } catch (e) {
      console.error(`[lib/posts] Error reading JSON file ${cleanSlug}.json:`, e.message);
    }
  }

  return null;
}
