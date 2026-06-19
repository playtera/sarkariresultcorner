import fs from 'fs';
import path from 'path';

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
    if (file.endsWith('.json')) {
      try {
        const filePath = path.join(postsDir, file);
        const content = fs.readFileSync(filePath, 'utf8');
        const post = JSON.parse(content);
        
        // Ensure some basic default fields if missing
        if (post && post.slug && typeof post.slug === 'object') {
          post.slug = post.slug.current;
        }
        
        posts.push(post);
      } catch (e) {
        console.error(`[lib/posts] Error reading local post file ${file}:`, e.message);
      }
    }
  }

  // Sort by publishedAt/createdAt descending
  return posts.sort((a, b) => new Date(b.publishedAt || b._createdAt || 0) - new Date(a.publishedAt || a._createdAt || 0));
}

export function getLocalPost(slug) {
  ensurePostsDir();
  const cleanSlug = slug.replace(/^\/+/, '').replace(/\/+$/, '');
  const filePath = path.join(postsDir, `${cleanSlug}.json`);
  if (!fs.existsSync(filePath)) {
    return null;
  }

  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const post = JSON.parse(content);
    
    // Ensure slug is a flat string for details page
    if (post && post.slug && typeof post.slug === 'object') {
      post.slug = post.slug.current;
    }
    
    return post;
  } catch (e) {
    console.error(`[lib/posts] Error reading local post file ${cleanSlug}.json:`, e.message);
    return null;
  }
}
