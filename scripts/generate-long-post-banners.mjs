import fs from 'fs';
import path from 'path';
import { generateJobBanner } from '../lib/bannerGenerator.js';

const cwd = process.cwd();
const postsDir = path.join(cwd, 'posts');
const imagesDir = path.join(cwd, 'public', 'images', 'posts');

if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
}

console.log('==================================================');
console.log('🎨 Scanning for Long Posts to Generate WebP Banners');
console.log('==================================================\n');

if (!fs.existsSync(postsDir)) {
  console.log('No posts directory found.');
  process.exit(0);
}

const files = fs.readdirSync(postsDir).filter(f => f.endsWith('.md') || f.endsWith('.mdx'));
let scanned = 0;
let generated = 0;
let skippedShort = 0;
let alreadyExisted = 0;

for (const file of files) {
  scanned++;
  const filePath = path.join(postsDir, file);
  const content = fs.readFileSync(filePath, 'utf8');

  // Rule: Banner generation is strictly for LONG POSTS
  // A post is a Long Post if:
  // 1. It does NOT have `isDirectLink: true` OR
  // 2. It has `isLongPost: true` OR
  // 3. It has `type: "markdown"`
  const isShortPost = /isDirectLink:\s*true/i.test(content) && !/isLongPost:\s*true/i.test(content);
  if (isShortPost) {
    skippedShort++;
    continue;
  }

  const slug = file.replace(/\.mdx?$/, '');
  const webpPath = path.join(imagesDir, `${slug}.webp`);

  if (fs.existsSync(webpPath)) {
    alreadyExisted++;
    continue;
  }

  // Extract metadata
  const titleMatch = content.match(/title:\s*["']?([^"'\n\r]+)["']?/i);
  const title = titleMatch ? titleMatch[1].trim() : slug;

  const catMatch = content.match(/category:\s*["']?([^"'\n\r]+)["']?/i);
  const category = catMatch ? catMatch[1].trim() : 'job';

  const deptMatch = content.match(/department:\s*["']?([^"'\n\r]+)["']?/i);
  const department = deptMatch ? deptMatch[1].trim() : 'Government of India';

  const postsMatch = content.match(/totalPosts:\s*["']?([^"'\n\r]+)["']?/i);
  const totalPosts = postsMatch ? postsMatch[1].trim() : 'Various Posts';

  const dateMatch = content.match(/lastDate:\s*["']?([^"'\n\r]+)["']?/i);
  const lastDate = dateMatch ? dateMatch[1].trim() : 'Check Notification';

  const qualMatch = content.match(/eligibility:\s*["']?([^"'\n\r]+)["']?/i);
  const qualification = qualMatch ? qualMatch[1].trim().slice(0, 30) : 'Check Notification';

  try {
    console.log(`⚡ Generating banner for Long Post: ${slug}`);
    await generateJobBanner({
      title,
      slug,
      department,
      totalPosts,
      lastDate,
      category,
      qualification
    });
    generated++;
  } catch (err) {
    console.error(`❌ Failed to generate banner for ${slug}:`, err.message);
  }
}

console.log('\n==================================================');
console.log(`📊 Summary:`);
console.log(`• Total Scanned Posts: ${scanned}`);
console.log(`• Short Posts Skipped (Rule Active): ${skippedShort}`);
console.log(`• Long Post Banners Already Present: ${alreadyExisted}`);
console.log(`• New Long Post Banners Generated: ${generated}`);
console.log('==================================================\n');
