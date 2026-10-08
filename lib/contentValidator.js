/**
 * Content Integrity & SEO Validation Layer for SarkariResultCorner
 * 
 * Verifies consistency across:
 * SLUG <-> TITLE <-> RECRUITMENT <-> ORGANIZATION <-> CONTENT
 * 
 * Blocks corrupted, mismatched, or duplicate posts from being published or indexed.
 */

// Known government recruitment agencies and conflicting agency signatures
export const AGENCY_CONFLICT_MAP = {
  'hpsc': {
    name: 'Haryana Public Service Commission (HPSC)',
    incompatibleKeywords: ['mpesb', 'vyapam', 'madhya pradesh', 'bpsc', 'bihar technical', 'upsssc', 'uksssc', 'rpsc']
  },
  'upsssc': {
    name: 'UP Subordinate Services Selection Commission (UPSSSC)',
    incompatibleKeywords: ['mpesb', 'vyapam', 'hpsc', 'bpsc', 'bihar technical', 'uksssc', 'rpsc', 'jssc']
  },
  'bpsc': {
    name: 'Bihar Public Service Commission (BPSC)',
    incompatibleKeywords: ['mpesb', 'vyapam', 'hpsc', 'upsssc', 'uksssc', 'rpsc', 'haryana', 'madhya pradesh']
  },
  'btsc': {
    name: 'Bihar Technical Service Commission (BTSC)',
    incompatibleKeywords: ['mpesb', 'vyapam', 'hpsc', 'upsssc', 'uksssc', 'rpsc', 'haryana', 'madhya pradesh']
  },
  'mpesb': {
    name: 'Madhya Pradesh Employees Selection Board (MPESB)',
    incompatibleKeywords: ['hpsc', 'upsssc', 'bpsc', 'btsc', 'uksssc', 'rpsc', 'haryana', 'bihar']
  },
  'rpsc': {
    name: 'Rajasthan Public Service Commission (RPSC)',
    incompatibleKeywords: ['mpesb', 'vyapam', 'hpsc', 'bpsc', 'btsc', 'upsssc', 'uksssc', 'haryana', 'bihar']
  },
  'uksssc': {
    name: 'Uttarakhand Subordinate Service Selection Commission (UKSSSC)',
    incompatibleKeywords: ['mpesb', 'vyapam', 'hpsc', 'bpsc', 'btsc', 'rpsc', 'bihar', 'madhya pradesh']
  }
};

// Fabricated content markers (prohibited in high-integrity recruitment posts)
export const FABRICATED_MARKERS = [
  /estimated\s+applicants/i,
  /selection\s+ratio\s*\(/i,
  /safe\s+target\s+score/i,
  /2025\s+cutoff\s*\(estimated\)/i,
  /competition\s+meter/i
];

/**
 * Validates a single post.
 * @param {Object} post - The post object or frontmatter
 * @param {Object} [options]
 * @param {boolean} [options.strict=false] - In strict mode (used for auto-sync), quality warnings become blocking errors.
 * @returns {{ valid: boolean, errors: string[], warnings: string[] }}
 */
export function validatePost(post, options = { strict: false }) {
  const errors = [];
  const warnings = [];

  if (!post) {
    return { valid: false, errors: ['Post object is null or undefined'], warnings: [] };
  }

  // 1. Slug Validation (HARD ERROR)
  const slug = typeof post.slug === 'object' ? post.slug?.current : post.slug;
  if (!slug || typeof slug !== 'string' || slug.trim() === '') {
    errors.push('Missing or empty slug');
  } else if (slug === 'undefined' || slug === 'null' || slug === '[object Object]') {
    errors.push(`Corrupted slug value: "${slug}"`);
  }

  // 2. Title Validation (HARD ERROR)
  if (!post.title || typeof post.title !== 'string' || post.title.trim() === '') {
    errors.push('Missing or empty title');
  } else if (post.title === 'undefined' || post.title === 'null') {
    errors.push(`Corrupted title value: "${post.title}"`);
  }

  // 3. Duplicate Post Check (HARD ERROR)
  if (post.isDuplicate === true) {
    errors.push(`Post is a duplicate superseded by ${post.canonicalDestination || 'canonical URL'}`);
  }

  // 4. Cross-Agency Mismatch Check (HARD ERROR)
  if (slug && post.title) {
    const slugLower = slug.toLowerCase();
    const titleLower = post.title.toLowerCase();

    for (const [prefix, agencyInfo] of Object.entries(AGENCY_CONFLICT_MAP)) {
      if (slugLower.startsWith(`${prefix}-`) || slugLower.includes(`-${prefix}-`)) {
        const conflictsFound = agencyInfo.incompatibleKeywords.filter(kw => titleLower.includes(kw));
        if (conflictsFound.length > 0) {
          errors.push(
            `Agency Mismatch: Slug "${slug}" implies ${agencyInfo.name} (${prefix}), but title contains conflicting agency: "${conflictsFound.join(', ')}"`
          );
        }
      }
    }
  }

  // 5. Fabricated AI Markers Check
  const content = post.rawContent || post.htmlBody || '';
  if (post.isLongPost && content) {
    for (const marker of FABRICATED_MARKERS) {
      if (marker.test(content)) {
        const message = `Content contains prohibited fabricated AI template marker: ${marker}`;
        if (options.strict) {
          errors.push(message);
        } else {
          warnings.push(message);
        }
      }
    }
  }

  // 6. Dates Verification (WARNING / ERROR)
  if (post.lastDate) {
    const d = new Date(post.lastDate);
    if (isNaN(d.getTime())) {
      warnings.push(`Invalid lastDate format: "${post.lastDate}"`);
    }
  }

  if (post.date || post.publishedAt) {
    const d = new Date(post.date || post.publishedAt);
    if (isNaN(d.getTime())) {
      warnings.push(`Invalid published date format: "${post.date || post.publishedAt}"`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}

/**
 * Validates an array of posts.
 */
export function validateAllPosts(posts, options = { strict: false }) {
  const results = [];
  let validCount = 0;
  let invalidCount = 0;

  for (const post of posts) {
    const report = validatePost(post, options);
    if (report.valid) {
      validCount++;
    } else {
      invalidCount++;
    }
    results.push({
      slug: post.slug,
      title: post.title,
      ...report
    });
  }

  return {
    total: posts.length,
    validCount,
    invalidCount,
    results
  };
}
